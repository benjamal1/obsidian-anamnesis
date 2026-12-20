import { describe, expect, test } from "bun:test";
import {
  atomicFrontmatter,
  bindingFor,
  courseOf,
  deckFor,
  defaultDepth,
  fileClassesOf,
  guessFieldsFor,
  sourceExactFill,
} from "./frontmatter";

describe("courseOf and deckFor", () => {
  test("course from the course property only", () => {
    expect(courseOf({ course: "EDUC1485" })).toBe("EDUC1485");
    expect(courseOf({ course: ["[[ImageProcessingCV]]"] })).toBe("ImageProcessingCV");
    expect(courseOf({ course: "" })).toBeNull();
    expect(courseOf({})).toBeNull();
  });
  test("deck: course, else first topic tag, else General", () => {
    expect(deckFor({ course: "EDUC1485" }, ["sts"])).toBe("Anamnesis::EDUC1485");
    expect(deckFor({}, ["#anamnesis", "technology/Political Philosophy"])).toBe("Anamnesis::political-philosophy");
    expect(deckFor({}, [])).toBe("Anamnesis::General");
  });
});

describe("defaultDepth", () => {
  test("guess only for readings with a course", () => {
    expect(defaultDepth({ type: "reading", course: "EDUC1485" })).toBe("guess");
    expect(defaultDepth({ fileClass: ["global", "reading", "paper"], course: "EDUC1485" })).toBe("guess");
    expect(defaultDepth({ type: "note", course: "EDUC1485" })).toBe("explain");
    expect(defaultDepth({ type: "reading" })).toBe("explain");
  });
});

describe("fileClassesOf", () => {
  test("string, list and wiki-link values", () => {
    expect(fileClassesOf({ fileClass: "paper" })).toEqual(["paper"]);
    expect(fileClassesOf({ fileClass: ["[[global]]", "note"] })).toEqual(["global", "note"]);
    expect(fileClassesOf({})).toEqual([]);
  });
});

describe("sourceExactFill", () => {
  const base = {
    basename: "110526-Winner1980",
    h1: "Do Artifacts Have Politics?",
    today: "2026-12-15",
    firstUrl: "https://example.org/winner.pdf",
    hasLabel: true,
  };

  test("fills every missing exact field", () => {
    expect(sourceExactFill({ ...base, fm: { fileClass: ["global", "note", "class"], "anki-status": "needs-anki" } })).toEqual({
      title: "do-artifacts-have-politics",
      date: "2026-12-15",
      "note-author": ["me"],
      source: ["https://example.org/winner.pdf"],
      "anki-status": ["needs-anki", "annotations-inprogress"],
    });
  });

  test("never overwrites a non-empty value and returns nothing when complete", () => {
    const fm = {
      fileClass: ["global", "note", "class"],
      title: "mine",
      date: "2026-01-01",
      "note-author": ["agent"],
      source: ["x"],
      course: "other",
      "anki-status": ["annotations-inprogress"],
    };
    expect(sourceExactFill({ ...base, fm })).toEqual({});
  });

  test("title from basename without date prefix; reading source is a list; no label, no status", () => {
    const out = sourceExactFill({ ...base, h1: null, hasLabel: false, fm: { fileClass: ["reading"], source: "" } });
    expect(out.title).toBe("winner1980");
    expect(out.source).toEqual(["https://example.org/winner.pdf"]);
    expect(out["anki-status"]).toBeUndefined();
    expect(out.course).toBeUndefined();
  });

  test("no url, no source", () => {
    expect(sourceExactFill({ ...base, firstUrl: null, fm: {} }).source).toBeUndefined();
  });
});

describe("atomicFrontmatter", () => {
  const input = {
    h1: "Social Determination of Technology",
    kind: "definition" as const,
    sourceBasename: "Winner1980",
    heading: "Technical Arrangements as Forms of Order",
    today: "2026-12-15",
    tags: ["sts/technology"],
  };
  test("full atomic note frontmatter", () => {
    expect(atomicFrontmatter(input)).toEqual({
      fileClass: ["note", "atomic", "Anki"],
      title: "social-determination-of-technology",
      date: "2026-12-15",
      type: "note",
      subtype: "atomic",
      kind: "definition",
      source: ["[[Winner1980#Technical Arrangements as Forms of Order]]"],
      status: ["needs-review"],
      "note-author": ["agent"],
      tags: ["sts/technology"],
      "anki-status": ["needs-anki"],
    });
  });
  test("no kind, no heading, no tags", () => {
    const fm = atomicFrontmatter({ ...input, kind: null, heading: null, tags: [] });
    expect("kind" in fm).toBe(false);
    expect(fm.source).toEqual(["[[Winner1980]]"]);
    expect(fm.tags).toEqual(["anamnesis"]);
  });
});

describe("guessFieldsFor", () => {
  test("only empty guessable fields of the note's classes", () => {
    expect(guessFieldsFor(["global", "reading", "paper"], { authors: ["Winner"] })).toEqual(["published-on"]);
    expect(guessFieldsFor(["note", "media"], { channel: "" })).toEqual(["channel", "release-date", "date-watched"]);
    expect(guessFieldsFor(["note", "class"], {})).toEqual([]);
  });
});

describe("bindingFor", () => {
  const exists = (n: string) => ["global", "reading", "article", "note", "media", "autonotes"].includes(n);
  test("adds the subtype class to a bare binding, without global", () => {
    expect(bindingFor({ fileClass: "reading", type: "reading", subtype: "article" }, exists)).toEqual(["reading", "article"]);
  });
  test("youtube binds to media, keeps extra classes, and drops a listed global", () => {
    expect(bindingFor({ fileClass: ["global", "autonotes"], type: "note", subtype: "youtube" }, exists)).toEqual(["note", "media", "autonotes"]);
  });
  test("complete binding or missing type: nothing to do", () => {
    expect(bindingFor({ fileClass: ["global", "reading", "article"], type: "reading", subtype: "article" }, exists)).toBeNull();
    expect(bindingFor({ subtype: "article" }, exists)).toBeNull();
  });
});
