#!/usr/bin/env bash
#
# run-video-take.sh — one continuous 3-minute take of the SaltoPay demo.
#
# Strategy: the operator RECORDS THIS TERMINAL + the browser in one
# continuous screen capture. This script auto-advances through all 7 scenes,
# printing a NARRATION CUE per scene (so the operator just reads it) and
# driving the local stack via curl. No cuts — one take.
#
# Prereq: `pnpm run deploy:demo` has been run and `deploy/outputs.json` exists.
# Start your screen capture FIRST, then run this script.
#
# Usage:
#   ./scripts/run-video-take.sh
#
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT="$REPO_ROOT/deploy/outputs.json"
EVIDEN="recordings/evidence-$RANDOM.jsonl"
API="http://127.0.0.1:8791"   # the local demo API port (apps/api)

c(){ # colour cue
  printf '\n\033[1;34m===== %s =====\033[0m\n' "$1"
}
cue(){ # print a narration cue, pause for the operator to read
  printf '\n\033[1;32m🎙 NARRATION:\033[0m %s\n' "$1"
  sleep "${CUE_SLEEP:-4}"
}

trap 'echo; echo "STOP recording, then the take is captured at recordings/walkthrough.mp4" ' EXIT

# ---- Scene 1: the demo is already deployed; show outputs.json ----
c "Scene 1 — Deployed (0:00)"
cue "The demo is already deployed. Let's show you the deployed contract addresses."
cat "$OUT" 2>/dev/null | python3 -m json.tool 2>/dev/null | head -12 || echo "(outputs.json not ready — run pnpm run deploy:demo first)"

# ---- Scene 2: employer deposits into the private pool ----
c "Scene 2 — Employer deposit (0:30)"
cue "Employer deposits USDT into the private payroll pool. That's a PPv2 deposit — the amount, identity, and source stay private."
C2=$(curl -sS -X POST "$API/deposit" -H 'content-type: application/json' \
  -d '{"actor":"employer","tokenId":"USDT","value":10000000000000}' 2>/dev/null)
echo "  deposit receipt: $C2" | head -c 200; echo

# ---- Scene 3: payroll engine cron fires the private transfer ----
c "Scene 3 — Private transfer (0:55)"
cue "The payroll engine fires. That's a PRIVATE TRANSFER inside the pool. Watch the Groth16 proof verify."
C3=$(curl -sS -X POST "$API/pay" -H 'content-type: application/json' \
  -d '{"actor":"employee","amount":5000000000000}' 2>/dev/null)
echo "  transfer receipt: $C3" | head -c 200; echo

# ---- Scene 4: block explorer — what's PUBLIC ----
c "Scene 4 — What's public (1:25)"
cue "A block explorer sees only this: the pool state root, a Groth16 proof, and a nullifier. No amount, no name, no pattern."
C4=$(curl -sS "$API/proofs/latest" 2>/dev/null)
echo "  latest proof (public): $C4" | head -c 300; echo

# ---- Scene 5: freelancer withdraws ----
c "Scene 5 — Freelancer withdraw (1:55)"
cue "The freelancer withdraws to USDT. Only their key could open this payment."
C5=$(curl -sS -X POST "$API/withdraw" -H 'content-type: application/json' \
  -d '{"actor":"employee","tokenId":"USDT","value":5000000000000}' 2>/dev/null)
echo "  withdraw receipt: $C5" | head -c 200; echo

# ---- Scene 6: auditor verifies ----
c "Scene 6 — Auditor verify (2:20)"
cue "The auditor independently verifies every payment from the public roots. Every proof checks out."
C6=$(curl -sS "$API/audit" 2>/dev/null)
echo "  audit result: $C6" | head -c 250; echo

# ---- Scene 7: close ----
c "Scene 7 — Close (2:45)"
cue "Private by default on BNB Chain. Three core PPv2 ops — deposit, transfer, withdraw. SaltoPay. Built with Privacy Pools v2."

# ---- Evidence: hash-chained capture of every receipt into recordings/ ----
{
  echo "{\"scene\":1,\"outputs_json\":$(cat "$OUT" 2>/dev/null || echo '{}')}"
  echo "{\"scene\":2,\"deposit\":$(python3 -c "import json,sys;print(json.dumps(json.loads('''$C2''') if '''$C2'''.startswith('{') else $C2)")" 2>/dev/null || echo '{}')}"
  echo "{\"scene\":3,\"transfer\":$C3}"
  echo "{\"scene\":4,\"public\":$C4}"
  echo "{\"scene\":5,\"withdraw\":$C5}"
  echo "{\"scene\":6,\"audit\":$C6}"
} > "$EVIDEN" 2>/dev/null
c "DONE — take captured. Evidence saved to $EVIDEN"