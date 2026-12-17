# SaltoPay — deploy to Fly.io (NO billing required, 1 free box, ~16h/mo allowance)
#
# The whole demo (3-role web app + API + evidence) runs as ONE Fly machine.
# This is the replacement for the Render deploy path (Render needs a billing
# method; Fly's free box does not).
#
# Prereqs (one-time, operator):
#   1. Install flyctl:      curl -L https://fly.io/install.sh | sh
#   2. Login:               flyctl login
#   3. (only once per repo) The app/org is created on first deploy.
#
# To deploy (operator):
#   flyctl deploy --remote-only --config deploy/fly.toml
#   ...then read the printed URL:  https://salto-pay.<org>.fly.dev
#
# The Dockerfile at repo root builds the demo and EXPOSEs 8080 (the app listens
# on 8080). fly.io routes the public port to 8080.
#
# NOTE: the machine sleeps after ~10 min idle; the first request wakes it
# (~5-15s cold start). For the submission, record the walkthrough while the
# box is warm, or keep a tiny keepalive hitting /healthz.
#
# Alt: if you only need a static demo site (no backend), the Web layer is also
# deployable to Cloudflare Pages for a permanent 24/7 URL. See docs for detail.