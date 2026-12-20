import { describe, expect, test } from "bun:test";
import type { SourceStats } from "../types";
import type { AnkiCall } from "./connect";
import { type CardInfoLite, computeStats, readStats, type ReviewLite, statusLine } from "./stats";

const NOW = Date.UTC(2026, 11, 20, 12);
const DAY = 86_400_000;
const tags = (src: string, kind: string, id: string, ...more: string[]) => [
  "anamnesis",
  `anamnesis::src::${src}`,
  `anamnesis::kind::${kind}`,
  `anki-id::${id}`,
  ...more,
];
const card = (cardId: number, t: string[], extra: Partial<CardInfoLite> = {}): CardInfoLite => ({
  cardId,
  noteId: cardId * 10,
  tags: t,
  reps: 1,
  lapses: 0,
  ...extra,
});
const rev = (daysAgo: number, ease: number, type = 1): ReviewLite => ({ id: NOW - daysAgo * DAY, ease, type, ivl: 1 });

describe("computeStats", () => {
  test("recall grade is the latest graded answer, ignoring manual reschedules", () => {
    const recall = card(1, tags("winner", "recall", "winner.recall", "anamnesis::recall"));
    const s = computeStats([recall], { 1: [rev(3, 3, 0), rev(1, 2, 1), rev(0, 0, 4)] }, NOW);
    expect(s.sources).toEqual([
      { sourceSlug: "winner", recallGrade: 2, recallReviewedAt: NOW - DAY, recallDueOverdue: false, retention30d: null, retentionReviews: 1, reviews30d: 2 },
    ]);
    expect(s.recalls).toEqual([{ noteId: 10, grade: 2, reviewedAt: NOW - DAY, dueOverdue: false }]);
  });

  test("an unreviewed overdue recall card is flagged; a reviewed one is not", () => {
    const fresh = card(1, tags("a", "recall", "a.recall", "anamnesis::recall"), { reps: 0, isOverdue: true });
    const done = card(2, tags("b", "recall", "b.recall", "anamnesis::recall"), { reps: 1, isOverdue: true });
    const s = computeStats([fresh, done], {}, NOW);
    expect(s.sources.map((x) => [x.sourceSlug, x.recallDueOverdue])).toEqual([
      ["a", true],
      ["b", false],
    ]);
  });

  test("retention counts only review-type answers in the last 30 days, and needs 10", () => {
    const c = card(1, tags("winner", "definition", "lens.term"));
    const nine = [...Array(8)].map(() => rev(2, 3)).concat(rev(2, 1));
    expect(computeStats([c], { 1: nine }, NOW).sources[0].retention30d).toBeNull();
    const ten = nine.concat(rev(5, 2), rev(1, 1, 0), rev(1, 1, 2), rev(40, 1));
    const s = computeStats([c], { 1: ten }, NOW);
    expect(s.sources[0].retention30d).toBeCloseTo(9 / 10);
    expect(s.sources[0].retentionReviews).toBe(10);
    expect(s.sources[0].reviews30d).toBe(12);
    expect(s.totalReviews30d).toBe(12);
  });

  test("kinds group by kind tag and leave the recall card out", () => {
    const def = card(1, tags("a", "definition", "x.def"));
    const claim = card(2, tags("b", "claim", "y.claim"));
    const recall = card(3, tags("a", "recall", "a.recall", "anamnesis::recall"));
    const s = computeStats([def, claim, recall], { 1: [rev(1, 3)], 3: [rev(1, 1)] }, NOW);
    expect(s.kinds).toEqual([
      { kind: "claim", retention30d: null, retentionReviews: 0, reviews30d: 0 },
      { kind: "definition", retention30d: null, retentionReviews: 1, reviews30d: 1 },
    ]);
  });

  test("weak cards: two lapses only, not a single Again; never the recall card", () => {
    const lapsed = card(1, tags("a", "definition", "x.def"), { lapses: 2 });
    const again = card(2, tags("a", "claim", "y.claim"));
    const recovered = card(3, tags("a", "claim", "z.claim"), { lapses: 1 });
    const recall = card(4, tags("a", "recall", "a.recall", "anamnesis::recall"), { lapses: 3 });
    const revisitTag = card(5, tags("a", "question", "q.revisit", "anamnesis::revisit"), { lapses: 4, deckName: "Anamnesis::EDUC1485::Revisit" });
    const revisitKind = card(6, tags("a", "example", "ex.tomato"), { lapses: 3, deckName: "Anamnesis::EDUC1485::Revisit" });
    const s = computeStats([lapsed, again, recovered, recall, revisitTag, revisitKind], { 2: [rev(5, 3), rev(1, 1)], 3: [rev(5, 1), rev(1, 3)] }, NOW);
    expect(s.weak).toEqual([
      { cardId: 1, noteId: 10, ankiId: "x.def", sourceSlug: "a", kind: "definition", deckName: null, lapses: 2, lastEase: null },
    ]);
  });
});

describe("statusLine", () => {
  const base: SourceStats = { sourceSlug: "w", recallGrade: null, recallReviewedAt: null, recallDueOverdue: false, retention30d: null, retentionReviews: 0, reviews30d: 0 };
  test("all parts; the review count is the answers behind the retention, not every answer", () => {
    const s = { ...base, recallGrade: 2 as const, recallReviewedAt: Date.UTC(2026, 11, 16, 12), retention30d: 0.82, retentionReviews: 24, reviews30d: 40 };
    expect(statusLine(s, 3)).toBe("Recall: Hard (Dec 16) · Retention 82% (24 reviews) · 3 ideas to check");
  });
  test("overdue recall and one idea", () => {
    expect(statusLine({ ...base, recallDueOverdue: true }, 1)).toBe("Recall is waiting in Anki · 1 idea to check");
  });
  test("nothing to say", () => {
    expect(statusLine(base, 0)).toBe("");
    expect(statusLine(undefined, 0)).toBe("");
  });
});

describe("readStats", () => {
  test("joins cards, note tags, reviews and the overdue query", async () => {
    const calls: string[] = [];
    const call = (async (action: string, p: Record<string, unknown> = {}) => {
      calls.push(action === "findCards" ? `findCards ${p.query}` : action);
      if (action === "findCards") return p.query === "tag:anamnesis" ? [1, 2] : [2];
      if (action === "cardsInfo")
        return [
          { cardId: 1, note: 10, reps: 3, lapses: 2, due: 5, queue: 2, type: 2 },
          { cardId: 2, note: 20, reps: 0, lapses: 0, due: 4, queue: 2, type: 2 },
        ];
      if (action === "notesInfo")
        return [
          { noteId: 10, tags: tags("w", "definition", "x.def") },
          { noteId: 20, tags: tags("w", "recall", "w.recall", "anamnesis::recall") },
        ];
      if (action === "getReviewsOfCards") return { "1": [rev(1, 1)], "2": [] };
      throw new Error(action);
    }) as AnkiCall;
    const s = await readStats(call, NOW);
    expect(calls).toEqual(["findCards tag:anamnesis", "cardsInfo", "notesInfo", "getReviewsOfCards", "findCards tag:anamnesis::recall is:due"]);
    expect(s.sources[0]).toMatchObject({ sourceSlug: "w", recallDueOverdue: true, reviews30d: 1 });
    expect(s.weak.map((w) => w.ankiId)).toEqual(["x.def"]);
  });

  test("a note with only anamnesis:: child tags is not counted (B6)", async () => {
    const call = (async (action: string, p: Record<string, unknown> = {}) => {
      if (action === "findCards") return p.query === "tag:anamnesis" ? [1] : [];
      if (action === "cardsInfo") return [{ cardId: 1, note: 10, reps: 3, lapses: 2, due: 5, queue: 2, type: 2 }];
      if (action === "notesInfo") return [{ noteId: 10, tags: tags("winner", "definition", "lens.term").slice(1) }];
      if (action === "getReviewsOfCards") return { "1": [rev(1, 1)] };
      throw new Error(action);
    }) as AnkiCall;
    const s = await readStats(call, NOW);
    expect(s.sources).toEqual([]);
    expect(s.weak).toEqual([]);
  });

  test("no Anamnesis cards makes one call", async () => {
    let n = 0;
    const call = (async () => (n++, [])) as AnkiCall;
    expect((await readStats(call, NOW)).sources).toEqual([]);
    expect(n).toBe(1);
  });
});
