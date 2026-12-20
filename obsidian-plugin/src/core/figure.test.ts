import { describe, expect, test } from "bun:test";
import { figureNoteBody, formulaBlocksAfter, imageEmbedForDiagram, plainText } from "./figure";

const NOTE = [
  "The Gaussian lens law states that 1/i plus 1/o is 1/f.",
  "",
  "$$",
  "\\frac{1}{i} + \\frac{1}{o} = \\frac{1}{f}",
  "$$",
  "",
  "$$",
  "m = \\frac{i}{o}",
  "$$",
  "",
  "Given a lens, it is easy to find its focal length.",
  "",
  "$$",
  "D = \\frac{f}{N}",
  "$$",
];

describe("formulaBlocksAfter", () => {
  test("copies every block up to the next prose line, exactly", () => {
    expect(formulaBlocksAfter(NOTE, 0)).toBe("$$\n\\frac{1}{i} + \\frac{1}{o} = \\frac{1}{f}\n$$\n\n$$\nm = \\frac{i}{o}\n$$");
  });
  test("prose right after the mark means no formula", () => {
    expect(formulaBlocksAfter(["A claim.", "More prose.", "$$", "x", "$$"], 0)).toBe("");
  });
  test("an unclosed block is not copied", () => {
    expect(formulaBlocksAfter(["A claim.", "$$", "x"], 0)).toBe("");
  });
});

describe("plainText", () => {
  test("keeps link aliases and drops marks, comments and kind markers while preserving LaTeX superscripts", () => {
    expect(plainText("the [[GaussianLensLaw|Gaussian lens law]]^{formula} ==states== %%kind%%[[Lens]]")).toBe("the Gaussian lens law states Lens");
    expect(plainText("RRE is $0.78^{\\circ}$ versus $1.50^{\\circ}$ for VGGT.")).toBe("RRE is $0.78^{\\circ}$ versus $1.50^{\\circ}$ for VGGT.");
  });
});

describe("imageEmbedForDiagram", () => {
  test("finds wikilink or markdown image embed immediately above a diagram mark", () => {
    expect(imageEmbedForDiagram(["![[FPCV-1-1-slide023.png]]", "[[Pinhole Camera]]^{diagram}"], 1)).toEqual({
      embed: "![[FPCV-1-1-slide023.png]]",
      target: "FPCV-1-1-slide023.png",
    });
    expect(imageEmbedForDiagram(["Some prose", "[[Pinhole Camera]]^{diagram}"], 1)).toBeNull();
  });
});

describe("figureNoteBody", () => {
  const context = { abstract: "It links o, i and f.", lines: ["$f$: the focal length"], quote: "", boundaries: "" };
  const paragraph = "This is given by the [[GaussianLensLaw|Gaussian lens law]]^{formula}. It holds for thin lenses.";
  const base = { kind: "formula" as const, artifact: "$$\nx\n$$", paragraph, sourceLink: "[[FPCV03#Lenses]]" };

  test("keeps a quote the source contains", () => {
    const body = figureNoteBody({ ...base, context: { ...context, quote: "It holds for thin lenses." } });
    expect(body).toContain("> It holds for thin lenses.\n> [[FPCV03#Lenses]]");
    expect(body.startsWith("> [!abstract] Formula\n> It links o, i and f.\n\n$$\nx\n$$\n\n- $f$: the focal length")).toBe(true);
  });
  test("replaces an invented quote with the source paragraph", () => {
    const body = figureNoteBody({ ...base, context: { ...context, quote: "Lenses are magic." } });
    expect(body).not.toContain("magic");
    expect(body).toContain("> This is given by the Gaussian lens law. It holds for thin lenses.");
  });
  test("adds Boundaries only when the source gives a limit", () => {
    expect(figureNoteBody({ ...base, context })).not.toContain("## Boundaries");
    expect(figureNoteBody({ ...base, context: { ...context, boundaries: "Thin lenses only." } })).toContain("## Boundaries\nThin lenses only.");
  });
});
