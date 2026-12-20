import { KIND_NAMES, type CardPurpose, type Kind } from "../types";

export interface KindSpec {
  purpose: CardPurpose | "none";
  shapes: string[];
  hint: string;
}

/**
 * Purpose and angle hints per kind (spec 1f, 2026-12-19-anki-notes-and-suggestions.md §5.4).
 * No per-kind card count limits: the agent writes as many cards as the note supports, with no filler.
 */
export const KINDS: Record<Kind, KindSpec> = {
  definition: {
    purpose: "memorize",
    hint: "term or concept",
    shapes: [
      "Mechanism before the name (avoid name-only trivia)",
      "Restate the idea without the new word",
      "An example and where the picture breaks",
      "Why the concept exists or contrasts with its nearest neighbour",
    ],
  },
  claim: {
    purpose: "memorize",
    hint: "assertion",
    shapes: [
      "What does <author> claim about X?",
      "Why the author claims it (reasons given)",
      "Where it breaks or what objects to it",
      "Historical or scientific context when the note or context brief gives it",
    ],
  },
  argument: {
    purpose: "memorize",
    hint: "conclusion + reasons",
    shapes: [
      "What does <author> conclude from A and B?",
      "Load-bearing premises: Why does the conclusion need B?",
      "Where it breaks or what objects to it",
      "Historical or scientific context when the note or context brief gives it",
    ],
  },
  procedure: {
    purpose: "memorize",
    hint: "how-to steps",
    shapes: [
      "Next step or trigger condition per decision point",
      "Why a key step exists",
    ],
  },
  comparison: {
    purpose: "memorize",
    hint: "A vs B",
    shapes: ["One card per contrasting attribute"],
  },
  example: {
    purpose: "revisit",
    hint: "case of concept",
    shapes: [
      "Revisit prompt: Give another instance you haven't given, with the source example and current thinking inside {{c1::...}}",
    ],
  },
  formula: {
    purpose: "memorize",
    hint: "equation or law",
    shapes: [
      "Mechanism before the name; meaning of each symbol",
      "Direction: if A rises, B {{c1::falls}}",
      "Where the picture breaks or one assumption (never calculations)",
    ],
  },
  person: {
    purpose: "memorize",
    hint: "person + contribution",
    shapes: [
      "Contribution with role in the prompt: <field> idea <person> is known for: {{c1::...}} (never name only)",
    ],
  },
  diagram: {
    purpose: "none",
    hint: "figure (occlusion hint)",
    shapes: ["No card. Image Occlusion recommended: occlude <labels>"],
  },
  question: {
    purpose: "revisit",
    hint: "open question",
    shapes: [
      "For /save open questions (Revisit): keep the open question alive with current thinking inside {{c1::...}}",
      "For answered questions (Memorize): direct question<br>{{c1::answer}}",
    ],
  },
  thoughts: {
    purpose: "revisit",
    hint: "personal reaction",
    shapes: [
      "One Revisit card with the reader's reaction in their own words inside {{c1::...}}, naming the passage and source",
    ],
  },
};

const ALIASES: Record<string, Kind> = {
  def: "definition",
  defn: "definition",
  term: "definition",
  arg: "argument",
  who: "person",
  people: "person",
  proc: "procedure",
  how: "procedure",
  vs: "comparison",
  compare: "comparison",
  eg: "example",
  ex: "example",
  eq: "formula",
  equation: "formula",
  fig: "diagram",
  figure: "diagram",
  q: "question",
  qs: "question",
  open: "question",
  thought: "thoughts",
  reflection: "thoughts",
  reaction: "thoughts",
};

/** Resolve a card's purpose (memorize, revisit, or none) from its kind and note tags. */
export function purposeFor(kind: string, noteTags: string[] = []): CardPurpose | "none" {
  const k = normalizeKind(kind) ?? "definition";
  if (k === "diagram") return "none";
  if (k === "question") {
    const clean = noteTags.map((t) => t.replace(/^#/, "").toLowerCase());
    return clean.includes("anamnesis-revisit") ? "revisit" : "memorize";
  }
  return KINDS[k].purpose;
}

/** Card plan for a kind: an unknown kind added to atomic.md defaults to definition angles. */
export const specFor = (kind: string): KindSpec => KINDS[normalizeKind(kind) ?? "definition"];

/** The kind a label names, or null for an unknown label. */
export function normalizeKind(label: string): Kind | null {
  const key = label.trim().toLowerCase();
  return (KIND_NAMES as readonly string[]).includes(key) ? (key as Kind) : (ALIASES[key] ?? null);
}
