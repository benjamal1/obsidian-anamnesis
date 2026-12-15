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

const READING = "02 AREAS/Class/EDUC1485/Readings/Winner1980.md";

describe("courseOf and deckFor", () => {
  test("course from Class or Courses folder", () => {
    expect(courseOf(READING)).toEqual({ course: "educ1485", deckSub: "EDUC1485" });
    expect(courseOf("02 AREAS/Courses/ImageProcessingCVNotes/FPCV03.md")?.deckSub).toBe("ImageProcessingCVNotes");
    expect(courseOf("02 AREAS/Class/Readme.md")).toBeNull();
    expect(courseOf("00 INBOX/x.md")).toBeNull();
  });
  test("deck: course, else first topic tag, else General", () => {
    expect(deckFor(READING, ["sts"])).toBe("Co-reader::EDUC1485");
    expect(deckFor("x/Note.md", ["#coreader", "technology/Political Philosophy"])).toBe("Co-reader::political-philosophy");
    expect(deckFor("x/Note.md", [])).toBe("Co-reader::General");
  });
});

describe("defaultDepth", () => {
  test("guess only for readings in a course folder", () => {
    expect(defaultDepth(READING, { type: "reading" })).toBe("guess");
    expect(defaultDepth(READING, { fileClass: ["global", "reading", "paper"] })).toBe("guess");
    expect(defaultDepth(READING, { type: "note" })).toBe("explain");
    expect(defaultDepth("03 RESOURCES/Papers/X.md", { type: "reading" })).toBe("explain");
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
    path: READING,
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
      course: "educ1485",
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

  test("title from basename without date prefix; reading source is a single value; no label, no status", () => {
    const out = sourceExactFill({ ...base, h1: null, hasLabel: false, fm: { fileClass: ["global", "reading"], source: "" } });
    expect(out.title).toBe("winner1980");
    expect(out.source).toBe("https://example.org/winner.pdf");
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
      fileClass: ["global", "note", "atomic", "Anki"],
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
    expect(fm.tags).toEqual(["coreader"]);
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
  test("adds global and the subtype class to a bare binding", () => {
    expect(bindingFor({ fileClass: "reading", type: "reading", subtype: "article" }, exists)).toEqual(["global", "reading", "article"]);
  });
  test("youtube binds to media and keeps extra classes", () => {
    expect(bindingFor({ fileClass: ["autonotes"], type: "note", subtype: "youtube" }, exists)).toEqual(["global", "note", "media", "autonotes"]);
  });
  test("complete binding or missing type: nothing to do", () => {
    expect(bindingFor({ fileClass: ["global", "reading", "article"], type: "reading", subtype: "article" }, exists)).toBeNull();
    expect(bindingFor({ subtype: "article" }, exists)).toBeNull();
  });
});
