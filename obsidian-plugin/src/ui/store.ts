import type { Ease, Idea, PanelHeader, PanelItem, PropertyGuess } from "../types";

const EMPTY_HEADER: PanelHeader = {
  sourcePath: null,
  sourceTitle: "",
  depth: "explain",
  statusLine: "",
  next: null,
  busy: null,
  finished: false,
};

/** Panel state. Every change bumps the item's revision and notifies subscribers. */
const MAX_PASSIVE = 3;

export class PanelStore {
  header: PanelHeader;
  items: PanelItem[] = [];
  private revs = new Map<string, number>();
  private subs = new Set<() => void>();

  constructor(header: Partial<PanelHeader> = {}) {
    this.header = { ...EMPTY_HEADER, ...header };
  }

  subscribe(fn: () => void): () => void {
    this.subs.add(fn);
    return () => this.subs.delete(fn);
  }

  setHeader(p: Partial<PanelHeader>): void {
    this.header = { ...this.header, ...p };
    this.notify();
  }

  upsert(item: PanelItem): void {
    const i = this.items.findIndex((x) => x.id === item.id);
    if (i === -1) this.items.unshift(item);
    else this.items[i] = item;
    // Newest first, and only the 3 newest passive lines stay, so the item that needs the reader is near the top.
    let passive = 0;
    this.items = this.items.filter((x) => !(x.type === "info" || x.type === "blocked-cards") || ++passive <= MAX_PASSIVE);
    this.revs.set(item.id, (this.revs.get(item.id) ?? 0) + 1);
    this.notify();
  }

  remove(id: string): void {
    this.items = this.items.filter((x) => x.id !== id);
    this.revs.delete(id);
    this.notify();
  }

  removeType(type: PanelItem["type"]): void {
    for (const x of this.items) if (x.type === type) this.revs.delete(x.id);
    this.items = this.items.filter((x) => x.type !== type);
    this.notify();
  }

  get(id: string): PanelItem | undefined {
    return this.items.find((x) => x.id === id);
  }

  /** Changes each time the item is upserted, even when the same object is passed again. */
  rev(id: string): number {
    return this.revs.get(id) ?? 0;
  }

  private notify(): void {
    for (const fn of this.subs) fn();
  }
}

// ── Pure view helpers ────────────────────────────────────────────────────────

export const optionLetter = (i: number): string => String.fromCharCode(65 + i);

export const toInputValue = (v: string | string[]): string => (Array.isArray(v) ? v.join(", ") : v);

/** Applies the reader's edits; array guesses are split back on commas. */
export function editGuesses(guesses: PropertyGuess[], drafts: string[]): PropertyGuess[] {
  return guesses.map((g, i) => {
    const text = drafts[i] ?? toInputValue(g.value);
    const value = Array.isArray(g.value)
      ? text.split(",").map((s) => s.trim()).filter(Boolean)
      : text.trim();
    return { ...g, value };
  });
}

const GRADES: Record<Ease, string> = { 1: "Again", 2: "Hard", 3: "Good", 4: "Easy" };
export const gradeWord = (e: Ease | null): string => (e === null ? "Not reviewed" : GRADES[e]);

export const percent = (r: number | null): string => (r === null ? "Too few reviews" : `${Math.round(r * 100)}%`);

export const plural = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;

/** Ideas still to show one at a time: unlinked ones the reader has not answered yet. */
export function openIdeas(ideas: Idea[], handled: ReadonlySet<string>): { idea: Idea; position: number; total: number } | null {
  const shown = ideas.filter((x) => !x.linked);
  const i = shown.findIndex((x) => !handled.has(x.idea));
  return i === -1 ? null : { idea: shown[i], position: i + 1, total: shown.length };
}
