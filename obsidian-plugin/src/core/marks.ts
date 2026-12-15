import type { FootnoteMark, LinkMark, Mark, QuestionMark } from "../types";

interface Range {
  from: number;
  to: number;
}
interface Comment extends Range {
  inner: string;
}

const FENCE_RE = /^ {0,3}(`{3,}|~{3,})/;
const LINK_RE = /(!?)\[\[([^\[\]\n]+?)\]\]/g;
const FOOTNOTE_RE = /\[\^([^\]\s]+)\](:?)/g;
export const HEADING_RE = /^#{1,6}[ \t]+(.+?)(?:[ \t]+#+)?[ \t]*$/;

/** Per line: true when the line is note body, false inside YAML frontmatter or a fenced code block (fences included). */
export function bodyMask(lines: string[]): boolean[] {
  const mask = new Array<boolean>(lines.length).fill(true);
  let i = 0;
  if (lines[0]?.trimEnd() === "---") {
    const end = lines.findIndex((l, j) => j > 0 && (l.trimEnd() === "---" || l.trimEnd() === "..."));
    for (; end > 0 && i <= end; i++) mask[i] = false;
  }
  let fence: string | null = null;
  for (; i < lines.length; i++) {
    const m = FENCE_RE.exec(lines[i]);
    if (fence) {
      mask[i] = false;
      if (m && m[1][0] === fence[0] && m[1].length >= fence.length && !lines[i].slice(m[0].length).trim()) fence = null;
    } else if (m) {
      mask[i] = false;
      fence = m[1];
    }
  }
  return mask;
}

/** Single-line `%%...%%` comments per line, plus the ranges hidden inside multi-line `%%` blocks. */
function scanComments(lines: string[], mask: boolean[]): { single: Comment[][]; hidden: Range[][] } {
  const single: Comment[][] = lines.map(() => []);
  const hidden: Range[][] = lines.map(() => []);
  let open = false;
  lines.forEach((line, i) => {
    if (!mask[i]) return;
    let pos = 0;
    if (open) {
      const close = line.indexOf("%%");
      if (close < 0) {
        hidden[i].push({ from: 0, to: line.length });
        return;
      }
      hidden[i].push({ from: 0, to: close + 2 });
      pos = close + 2;
      open = false;
    }
    for (;;) {
      const a = line.indexOf("%%", pos);
      if (a < 0) return;
      const b = line.indexOf("%%", a + 2);
      if (b < 0) {
        hidden[i].push({ from: a, to: line.length });
        open = true;
        return;
      }
      single[i].push({ from: a, to: b + 2, inner: line.slice(a + 2, b) });
      pos = b + 2;
    }
  });
  return { single, hidden };
}

const inside = (ranges: Range[], pos: number) => ranges.some((r) => pos >= r.from && pos < r.to);

function lineMarks(line: string, n: number, comments: Comment[], hidden: Range[]): Mark[] {
  const blocked = [...comments, ...hidden];
  const labels = new Set<Comment>();
  const out: Mark[] = [];

  for (const m of line.matchAll(LINK_RE)) {
    const from = m.index;
    if (m[1] || inside(blocked, from)) continue;
    const linkTo = from + m[0].length;
    const bar = m[2].indexOf("|");
    const label = comments.find((c) => c.from === linkTo);
    if (label) labels.add(label);
    out.push({
      type: "link",
      line: n,
      from,
      to: label ? label.to : linkTo,
      linkTo,
      target: bar < 0 ? m[2] : m[2].slice(0, bar),
      alias: bar < 0 ? null : m[2].slice(bar + 1),
      label: label ? label.inner.trim() : null,
    } satisfies LinkMark);
  }

  for (const c of comments) {
    if (labels.has(c) || line.slice(c.from - 2, c.from) === "]]") continue;
    const raw = c.inner.trim();
    const forceExplain = raw.startsWith("!");
    if (!forceExplain && !raw.includes("?")) continue;
    out.push({
      type: "question",
      line: n,
      from: c.from,
      to: c.to,
      text: forceExplain ? raw.slice(1).trim() : raw,
      forceExplain,
    } satisfies QuestionMark);
  }

  for (const m of line.matchAll(FOOTNOTE_RE)) {
    if (inside(blocked, m.index)) continue;
    const isDefinition = m[2] === ":" && m.index === 0;
    const to = m.index + m[0].length - (m[2] && !isDefinition ? 1 : 0);
    out.push({ type: "footnote", line: n, from: m.index, to, id: m[1] } satisfies FootnoteMark);
  }

  return out.sort((a, b) => a.from - b.from);
}

/** Every mark in a whole note. Lines and columns are 0-based over the full content, as in the Obsidian editor. */
export function parseMarks(content: string): Mark[] {
  const lines = content.split("\n");
  const mask = bodyMask(lines);
  const { single, hidden } = scanComments(lines, mask);
  return lines.flatMap((line, i) => (mask[i] ? lineMarks(line, i, single[i], hidden[i]) : []));
}

/** The mark covering a position, both edges included. */
export function markAt(marks: Mark[], line: number, ch: number): Mark | null {
  return marks.find((m) => m.line === line && ch >= m.from && ch <= m.to) ?? null;
}

/** Identity of a mark that survives edits elsewhere in the note. */
export function markKey(m: Mark): string {
  switch (m.type) {
    case "link":
      return `link:${m.target}|${m.label ?? ""}`;
    case "question":
      return `question:${m.text}`;
    case "footnote":
      return `footnote:${m.id}`;
  }
}

const PLAIN_RE = /\[\[([^\[\]\n]+?)\]\](?:%%[^\n]*?%%)?|==([^=\n]+?)==|%%[^\n]*?%%|\[\^[^\]\s]+\]/g;

/** A line with marks reduced to the words a reader sees, and the plain position of `ch`. */
function plainLine(line: string, ch: number): { text: string; pos: number } {
  let text = "";
  let last = 0;
  let pos = -1;
  for (const m of line.matchAll(PLAIN_RE)) {
    text += line.slice(last, m.index);
    if (pos < 0 && ch < m.index) pos = text.length - (m.index - ch);
    if (pos < 0 && ch < m.index + m[0].length) pos = text.length;
    const inner = m[1] ?? m[2];
    text += m[1] ? inner.slice(inner.indexOf("|") + 1) : (inner ?? "");
    last = m.index + m[0].length;
  }
  if (pos < 0) pos = text.length + Math.min(ch, line.length) - last;
  return { text: text + line.slice(last), pos };
}

/** The sentence containing `ch`, in plain words. */
export function sentenceAround(line: string, ch: number): string {
  const { text, pos } = plainLine(line, ch);
  let start = 0;
  let previous = "";
  for (const m of text.matchAll(/[.!?]+["'”’)\]]*(?=\s|$)/g)) {
    const end = m.index + m[0].length;
    const sentence = text.slice(start, end).trim();
    if (pos < end) return sentence;
    previous = sentence;
    start = end;
  }
  return text.slice(start).trim() || previous;
}

/** Text of the nearest markdown heading at or above `line`, ignoring frontmatter and code. */
export function headingAbove(lines: string[], line: number): string | null {
  const mask = bodyMask(lines.slice(0, line + 1));
  for (let i = line; i >= 0; i--) {
    const m = mask[i] ? HEADING_RE.exec(lines[i]) : null;
    if (m) return m[1];
  }
  return null;
}

export function countKeys(marks: Mark[]): Map<string, number> {
  const c = new Map<string, number>();
  for (const m of marks) c.set(markKey(m), (c.get(markKey(m)) ?? 0) + 1);
  return c;
}

/**
 * New, finished marks given how many marks per key were already known. Per key, the extra
 * occurrences nearest the cursor are new; the mark under the cursor waits. Updates `known`,
 * so each new mark is returned once; deletions lower the known count.
 */
export function takeNew(known: Map<string, number>, marks: Mark[], cursor: { line: number; ch: number }, under: Mark | null): Mark[] {
  const byKey = new Map<string, Mark[]>();
  for (const m of marks) byKey.set(markKey(m), [...(byKey.get(markKey(m)) ?? []), m]);
  for (const key of known.keys()) if (!byKey.has(key)) known.set(key, 0);
  const out: Mark[] = [];
  for (const [key, list] of byKey) {
    const have = known.get(key) ?? 0;
    if (list.length <= have) {
      known.set(key, list.length);
      continue;
    }
    const near = (m: Mark) => Math.abs(m.line - cursor.line) * 1e6 + Math.abs(m.from - cursor.ch);
    const fresh = list.filter((m) => m !== under).sort((a, b) => near(a) - near(b)).slice(0, list.length - have);
    known.set(key, have + fresh.length);
    out.push(...fresh);
  }
  return out.sort((a, b) => a.line - b.line || a.from - b.from);
}

/** The reader is still typing a label right after this link (`]]%%cla` with the cursor at its end). */
export function typingLabel(line: string, link: LinkMark, cursor: { line: number; ch: number }): boolean {
  return cursor.line === link.line && link.label === null && cursor.ch > link.linkTo && /^%{1,2}[^%\s]*%?$/.test(line.slice(link.linkTo, cursor.ch));
}
