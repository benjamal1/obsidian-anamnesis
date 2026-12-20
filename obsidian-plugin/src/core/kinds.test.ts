import { describe, expect, test } from "bun:test";
import { KIND_NAMES } from "../types";
import { KINDS, normalizeKind } from "./kinds";

describe("KINDS", () => {
  test("every kind has a sane card range", () => {
    for (const kind of KIND_NAMES) {
      const k = KINDS[kind];
      expect(k.minCards).toBeLessThanOrEqual(k.maxCards);
    }
    expect([KINDS.diagram.minCards, KINDS.diagram.maxCards]).toEqual([0, 0]);
    expect([KINDS.claim.minCards, KINDS.claim.maxCards]).toEqual([2, 4]);
    expect([KINDS.thoughts.minCards, KINDS.thoughts.maxCards]).toEqual([1, 1]);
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
    expect(normalizeKind("Reflection")).toBe("thoughts");
  });
  test("unknown labels and removed kinds give null", () => {
    expect(normalizeKind("fact")).toBeNull();
    expect(normalizeKind("question")).toBeNull();
    expect(normalizeKind("")).toBeNull();
  });
});
