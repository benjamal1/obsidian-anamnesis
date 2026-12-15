import { describe, expect, test } from "bun:test";
import { cardId, isConceptName, kebabTitle, tagSlug } from "./slug";

describe("kebabTitle", () => {
  test("titles, PascalCase names and punctuation", () => {
    expect(kebabTitle("Topographies of Consciousness and Memory")).toBe("topographies-of-consciousness-and-memory");
    expect(kebabTitle("SocialDeterminationTechnology")).toBe("social-determination-technology");
    expect(kebabTitle("Do Artifacts Have Politics?")).toBe("do-artifacts-have-politics");
    expect(kebabTitle("Winner's  HTMLParser, café")).toBe("winners-html-parser-cafe");
  });
});

describe("tagSlug", () => {
  test("only a-z, 0-9 and hyphens", () => {
    expect(tagSlug("Winner 1980: Do Artifacts Have Politics?")).toBe("winner-1980-do-artifacts-have-politics");
    expect(tagSlug("FPCV03")).toBe("fpcv03");
    expect(tagSlug("日本")).toBe("untitled");
  });
});

describe("isConceptName", () => {
  test("accepts vault concept names", () => {
    for (const n of ["SocialDeterminationTechnology", "LowBridges-EncodeClassBias", "Lens-vs-Mirror", "FPCV03-Lens"])
      expect(isConceptName(n)).toBe(true);
  });
  test("rejects spaces, lowercase starts, stray hyphens, long names", () => {
    for (const n of ["Low Bridges", "lowBridges", "Low-", "A--B", "A-of", "A".repeat(81)])
      expect(isConceptName(n)).toBe(false);
  });
});

describe("cardId", () => {
  test("matches the id pattern", () => {
    const id = cardId("LowBridges-EncodeClassBias", "Why Low?");
    expect(id).toBe("low-bridges-encode-class-bias.why-low");
    expect(id).toMatch(/^[a-z0-9][a-z0-9_-]*(\.[a-z0-9][a-z0-9_-]*)+$/);
  });
});
