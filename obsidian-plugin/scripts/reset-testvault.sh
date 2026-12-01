#!/usr/bin/env bash
# Recreate /tmp/aieduc-testvault from read-only copies of real vault notes,
# then install the built plugin. Run `bun run build` first.
set -euo pipefail
SRC="$HOME/BJsObsidianVault"
V=/tmp/aieduc-testvault
HERE="$(cd "$(dirname "$0")/.." && pwd)"
[ -f "$HERE/main.js" ] || { echo "run bun run build first" >&2; exit 1; }

rm -rf "$V"
mkdir -p "$V/.obsidian/plugins/aieduc-annotate"

cp_to() { mkdir -p "$V/$(dirname "$1")"; cp "$SRC/$1" "$V/$1"; }

CV="02 AREAS/YoutubeCourses/ImageProcessingCVNotes"
for f in "$SRC/$CV"/*.md; do cp_to "$CV/$(basename "$f")"; done
# slide images those notes embed
ATT="03 RESOURCES/RawFilesAttachments/FPCV"
grep -ho '!\[\[[^]|]*' "$SRC/$CV"/*.md | sed 's/!\[\[//' | sort -u | while read -r img; do
  [ -f "$SRC/$ATT/$img" ] && cp_to "$ATT/$img" || true
done
# project source notes (top level only, not transcripts/)
S="02 AREAS/Class/EDUC1485/FinalProject/Sources"
for f in "$SRC/$S"/*.md; do cp_to "$S/$(basename "$f")"; done

# colored-highlight test line, added to the vault copy only
printf '\nColored highlight test: we study ==🟡Remember this idea== today.\n' >> "$V/$CV/FPCV01-ImageFormationOverview.md"

echo '{"nativeMenus": false}' > "$V/.obsidian/app.json"
echo '["aieduc-annotate"]' > "$V/.obsidian/community-plugins.json"
cp "$HERE/manifest.json" "$HERE/main.js" "$V/.obsidian/plugins/aieduc-annotate/"

cat > "$V/README.md" <<EOF
# aieduc-testvault

Throwaway vault for the aieduc-annotate plugin. Notes are read-only copies from ~/BJsObsidianVault (nothing is written back).

| Path | What |
|---|---|
| $CV/ | every image processing note (FPCV01 and FPCV02 hold real highlights and links) |
| $ATT/ | slide images those notes embed |
| $S/ | project source notes from the brainstorm (no transcripts/ folder) |

Reset: \`obsidian-plugin/scripts/reset-testvault.sh\` in the aieduc-finalproj repo (rebuilds this vault, reinstalls the built plugin). Reload afterwards: \`obsidian vault=aieduc-testvault plugin:reload id=aieduc-annotate\`.
EOF
echo "reset done: $(find "$V" -type f | wc -l) files"
