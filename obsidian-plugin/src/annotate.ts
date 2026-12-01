export interface Span {
  from: number; // ch of first char, inclusive
  to: number; // ch after last char, exclusive
}
export interface HighlightSpan extends Span {
  inner: string;
}
export interface LinkSpan extends Span {
  target: string;
  alias: string | null;
}

/** The ==highlight== span containing ch (markers count as inside, both edges included). */
export function findHighlightAt(line: string, ch: number): HighlightSpan | null {
  const re = /==([^=\n]+?)==/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    const from = m.index;
    const to = from + m[0].length;
    if (ch >= from && ch <= to) return { from, to, inner: m[1] };
  }
  return null;
}

/** The [[link]] containing ch. Embeds (![[...]]) are skipped. */
export function findLinkAt(line: string, ch: number): LinkSpan | null {
  const re = /(!?)\[\[([^\[\]\n]+?)\]\]/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    if (m[1]) continue;
    const from = m.index;
    const to = from + m[0].length;
    if (ch >= from && ch <= to) {
      const bar = m[2].indexOf("|");
      return bar < 0
        ? { from, to, target: m[2], alias: null }
        : { from, to, target: m[2].slice(0, bar), alias: m[2].slice(bar + 1) };
    }
  }
  return null;
}

export type Validation = { ok: true; text: string } | { ok: false; reason: string };

export function validateSelection(raw: string): Validation {
  const text = raw.trim();
  if (!text) return { ok: false, reason: "Nothing to link." };
  if (/\n|\r/.test(text)) return { ok: false, reason: "Selection spans more than one line." };
  if (text.includes("[[") || text.includes("]]")) return { ok: false, reason: "Selection already contains a link." };
  if (text.includes("|")) return { ok: false, reason: "Selection contains a | character." };
  return { ok: true, text };
}

export const NAME_RE = /^[A-Z][A-Za-z0-9]*(-[A-Z][A-Za-z0-9]*)*$/;

export function validateName(raw: string): string | null {
  const name = raw.trim();
  return name.length <= 60 && NAME_RE.test(name) ? name : null;
}

export const EXAMPLES: ReadonlyArray<{ text: string; sentence: string; name: string }> = [
  {
    text: "limitation",
    sentence:
      "Then, while the pinhole camera is great in terms of clarity, it does not gather enough light. To address this limitation, we use lenses.",
    name: "LimitationofPinholeCameras",
  },
  {
    text: "each point in the scene now projects onto a single point in the image",
    sentence:
      "The pinhole blocks most rays, so each point in the scene now projects onto a single point in the image.",
    name: "PinholePurpose-ImageFormation",
  },
];

export function buildPrompt(p: { text: string; context: string; title: string }): string {
  const ex = EXAMPLES.map(
    (e) => `Link text: ${e.text}\nContext: ${e.sentence}\nName: ${e.name}`,
  ).join("\n\n");
  return [
    "Pick an Obsidian note filename for the concept a reader marked as a link.",
    "Rules: condensed PascalCase, no spaces, hyphens separate parts, drop small words such as \"of\" and \"and\" (keep them only when dropping changes the meaning). Use the context to decide which concept the link text means. Max 60 characters.",
    "Reply with the name only, on one line. No quotes, no extension, no explanation.",
    "",
    "Examples:",
    ex,
    "",
    "Now this one:",
    `Note title: ${p.title}`,
    `Link text: ${p.text}`,
    `Context: ${p.context}`,
    "Name:",
  ].join("\n");
}

/** Paragraph (run of non-blank lines) around lineNo. */
export function paragraphAround(lines: string[], lineNo: number): string {
  let a = lineNo;
  let b = lineNo;
  while (a > 0 && lines[a - 1].trim() !== "") a--;
  while (b < lines.length - 1 && lines[b + 1].trim() !== "") b++;
  return lines.slice(a, b + 1).join(" ");
}

export function firstHeading(content: string, fallback: string): string {
  const m = /^# (.+)$/m.exec(content);
  return m ? m[1].trim() : fallback;
}

const COLOR_RE = /^(?:🔴|🟠|🟡|🟢|🔵|🟣)\s*/u;

/** Drop the leading color emoji of a colored highlight (==🟡text==). */
export function stripHighlightColor(inner: string): string {
  return inner.replace(COLOR_RE, "");
}

export interface LinkTarget extends Span {
  raw: string;
}

/**
 * What the link action replaces on one line. A selection wins, except when
 * `preferHighlight` is set (right-click menu, where Obsidian auto-selects the
 * word under the pointer) and the selection lies inside a ==highlight==:
 * then the whole highlight, markers included, is replaced.
 */
export function resolveLinkTarget(line: string, from: number, to: number, preferHighlight: boolean): LinkTarget | null {
  if (from !== to) {
    if (preferHighlight) {
      const h = findHighlightAt(line, from);
      if (h && to <= h.to) return { from: h.from, to: h.to, raw: stripHighlightColor(h.inner) };
    }
    return { from, to, raw: line.slice(from, to) };
  }
  const h = findHighlightAt(line, from);
  return h ? { from: h.from, to: h.to, raw: stripHighlightColor(h.inner) } : null;
}

export interface LocatedLink extends LinkSpan {
  line: number;
}

/**
 * Every [[link]] in the document whose target is one of `targets`, nearest to
 * (nearLine, nearCh) first by line, then by column. Embeds are skipped.
 */
export function locateLink(lines: string[], targets: string[], nearLine: number, nearCh: number): LocatedLink | null {
  let best: LocatedLink | null = null;
  let bestKey = Infinity;
  const re = /(?<!!)\[\[([^\[\]\n|]+?)(?:\|([^\[\]\n]*))?\]\]/g;
  lines.forEach((text, line) => {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text))) {
      if (!targets.includes(m[1])) continue;
      const key = Math.abs(line - nearLine) * 1e6 + Math.abs(m.index - nearCh);
      if (key < bestKey) {
        bestKey = key;
        best = { line, from: m.index, to: m.index + m[0].length, target: m[1], alias: m[2] ?? null };
      }
    }
  });
  return best;
}
