import {
  debounce, Editor, editorInfoField, FileSystemAdapter, MarkdownView, Menu, Notice, Plugin, PluginSettingTab, requestUrl, Setting, TFile, type App, type WorkspaceLeaf,
} from "obsidian";
import { MapMode } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { spawn } from "child_process";
import type { AgentOpts } from "./agent/run";
import { killAll, runJson } from "./agent/run";
import { buildAgentEnv, DEFAULT_AGENT_DIR, ensureAgentDir, syncHostAuth } from "./agent/runtime";
import { SKILLS } from "./agent/skills";
import { makeAnki, AnkiClosedError, ANKI_URL, type AnkiCall } from "./anki/connect";
import { guarded } from "./anki/guard";
import { resolveLinkTarget, validateSelection } from "./annotate";
import { Bm25Index } from "./connect/bm25";
import { KINDS } from "./core/kinds";
import { tagSlug } from "./core/slug";
import { headingAbove, markAt, parseMarks, passageAround } from "./core/marks";
import { ChatPool, type ChatRequest, type ManagedChat } from "./flows/chat";
import { DEFAULT_SETTINGS, EMPTY_DATA, type Ctx, type PluginData, type RecallRecord } from "./flows/ctx";
import { fillAtomicNote, handleLink, insertDiagramMark, isAtomicNote, noteChanged, openNote, promptKindForLink, takeNewMarks, trackMark } from "./flows/marks";
import { checkStats, finishSource, flushWaiting, statusFor } from "./flows/recall";
import { fillSourceProperties, generateReadingBrief, isSourceNote, sourceInfo, depthOf } from "./flows/source";
import { KIND_NAMES, type Depth, type Kind, type LinkMark, type StatsSnapshot } from "./types";
import { isEmptyAtomicBody, syncAtomicBanner } from "./ui/atomic-banner";
import { UnderstandChatView, VIEW_TYPE_CHAT } from "./ui/chat-view";
import { anamnesisEditorExtensions } from "./ui/editor-ext";
import { KindSuggest } from "./ui/kindsuggest";
import { AnamnesisView, VIEW_TYPE_ANAMNESIS } from "./ui/panel";
import { StatsView, VIEW_TYPE_STATS } from "./ui/statsview";
import { StatusLine } from "./ui/statusline";
import { PanelStore } from "./ui/store";

/** Wait this long after the last edit before acting on a finished mark. */
const SETTLE_MS = 1200;

export default class AnamnesisPlugin extends Plugin {
  data: PluginData = structuredClone(EMPTY_DATA);
  store = new PanelStore();
  index = new Bm25Index();
  ctx!: Ctx;
  private statusLine!: StatusLine;
  private chats!: ChatPool;
  private openChatTabs = new Set<string>();
  private markQueue: Promise<void> = Promise.resolve();
  private aborts = new Set<AbortController>();

  async onload() {
    const saved = (await this.loadData()) as Partial<PluginData> | null;
    this.data = { ...structuredClone(EMPTY_DATA), ...saved, settings: { ...DEFAULT_SETTINGS, ...saved?.settings, versions: { ...DEFAULT_SETTINGS.versions, ...saved?.settings?.versions } } };
    // Recall records were keyed by source slug before; key them by vault path.
    this.data.recall = Object.fromEntries(Object.values(this.data.recall).map((r: RecallRecord) => [r.sourcePath, r]));
    if (!this.data.settings.ompPath) this.data.settings.ompPath = defaultOmpPath();
    this.ctx = this.makeCtx();
    this.chats = new ChatPool(
      () => this.data.settings.maxParallelChats,
      (req, onClosed) => this.spawnChatWindow(req, onClosed),
      (queued, active) => {
        this.store.setHeader({ next: queued.length ? `${queued.length} chat(s) waiting (${active}/${this.data.settings.maxParallelChats} active)` : null });
      },
    );
    this.statusLine = new StatusLine(this);

    this.registerView(VIEW_TYPE_ANAMNESIS, (leaf) => new AnamnesisView(leaf, this.store, () => this.data.settings.versions, {
      setDepth: (d) => void this.setDepth(d),
      finish: () => void this.finishActive(),
      cancel: () => this.cancelAll(),
      brief: () => {
        const f = this.app.workspace.getActiveFile();
        if (isSourceNote(this.ctx, f)) void this.app.vault.read(f).then((c) => generateReadingBrief(this.ctx, f, c));
      },
    }));
    this.registerView(VIEW_TYPE_CHAT, (leaf) => new UnderstandChatView(leaf));
    this.registerView(VIEW_TYPE_STATS, (leaf) => new StatsView(leaf));
    this.registerEditorSuggest(new KindSuggest(this.app, Object.fromEntries(KIND_NAMES.map((k) => [k, KINDS[k].hint])) as Record<Kind, string>));
    this.registerEditorExtension(anamnesisEditorExtensions());
    this.addSettingTab(new AnamnesisSettingTab(this.app, this));
    this.addCommands();

    // Scan after edits and after cursor moves: a mark is ready once the cursor leaves it, even with no further typing.
    const onEdit = debounce((editor: Editor, file: TFile) => this.scanMarks(editor, file), SETTLE_MS, true);
    this.registerEditorExtension(
      EditorView.updateListener.of((u) => {
        if (!u.docChanged && !u.selectionSet) return;
        const info = u.state.field(editorInfoField, false);
        // Handled marks and waiting flows follow the edit by position.
        if (u.docChanged && info?.file) {
          noteChanged(info.file.path, u.startState.doc, u.state.doc, (p) => u.changes.mapPos(p, 1, MapMode.TrackAfter));
          if (isAtomicNote(this.ctx, info.file)) this.refreshAtomicBanner(info.file, u.state.doc.toString());
        }
        if (info?.editor && info.file && isSourceNote(this.ctx, info.file)) onEdit(info.editor, info.file);
      }),
    );
    this.registerEvent(this.app.workspace.on("file-open", (file) => void this.onOpen(file)));
    this.registerEvent(this.app.workspace.on("layout-change", () => this.syncOpenChatTabs()));
    this.registerEvent(this.app.workspace.on("editor-menu", (menu, editor, view) => this.editorMenu(menu, editor, view)));
    const index = (f: unknown) => f instanceof TFile && f.extension === "md" && void this.app.vault.cachedRead(f).then((c) => this.index.upsertNote(f.path, c));
    this.registerEvent(this.app.vault.on("modify", index));
    this.app.workspace.onLayoutReady(() => this.registerEvent(this.app.vault.on("create", index))); // vault load fires create for every file
    this.registerEvent(this.app.vault.on("delete", (f) => this.index.removeNote(f.path)));
    this.registerEvent(this.app.vault.on("rename", (f, old) => {
      this.index.removeNote(old);
      if (f instanceof TFile && f.extension === "md") void this.app.vault.cachedRead(f).then((c) => this.index.upsertNote(f.path, c));
    }));

    this.app.workspace.onLayoutReady(async () => {
      for (const f of this.app.vault.getMarkdownFiles()) this.index.upsertNote(f.path, await this.app.vault.cachedRead(f));
      await this.onOpen(this.app.workspace.getActiveFile());
    });
  }

  onunload() {
    this.chats?.closeAll();
    this.cancelAll();
    killAll();
    this.statusLine.destroy();
  }

  private makeCtx(): Ctx {
    const plugin = this;
    const post = async (body: string) => {
      try {
        const r = await requestUrl({ url: this.data.settings.ankiUrl, method: "POST", body, contentType: "application/json", throw: false });
        return r.text;
      } catch (e) {
        throw new AnkiClosedError();
      }
    };
    const anki: AnkiCall = guarded(makeAnki(post), () => this.data.settings.deckRoot);
    const adapter = this.app.vault.adapter;
    const cwd = adapter instanceof FileSystemAdapter ? adapter.getBasePath() : process.cwd();
    const rt = ensureAgentDir({ agentDir: DEFAULT_AGENT_DIR });
    return {
      app: this.app,
      get data() {
        return plugin.data;
      },
      save: () => this.saveData(this.data),
      store: this.store,
      anki,
      index: this.index,
      stats: null as StatsSnapshot | null,
      agent: (model, signal): AgentOpts => ({
        ompPath: this.data.settings.ompPath,
        model:
          model === "fast"
            ? this.data.settings.fastModel
            : model === "decision"
              ? this.data.settings.decisionModel
              : this.data.settings.strongModel,
        fallbackModel: model !== "fast" ? this.data.settings.fastModel : undefined,
        system: SKILLS["librarian"],
        cwd,
        env: buildAgentEnv({ agentDir: rt.agentDir, apiKey: this.data.settings.apiKey }),
        signal,
        timeoutMs: model === "strong" ? 120_000 : 60_000,
      }),
      vaultName: this.app.vault.getName(),
      busy: (text) => {
        const ac = new AbortController();
        this.aborts.add(ac);
        this.store.setHeader({ busy: text });
        return {
          signal: ac.signal,
          done: () => {
            this.aborts.delete(ac);
            if (this.store.header.busy === text) this.store.setHeader({ busy: null });
          },
        };
      },
      refreshStatus: (file) => this.refreshStatus(file ?? this.app.workspace.getActiveFile()),
    };
  }

  private cancelAll() {
    for (const ac of this.aborts) ac.abort();
    this.aborts.clear();
    this.store.setHeader({ busy: null });
  }

  private addCommands() {
    this.addCommand({
      id: "fill-properties",
      name: "Fill properties",
      icon: "list-checks",
      checkCallback: (checking) => {
        const f = this.app.workspace.getActiveFile();
        if (!f || f.extension !== "md") return false;
        if (!checking) void this.app.vault.read(f).then((c) => fillSourceProperties(this.ctx, f, c, { explicit: true }));
        return true;
      },
    });
    this.addCommand({
      id: "reading-context-brief",
      name: "Reading context brief",
      icon: "book-open",
      checkCallback: (checking) => {
        const f = this.app.workspace.getActiveFile();
        if (!isSourceNote(this.ctx, f)) return false;
        if (!checking) {
          void this.openPanel().then(() => this.app.vault.read(f).then((c) => generateReadingBrief(this.ctx, f, c)));
        }
        return true;
      },
    });
    this.addCommand({ id: "open-panel", name: "Open panel", icon: "book-open-check", callback: () => void this.openPanel() });
    this.addCommand({
      id: "link-as-atomic-note",
      name: "Link selection as atomic note",
      icon: "link",
      editorCheckCallback: (checking, editor, view) => {
        const t = this.linkTarget(editor);
        if (!t || !(view instanceof MarkdownView) || !view.file) return false;
        if (!checking) this.makeLink(editor, view.file);
        return true;
      },
    });
    this.addCommand({
      id: "mark-diagram",
      name: "Mark image as diagram",
      icon: "image",
      editorCheckCallback: (checking, editor) => {
        const line = editor.getLine(editor.getCursor().line);
        if (!/!\[\[.+?\.(?:png|jpe?g|webp|gif|svg)/i.test(line) && !/!\[.*?\]\(.+?\.(?:png|jpe?g|webp|gif|svg)\)/i.test(line)) return false;
        if (!checking) insertDiagramMark(editor);
        return true;
      },
    });
    this.addCommand({
      id: "mark-question",
      name: "Mark passage as question",
      icon: "help-circle",
      editorCheckCallback: (checking, editor) => {
        const sel = editor.getSelection().trim();
        if (!sel) return false;
        if (!checking) {
          const from = editor.getCursor("from");
          const to = editor.getCursor("to");
          editor.transaction({ changes: [{ from, to, text: `==${sel}==^{question}` }] });
        }
        return true;
      },
    });
    this.addCommand({
      id: "fill-atomic-note",
      name: "Fill atomic note with agent",
      icon: "sparkles",
      checkCallback: (checking) => {
        const f = this.app.workspace.getActiveFile();
        if (!f || !isAtomicNote(this.ctx, f)) return false;
        if (!checking) void fillAtomicNote(this.ctx, f);
        return true;
      },
    });
    this.addCommand({
      id: "finish-reading",
      name: "Finish reading this source",
      icon: "flag",
      checkCallback: (checking) => {
        const f = this.app.workspace.getActiveFile();
        if (!isSourceNote(this.ctx, f)) return false;
        if (!checking) void this.finishActive();
        return true;
      },
    });
    this.addCommand({ id: "refresh-stats", name: "Refresh Anki stats", icon: "refresh-cw", callback: () => void this.refreshStats(true) });
    this.addCommand({ id: "open-stats", name: "Open Anki stats", icon: "bar-chart-2", callback: () => void this.openStats() });
    this.addCommand({
      id: "cancel",
      name: "Cancel agent work",
      icon: "square",
      checkCallback: (checking) => {
        if (!this.aborts.size) return false;
        if (!checking) this.cancelAll();
        return true;
      },
    });
  }

  private editorMenu(menu: Menu, editor: Editor, view: unknown) {
    const file = view instanceof MarkdownView ? view.file : null;
    const sel = editor.getSelection().trim();
    const hasLink = !!this.linkTarget(editor, true) && !!file;
    if (!hasLink && !sel) return;
    menu.addSeparator();
    if (hasLink && file) menu.addItem((i) => i.setSection("anamnesis").setTitle("Link selection as atomic note").setIcon("link").onClick(() => this.makeLink(editor, file, true)));
    if (sel) {
      menu.addItem((i) => i.setSection("anamnesis").setTitle("Pause to understand (question)").setIcon("help-circle").onClick(() => {
        const from = editor.getCursor("from");
        const to = editor.getCursor("to");
        editor.transaction({ changes: [{ from, to, text: `==${sel}==^{question}` }] });
      }));
    }
  }

  private linkTarget(editor: Editor, fromMenu = false) {
    const a = editor.getCursor("from");
    const b = editor.getCursor("to");
    if (a.line !== b.line || a.ch === b.ch) return a.line === b.line && fromMenu ? (() => { const t = resolveLinkTarget(editor.getLine(a.line), a.ch, b.ch, true); return t && { ...t, line: a.line }; })() : null;
    const t = resolveLinkTarget(editor.getLine(a.line), a.ch, b.ch, fromMenu);
    return t && { ...t, line: a.line };
  }

  private makeLink(editor: Editor, file: TFile, fromMenu = false) {
    const t = this.linkTarget(editor, fromMenu);
    if (!t) return;
    const v = validateSelection(t.raw);
    if (!v.ok) {
      new Notice(v.reason);
      return;
    }
    const inserted = `[[${v.text}]]^{null}`;
    editor.transaction({ changes: [{ from: { line: t.line, ch: t.from }, to: { line: t.line, ch: t.to }, text: inserted }] });
    const mark: LinkMark = {
      type: "link",
      line: t.line,
      from: t.from,
      to: t.from + inserted.length,
      linkTo: t.from + v.text.length + 4,
      target: v.text,
      alias: null,
      label: null,
      deferred: true,
      syntax: "caret",
    };
    void promptKindForLink(this.ctx, file, editor, mark);
  }

  private async openPanel() {
    const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE_ANAMNESIS);
    const leaf: WorkspaceLeaf = leaves[0] ?? this.app.workspace.getRightLeaf(false)!;
    if (!leaves.length) await leaf.setViewState({ type: VIEW_TYPE_ANAMNESIS, active: false });
    this.app.workspace.revealLeaf(leaf);
  }

  private async openStats() {
    const snap = await checkStats(this.ctx, true);
    if (!snap) {
      new Notice("Anki is closed. Open Anki, then run Open Anki stats again.", 8000);
      return;
    }
    const leaf = this.app.workspace.getLeaf("tab");
    await leaf.setViewState({ type: VIEW_TYPE_STATS, active: true });
    const titles = Object.fromEntries(Object.values(this.data.recall).map((r) => [tagSlug(r.sourcePath.split("/").pop()!.replace(/\.md$/, "")), r.sourceTitle]));
    (leaf.view as StatsView).setData(snap, titles);
  }

  /** Find marks that are complete, new, and not under the cursor; act on them in order. */
  private scanMarks(editor: Editor, file: TFile) {
    if (this.app.workspace.getActiveFile()?.path !== file.path) return;
    const cur = editor.getCursor();
    const content = editor.getValue();
    // A link whose label is half typed is not parsed as a mark yet.
    const marks = parseMarks(content);
    // A finished question or labelled link with the cursor right after its closing %% is done: the reader may scroll on without clicking.
    const at = markAt(marks, cur.line, cur.ch);
    const closed = at && cur.ch === at.to && (at.type === "question" || (at.type === "link" && at.label !== null));
    const fresh = takeNewMarks(file.path, content, marks, closed ? null : at);
    if (fresh.some((m) => m.type === "link") && (this.data.pending.length || this.data.pendingRecall.length)) {
      // A new mark is a moment Anki may be open again: push what waited first.
      this.markQueue = this.markQueue.then(() => flushWaiting(this.ctx)).catch((e) => console.error("anamnesis", e));
    }
    const lines = content.split("\n");
    for (const m of fresh) {
      if (m.type === "question") {
        this.openUnderstandChat(file, m.text, passageAround(lines, m.line), headingAbove(lines, m.line));
      } else if (m.type === "link" && m.label !== null && !m.deferred) {
        const anchor = trackMark(file.path, content, m);
        this.markQueue = this.markQueue.then(() => handleLink(this.ctx, file, editor, m, anchor)).catch((e) => console.error("anamnesis", e));
      }
    }
  }

  private openUnderstandChat(sourceFile: TFile, passage: string, paragraph: string, heading: string | null, targetAtomicFile?: TFile) {
    const id = `chat:${sourceFile.path}:${Date.now()}:${Math.random().toString(36).slice(2, 6)}`;
    this.openChatTabs.add((targetAtomicFile ?? sourceFile).path);
    const state = this.chats.request({ id, sourceFile, passage, paragraph, heading, targetAtomicFile });
    if (state === "queued") {
      new Notice(`Chat queued (${this.chats.activeCount}/${this.data.settings.maxParallelChats} active). It will open when a chat ends.`, 5000);
    }
  }

  private spawnChatWindow(req: ChatRequest, onClosed: () => void): ManagedChat {
    let leaf: WorkspaceLeaf;
    try {
      leaf = this.app.workspace.getLeaf("window");
    } catch {
      leaf = this.app.workspace.getLeaf("split");
    }
    void leaf.setViewState({ type: VIEW_TYPE_CHAT, active: true }).then(() => {
      const view = leaf.view;
      if (view instanceof UnderstandChatView) {
        view.startSession(this.ctx, req, onClosed);
      } else {
        onClosed();
      }
    });
    return {
      id: req.id,
      req,
      close: () => leaf.detach(),
    };
  }

  /** Spec 1d: closing the source note's tab ends its active Chat sessions. */
  private syncOpenChatTabs() {
    if (!this.openChatTabs.size) return;
    const openPaths = new Set(
      this.app.workspace
        .getLeavesOfType("markdown")
        .map((l) => (l.view as { file?: TFile }).file?.path)
        .filter((p): p is string => !!p),
    );
    for (const path of [...this.openChatTabs]) {
      if (!openPaths.has(path)) {
        this.openChatTabs.delete(path);
        this.chats.closeForTab(path);
      }
    }
  }

  private refreshAtomicBanner(file: TFile | null, content?: string) {
    const view = this.app.workspace.getActiveViewOfType(MarkdownView);
    if (!view || !file || view.file?.path !== file.path) return;
    const isAtomic = isAtomicNote(this.ctx, file);
    const text = content ?? view.editor?.getValue() ?? "";
    syncAtomicBanner(view, file, isAtomic && isEmptyAtomicBody(text), {
      onFill: () => void fillAtomicNote(this.ctx, file).then(() => this.refreshAtomicBanner(file)),
      onDiscuss: () => void this.openDiscussForAtomic(file),
    });
  }

  private async openDiscussForAtomic(file: TFile) {
    const fm = this.app.metadataCache.getFileCache(file)?.frontmatter ?? {};
    const rawSrc = Array.isArray(fm.source) ? String(fm.source[0] ?? "") : String(fm.source ?? "");
    const m = rawSrc.match(/\[\[([^\]|#]+)(?:#([^\]|]+))?\]\]/);
    const srcFile = (m ? this.app.metadataCache.getFirstLinkpathDest(m[1], file.path) : null) ?? file;
    let paragraph = file.basename;
    if (srcFile !== file) {
      const txt = await this.app.vault.read(srcFile);
      const line = txt.split("\n").find((l) => l.includes(`[[${file.basename}|`) || l.includes(`[[${file.basename}]]`));
      if (line) paragraph = line;
    }
    this.openUnderstandChat(srcFile, file.basename, paragraph, m?.[2] ?? null, file);
  }

  private async onOpen(file: TFile | null) {
    if (file && isAtomicNote(this.ctx, file)) {
      const content = await this.app.vault.read(file);
      this.refreshAtomicBanner(file, content);
      this.refreshStatus(file);
      return;
    }
    this.refreshAtomicBanner(file, "x");
    if (!isSourceNote(this.ctx, file)) {
      this.refreshStatus(file);
      return;
    }
    // The editor's text, when open: the file on disk may lag the last keystrokes.
    const active = this.app.workspace.activeEditor;
    const content = active?.file?.path === file.path && active.editor ? active.editor.getValue() : await this.app.vault.read(file);
    openNote(file.path, content);
    const s = sourceInfo(this.ctx, file);
    this.store.setHeader({ sourcePath: file.path, sourceTitle: s.title, depth: depthOf(this.ctx, s), finished: !!this.data.recall[file.path] });
    void fillSourceProperties(this.ctx, file, content);
    await this.refreshStats(false);
  }

  private async refreshStats(force: boolean) {
    await checkStats(this.ctx, force);
    this.refreshStatus(this.app.workspace.getActiveFile());
  }

  private refreshStatus(file: TFile | null) {
    const text = statusFor(this.ctx, file);
    this.store.setHeader({ statusLine: text });
    this.statusLine.render(text, this.data.settings.versions.statusLine, this.app.workspace.getActiveViewOfType(MarkdownView));
  }

  private async setDepth(d: Depth) {
    const path = this.store.header.sourcePath;
    if (!path) return;
    this.data.depth[path] = d;
    this.store.setHeader({ depth: d });
    await this.saveData(this.data);
  }

  private async finishActive() {
    const f = this.app.workspace.getActiveFile();
    if (isSourceNote(this.ctx, f)) await finishSource(this.ctx, f);
  }

  async saveSettings() {
    await this.saveData(this.data);
    this.refreshStatus(this.app.workspace.getActiveFile());
  }
}

function defaultOmpPath(): string {
  const home = process.env.HOME ?? "";
  return `${home}/Library/Application Support/Tern/omp/bin/omp`;
}

class AnamnesisSettingTab extends PluginSettingTab {
  constructor(app: App, private plugin: AnamnesisPlugin) {
    super(app, plugin);
  }
  display() {
    const el = this.containerEl;
    el.empty();
    const s = this.plugin.data.settings;
    const save = () => void this.plugin.saveSettings();
    const rt = ensureAgentDir({ agentDir: DEFAULT_AGENT_DIR });

    new Setting(el)
      .setName("omp path")
      .setDesc(`Absolute path to the omp binary. Runs isolated in ${rt.agentDir} with Mnemopi memory.`)
      .addText((t) => t.setValue(s.ompPath).onChange((v) => ((s.ompPath = v.trim()), save())))
      .addButton((b) => b.setButtonText("Test").onClick(async () => {
        try {
          await runJson(
            {
              ompPath: s.ompPath,
              model: s.fastModel,
              system: SKILLS["librarian"],
              cwd: "/tmp",
              env: buildAgentEnv({ agentDir: rt.agentDir, apiKey: s.apiKey }),
            },
            "Reply ok=true.",
            { type: "object", properties: { ok: { type: "boolean" } }, required: ["ok"] },
            (x) => x,
          );
          new Notice("omp works (isolated runtime + auth verified).");
        } catch (e) {
          new Notice(`omp test failed: ${(e as Error).message}`, 8000);
        }
      }));

    new Setting(el)
      .setName("omp authentication")
      .setDesc(rt.hasAuthDb ? "Isolated auth db is ready. You can re-login or sync from ~/.omp/agent." : "No isolated login yet. Click Log in, Sync host login, or set an API key below.")
      .addButton((b) => b.setButtonText("Log in").onClick(() => {
        const cmd = `PI_CODING_AGENT_DIR=${JSON.stringify(rt.agentDir)} ${JSON.stringify(s.ompPath)} login`;
        spawn("osascript", ["-e", `tell application "Terminal" to do script ${JSON.stringify(cmd)}`], { detached: true, stdio: "ignore" }).unref();
        new Notice("Opened Terminal for isolated omp login.");
      }))
      .addButton((b) => b.setButtonText("Sync host login").onClick(() => {
        const ok = syncHostAuth(rt.agentDir);
        new Notice(ok ? "Copied host omp credentials into Anamnesis's isolated folder." : "No host ~/.omp/agent/agent.db found.", 5000);
        this.display();
      }));

    new Setting(el)
      .setName("Anthropic API key (optional override)")
      .setDesc("Leave blank to use omp login. When set, passed as ANTHROPIC_API_KEY to Anamnesis's omp.")
      .addText((t) => {
        t.inputEl.type = "password";
        t.setPlaceholder("sk-ant-...")
          .setValue(s.apiKey)
          .onChange((v) => ((s.apiKey = v.trim()), save()));
      });

    new Setting(el)
      .setName("Fast model")
      .setDesc("Kind guesses, titles, property fills.")
      .addText((t) => t.setValue(s.fastModel).onChange((v) => ((s.fastModel = v.trim()), save())));

    new Setting(el)
      .setName("Strong model")
      .setDesc("Understand chats, reading briefs, cards, card judge, idea lists.")
      .addText((t) => t.setValue(s.strongModel).onChange((v) => ((s.strongModel = v.trim()), save())));

    new Setting(el)
      .setName("Decision model")
      .setDesc("Picks role and family classes on the first 500 characters. Use any model slug or omp-judge.")
      .addText((t) => t.setValue(s.decisionModel).onChange((v) => ((s.decisionModel = v.trim()), save())));

    new Setting(el)
      .setName("Deck root")
      .setDesc("Top-level Anki deck for Memorize and Revisit subdecks.")
      .addText((t) => t.setValue(s.deckRoot).onChange((v) => ((s.deckRoot = v.trim() || "Anamnesis"), save())));

    new Setting(el)
      .setName("Max parallel chats")
      .setDesc("App-wide limit on concurrent Understand popup chats before new requests queue.")
      .addText((t) => t.setValue(String(s.maxParallelChats)).onChange((v) => {
        const n = Math.max(1, Math.min(8, Number.parseInt(v, 10) || 3));
        s.maxParallelChats = n;
        save();
      }));

    new Setting(el)
      .setName("Atomic note folder")
      .setDesc("Where new Atomic notes are saved.")
      .addText((t) => t.setValue(s.atomicFolder).onChange((v) => ((s.atomicFolder = v.trim().replace(/\/$/, "")), save())));

    new Setting(el)
      .setName("Anki")
      .setDesc("Memorize and Revisit cards sync through AnkiConnect at this address.")
      .addText((t) => t.setValue(s.ankiUrl).onChange((v) => ((s.ankiUrl = v.trim() || ANKI_URL), save())))
      .addButton((b) => b.setButtonText("Test").onClick(async () => {
        try {
          const v = await this.plugin.ctx.anki<number>("version");
          new Notice(`AnkiConnect works (version ${v}).`);
        } catch (e) {
          new Notice(e instanceof AnkiClosedError ? "Anki is closed. Open Anki with AnkiConnect installed." : `Anki test failed: ${(e as Error).message}`, 8000);
        }
      }));

    new Setting(el)
      .setName("Fileclass")
      .setDesc("Checks that Fileclass is active and role/family classes are loaded.")
      .addButton((b) => b.setButtonText("Test").onClick(async () => {
        const fc = (this.app as unknown as { plugins?: { plugins?: Record<string, { api?: { listFileClasses?: () => Promise<unknown[]> | unknown[] } }> } }).plugins?.plugins?.fileclass?.api;
        if (!fc?.listFileClasses) {
          new Notice("Fileclass plugin API is unavailable. Enable Fileclass in Community plugins.", 8000);
          return;
        }
        const list = await fc.listFileClasses();
        new Notice(`Fileclass works (${list.length} classes loaded).`);
      }));
  }
}
