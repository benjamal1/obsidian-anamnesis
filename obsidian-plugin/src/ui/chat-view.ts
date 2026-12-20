import { Component, ItemView, MarkdownRenderer, type WorkspaceLeaf } from "obsidian";
import type { OmpChatSession } from "../agent/run";
import type { Ctx } from "../flows/ctx";
import {
  createTutorSession,
  parseChatInput,
  saveChatToAtomic,
  TEACHING_COMMANDS,
  teachingCommandPrompt,
  type ChatRequest,
  type ChatTurn,
} from "../flows/chat";

export const VIEW_TYPE_CHAT = "anamnesis-chat";

/**
 * Popup chat window for one Question highlight or empty Atomic note discussion (spec 1d).
 * Opens in its own window, explains first with no quiz gate, supports all 6 teaching commands + /save + /exit,
 * and cleans up its persistent omp RPC session on close.
 */
export class UnderstandChatView extends ItemView {
  private req: ChatRequest | null = null;
  private ctx: Ctx | null = null;
  private onClosed: (() => void) | null = null;
  private session: OmpChatSession | null = null;
  private turns: ChatTurn[] = [];
  private busy = false;
  private abort: AbortController | null = null;
  private logEl!: HTMLElement;
  private statusEl!: HTMLElement;
  private inputEl!: HTMLTextAreaElement;
  private sendBtn!: HTMLButtonElement;
  private cancelBtn!: HTMLButtonElement;
  private renderComp: Component | null = null;

  constructor(leaf: WorkspaceLeaf) {
    super(leaf);
  }

  getViewType(): string {
    return VIEW_TYPE_CHAT;
  }

  getDisplayText(): string {
    if (!this.req) return "Understand chat";
    const snippet = this.req.passage.replace(/\s+/g, " ").trim().slice(0, 36);
    return `Chat: ${snippet}${this.req.passage.length > 36 ? "…" : ""}`;
  }

  getIcon(): string {
    return "message-circle-question";
  }

  /** Attach a ChatRequest and immediately trigger the opening explain-first turn. */
  startSession(ctx: Ctx, req: ChatRequest, onClosed: () => void): void {
    this.ctx = ctx;
    this.req = req;
    this.onClosed = onClosed;
    this.session = createTutorSession(ctx);
    this.turns = [];
    this.buildUi();
    void this.runOpeningTurn();
  }

  async onOpen(): Promise<void> {
    this.buildUi();
  }

  async onClose(): Promise<void> {
    this.abort?.abort();
    this.session?.close();
    this.session = null;
    if (this.renderComp) {
      this.removeChild(this.renderComp);
      this.renderComp = null;
    }
    const cb = this.onClosed;
    this.onClosed = null;
    cb?.();
  }

  private buildUi(): void {
    const root = this.contentEl;
    root.empty();
    root.addClass("anamnesis-chat");

    if (!this.req) {
      root.createDiv({ cls: "anamnesis-muted", text: "Select a passage and mark it as a question to start a chat." });
      return;
    }

    const header = root.createDiv({ cls: "anamnesis-header" });
    header.createEl("h4", { cls: "anamnesis-source", text: this.req.targetAtomicFile ? `Discuss: ${this.req.targetAtomicFile.basename}` : this.req.sourceFile.basename });
    header.createDiv({ cls: "anamnesis-chat-passage", text: this.req.passage });

    this.logEl = root.createDiv({ cls: "anamnesis-chat-log" });
    this.statusEl = root.createDiv({ cls: "anamnesis-muted anamnesis-small", attr: { role: "status" } });

    const cmdBar = root.createDiv({ cls: "anamnesis-chat-commands", attr: { role: "group", "aria-label": "Teaching commands" } });
    for (const cmd of TEACHING_COMMANDS) {
      const b = cmdBar.createEl("button", { text: cmd.label, attr: { title: cmd.hint } });
      b.addEventListener("click", () => void this.handleInput(cmd.label));
    }
    const saveBtn = cmdBar.createEl("button", { text: this.req.targetAtomicFile ? "/save to note" : "/save", attr: { title: "Save to an Atomic note" } });
    saveBtn.addEventListener("click", () => void this.handleInput("/save"));

    const row = root.createDiv({ cls: "anamnesis-chat-input-row" });
    this.inputEl = row.createEl("textarea", {
      attr: {
        placeholder: "Ask a follow-up, or type /check-understanding, /feynman, /save, /exit…",
        "aria-label": "Chat message",
        rows: "2",
      },
    });
    this.inputEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        const val = this.inputEl.value;
        this.inputEl.value = "";
        void this.handleInput(val);
      }
    });

    this.sendBtn = row.createEl("button", { text: "Send", cls: "mod-cta" });
    this.sendBtn.addEventListener("click", () => {
      const val = this.inputEl.value;
      this.inputEl.value = "";
      void this.handleInput(val);
    });

    this.cancelBtn = row.createEl("button", { text: "Cancel" });
    this.cancelBtn.style.display = "none";
    this.cancelBtn.addEventListener("click", () => {
      this.abort?.abort();
      this.session?.abort();
    });

    this.renderTurns();
  }

  private setBusy(busy: boolean, status = ""): void {
    this.busy = busy;
    if (this.statusEl) this.statusEl.textContent = status;
    if (this.sendBtn) this.sendBtn.disabled = busy;
    if (this.cancelBtn) this.cancelBtn.style.display = busy ? "" : "none";
  }

  private renderTurns(): void {
    if (!this.logEl) return;
    if (this.renderComp) this.removeChild(this.renderComp);
    this.renderComp = this.addChild(new Component());
    this.logEl.empty();
    for (const t of this.turns) {
      const box = this.logEl.createDiv({ cls: `anamnesis-chat-turn ${t.role === "user" ? "is-user" : "is-agent"}` });
      void MarkdownRenderer.render(this.app, t.text || "…", box, this.req?.sourceFile.path ?? "", this.renderComp);
    }
    this.logEl.scrollTop = this.logEl.scrollHeight;
  }

  private async runOpeningTurn(): Promise<void> {
    if (!this.req || !this.session) return;
    const prompt = this.req.targetAtomicFile
      ? `The reader opened an empty Atomic note "${this.req.targetAtomicFile.basename}" from "${this.req.sourceFile.basename}" and wants to talk it over before writing.\n\n<passage>\n${this.req.paragraph}\n</passage>\n\nExplain the core idea clearly first in 3 to 6 plain lines, then ask what angle they want to emphasize before saving.`
      : `The reader paused to understand this marked passage from "${this.req.sourceFile.basename}". Explain it first directly (no quiz before the answer), in 3 to 10 plain lines, core sentence first.\n\n<marked-passage>\n${this.req.passage}\n</marked-passage>\n\n<surrounding-paragraph>\n${this.req.paragraph}\n</surrounding-paragraph>`;
    await this.sendToSession(prompt, "Explaining passage…");
  }

  async handleInput(raw: string): Promise<void> {
    if (!this.req || !this.ctx || !raw.trim()) return;
    const parsed = parseChatInput(raw);
    if (parsed.type === "exit") {
      this.leaf.detach();
      return;
    }
    if (parsed.type === "save") {
      if (this.busy) return;
      this.setBusy(true, "Saving atomic note…");
      try {
        const saved = await saveChatToAtomic(this.ctx, this.req, this.turns, parsed.focus);
        if (saved) {
          this.turns.push({ role: "agent", text: `Saved to [[${saved.basename}]]. Keep talking or run /exit when done.` });
          this.renderTurns();
        }
      } finally {
        this.setBusy(false);
      }
      return;
    }
    if (this.busy) return;
    this.turns.push({ role: "user", text: raw.trim() });
    this.renderTurns();
    const prompt = parsed.type === "teaching" ? teachingCommandPrompt(parsed.command, parsed.arg) : parsed.text;
    const status = parsed.type === "teaching" ? `Running /${parsed.command}…` : "Thinking…";
    await this.sendToSession(prompt, status);
  }

  private async sendToSession(prompt: string, status: string): Promise<void> {
    if (!this.session) return;
    this.setBusy(true, status);
    const turn: ChatTurn = { role: "agent", text: "" };
    this.turns.push(turn);
    this.renderTurns();
    const ac = new AbortController();
    this.abort = ac;
    try {
      await this.session.send(
        prompt,
        (delta) => {
          turn.text += delta;
          this.renderTurns();
        },
        ac.signal,
      );
      if (!turn.text.trim()) turn.text = "(No response)";
      this.renderTurns();
    } catch (e) {
      if (ac.signal.aborted) {
        turn.text = turn.text ? `${turn.text}\n\n_(Cancelled)_` : "_(Cancelled)_";
      } else {
        turn.text = `Error: ${(e as Error).message}`;
      }
      this.renderTurns();
    } finally {
      this.abort = null;
      this.setBusy(false);
    }
  }
}
