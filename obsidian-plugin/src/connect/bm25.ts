import { bodyMask, HEADING_RE } from "../core/marks";

export interface Chunk {
  id: string;
  path: string;
  heading: string | null;
  text: string;
}

export interface Hit {
  path: string;
  heading: string | null;
  text: string;
  score: number;
}

const K1 = 1.2;
const B = 0.75;
const MIN_CHUNK = 40;
const HITS_PER_NOTE = 2;

const STOPWORDS = new Set(
  (
    "a an and are as at be been but by can could did do does for from had has have he her his how i if in into is it its " +
    "me my no not of on or our she so than that the their them then there these they this those to too was we were what " +
    "when where which who why will with would you your"
  ).split(" "),
);

function tokenize(text: string): string[] {
  return (text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).filter((t) => t.length > 1 && !STOPWORDS.has(t));
}

/** Paragraph chunks of a note body, each under its nearest heading. Frontmatter, code and short paragraphs are skipped. */
export function chunkNote(path: string, content: string): Chunk[] {
  const lines = content.split("\n");
  const mask = bodyMask(lines);
  const chunks: Chunk[] = [];
  let heading: string | null = null;
  let para: string[] = [];
  const flush = () => {
    const text = para.join("\n").trim();
    para = [];
    if (text.length >= MIN_CHUNK) chunks.push({ id: `${path}#${chunks.length}`, path, heading, text });
  };
  lines.forEach((line, i) => {
    const h = mask[i] ? HEADING_RE.exec(line) : null;
    if (!mask[i] || h || !line.trim()) flush();
    if (h) heading = h[1];
    else if (mask[i] && line.trim()) para.push(line);
  });
  flush();
  return chunks;
}

interface Doc {
  chunk: Chunk;
  len: number;
  terms: Map<string, number>;
}

/** In-memory BM25 over paragraph chunks of the vault. */
export class Bm25Index {
  private docs = new Map<number, Doc>();
  private byPath = new Map<string, number[]>();
  private postings = new Map<string, Map<number, number>>();
  private nextId = 0;
  private totalLen = 0;

  upsertNote(path: string, content: string): void {
    this.removeNote(path);
    const ids = chunkNote(path, content).map((chunk) => {
      const tokens = tokenize(chunk.heading ? `${chunk.heading}\n${chunk.text}` : chunk.text);
      const terms = new Map<string, number>();
      for (const t of tokens) terms.set(t, (terms.get(t) ?? 0) + 1);
      const id = this.nextId++;
      this.docs.set(id, { chunk, len: tokens.length, terms });
      this.totalLen += tokens.length;
      for (const [t, tf] of terms) {
        let posting = this.postings.get(t);
        if (!posting) this.postings.set(t, (posting = new Map()));
        posting.set(id, tf);
      }
      return id;
    });
    if (ids.length) this.byPath.set(path, ids);
  }

  removeNote(path: string): void {
    for (const id of this.byPath.get(path) ?? []) {
      const doc = this.docs.get(id)!;
      for (const t of doc.terms.keys()) {
        const posting = this.postings.get(t)!;
        posting.delete(id);
        if (!posting.size) this.postings.delete(t);
      }
      this.totalLen -= doc.len;
      this.docs.delete(id);
    }
    this.byPath.delete(path);
  }

  /** Best chunks for a query, at most two per note, skipping `excludePath`. */
  search(query: string, k: number, excludePath?: string): Hit[] {
    const n = this.docs.size;
    if (!n) return [];
    const avgLen = this.totalLen / n;
    const scores = new Map<number, number>();
    for (const t of new Set(tokenize(query))) {
      const posting = this.postings.get(t);
      if (!posting) continue;
      const idf = Math.log(1 + (n - posting.size + 0.5) / (posting.size + 0.5));
      for (const [id, tf] of posting) {
        const len = this.docs.get(id)!.len;
        const s = (idf * tf * (K1 + 1)) / (tf + K1 * (1 - B + (B * len) / avgLen));
        scores.set(id, (scores.get(id) ?? 0) + s);
      }
    }
    const perNote = new Map<string, number>();
    const hits: Hit[] = [];
    for (const [id, score] of [...scores].sort((a, b) => b[1] - a[1])) {
      if (hits.length >= k) break;
      const { path, heading, text } = this.docs.get(id)!.chunk;
      const seen = perNote.get(path) ?? 0;
      if (path === excludePath || seen >= HITS_PER_NOTE) continue;
      perNote.set(path, seen + 1);
      hits.push({ path, heading, text, score });
    }
    return hits;
  }
}
