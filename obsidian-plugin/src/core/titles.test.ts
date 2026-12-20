import { describe, expect, test } from "bun:test";
import { KIND_NAMES } from "../types";
import { assembleTitle, checkTitlePattern } from "./titles";

describe("assembleTitle and checkTitlePattern", () => {
  const empty = { subject: "", secondSubject: "", concept: "", person: "", context: "" };

  test("assembles and validates all 11 kinds deterministically", () => {
    const cases: Record<(typeof KIND_NAMES)[number], { parts: typeof empty; author: string; expected: string }> = {
      definition: { parts: { ...empty, subject: "Aperture", context: "Image Formation" }, author: "Shree Nayar", expected: "Aperture - Image Formation" },
      claim: { parts: { ...empty, subject: "Technical Things Have Political Qualities", context: "Langdon Winner" }, author: "Langdon Winner", expected: "Technical Things Have Political Qualities" },
      argument: { parts: { ...empty, subject: "Modern Industry Requires Authority", person: "Engels" }, author: "Langdon Winner", expected: "Modern Industry Requires Authority - Engels" },
      procedure: { parts: { ...empty, subject: "Measure Effective Focal Length" }, author: "Shree Nayar", expected: "How to Measure Effective Focal Length" },
      comparison: { parts: { ...empty, subject: "Pinhole Camera", secondSubject: "Lens Camera" }, author: "Shree Nayar", expected: "Pinhole Camera vs Lens Camera" },
      example: { parts: { ...empty, subject: "Moses' Low Bridges", concept: "Political Artifacts", context: "Winner" }, author: "Langdon Winner", expected: "Moses' Low Bridges as Political Artifacts" },
      formula: { parts: { ...empty, subject: "Magnification", context: "Pinhole Camera" }, author: "Shree Nayar", expected: "Magnification Formula - Pinhole Camera" },
      person: { parts: { ...empty, person: "Robert Moses", subject: "New York Master Builder" }, author: "Langdon Winner", expected: "Robert Moses - New York Master Builder" },
      diagram: { parts: { ...empty, subject: "Pinhole Camera" }, author: "Shree Nayar", expected: "Pinhole Camera Diagram" },
      question: { parts: { ...empty, subject: "Why Can't the Design Matrix Be Inverted" }, author: "Shree Nayar", expected: "Why Can't the Design Matrix Be Inverted?" },
      thoughts: { parts: { ...empty, subject: "Moses' Low Bridges", context: "Winner" }, author: "Langdon Winner", expected: "Thoughts on Moses' Low Bridges" },
    };

    for (const kind of KIND_NAMES) {
      const { parts, author, expected } = cases[kind];
      const built = assembleTitle(kind, parts, author);
      expect(built).toBe(expected);
      expect(checkTitlePattern(kind, built, author)).toEqual({ ok: true });
    }
  });

  test("rejects author name as context except for argument and person", () => {
    expect(checkTitlePattern("claim", "Nuclear Power Requires Authority - Winner", "Langdon Winner").ok).toBe(false);
    expect(checkTitlePattern("example", "Tomato Harvester as Political Artifact - Winner", "Langdon Winner").ok).toBe(false);
    expect(checkTitlePattern("argument", "Technologies Build Order - Winner", "Langdon Winner").ok).toBe(true);
    expect(checkTitlePattern("person", "Langdon Winner - STS Scholar", "Langdon Winner").ok).toBe(true);
  });

  // Titles the e2e run made on Winner 1980 and FPCV03 that passed the old patterns but read badly.
  test("rejects a gerund after How to, a subject repeated after the dash, and more than 8 words", () => {
    expect(checkTitlePattern("procedure", "How to Bringing an Object into Focus", "").ok).toBe(false);
    expect(checkTitlePattern("procedure", "How to Bring an Object into Focus", "").ok).toBe(true);
    expect(checkTitlePattern("procedure", "How to String a Lens Mount", "").ok).toBe(true);
    expect(checkTitlePattern("person", "Cyrus McCormick - Cyrus McCormick's Role in Reaper Manufacturing", "Langdon Winner").ok).toBe(false);
    expect(checkTitlePattern("person", "Cyrus McCormick - Reaper Manufacturing", "Langdon Winner").ok).toBe(true);
    expect(checkTitlePattern("example", "Distant Street Lamp as Measuring Focal Length with a Distant Light Source - Image Formation", "").ok).toBe(false);
    expect(checkTitlePattern("example", "Distant Street Lamp as Point Light Source", "").ok).toBe(true);
  });

  test("leaves the optional context off when it would break the 8-word cap", () => {
    const parts = { ...empty, subject: "Plane of Focus in a Thin Lens", context: "Image Formation" };
    expect(assembleTitle("definition", parts, "")).toBe("Plane of Focus in a Thin Lens");
    expect(assembleTitle("definition", { ...parts, subject: "Plane of Focus" }, "")).toBe("Plane of Focus - Image Formation");
  });

  test("a person's role never repeats the name", () => {
    const parts = { ...empty, person: "Cyrus McCormick", subject: "Cyrus McCormick's role in reaper manufacturing" };
    expect(assembleTitle("person", parts, "Langdon Winner")).toBe("Cyrus McCormick - Role in reaper manufacturing");
  });

  test("keeps named laws without duplicating Formula", () => {
    expect(assembleTitle("formula", { ...empty, subject: "Gaussian Lens Law" }, "Shree Nayar")).toBe("Gaussian Lens Law");
  });
});
