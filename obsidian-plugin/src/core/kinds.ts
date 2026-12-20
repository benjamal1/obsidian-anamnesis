import { KIND_NAMES, type Kind } from "../types";

export interface KindSpec {
  minCards: number;
  maxCards: number;
  shapes: string[];
}

/** Card plan per kind (card plan, "Cards per kind"). Counts are maximums; start at the low end. */
export const KINDS: Record<Kind, KindSpec> = {
  definition: {
    minCards: 1,
    maxCards: 3,
    shapes: [
      "Term Cloze inside a context sentence",
      "Contrast with the nearest neighbour",
      "Optional boundary case",
    ],
  },
  claim: {
    minCards: 2,
    maxCards: 4,
    shapes: [
      "What does <author> claim about X? Cloze",
      "One Why ...? card per reason given",
      "One new-case prediction or the claim's limit",
    ],
  },
  argument: {
    minCards: 2,
    maxCards: 3,
    shapes: [
      "What does <author> conclude from A and B?",
      "One card per load-bearing premise: Why does the conclusion need B?",
      "One weak point or objection card",
    ],
  },
  procedure: {
    minCards: 1,
    maxCards: 4,
    shapes: ["Next step or trigger condition per decision point", "One why this step exists card"],
  },
  comparison: {
    minCards: 2,
    maxCards: 2,
    shapes: ["One card per contrasting attribute"],
  },
  example: {
    minCards: 0,
    maxCards: 1,
    shapes: ["X is an example of {{c1::Y}}, only when the example carries the idea"],
  },
  formula: {
    minCards: 1,
    maxCards: 3,
    shapes: [
      "Meaning of a symbol",
      "Direction: if A rises, B {{c1::falls}}",
      "One assumption. Calculations never become cards",
    ],
  },
  person: {
    minCards: 1,
    maxCards: 2,
    shapes: ["Contribution with role in the prompt: <field> idea <person> is known for: {{c1::...}}. Never name only"],
  },
  diagram: {
    minCards: 0,
    maxCards: 0,
    shapes: ["No card. Image Occlusion recommended: occlude <labels>"],
  },
  thoughts: {
    minCards: 1,
    maxCards: 1,
    shapes: [
      "One Cloze card that brings back the reader's own reaction in his words, naming the passage it reacts to and the source. Never a fact quiz",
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
  thought: "thoughts",
  reflection: "thoughts",
  reaction: "thoughts",
};

/** Card plan for a kind: a kind the reader added to atomic.md that Anamnesis has no rules for gets the definition plan. */
export const specFor = (kind: string): KindSpec => KINDS[normalizeKind(kind) ?? "definition"];

/** The kind a label names, or null for an unknown label. */
export function normalizeKind(label: string): Kind | null {
  const key = label.trim().toLowerCase();
  return (KIND_NAMES as readonly string[]).includes(key) ? (key as Kind) : (ALIASES[key] ?? null);
}
