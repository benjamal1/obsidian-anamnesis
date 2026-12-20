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

/** Text as the reader sees it: link aliases, no highlight marks, comments or kind markers. */
export function plainText(s: string): string {
  return s
    .replace(/\[\[[^\]|]*\|([^\]]*)\]\]/g, "$1")
    .replace(/\[\[([^\]]*)\]\]/g, "$1")
    .replace(/%%[^%]*%%/g, "")
    .replace(/\^\{[^}]*\}/g, "")
    .replace(/==/g, "");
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
