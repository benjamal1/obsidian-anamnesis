import { describe, expect, test } from "bun:test";
import { KIND_NAMES } from "../types";
import { KINDS, normalizeKind, purposeFor } from "./kinds";

describe("KINDS", () => {
  test("covers all 11 kinds with purpose and angles (no per-kind card limits)", () => {
    expect(KIND_NAMES).toHaveLength(11);
    expect(KIND_NAMES).toContain("question");
    expect(KIND_NAMES).toContain("thoughts");
    for (const k of KIND_NAMES) {
      expect(KINDS[k].shapes.length).toBeGreaterThan(0);
      expect(["memorize", "revisit", "none"]).toContain(KINDS[k].purpose);
    }
    expect(KINDS.diagram.purpose).toBe("none");
    expect(KINDS.example.purpose).toBe("revisit");
    expect(KINDS.thoughts.purpose).toBe("revisit");
  });
});

describe("purposeFor", () => {
  test("routes /save question notes (anamnesis-revisit) to revisit and other question notes to memorize", () => {
    expect(purposeFor("question", ["anamnesis-revisit"])).toBe("revisit");
    expect(purposeFor("question", ["#anamnesis-revisit"])).toBe("revisit");
    expect(purposeFor("question", ["educ1485"])).toBe("memorize");
    expect(purposeFor("example", [])).toBe("revisit");
    expect(purposeFor("thoughts", [])).toBe("revisit");
    expect(purposeFor("definition", [])).toBe("memorize");
    expect(purposeFor("diagram", [])).toBe("none");
  });
});

describe("normalizeKind", () => {
  test("names, case, spaces and aliases", () => {
    expect(normalizeKind("definition")).toBe("definition");
    expect(normalizeKind("  CLAIM ")).toBe("claim");
    expect(normalizeKind("def")).toBe("definition");
    expect(normalizeKind("vs")).toBe("comparison");
    expect(normalizeKind("eq")).toBe("formula");
    expect(normalizeKind("fig")).toBe("diagram");
    expect(normalizeKind("question")).toBe("question");
    expect(normalizeKind("q")).toBe("question");
    expect(normalizeKind("thoughts")).toBe("thoughts");
    expect(normalizeKind("Reflection")).toBe("thoughts");
  });
  test("unknown labels and removed kinds give null", () => {
    expect(normalizeKind("fact")).toBeNull();
    expect(normalizeKind("null")).toBeNull();
    expect(normalizeKind("")).toBeNull();
  });
});
