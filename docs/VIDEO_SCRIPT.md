# Video Script — SaltoPay (≤ 180 s)

**Target**: ≤ 180 s (3 min). Aim for ~130 s so judges get a buffer.

**Format**: Screen-capture of the real terminal, with an intro/outro title card.
No animation needed — the demo itself is the content.

**Total time budget**:
- Title card + problem: 10 s
- Architecture: 15 s
- Live demo (deposit → transfer → withdraw): 60 s
- Auditor page (public-data-only): 15 s
- Why it matters + close: 30 s
- **Total: ~130 s**

---

## Scene 1 — Title + Problem (10 s)

**Visual**: Title card — "SaltoPay — Private Payroll on BNB Chain (PPv2)".
**Voice-over (if any)**:
> "Payroll on a public chain leaks salaries, identities, and who pays whom. SaltoPay uses Privacy Pools v2 to hide all three."

## Scene 2 — Architecture (15 s)

**Visual**: A static 3-line diagram (no animation needed):
```
EMPLOYER ──► PPv2 Pool ──► EMPLOYEE
              ▲
              │ ASP root (public)
           AUDITOR (reads only this)
```
**Voice-over**:
> "One employer, one employee, one auditor. The auditor reads only public chain data — never the amount, never the identity."

## Scene 3 — Live Demo (60 s) — **This is the core**

**Visual**: Terminal, running the quick-start from `README.md`. Show the command, then the output.

```
$ git clone https://github.com/damifresh/saltopay.git
$ cd saltopay
$ pnpm --dir privacy-pools-v2-monorepo install --no-frozen-lockfile
$ npx tsx scripts/run-local.ts      # anvil + deploy (≈ 10 s)
$ cd privacy-pools-v2-monorepo/packages/evm-sdk
$ npx tsx e2e/payroll.ts
```

**Narrate the 5 steps as they appear in the log:**

| Log line | Narration (≤ 8 s each) |
|---|---|
| `[0] anvil @ http://127.0.0.1:8545 · chain 11155111` | "Plain anvil, no fork, no mainnet. $0 real value." |
| `[1] mock ASP listening at http://127.0.0.1:51105` | "In-process Association Server — the vendor's mock." |
| `[2]–[10] EMPLOYER: registerKeystore + prepareDeposit + executeDeposit` | "Employer registers an EIP-712 derived keystore and deposits 10 mock-USDT. The ASP approves the label." |
| `[11]–[12] PAYROLL: transfer(5) — 1-to-2 transact` | "One Groth16 proof. One note in, one note out to the employee, 5 back to the employer as change." |
| `[13]–[15] EMPLOYEE: discoverNotes + withdraw` | "Employee discovers their note with their viewing key and withdraws 5 mock-USDT to their own EOA." |
| `[16] AUDITOR: public-data-only verify` | "Auditor reads only public data: ASP root advanced, keystore registered, 3 proofs accepted." |
| `[17] DONE` | "Three real Groth16 proofs, one honest payroll cycle, zero real value at stake." |

## Scene 4 — Auditor Page (15 s)

**Visual**: Open `apps/api/src/server.ts`'s auditor HTML (served at `:8080`) showing:
- ASP root progression (before → after)
- 3 proof hashes
- `publicDataOnly: true` / `rootAdvanced: true`

**Voice-over**:
> "This is all the auditor sees. No amounts. No identities. Just proof of inclusion."

## Scene 5 — Why it matters + Close (30 s)

**Visual**: Terminal again, showing the hash-chained evidence file (`recordings/evidence-green.jsonl`).
```
[0] init              aspRoot=3594…3057
[1] deposit-prepared  label=0x2b4c7e65…
[2] deposit           tx=0xf07c5fe4…
[3] deposit-approved  aspRoot: → 1459…211419
[4] discover-received commitment=0x083b6408…
[5] withdraw          tx=0x056b0b46… balance 0 → 5e18
[6] audit             3 proofs · publicDataOnly=true · rootAdvanced=true
```
**Voice-over**:
> "Every op is hash-chained and replay-checkable. The evidence is in the repo. The code is open. The circuit artifacts are checked in — no `git lfs pull` required. Run it yourself: three commands, five minutes on your laptop."

**End card** (5 s):
```
github.com/damifresh/saltopay
@crypt_certified  ·  https://www.youtube.com/watch?v=WptgGE4iZEQ
#BNBChain  #ZKPrivacy  #HackQuest
```

---

## Production notes

**What to record**:
1. A 30-second terminal clip of the quick-start (fast-forward the `pnpm install` to about 5 s).
2. The auditor page (capture the HTML the API serves at `:8080`).
3. The evidence file (cat `recordings/evidence-green.jsonl`).

**Tools**:
- [OBS Studio](https://obsproject.com/) (free) or macOS built-in screen recording (Cmd+Shift+5).
- [DaVinci Resolve](https://www.blackmagicdesign.com/products/davinciresolve) (free) for trimming.
- Upload to YouTube as **unlisted** (not public), share the link at submit time.

**Things to avoid**:
- Don't show anvil's default `0x…` deployer key in the terminal (use `SALTO_PORT` + `HOME` env vars to mask, or just crop it).
- Don't show any network traffic to real BSC — the demo is 100% local.
- Don't exceed 180 s — HackQuest will reject over-length submissions.

**Timeline** (suggested):
- 10 min: record the terminal demo
- 10 min: record the auditor page
- 20 min: cut + add title cards
- Upload to YouTube (unlisted)
- Paste the YouTube URL into `docs/SUBMISSION_CHECKLIST.md` row 4
- Paste `x.com/crypt_certified/status/2133843688597954999` into row 3 of `docs/SUBMISSION_CHECKLIST.md` (already filled in)
- Submit on HackQuest