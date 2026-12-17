#!/usr/bin/env bash
# Correct required-3 integrity check (wasm lives in <dir>/<dir>_js/).
cd "$(dirname "$0")"
B=privacy-pools-v2-monorepo/packages/circuits/build
for d in deposit transact_1x1 transact_1x2; do
  echo "=== $d ==="
  for name in "groth16_pkey.zkey" "groth16_vkey.json" "grossed"; do :; done
  # zkey + vkey at dir root
  for pat in "groth16_pkey.zkey" "groth16_vkey.json"; do
    f="$B/$d/$pat"
    if [ ! -f "$f" ]; then echo "  MISSING $f"; continue; fi
    sz=$(stat -f%z "$f"); if head -c 40 "$f" | grep -q "version https"; then echo "  POINTER $f ($sz b)"; else echo "  REAL $f ($sz b)"; fi
  done
  # wasm in <d>_<suffix>_js or any subdir. find one *.wasm under the dir.
  w=$(find "$B/$d" -name '*.wasm' 2>/dev/null | head -1)
  if [ -z "$w" ]; then echo "  MISSING *.wasm"; else
    sz=$(stat -f%z "$w"); if head -c 40 "$w" | grep -q "version https"; then echo "  POINTER $w ($sz b)"; else echo "  REAL $w ($sz b)"; fi
  fi
done