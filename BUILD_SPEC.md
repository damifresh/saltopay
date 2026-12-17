# SALTOPAY BUILD SPEC (ARTEX — REQUIRED READING)

> This file was written by the operator after reading the REAL PPv2 monorepo.
> Your earlier `apps/demo/payroll.ts` invents `SDK`, `Note`, `Receipt`,
> `sdk.prepareBatchTx` — **those symbols do not exist in the SDK.**  Rewrite the demo
> using the real API shown below. Do not add new made-up SDK symbols.

## Non-negotiable truths (from the real monorepo at `saltopay/privacy-pools-v2-monorepo`)

1. **The real Python/TS SDK is `@privacy-pools-v2/evm-sdk`** (export: `./dist/index.cjs`,
   `.` and `./stealth`), re-exporting `@privacy-pools-v2/core-sdk`.  The E2E entry-point
   package is **`@privacy-pools-v2/e2e-suite`**.  There is NO `SDK` class, NO `Note`, NO
   `Receipt` type export, NO `prepareBatchTx` method.  Do not import from
   `privacy-pools-v2-monorepo/packages/evm-sdk` by path — install the published
   `@privacy-pools-v2/evm-sdk` + `@privacy-pools-v2/e2e-suite` via pnpm (with a
   `file:` or `workspace:` override if you must use the local checkout).

2. **The real deploy is a Forge (Solidity) script**, NOT a TS script:
   `packages/contracts/script/DeployE2ELocal.s.sol`, invoked as:
   ```
   forge script script/DeployE2ELocal.s.sol --sig "runLocal()" \
     --rpc-url <anvil fork url> --broadcast \
     --private-key $PRIVATE_KEY \
     --libraries poseidon-solidity/PoseidonT3.sol:PoseidonT3:0x3333333C0A88F9BE4fd23ed0536F9B6c427e3B93 \
     --libraries poseidon-solidity/PoseidonT4.sol:PoseidonT4:0x4443338EF595F44e0121df4C21102677B142ECF0
   ```
   It prints: `ACCESSROUTER / KEYSTORE / ASPREGISTRY / POOLVAULT / ENTRYPOINT /
   PRIVACYPOOLRELAY / POSTMAN / DEPLOYBLOCK`.  **You must capture these addresses** into
   `deploy/outputs.json` — the README and the app read from there. See the
   `script/README.md` "Poseidon Library Linking" note for why the two `--libraries`
   flags are required.

3. **`DeployE2ELocal.s.sol` only configures NATIVE ETH** (line 67-71:
   `NATIVE_ASSET`).  For a USDT payroll demo you MUST either (a) copy the script and
   add a USDT `setAssetConfiguration`, or (b) point the app at the **native ETH**
   asset but use a **mock/forked USDT ERC20** that you `mint` to actors (this is simpler
   and is exactly what the e2e harness does — `mintErc20` against a `MockERC20`).  The
   e2e `03-deposit.evm.e2e.test.ts` does an `ERC-20 deposit` against a mock router.  See
   `harness/chain.ts` (`setBalance`, `mintErc20`) for the pattern.

4. **The real per-operation flow (from `e2e/`)** — mirror this, do not invent:
   ```
   const ctx = await e2eContext();                 // E2EContext: rpc, asp, relayer, aspAdmin
   const alice = await createActor("alice");       // actor.{name, account, address, keys}
   const session = await selfSubmitSession(ctx, alice);   // Session, no relayer
   // deposit (ERC-20 or native):
   const prepared = await session.prepareDeposit({ tokenId, value });   // value: bigint
   const receipt  = await session.executeDeposit(prepared);
   // transfer (within pool) and withdraw:
   const w = await session.prepareWithdraw({ tokenId, value });
   await session.executeWithdraw(w);
   ```
   The `tokenId` for native ETH is `NATIVE_ASSET` (see `harness/chain.ts`).  For USDT,
   it's the forked/minted ERC20 address.  **Read `e2e/harness/sessions.ts`** for the real
   `selfSubmitSession`, `relayedSession`, `relayerClient`, and **`e2e/ops/03-deposit.evm.e2e.test.ts`**
   + `08-batch-withdraw.evm.e2e.test.ts` for the exact deposit/withdraw syntax.

5. **You need three local services running concurrently** (the e2e suite does this):
   - **anvil fork** of BSC testnet (`--fork-url https://data-seed-prebsc-1-s1.binance.org:8545/`)
   - **mock-ASP server** — see `e2e/mockAspServer.ts`; the real ASP public key you may
     register with is `0x3f65...f34` (live production ASP) OR spin up a local mock with a
     known key.  Use the local mock so nothing real leaves the machine.
   - **relayer** (optional, for *relayed* withdrawals) — `e2e/relayer.ts`.  **Skip the
     relayer for the demo** if it's too heavy — `selfSubmitSession` (no relayer) still
     does a real deposit/transfer/withdraw.  If you need the relayer, run
     `packages/relayer` locally.

## What SaltoPay the DEMO must show (the 3 core ops, $0 real value)

- **EMPLOYER** (actor `alice`): deposit USDT into the pool  → capture the
  `latestASPRoot()` before and after, the Groth16 proof, and the nullifier.
- **Payroll engine** (cron, `node-cron`): fire a **private transfer** inside the pool to
  the `employee` actor's keys.  This is the privacy-critical step.
- **EMPLOYEE** (actor `bob`): **withdraw** the USDT back to an ERC20 balance.
- **AUDITOR**: read the **public** data only — `latestASPRoot()`, the Groth16 proofs,
  nullifiers from the PoolVault — and verify (real Groth16 verify against the canonical
  verifier, or at minimum re-check root progression + nullifier uniqueness).

## Files to deliver (so the app actually runs)

```
apps/api/src/saltopay.ts        # the 3 core ops (deposit/transfer/withdraw) using
                                # @privacy-pools-v2/evm-sdk + e2e-suite patterns
apps/api/src/audit.ts           # auditor: read public roots/proofs, verify
apps/api/src/server.ts          # Fastify/Express: REST endpoints /deposit /pay /withdraw /audit
apps/api/src/cron.ts            # node-cron: the monthly private transfer heartbeat
apps/web/                       # 3-role Next.js demo (roles: EMPLOYER/EMPLOYEE/AUDITOR)
deploy/outputs.json             # { accessRouter, keystore, aspRegistry, poolVault,
                                #   entrypoint, relay, postman, deployBlock, rpc }
deploy/run-deploy.sh            # anvil fork + forge script + mock-ASP + start, one shot
deploy/evidence.jsonl           # hash-chained capture of every transfer/proof/root
```

## Read before writing any demo code (REQUIRED):
- `packages/evm-sdk/e2e/harness/sessions.ts`
- `packages/evm-sdk/e2e/harness/actors.ts`
- `packages/evm-sdk/e2e/harness/chain.ts`
- `packages/evm-sdk/e2e/ops/03-deposit.evm.e2e.test.ts`
- `packages/evm-sdk/e2e/ops/08-batch-withdraw.evm.e2e.test.ts`
- `packages/evm-sdk/e2e/mockAspServer.ts`
- `packages/contracts/script/DeployE2ELocal.s.sol` + `script/README.md`
- `packages/mock-asp/src/`

## Acceptance (must PASS before "done")
1. `deploy/run-deploy.sh` brings up anvil fork + deploys PPv2 + starts mock-ASP,
   and prints all addresses into `deploy/outputs.json`.
2. `pnpm --filter @saltopay/api test` runs a real deposit → transfer → withdraw using
   the REAL SDK (not faked), against the local stack, and the Groth16 proof verifies.
3. The 3-role web demo works end-to-end against the local API.
4. `deploy/evidence.jsonl` has ≥3 entries (one per op) with proof+root+nullifier+hash-chain.
5. **No real value moves** — anvil fork only, $0.

## What you must NOT do
- Do NOT invent SDK symbols. If you need an API, grep `packages/evm-sdk/src` for it.
- Do NOT broadcast to mainnet.  Anvil fork only.
- Do NOT use the production ASP in the demo — use the local mock-ASP.
- Do NOT claim "BSC testnet deployed" — it's an **anvil fork of BSC testnet**.  Be precise
  in the README (it anchors the "real BNB Chain" claim while staying honest).