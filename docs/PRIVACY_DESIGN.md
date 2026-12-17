# Privacy Design

## Goals
- Preserve confidentiality of payroll amounts and participant identities.
- Ensure that only the intended recipient and an authorized auditor can view transaction details.

## Design Decisions
1. **Zero‑knowledge proofs** – All transfer amounts are encapsulated in zk‑SNARK notes; the relayer never sees the clear amount.
2. **Key derivation via EIP‑712** – Users sign a typed data message to derive a revocable key; the private key never leaves the browser.
3. **Batching & dummy traffic** – Payroll runs batch notes (max 5 × 5) and injects dummy notes to hide real transaction patterns.
4. **Selective disclosure** – Auditors receive a receipt that contains a proof of inclusion without revealing the full note.

## Threat Mitigations
| Threat | Mitigation |
|--------|------------|
| Amount leakage | zk‑SNARK proof hides amount; only auditor sees receipt proof. |
| Identity correlation | Use fresh derived keys per payroll cycle; no persistent on‑chain address linking. |
| Traffic analysis | Batch notes, add dummy notes, randomised timestamps. |

## Review
The design has been reviewed by the team and aligns with the privacy‑first requirements of the hackathon.
