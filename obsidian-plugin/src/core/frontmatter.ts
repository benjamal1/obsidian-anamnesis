import type { Depth, Kind } from "../types";
import { kebabTitle } from "./slug";

type Fm = Record<string, unknown>;

const isEmpty = (v: unknown): boolean =>
  v == null || v === "" || (Array.isArray(v) && v.every((x) => x == null || x === ""));

const toList = (v: unknown): unknown[] => (v == null || v === "" ? [] : Array.isArray(v) ? v : [v]);

/** Class names in a `fileClass` value, which may be a string, a list, or wiki links. */
export function fileClassesOf(fm: Fm): string[] {
  return toList(fm.fileClass).map((c) => String(c).replace(/^\[\[|\]\]$/g, "").trim());
}

/** Course from a `.../Class/<X>/...` or `.../Courses/<X>/...` folder: `educ1485` and deck part `EDUC1485`. */
export function courseOf(path: string): { course: string; deckSub: string } | null {
  const parts = path.split("/");
  const i = parts.findIndex((p, j) => /^(class|courses)$/i.test(p) && j < parts.length - 2);
  if (i < 0) return null;
  const deckSub = parts[i + 1];
  return { course: deckSub.toLowerCase().replace(/\s+/g, ""), deckSub };
}

/** Anki deck for a source: course, else first topic tag, else General. */
export function deckFor(path: string, tags: string[]): string {
  const course = courseOf(path);
  if (course) return `Co-reader::${course.deckSub}`;
  const topic = tags.map((t) => t.replace(/^#/, "")).find((t) => t && !t.startsWith("coreader"));
  return `Co-reader::${topic ? kebabTitle(topic.split("/").pop()!) : "General"}`;
}

/** Guess first for course readings, Explain for everything else. */
export function defaultDepth(path: string, fm: Fm): Depth {
  const isReading = fm.type === "reading" || fileClassesOf(fm).includes("reading");
  return isReading && courseOf(path) ? "guess" : "explain";
}

/** Fields of a source note the plugin can compute. Returns only the fields to add or change. */
export function sourceExactFill(input: {
  path: string;
  basename: string;
  h1: string | null;
  fm: Fm;
  today: string;
  firstUrl: string | null;
  hasLabel: boolean;
}): Fm {
  const { fm } = input;
  const classes = fileClassesOf(fm);
  const out: Fm = {};
  if (isEmpty(fm.title)) out.title = kebabTitle(input.h1 ?? input.basename.replace(/^\d{6}-/, ""));
  if (isEmpty(fm.date)) out.date = input.today;
  if (isEmpty(fm["note-author"])) out["note-author"] = ["me"];
  // Fileclass merge: the last class defining `source` wins; only `reading` makes it a single value.
  const sourceClass = classes.filter((c) => ["note", "reading", "paper", "book"].includes(c)).pop();
  if (isEmpty(fm.source) && input.firstUrl)
    out.source = sourceClass === "reading" ? input.firstUrl : [input.firstUrl];
  const course = courseOf(input.path);
  if (classes.includes("class") && isEmpty(fm.course) && course) out.course = course.course;
  const status = toList(fm["anki-status"]);
  if (input.hasLabel && !status.includes("annotations-inprogress") && !status.includes("annotations-done"))
    out["anki-status"] = [...status, "annotations-inprogress"];
  return out;
}

/** Full frontmatter of a new Atomic note. */
export function atomicFrontmatter(input: {
  h1: string;
  kind: Kind | null;
  sourceBasename: string;
  heading: string | null;
  today: string;
  tags: string[];
}): Fm {
  const anchor = input.heading ? `#${input.heading}` : "";
  return {
    fileClass: ["global", "note", "atomic", "Anki"],
    title: kebabTitle(input.h1),
    date: input.today,
    type: "note",
    subtype: "atomic",
    ...(input.kind ? { kind: input.kind } : {}),
    source: [`[[${input.sourceBasename}${anchor}]]`],
    status: ["needs-review"],
    "note-author": ["agent"],
    tags: input.tags.length ? [...input.tags] : ["coreader"],
    "anki-status": ["needs-anki"],
  };
}

/** Fields the agent may guess, per fileClass. The reader confirms each guess. */
export const GUESS_FIELDS: Record<string, string[]> = {
  paper: ["authors", "published-on"],
  article: ["authors"],
  book: ["authors"],
  media: ["channel", "release-date", "date-watched"],
  meeting: ["speakers"],
  seminar: ["speakers"],
  class: [],
};

/** Guessable fields that are still empty in this note. */
export function guessFieldsFor(fileClasses: string[], fm: Fm): string[] {
  const fields = new Set(fileClasses.flatMap((c) => GUESS_FIELDS[c] ?? []));
  return [...fields].filter((f) => isEmpty(fm[f]));
}

/** Subtypes whose class has another name (the class lists them in its own subtype values). */
const SUBTYPE_CLASS: Record<string, string> = { youtube: "media", podcast: "media", tiktok: "media" };

/**
 * The vault binding `[global, <type>, <subtype class>]`, keeping extra classes already listed.
 * Returns null when the note already lists them all, or has no type.
 */
export function bindingFor(fm: Fm, classExists: (name: string) => boolean): string[] | null {
  const type = typeof fm.type === "string" ? fm.type : "";
  if (!type) return null;
  const sub = typeof fm.subtype === "string" ? fm.subtype : "";
  const subClass = SUBTYPE_CLASS[sub] ?? sub;
  const want = ["global", type, ...(subClass && classExists(subClass) ? [subClass] : [])];
  const have = fileClassesOf(fm);
  if (want.every((c) => have.includes(c))) return null;
  return [...want, ...have.filter((c) => !want.includes(c))];
}
