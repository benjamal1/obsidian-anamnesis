import { KIND_NAMES, type Kind } from "../types";

export interface KindSpec {
  titleFormat: string;
  titleExample: string;
  minCards: number;
  maxCards: number;
  shapes: string[];
}

/** Title format and card plan per kind (card plan, "Cards per kind"). Counts are maximums; start at the low end. */
export const KINDS: Record<Kind, KindSpec> = {
  definition: {
    titleFormat: "<Term>",
    titleExample: "SocialDeterminationTechnology",
    minCards: 1,
    maxCards: 3,
    shapes: [
      "Term Cloze inside a context sentence",
      "Contrast with the nearest neighbour",
      "Optional boundary case",
    ],
  },
  claim: {
    titleFormat: "<Subject>-<Predicate>",
    titleExample: "LowBridges-EncodeClassBias",
    minCards: 2,
    maxCards: 4,
    shapes: [
      "What does <author> claim about X? Cloze",
      "One Why ...? card per reason given",
      "One new-case prediction or the claim's limit",
    ],
  },
  argument: {
    titleFormat: "<Author>-<Conclusion>",
    titleExample: "Winner-ArtifactsHavePolitics",
    minCards: 2,
    maxCards: 3,
    shapes: [
      "What does <author> conclude from A and B?",
      "One card per load-bearing premise: Why does the conclusion need B?",
      "One weak point or objection card",
    ],
  },
  procedure: {
    titleFormat: "<Goal>-Steps",
    titleExample: "FocusLens-Steps",
    minCards: 1,
    maxCards: 4,
    shapes: ["Next step or trigger condition per decision point", "One why this step exists card"],
  },
  comparison: {
    titleFormat: "<A>-vs-<B>",
    titleExample: "PinholeCamera-vs-LensCamera",
    minCards: 2,
    maxCards: 2,
    shapes: ["One card per contrasting attribute"],
  },
  example: {
    titleFormat: "<Concept>-<Case>",
    titleExample: "PoliticalArtifact-MosesBridges",
    minCards: 0,
    maxCards: 1,
    shapes: ["X is an example of {{c1::Y}}, only when the example carries the idea"],
  },
  formula: {
    titleFormat: "<Quantity>-Formula",
    titleExample: "ThinLens-Formula",
    minCards: 1,
    maxCards: 3,
    shapes: [
      "Meaning of a symbol",
      "Direction: if A rises, B {{c1::falls}}",
      "One assumption. Calculations never become cards",
    ],
  },
  person: {
    titleFormat: "<FirstLast>",
    titleExample: "RobertMoses",
    minCards: 1,
    maxCards: 2,
    shapes: ["Contribution with role in the prompt: <field> idea <person> is known for: {{c1::...}}. Never name only"],
  },
  diagram: {
    titleFormat: "<Subject>-Diagram",
    titleExample: "PinholeCamera-Diagram",
    minCards: 0,
    maxCards: 0,
    shapes: ["No card. Image Occlusion recommended: occlude <labels>"],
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
};

/** Card plan for a kind: a kind the reader added to atomic.md that Co-reader has no rules for gets the definition plan. */
export const specFor = (kind: string): KindSpec => KINDS[normalizeKind(kind) ?? "definition"];

/** The kind a label names, or null for an unknown label. */
export function normalizeKind(label: string): Kind | null {
  const key = label.trim().toLowerCase();
  return (KIND_NAMES as readonly string[]).includes(key) ? (key as Kind) : (ALIASES[key] ?? null);
}
