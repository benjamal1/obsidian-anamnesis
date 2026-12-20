import { normalizePath, Notice, stringifyYaml, TFile } from "obsidian";
import { saveChatPrompt } from "../agent/prompts";
import { OmpChatSession, runCall } from "../agent/run";
import { SKILLS } from "../agent/skills";
import { atomicFrontmatter } from "../core/frontmatter";
import { filenameFromTitle } from "../core/slug";
import { assembleTitle, checkTitlePattern } from "../core/titles";
import { todayIso, type Ctx } from "./ctx";
import { sourceInfo } from "./source";

export type TeachingCommand =
  | "check-understanding"
  | "example"
  | "simpler"
  | "analogy"
  | "why"
  | "feynman";

export const TEACHING_COMMANDS: { name: TeachingCommand; label: string; hint: string }[] = [
  { name: "check-understanding", label: "/check-understanding", hint: "Quiz me on this" },
  { name: "example", label: "/example", hint: "Concrete example" },
  { name: "simpler", label: "/simpler", hint: "Plain words" },
  { name: "analogy", label: "/analogy", hint: "Analogy + where it breaks" },
  { name: "why", label: "/why", hint: "Causal chain" },
  { name: "feynman", label: "/feynman", hint: "Mechanism first (Feynman)" },
];

export type ParsedChatInput =
  | { type: "exit" }
  | { type: "save"; focus: string }
  | { type: "teaching"; command: TeachingCommand; arg: string }
  | { type: "message"; text: string };

const TEACHING_SET = new Set<string>(TEACHING_COMMANDS.map((c) => c.name));

/** Parse user input typed inside a Chat session (spec 1d: slash commands live only inside chat). */
export function parseChatInput(raw: string): ParsedChatInput {
  const trimmed = raw.trim();
  if (/^\/exit\b/i.test(trimmed)) return { type: "exit" };
  const saveMatch = /^\/save(?:\s+([\s\S]*))?$/i.exec(trimmed);
  if (saveMatch) return { type: "save", focus: (saveMatch[1] ?? "").trim() };
  const cmdMatch = /^\/([a-z-]+)(?:\s+([\s\S]*))?$/i.exec(trimmed);
  if (cmdMatch && TEACHING_SET.has(cmdMatch[1].toLowerCase())) {
    return { type: "teaching", command: cmdMatch[1].toLowerCase() as TeachingCommand, arg: (cmdMatch[2] ?? "").trim() };
  }
  return { type: "message", text: trimmed };
}

/** Build the prompt sent to the persistent Tutor chat session for a teaching command. */
export function teachingCommandPrompt(command: TeachingCommand, arg: string): string {
  const extra = arg ? `\nReader focus: ${arg}` : "";
  switch (command) {
    case "check-understanding":
      return `The reader ran /check-understanding. Ask one focused conceptual question (no trivia) to test whether they grasp the mechanism in this passage. Wait for their reply before grading, and if they miss a point suggest saving it as a Memorize note.${extra}`;
    case "example":
      return `The reader ran /example. Give one concrete, fresh example not copied from the passage and map each part back to the idea.${extra}`;
    case "simpler":
      return `The reader ran /simpler. Re-explain the idea in plain everyday words without jargon, keeping the actual mechanism accurate.${extra}`;
    case "analogy":
      return `The reader ran /analogy. Give one concrete analogy and explicitly state where that analogy breaks.${extra}`;
    case "why":
      return `The reader ran /why. Walk a concise step-by-step causal chain explaining why this idea holds or matters in the passage.${extra}`;
    case "feynman":
      return `The reader ran /feynman. Follow the bundled feynman-technique instructions below. Answer strictly in this chat and write no file.\n\n<feynman-technique-skill>\n${SKILLS["feynman-technique"]}\n</feynman-technique-skill>${extra}`;
  }
}

export interface ChatTurn {
  role: "user" | "agent";
  text: string;
}

export interface ChatRequest {
  id: string;
  sourceFile: TFile;
  passage: string;
  paragraph: string;
  heading: string | null;
  /** Optional target empty Atomic note when opened via "Discuss first" (1c). */
  targetAtomicFile?: TFile;
}

/** The note whose tab a chat belongs to: the empty Atomic note for "Discuss first", else the source. */
export const chatTab = (req: ChatRequest): string => (req.targetAtomicFile ?? req.sourceFile).path;

export interface ManagedChat {
  id: string;
  req: ChatRequest;
  close(): void;
}

/**
 * App-wide Understand chat pool (spec 1d): enforces `maxParallelChats`, queues excess requests,
 * opens queued chats automatically when an active slot frees, and closes chats when their source tab closes.
 */
export class ChatPool {
  private active = new Map<string, ManagedChat>();
  private queue: ChatRequest[] = [];

  constructor(
    private getCap: () => number,
    private openChat: (req: ChatRequest, onClosed: () => void) => ManagedChat,
    private onQueueChange?: (queued: ChatRequest[], activeCount: number) => void,
  ) {}

  get activeCount(): number {
    return this.active.size;
  }

  get queuedCount(): number {
    return this.queue.length;
  }

  request(req: ChatRequest): "opened" | "queued" {
    const cap = Math.max(1, this.getCap());
    if (this.active.size < cap) {
      this.start(req);
      return "opened";
    }
    this.queue.push(req);
    this.onQueueChange?.([...this.queue], this.active.size);
    return "queued";
  }

  private start(req: ChatRequest): void {
    const managed = this.openChat(req, () => {
      if (!this.active.delete(req.id)) return;
      this.drain();
    });
    this.active.set(req.id, managed);
    this.onQueueChange?.([...this.queue], this.active.size);
  }

  private drain(): void {
    const cap = Math.max(1, this.getCap());
    while (this.active.size < cap && this.queue.length > 0) {
      const next = this.queue.shift()!;
      this.start(next);
    }
    this.onQueueChange?.([...this.queue], this.active.size);
  }

  /** Close every chat asked from the note at `path` (spec 1d: closing the note's tab ends the session). */
  closeForTab(path: string): void {
    this.queue = this.queue.filter((r) => chatTab(r) !== path);
    for (const chat of [...this.active.values()]) {
      if (chatTab(chat.req) === path) chat.close();
    }
    this.onQueueChange?.([...this.queue], this.active.size);
  }

  closeAll(): void {
    this.queue = [];
    for (const chat of [...this.active.values()]) chat.close();
    this.active.clear();
  }
}

/** Create a persistent Mnemopi-backed OmpChatSession for one Understand chat window. */
export function createTutorSession(ctx: Ctx): OmpChatSession {
  const opts = ctx.agent("strong");
  return new OmpChatSession({
    ompPath: opts.ompPath,
    model: opts.model,
    system: SKILLS["tutor"],
    cwd: opts.cwd,
    env: opts.env,
  });
}

/**
 * `/save [focus]` inside a Chat session (spec 1d & settled decision #11):
 * creates an Atomic note from the discussion; if `kind === "question"`, tags it `anamnesis-revisit`
 * so Finish reading routes it to Revisit cards.
 */
export async function saveChatToAtomic(
  ctx: Ctx,
  req: ChatRequest,
  transcript: ChatTurn[],
  focus: string,
): Promise<TFile | null> {
  const s = sourceInfo(ctx, req.sourceFile);
  const work = ctx.busy("Saving atomic note from chat…");
  try {
    const ask = {
      focus,
      passage: req.passage,
      transcript,
      sourceTitle: s.title,
      sourceAuthor: s.author,
      sourceBasename: s.file.basename,
      heading: req.heading,
    };
    let draft = await runCall(ctx.agent("fast", work.signal), saveChatPrompt(ask));
    let h1 = assembleTitle(draft.kind, draft.parts, s.author);
    // The model writes the words, code checks the pattern; a title that breaks a rule gets one more try with the reason.
    const check = checkTitlePattern(draft.kind, h1, s.author);
    if (!check.ok) {
      draft = await runCall(ctx.agent("fast", work.signal), saveChatPrompt({ ...ask, rejected: { title: h1, reason: check.reason ?? "" } }));
      h1 = assembleTitle(draft.kind, draft.parts, s.author);
    }
    const name = filenameFromTitle(h1) || filenameFromTitle(req.passage.slice(0, 40));
    if (!name) return null;

    if (req.targetAtomicFile) {
      const existing = await ctx.app.vault.read(req.targetAtomicFile);
      const updated = `${existing.trimEnd()}\n\n${draft.body.trim()}\n`;
      await ctx.app.vault.process(req.targetAtomicFile, () => updated);
      new Notice(`Saved discussion into ${req.targetAtomicFile.basename}.`);
      return req.targetAtomicFile;
    }

    const folder = normalizePath(ctx.data.settings.atomicFolder);
    if (!ctx.app.vault.getAbstractFileByPath(folder)) await ctx.app.vault.createFolder(folder);
    const notePath = `${folder}/${name}.md`;
    const extraTags = draft.kind === "question" ? ["anamnesis-revisit"] : [];
    const fm = atomicFrontmatter({
      h1,
      kind: draft.kind,
      sourceBasename: s.file.basename,
      heading: req.heading,
      today: todayIso(),
      tags: s.tags,
      sourceFm: s.fm,
      noteAuthor: ["me", "agent"],
      extraTags,
    });
    const existing = ctx.app.vault.getAbstractFileByPath(notePath);
    if (existing instanceof TFile) {
      await ctx.app.vault.process(existing, (c) => `${c.trimEnd()}\n\n${draft.body.trim()}\n`);
      new Notice(`Updated ${name} from chat.`);
      return existing;
    }
    const created = await ctx.app.vault.create(notePath, `---\n${stringifyYaml(fm)}---\n# ${h1}\n\n${draft.body.trim()}\n`);
    new Notice(`Saved atomic note ${name} (${draft.kind}).`);
    return created;
  } catch (e) {
    if (!work.signal.aborted) {
      new Notice(`Could not save atomic note: ${(e as Error).message}`, 8000);
    }
    return null;
  } finally {
    work.done();
  }
}
