import { describe, expect, test } from "bun:test";
import { KIND_NAMES } from "../types";
import { KINDS, normalizeKind } from "./kinds";
import { isConceptName } from "./slug";

describe("KINDS", () => {
  test("every kind has a valid example title and a sane card range", () => {
    for (const kind of KIND_NAMES) {
      const k = KINDS[kind];
      expect(isConceptName(k.titleExample)).toBe(true);
      expect(k.minCards).toBeLessThanOrEqual(k.maxCards);
    }
    expect([KINDS.diagram.minCards, KINDS.diagram.maxCards]).toEqual([0, 0]);
    expect([KINDS.claim.minCards, KINDS.claim.maxCards]).toEqual([2, 4]);
  });
});

describe("normalizeKind", () => {
  test("names, case, spaces and aliases", () => {
    expect(normalizeKind(" Definition ")).toBe("definition");
    expect(normalizeKind("def")).toBe("definition");
    expect(normalizeKind("VS")).toBe("comparison");
    expect(normalizeKind("who")).toBe("person");
    expect(normalizeKind("eq")).toBe("formula");
    expect(normalizeKind("fig")).toBe("diagram");
  });
  test("unknown labels and removed kinds give null", () => {
    expect(normalizeKind("fact")).toBeNull();
    expect(normalizeKind("question")).toBeNull();
    expect(normalizeKind("")).toBeNull();
  });
});
