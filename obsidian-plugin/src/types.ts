// Shared contracts between the Anamnesis modules. Pure types only.

/** Kinds of Atomic note a mark can ask for. `fact` is deliberately absent (see spec). */
export const KIND_NAMES = [
  "definition",
  "claim",
  "argument",
  "procedure",
  "comparison",
  "example",
  "formula",
  "person",
  "diagram",
  "thoughts",
] as const;
export type Kind = (typeof KIND_NAMES)[number];

/** Answer depth for one source. */
export type Depth = "explain" | "guess";

// ── Marks in a note ──────────────────────────────────────────────────────────

/** `[[target]]`, `[[target|alias]]`, optionally followed by `%%label%%`. Columns are 0-based, `to` exclusive. */
export interface LinkMark {
  type: "link";
  line: number;
  from: number; // start of `[[`
  to: number; // end of `]]`, or end of the closing `%%` when a label follows
  linkTo: number; // end of `]]`
  target: string;
  alias: string | null;
  /** Raw label text between the `%%` right after `]]`, trimmed; null when there is none. May be an unknown kind. */
  label: string | null;
}

/** A standalone `%% ... %%` comment that asks something: contains `?` or starts with `!`. */
export interface QuestionMark {
  type: "question";
  line: number;
  from: number;
  to: number;
  text: string; // without the leading `!`, trimmed
  forceExplain: boolean; // started with `!`
}

/** A reader footnote reference `[^id]` or definition `[^id]: text`. The plugin takes no action on these. */
export interface FootnoteMark {
  type: "footnote";
  line: number;
  from: number;
  to: number;
  id: string;
}

export type Mark = LinkMark | QuestionMark | FootnoteMark;

// ── Cards ────────────────────────────────────────────────────────────────────

/** A Cloze card the agent drafted. `id` is `<note-slug>.<prompt-slug>`. */
export interface CardDraft {
  id: string;
  text: string; // contains exactly one {{c1::...}}
  extra: string; // "Must mention: ..." / "Common error: ..." lines
}

export interface BlockedCard {
  card: CardDraft;
  reason: string; // plain words, shown in the panel
}

/** Everything push needs besides the cards. */
export interface PushContext {
  deck: string; // Anamnesis::<course or topic>
  sourceSlug: string; // for anamnesis::src::<sourceSlug>
  kind: string; // a Kind, "recall", or a kind the reader added to atomic.md
  notePath?: string; // atomic note, for the obsidian:// link in Extra
}

export interface PushResult {
  added: { id: string; noteId: number }[];
  exists: string[]; // ids already in Anki (anki-id tag found), not touched
  failed: { id: string; reason: string }[];
}

// ── Stats ────────────────────────────────────────────────────────────────────

export type Ease = 1 | 2 | 3 | 4; // Again, Hard, Good, Easy

export interface SourceStats {
  sourceSlug: string;
  recallGrade: Ease | null; // last review of the recall card
  recallReviewedAt: number | null; // ms
  recallDueOverdue: boolean;
  retention30d: number | null; // 0..1, null when < 10 review-type answers
  retentionReviews: number; // review-type answers behind retention30d
  reviews30d: number; // every graded answer, learning included
}

export interface KindStats {
  kind: string;
  retention30d: number | null;
  retentionReviews: number;
  reviews30d: number;
}

/** One source recall card, found by its Anki note id. */
export interface RecallStats {
  noteId: number;
  grade: Ease | null;
  reviewedAt: number | null; // ms
  dueOverdue: boolean;
}

export interface WeakCard {
  cardId: number;
  noteId: number;
  ankiId: string; // value of the anki-id:: tag
  sourceSlug: string;
  kind: string;
  deckName: string | null; // the card's deck now
  lapses: number;
  lastEase: Ease | null;
}

export interface StatsSnapshot {
  readAt: number;
  sources: SourceStats[];
  recalls: RecallStats[];
  kinds: KindStats[];
  weak: WeakCard[];
  totalReviews30d: number;
}

// ── Agent replies (validated JSON) ───────────────────────────────────────────

export interface KindGuess {
  kind: Kind;
  reason: string; // one line
}

export interface NoteDraft {
  h1: string; // the note's title; the plugin builds the filename from it (filenameFromTitle)
  body: string; // markdown body after the H1 (callout + quote of the source sentence)
}

/** The tutor's explanation for a new formula or diagram note; the plugin lays out the note (figureNoteBody). */
export interface FigureContext {
  abstract: string;
  lines: string[]; // one per symbol or label: "$f$: the focal length of the lens"
  quote: string; // copied from the source; the plugin checks it
  boundaries: string; // "" when the source gives no limit
}

export interface CardsReply {
  cards: CardDraft[];
  imageOcclusionHint: string | null; // diagrams only
}

export interface McqOption {
  text: string;
  correct: boolean;
  why: string; // why it is right, or why it fails
}

export type GuessReply =
  | { mode: "direct"; answer: string } // check questions get a direct answer
  | { mode: "mcq"; stem: string; options: McqOption[]; answer: string };

export interface ConnectionOption {
  path: string; // vault path of the other note
  title: string;
  relation: string; // e.g. "example of", "contrasts with", "causes", "part of", "same idea as"
  reason: string; // one line
  anchor: string; // words in the selection to put the link on (exact substring), or "" to append
}

export interface PropertyGuess {
  field: string;
  value: string | string[];
  evidence: string; // short quote or "file name"
}

export interface Idea {
  idea: string; // one sentence
  term: string; // phrase in the source to link
  kind: Kind;
  sentence: string; // exact source sentence
  linked: boolean; // the reader already linked it
}

// ── Panel ────────────────────────────────────────────────────────────────────

export type PanelItem =
  | { id: string; type: "info"; text: string }
  | {
      id: string;
      type: "properties";
      guesses: PropertyGuess[];
      onConfirm: (accepted: PropertyGuess[]) => void;
      onSkip: () => void;
    }
  | {
      id: string;
      type: "kind-confirm";
      term: string;
      guess: Kind;
      reason: string;
      onPick: (kind: Kind) => void;
      onDismiss: () => void;
    }
  | {
      id: string;
      type: "add-kind";
      kind: string;
      noteName: string;
      onYes: () => void;
      onNo: () => void;
    }
  | {
      id: string;
      type: "answer";
      question: string;
      depth: Depth;
      status: "waiting" | "streaming" | "done" | "error";
      text: string; // streamed Explain text, direct answer, or error text
      mcq: Extract<GuessReply, { mode: "mcq" }> | null;
      picked: number | null;
      why: string;
      onPick: (index: number, why: string) => void;
    }
  | {
      id: string;
      type: "connections";
      query: string;
      status: "working" | "done" | "error";
      options: ConnectionOption[];
      error: string;
      onLink: (o: ConnectionOption) => void;
      onSkip: () => void;
    }
  | { id: string; type: "blocked-cards"; noteName: string; blocked: BlockedCard[]; hint: string | null }
  | {
      id: string;
      type: "misses";
      sourceTitle: string;
      grade: Ease;
      ideas: Idea[];
      onConfirm: (ideas: Idea[]) => void;
      onSkip: (idea: Idea) => void;
    }
  | {
      id: string;
      type: "new-angle";
      noteName: string;
      card: CardDraft;
      onConfirm: () => void;
      onSkip: () => void;
    };

/** What the panel header shows for the active source. */
export interface PanelHeader {
  sourcePath: string | null;
  sourceTitle: string;
  depth: Depth;
  statusLine: string; // "" when Anki is closed or nothing to show
  next: string | null; // queued question text
  busy: string | null; // "Naming social determination...", shown with Cancel
  finished: boolean;
}

export type Versions = {
  statusLine: "statusbar" | "above-note";
  kindConfirm: "panel" | "menu";
  guessLayout: "stacked" | "cards";
  misses: "one-at-a-time" | "checklist";
};
