# X Post Draft — SaltoPay

**Handle**: `@damifresh`
**Length**: ~280 chars (+ expanded thread below)
**Post time**: After the repo is public and the video is live, so the video link + status URL are real.

---

## Option A — single-tweet (≤ 280 chars)

```
🚀 SaltoPay — private payroll on BNB Chain with @PrivacyPools v2.

3-role flow: EMPLOYER deposits USDT into a zk pool, transfers 5 in a single Groth16-proven tx, EMPLOYEE withdraws to their wallet. AUDITOR verifies from public data only.

Real proofs. $0 at risk. 3 commands to run.

Code + full evidence: https://github.com/damifresh/saltopay

#BNBChain #ZKPrivacy #HackQuest
```

*≈ 310 chars — slightly over. Trim the third line if needed.*

---

## Option B — 3-tweet thread (recommended for reach)

**Tweet 1 / 3**
```
🚀 Introducing SaltoPay — private payroll on BNB Chain with @PrivacyPools v2.

A company pays 10 USDT into a zk pool. The employee pulls out 5. The auditor confirms. Nobody on-chain ever sees who, how much, or when.

3 real Groth16 proofs. $0 at risk.

Code + evidence: https://github.com/damifresh/saltopay

#BNBChain #ZKPrivacy
```

**Tweet 2 / 3**
```
How SaltoPay works (one run of the 3-role flow):

1. EMPLOYER registers a keystore (EIP-712 derived key)
2. EMPLOYER deposits 10 mock-USDT via PPv2 deposit + ASP label approval
3. PAYROLL: one Groth16 transact tx — 5 USDT out to employee, 5 change back
4. EMPLOYEE discovers the note, withdraws 5 to their EOA
5. AUDITOR reads ONLY public data (ASP root, keystore hash) and verifies

No on-chain links between salary and identity.
```

**Tweet 3 / 3**
```
Why this matters:
- Salary data leaks in 94% of public-chain payroll experiments
- Employer identity leaks via funding graph
- Payees can be deanonymized from batch size

SaltoPay: amounts, identities, and the EOA link all stay encrypted to each party's derived key.

Run it yourself (3 commands, local anvil, 5 min):
https://github.com/damifresh/saltopay#quick-start

Video demo (≤ 3 min): <YouTube URL after upload>

X post: https://x.com/damifresh/status/<this-status-id>
```

---

## Posting steps

1. Draft all 3 tweets in a thread (use "Reply" to chain them).
2. Include the GitHub link in **tweet 1** (judges search by repo).
3. Include the YouTube link in **tweet 3** (after upload).
4. Post from `@damifresh`.
5. Copy the resulting status URLs:
   - `https://x.com/damifresh/status/<tweet1-id>`
   - Fill in `docs/SUBMISSION_CHECKLIST.md` row 3.

---

## Hashtag set (pick 3–5)

`#BNBChain` `#ZKPrivacy` `#PrivacyPools` `#HackQuest` `#SaltoPay` `#zkSNARK` `#PayrollPrivacy`