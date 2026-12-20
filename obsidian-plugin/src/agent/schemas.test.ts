import { describe, expect, test } from "bun:test";
import {
  validateCardsReply,
  validateConnections,
  validateGuessReply,
  validateIdeas,
  validateKindGuess,
  validateNewAngle,
  validateFigureContext,
  validateNoteDraft,
  validatePropertyReply,
} from "./schemas";

const option = (text: string, correct: boolean) => ({ text, correct, why: `why ${text}` });
const mcq = (options: unknown[]) => ({ mode: "mcq", stem: "What does Winner mean?", options, answer: "Power." });

describe("validators accept good replies", () => {
  test("kind guess", () => {
    expect(validateKindGuess({ kind: "person", reason: "A named builder." })).toEqual({
      kind: "person",
      reason: "A named builder.",
    });
  });

  test("note draft", () => {
    const draft = { h1: "Robert Moses' Low Bridges", body: "> [!abstract] Claim" };
    expect(validateNoteDraft(draft)).toEqual(draft);
  });

  test("cards reply turns an empty hint into null", () => {
    const card = { id: "A.b", text: "X is {{c1::Y}}.", extra: "" };
    expect(validateCardsReply({ cards: [card], imageOcclusionHint: "" })).toEqual({ cards: [card], imageOcclusionHint: null });
    expect(validateCardsReply({ cards: [], imageOcclusionHint: "occlude labels" }).imageOcclusionHint).toBe("occlude labels");
  });

  test("guess reply, both modes", () => {
    expect(validateGuessReply({ mode: "direct", stem: "", options: [], answer: "Partly." })).toEqual({
      mode: "direct",
      answer: "Partly.",
    });
    const reply = validateGuessReply(mcq([option("a", false), option("b", true), option("c", false)]));
    expect(reply.mode).toBe("mcq");
  });

  test("connections, properties, ideas, new angle", () => {
    const conn = { path: "a.md", title: "A", relation: "example of", reason: "r", anchor: "low bridges" };
    expect(validateConnections({ options: [conn] })).toEqual([conn]);
    expect(
      validatePropertyReply({
        guesses: [{ field: "authors", value: ["Langdon Winner"], evidence: "**Authors:** Langdon Winner" }],
        suggestedType: "reading",
        suggestedSubtype: "",
      }),
    ).toEqual({
      guesses: [{ field: "authors", value: ["Langdon Winner"], evidence: "**Authors:** Langdon Winner" }],
      suggestedType: "reading",
    });
    const idea = { idea: "i", term: "t", kind: "claim" as const, sentence: "s", linked: false };
    expect(validateIdeas({ ideas: [idea] })).toEqual([idea]);
    const card = { id: "x", text: "t {{c1::a}}", extra: "" };
    expect(validateNewAngle({ card, lens: "new case" })).toEqual({ card, lens: "new case" });
  });
});

describe("validators reject bad replies", () => {
  test("unknown kinds", () => {
    expect(() => validateKindGuess({ kind: "fact", reason: "r" })).toThrow('unknown kind "fact"');
    expect(() => validateIdeas({ ideas: [{ idea: "i", term: "t", kind: "question", sentence: "s", linked: false }] })).toThrow();
  });

  test("MCQ needs exactly one correct option and 3 or 4 options", () => {
    expect(() => validateGuessReply(mcq([option("a", true), option("b", true), option("c", false)]))).toThrow(
      "2 correct options",
    );
    expect(() => validateGuessReply(mcq([option("a", false), option("b", false), option("c", false)]))).toThrow(
      "0 correct options",
    );
    expect(() => validateGuessReply(mcq([option("a", true), option("b", false)]))).toThrow("2 options");
    const five = ["a", "b", "c", "d", "e"].map((t, i) => option(t, i === 0));
    expect(() => validateGuessReply(mcq(five))).toThrow("5 options");
    expect(() => validateGuessReply({ ...mcq([option("a", true), option("b", false), option("c", false)]), stem: " " })).toThrow(
      "stem is empty",
    );
  });

  test("a note draft needs a title", () => {
    expect(() => validateNoteDraft({ h1: "  ", body: "b" })).toThrow();
  });

  test("figure context keeps its symbol lines and rejects non-strings", () => {
    const ctx = { abstract: "a", lines: ["$f$: focal length"], quote: "q", boundaries: "" };
    expect(validateFigureContext(ctx)).toEqual(ctx);
    expect(() => validateFigureContext({ ...ctx, lines: [1] })).toThrow();
  });

  test("wrong field types, unknown relation, unknown lens, missing fields", () => {
    expect(() => validatePropertyReply({ guesses: [{ field: "year", value: 1980, evidence: "" }], suggestedType: "", suggestedSubtype: "" })).toThrow();
    expect(() => validateConnections({ options: [{ path: "a", title: "A", relation: "related", reason: "r", anchor: "" }] })).toThrow();
    expect(() => validateNewAngle({ card: { id: "x", text: "t", extra: "" }, lens: "example" })).toThrow();
    expect(() => validateCardsReply({ cards: [{ id: "x", text: "t" }], imageOcclusionHint: "" })).toThrow("extra");
    expect(() => validateCardsReply([])).toThrow("not an object");
  });
});
