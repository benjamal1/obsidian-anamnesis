import { describe, expect, test } from "bun:test";
import { countKeys, headingAbove, markAt, markKey, parseMarks, sentenceAround, takeNew, typingLabel } from "./marks";
import type { LinkMark } from "../types";

const note = [
  "---", // 0
  "title: x [[NotALink]] %% q? %%", // 1
  "---", // 2
  "# Intro", // 3
  "Moses built [[low bridges]]%%claim%% on purpose. Why %%why so low?%%", // 4
  "```", // 5
  "[[InCode]] %% code? %%", // 6
  "```", // 7
  "See [[Winner#Politics|Winner]] and ![[Image.png]] here[^1].", // 8
  "%%", // 9
  "[[Hidden]] is this hidden?", // 10
  "%%", // 11
  "%%!explain this%% and %%just a note%%", // 12
  "[^1]: Winner 1980.", // 13
].join("\n");

describe("parseMarks", () => {
  const marks = parseMarks(note);

  test("skips frontmatter, code blocks, embeds and multi-line comments", () => {
    expect(marks.map((m) => [m.type, m.line])).toEqual([
      ["link", 4],
      ["question", 4],
      ["link", 8],
      ["footnote", 8],
      ["question", 12],
      ["footnote", 13],
    ]);
  });

  test("a label right after ]] belongs to the link and extends `to`", () => {
    const line = note.split("\n")[4];
    expect(marks[0]).toEqual({
      type: "link",
      line: 4,
      from: line.indexOf("[["),
      to: line.indexOf("%% on") + 2,
      linkTo: line.indexOf("]]") + 2,
      target: "low bridges",
      alias: null,
      label: "claim",
    });
  });

  test("link with heading target and alias has no label", () => {
    expect(marks[2]).toMatchObject({ target: "Winner#Politics", alias: "Winner", label: null });
  });

  test("questions need ? or a leading !, which forces Explain", () => {
    expect(marks[1]).toMatchObject({ text: "why so low?", forceExplain: false });
    expect(marks[4]).toMatchObject({ text: "explain this", forceExplain: true, from: 0, to: 17 });
  });

  test("a comment after ]] that is spaced off the link is a question", () => {
    const [link, q] = parseMarks("[[A]] %%what is A?%%");
    expect(link).toMatchObject({ type: "link", label: null, to: 5 });
    expect(q).toMatchObject({ type: "question", text: "what is A?" });
  });

  test("footnote references and definitions", () => {
    const line8 = note.split("\n")[8];
    expect(marks[3]).toEqual({ type: "footnote", line: 8, from: line8.indexOf("[^1]"), to: line8.indexOf("[^1]") + 4, id: "1" });
    expect(marks[5]).toEqual({ type: "footnote", line: 13, from: 0, to: 5, id: "1" });
  });

  test("no frontmatter: line 0 is body", () => {
    expect(parseMarks("[[A]]%%def%%")).toMatchObject([{ line: 0, label: "def", to: 12 }]);
  });
});

describe("markAt and markKey", () => {
  const marks = parseMarks("x [[A|b]]%%definition%% y");
  test("covers both edges", () => {
    expect(markAt(marks, 0, 1)).toBeNull();
    expect(markAt(marks, 0, 2)?.type).toBe("link");
    expect(markAt(marks, 0, 23)?.type).toBe("link");
    expect(markAt(marks, 0, 24)).toBeNull();
    expect(markAt(marks, 1, 5)).toBeNull();
  });
  test("key ignores position", () => {
    const moved = parseMarks("\n\nmore text [[A|b]]%%definition%%");
    expect(markKey(moved[0])).toBe(markKey(marks[0]));
    expect(markKey(parseMarks("[[A]]%%claim%%")[0])).not.toBe(markKey(parseMarks("[[A]]%%definition%%")[0]));
  });
});

describe("sentenceAround", () => {
  const line = "Intro here. Moses built [[LowBridges|low bridges]]%%claim%% on ==purpose==. Then [[Winner]] wrote it! End";
  test("returns the sentence at ch with marks reduced to words", () => {
    expect(sentenceAround(line, line.indexOf("[[Low") + 3)).toBe("Moses built low bridges on purpose.");
    expect(sentenceAround(line, line.indexOf("Winner") + 1)).toBe("Then Winner wrote it!");
    expect(sentenceAround(line, 0)).toBe("Intro here.");
    expect(sentenceAround(line, line.length)).toBe("End");
  });
  test("cursor after the final period stays on the last sentence", () => {
    expect(sentenceAround("One. Two.", 9)).toBe("Two.");
  });
  test("drops standalone comments and footnote refs", () => {
    expect(sentenceAround("A claim[^2] %%huh?%% holds.", 3)).toBe("A claim  holds.");
  });
});

describe("headingAbove", () => {
  const lines = ["---", "# not: heading", "---", "## Part One ##", "text", "```", "# comment", "```", "more"];
  test("nearest real heading, ignoring frontmatter and code", () => {
    expect(headingAbove(lines, 8)).toBe("Part One");
    expect(headingAbove(lines, 3)).toBe("Part One");
    expect(headingAbove(lines, 2)).toBeNull();
  });
});

describe("takeNew", () => {
  const doc = (s: string) => parseMarks(s);
  test("old marks stay quiet; a second copy of a known link is new", () => {
    const known = countKeys(doc("a [[X]]%%definition%% b"));
    const marks = doc("a [[X]]%%definition%% b\nc [[X]]%%definition%% d");
    const out = takeNew(known, marks, { line: 1, ch: 0 }, null);
    expect(out.map((m) => m.line)).toEqual([1]);
    expect(takeNew(known, marks, { line: 1, ch: 0 }, null)).toEqual([]);
  });
  test("the mark under the cursor waits until the cursor leaves", () => {
    const known = new Map<string, number>();
    const marks = doc("a [[Y]] b");
    expect(takeNew(known, marks, { line: 0, ch: 5 }, marks[0])).toEqual([]);
    expect(takeNew(known, marks, { line: 0, ch: 9 }, null).length).toBe(1);
  });
  test("deleting a mark lowers the count, so typing it again is new", () => {
    const known = countKeys(doc("[[Z]]%%claim%%"));
    takeNew(known, doc("nothing"), { line: 0, ch: 0 }, null);
    expect(takeNew(known, doc("[[Z]]%%claim%%"), { line: 0, ch: 20 }, null).length).toBe(1);
  });
});

describe("typingLabel", () => {
  const line = "the [[social determination]]%%def and more";
  const link = parseMarks(line)[0] as LinkMark;
  test("cursor at the end of a half-typed label", () => {
    expect(typingLabel(line, link, { line: 0, ch: line.indexOf(" and") })).toBe(true);
  });
  test("a pause after one % of the label or of the closing %% still waits", () => {
    for (const l of ["the [[x]]% more", "the [[x]]%%claim% more"]) {
      const m = parseMarks(l)[0] as LinkMark;
      expect(typingLabel(l, m, { line: 0, ch: l.indexOf(" more") })).toBe(true);
    }
  });
  test("cursor further on, past other words, or on another line", () => {
    expect(typingLabel(line, link, { line: 0, ch: line.length })).toBe(false);
    expect(typingLabel(line, link, { line: 1, ch: 3 })).toBe(false);
  });
});
