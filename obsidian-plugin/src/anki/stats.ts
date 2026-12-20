import type { Ease, KindStats, RecallStats, SourceStats, StatsSnapshot, WeakCard } from "../types";
import type { AnkiCall } from "./connect";
import { hasAnamnesisTag } from "./guard";
import { ID_TAG_PREFIX, RECALL_TAG, REVISIT_TAG } from "./push";

export interface CardInfoLite {
  cardId: number;
  noteId: number;
  tags: string[];
  reps: number;
  lapses: number;
  due?: number;
  queue?: number;
  type?: number;
  deckName?: string;
  /** Caller found it with `tag:anamnesis::recall is:due`. */
  isOverdue?: boolean;
}

/** One answer in Anki's revlog. type: 0 learn, 1 review, 2 relearn, 3 filtered, 4 manual. */
export interface ReviewLite {
  id: number; // ms timestamp
  ease: number; // 0 for manual entries
  type: number;
  ivl: number;
}

const DAY_MS = 86_400_000;
const WINDOW_MS = 30 * DAY_MS;
const MIN_RETENTION_ANSWERS = 10;
const REVIEW_TYPE = 1;
const MANUAL_TYPE = 4;
const SRC_PREFIX = "anamnesis::src::";
const KIND_PREFIX = "anamnesis::kind::";
const EASE_NAMES = ["", "Again", "Hard", "Good", "Easy"];

const tagValue = (tags: string[], prefix: string) =>
  tags.find((t) => t.toLowerCase().startsWith(prefix))?.slice(prefix.length) ?? null;
const isRecall = (card: CardInfoLite) => card.tags.some((t) => t.toLowerCase() === RECALL_TAG);
const isRevisit = (card: CardInfoLite) =>
  card.tags.some((t) => t.toLowerCase() === REVISIT_TAG) ||
  (card.deckName ?? "").endsWith("::Revisit") ||
  ["example", "thoughts"].includes((tagValue(card.tags, KIND_PREFIX) ?? "").toLowerCase());
/** Graded answers only: manual reschedules (type 4, ease 0) are not the reader's. */
const answers = (reviews: ReviewLite[] | undefined) => (reviews ?? []).filter((r) => r.ease > 0 && r.type !== MANUAL_TYPE);

function latest(reviews: ReviewLite[]): ReviewLite | null {
  return reviews.reduce<ReviewLite | null>((a, r) => (a && a.id > r.id ? a : r), null);
}

function windowStats(cards: CardInfoLite[], reviews: Record<number, ReviewLite[]>, now: number) {
  const recent = cards.flatMap((c) => answers(reviews[c.cardId]).filter((r) => r.id >= now - WINDOW_MS));
  const graded = recent.filter((r) => r.type === REVIEW_TYPE);
  const retention30d = graded.length < MIN_RETENTION_ANSWERS ? null : graded.filter((r) => r.ease >= 2).length / graded.length;
  return { retention30d, retentionReviews: graded.length, reviews30d: recent.length };
}

function groupBy(cards: CardInfoLite[], prefix: string): Map<string, CardInfoLite[]> {
  const groups = new Map<string, CardInfoLite[]>();
  for (const card of cards) {
    const key = tagValue(card.tags, prefix);
    if (key !== null) groups.set(key, [...(groups.get(key) ?? []), card]);
  }
  return new Map([...groups].sort(([a], [b]) => a.localeCompare(b)));
}

/** Per-source and per-kind retention, recall grades, and weak cards from Anamnesis cards. Pure. */
export function computeStats(cards: CardInfoLite[], reviews: Record<number, ReviewLite[]>, now: number): StatsSnapshot {
  const sources: SourceStats[] = [...groupBy(cards, SRC_PREFIX)].map(([sourceSlug, group]) => {
    const recall = group.find(isRecall);
    const last = recall ? latest(answers(reviews[recall.cardId])) : null;
    return {
      sourceSlug,
      recallGrade: last ? (last.ease as Ease) : null,
      recallReviewedAt: last?.id ?? null,
      recallDueOverdue: Boolean(recall && recall.reps === 0 && recall.isOverdue),
      ...windowStats(group, reviews, now),
    };
  });
  const recalls: RecallStats[] = cards.filter(isRecall).map((c) => {
    const last = latest(answers(reviews[c.cardId]));
    return { noteId: c.noteId, grade: last ? (last.ease as Ease) : null, reviewedAt: last?.id ?? null, dueOverdue: Boolean(c.reps === 0 && c.isOverdue) };
  });
  const studyCards = cards.filter((c) => !isRecall(c));
  const kinds: KindStats[] = [...groupBy(studyCards, KIND_PREFIX)].map(([kind, group]) => ({
    kind,
    ...windowStats(group, reviews, now),
  }));
  const weak: WeakCard[] = studyCards.flatMap((card) => {
    // Revisit cards are reminders to think with, not recall tests (spec 1f, settled decision #11).
    if (isRevisit(card)) return [];
    const lastEase = (latest(answers(reviews[card.cardId]))?.ease ?? null) as Ease | null;
    if (card.lapses < 2) return [];
    return [
      {
        cardId: card.cardId,
        noteId: card.noteId,
        ankiId: tagValue(card.tags, ID_TAG_PREFIX) ?? "",
        sourceSlug: tagValue(card.tags, SRC_PREFIX) ?? "",
        kind: tagValue(card.tags, KIND_PREFIX) ?? "",
        deckName: card.deckName ?? null,
        lapses: card.lapses,
        lastEase,
      },
    ];
  });
  return { readAt: now, sources, recalls, kinds, weak, totalReviews30d: windowStats(cards, reviews, now).reviews30d };
}

const CHUNK = 500;

async function chunked<T>(ids: number[], fetch: (part: number[]) => Promise<T[]>): Promise<T[]> {
  const out: T[] = [];
  for (let i = 0; i < ids.length; i += CHUNK) out.push(...(await fetch(ids.slice(i, i + CHUNK))));
  return out;
}

interface AnkiCard {
  cardId: number;
  note: number;
  reps: number;
  lapses: number;
  due: number;
  queue: number;
  type: number;
  deckName: string;
}

/**
 * Reads every Anamnesis card and its reviews from Anki, then computes the snapshot. Anki's `tag:anamnesis`
 * also matches child tags such as `anamnesis::src::x`; only notes with the exact `anamnesis` tag count.
 */
export async function readStats(call: AnkiCall, now = Date.now()): Promise<StatsSnapshot> {
  const found = await call<number[]>("findCards", { query: "tag:anamnesis" });
  if (!found.length) return computeStats([], {}, now);
  const allInfos = await chunked(found, (cards) => call<AnkiCard[]>("cardsInfo", { cards }));
  const noteIds = [...new Set(allInfos.map((c) => c.note))];
  const notes = await chunked(noteIds, (part) => call<{ noteId: number; tags: string[] }[]>("notesInfo", { notes: part }));
  const tagsByNote = new Map(notes.filter((n) => hasAnamnesisTag(n.tags)).map((n) => [n.noteId, n.tags]));
  const infos = allInfos.filter((c) => tagsByNote.has(c.note));
  const ids = infos.map((c) => c.cardId);
  if (!ids.length) return computeStats([], {}, now);
  const reviewsByKey = await call<Record<string, ReviewLite[]>>("getReviewsOfCards", { cards: ids.map(String) });
  const overdue = new Set(await call<number[]>("findCards", { query: `tag:${RECALL_TAG} is:due` }));
  const cards: CardInfoLite[] = infos.map((c) => ({
    cardId: c.cardId,
    noteId: c.note,
    tags: tagsByNote.get(c.note) ?? [],
    reps: c.reps,
    lapses: c.lapses,
    due: c.due,
    queue: c.queue,
    type: c.type,
    deckName: c.deckName,
    isOverdue: overdue.has(c.cardId),
  }));
  const reviews = Object.fromEntries(Object.entries(reviewsByKey).map(([k, v]) => [Number(k), v]));
  return computeStats(cards, reviews, now);
}

const shortDate = (ms: number) => new Date(ms).toLocaleDateString("en-US", { month: "short", day: "numeric" });

/** One line for the source note, e.g. "Recall: Hard (Dec 16) · Retention 82% (24 reviews) · 3 ideas to check". */
export function statusLine(s: SourceStats | undefined, ideasLeft: number): string {
  const parts: string[] = [];
  if (s?.recallGrade && s.recallReviewedAt !== null) parts.push(`Recall: ${EASE_NAMES[s.recallGrade]} (${shortDate(s.recallReviewedAt)})`);
  else if (s?.recallDueOverdue) parts.push("Recall is waiting in Anki");
  if (s && s.retention30d !== null) parts.push(`Retention ${Math.round(s.retention30d * 100)}% (${s.retentionReviews} reviews)`);
  if (ideasLeft > 0) parts.push(`${ideasLeft} ${ideasLeft === 1 ? "idea" : "ideas"} to check`);
  return parts.join(" · ");
}
