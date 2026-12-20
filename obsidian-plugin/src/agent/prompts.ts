import type { CardDraft, CardPurpose, CardsReply, ConnectionOption, FigureContext, GuessReply, Idea, JudgeVerdict, Kind, KindGuess, NoteDraft, TitleParts } from "../types";
import type { JsonCall } from "./run";
import {
  CARD_JUDGE_SCHEMA,
  CARDS_SCHEMA,
  CLASS_PICK_SCHEMA,
  CONNECTIONS_SCHEMA,
  FIGURE_CONTEXT_SCHEMA,
  GUESS_SCHEMA,
  IDEAS_SCHEMA,
  KIND_GUESS_SCHEMA,
  NEW_ANGLE_SCHEMA,
  NOTE_DRAFT_SCHEMA,
  PROPERTIES_SCHEMA,
  SAVE_CHAT_SCHEMA,
  TITLE_PARTS_SCHEMA,
  validateCardJudge,
  validateCardsReply,
  validateClassPick,
  validateConnections,
  validateFigureContext,
  validateGuessReply,
  validateIdeas,
  validateKindGuess,
  validateNewAngle,
  validateNoteDraft,
  validatePropertyReply,
  validateSaveChat,
  validateTitleParts,
  type ClassPick,
  type Lens,
  type NewAngle,
  type PropertyReply,
  type SaveChatDraft,
} from "./schemas";
import { SKILLS } from "./skills";
import { tagSlug } from "../core/slug";

/** Card ids start with the note name as a lowercase slug, as the gate requires. */
const noteSlug = (name: string) => tagSlug(name);

export interface StreamCall {
  system: string;
  prompt: string;
}

const block = (tag: string, text: string) => `<${tag}>\n${text.trim()}\n</${tag}>`;

const missedLine = (missedPicks: string[]) =>
  missedPicks.length
    ? `The reader picked these wrong answers on this idea earlier:\n${missedPicks.map((p) => `- ${p}`).join("\n")}\n`
    : "";

export function kindGuessPrompt(p: { term: string; sentence: string; sourceTitle: string }): JsonCall<KindGuess> {
  return {
    system: SKILLS["librarian"],
    prompt: `The reader linked "${p.term}" in "${p.sourceTitle}" with no kind label.
Guess which kind of atomic note it asks for. Give a one-line reason in plain words.

${block("sentence", p.sentence)}`,
    schema: KIND_GUESS_SCHEMA,
    validate: validateKindGuess,
  };
}

/** What each title part means; every call that returns `TitleParts` gets it, or the model leaves `subject` blank. */
const TITLE_PARTS_GUIDE = `Code will assemble the final pattern (adding "How to", "vs", "as", "Diagram", "Formula", "Thoughts on", "?").

Title parts (Title Case). The whole title, context included, has at most 8 words: keep subject 2 to 5 words, and for comparison and example keep each of the two items 2 to 3 words.
- subject (never empty): the main subject, claim statement, goal (for procedure: a base-form verb phrase without "How to", e.g. "Bring an Object into Focus", never "Bringing ..."), first item (for comparison), case (for example), question stem (for question), what the person is known for (for person, never repeating their name), or reaction target (for thoughts).
- secondSubject: second item ONLY for comparison ("A vs B"); else "".
- concept: concept name ONLY for example ("<case> as <concept>"); else "".
- person: person's name ONLY for argument (the person arguing it) or person (the named person); else "".
- context: optional field or short work title (1 to 3 words, NEVER the author's name) only when needed for the standalone test; else "".`;

/** A title the code check refused, sent back once with its reason. */
export interface RejectedTitle {
  title: string;
  reason: string;
}

const rejectedLine = (r?: RejectedTitle) =>
  r ? `\n\nYour earlier parts made the title "${r.title}", which breaks a title rule: ${r.reason}. Return parts that fix it.` : "";

/** Structured title parts; code assembles the exact pattern for each of the 11 kinds (`assembleTitle`). */
export function titlePartsPrompt(p: {
  term: string;
  kind: Kind;
  sentence: string;
  paragraph: string;
  sourceTitle: string;
  sourceAuthor: string;
  imageAttached?: boolean;
  rejected?: RejectedTitle;
}): JsonCall<TitleParts> {
  return {
    system: SKILLS["librarian"],
    prompt: `Fill the structured title parts for a standalone atomic note of kind "${p.kind}" for the marked words "${p.term}".
Source: "${p.sourceTitle}" by ${p.sourceAuthor || "unknown author"}.${p.imageAttached ? `\nThe marked words are the image's file name. The image is attached: the subject names what the figure shows.` : ""}
${TITLE_PARTS_GUIDE}${rejectedLine(p.rejected)}

${block("sentence", p.sentence)}

${block("paragraph", p.paragraph)}`,
    schema: TITLE_PARTS_SCHEMA,
    validate: validateTitleParts,
  };
}

/** Turn what the reader wants to remember from a Chat session (`/save [...]`) into an Atomic note draft (1d). */
export function saveChatPrompt(p: {
  focus: string;
  passage: string;
  transcript: { role: "user" | "agent"; text: string }[];
  sourceTitle: string;
  sourceAuthor: string;
  sourceBasename: string;
  heading: string | null;
  rejected?: RejectedTitle;
}): JsonCall<SaveChatDraft> {
  const link = `[[${p.sourceBasename}${p.heading ? `#${p.heading}` : ""}]]`;
  const chatLog = p.transcript.map((t) => `${t.role === "user" ? "Reader" : "Tutor"}: ${t.text}`).join("\n\n");
  return {
    system: SKILLS["librarian"],
    prompt: `The reader ran /save inside an Understand chat on "${p.sourceTitle}" by ${p.sourceAuthor || "unknown author"}.
${p.focus ? `Reader's requested focus: ${p.focus}\n` : ""}
Create one standalone Atomic note capturing what the reader wants to remember.
- kind: pick the best matching kind; use "question" if no specific kind fits clearly or if it is an open question.
- parts: the title parts for that kind, as described below.
- body: concise plain Markdown starting with > [!abstract] <Kind>, followed by > [!quote] Source quoting the key passage and ${link}, plus optional ## Boundaries.

${TITLE_PARTS_GUIDE}${rejectedLine(p.rejected)}

${block("passage", p.passage)}

${block("chat-transcript", chatLog)}`,
    schema: SAVE_CHAT_SCHEMA,
    validate: validateSaveChat,
  };
}

export function noteDraftPrompt(p: {
  term: string;
  kind: Kind;
  sentence: string;
  paragraph: string;
  sourceTitle: string;
  sourceAuthor: string;
  sourceBasename: string;
  heading: string | null;
  missedPicks: string[];
}): JsonCall<NoteDraft> {
  const link = `[[${p.sourceBasename}${p.heading ? `#${p.heading}` : ""}]]`;
  const kindTitle = p.kind[0].toUpperCase() + p.kind.slice(1);
  return {
    system: SKILLS["librarian"],
    prompt: `Draft an atomic note of kind "${p.kind}" for the words the reader linked: "${p.term}".
Source: "${p.sourceTitle}" by ${p.sourceAuthor || "unknown author"}.

- h1: the note's title, by your Atomic note titles rules for the kind "${p.kind}". Title Case with spaces.
- body: exactly this shape, nothing before it:

> [!abstract] ${kindTitle}
> 1 to 3 plain sentences in the source's terms.

> [!quote] Source
> the sentence below, exactly, without ==highlight== marks, [[link]] brackets or %%comments%%
> ${link}

Then an optional "## Boundaries" section with one line, only if the source gives a limit or contrast.
Never go beyond the source. If the source leaves the idea incomplete, say what it does not say in one line of the abstract.
${missedLine(p.missedPicks)}
${block("sentence", p.sentence)}

${block("paragraph", p.paragraph)}`,
    schema: NOTE_DRAFT_SCHEMA,
    validate: validateNoteDraft,
  };
}

/** The tutor explains a new formula or diagram; the plugin lays out the note and copies the artifact (figureNoteBody). */
export function figureContextPrompt(p: {
  kind: "formula" | "diagram";
  term: string;
  paragraph: string;
  artifact: string;
  sourceTitle: string;
  sourceAuthor: string;
}): JsonCall<FigureContext> {
  const what = p.kind === "formula" ? "symbol" : "label";
  return {
    system: SKILLS["tutor"],
    prompt: `Write the context for a new ${p.kind} note on "${p.term}".
Source: "${p.sourceTitle}" by ${p.sourceAuthor || "unknown author"}.

Reply with these fields:
- abstract: 1 to 3 plain sentences.
- lines: one per ${what}, written as "$x$: what it stands for".
- quote: one or two sentences copied exactly from the paragraph, the ones that best support the note.
- boundaries: one line on where the idea stops, only when the source gives a limit; otherwise "".

${block(p.kind, p.artifact)}

${block("paragraph", p.paragraph)}`,
    schema: FIGURE_CONTEXT_SCHEMA,
    validate: validateFigureContext,
  };
}

export function cardsPrompt(p: {
  noteName: string;
  kind: string;
  purpose: CardPurpose | "none";
  shapes: string[];
  h1: string;
  body: string;
  sentence: string;
  sourceTitle: string;
  sourceAuthor: string;
  contextBrief?: string;
  missedPicks: string[];
}): JsonCall<CardsReply> {
  const prefix = `${noteSlug(p.noteName)}.`;
  const purposeRule =
    p.purpose === "none"
      ? "Write no cards. Give an Image Occlusion hint naming the labels to occlude."
      : p.purpose === "revisit"
        ? "Purpose: REVISIT (bring an idea back to think with, not a single-fact recall test). Put the reader's current thinking or example inside {{c1::...}}. Never require Must mention in Extra. Leave imageOcclusionHint \"\"."
        : "Purpose: MEMORIZE (recall accurately). Write as many cards as the note genuinely supports, with no filler cards and no arbitrary cap. Leave imageOcclusionHint \"\".";
  return {
    system: SKILLS["card-writer"],
    prompt: `Write Cloze cards for the atomic note "${p.noteName}" (kind: ${p.kind}).
Source: "${p.sourceTitle}" by ${p.sourceAuthor || "unknown author"}.
${purposeRule}
Angles for this kind: ${p.shapes.join("; ")}
Card ids start with "${prefix}". Run the self-check on every card before you reply.
${p.contextBrief ? `${block("reading-context-brief", p.contextBrief)}\n` : ""}${missedLine(p.missedPicks)}
${block("note", `# ${p.h1}\n\n${p.body}`)}

${block("source-sentence", p.sentence)}`,
    schema: CARDS_SCHEMA,
    validate: (x) => {
      const reply = validateCardsReply(x);
      for (const c of reply.cards) {
        c.id = prefix + tagSlug(c.id.startsWith(prefix) ? c.id.slice(prefix.length) : c.id.split(".").pop()!);
        if (p.purpose === "memorize" || p.purpose === "revisit") c.purpose = p.purpose;
      }
      return reply;
    },
  };
}

/** One LLM judge pass (spec 1f, Memory Machines tiers T0-T3) checking off-target, missing context, and kind angles. */
export function cardJudgePrompt(p: {
  cards: CardDraft[];
  noteTitle: string;
  noteBody: string;
  kind: string;
  purpose: CardPurpose;
  angles: string[];
  sourceTitle: string;
}): JsonCall<JudgeVerdict[]> {
  const cardLines = p.cards
    .map((c) => `- id: ${c.id}\n  text: ${c.text}\n  extra: ${c.extra || "(none)"}`)
    .join("\n");
  return {
    system: SKILLS["card-writer"],
    prompt: `Judge each drafted ${p.purpose.toUpperCase()} card for the atomic note "${p.noteTitle}" (kind: ${p.kind}, source: "${p.sourceTitle}").
Use Memory Machines tiers:
- T0: off-target (does not match what the reader wrote in their note) -> pass: false
- T1: lacks context / unanswerable alone or drifts in review -> pass: false
- T2: minor polish needed -> pass: true
- T3: ready -> pass: true

Also fail (pass: false) any Memorize definition/formula card that asks only for a name without mechanism, or any card that violates these kind angles: ${p.angles.join("; ")}.
For every failing card, state the exact rule it broke in "reason".

${block("note", p.noteBody)}

${block("cards", cardLines)}`,
    schema: CARD_JUDGE_SCHEMA,
    validate: validateCardJudge,
  };
}

/** Single rewrite pass for cards that failed the code gate or judge (spec 1f). */
export function cardRewritePrompt(p: {
  failures: { card: CardDraft; reason: string }[];
  noteName: string;
  kind: string;
  purpose: CardPurpose;
  noteBody: string;
  sourceTitle: string;
}): JsonCall<CardsReply> {
  const prefix = `${noteSlug(p.noteName)}.`;
  const list = p.failures
    .map((f) => `- id: ${f.card.id}\n  text: ${f.card.text}\n  extra: ${f.card.extra || "(none)"}\n  failed because: ${f.reason}`)
    .join("\n");
  return {
    system: SKILLS["card-writer"],
    prompt: `Rewrite each failed ${p.purpose.toUpperCase()} card once so it fixes the exact rule it broke. Keep the same card id. Leave imageOcclusionHint "".

${block("note", p.noteBody)}

${block("failed-cards", list)}`,
    schema: CARDS_SCHEMA,
    validate: (x) => {
      const reply = validateCardsReply(x);
      for (const c of reply.cards) {
        c.id = prefix + tagSlug(c.id.startsWith(prefix) ? c.id.slice(prefix.length) : c.id.split(".").pop()!);
        c.purpose = p.purpose;
      }
      return reply;
    },
  };
}

function questionPrompt(p: { question: string; paragraph: string; sourceTitle: string }, depth: string): string {
  return `Depth: ${depth}.
The reader is reading "${p.sourceTitle}" and asked about this passage.

${block("question", p.question)}

${block("passage", p.paragraph)}`;
}

/** Explain depth; the reply streams as plain text. */
export function explainPrompt(p: { question: string; paragraph: string; sourceTitle: string }): StreamCall {
  return {
    system: SKILLS["tutor"],
    prompt: `${questionPrompt(p, "Explain")}

Answer in 3 to 10 lines of plain text, core sentence first.`,
  };
}

export function guessPrompt(p: { question: string; paragraph: string; sourceTitle: string }): JsonCall<GuessReply> {
  return {
    system: SKILLS["tutor"],
    prompt: `${questionPrompt(p, "Guess first")}

If this is a check question (the reader states his own guess, e.g. "So X causes Y?"), use mode "direct": put the answer in "answer", leave "stem" "" and "options" [].
Otherwise use mode "mcq": one stem, 3 or 4 options with exactly one correct, a "why" for every option, and the folded "answer".`,
    schema: GUESS_SCHEMA,
    validate: validateGuessReply,
  };
}

export function connectionsPrompt(p: {
  query: string;
  selection: string;
  sourceTitle: string;
  candidates: { path: string; title: string; heading: string | null; text: string }[];
}): JsonCall<ConnectionOption[]> {
  const paths = new Set(p.candidates.map((c) => c.path));
  const list = p.candidates
    .map(
      (c, i) =>
        `<candidate n="${i + 1}">\npath: ${c.path}\ntitle: ${c.title}\nheading: ${c.heading ?? ""}\n${c.text.trim()}\n</candidate>`,
    )
    .join("\n\n");
  return {
    system: SKILLS["connection-finder"],
    prompt: `The reader is reading "${p.sourceTitle}".
${p.query ? `He asks: ${p.query}\n` : ""}
${block("selection", p.selection)}

Candidates from his vault:

${list}

Give 3 to 6 options from these candidates only, best first.`,
    schema: CONNECTIONS_SCHEMA,
    validate: (x) =>
      validateConnections(x)
        .filter((o) => paths.has(o.path))
        .slice(0, 6)
        .map((o) => (p.selection.includes(o.anchor) ? o : { ...o, anchor: "" })),
  };
}

export function classPickPrompt(p: {
  basename: string;
  head500: string;
  allowedRoles: readonly string[];
  allowedFamilies: readonly string[];
  knownRole: string | null;
  knownFamilies: string[];
}): JsonCall<ClassPick> {
  const roleSet = new Set(p.allowedRoles);
  const famSet = new Set(p.allowedFamilies);
  return {
    system: SKILLS["librarian"],
    prompt: `Pick the Fileclass role and family classes for "${p.basename}" from its filename and first 500 characters.
Allowed role classes (pick exactly one): ${p.allowedRoles.join(", ")}
Allowed family classes (pick zero or more): ${p.allowedFamilies.join(", ")}
${p.knownRole ? `Rule-detected role (keep unless clearly wrong): ${p.knownRole}\n` : ""}${p.knownFamilies.length ? `Rule-detected families (keep and add any missing): ${p.knownFamilies.join(", ")}\n` : ""}
${block("note-head-500", p.head500.slice(0, 500))}`,
    schema: CLASS_PICK_SCHEMA,
    validate: (x) => {
      const r = validateClassPick(x);
      return {
        role: roleSet.has(r.role) ? r.role : (p.knownRole ?? "note"),
        families: [...new Set([...p.knownFamilies, ...r.families.filter((f) => famSet.has(f))])],
      };
    },
  };
}

export function readingBriefPrompt(p: { sourceTitle: string; author: string; head: string }): StreamCall {
  return {
    system: SKILLS["tutor"],
    prompt: `Write a concise 4 to 6 line reading context brief for "${p.sourceTitle}" by ${p.author || "unknown author"}.
Cover: who wrote it and in what historical or scientific context, the central claim or question, and 2 or 3 key terms or tensions to watch for while reading.
Plain text only, short sentences, no headings, no filler.

${block("opening", p.head.slice(0, 4000))}`,
  };
}

export function propertyGuessPrompt(p: {
  basename: string;
  fields: { name: string; allowed: string[] | null }[];
  head: string;
}): JsonCall<PropertyReply> {
  const byName = new Map(p.fields.map((f) => [f.name, f.allowed]));
  const asksType = byName.has("type");
  const fieldLines = p.fields
    .map((f) => `- ${f.name}${f.allowed ? `: one of ${f.allowed.map((a) => `"${a}"`).join(", ")}` : ""}`)
    .join("\n");
  const fits = (value: string | string[], allowed: string[] | null) =>
    allowed === null || [value].flat().every((v) => allowed.includes(v));
  return {
    system: SKILLS["librarian"],
    prompt: `Guess properties for the note "${p.basename}" from its file name and opening text.
Fields to guess:
${fieldLines}

Leave out any field the text does not support. Cite the evidence for each guess.
${asksType ? 'Also set suggestedType and suggestedSubtype from the definitions, or "" when unsure.' : 'Leave suggestedType and suggestedSubtype "".'}

${block("note-head", p.head)}`,
    schema: PROPERTIES_SCHEMA,
    validate: (x) => {
      const reply = validatePropertyReply(x);
      const guesses = reply.guesses.filter(
        (g) => byName.has(g.field) && [g.value].flat().some((v) => v.trim()) && fits(g.value, byName.get(g.field)!),
      );
      return { ...reply, guesses };
    },
  };
}

export function ideaListPrompt(p: { sourceTitle: string; text: string; linkedTerms: string[] }): JsonCall<Idea[]> {
  const linked = p.linkedTerms.length ? p.linkedTerms.map((t) => `- ${t}`).join("\n") : "(none)";
  return {
    system: SKILLS["card-writer"],
    prompt: `The reader finished "${p.sourceTitle}". Write the idea list for its recall card: 6 to 15 ideas in source order.

Terms the reader linked:
${linked}

${block("source", p.text)}`,
    schema: IDEAS_SCHEMA,
    validate: validateIdeas,
  };
}

export function newAnglePrompt(p: {
  noteName: string;
  kind: Kind;
  body: string;
  existingCards: string[];
  lensOrder: readonly Lens[];
}): JsonCall<NewAngle> {
  return {
    system: SKILLS["card-writer"],
    prompt: `A card of the atomic note "${p.noteName}" (kind: ${p.kind}) is weak.
Write exactly one new card from the first lens in this order that the existing cards do not use: ${p.lensOrder.join(", ")}.

Existing cards (never repeat or reword them):
${p.existingCards.map((c) => `- ${c}`).join("\n")}

${block("note", p.body)}`,
    schema: NEW_ANGLE_SCHEMA,
    validate: (x) => {
      const reply = validateNewAngle(x);
      return { ...reply, card: { ...reply.card, id: `${noteSlug(p.noteName)}.${reply.lens.replace(/ /g, "-")}-n` } };
    },
  };
}

const escapeHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Back of the source recall card: one item per idea, the reader's own links marked. */
export function recallBack(ideas: Idea[]): string {
  const rows = ideas.map((i) => `<li>${escapeHtml(i.idea)}${i.linked ? " <b>★ linked</b>" : ""}</li>`);
  return `<ol>${rows.join("")}</ol>`;
}
