# X Post Thread — SaltoPay

**Handle**: `@crypt_certified`
**Format**: 3-tweet thread, each tweet under 250 chars.
**Post time**: After the repo is public and the video is live.

---

## Thread (copy-paste ready)

### Tweet 1 / 3

```
Payroll on a public chain leaks 3 things — who got paid, how much, who paid them.

SaltoPay hides all three on BNB Chain. Employer deposits 10 USDT into a PPv2 private pool. Employee withdraws 5. Auditor confirms, sees nothing.

3× Groth16. One 1-to-2 transact. @buildonbase

🧵1/3
```
*≈ 244 chars*

### Tweet 2 / 3

```
Real Groth16, end-to-end:
• EMPLOYER deposits 10 USDT → PPv2 private pool
• 1-to-2 transact → 5 USDT to employee, 5 back as change
• EMPLOYEE withdraws 5 USDT to their own wallet
• AUDITOR verifies from public data only

Amounts, identities, employer link — all off-chain.

🧵2/3
```
*≈ 244 chars*

### Tweet 3 / 3

```
Live on local anvil ($0, chainId 11155111):

github.com/damifresh/saltopay
recordings/evidence-green.jsonl (hash-chained, verifies in seconds)

Video: <YouTube URL once uploaded>

@buildonbase
#BNBChain #PrivacyPools #zkSNARK
```
*≈ 160 chars before the YouTube link*

---

## Posting steps (CryptoMania-style)

1. Paste Tweet 1 as the first post of the thread.
2. "Reply" to post Tweet 2, then "Reply" to post Tweet 3 (use the thread feature on X).
3. Replace `<YouTube URL once uploaded>` in Tweet 3 with the real `https://youtu.be/<id>` once the video is live on YouTube (unlisted is fine).
4. Post from `@crypt_certified`.
5. Copy the resulting status URL of **Tweet 1** (e.g. `https://x.com/crypt_certified/status/1234…`) and fill it into:
   - `docs/SUBMISSION_CHECKLIST.md` → row 3
   - `README.md` → "X post" line
6. Use that same URL as the **X post** link in the HackQuest submission form.

## Hashtags (already in tweet 3; can be added to tweet 1 if space allows)

`#BNBChain` `#ZKPrivacy` `#PrivacyPools` `#ZKSummit` `#HackQuest` `#PayrollPrivacy`