#!/usr/bin/env bash
# Reset dev/aieduc-testvault to its committed state, then install the built plugin
# and the two third-party plugins the notes need. Run `bun run build` first.
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"
REPO="$(cd "$HERE/.." && pwd)"
T=dev/aieduc-testvault
V="$REPO/$T"
REAL="$HOME/BJsObsidianVault/.obsidian/plugins"
[ -f "$HERE/main.js" ] || { echo "run bun run build first" >&2; exit 1; }

# Undo edits and remove notes the plugin or an agent created.
git -C "$REPO" restore --source=HEAD --worktree -- "$T"
git -C "$REPO" clean -fdq -- "$T"

install() { # install <id> <src dir>: code only, never data.json
  mkdir -p "$V/.obsidian/plugins/$1"
  for f in manifest.json main.js styles.css; do
    if [ -f "$2/$f" ]; then cp "$2/$f" "$V/.obsidian/plugins/$1/"; fi
  done
}
install aieduc-annotate "$HERE"
install fileclass "$REAL/fileclass"
install image-kit "$REAL/image-kit"

obsidian vault=aieduc-testvault plugin:reload id=aieduc-annotate 2>/dev/null || true
echo "reset done: $(find "$V" -type f -not -path '*/.obsidian/*' | wc -l | tr -d ' ') notes and images"
