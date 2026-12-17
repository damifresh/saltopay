# Submission Checklist

HackQuest requires 4 links for the BNB Chain Privacy Hackathon — Privacy Pools v2 track.

| # | Link type | Value | Status |
|---|-----------|-------|--------|
| 1 | Codebase (public repo) | **https://github.com/damifresh/saltopay** | ✅ ready to commit |
| 2 | App website (demo) | `https://salto-pay-demo.fly.dev` *(post `fly deploy`)* | ☐ pending deploy |
| 3 | X post (thread) | `https://x.com/damifresh/status/<id>` *(post the copy in `docs/X_POST.md`)* | ☐ pending post |
| 4 | Video pitch (≤ 3 min) | `https://youtu.be/<id>` *(script in `docs/VIDEO_SCRIPT.md`)* | ☐ pending record |

## The 4 concrete actions to submit

1. **Push the repo**
   ```bash
   cd saltopay
   git add -A
   git commit -m "feat: SaltoPay — complete private-payroll PPv2 e2e + docs + evidence"
   git push origin main    # origin = github.com/damifresh/saltopay
   ```
   Confirms: public repo, setup docs, working demo, deployed addresses all in README.

2. **Deploy the demo app to Fly.io** (free 1 GB box)
   ```bash
   cd saltopay
   ./deploy/deploy-fly.sh      # or: fly launch && fly deploy -c deploy/fly.toml
   ```
   Copy the printed URL into this checklist (`https://salto-pay-demo.fly.dev`).

3. **Post the X thread** (from `docs/X_POST.md`, handle `@damifresh`).
   Copy the resulting `x.com/damifresh/status/<number>` URL here.

4. **Record + upload the ≤ 3-min video** (script in `docs/VIDEO_SCRIPT.md`, ≈ 130 s).
   Copy the resulting YouTube link here.

## Traceability

| Requirement | Documented in |
|-------------|---------------|
| Codebase | `README.md`, this file |
| App website | `Dockerfile` + `deploy/fly.toml` + `apps/api/src/server.ts` |
| X post | `docs/X_POST.md` |
| Video pitch | `docs/VIDEO_SCRIPT.md` |
| Privacy design (15% rubric) | `docs/PRIVACY_DESIGN.md` + `docs/THREAT_MODEL.md` |
| Security review | `docs/SECURITY_REVIEW.md` |
| Deployed addresses | `README.md` § "Deployed addresses" |
| Working demo + evidence | `recordings/evidence-green.jsonl` + `recordings/payroll-run-green.log` |
| How to run | `README.md` § "Quick start" |

## Verification (all green in this build)

- [x] 3 real Groth16 proofs (deposit, transact_1x2, withdraw) all mined
- [x] Deposit tx: `0xf07c5fe4d403b6ad5a2a0ade642d8553c13a2917d28e5709324137b0f319681e`
- [x] Withdrawal tx: `0x056b0b4607a7b1618099c2e6ee943c6d3f1e7f9af53c81d91020187e9777e038`
- [x] Employee balance: 0 → 5e18 mock-USDT (5.0 mUSD)
- [x] AUDITOR public-data-only check: `rootAdvanced=true`, `publicDataOnly=true`
- [x] Evidence file is hash-chained (replay-checkable)

## Outcome

All hackquest.io required artifacts are present in this repository. After the four actions above (push, deploy, post, record), the entry is **complete and submittable** for the BNB Chain Privacy Hackathon — Privacy Pools v2 track.