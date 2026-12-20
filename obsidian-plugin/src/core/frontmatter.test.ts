import { describe, expect, test } from "bun:test";
import {
  atomicFrontmatter,
  bindingFor,
  courseOf,
  deckFor,
  defaultDepth,
  fileClassesOf,
  guessFieldsFor,
  inferClassesByRules,
  orderFileClasses,
  revisitDeckFor,
  sourceExactFill,
} from "./frontmatter";

describe("courseOf, deckFor, and revisitDeckFor", () => {
  test("course from the course property only", () => {
    expect(courseOf({ course: "EDUC1485" })).toBe("EDUC1485");
    expect(courseOf({ course: ["[[ImageProcessingCV]]"] })).toBe("ImageProcessingCV");
    expect(courseOf({ course: "" })).toBeNull();
    expect(courseOf({})).toBeNull();
  });
  test("deck: course, else first topic tag, else General, respecting deckRoot", () => {
    expect(deckFor({ course: "EDUC1485" }, ["sts"])).toBe("Anamnesis::EDUC1485");
    expect(deckFor({ course: "EDUC1485" }, [], "CustomRoot")).toBe("CustomRoot::EDUC1485");
    expect(deckFor({}, ["#anamnesis", "technology/Political Philosophy"])).toBe("Anamnesis::political-philosophy");
    expect(deckFor({}, [])).toBe("Anamnesis::General");
    expect(revisitDeckFor({ course: "EDUC1485" }, [])).toBe("Anamnesis::EDUC1485::Revisit");
  });
});

describe("defaultDepth", () => {
  test("guess only for readings with a course", () => {
    expect(defaultDepth({ type: "reading", course: "EDUC1485" })).toBe("guess");
    expect(defaultDepth({ fileClass: ["reading", "paper"], course: "EDUC1485" })).toBe("guess");
    expect(defaultDepth({ fileClass: ["note", "class"], course: "EDUC1485" })).toBe("explain");
    expect(defaultDepth({ fileClass: ["reading"] })).toBe("explain");
  });
});

describe("fileClassesOf and orderFileClasses", () => {
  test("string, list and wiki-link values", () => {
    expect(fileClassesOf({ fileClass: "paper" })).toEqual(["paper"]);
    expect(fileClassesOf({ fileClass: ["[[global]]", "note"] })).toEqual(["global", "note"]);
    expect(fileClassesOf({})).toEqual([]);
  });
  test("orders role first, families next, extras last, and drops global", () => {
    expect(orderFileClasses(["global", "Anki", "class", "article", "reading"])).toEqual([
      "reading",
      "class",
      "article",
      "Anki",
    ]);
  });
});

describe("inferClassesByRules", () => {
  test("infers youtube, paper, transcript, and group classes from links and properties", () => {
    expect(inferClassesByRules({
      basename: "FPCV03",
      firstUrl: "https://www.youtube.com/watch?v=7LX-19v_9ns",
      body: "Intro to lenses",
      fm: { course: "ImageProcessingCV" },
    })).toEqual({ role: null, families: ["youtube", "class"] });

    expect(inferClassesByRules({
      basename: "Lecture-Transcript",
      firstUrl: "https://arxiv.org/abs/2610.26625",
      body: "[00:01:12] Welcome",
      fm: {},
    })).toEqual({ role: "transcript", families: ["paper"] });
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
    expect(sourceExactFill({ ...base, fm: { fileClass: ["note", "class"], "anki-status": "needs-anki" } })).toEqual({
      title: "do-artifacts-have-politics",
      date: "2026-12-15",
      "note-author": ["me"],
      source: ["https://example.org/winner.pdf"],
      "anki-status": ["needs-anki", "annotations-inprogress"],
    });
  });

  test("never overwrites a non-empty value and returns nothing when complete", () => {
    const fm = {
      fileClass: ["note", "class"],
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
    today: "2026-12-20",
    tags: ["sts/technology"],
    sourceFm: { fileClass: ["reading", "article", "class", "Anki"], course: "EDUC1485", term: "Fall 2026", authors: ["Langdon Winner"] },
  };
  test("binds [atomic, ...group, Anki] and copies group fields only (no publication fields, no type/subtype)", () => {
    expect(atomicFrontmatter(input)).toEqual({
      fileClass: ["atomic", "class", "Anki"],
      title: "social-determination-of-technology",
      date: "2026-12-20",
      kind: "definition",
      source: ["[[Winner1980#Technical Arrangements as Forms of Order]]"],
      status: ["needs-review"],
      "note-author": ["me"],
      tags: ["sts/technology"],
      course: "EDUC1485",
      term: "Fall 2026",
      "anki-status": ["needs-anki"],
      "anki-ids": [],
    });
  });
  test("no kind, no heading, no tags falls back to course tag or anamnesis, and supports extraTags", () => {
    const fm = atomicFrontmatter({ ...input, kind: null, heading: null, tags: [], extraTags: ["anamnesis-revisit"] });
    expect("kind" in fm).toBe(false);
    expect(fm.source).toEqual(["[[Winner1980]]"]);
    expect(fm.tags).toEqual(["educ1485", "anamnesis-revisit"]);
  });
});

describe("guessFieldsFor", () => {
  test("only empty guessable fields of the note's classes including post-migration youtube and webpage", () => {
    expect(guessFieldsFor(["reading", "paper"], { authors: ["Winner"] })).toEqual(["published-on"]);
    expect(guessFieldsFor(["note", "youtube"], { channel: "" })).toEqual(["channel", "release-date", "date-watched"]);
    expect(guessFieldsFor(["reading", "webpage"], {})).toEqual(["url", "authors", "published-on"]);
    expect(guessFieldsFor(["note", "class"], { course: "EDUC1485" })).toEqual(["term"]);
  });
});

describe("bindingFor", () => {
  const exists = (n: string) => ["reading", "article", "note", "youtube", "media", "class", "autonotes"].includes(n);
  test("normalizes post-migration stacks by dropping global and ordering role -> family -> extra", () => {
    expect(bindingFor({ fileClass: ["global", "autonotes", "article", "reading"] }, exists)).toEqual(["reading", "article", "autonotes"]);
    expect(bindingFor({ fileClass: ["reading", "article"] }, exists)).toBeNull();
  });
  test("handles legacy type/subtype bindings cleanly", () => {
    expect(bindingFor({ fileClass: "reading", type: "reading", subtype: "article" }, exists)).toEqual(["reading", "article"]);
    expect(bindingFor({ fileClass: ["global", "autonotes"], type: "note", subtype: "youtube" }, exists)).toEqual(["note", "youtube", "autonotes"]);
    expect(bindingFor({ subtype: "article" }, exists)).toBeNull();
  });
});
