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

/** Per line: true when the line is note body, false inside YAML frontmatter, fenced code blocks, or display math `$$` blocks. */
export function bodyMask(lines: string[]): boolean[] {
  const mask = new Array<boolean>(lines.length).fill(true);
  let i = 0;
  if (lines[0]?.trimEnd() === "---") {
    const end = lines.findIndex((l, j) => j > 0 && (l.trimEnd() === "---" || l.trimEnd() === "..."));
    for (; end > 0 && i <= end; i++) mask[i] = false;
  }
  let fence: string | null = null;
  let inMath = false;
  for (; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (!fence && trimmed === "$$") {
      mask[i] = false;
      inMath = !inMath;
      continue;
    }
    if (inMath) {
      mask[i] = false;
      continue;
    }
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

/** Inline code spans (`` `x` ``) and inline math (`$x$`, `$$x$$`) on one line: their text is literal, never a mark. */
function literalSpans(line: string): Range[] {
  const out: Range[] = [];
  if (line.includes("`")) {
    for (const m of line.matchAll(/(`+)[^`]*?\1/g)) out.push({ from: m.index, to: m.index + m[0].length });
  }
  if (line.includes("$")) {
    for (const m of line.matchAll(/\$\$[^$\n]+?\$\$|\$(?!\s)[^$\n]+?(?<!\s)\$/g)) {
      if (!inside(out, m.index)) out.push({ from: m.index, to: m.index + m[0].length });
    }
  }
  return out;
}

/** A label still being typed right after a link: `]]%`, `]]%%cla`, `]]^`, `]]^{def`. */
const HALF_COMMENT_LABEL = /^%%[^%\s]*%?$/;
const CARET_LABEL_RE = /^\^\{([^{}\n]+)\}/;
const HALF_CARET_LABEL_RE = /^\^(?:\{[^{}\s]*)?$/;

/** Single-line `%%...%%` comments per line, plus the ranges hidden inside multi-line `%%` blocks. */
function scanComments(lines: string[], mask: boolean[], lit: Range[][]): { single: Comment[][]; hidden: Range[][] } {
  const single: Comment[][] = lines.map(() => []);
  const hidden: Range[][] = lines.map(() => []);
  let open = false;
  lines.forEach((line, i) => {
    if (!mask[i]) return;
    const next = (from: number) => {
      for (let a = line.indexOf("%%", from); a >= 0; a = line.indexOf("%%", a + 1)) if (!inside(lit[i], a)) return a;
      return -1;
    };
    let pos = 0;
    if (open) {
      const close = next(0);
      if (close < 0) {
        hidden[i].push({ from: 0, to: line.length });
        return;
      }
      hidden[i].push({ from: 0, to: close + 2 });
      pos = close + 2;
      open = false;
    }
    for (;;) {
      const a = next(pos);
      if (a < 0) return;
      const b = next(a + 2);
      if (b < 0) {
        hidden[i].push({ from: a, to: line.length });
        open = !(line.slice(a - 2, a) === "]]" && HALF_COMMENT_LABEL.test(line.slice(a)));
        return;
      }
      single[i].push({ from: a, to: b + 2, inner: line.slice(a + 2, b) });
      pos = b + 2;
    }
  });
  return { single, hidden };
}

const inside = (ranges: Range[], pos: number) => ranges.some((r) => pos >= r.from && pos < r.to);

const QUESTION_CARET_RE = /(?:==([^=\n]+?)==)?\^\{question\}/gi;

function lineMarks(line: string, n: number, comments: Comment[], hidden: Range[], lit: Range[]): Mark[] {
  const blocked = [...comments, ...hidden, ...lit];
  const labels = new Set<Comment>();
  const linkCaretEnds = new Set<number>();
  const out: Mark[] = [];

  for (const m of line.matchAll(LINK_RE)) {
    const from = m.index;
    if (m[1] || inside(blocked, from)) continue;
    const linkTo = from + m[0].length;
    const bar = m[2].indexOf("|");
    const after = line.slice(linkTo);

    // 1) New spec 1c caret marker: `[[term]]^{kind}` or `[[term]]^{null}`
    const caret = CARET_LABEL_RE.exec(after);
    if (caret) {
      const rawLabel = caret[1].trim();
      const isDeferred = rawLabel.toLowerCase() === "null";
      const to = linkTo + caret[0].length;
      linkCaretEnds.add(linkTo);
      out.push({
        type: "link",
        line: n,
        from,
        to,
        linkTo,
        target: bar < 0 ? m[2] : m[2].slice(0, bar),
        alias: bar < 0 ? null : m[2].slice(bar + 1),
        label: isDeferred ? null : rawLabel,
        deferred: isDeferred,
        syntax: "caret",
      } satisfies LinkMark);
      continue;
    }
    // Still typing `]]^` or `]]^{def` without closing `}`: wait.
    if (after.startsWith("^") && (HALF_CARET_LABEL_RE.test(after.split(/\s/)[0]) || /^(\^\{[^{}\s]*)$/.test(after))) {
      continue;
    }

    // 2) Legacy comment label: `[[term]]%%kind%%`
    const label = comments.find((c) => c.from === linkTo);
    if (!label && line[linkTo] === "%") continue;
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
      deferred: false,
      syntax: label ? "comment" : "none",
    } satisfies LinkMark);
  }

  // 3) Spec 1d question markers: `==passage==^{question}` or bare `^{question}` (never after `]]`)
  for (const qm of line.matchAll(QUESTION_CARET_RE)) {
    const matchStart = qm.index;
    const caretPos = matchStart + (qm[1] ? qm[1].length + 4 : 0);
    if (inside(blocked, matchStart) || inside(blocked, caretPos)) continue;
    if (!qm[1] && (linkCaretEnds.has(caretPos) || line.slice(caretPos - 2, caretPos) === "]]")) continue;
    let text = qm[1] ? qm[1].trim() : "";
    if (!text) {
      let prevCh = caretPos;
      while (prevCh > 0 && /\s/.test(line[prevCh - 1])) prevCh--;
      text = sentenceAround(line, Math.max(0, prevCh - 1));
    }
    out.push({
      type: "question",
      line: n,
      from: matchStart,
      to: matchStart + qm[0].length,
      text: text || line.slice(0, caretPos).trim(),
      forceExplain: true,
    } satisfies QuestionMark);
  }

  // 4) Legacy `%% ...? %%` question comments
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
  const lit = lines.map((l, i) => (mask[i] ? literalSpans(l) : []));
  const { single, hidden } = scanComments(lines, mask, lit);
  return lines.flatMap((line, i) => (mask[i] ? lineMarks(line, i, single[i], hidden[i], lit[i]) : []));
}

/** Per line: true when the whole line is note text a reader sees (not frontmatter, code, math, or inside a multi-line comment). */
export function visibleLines(lines: string[]): boolean[] {
  const mask = bodyMask(lines);
  const lit = lines.map((l, i) => (mask[i] ? literalSpans(l) : []));
  const { hidden } = scanComments(lines, mask, lit);
  return mask.map((m, i) => m && !hidden[i].some((r) => r.from === 0 && r.to === lines[i].length && lines[i].length > 0));
}

/** Ranges on one line where inserted text would land inside markup: links, comments, inline code, inline math. */
export function markupRanges(line: string): Range[] {
  const lit = literalSpans(line);
  const { single, hidden } = scanComments([line], [true], [lit]);
  return [
    ...lit,
    ...single[0],
    ...hidden[0],
    ...[...line.matchAll(LINK_RE)].map((m) => ({ from: m.index, to: m.index + m[0].length })),
  ];
}

/** The mark covering a position, both edges included. */
export function markAt(marks: Mark[], line: number, ch: number): Mark | null {
  return marks.find((m) => m.line === line && ch >= m.from && ch <= m.to) ?? null;
}

/** Identity of a mark that survives edits elsewhere in the note. */
export function markKey(m: Mark): string {
  switch (m.type) {
    case "link":
      return `link:${m.target}|${m.deferred ? "null" : (m.label ?? "")}`;
    case "question":
      return `question:${m.forceExplain ? "!" : ""}${m.text}`;
    case "footnote":
      return `footnote:${m.id}`;
  }
}

const PLAIN_RE = /\[\[([^\[\]\n]+?)\]\](?:\^\{[^{}\n]*\}|%%[^\n]*?%%)?|==([^=\n]+?)==(?:\^\{question\})?|%%[^\n]*?%%|\[\^[^\]\s]+\]|\^\{question\}/gi;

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
    if (pos <= end) return sentence;
    previous = sentence;
    start = end;
  }
  return text.slice(start).trim() || previous;
}

/**
 * The paragraph a mark on `line` is about: the block of non-blank lines around it. A question on a line
 * of its own asks about the paragraph above it, so that block comes along.
 */
export function passageAround(lines: string[], line: number): string {
  const block = (i: number) => {
    let a = i;
    let b = i;
    while (a > 0 && lines[a - 1].trim()) a--;
    while (b < lines.length - 1 && lines[b + 1].trim()) b++;
    return { a, b };
  };
  const own = block(line);
  const alone = own.a === own.b && !plainLine(lines[line], 0).text.trim();
  let start = own.a;
  if (alone) {
    let i = own.a - 1;
    while (i >= 0 && !lines[i].trim()) i--;
    if (i >= 0) start = block(i).a;
  }
  return lines.slice(start, own.b + 1).join("\n");
}

/** Text of the nearest markdown heading at or above `line`, ignoring frontmatter and code. */
export function headingAbove(lines: string[], line: number): string | null {
  const mask = visibleLines(lines.slice(0, line + 1));
  for (let i = line; i >= 0; i--) {
    const m = mask[i] ? HEADING_RE.exec(lines[i]) : null;
    if (m) return m[1];
  }
  return null;
}

/** A mark the plugin already handled, by key and document offset of its start. Offsets follow edits (see flows/marks). */
export interface KnownMark {
  key: string;
  pos: number;
}

/** Offset of each line start in `content`. */
export function lineStarts(content: string): number[] {
  const starts = [0];
  for (let i = content.indexOf("\n"); i >= 0; i = content.indexOf("\n", i + 1)) starts.push(i + 1);
  return starts;
}

export const markOffset = (starts: number[], m: { line: number; from: number }) => starts[m.line] + m.from;

/** Every mark of a note, as already handled. */
export function knownMarks(content: string): KnownMark[] {
  const starts = lineStarts(content);
  return parseMarks(content).map((m) => ({ key: markKey(m), pos: markOffset(starts, m) }));
}

/**
 * New, finished marks: a mark is known only when a known entry has its key at its offset.
 * The mark under the cursor waits. Adds the new ones to `known`.
 */
export function takeNew(known: KnownMark[], marks: Mark[], starts: number[], under: Mark | null): Mark[] {
  const seen = new Set(known.map((k) => `${k.pos}\u0000${k.key}`));
  const out: Mark[] = [];
  for (const m of marks) {
    const k = { key: markKey(m), pos: markOffset(starts, m) };
    if (seen.has(`${k.pos}\u0000${k.key}`) || m === under) continue;
    known.push(k);
    out.push(m);
  }
  return out;
}
