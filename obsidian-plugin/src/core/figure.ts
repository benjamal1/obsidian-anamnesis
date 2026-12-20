import type { FigureContext } from "../types";

/** Every `$$` block right after `line`, copied exactly, up to the next line of prose. "" when none follows. */
export function formulaBlocksAfter(lines: string[], line: number): string {
  const blocks: string[] = [];
  let i = line + 1;
  while (i < lines.length) {
    const t = lines[i].trim();
    if (t === "") {
      i++;
      continue;
    }
    if (t !== "$$") break;
    const end = lines.findIndex((l, j) => j > i && l.trim() === "$$");
    if (end < 0) break;
    blocks.push(lines.slice(i, end + 1).join("\n"));
    i = end + 1;
  }
  return blocks.join("\n\n");
}

const IMAGE_EMBED_RE = /!\[\[([^\]|#\n]+?\.(?:png|jpe?g|webp|gif|svg))(?:\|[^\]\n]*)?\]\]|!\[[^\]]*\]\(([^)\n]+?\.(?:png|jpe?g|webp|gif|svg))\)/i;

/**
 * Find the image embed belonging to a diagram mark (on the line immediately above, or on the same line).
 * Returns the exact Markdown embed string and the image target path.
 */
export function imageEmbedForDiagram(lines: string[], line: number): { embed: string; target: string } | null {
  for (const idx of [line - 1, line, line - 2]) {
    if (idx < 0 || idx >= lines.length) continue;
    const l = lines[idx].trim();
    if (!l) continue;
    const m = IMAGE_EMBED_RE.exec(l);
    if (m) return { embed: m[0], target: (m[1] ?? m[2]).trim() };
    if (idx === line - 1) break; // stop if the previous non-blank line is prose, not an image
  }
  return null;
}

/**
 * Text as the reader sees it: link aliases, no highlight marks, comments, or Anamnesis `^{kind}` markers.
 * Preserves LaTeX `^{...}` inside `$...$` and `$$...$$` math spans.
 */
export function plainText(s: string): string {
  // Split around display ($$...$$) and inline ($...$) math so LaTeX superscripts are never stripped.
  const parts = s.split(/(\$\$[\s\S]*?\$\$|\$(?!\s)[^$\n]+?(?<!\s)\$)/g);
  return parts
    .map((part, idx) => {
      if (idx % 2 === 1) return part; // math span: leave untouched
      return part
        .replace(/\[\[[^\]|]*\|([^\]]*)\]\](?:\^\{[^}]*\})?/g, "$1")
        .replace(/\[\[([^\]]*)\]\](?:\^\{[^}]*\})?/g, "$1")
        .replace(/%%[^%]*%%/g, "")
        .replace(/\^\{[a-z-]+\}/gi, "")
        .replace(/==/g, "");
    })
    .join("");
}

/**
 * A formula or diagram note's body: the tutor's words around the artifact, copied exactly from the source.
 * A quote the source does not contain is replaced by the source paragraph, so the note never cites invented text.
 */
export function figureNoteBody(p: {
  kind: "formula" | "diagram";
  context: FigureContext;
  artifact: string;
  paragraph: string;
  sourceLink: string;
}): string {
  const paragraph = plainText(p.paragraph).trim();
  const quote = p.context.quote.trim();
  const cited = quote && paragraph.includes(quote) ? quote : paragraph;
  return [
    `> [!abstract] ${p.kind === "formula" ? "Formula" : "Diagram"}`,
    `> ${p.context.abstract.trim()}`,
    "",
    p.artifact.trim(),
    "",
    ...p.context.lines.map((l) => `- ${l.trim()}`),
    "",
    "> [!quote] Source",
    `> ${cited}`,
    `> ${p.sourceLink}`,
    ...(p.context.boundaries.trim() ? ["", "## Boundaries", p.context.boundaries.trim()] : []),
  ].join("\n");
}
