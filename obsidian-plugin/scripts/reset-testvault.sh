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
install aieduc-annotate "$HERE"  # main.js, manifest.json, styles.css
printf '%s\n' '{"settings":{"atomicFolder":"Atomic Notes"}}' > "$V/.obsidian/plugins/aieduc-annotate/data.json"
install fileclass "$REAL/fileclass"
install image-kit "$REAL/image-kit"

# Reload in the isolated Obsidian (never the CLI, which reaches the real vault).
bun "$HERE/scripts/install.ts" >/dev/null 2>&1 || true
echo "reset done: $(find "$V" -type f -not -path '*/.obsidian/*' | wc -l | tr -d ' ') notes and images"
