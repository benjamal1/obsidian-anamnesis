import type { App, TFile } from "obsidian";
import { ANKI_URL, type AnkiCall } from "../anki/connect";
import type { AgentOpts } from "../agent/run";
import type { Bm25Index } from "../connect/bm25";
import type { PanelStore } from "../ui/store";
import type { RecallInput } from "../anki/push";
import type { CardDraft, CardPurpose, Depth, Idea, StatsSnapshot, Versions } from "../types";

export interface Settings {
  ompPath: string;
  fastModel: string;
  strongModel: string;
  decisionModel: string;
  deckRoot: string;
  /** AnkiConnect's address; AnkiConnect lets the reader move it off 8765. */
  ankiUrl: string;
  maxParallelChats: number;
  apiKey: string;
  atomicFolder: string;
  versions: Versions;
}

export const DEFAULT_SETTINGS: Settings = {
  ompPath: "",
  fastModel: "anthropic/claude-haiku-5-5",
  strongModel: "anthropic/claude-sonnet-5",
  decisionModel: "anthropic/claude-sonnet-5",
  deckRoot: "Anamnesis",
  ankiUrl: ANKI_URL,
  maxParallelChats: 3,
  apiKey: "",
  atomicFolder: "Atomic Notes",
  versions: { statusLine: "statusbar", kindConfirm: "panel", guessLayout: "stacked", misses: "one-at-a-time" },
};

/** Cards that could not be pushed because Anki was closed. */
export interface PendingPush {
  notePath: string;
  deck: string;
  sourceSlug: string;
  kind: string;
  purpose?: CardPurpose;
  cards: CardDraft[];
}

/** A recall card that could not be pushed because Anki was closed. */
export interface PendingRecall {
  sourcePath: string;
  input: RecallInput;
  record: RecallRecord;
}

export interface RecallRecord {
  sourcePath: string;
  sourceTitle: string;
  noteId: number;
  ideas: Idea[];
  /** Review time (ms) of the recall grade the reader already handled. */
  handledReviewAt: number | null;
  done: string[]; // idea terms confirmed or skipped
  /** Source properties before Finish reading, restored by Undo. */
  before?: { status: unknown; ankiStatus: unknown };
}

export interface PluginData {
  settings: Settings;
  depth: Record<string, Depth>;
  askedProps: Record<string, true>;
  briefs: Record<string, string>; // source path -> reading context brief
  picks: Record<string, string[]>; // source path -> missed MCQ picks, fed to notes and cards
  pending: PendingPush[];
  pendingRecall: PendingRecall[];
  recall: Record<string, RecallRecord>; // by source vault path
  offeredWeak: string[]; // anki-id values already offered a new angle
  statsDay: string; // Anki day of the last stats read
}

export const EMPTY_DATA: PluginData = {
  settings: DEFAULT_SETTINGS,
  depth: {},
  askedProps: {},
  briefs: {},
  picks: {},
  pending: [],
  pendingRecall: [],
  recall: {},
  offeredWeak: [],
  statsDay: "",
};

/** Everything a flow needs from the plugin. */
export interface Ctx {
  app: App;
  data: PluginData;
  save(): Promise<void>;
  store: PanelStore;
  anki: AnkiCall;
  index: Bm25Index;
  stats: StatsSnapshot | null;
  agent(model: "fast" | "strong" | "decision", signal?: AbortSignal): AgentOpts;
  vaultName: string;
  /** Show work in the panel header with a Cancel button; returns the signal and a done() to clear it. */
  busy(text: string): { signal: AbortSignal; done(): void };
  refreshStatus(file?: TFile | null): void;
}

/** Anki's day rolls over at 4 am local time. */
export function ankiDay(now = new Date()): string {
  const d = new Date(now.getTime() - 4 * 3600_000);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

export const todayIso = () => window.moment().format("YYYY-MM-DD");
