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

export const isAnamnesisDeck = (deck: unknown, root = ANAMNESIS_DECK) =>
  deck === root || (typeof deck === "string" && deck.startsWith(`${root}::`));

export const isAnamnesisPreset = (name: unknown, root = ANAMNESIS_DECK) =>
  typeof name === "string" && (name === root || name.startsWith(`${root} `) || name.startsWith(`${root}::`));

export const hasAnamnesisTag = (tags: readonly string[] | undefined) =>
  (tags ?? []).some((t) => t.toLowerCase() === ANAMNESIS_TAG);

const tagList = (tags: unknown): string[] => (Array.isArray(tags) ? tags : String(tags ?? "").split(/\s+/)).filter(Boolean);

function addReason(note: unknown, root: string): string | null {
  if (!note || typeof note !== "object") return "a note is missing.";
  const deck = "deckName" in note ? note.deckName : undefined;
  if (!isAnamnesisDeck(deck, root)) return `deck "${String(deck)}" is outside ${root}.`;
  if (!hasAnamnesisTag(tagList("tags" in note ? note.tags : undefined))) return `a note is missing the ${ANAMNESIS_TAG} tag.`;
  return null;
}

function paramReason(action: string, p: Record<string, unknown>, root: string): string | null {
  if (action === "changeDeck" && !isAnamnesisDeck(p.deck, root)) return `deck "${String(p.deck)}" is outside ${root}.`;
  if (action === "removeTags" && hasAnamnesisTag(tagList(p.tags))) return `the ${ANAMNESIS_TAG} tag cannot be removed.`;
  const note = p.note;
  if (action === "updateNote" && note && typeof note === "object" && "tags" in note && !hasAnamnesisTag(tagList(note.tags)))
    return `the new tags drop the ${ANAMNESIS_TAG} tag.`;
  return null;
}

function presetReason(action: string, p: Record<string, unknown>, root: string): string | null {
  if (action === "cloneDeckConfigId") {
    return isAnamnesisPreset(p.name, root) ? null : `preset "${String(p.name)}" is not an ${root} preset.`;
  }
  if (action === "saveDeckConfig") {
    const cfg = p.config as { name?: unknown } | undefined;
    return cfg && isAnamnesisPreset(cfg.name, root) ? null : `preset "${String(cfg?.name)}" is not an ${root} preset.`;
  }
  if (action === "setDeckConfigId") {
    const decks = p.decks;
    if (!Array.isArray(decks) || !decks.length) return "decks must be a non-empty list.";
    const bad = decks.find((d) => !isAnamnesisDeck(d, root));
    return bad !== undefined ? `deck "${String(bad)}" is outside ${root}.` : null;
  }
  return "this action is not allowed for Anamnesis.";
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

async function writeReason(call: AnkiCall, target: Target, p: Record<string, unknown>, root: string): Promise<string | null> {
  const ids = targetIds(target, p);
  if (!ids) return `the ${target.param} parameter is not a list of ids.`;
  if (!ids.length) return null;
  const found = await touched(call, target, ids);
  if (typeof found === "string") return found;
  if (found.notes.some((n) => !hasAnamnesisTag(n.tags))) return `a touched note is not a ${ANAMNESIS_TAG} note.`;
  if (found.cards.some((c) => c.deckName !== undefined && !isAnamnesisDeck(c.deckName, root)))
    return `a touched card is outside the ${root} deck.`;
  if (target.unstudied && found.cards.some((c) => (c.reps ?? 0) > 0)) return "a card of the note has already been studied.";
  return null;
}

/**
 * Wraps an AnkiCall so it can only change Anamnesis notes and Anamnesis deck presets,
 * and never alters a studied card's text or due date.
 */
export function guarded(call: AnkiCall, getDeckRoot: string | (() => string) = ANAMNESIS_DECK): AnkiCall {
  const rootOf = () => (typeof getDeckRoot === "function" ? getDeckRoot() : getDeckRoot).replace(/:+$/, "") || ANAMNESIS_DECK;
  return async <T>(action: string, params: Record<string, unknown> = {}) => {
    if (READS.has(action)) return call<T>(action, params);
    const root = rootOf();
    const target = TARGETS.get(action);
    let reason: string | null;
    if (ADDS.has(action)) {
      const notes: unknown = params.notes ?? [params.note];
      reason = Array.isArray(notes) ? (notes.map((n) => addReason(n, root)).find((r) => r !== null) ?? null) : "notes must be a list.";
    } else if (action === "createDeck") {
      reason = isAnamnesisDeck(params.deck, root) ? null : `deck "${String(params.deck)}" is outside ${root}.`;
    } else if (action === "cloneDeckConfigId" || action === "saveDeckConfig" || action === "setDeckConfigId") {
      reason = presetReason(action, params, root);
    } else if (target) {
      reason = paramReason(action, params, root) ?? (await writeReason(call, target, params, root));
    } else {
      reason = "this action is not allowed for Anamnesis.";
    }
    if (reason) throw new GuardError(action, reason);
    return call<T>(action, params);
  };
}
