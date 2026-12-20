// Test kit for the flows: an obsidian stub, an in-memory vault and editor, a fake omp and an in-memory
// AnkiConnect behind the real guard. Nothing here touches the network, omp, Obsidian or Anki.
import { mock } from "bun:test";
import type { TFile as ObsidianFile } from "obsidian";
import type { Ctx } from "./ctx";

export class TFile {
  basename: string;
  extension: string;
  constructor(public path: string) {
    const name = path.split("/").pop()!;
    this.extension = name.split(".").pop()!;
    this.basename = name.replace(/\.[^.]+$/, "");
  }
}

/** Every Notice shown, and the Undo buttons of undo notices, newest last. */
export const notices: string[] = [];
const undoButtons: (() => Promise<void>)[] = [];
/** Press Undo on the newest undo notice. */
export const pressUndo = () => undoButtons[undoButtons.length - 1]();
export const lastNotice = () => notices[notices.length - 1];

mock.module("obsidian", () => ({
  TFile,
  Notice: class {
    constructor(msg: unknown) {
      if (typeof msg === "string") notices.push(msg);
    }
    hide() {}
  },
  Menu: class {},
  normalizePath: (s: string) => s,
  stringifyYaml: (o: Record<string, unknown>) => Object.entries(o).map(([k, v]) => `${k}: ${JSON.stringify(v)}\n`).join(""),
}));

Object.assign(globalThis, {
  window: { setTimeout: (fn: () => void) => setTimeout(fn, 0), moment: () => ({ format: () => "2026-12-15" }) },
  createFragment: () => {
    const el = {
      createDiv: () => el,
      createSpan: ({ text }: { text: string }) => notices.push(text),
      createEl: () => ({ addEventListener: (_: string, fn: (e: { stopPropagation(): void }) => Promise<void>) => undoButtons.push(() => fn({ stopPropagation() {} })) }),
    };
    return el;
  },
});

// Loaded after mock.module: these modules import "obsidian", which has no runtime outside the app.
const { noteChanged } = await import("./marks");
const { PanelStore } = await import("../ui/store");
const { EMPTY_DATA } = await import("./ctx");
const { makeAnki, AnkiError } = await import("../anki/connect");
const { guarded } = await import("../anki/guard");

type Pos = { line: number; ch: number };

const doc = (text: string) => ({ eq: (o: { toString(): string }) => o.toString() === text, toString: () => text });

/** An editor over a string that reports each change to the mark tracker, as the plugin's CodeMirror listener does. */
export class FakeEditor {
  cursor: Pos = { line: 0, ch: 0 };
  selection: [Pos, Pos] | null = null;
  transactions = 0;
  constructor(
    public path: string,
    public text: string,
  ) {}
  getValue() {
    return this.text;
  }
  setValue(text: string) {
    this.edit(0, this.text.length, text);
  }
  getLine(n: number) {
    return this.text.split("\n")[n];
  }
  getCursor(which?: "from" | "to") {
    return this.selection ? this.selection[which === "to" ? 1 : 0] : this.cursor;
  }
  getSelection() {
    return this.selection ? this.text.slice(this.posToOffset(this.selection[0]), this.posToOffset(this.selection[1])) : "";
  }
  posToOffset(p: Pos) {
    const lines = this.text.split("\n");
    let o = 0;
    for (let i = 0; i < p.line; i++) o += lines[i].length + 1;
    return o + p.ch;
  }
  offsetToPos(o: number): Pos {
    const before = this.text.slice(0, o).split("\n");
    return { line: before.length - 1, ch: before[before.length - 1].length };
  }
  /** Replace [from, to) offsets with text, as a reader's edit. */
  edit(from: number, to: number, text: string) {
    this.apply([{ a: from, b: to, text }]);
  }
  transaction({ changes }: { changes: { from: Pos; to?: Pos; text: string }[] }) {
    this.transactions++;
    this.apply(changes.map((c) => ({ a: this.posToOffset(c.from), b: this.posToOffset(c.to ?? c.from), text: c.text })));
  }
  private apply(changes: { a: number; b: number; text: string }[]) {
    const sorted = [...changes].sort((x, y) => x.a - y.a);
    const before = this.text;
    let out = "";
    let last = 0;
    for (const c of sorted) {
      out += before.slice(last, c.a) + c.text;
      last = c.b;
    }
    this.text = out + before.slice(last);
    // CodeMirror's mapPos(pos, 1, MapMode.TrackAfter).
    const map = (p: number): number | null => {
      let delta = 0;
      for (const c of sorted) {
        if (c.a <= p && p < c.b) return null;
        if (c.b <= p && (c.a < p || c.a === c.b)) delta += c.text.length - (c.b - c.a);
      }
      return p + delta;
    };
    noteChanged(this.path, doc(before), doc(this.text), map);
  }
}

type AgentKind = "kind" | "title" | "draft" | "figure" | "cards" | "judge" | "ideas" | "angle" | "connections";
type Reply = string | object | Error;

function agentKind(args: string[]): AgentKind {
  const schema = args[args.indexOf("--output-schema") + 1] ?? "";
  if (schema.includes('"secondSubject"')) return "title";
  if (schema.includes('"h1"')) return "draft";
  if (schema.includes('"abstract"')) return "figure";
  if (schema.includes('"verdicts"')) return "judge";
  if (schema.includes('"imageOcclusionHint"')) return "cards";
  if (schema.includes('"ideas"')) return "ideas";
  if (schema.includes('"lens"')) return "angle";
  if (schema.includes('"anchor"')) return "connections";
  return "kind";
}

interface FakeNote {
  noteId: number;
  deckName: string;
  modelName: string;
  fields: Record<string, string>;
  tags: string[];
  cards: number[];
}
interface FakeCard {
  cardId: number;
  note: number;
  reps: number;
  lapses: number;
  queue: number;
  deckName: string;
}

/** In-memory AnkiConnect, reached through the real JSON transport and guard. */
export class FakeAnki {
  notes = new Map<number, FakeNote>();
  cards = new Map<number, FakeCard>();
  reviews: Record<number, { id: number; ease: number; type: number; ivl: number }[]> = {};
  log: string[] = [];
  closed = false;
  private next = 100;

  add(n: Omit<FakeNote, "noteId" | "cards">, card: Partial<FakeCard> = {}): number {
    const noteId = this.next++;
    const cardId = this.next++;
    this.notes.set(noteId, { ...n, noteId, cards: [cardId] });
    this.cards.set(cardId, { cardId, note: noteId, reps: 0, lapses: 0, queue: 0, deckName: n.deckName, ...card });
    return noteId;
  }
  byTag(tag: string) {
    return [...this.notes.values()].filter((n) => n.tags.includes(tag));
  }
  private raw(action: string, p: Record<string, unknown>): unknown {
    const tagOf = (q: string) => /tag:([^" ]+)/.exec(q)![1].replace(/\\_/g, "_");
    switch (action) {
      case "createDeck":
        return 1;
      case "findNotes": {
        const tag = tagOf(p.query as string);
        return [...this.notes.values()].filter((n) => n.tags.some((t) => t === tag || t.startsWith(`${tag}::`))).map((n) => n.noteId);
      }
      case "findCards": {
        const q = p.query as string;
        if (q.startsWith("nid:")) return this.notes.get(Number(q.slice(4)))?.cards ?? [];
        if (q.includes("is:due")) return [];
        const tag = tagOf(q);
        return [...this.cards.values()].filter((c) => this.notes.get(c.note)!.tags.some((t) => t === tag || t.startsWith(`${tag}::`))).map((c) => c.cardId);
      }
      case "notesInfo":
        return (p.notes as number[]).map((id) => this.notes.get(id) ?? {});
      case "cardsInfo":
        return (p.cards as number[]).map((id) => ({ ...(this.cards.get(id) ?? {}), due: 0, type: 0 }));
      case "getReviewsOfCards":
        return Object.fromEntries((p.cards as string[]).map((id) => [id, this.reviews[Number(id)] ?? []]));
      case "canAddNotesWithErrorDetail":
        return (p.notes as unknown[]).map(() => ({ canAdd: true }));
      case "addNotes":
        return (p.notes as Omit<FakeNote, "noteId" | "cards">[]).map((n) => this.add(n));
      case "addNote":
        return this.add(p.note as Omit<FakeNote, "noteId" | "cards">);
      case "setDueDate":
        for (const id of p.cards as number[]) this.cards.get(id)!.queue = 2;
        return true;
      case "deleteNotes":
        for (const id of p.notes as number[]) {
          for (const c of this.notes.get(id)?.cards ?? []) this.cards.delete(c);
          this.notes.delete(id);
        }
        return null;
      default:
        throw new AnkiError(action, "unsupported in the fake");
    }
  }
  call = guarded(
    makeAnki(async (body) => {
      const { action, params } = JSON.parse(body);
      if (this.closed) throw new Error("ECONNREFUSED");
      this.log.push(action);
      return JSON.stringify({ result: this.raw(action, params ?? {}), error: null });
    }),
  );
}

const fmOf = (content: string): Record<string, unknown> => {
  const m = /^---\n([\s\S]*?)\n---/.exec(content);
  return m ? ((Bun.YAML.parse(m[1]) as Record<string, unknown> | null) ?? {}) : {};
};

/** A Ctx over an in-memory vault. `reply` answers each agent call by kind; it may change the editor first. */
export function makeCtx(opts: { files: Record<string, string>; reply?: (kind: AgentKind, prompt: string) => Reply | Promise<Reply>; anki?: FakeAnki; plugins?: Record<string, unknown> }) {
  const files = new Map(Object.entries(opts.files));
  const tfiles = new Map<string, TFile>();
  const tf = (p: string) => tfiles.get(p) ?? (tfiles.set(p, new TFile(p)), tfiles.get(p)!);
  const editors = new Map<string, FakeEditor>();
  const anki = opts.anki ?? new FakeAnki();
  const agentCalls: AgentKind[] = [];
  const store = new PanelStore();
  const text = (p: string) => editors.get(p)?.text ?? files.get(p) ?? "";
  const app = {
    vault: {
      read: async (f: TFile) => files.get(f.path) ?? "",
      cachedRead: async (f: TFile) => files.get(f.path) ?? "",
      process: async (f: TFile, fn: (c: string) => string) => void files.set(f.path, fn(files.get(f.path) ?? "")),
      create: async (p: string, c: string) => {
        if (files.has(p)) throw new Error("File already exists.");
        files.set(p, c);
        return tf(p);
      },
      createFolder: async () => {},
      getAbstractFileByPath: (p: string) => (files.has(p) ? tf(p) : null),
      getMarkdownFiles: () => [...files.keys()].filter((p) => p.endsWith(".md")).map(tf),
      getFiles: () => [...files.keys()].map(tf),
    },
    metadataCache: {
      getFirstLinkpathDest: (link: string) => {
        const hit = [...files.keys()].find((p) => tf(p).basename === link || p === `${link}.md`);
        return hit ? tf(hit) : null;
      },
      getFileCache: (f: TFile) => ({
        frontmatter: fmOf(text(f.path)),
        headings: [],
        links: [...text(f.path).matchAll(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g)].map((m) => ({ link: m[1], displayText: m[2] ?? m[1] })),
      }),
      fileToLinktext: (f: TFile) => ([...files.keys()].filter((p) => tf(p).basename === f.basename).length > 1 ? f.path.replace(/\.md$/, "") : f.basename),
    },
    fileManager: {
      processFrontMatter: async (f: TFile, fn: (fm: Record<string, unknown>) => void) => {
        const c = files.get(f.path) ?? "";
        const fm = fmOf(c);
        fn(fm);
        const body = c.replace(/^---\n[\s\S]*?\n---\n/, "");
        files.set(f.path, `---\n${Object.entries(fm).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join("\n")}\n---\n${body}`);
      },
      trashFile: async (f: TFile) => void files.delete(f.path),
    },
    workspace: { getLeavesOfType: () => [...editors].map(([p, editor]) => ({ view: { file: tf(p), editor } })) },
    plugins: { plugins: opts.plugins ?? {} },
  };
  const data = structuredClone(EMPTY_DATA);
  data.settings.atomicFolder = "Atomic";
  const spawnImpl = (_cmd: string, args: string[]) => {
    const handlers: Record<string, ((x: unknown) => void)[]> = {};
    const out: ((d: string) => void)[] = [];
    const err: ((d: string) => void)[] = [];
    const child = {
      stdout: { on: (_: string, fn: (d: string) => void) => out.push(fn) },
      stderr: { on: (_: string, fn: (d: string) => void) => err.push(fn) },
      on: (ev: string, fn: (x: unknown) => void) => ((handlers[ev] ??= []).push(fn), child),
      kill() {},
    };
    const kind = agentKind(args);
    agentCalls.push(kind);
    queueMicrotask(async () => {
      const r = await (opts.reply ?? (() => new Error("no agent")))(kind, args[args.length - 1]);
      if (r instanceof Error) {
        for (const f of err) f(r.message);
        for (const f of handlers.close ?? []) f(1);
        return;
      }
      for (const f of out) f(typeof r === "string" ? r : JSON.stringify(r));
      for (const f of handlers.close ?? []) f(0);
    });
    return child;
  };
  const ctx = {
    app,
    data,
    save: async () => {},
    store,
    anki: anki.call,
    index: { search: () => [] as { path: string; heading: string | null; text: string; score: number }[] },
    stats: null,
    agent: (_m: string, signal?: AbortSignal) => ({ ompPath: "/nonexistent/omp", model: "fake", cwd: "/tmp", signal, spawnImpl }),
    vaultName: "TestVault",
    busy: () => ({ signal: new AbortController().signal, done() {} }),
    refreshStatus() {},
  };
  /** Open a note in an editor (the reader has it on screen). */
  const open = (p: string) => {
    const e = new FakeEditor(p, files.get(p) ?? "");
    editors.set(p, e);
    return e;
  };
  const close = (p: string) => {
    files.set(p, editors.get(p)!.text);
    editors.delete(p);
  };
  // The stub app and TFile stand in for Obsidian's, which only exist inside the app.
  return { ctx: ctx as unknown as Ctx, files, tf: tf as unknown as (p: string) => ObsidianFile, store, anki, agentCalls, open, close };
}

/** Let queued agent replies and promise chains settle. */
export const settle = async (n = 20) => {
  for (let i = 0; i < n; i++) await new Promise((r) => setTimeout(r, 0));
};
