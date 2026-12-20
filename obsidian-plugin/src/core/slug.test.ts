import { describe, expect, test } from "bun:test";
import { cardId, filenameFromTitle, kebabTitle, tagSlug } from "./slug";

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

describe("filenameFromTitle", () => {
  test("follows the vault's own names", () => {
    expect(filenameFromTitle("Pinhole Purpose - Image Formation")).toBe("PinholePurpose-ImageFormation");
    expect(filenameFromTitle("Limitation of Pinhole Cameras")).toBe("LimitationofPinholeCameras");
    expect(filenameFromTitle("Requirements for Robust Prompt Engineering")).toBe("RequirementsforRobustPromptEngineering");
    expect(filenameFromTitle("How to Transfer Files over SSH")).toBe("HowtoTransferFilesoverSSH");
  });
  test("drops articles, apostrophes, periods and question marks", () => {
    expect(filenameFromTitle("Ship on the High Seas - Artifacts Have Politics")).toBe("ShiponHighSeas-ArtifactsHavePolitics");
    expect(filenameFromTitle("Techniques for Improving Prompts - Johnny Can't Prompt")).toBe("TechniquesforImprovingPrompts-JohnnyCantPrompt");
    expect(filenameFromTitle("Alfred D. Chandler - Business Historian")).toBe("AlfredDChandler-BusinessHistorian");
    expect(filenameFromTitle("Why Can't the Design Matrix Be Inverted?")).toBe("WhyCantDesignMatrixBeInverted");
  });
  test("a hyphen inside a word is not the context hyphen", () => {
    expect(filenameFromTitle("F-number Formula - Image Formation")).toBe("FNumberFormula-ImageFormation");
    expect(filenameFromTitle("Pinhole Camera vs Lens Camera")).toBe("PinholeCameravsLensCamera");
  });
  test("a title with nothing usable gives an empty name", () => {
    expect(filenameFromTitle(" ?! ")).toBe("");
  });
});

describe("cardId", () => {
  test("matches the id pattern", () => {
    const id = cardId("LowBridges-EncodeClassBias", "Why Low?");
    expect(id).toBe("low-bridges-encode-class-bias.why-low");
    expect(id).toMatch(/^[a-z0-9][a-z0-9_-]*(\.[a-z0-9][a-z0-9_-]*)+$/);
  });
});
