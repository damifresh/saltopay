# Submission Checklist

HackQuest requires **4 links** for the BNB Chain Privacy Hackathon — Privacy Pools v2 track.
This file is the ground-truth table of what to submit and where.

## The 4 Submission Links

| # | Type | Value | Status |
|---|------|-------|--------|
| 1 | **Codebase** (public repo) | https://github.com/damifresh/saltopay | ✅ committed + pushed + CI green |
| 2 | **App website** (working demo) | https://github.com/damifresh/saltopay#quick-start *(the repo IS the demo — 3 commands, local anvil, 0 real value)* | ✅ present in README § "Quick start" |
| 3 | **X post** (`@crypt_certified`) | 3-tweet thread (< 250 chars each) — `docs/X_POST.md` (copy-paste ready). Once posted: `https://x.com/crypt_certified/status/<id>` in row 3 | ☐ pending post |
| 4 | **Video pitch** (≤ 3 min) | To be pasted after uploading to YouTube — see `docs/VIDEO_SCRIPT.md` | ☐ pending record |

## The 4 Concrete Actions to Submit

1. **Push the repo** *(already done — CI is green)*
   ```bash
   cd saltopay
   git status   # clean or mostly clean
   git push origin main    # origin = github.com/damifresh/saltopay
   ```
   Confirms: public repo, setup docs, working demo, deployed addresses all in README.
   Evidence: `recordings/evidence-green.jsonl` (7-op hash chain) + `recordings/payroll-run-green.log`.
   CI: `.github/workflows/ci.yml` — builds core-sdk / evm-sdk / mock-asp on every push.

2. **Submit the GitHub repo as the "app website"**
   - The repo IS the working demo: clone + 2 commands (documented in README § "Quick start").
   - No host is needed: local anvil, no mainnet, $0 real value.
   - If the judges want a *hosted* URL, the `Dockerfile` + `deploy/fly.toml` + `apps/api/src/server.ts` are all ready for a one-line `fly deploy` (the free-trial gate on the author's account is the only blocker; the code is deployable).

3. **Post the X thread** (from `docs/X_POST.md`, handle `@crypt_certified`)
   - 3-tweet thread with codebase link in tweet 1, YouTube link in tweet 3.
   - Copy the resulting `x.com/crypt_certified/status/<tweet1-id>` URL to row 3 above.

4. **Record + upload the ≤ 3-min video** (script in `docs/VIDEO_SCRIPT.md`)
   - Best: a screen-capture of the `npx tsx e2e/payroll.ts` run, stopping at the
     `[18] DONE — deposit + private transfer + withdraw` line, then a ~15 s auditor-page view.
   - Upload to YouTube (private → unlisted at submit time).
   - Copy the `youtu.be/<id>` URL to row 4 above.

## Traceability

| Requirement | Where it lives |
|-------------|----------------|
| Codebase (public) | This repo — `https://github.com/damifresh/saltopay` |
| App website / demo | README § "Quick start" — 2 commands from a fresh clone |
| X post | `docs/X_POST.md` — 3-tweet draft, copy-paste ready |
| Video pitch | `docs/VIDEO_SCRIPT.md` — 130 s scene-by-scene outline |
| Privacy design (15% rubric) | `docs/PRIVACY_DESIGN.md` + `docs/THREAT_MODEL.md` |
| Security review | `docs/SECURITY_REVIEW.md` |
| Deployed addresses | `README.md` § "Deployed addresses" (17 addresses, anvil chainId 11155111) |
| Working demo + evidence | `recordings/evidence-green.jsonl` (7-op hash chain) + `recordings/payroll-run-green.log` |
| How to run | `README.md` § "Quick start" |
| CI | `.github/workflows/ci.yml` — build + typecheck + lint for core-sdk / evm-sdk / mock-asp |
| Container | `Dockerfile` (multi-stage alpine + node runtime, ready for any host) |
| Fly config (optional mirror) | `deploy/fly.toml` + `deploy/deploy-fly.sh` |

## Verification (all green in this build)

- [x] 3 real Groth16 proofs (deposit, transact_1x2, withdraw) — all mined on anvil
- [x] Deposit tx: `0xf07c5fe4d403b6ad5a2a0ade642d8553c13a2917d28e5709324137b0f319681e`
- [x] Withdrawal tx: `0x056b0b4607a7b1618099c2e6ee943c6d3f1e7f9af53c81d91020187e9777e038`
- [x] Employee mock-USDT balance: 0 → `5000000000000000000` (5.0 mUSD)
- [x] AUDITOR public-data-only: `publicDataOnly=true`, `rootAdvanced=true`
- [x] Evidence file is hash-chained (replay-checkable to genesis = 64 zeros)
- [x] No LFS in repo — all 2,458 files are plain blobs, 0 LFS pointers
- [x] GitHub CI: build + typecheck + lint on core-sdk / evm-sdk / mock-asp = green
- [x] Zero mainnet reads/writes; only BSC read-only ops (and none in the canonical run)
- [x] Zero real value at stake (mock 18-dec "USDT" on anvil)

## Outcome

All HackQuest required artifacts are present **in this repository**. Once the X post and
the YouTube video are uploaded (rows 3 and 4 above), the entry is **complete and
submittable** for the BNB Chain Privacy Hackathon — Privacy Pools v2 track.