#!/usr/bin/env bash
#
# record-take.sh — start/stop a single continuous screen recording.
# Pair with run-video-take.sh: start this rec (background), then run the take.
#
# Uses the macOS built-in `screencapture -v` (videos the full display).
# Alt: OBS for a multi-window capture; this is the zero-install path.
#
# Usage:
#   ./scripts/record-take.sh start     # begin recording the active display
#   ./scripts/record-take.sh stop [out.mp4]
#
# NOTE: this records the CURRENT key window/display. Arrange your layout
# BEFORE starting (terminal top-left with the take running, browser right).
set -euo pipefail
OUT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)/recordings"
mkdir -p "$OUT_DIR"
CMD="${1:-start}"

case "$CMD" in
  start)
    OUT="${OUT:-$OUT_DIR/walkthrough-$(date +%H%M%S).mp4}"
    echo ">> Recording active display -> $OUT"
    echo ">> ARRANGE YOUR LAYOUT NOW (terminal + browser), then press Enter in the
>>    take script to begin. Recording stays idle until you ctrl-c this."
    # screencapture -v: v = video. -x = no shutter sound. No built-in duration;
    # stop by sending SIGINT below via the 'stop' invocation on the same PID file.
    nohup screencapture -v -x "$OUT" >/dev/null 2>&1 &
    echo $! > "$OUT_DIR/.record.pid"
    echo "   pid=$(cat "$OUT_DIR/.record.pid")  out=$OUT"
    echo "   (When the take is done, run: $0 stop )"
    ;;
  stop)
    PID=
    [ -f "$OUT_DIR/.record.pid" ] && PID=$(cat "$OUT_DIR/.record.pid")
    if [ -n "${PID:-}" ] && kill -0 "$PID" 2>/dev/null; then
      kill -INT "$PID" 2>/dev/null || true
      wait "$PID" 2>/dev/null || true
      echo ">> Stopped. Encoding to MP4 (screencapture -v writes .mov; converting)..."
      MOV=$(ls -t "$OUT_DIR"/walkthrough-*.mov 2>/dev/null | head -1)
      [ -n "${MOV:-}" ] && \
        { /usr/local/bin/ffmpeg -y -i "$MOV" -c:v libx264 -preset veryfast -crf 23 \
              -vf scale=1920:-1 -c:a aac "$OUT" 2>/dev/null \
           || echo "   (ffmpeg not found; the raw .mov is at $MOV)"; }
      echo ">> Saved: ${OUT:-$MOV}"
    else
      echo ">> No recording PID found (already stopped?)."
    fi
    rm -f "$OUT_DIR/.record.pid"
    ;;
  *)
    echo "usage: $0 {start|stop [out.mp4]}" >&2; exit 1
    ;;
esac