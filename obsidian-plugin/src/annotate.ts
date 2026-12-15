export interface Span {
  from: number; // ch of first char, inclusive
  to: number; // ch after last char, exclusive
}
export interface HighlightSpan extends Span {
  inner: string;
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

export type Validation = { ok: true; text: string } | { ok: false; reason: string };

export function validateSelection(raw: string): Validation {
  const text = raw.trim();
  if (!text) return { ok: false, reason: "Nothing to link." };
  if (/\n|\r/.test(text)) return { ok: false, reason: "Selection spans more than one line." };
  if (text.includes("[[") || text.includes("]]")) return { ok: false, reason: "Selection already contains a link." };
  if (text.includes("|")) return { ok: false, reason: "Selection contains a | character." };
  return { ok: true, text };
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
