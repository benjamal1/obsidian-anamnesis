import { describe, expect, test } from "bun:test";
import { headingAbove, knownMarks, type KnownMark, lineStarts, markAt, markKey, parseMarks, passageAround, sentenceAround, takeNew } from "./marks";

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
    expect(marks[0]).toMatchObject({
      type: "link",
      line: 4,
      from: line.indexOf("[["),
      to: line.indexOf("%% on") + 2,
      linkTo: line.indexOf("]]") + 2,
      target: "low bridges",
      alias: null,
      label: "claim",
      syntax: "comment",
    });
  });

  test("spec 1c caret syntax: [[term]]^{kind}, [[term]]^{null}, half-typed, and LaTeX safety", () => {
    const line = "See [[low bridges]]^{example} and [[wait]]^{null} and [[open q]]^{question} with $0.78^{\\circ}$ and [[typing]]^{def";
    const m = parseMarks(line);
    expect(m).toHaveLength(3);
    expect(m[0]).toMatchObject({ type: "link", target: "low bridges", label: "example", deferred: false, syntax: "caret" });
    expect(m[1]).toMatchObject({ type: "link", target: "wait", label: null, deferred: true, syntax: "caret" });
    expect(m[2]).toMatchObject({ type: "link", target: "open q", label: "question", deferred: false, syntax: "caret" });
  });

  test("spec 1d question markers: ==passage==^{question} and bare ^{question} without colliding with [[term]]^{question}", () => {
    const m1 = parseMarks("Look at ==this mechanism==^{question} here.");
    expect(m1).toHaveLength(1);
    expect(m1[0]).toMatchObject({ type: "question", text: "this mechanism", forceExplain: true });

    const m2 = parseMarks("Lenses bend rays to a focal point. ^{question} Next sentence.");
    expect(m2).toHaveLength(1);
    expect(m2[0]).toMatchObject({ type: "question", text: "Lenses bend rays to a focal point.", forceExplain: true });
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
  test("a heading inside a multi-line comment is not the section (B22)", () => {
    expect(headingAbove(["# Optics", "%%", "## Scratchpad", "%%", "A [[lens]]%%diagram%% bends light."], 4)).toBe("Optics");
  });
});

describe("half-typed labels and literal text", () => {
  const links = (s: string) => parseMarks(s).map((m) => (m.type === "link" ? `${m.target}|${m.label ?? ""}` : m.type));
  test("a link followed by part of a label is not a mark yet (A1-A3, B8)", () => {
    for (const s of ["[[low bridges]]%", "[[low bridges]]%%claim%", "[[idea]]%%def%", "the [[x]]%%def and more"]) expect(links(s)).toEqual([]);
  });
  test("an unfinished label does not swallow the next line's annotation (B9)", () => {
    expect(links("[[lens]]%%def\n[[mirror]]%%definition%%")).toEqual(["mirror|definition"]);
  });
  test("a backticked example is literal text (B10)", () => {
    expect(links("Type `[[lens]]%%definition%%` to annotate.")).toEqual([]);
    expect(links("Code `%%` here, then [[lens]]%%definition%%")).toEqual(["lens|definition"]);
  });
  test("adding ! to a question makes it a new mark (B40)", () => {
    const [plain] = parseMarks("%% how does it work? %%");
    const [forced] = parseMarks("%% !how does it work? %%");
    expect(markKey(forced)).not.toBe(markKey(plain));
  });
});

describe("takeNew", () => {
  const take = (known: KnownMark[], s: string, under: number | null = null) => {
    const marks = parseMarks(s);
    return takeNew(known, marks, lineStarts(s), under === null ? null : marks[under]).map(markKey);
  };
  test("old marks stay quiet; a second copy of a known link is new", () => {
    const known = knownMarks("a [[X]]%%definition%% b");
    const s = "a [[X]]%%definition%% b\nc [[X]]%%definition%% d";
    expect(take(known, s)).toEqual(["link:X|definition"]);
    expect(take(known, s)).toEqual([]);
  });
  test("the mark under the cursor waits until the cursor leaves", () => {
    const known = knownMarks("");
    expect(take(known, "a [[Y]] b", 0)).toEqual([]);
    expect(take(known, "a [[Y]] b")).toEqual(["link:Y|"]);
  });
  test("pausing mid-question does not re-process the marks below it (A4)", () => {
    const head = "# Do Artifacts Have Politics\n\n";
    const below = "Moses built [[low bridges]] on Long Island.\n%% why did nobody object? %%\nWinner names [[Robert Moses]] as the planner.";
    const known = knownMarks(`${head}\n${below}`);
    // Typing moves the handled marks after the insertion point, as noteChanged does with CodeMirror's mapPos.
    const type = (at: number, text: string) => known.forEach((k) => k.pos >= at && (k.pos += text.length));
    const q = "%% does Winner think this was deliberate";
    type(head.length, q);
    expect(take(known, `${head}${q}\n${below}`)).toEqual([]); // the open %% hides the lines below for now
    type(head.length + q.length, "? %%");
    expect(take(known, `${head}${q}? %%\n${below}\nNext`)).toEqual(["question:does Winner think this was deliberate?"]);
  });
});

describe("passageAround", () => {
  test("a question on its own line brings the paragraph above it (B41)", () => {
    const lines = ["A bridge can exclude buses by limiting their clearance.", "", "%% !How does it do that? %%"];
    expect(passageAround(lines, 2)).toBe("A bridge can exclude buses by limiting their clearance.\n\n%% !How does it do that? %%");
  });
  test("a question inside a paragraph keeps just that paragraph", () => {
    expect(passageAround(["Intro.", "", "Moses built bridges. %%why?%%", "", "Next."], 2)).toBe("Moses built bridges. %%why?%%");
  });
});

