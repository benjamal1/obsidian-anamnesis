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

/** Course from the note's `course` property (first value, wiki link brackets dropped). Folders never count. */
export function courseOf(fm: Fm): string | null {
  const first = toList(fm.course)[0];
  const course = first == null ? "" : String(first).replace(/^\[\[|\]\]$/g, "").trim();
  return course || null;
}

/** Anki deck for a source: course, else first topic tag, else General. */
export function deckFor(fm: Fm, tags: string[]): string {
  const course = courseOf(fm);
  if (course) return `Anamnesis::${course}`;
  const topic = tags.map((t) => t.replace(/^#/, "")).find((t) => t && !t.startsWith("anamnesis"));
  return `Anamnesis::${topic ? kebabTitle(topic.split("/").pop()!) : "General"}`;
}

/** Guess first for course readings, Explain for everything else. */
export function defaultDepth(fm: Fm): Depth {
  const isReading = fm.type === "reading" || fileClassesOf(fm).includes("reading");
  return isReading && courseOf(fm) ? "guess" : "explain";
}

/** Fields of a source note the plugin can compute. Returns only the fields to add or change. */
export function sourceExactFill(input: {
  basename: string;
  h1: string | null;
  fm: Fm;
  today: string;
  firstUrl: string | null;
  hasLabel: boolean;
}): Fm {
  const { fm } = input;
  const out: Fm = {};
  if (isEmpty(fm.title)) out.title = kebabTitle(input.h1 ?? input.basename.replace(/^\d{6}-/, ""));
  if (isEmpty(fm.date)) out.date = input.today;
  if (isEmpty(fm["note-author"])) out["note-author"] = ["me"];
  if (isEmpty(fm.source) && input.firstUrl) out.source = [input.firstUrl];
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
    fileClass: ["note", "atomic", "Anki"],
    title: kebabTitle(input.h1),
    date: input.today,
    type: "note",
    subtype: "atomic",
    ...(input.kind ? { kind: input.kind } : {}),
    source: [`[[${input.sourceBasename}${anchor}]]`],
    status: ["needs-review"],
    "note-author": ["agent"],
    tags: input.tags.length ? [...input.tags] : ["anamnesis"],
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
 * The vault binding `[<type>, <subtype class>]`, keeping extra classes already listed.
 * `global` stays out of the list: Fileclass applies it to every note as the Global fileClass.
 * Returns null when the note already lists them all, or has no type.
 */
export function bindingFor(fm: Fm, classExists: (name: string) => boolean): string[] | null {
  const type = typeof fm.type === "string" ? fm.type : "";
  if (!type) return null;
  const sub = typeof fm.subtype === "string" ? fm.subtype : "";
  const subClass = SUBTYPE_CLASS[sub] ?? sub;
  const want = [type, ...(subClass && classExists(subClass) ? [subClass] : [])];
  const have = fileClassesOf(fm);
  if (want.every((c) => have.includes(c))) return null;
  return [...want, ...have.filter((c) => !want.includes(c) && c !== "global")];
}
