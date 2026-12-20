import type { BlockedCard, CardDraft, CardPurpose } from "../types";

export interface GateOptions {
  /** Optional cap (e.g. 1 for weak-card new-angle offers). Omit for unlimited per spec 1f. */
  maxCards?: number;
  purpose?: CardPurpose;
  notePath?: string;
  sourceSlug: string;
  kind: string;
}

export const CARD_ID = /^[a-z0-9][a-z0-9_-]*(\.[a-z0-9][a-z0-9_-]*)+$/;
export const CLOZE = /\{\{c(\d+)::([\s\S]*?)\}\}/g;
const MAX_PROMPT_WORDS = 30;
const MAX_ANSWER_WORDS = 20;
const YES_NO = new Set(["yes", "no", "true", "false"]);
/** A why/how question that asks for reasons, not a count or amount. */
const WHY_HOW = /\b(why|how)\b(?!\s+(many|much|often|long|old|far)\b)[^.?!]*\?/i;
const DOLLAR_MATH = /\$[^$\s][^$]*\$/;

const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
const normal = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
/** What the reader sees in Anki: `<br>` is a line break, other tags only format. */
const visible = (s: string) => s.replace(/<br\s*\/?>/gi, "\n").replace(/<\/?[a-z][^<>]*>/gi, "");

/** Every reason one card fails, judged alone, on the text as Anki shows it. */
export function cardProblems(draft: CardDraft, purpose: CardPurpose = draft.purpose ?? "memorize"): string[] {
  const card = { ...draft, text: visible(draft.text), extra: visible(draft.extra) };
  const problems: string[] = [];
  if (!CARD_ID.test(card.id)) problems.push("The id must look like note-slug.prompt-slug.");
  const deletions = [...card.text.matchAll(CLOZE)];
  if (deletions.length !== 1 || deletions[0][1] !== "1") {
    problems.push("A card needs exactly one {{c1::...}} deletion.");
    return problems;
  }
  const answer = deletions[0][2].trim();
  const prompt = card.text.replace(deletions[0][0], " ");
  if (!answer) problems.push("The deletion is empty.");
  if (/[{}]/.test(answer)) problems.push("The deletion contains braces.");
  if (answer.includes("::")) problems.push("The deletion contains ::.");
  if (answer.includes("$") || DOLLAR_MATH.test(card.text) || DOLLAR_MATH.test(card.extra))
    problems.push("Use \\( \\) for math, not $.");

  // Spec 1f: Revisit cards skip single-answer Memorize checks (length cap, yes/no, Must mention, Extra leak).
  if (purpose === "revisit") return problems;

  if (YES_NO.has(normal(answer).replace(/[.!?]+$/, ""))) problems.push("The answer is yes or no.");
  if (words(prompt) > MAX_PROMPT_WORDS) problems.push(`The prompt is over ${MAX_PROMPT_WORDS} words.`);
  if (words(answer) > MAX_ANSWER_WORDS) problems.push(`The answer is over ${MAX_ANSWER_WORDS} words.`);
  if (WHY_HOW.test(card.text.slice(0, deletions[0].index)) && !/must mention:/i.test(card.extra))
    problems.push("A why or how card needs a Must mention: line in Extra.");
  if (/must mention:[ \t]*(\n|$)/i.test(card.extra)) problems.push("The Must mention: line is empty.");
  const literal = normal(answer).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  if (answer && new RegExp(`(^|\\W)${literal}($|\\W)`).test(normal(card.extra)))
    problems.push("Extra gives away the answer.");
  return problems;
}

/** Splits drafted cards into passing and failing cards. No per-kind card limits unless `opts.maxCards` is explicitly set. */
export function gateCards(cards: CardDraft[], opts: GateOptions): { ok: CardDraft[]; blocked: BlockedCard[] } {
  const ok: CardDraft[] = [];
  const blocked: BlockedCard[] = [];
  const seenText = new Set<string>();
  const seenId = new Set<string>();
  const purpose = opts.purpose ?? "memorize";
  const missing = [
    !opts.sourceSlug && "The source is missing.",
    !opts.kind && "The kind is missing.",
    purpose === "revisit" && opts.notePath === "" && "A Revisit card must link back to its note.",
  ].filter((p): p is string => Boolean(p));

  for (const card of cards) {
    const cardPurpose = card.purpose ?? purpose;
    const problems = [...missing, ...cardProblems(card, cardPurpose)];
    if (seenText.has(normal(card.text))) problems.push("Same text as another card.");
    if (seenId.has(card.id)) problems.push("Same id as another card.");
    seenText.add(normal(card.text));
    seenId.add(card.id);
    if (!problems.length && typeof opts.maxCards === "number" && ok.length >= opts.maxCards)
      problems.push(`More cards than allowed (max ${opts.maxCards}).`);
    if (problems.length) blocked.push({ card, reason: problems.join(" ") });
    else ok.push(card);
  }
  return { ok, blocked };
}
