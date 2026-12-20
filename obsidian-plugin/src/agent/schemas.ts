import {
  KIND_NAMES,
  type CardDraft,
  type CardsReply,
  type ConnectionOption,
  type FigureContext,
  type GuessReply,
  type Idea,
  type JudgeVerdict,
  type Kind,
  type KindGuess,
  type McqOption,
  type NoteDraft,
  type PropertyGuess,
  type TitleParts,
} from "../types";

export const RELATIONS = [
  "same idea as",
  "example of",
  "contrasts with",
  "causes / explains",
  "part of",
  "applies to",
  "contradicts",
  "evidence for",
] as const;

export const LENSES = ["contrast", "new case", "cause", "significance"] as const;
export type Lens = (typeof LENSES)[number];

export interface PropertyReply {
  guesses: PropertyGuess[];
  suggestedType?: string;
  suggestedSubtype?: string;
}

export interface NewAngle {
  card: CardDraft;
  lens: Lens;
}

// ── JSON Schemas (passed to omp --output-schema) ─────────────────────────────

type Json = Record<string, unknown>;
const STR = { type: "string" };
const BOOL = { type: "boolean" };
const KIND = { type: "string", enum: [...KIND_NAMES] };
const obj = (properties: Json): Json => ({
  type: "object",
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
});
const list = (items: Json): Json => ({ type: "array", items });
const CARD = obj({ id: STR, text: STR, extra: STR });

export const KIND_GUESS_SCHEMA = obj({ kind: KIND, reason: STR });
export const NOTE_DRAFT_SCHEMA = obj({ h1: STR, body: STR });
export const TITLE_PARTS_SCHEMA = obj({
  subject: STR,
  secondSubject: STR,
  concept: STR,
  person: STR,
  context: STR,
});
export interface SaveChatDraft {
  kind: Kind;
  parts: TitleParts;
  body: string;
}

export const SAVE_CHAT_SCHEMA = obj({
  kind: KIND,
  parts: TITLE_PARTS_SCHEMA,
  body: STR,
});

export function validateSaveChat(x: unknown): SaveChatDraft {
  const o = record(x, "reply");
  return {
    kind: oneOf(o, "kind", KIND_NAMES),
    parts: validateTitleParts(o.parts),
    body: str(o, "body").trim(),
  };
}

export const CARD_JUDGE_SCHEMA = obj({
  verdicts: list(
    obj({
      id: STR,
      tier: { type: "string", enum: ["T0", "T1", "T2", "T3"] },
      pass: BOOL,
      reason: STR,
    }),
  ),
});
/** `boundaries` is "" when the source gives no limit. */
export const FIGURE_CONTEXT_SCHEMA = obj({ abstract: STR, lines: list(STR), quote: STR, boundaries: STR });
/** `imageOcclusionHint` is "" when there is none. */
export const CARDS_SCHEMA = obj({ cards: list(CARD), imageOcclusionHint: STR });
/** Direct answers leave `stem` "" and `options` empty. */
export const GUESS_SCHEMA = obj({
  mode: { type: "string", enum: ["direct", "mcq"] },
  stem: STR,
  options: list(obj({ text: STR, correct: BOOL, why: STR })),
  answer: STR,
});
export interface ClassPick {
  role: string;
  families: string[];
}

export const CLASS_PICK_SCHEMA = obj({
  role: STR,
  families: list(STR),
});

export function validateClassPick(x: unknown): ClassPick {
  const o = record(x, "reply");
  const role = str(o, "role").trim();
  const families = items(o, "families").map((f) => {
    if (typeof f !== "string") fail("families holds a non-string");
    return f.trim();
  }).filter(Boolean);
  return { role, families };
}

export const CONNECTIONS_SCHEMA = obj({
  options: list(obj({ path: STR, title: STR, relation: { type: "string", enum: [...RELATIONS] }, reason: STR, anchor: STR })),
});
/** `suggestedType` and `suggestedSubtype` are "" when not asked or unsure. */
export const PROPERTIES_SCHEMA = obj({
  guesses: list(obj({ field: STR, value: { anyOf: [STR, list(STR)] }, evidence: STR })),
  suggestedType: STR,
  suggestedSubtype: STR,
});
export const IDEAS_SCHEMA = obj({
  ideas: list(obj({ idea: STR, term: STR, kind: KIND, sentence: STR, linked: BOOL })),
});
export const NEW_ANGLE_SCHEMA = obj({ card: CARD, lens: { type: "string", enum: [...LENSES] } });

// ── Validators ───────────────────────────────────────────────────────────────

export class ShapeError extends Error {}

function fail(message: string): never {
  throw new ShapeError(message);
}

function record(x: unknown, where: string): Json {
  if (typeof x !== "object" || x === null || Array.isArray(x)) fail(`${where} is not an object`);
  return x as Json;
}

function str(o: Json, key: string): string {
  const v = o[key];
  if (typeof v !== "string") fail(`${key} is not a string`);
  return v;
}

function bool(o: Json, key: string): boolean {
  const v = o[key];
  if (typeof v !== "boolean") fail(`${key} is not true or false`);
  return v;
}

function items(o: Json, key: string): unknown[] {
  const v = o[key];
  if (!Array.isArray(v)) fail(`${key} is not a list`);
  return v;
}

function oneOf<T extends string>(o: Json, key: string, allowed: readonly T[]): T {
  const v = str(o, key);
  if (!(allowed as readonly string[]).includes(v)) fail(`unknown ${key} "${v}"`);
  return v as T;
}

function card(x: unknown): CardDraft {
  const o = record(x, "card");
  return { id: str(o, "id"), text: str(o, "text"), extra: str(o, "extra") };
}

export function validateKindGuess(x: unknown): KindGuess {
  const o = record(x, "reply");
  return { kind: oneOf(o, "kind", KIND_NAMES), reason: str(o, "reason") };
}

export function validateTitleParts(x: unknown): TitleParts {
  const o = record(x, "reply");
  const subject = str(o, "subject").trim();
  if (!subject) fail("subject is empty");
  return {
    subject,
    secondSubject: str(o, "secondSubject").trim(),
    concept: str(o, "concept").trim(),
    person: str(o, "person").trim(),
    context: str(o, "context").trim(),
  };
}

export function validateCardJudge(x: unknown): JudgeVerdict[] {
  return items(record(x, "reply"), "verdicts").map((item) => {
    const o = record(item, "verdict");
    return {
      id: str(o, "id"),
      tier: oneOf(o, "tier", ["T0", "T1", "T2", "T3"] as const),
      pass: bool(o, "pass"),
      reason: str(o, "reason"),
    };
  });
}

export function validateNoteDraft(x: unknown): NoteDraft {
  const o = record(x, "reply");
  const h1 = str(o, "h1").trim();
  if (!h1) fail("h1 is empty");
  return { h1, body: str(o, "body") };
}

export function validateFigureContext(x: unknown): FigureContext {
  const o = record(x, "reply");
  const lines = items(o, "lines").map((l) => {
    if (typeof l !== "string") fail("lines holds a value that is not a string");
    return l;
  });
  return { abstract: str(o, "abstract"), lines, quote: str(o, "quote"), boundaries: str(o, "boundaries") };
}

export function validateCardsReply(x: unknown): CardsReply {
  const o = record(x, "reply");
  const hint = str(o, "imageOcclusionHint").trim();
  return { cards: items(o, "cards").map(card), imageOcclusionHint: hint || null };
}

export function validateGuessReply(x: unknown): GuessReply {
  const o = record(x, "reply");
  const mode = oneOf(o, "mode", ["direct", "mcq"] as const);
  const answer = str(o, "answer");
  if (mode === "direct") return { mode, answer };
  const options: McqOption[] = items(o, "options").map((x) => {
    const p = record(x, "option");
    return { text: str(p, "text"), correct: bool(p, "correct"), why: str(p, "why") };
  });
  if (options.length < 3 || options.length > 4) fail(`${options.length} options, need 3 or 4`);
  const correct = options.filter((p) => p.correct).length;
  if (correct !== 1) fail(`${correct} correct options, need exactly 1`);
  const stem = str(o, "stem");
  if (!stem.trim()) fail("stem is empty");
  return { mode, stem, options, answer };
}

export function validateConnections(x: unknown): ConnectionOption[] {
  return items(record(x, "reply"), "options").map((x) => {
    const o = record(x, "option");
    return {
      path: str(o, "path"),
      title: str(o, "title"),
      relation: oneOf(o, "relation", RELATIONS),
      reason: str(o, "reason"),
      anchor: str(o, "anchor"),
    };
  });
}

export function validatePropertyReply(x: unknown): PropertyReply {
  const o = record(x, "reply");
  const guesses = items(o, "guesses").map((x): PropertyGuess => {
    const g = record(x, "guess");
    const value = g.value;
    if (typeof value !== "string" && !(Array.isArray(value) && value.every((v) => typeof v === "string"))) {
      fail("value is not text or a list of text");
    }
    return { field: str(g, "field"), value, evidence: str(g, "evidence") };
  });
  const type = str(o, "suggestedType").trim();
  const subtype = str(o, "suggestedSubtype").trim();
  return { guesses, ...(type && { suggestedType: type }), ...(subtype && { suggestedSubtype: subtype }) };
}

export function validateIdeas(x: unknown): Idea[] {
  return items(record(x, "reply"), "ideas").map((x) => {
    const o = record(x, "idea");
    return {
      idea: str(o, "idea"),
      term: str(o, "term"),
      kind: oneOf(o, "kind", KIND_NAMES),
      sentence: str(o, "sentence"),
      linked: bool(o, "linked"),
    };
  });
}

export function validateNewAngle(x: unknown): NewAngle {
  const o = record(x, "reply");
  return { card: card(o.card), lens: oneOf(o, "lens", LENSES) };
}
