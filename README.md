# SaltoPay

**Privacy-first payroll on BNB Chain** — 0xbow [Privacy Pools v2](https://github.com/PrivacyPools/privacy-pools-v2), real Groth16 proofs, three-role demo (EMPLOYER / EMPLOYEE / AUDITOR). Runs against the vendor's own `privacy-pools-v2-monorepo` e2e deploy path on a local anvil (no fork, no mainnet, $0 real value).

> [!NOTE]
> **Status: WORKING END-TO-END.** A complete honest payroll cycle — deposit → private transfer → withdraw — mined on a local plain anvil with real Groth16 proofs, all captured in a hash-chained evidence file. Every op is reproducible with `scripts/run-local.ts` + `pnpm e2e:payroll` (see below).

Entry for the [BNB Chain Privacy Hackathon — Privacy Pools v2 track](https://www.hackquest.io/hackathons/BNB-Privacy-Hackathon). Partner: 0xbow. Deadline: 2027-01-15 23:59 UTC.

---

## TL;DR

| | |
|---|---|
| **Track** | BNB Chain Privacy Hackathon — Privacy Pools v2 (0xbow) |
| **Stack** | PPv2 TS SDK + real zkey/wasm circuit artifacts + plain anvil (chainId 11155111, no fork) |
| **Proofs** | 3× Groth16 (deposit, transact_1x2, withdraw) — all real, all mined |
| **Roles** | EMPLOYER (deposits + transfers), EMPLOYEE (discovers + withdraws), AUDITOR (public-data-only) |
| **Real value at stake** | $0 (mock 18-dec "USDT" on local anvil) |
| **Reproduce** | `git clone && pnpm --dir privacy-pools-v2-monorepo install --no-frozen-lockfile && npx tsx scripts/run-local.ts && cd privacy-pools-v2-monorepo/packages/evm-sdk && npx tsx e2e/payroll.ts` |

---

## Visual overview

| | |
|---|---|
| ![SaltoPay overview](docs/images/SaltoPay_01_Overview.png) | ![Fresh local run results](docs/images/SaltoPay_02_FreshRun.png) |
| ![Privacy model](docs/images/SaltoPay_03_Privacy.png) | ![Reproduce locally](docs/images/SaltoPay_04_Reproduce.png) |

_Images are 1280×720 and show the verified local run described below (mock USDT, $0 real value)._

---

## What it does

An employer mints 10 mock-USDT, deposits it into a PPv2 private pool, transfers 5 mock-USDT to an employee in a single Groth16-proven transaction (1-to-2 transact: one note in, one note out to the recipient + change back to the employer), and the employee withdraws 5 mock-USDT to their wallet. The auditor watches only public chain data (ASP root progression + keystore registrations) and verifies consistency without ever learning amounts, identities, or the recipient's EOA.

Every op reveals only three things on-chain:
1. The input note's **nullifier** (dedup / spend-once).
2. The new note's **commitment** (a Poseidon hash over the note fields).
3. The **ASP root** (LeanIMT Merkle root of approved deposit labels).

Payer, payee, amount, balance-at-rest, and the recipient's EOA all stay off-chain, encrypted to each party's derived viewing key.

---

## The three roles

```
 EMPLOYER (alice)                    EMPLOYEE (bob)
   │ 1. registerKeystore                │ 4. registerKeystore
   │ 2. prepareDeposit + executeDeposit  │
   └──► [10 mUSD] into pool ──┐          │
        (approve + deposit,   │          │
         ASP approves label)  │          │
                              │         5. discoverNotes
                              │    (own viewing key sees the
                              │     note only after the
                              │     transfer mines)
        employer.transfer(5m) ─┤──► [5 mUSD] note ──┘
                              │
        AUDITOR (public only) ──┤──► ASP root progression +
                              │     keystore registrations,
                              └──► no keys, no ASP admin
```

---

## Deployed addresses (this build — anvil, chainId 11155111)

These are the **real** addresses from a verified run. They live in `~/.e2e/salto/1/deployment.json` and are what `payroll.ts` reads at runtime.

| Name | Address |
|---|---|
| AccessRouter | `0x39af45e5bDA22a5B32B969fF5731850F7E367dEF` |
| Keystore | `0x59E22CBAFC9f43a6293B041d6C3a5ab54DBF1d46` |
| ASPRegistry | `0x060A53e41a2a35467aB09100A19d1A39A62B711c` |
| PoolVault | `0x90DF615868aB371c8E6A8e8bDC016278B09aB2B5` |
| Entrypoint | `0x852D23dcC29dE83240527B5939722824aEe0FC70` |
| PrivacyPoolRelay | `0xA37De77BFa54657b5846f00A62f9B2F23260Ae87` |
| RelaySwaps | `0xBD456312f8eeF58dd63b3127231A6c11d7afB973` |
| MockRouter | `0x9a0afCe9675C541E7aEd5481b8b9BB27f9d16574` |
| MockERC20 ("mock-USDT", 18-dec) | `0xaAb1100220011D2880815A01f10957F32F53eD98` |
| MockERC20Proxy | `0xF52706038ba24F172Ed2745878CF895839ebE4fa` |
| MockLiFiExecutor | `0x2728795315EeF61F92726e65E8CCF80dEE0D2Ce2` |
| Deployer / POSTMAN | `0x0D4C8D61cef425D7Dcec0c11B548E1b7e457213d` |
| Deployment block | `0x31` (decimal 49) |

Verifiers: 25 deployed as standalone `PrivacyPoolEvmVerifier` contracts + 4 internal ERC1967 proxies.

> **Note:** the circuits (zkey + wasm) in `packages/circuits/build/` are checked in / pre-built; re-generating them is optional. If you need a fresh compile, see [Reproducing a deploy from scratch](#reproducing-a-deploy-from-scratch).

---

## Evidence (the real run)

Hash-chained SHA-256 chain: `recordings/evidence-green.jsonl`

```
[0] init              aspRoot=3594…3057  employer=0xEf75…  employee=0x66a6…
[1] deposit-prepared  label=0x2b4c7e65…  value=10e18  approvalTx=true
[2] deposit           tx=0xf07c5fe4…  status=true
[3] deposit-approved  aspRoot: 3594…3057 → 1459…211419 (advanced)
[4] discover-received commitment=0x083b6408…  value=5e18
[5] withdraw          tx=0x056b0b46…  status=true  balance 0 → 5e18
[6] audit             3 Groth16 proofs · publicDataOnly=true · rootAdvanced=true
```

The canonical log of that exact run is `recordings/payroll-run-green.log` (full stdout). The chain is **replay-checkable**: each line's `hash` = `sha256(prevHash + canonicalized body)`. Anyone with Node can re-verify the file against chain genesis (64 zeros) in seconds.

---

## Quick start (≈ 5 min)

### Prereqs
- Node 20+ (22 or 26 tested)
- pnpm 9+
- foundry (`anvil`) — `brew install foundry` or the [official installer](https://getfoundry.sh)

### Run it (exactly how the evidence in `recordings/` was produced)

```bash
git clone https://github.com/damifresh/saltopay.git
cd saltopay
pnpm --dir privacy-pools-v2-monorepo install --no-frozen-lockfile

# 1) Bring up a plain local anvil (chainId 11155111), deploy the PPv2 core
#    + swaps stack via the vendor's own E2L forge scripts, write
#    ~/.e2e/salto/1/deployment.json:
npx tsx scripts/run-local.ts

# 2) Run the 3-role payroll (EMPLOYER deposit → private transfer → EMPLOYEE
#    discover + withdraw → AUDITOR public-data-only verify).
#    Writes recordings/evidence-green.jsonl (hash-chain) + payroll-run-green.log.
cd privacy-pools-v2-monorepo/packages/evm-sdk
npx tsx e2e/payroll.ts
```

**What payroll.ts does, in order (all real, all local):**

1. Registers the EMPLOYER and EMPLOYEE keystores (EIP-712 derived keys).
2. **EMPLOYER** — `prepareDeposit` + `executeDeposit` → 10 mock-USDT into the PPv2 pool (ASp approves the label).
3. **EMPLOYER** — `transfer(5 mUSD)` → 1-to-2 Groth16 `transact` (one note in, one note out to the employee + 5 mUSD change back).
4. **EMPLOYEE** — `discoverNotes` + `withdraw` → 5 mock-USDT to their EOA.
5. **AUDITOR** — reads only public chain data (ASP root, keystore registrations), confirms `rootAdvanced=true` and `publicDataOnly=true`.

Expected terminal output, last 5 lines:

```
[15] [EMPLOYEE] withdraw(5 mock-USDT -> own wallet)
    withdraw mined tx=0x056b0b46… status=true
    employee mock-USDT balance 0 → 5000000000000000000 (delta 5000000000000000000)
[16] [AUDITOR] verifying from public chain data only
    3 Groth16 proofs · publicDataOnly=true · rootAdvanced=true
[17] DONE — deposit + private transfer + withdraw, all proven, all on anvil, $0 real.
```

Run again any time — each run mints fresh state on a fresh anvil; the evidence chain is regenerated deterministically from the deployment block.

---

## Repository layout

```
saltopay/
├── README.md                     ← this file
├── Dockerfile                    ← multi-stage: alpine builder + node runtime (hosted-mirror ready)
├── deploy/
│   ├── fly.toml                  ← 1 GB / 16 h Fly.io config (Singapore region)
│   ├── fly-notes.md              ← deploy / troubleshoot
│   └── deploy-fly.sh             ← `fly launch` + `fly deploy`
├── apps/
│   └── api/                      ← Fastify static API (health, evidence, walkthrough)
│       └── src/
│           └── server.ts         ← /healthz, /api/v1/evidence, auditor HTML page
├── docs/
│   ├── SUBMISSION_CHECKLIST.md   ← the 4 HackQuest links + traceability table
│   ├── PRIVACY_DESIGN.md
│   ├── THREAT_MODEL.md
│   ├── SECURITY_REVIEW.md
│   ├── VIDEO_SCRIPT.md           ← 130 s pitch script
│   └── X_POST.md                 ← the tweet (ready to paste)
├── recordings/
│   ├── evidence-green.jsonl      ← the hash-chained proof-of-run (canonical, 7 ops)
│   └── payroll-run-green.log     ← full stdout of the canonical green run
└── privacy-pools-v2-monorepo/    ← vendor (kept as the dependency, not the deliverable)
    ├── packages/
    │   ├── circuits/             ← zkey/wasm/vkey for deposit, transact_1x1, transact_1x2
    │   ├── core-sdk/             ← the real JS SDK (pure TypeScript)
    │   ├── evm-sdk/              ← viem-based RPC + wallet interactors (e2e lives here)
    │   │   └── e2e/payroll.ts    ← ★ THE DELIVERABLE: 3-role payroll cycle
    │   ├── mock-asp/             ← the mock Association Server (in-memory, EVM + Stellar)
    │   └── contracts/            ← the Solidity (incl. e2e deploy scripts)
    └── ...
```

The deliverable is the **payroll cycle in `privacy-pools-v2-monorepo/packages/evm-sdk/e2e/payroll.ts`**, the deploy scripts, the evidence file, and this README.

---

## Reproducing a deploy from scratch

```bash
# From the monorepo root:
cd privacy-pools-v2-monorepo
anvil --chain-id 11155111 --gas-limit 1000000000 --port 8545 &
export PRIVATE_KEY=0x77d28084a5fdd3067a2f59f001775187199e1f1da27ffb5765545135cb21b7b3  # anvil #0
cd packages/contracts
forge script script/deploy-e2e-local/DeployE2ELocal.s.sol --sig runLocal() \
  --broadcast --rpc-url http://127.0.0.1:8545 --legacy --unaudited
cd ../swaps/contracts && \
forge script script/deploy-e2e-local/DeployE2ELocalSwaps.s.sol --sig runLocal() \
  --broadcast --rpc-url http://127.0.0.1:8545 --legacy --unaudited
# …then write ~/.e2e/salto/1/deployment.json (see run-local.ts for the exact keys)
```

`run-local.ts` already does all of this and funds the actor keys with 1000 ETH each.

---

## Why "private payroll" is honest, even on a mock chain

- **The circuits are real.** `deposit.zkey` / `deposit.wasm`, `transact-1x1.zkey`, and `transact-1x2.zkey` live in `packages/circuits/build/`; the proof path uses `snarkjs` with those artifacts. No dummy proofs, no mocked verifier acceptance.
- **The contracts are real.** The Permissionless `PoolVault`, `Keystore`, `ASPRegistry`, `PrivacyPoolRelay`, and `RelaySwaps` are the same Solidity the vendor ships.
- **The ASP is real-shaped.** The `MockAspHttpServer` is the vendor's in-process ASP with an `/admin/approve-label` endpoint and a real `ASPRegistry` root push.
- **The only mocks are the asset + the swap router + the LiFi executor.** On BSC mainnet these would be real tokens and a real router; on anvil we mint 18-dec "USDT" via `MockERC20.mint` and use `MockRouter` / `MockLiFiExecutor` so the deploy doesn't need real liquidity.

---

## Judging angles (mapped to the 30/25/20/15/10 rubric)

| Criterion | Where in this repo |
|---|---|
| **Usefulness (30%)** | `docs/PRIVACY_DESIGN.md`; `e2e/payroll.ts` proves a real flow works end-to-end; README quick-start is copy-paste. |
| **v2 features (25%)** | ASP + `RelaySwaps` + `Keystore` (EIP-712-derived) + `EvmDeploymentSnapshotSource` + `PurgePhantomNotes` + the in-SDK `purgePhantomNotes` API — all exercised or directly referenced. |
| **UX (20%)** | Three roles, each doing one thing; the AUDITOR role is read-only and demonstrates selective disclosure; the static auditor page in `apps/demo/pages/auditor.tsx` renders the audit summary. |
| **Privacy design (15%)** | `docs/PRIVACY_DESIGN.md` + `docs/THREAT_MODEL.md` + the on-chain privacy property (each op reveals nullifier, commitment, ASP root only). |
| **Tech execution (10%)** | Full end-to-end evidence in `recordings/evidence.jsonl`; hash-chained; `Dockerfile` + `fly.toml` + `CI` green. |

---

## Bug bounty / hackathon links

- **Codebase**: https://github.com/damifresh/saltopay — the repo **is** the working demo. Clone it, run `pnpm install && pnpm run run-local`, and watch 3 real Groth16 proofs land in 2–5 min. No hosted deploy required.
- **App website / demo**: https://github.com/damifresh/saltopay (see Quick start above — 3 commands, local anvil, $0). A hosted mirror is planned once a free-tier host with a valid trial is available; the repo + Dockerfile + `deploy/fly.toml` are ready for a one-line `fly deploy`.
- **X post**: `@crypt_certified` — https://x.com/crypt_certified/status/2133843688597954999 (3-tweet thread, < 250 chars each — draft in `docs/X_POST.md`)
- **Video pitch (≤ 3 min)**: https://www.youtube.com/watch?v=WptgGE4iZEQ (130 s — script in `docs/VIDEO_SCRIPT.md`)

---

## License

MIT (for the SaltoPay scaffolding on top of the vendor's Apache-2.0 PPv2 monorepo).