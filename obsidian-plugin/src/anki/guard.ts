import type { AnkiCall } from "./connect";

export class GuardError extends Error {
  constructor(
    readonly action: string,
    reason: string,
  ) {
    super(`Refused ${action}: ${reason}`);
    this.name = "GuardError";
  }
}

export const ANAMNESIS_TAG = "anamnesis";
export const ANAMNESIS_DECK = "Anamnesis";

const READS = new Set([
  "apiReflect",
  "areDue",
  "areSuspended",
  "cardReviews",
  "cardsInfo",
  "cardsModTime",
  "cardsToNotes",
  "deckNameFromId",
  "deckNames",
  "deckNamesAndIds",
  "findCards",
  "findModelsById",
  "findModelsByName",
  "findNotes",
  "getActiveProfile",
  "getCollectionStatsHTML",
  "getDeckConfig",
  "getDeckStats",
  "getDecks",
  "getEaseFactors",
  "getIntervals",
  "getLatestReviewID",
  "getNoteTags",
  "getNumCardsReviewedByDay",
  "getNumCardsReviewedToday",
  "getProfiles",
  "getReviewsOfCards",
  "getTags",
  "modelFieldDescriptions",
  "modelFieldFonts",
  "modelFieldNames",
  "modelFieldsOnTemplates",
  "modelNameFromId",
  "modelNames",
  "modelNamesAndIds",
  "modelStyling",
  "modelTemplates",
  "notesInfo",
  "notesModTime",
  "requestPermission",
  "suspended",
  "version",
]);


const ADDS = new Set(["addNote", "addNotes", "canAddNote", "canAddNotes", "canAddNoteWithErrorDetail", "canAddNotesWithErrorDetail"]);

/**
 * Writes on existing notes: which param holds the touched ids (`note` means `{ id }`),
 * whether they are note or card ids, and whether every card must be unstudied.
 */
type Target = { param: "notes" | "cards" | "note"; unstudied: boolean };

const TARGETS = new Map<string, Target>([
  ["updateNoteFields", { param: "note", unstudied: true }],
  ["updateNote", { param: "note", unstudied: true }],
  ["deleteNotes", { param: "notes", unstudied: true }],
  ["addTags", { param: "notes", unstudied: false }],
  ["removeTags", { param: "notes", unstudied: false }],
  ["setDueDate", { param: "cards", unstudied: true }],
  ["suspend", { param: "cards", unstudied: false }],
  ["unsuspend", { param: "cards", unstudied: false }],
  ["changeDeck", { param: "cards", unstudied: false }],
]);

function targetIds(target: Target, p: Record<string, unknown>): number[] | null {
  const note = p.note;
  const raw = target.param === "note" ? [note && typeof note === "object" && "id" in note ? note.id : undefined] : p[target.param];
  return Array.isArray(raw) && raw.every((id) => typeof id === "number") ? raw : null;
}

interface NoteLite {
  noteId?: number;
  tags?: string[];
  cards?: number[];
}
interface CardLite {
  cardId?: number;
  note?: number;
  reps?: number;
  deckName?: string;
}

export const isAnamnesisDeck = (deck: unknown) =>
  deck === ANAMNESIS_DECK || (typeof deck === "string" && deck.startsWith(`${ANAMNESIS_DECK}::`));

export const hasAnamnesisTag = (tags: readonly string[] | undefined) =>
  (tags ?? []).some((t) => t.toLowerCase() === ANAMNESIS_TAG);

const tagList = (tags: unknown): string[] => (Array.isArray(tags) ? tags : String(tags ?? "").split(/\s+/)).filter(Boolean);

function addReason(note: unknown): string | null {
  if (!note || typeof note !== "object") return "a note is missing.";
  const deck = "deckName" in note ? note.deckName : undefined;
  if (!isAnamnesisDeck(deck)) return `deck "${String(deck)}" is outside ${ANAMNESIS_DECK}.`;
  if (!hasAnamnesisTag(tagList("tags" in note ? note.tags : undefined))) return `a note is missing the ${ANAMNESIS_TAG} tag.`;
  return null;
}

function paramReason(action: string, p: Record<string, unknown>): string | null {
  if (action === "changeDeck" && !isAnamnesisDeck(p.deck)) return `deck "${String(p.deck)}" is outside ${ANAMNESIS_DECK}.`;
  if (action === "removeTags" && hasAnamnesisTag(tagList(p.tags))) return `the ${ANAMNESIS_TAG} tag cannot be removed.`;
  const note = p.note;
  if (action === "updateNote" && note && typeof note === "object" && "tags" in note && !hasAnamnesisTag(tagList(note.tags)))
    return `the new tags drop the ${ANAMNESIS_TAG} tag.`;
  return null;
}

async function touched(call: AnkiCall, target: Target, ids: number[]): Promise<{ notes: NoteLite[]; cards: CardLite[] } | string> {
  if (target.param === "cards") {
    const cards = await call<CardLite[]>("cardsInfo", { cards: ids });
    if (cards.some((c) => c.cardId === undefined)) return "a card was not found.";
    const notes = await call<NoteLite[]>("notesInfo", { notes: [...new Set(cards.map((c) => c.note as number))] });
    return { notes, cards };
  }
  const notes = await call<NoteLite[]>("notesInfo", { notes: ids });
  if (notes.some((n) => n.noteId === undefined)) return "a note was not found.";
  const cards = await call<CardLite[]>("cardsInfo", { cards: notes.flatMap((n) => n.cards ?? []) });
  return { notes, cards };
}

async function writeReason(call: AnkiCall, target: Target, p: Record<string, unknown>): Promise<string | null> {
  const ids = targetIds(target, p);
  if (!ids) return `the ${target.param} parameter is not a list of ids.`;
  if (!ids.length) return null;
  const found = await touched(call, target, ids);
  if (typeof found === "string") return found;
  if (found.notes.some((n) => !hasAnamnesisTag(n.tags))) return `a touched note is not a ${ANAMNESIS_TAG} note.`;
  // The reader may move a card to another deck in Anki; from then on it is theirs.
  if (found.cards.some((c) => c.deckName !== undefined && !isAnamnesisDeck(c.deckName))) return `a touched card is outside the ${ANAMNESIS_DECK} deck.`;
  if (target.unstudied && found.cards.some((c) => (c.reps ?? 0) > 0)) return "a card of the note has already been studied.";
  return null;
}

/** Wraps an AnkiCall so it can only change Anamnesis notes, and never a studied card's text. */
export function guarded(call: AnkiCall): AnkiCall {
  return async <T>(action: string, params: Record<string, unknown> = {}) => {
    if (READS.has(action)) return call<T>(action, params);
    const target = TARGETS.get(action);
    let reason: string | null;
    if (ADDS.has(action)) {
      const notes: unknown = params.notes ?? [params.note];
      reason = Array.isArray(notes) ? (notes.map(addReason).find((r) => r !== null) ?? null) : "notes must be a list.";
    } else if (action === "createDeck") {
      reason = isAnamnesisDeck(params.deck) ? null : `deck "${String(params.deck)}" is outside ${ANAMNESIS_DECK}.`;
    } else if (target) {
      reason = paramReason(action, params) ?? (await writeReason(call, target, params));
    } else {
      reason = "this action is not allowed for Anamnesis.";
    }
    if (reason) throw new GuardError(action, reason);
    return call<T>(action, params);
  };
}
