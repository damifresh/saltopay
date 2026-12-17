#!/usr/bin/env node
/**
 * run-local.ts -- bring up a local anvil (plain, no fork) on chain id 11155111
 * with the full PPv2 core + swaps stack deployed, and write
 * $HOME/.e2e/salto/1/deployment.json (the schema payroll.ts reads).
 *
 * Reuses the EXACT forge-script invocations that the monorepo's e2e
 * bootstrap (network.ts::deploy()) runs, including the canonical library
 * code install (PoseidonT3/T4 + ERC-5564 Announcer).
 *
 * Env:
 *   SALTO_USDT=1   additionally deploy the SaltoPay mock USDT +
 *                  PayrollProofReceipts stack (optional)
 *
 * Output: $HOME/.e2e/salto/1/deployment.json
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { execFileSync, spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
const __dirname = dirname(fileURLToPath(import.meta.url));
const DEPLOYER_ADDR = "0x0D4C8D61cef425D7Dcec0c11B548E1b7e457213d"; // from DEPLOYER_PK (secp256k1)

const HOME = process.env.HOME || "/tmp";
const SALTOPAY = resolve(__dirname, "..");
const OUT = join(HOME, ".e2e/salto/1/deployment.json");
const RPC = "http://127.0.0.1:8545";
const CHAIN_ID = 11155111;
const DEPLOYER_PK = "0x77d28084a5fdd3067a2f59f001775187199e1f1da27ffb5765545135cb21b7b3";

let rpcId = 0;
async function rpc(method: string, params: unknown[] = []): Promise<any> {
    const r = await fetch(RPC, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: ++rpcId, method, params }),
    });
    const j = (await r.json()) as { result?: unknown; error?: { message: string } };
    if (j.error) throw new Error(method + ": " + j.error.message);
    return j.result;
}
const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

async function ensureAnvil(): Promise<void> {
    // Check if anvil is already up and healthy; if so, reuse it.
    let alreadyUp = false;
    try {
        const r = await fetch(RPC, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ jsonrpc: "2.0", id: 9000, method: "eth_chainId", params: [] }),
        }).then(r2 => r2.json());
        alreadyUp = typeof r.result === "string";
    } catch { /* not up */ }

    if (alreadyUp) {
        console.log("[run-local] anvil already up at " + RPC);
        return;
    }

    // Kill any stale process occupying port 8545 (best effort), then start fresh.
    try {
        execFileSync("lsof", ["-ti", "tcp:" + CHAIN_ID], { stdio: "ignore" });
    } catch {
        try {
            const pids = execFileSync("lsof", ["-ti", ":8545"], { encoding: "utf-8", stdio: ["ignore", "pipe", "pipe"] }).trim().split("\n").filter(Boolean);
            for (const pid of pids) process.kill(Number(pid), "SIGKILL");
        } catch { /* nothing to kill */ }
    }
    await sleep(500);

    console.log("[run-local] starting anvil (plain, chain " + CHAIN_ID + ", port 8545)");
    const ANVIL = join(HOME, ".foundry/bin/anvil");
    const child = spawn(ANVIL, ["--host", "0.0.0.0", "--port", "8545", "--chain-id", String(CHAIN_ID), "--gas-limit", "1000000000"], {
        detached: true,
        stdio: ["ignore", "pipe", "pipe"],
    });
    child.unref();
    let ok = false;
    for (let i = 0; i < 60; i++) {
        try {
            const r = await fetch(RPC, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ jsonrpc: "2.0", id: 9001, method: "eth_chainId", params: [] }) }).then(r2 => r2.json());
            if (typeof r.result === "string") { ok = true; break; }
        } catch {}
        await sleep(300);
    }
    if (!ok) throw new Error("anvil did not come up on " + RPC);
}

async function installCanonicalCode(): Promise<void> {
    const raw = readFileSync(join(SALTOPAY, "privacy-pools-v2-monorepo/packages/evm-sdk/e2e/fixtures/canonical-code.json"), "utf8");
    const fixtures = JSON.parse(raw) as Record<string, { address: string; code: string }>;
    for (const entry of Object.values(fixtures)) {
        const j = await fetch(RPC, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ jsonrpc: "2.0", id: ++rpcId, method: "anvil_setCode", params: [entry.address, entry.code] }),
        }).then(r => r.json());
        if (j.error) throw new Error("anvil_setCode " + entry.address + ": " + j.error.message);
    }
    console.log("[run-local] canonical code installed (" + Object.keys(fixtures).join(", ") + ")");
}

function forge(script: string, sig: string, scriptDir: string, extraEnv: Record<string, string> = {}, libs: string[] = []): string {
    const forgePath = join(HOME, ".foundry/bin/forge");
    const args = ["script", script, "--sig", sig, "--rpc-url", RPC, "--broadcast", "--slow", "--start-fresh"];
    for (const l of libs) args.push("--libraries", l);
    console.log("[run-local] " + scriptDir.split("/").pop() + " :: " + script + " --sig " + sig);
    const out = execFileSync(forgePath, args, {
        cwd: scriptDir,
        encoding: "utf-8",
        env: { ...process.env, PRIVATE_KEY: DEPLOYER_PK, ...extraEnv },
        stdio: ["ignore", "pipe", "pipe"],
    }) as string;
    if (!out.includes("ONCHAIN EXECUTION COMPLETE & SUCCESSFUL") && !out.includes("Summary")) {
        throw new Error("forge did not report success for " + script + " --sig " + sig + " -- output tail: " + out.slice(-3500));
    }
    return out;
}

function extractAddr(out: string, key: string): string {
    const re = new RegExp("\\b" + key + " (0x[0-9a-fA-F]{40})");
    const m = re.exec(out);
    if (!m) throw new Error('forge: missing "' + key + '" in output, tail:\n' + out.slice(-1500));
    return m[1]!;
}

function extractBlock(out: string): number {
    const re = /\bDEPLOYBLOCK (\d+)/;
    const m = re.exec(out);
    if (!m) throw new Error("forge: missing DEPLOYBLOCK n, tail:\n" + out.slice(-1500));
    return Number(m[1]);
}

function deployerAddr(): string {
    return DEPLOYER_ADDR;
}

async function fundDeployerPK(): Promise<void> {
    const addr = deployerAddr();
    const bal = BigInt(await rpc("eth_getBalance", [addr, "latest"]));
    if (bal < 10n ** 18n) {
        await rpc("anvil_setBalance", [addr, "0x3635C9ADC5DEA00000"]);
        console.log("[run-local] topped up " + addr + " to 1000 ETH");
    }
}

async function runCoreDeploy(): Promise<{ pool, entrypoint, keystore, aspRegistry, relay, postman, deployBlock }> {
    const out = forge(
        "script/DeployE2ELocal.s.sol", "runLocal()",
        join(SALTOPAY, "privacy-pools-v2-monorepo/packages/contracts"),
        {},
        [
            "poseidon-solidity/PoseidonT3.sol:PoseidonT3:0x3333333C0A88F9BE4fd23ed0536F9B6c427e3B93",
            "poseidon-solidity/PoseidonT4.sol:PoseidonT4:0x4443338EF595F44e0121df4C21102677B142ECF0",
        ],
    );
    return {
        pool: extractAddr(out, "POOLVAULT"),
        entrypoint: extractAddr(out, "ENTRYPOINT"),
        keystore: extractAddr(out, "KEYSTORE"),
        aspRegistry: extractAddr(out, "ASPREGISTRY"),
        relay: extractAddr(out, "PRIVACYPOOLRELAY"),
        postman: extractAddr(out, "POSTMAN"),
        deployBlock: extractBlock(out),
    };
}

async function runSwapsDeploy(pool: string, entrypoint: string) {
    const out = forge(
        "script/DeployE2ELocalSwaps.s.sol", "runLocal()",
        join(SALTOPAY, "privacy-pools-v2-monorepo/packages/swaps/contracts"),
        { POOL_ADDRESS: pool, ENTRYPOINT_ADDRESS: entrypoint },
        [],
    );
    return {
        relaySwaps: extractAddr(out, "RELAYSWAPS"),
        mockRouter: extractAddr(out, "MOCKROUTER"),
        mockErc20: extractAddr(out, "MOCKERC20"),
        mockExecutor: extractAddr(out, "MOCKEXECUTOR"),
        mockErc20Proxy: extractAddr(out, "MOCKERC20PROXY"),
    };
}

async function runSaltoUsdtDeploy(entrypoint: string, deployBlock: number) {
    if (process.env.SALTO_USDT !== "1") return null;
    const out = forge(
        "script/DeploySaltoPayUSDT.s.sol", "run()",
        join(SALTOPAY, "privacy-pools-v2-monorepo/packages/contracts"),
        { ENTRYPOINT_ADDRESS: entrypoint },
        [],
    );
    // SaltoPayUSDT prints key and value on SEPARATE lines (not "KEY 0x..." on one line)
    function extractTwoLine(text: string, key: string): string {
        const lines = text.split("\n");
        for (let i = 0; i < lines.length; i++) {
            if (lines[i]!.includes(key)) {
                for (let j = i + 1; j < Math.min(i + 6, lines.length); j++) {
                    const m = lines[j]!.match(/\b(0x[0-9a-fA-F]{40})\b/);
                    if (m) return m[1]!;
                }
            }
        }
        throw new Error('forge (salto): missing "' + key + '" two-line value, tail:\n' + text.slice(-1500));
    }
    const setAssetBlockMatch = out.match(/SET_ASSET_BLOCK[\s\S]*?(\d+)/);
    return {
        usdt: extractTwoLine(out, "USDT_TOKEN_ADDRESS"),
        proofReceipts: extractTwoLine(out, "PROOF_RECEIPT_TOKEN_ADDRESS"),
        setAssetBlock: setAssetBlockMatch ? Number(setAssetBlockMatch[1]!) : deployBlock,
    };
}

async function main() {
    console.log("\n=== SaltoPay local deploy ===");
    await ensureAnvil();
    await fundDeployerPK();
    await installCanonicalCode();
    console.log("\n[run-local] (1/3) core stack (DeployE2ELocal.runLocal())");
    const core = await runCoreDeploy();
    console.log("  pool       " + core.pool);
    console.log("  entrypoint " + core.entrypoint);
    console.log("  keystore   " + core.keystore);
    console.log("  aspRegistry" + core.aspRegistry);
    console.log("  relay      " + core.relay);
    console.log("  postman    " + core.postman);
    console.log("  block      " + core.deployBlock);
    console.log("\n[run-local] (2/3) swaps stack (DeployE2ELocalSwaps.runLocal())");
    const swaps = await runSwapsDeploy(core.pool, core.entrypoint);
    console.log("  relaySwaps " + swaps.relaySwaps);
    console.log("  mockErc20  " + swaps.mockErc20);
    console.log("  mockRouter " + swaps.mockRouter);
    console.log("  mockExecutor " + swaps.mockExecutor);
    console.log("  mockErc20Proxy " + swaps.mockErc20Proxy);
    console.log("\n[run-local] (3/3) SaltoPay USDT (DeploySaltoPayUSDT run, only when SALTO_USDT=1)");
    const usdt = await runSaltoUsdtDeploy(core.entrypoint, core.deployBlock);
    if (usdt) {
        console.log("  mockUSDT       " + usdt.usdt);
        console.log("  proofReceipts  " + usdt.proofReceipts);
        console.log("  setAssetBlock  " + usdt.setAssetBlock);
    } else {
        console.log("  SKIP (set SALTO_USDT=1 to enable)");
    }

    const ZERO = "0x0000000000000000000000000000000000000000";
    const deployment: Record<string, unknown> = {
        poolAddress: core.pool,
        entrypointAddress: core.entrypoint,
        keystoreAddress: core.keystore,
        aspRegistryAddress: core.aspRegistry,
        privacyPoolRelayAddress: core.relay,
        postmanAddress: core.postman,
        deploymentBlock: core.deployBlock,
        relaySwapsAddress: swaps.relaySwaps,
        mockRouterAddress: swaps.mockRouter,
        mockErc20Address: swaps.mockErc20,
        mockExecutorAddress: swaps.mockExecutor,
        mockErc20ProxyAddress: swaps.mockErc20Proxy,
        usdtTokenAddress: usdt?.usdt ?? ZERO,
        proofReceiptTokenAddress: usdt?.proofReceipts ?? ZERO,
        setAssetBlock: usdt?.setAssetBlock ?? 0,
        accessRouterAddress: core.pool, // alias — pool == accessRouter in this build
        yieldTokenAddress: ZERO,
        yieldZapAddress: ZERO,
        yieldRouterAddress: ZERO,
        yieldUnderlyingAddress: ZERO,
        nativeYieldTokenAddress: ZERO,
        nativeYieldZapAddress: ZERO,
        nativeYieldRouterAddress: ZERO,
        nativeYieldUnderlyingAddress: ZERO,
    };
    mkdirSync(join(HOME, ".e2e", "salto", "1"), { recursive: true });
    writeFileSync(OUT, JSON.stringify(deployment, null, 2));
    console.log("\n[run-local] wrote " + OUT);
    console.log(JSON.stringify(deployment, null, 2));
}

main().then(() => {
    console.log("\n[run-local] DONE");
    process.exit(0);
}).catch((err) => {
    console.error("\n[run-local] FAILED:", err && err.message ? err.message : err);
    process.exit(1);
});
