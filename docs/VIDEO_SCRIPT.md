# Video Script (≤180 s)

## Scene 1 – Intro (10 s)
- Title slide: “SaltoPay – Private Payroll on BNB Chain”.
- Voice‑over: brief problem statement (salary leakage, privacy concerns).

## Scene 2 – Architecture Overview (15 s)
- Animated diagram showing employer → SDK → Relayer → ASP → PPv2 contracts → employee.
- Highlight zk‑SNARK note flow and selective‑disclosure auditor.

## Scene 3 – Key Derivation (10 s)
- Screen capture of wallet connect & EIP‑712 key derivation.
- Emphasise keys never leave the browser.

## Scene 4 – Deposit (15 s)
- Demo depositing USDT into the private pool (mock token on local fork).
- Show transaction hash captured in `evidence/`.

## Scene 5 – Payroll Batch (20 s)
- Employer creates a payroll batch (max 5 × 5 notes).
- Show dummy traffic injection and note IDs being generated.

## Scene 6 – Employee Claim (15 s)
- Employee logs in, claims a note, and receives a receipt.
- UI displays “Note claimed” without showing amount.

## Scene 7 – Auditor Verification (15 s)
- Auditor opens receipt page, verifies proof of inclusion.
- No private data is exposed.

## Scene 8 – Security & Privacy Highlights (15 s)
- Bullet points: zk‑SNARK privacy, relayer batching, selective disclosure, threat model mitigations.

## Scene 9 – Demo on Live Fork (15 s)
- Quick clip of `cast call` against live BSC mainnet read evidence (block number, asset config) to prove real‑chain anchoring.

## Scene 10 – Closing (10 s)
- Call‑to‑action: repository URL, demo link, X thread, video link.
- Fade out with SaltoPay logo.

**Total runtime ≈ 130 seconds** – well within the 180 s limit.
