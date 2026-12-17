#!/usr/bin/env bash
# Damage census + required-3 integrity check for the circuits/build tree.
cd "$(dirname "$0")"
B=privacy-pools-v2-monorepo/packages/circuits/build
total=0; ptr=0; real=0
for f in $(find "$B" -type f \( -name '*.zkey' -o -name '*.wasm' -o -name '*.r1cs' -o -name '*.sym' \) 2>/dev/null); do
  total=$((total+1))
  if head -c 40 "$f" 2>/dev/null | grep -q "version https://git-lfs"; then ptr=$((ptr+1)); else real=$((real+1)); fi
done
echo "circuit artifact files: $total | pointer-corrupted: $ptr | real: $real"
echo ""
echo "required-3 (deposit / transact_1x1 / transact_1x2) integrity:"
for d in deposit transact_1x1 transact_1x2; do
  ok=1
  for pat in "groth16_pkey.zkey" "%.wasm" "groth16_vkey.json"; do
    f=$(find "$B/$d" -name "$pat" -maxdepth 3 2>/dev/null | head -1)
    if [ -z "$f" ]; then ok=0; echo "  $d: MISSING $pat"; continue; fi
    if head -c 40 "$f" 2>/dev/null | grep -q "version https://git-lfs"; then ok=0; echo "  $d: POINTER $f"; fi
  done
  if [ "$ok" = 1 ]; then echo "  $d: REAL (provable)"; fi
done