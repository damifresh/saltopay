#!/usr/bin/env bash
#
# deploy-fly.sh — deploy the SaltoPay demo to Fly.io (no billing required).
#
# Prereqs:
#   flyctl installed + logged in:
#     curl -L https://fly.io/install.sh | sh
#     flyctl login
#
# Usage (from repo root):
#   ./deploy/deploy-fly.sh          # auto-detect org, reuse existing app if present
#
# Prints the live URL (https://salto-pay.<org>.fly.dev) when the app is up.
#
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

if ! command -v flyctl >/dev/null 2>&1; then
  echo "error: flyctl not installed. Run:  curl -L https://fly.io/install.sh | sh" >&2
  exit 1
fi
if ! flyctl auth status >/dev/null 2>&1; then
  echo "error: not logged in. Run:  flyctl login" >&2
  exit 1
fi

echo ">> Deploying SaltoPay to Fly.io (no billing required) ..."
flyctl deploy --config deploy/fly.toml --remote-only "$@"

echo
echo ">> APP LIVE — the URL printed above is your 'App website' submission link."
echo "   Form: https://salto-pay.<org>.fly.dev  (healthz: /healthz)"
echo "   First request wakes the box (~5-15s cold start). Record the video while warm."