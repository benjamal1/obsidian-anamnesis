import type { Depth, Kind } from "../types";
import { kebabTitle } from "./slug";

type Fm = Record<string, unknown>;

const isEmpty = (v: unknown): boolean =>
  v == null || v === "" || (Array.isArray(v) && v.every((x) => x == null || x === ""));

const toList = (v: unknown): unknown[] => (v == null || v === "" ? [] : Array.isArray(v) ? v : [v]);

/** Selectable role classes (Part 2 of fileclass-maps.html). Every note has one. */
export const ROLE_CLASSES = [
  "reading",
  "transcript",
  "note",
  "atomic",
  "synthesis",
  "working",
  "reference",
  "index",
  "quick-research",
  "braindump",
] as const;

export const NOTE_CHILD_ROLES = new Set([
  "atomic",
  "synthesis",
  "working",
  "reference",
  "index",
  "quick-research",
  "braindump",
]);

/** Selectable material family classes (leaf classes under material). */
export const MATERIAL_CLASSES = [
  "paper",
  "book",
  "article",
  "webpage",
  "meeting",
  "seminar",
  "youtube",
  "podcast",
  "tiktok",
] as const;

/** Selectable group family classes (leaf classes under group). */
export const GROUP_CLASSES = ["class", "lab", "project"] as const;

export const FAMILY_CLASSES = [...MATERIAL_CLASSES, ...GROUP_CLASSES] as const;

export const EXTRA_CLASSES = new Set(["Anki", "autonotes", "Agent", "watchcase"]);

const ROLE_SET = new Set<string>(ROLE_CLASSES);
const FAMILY_SET = new Set<string>(FAMILY_CLASSES);
const GROUP_SET = new Set<string>(GROUP_CLASSES);
const GROUP_FIELDS: Record<string, string[]> = {
  class: ["course", "term"],
  lab: ["lab"],
  project: ["project"],
};

/** Class names in a `fileClass` value, which may be a string, a list, or wiki links. */
export function fileClassesOf(fm: Fm): string[] {
  return toList(fm.fileClass).map((c) => String(c).replace(/^\[\[|\]\]$/g, "").trim()).filter(Boolean);
}

/** Order a class stack: role first, then family classes, then extras, never `global`. */
export function orderFileClasses(classes: string[]): string[] {
  const seen = new Set<string>();
  const uniq = classes.filter((c) => c && c !== "global" && !seen.has(c) && (seen.add(c), true));
  const roles = uniq.filter((c) => ROLE_SET.has(c));
  const families = uniq.filter((c) => FAMILY_SET.has(c));
  const extras = uniq.filter((c) => !ROLE_SET.has(c) && !FAMILY_SET.has(c));
  return [...roles, ...families, ...extras];
}

/** Course from the note's `course` property (first value, wiki link brackets dropped). Folders never count. */
export function courseOf(fm: Fm): string | null {
  const first = toList(fm.course)[0];
  const course = first == null ? "" : String(first).replace(/^\[\[|\]\]$/g, "").trim();
  return course || null;
}

/** Memorize deck for a source: `<deckRoot>::<course>`, else first topic tag, else General. */
export function deckFor(fm: Fm, tags: string[], deckRoot = "Anamnesis"): string {
  const root = deckRoot.replace(/:+$/, "") || "Anamnesis";
  const course = courseOf(fm);
  if (course) return `${root}::${course}`;
  const topic = tags.map((t) => t.replace(/^#/, "")).find((t) => t && !t.startsWith("anamnesis"));
  return `${root}::${topic ? kebabTitle(topic.split("/").pop()!) : "General"}`;
}

/** Revisit subdeck for a source: `<Memorize deck>::Revisit`. */
export function revisitDeckFor(fm: Fm, tags: string[], deckRoot = "Anamnesis"): string {
  return `${deckFor(fm, tags, deckRoot)}::Revisit`;
}

/** Explain first is now universal (1d); keep defaultDepth for legacy callers. */
export function defaultDepth(fm: Fm): Depth {
  const isReading = fm.type === "reading" || fileClassesOf(fm).includes("reading");
  return isReading && courseOf(fm) ? "guess" : "explain";
}

/** Rule-based class inference (1b: rules first, before calling the decision model). */
export function inferClassesByRules(input: {
  basename: string;
  firstUrl: string | null;
  body: string;
  fm: Fm;
}): { role: string | null; families: string[] } {
  const have = fileClassesOf(input.fm);
  let role = have.find((c) => ROLE_SET.has(c)) ?? null;
  if (!role && typeof input.fm.type === "string" && ROLE_SET.has(input.fm.type)) {
    const sub = typeof input.fm.subtype === "string" ? input.fm.subtype : "";
    if (input.fm.type === "note" && sub === "thoughts") role = "braindump";
    else if (input.fm.type === "note" && NOTE_CHILD_ROLES.has(sub)) role = sub;
    else role = input.fm.type;
  }
  if (!role && (/transcript/i.test(input.basename) || /\[\d{1,2}:\d{2}(?::\d{2})?\]/.test(input.body.slice(0, 1000)))) {
    role = "transcript";
  }

  const families = new Set(have.filter((c) => FAMILY_SET.has(c)));
  const url = input.firstUrl ?? toList(input.fm.source).map(String).find((s) => /^https?:\/\//.test(s)) ?? "";
  if (/youtube\.com|youtu\.be/i.test(url)) families.add("youtube");
  else if (/tiktok\.com/i.test(url)) families.add("tiktok");
  else if (/arxiv\.org|doi\.org|semanticscholar\.org/i.test(url) || /\b10\.\d{4,9}\/[-._;()/:A-Z0-9]+/i.test(input.body.slice(0, 1500))) {
    families.add("paper");
  } else if (/^https?:\/\//i.test(url) && role === "reading") {
    families.add("webpage");
  }

  if (!isEmpty(input.fm.course) || !isEmpty(input.fm.term)) families.add("class");
  if (!isEmpty(input.fm.lab)) families.add("lab");
  if (!isEmpty(input.fm.project)) families.add("project");

  return { role, families: [...families] };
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

/**
 * Full frontmatter of a new Atomic note (post-migration, resolved Open Question 1).
 * Binds `[atomic, ...copiedGroupClasses, Anki]` and copies group fields, `source`, and `tags`.
 */
export function atomicFrontmatter(input: {
  h1: string;
  kind: Kind | null;
  sourceBasename: string;
  heading: string | null;
  today: string;
  tags: string[];
  sourceFm?: Fm;
  noteAuthor?: string[];
  extraTags?: string[];
}): Fm {
  const anchor = input.heading ? `#${input.heading}` : "";
  const sourceClasses = input.sourceFm ? fileClassesOf(input.sourceFm) : [];
  const copiedGroups = sourceClasses.filter((c) => GROUP_SET.has(c));
  const copiedFields: Fm = {};
  for (const g of copiedGroups) {
    for (const field of GROUP_FIELDS[g] ?? []) {
      const val = input.sourceFm?.[field];
      if (!isEmpty(val)) copiedFields[field] = val;
    }
  }
  const course = input.sourceFm ? courseOf(input.sourceFm) : null;
  const baseTags = input.tags.length
    ? [...input.tags]
    : course
      ? [kebabTitle(course)]
      : ["anamnesis"];
  const allTags = [...new Set([...baseTags, ...(input.extraTags ?? [])])];

  return {
    fileClass: orderFileClasses(["atomic", ...copiedGroups, "Anki"]),
    title: kebabTitle(input.h1),
    date: input.today,
    ...(input.kind ? { kind: input.kind } : {}),
    source: [`[[${input.sourceBasename}${anchor}]]`],
    status: ["needs-review"],
    "note-author": input.noteAuthor ?? ["me"],
    tags: allTags,
    ...copiedFields,
    "anki-status": ["needs-anki"],
    "anki-ids": [],
  };
}

/** Fields the agent may guess, per fileClass (Part 2 data model). */
export const GUESS_FIELDS: Record<string, string[]> = {
  publication: ["authors", "published-on"],
  paper: ["authors", "published-on"],
  article: ["authors", "published-on"],
  book: ["authors", "published-on"],
  webpage: ["url", "authors", "published-on"],
  media: ["channel", "release-date", "date-watched"],
  youtube: ["channel", "release-date", "date-watched"],
  podcast: ["channel", "release-date", "date-watched"],
  tiktok: ["channel", "release-date", "date-watched"],
  talk: ["speakers"],
  meeting: ["speakers", "meeting-type"],
  seminar: ["speakers", "context"],
  class: ["course", "term"],
  lab: ["lab"],
  project: ["project"],
};

/** Guessable fields that are still empty in this note. */
export function guessFieldsFor(fileClasses: string[], fm: Fm): string[] {
  const fields = new Set(fileClasses.flatMap((c) => GUESS_FIELDS[c] ?? []));
  return [...fields].filter((f) => isEmpty(fm[f]));
}

/**
 * Normalize and complete a note's `fileClass` binding (role first, family classes next, extras last; never `global`).
 * Works for post-migration stacks and legacy `type`/`subtype` notes.
 * Returns null when the binding is already clean and complete, or when no role is known.
 */
export function bindingFor(fm: Fm, classExists: (name: string) => boolean): string[] | null {
  const have = fileClassesOf(fm);
  const haveClean = have.filter((c) => c !== "global");
  const hasGlobal = have.includes("global");

  const type = typeof fm.type === "string" ? fm.type : "";
  const sub = typeof fm.subtype === "string" ? fm.subtype : "";

  const want: string[] = [];
  if (type) {
    if (type === "note" && sub === "thoughts") want.push("braindump");
    else if (type === "note" && NOTE_CHILD_ROLES.has(sub)) want.push(sub);
    else want.push(type);
    if (sub && !NOTE_CHILD_ROLES.has(sub) && sub !== "thoughts" && sub !== "raw" && sub !== "output") {
      if (classExists(sub)) want.push(sub);
      else if (["youtube", "podcast", "tiktok"].includes(sub) && classExists("media")) want.push("media");
    }
  } else if (haveClean.some((c) => ROLE_SET.has(c))) {
    want.push(...haveClean);
  } else {
    return null;
  }

  const merged = orderFileClasses([...want, ...haveClean]);
  if (!hasGlobal && merged.length === haveClean.length && merged.every((c, i) => c === haveClean[i])) return null;
  return merged;
}
