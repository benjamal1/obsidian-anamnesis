import { describe, expect, test } from "bun:test";
import { findHighlightAt, resolveLinkTarget, stripHighlightColor, validateSelection } from "./annotate";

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

describe("validateSelection", () => {
  test("trims", () => {
    expect(validateSelection("  hi there \n")).toEqual({ ok: true, text: "hi there" });
  });
  test("refuses bad input", () => {
    for (const s of ["", "   ", "a\nb", "a [[b]]", "x]]", "a|b"]) expect(validateSelection(s).ok).toBe(false);
  });
});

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

