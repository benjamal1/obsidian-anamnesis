import { describe, expect, test } from "bun:test";
import {
  buildPrompt, findHighlightAt, findLinkAt, firstHeading, paragraphAround, validateName, validateSelection,
} from "./annotate";

describe("findHighlightAt", () => {
  const line = "a ==one two== b ==three== c";
  test("start marker, middle, end marker", () => {
    expect(findHighlightAt(line, 2)).toEqual({ from: 2, to: 13, inner: "one two" });
    expect(findHighlightAt(line, 7)?.inner).toBe("one two");
    expect(findHighlightAt(line, 13)?.inner).toBe("one two");
  });
  test("two highlights: picks the one under the cursor", () => {
    expect(findHighlightAt(line, 20)).toEqual({ from: 16, to: 25, inner: "three" });
  });
  test("cursor outside", () => {
    expect(findHighlightAt(line, 0)).toBeNull();
    expect(findHighlightAt(line, 14)).toBeNull();
    expect(findHighlightAt(line, 26)).toBeNull();
  });
  test("unclosed marker is not a span", () => {
    expect(findHighlightAt("a ==open only", 5)).toBeNull();
  });
});

describe("findLinkAt", () => {
  const line = "see [[pinhole camera]] and [[A|b]] ![[img.png]]";
  test("plain link", () => {
    expect(findLinkAt(line, 10)).toEqual({ from: 4, to: 22, target: "pinhole camera", alias: null });
  });
  test("aliased link", () => {
    expect(findLinkAt(line, 30)).toEqual({ from: 27, to: 34, target: "A", alias: "b" });
  });
  test("outside and embeds", () => {
    expect(findLinkAt(line, 23)).toBeNull();
    expect(findLinkAt(line, 40)).toBeNull();
  });
});

describe("validateSelection", () => {
  test("trims", () => {
    expect(validateSelection("  hi there \n")).toEqual({ ok: true, text: "hi there" });
  });
  test("refuses bad input", () => {
    for (const s of ["", "   ", "a\nb", "a [[b]]", "x]]", "a|b"]) expect(validateSelection(s).ok).toBe(false);
  });
});

describe("validateName", () => {
  test("accepts vault-style names", () => {
    expect(validateName("PinholeCamera\n")).toBe("PinholeCamera");
    expect(validateName("PinholePurpose-ImageFormation")).toBe("PinholePurpose-ImageFormation");
  });
  test("rejects bad names", () => {
    for (const n of ["pinhole", "Pinhole Camera", "Pinhole--X", "-A", "A-", "A.md", "Name: X", "A\nB", "", "A".repeat(61)])
      expect(validateName(n)).toBeNull();
    expect(validateName("A".repeat(60))).not.toBeNull();
  });
});

describe("buildPrompt", () => {
  const p = buildPrompt({ text: "pinhole camera", context: "We begin with a pinhole camera here.", title: "Image Formation Overview" });
  test("has context, title, text and both examples", () => {
    expect(p).toContain("We begin with a pinhole camera here.");
    expect(p).toContain("Image Formation Overview");
    expect(p).toContain("Link text: pinhole camera");
    expect(p).toContain("LimitationofPinholeCameras");
    expect(p).toContain("PinholePurpose-ImageFormation");
  });
  test("is a single argument safe string ending with the open slot", () => {
    expect(p.endsWith("Name:")).toBe(true);
  });
});

describe("context helpers", () => {
  test("paragraphAround stops at blank lines", () => {
    expect(paragraphAround(["x", "", "a", "b", "", "c"], 3)).toBe("a b");
    expect(paragraphAround(["a"], 0)).toBe("a");
  });
  test("firstHeading", () => {
    expect(firstHeading("---\ntitle: t\n---\n# Real Title\n## sub", "f")).toBe("Real Title");
    expect(firstHeading("none", "fallback")).toBe("fallback");
  });
});

import { resolveLinkTarget } from "./annotate";

describe("resolveLinkTarget", () => {
  const line = "x ==geometric and photometric relation== y plain words";
  test("menu path: one-word selection inside highlight links the whole highlight", () => {
    const from = line.indexOf("photometric");
    const t = resolveLinkTarget(line, from, from + "photometric".length, true);
    expect(t).toEqual({ from: 2, to: 40, raw: "geometric and photometric relation" });
  });
  test("command path: selection wins even inside a highlight", () => {
    const from = line.indexOf("photometric");
    expect(resolveLinkTarget(line, from, from + 11, false)?.raw).toBe("photometric");
  });
  test("menu path: selection outside highlights stays the selection", () => {
    const from = line.indexOf("plain");
    expect(resolveLinkTarget(line, from, from + 5, true)).toEqual({ from, to: from + 5, raw: "plain" });
  });
  test("menu path: selection that sticks out of the highlight stays the selection", () => {
    const from = line.indexOf("relation");
    const to = line.indexOf(" y") + 2;
    expect(resolveLinkTarget(line, from, to, true)?.raw).toBe(line.slice(from, to));
  });
  test("no selection: cursor in highlight, else null", () => {
    expect(resolveLinkTarget(line, 10, 10, false)?.from).toBe(2);
    expect(resolveLinkTarget(line, 45, 45, true)).toBeNull();
  });
});

import { locateLink, stripHighlightColor } from "./annotate";

describe("colored highlights", () => {
  for (const e of ["🔴", "🟠", "🟡", "🟢", "🔵", "🟣"]) {
    test(`${e} with and without a space`, () => {
      for (const inner of [`${e}Remember this`, `${e} Remember this`]) {
        const line = `a ==${inner}== b`;
        expect(resolveLinkTarget(line, 6, 6, false)).toEqual({ from: 2, to: line.length - 2, raw: "Remember this" });
        expect(resolveLinkTarget(line, 8, 14, true)?.raw).toBe("Remember this");
      }
    });
  }
  test("only a leading color emoji is stripped", () => {
    expect(stripHighlightColor("keep 🟡 inside")).toBe("keep 🟡 inside");
    expect(stripHighlightColor("🚀plain")).toBe("🚀plain");
  });
});

describe("locateLink", () => {
  const lines = ["[[A]] and [[B]]", "", "x [[A]] y [[A|alias]]"];
  test("nearest by line first, then column", () => {
    expect(locateLink(lines, ["A"], 2, 9)).toMatchObject({ line: 2, from: 10, alias: "alias" });
    expect(locateLink(lines, ["A"], 2, 0)).toMatchObject({ line: 2, from: 2, alias: null });
    expect(locateLink(lines, ["A"], 0, 0)).toMatchObject({ line: 0, from: 0 });
  });
  test("tracks a link whose line shifted", () => {
    const shifted = ["new first line", ...lines];
    expect(locateLink(shifted, ["B"], 0, 10)).toMatchObject({ line: 1, from: 10 });
  });
  test("gone, embeds and other targets give null", () => {
    expect(locateLink(["![[A]] [[C]]"], ["A"], 0, 0)).toBeNull();
    expect(locateLink([], ["A"], 0, 0)).toBeNull();
  });
});
