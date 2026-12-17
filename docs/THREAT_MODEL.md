# Threat Model

## Overview
This document outlines the threat model for SaltoPay, a privacy‑first payroll application built on BNB Chain using Privacy Pools v2.

## Assets
- User private keys (derived via EIP‑712)
- Transaction notes on‑chain
- Relayer service
- ASP service
- Off‑chain UI and audit logs

## Threats
| Threat | Description | Impact | Mitigation |
|--------|-------------|--------|------------|
| Private key exposure | Keys stored only client‑side; never transmitted | Loss of funds | Use secure wallet integrations, hardware wallets, and never log keys. |
| Relayer deanonymisation | Relayer sees transaction metadata (timestamp, sender address) | Linkability | Batch notes, add dummy traffic, and hide timestamps in UI. |
| On‑chain linkage | Note IDs can be correlated across transactions | Privacy leakage | Use randomised note IDs and limit per‑transaction note count. |
| Replay attacks | Re‑use of notes | Funds theft | Include unique nonce in note commitments. |

## Security Controls
- Zero‑knowledge proofs ensure amounts are hidden.
- Encrypted payloads between client and relayer.
- Regular audits of ASP root key.

## Conclusion
The design mitigates the identified threats to an acceptable risk level for payroll use‑cases.
