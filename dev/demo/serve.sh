#!/usr/bin/env bash
# Serve the demo review page with comments.
#   http://127.0.0.1:8781/dev/demo/index.html   (or this Mac's Tailscale name instead of 127.0.0.1)
# Comments save to dev/demo/.comments/index.html.json through its own commentd on port 8780,
# so they do not mix with other pages on the shared commentd (port 8779).
set -euo pipefail
REPO="$(cd "$(dirname "$0")/../.." && pwd)"
COMMENTD="$HOME/.agents/skills/show-me/commentd"
lsof -nP -iTCP:8780 -sTCP:LISTEN >/dev/null 2>&1 || nohup "$COMMENTD" "$REPO/dev/demo" --host 0.0.0.0 --port 8780 >/tmp/anamnesis-commentd.log 2>&1 &
lsof -nP -iTCP:8781 -sTCP:LISTEN >/dev/null 2>&1 || nohup python3 -m http.server 8781 --bind 0.0.0.0 --directory "$REPO" >/tmp/anamnesis-demo-http.log 2>&1 &
sleep 1
echo "Review page: http://127.0.0.1:8781/dev/demo/index.html"
