import { ChildProcess, spawn } from "child_process";
import { App, Editor, MarkdownView, Notice, Plugin, PluginSettingTab, Setting, TFile } from "obsidian";
import {
  buildPrompt, findLinkAt, firstHeading, locateLink, paragraphAround, resolveLinkTarget, validateName, validateSelection,
} from "./annotate";

interface Settings {
  ompPath: string;
  model: string;
}
const DEFAULTS: Settings = {
  ompPath: "/Users/benjaminjamal/Library/Application Support/Tern/omp/bin/omp",
  model: "anthropic/claude-haiku-5-5",
};
const TIMEOUT_MS = 60_000;

function runAgent(ompPath: string, model: string, prompt: string, cwd: string, onChild: (c: ChildProcess) => void): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(ompPath, ["-p", "--no-session", "--no-tools", "--model", model, "--thinking", "off", prompt], {
      cwd,
      stdio: ["ignore", "pipe", "pipe"],
    });
    onChild(child);
    let out = "";
    let err = "";
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill();
    }, TIMEOUT_MS);
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (err += d));
    child.on("error", (e) => {
      clearTimeout(timer);
      reject(e);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      if (timedOut) reject(new Error("timed out after 60 s"));
      else if (code !== 0) reject(new Error(err.trim().slice(0, 200) || `exit code ${code}`));
      else resolve(out);
    });
  });
}

export default class AnnotatePlugin extends Plugin {
  settings: Settings = DEFAULTS;
  private busy = false;
  private child: ChildProcess | null = null;
  private unloaded = false;

  onunload() {
    this.unloaded = true;
    this.child?.kill();
  }

  async onload() {
    this.settings = { ...DEFAULTS, ...(await this.loadData()) };
    this.addSettingTab(new AnnotateSettingTab(this.app, this));

    this.addCommand({
      id: "link-as-atomic-note",
      name: "Link as atomic note",
      editorCheckCallback: (checking, editor) => {
        if (!this.linkTarget(editor)) return false;
        if (!checking) this.makeLink(editor);
        return true;
      },
    });
    this.addCommand({
      id: "rename-link",
      name: "Rename link with agent",
      editorCheckCallback: (checking, editor, ctx) => {
        if (!this.plainLinkAt(editor) || !(ctx instanceof MarkdownView) || !ctx.file) return false;
        if (!checking) void this.renameLink(editor, ctx.file);
        return true;
      },
    });

    this.registerEvent(
      this.app.workspace.on("editor-menu", (menu, editor, view) => {
        if (this.linkTarget(editor, true)) {
          menu.addItem((i) => i.setTitle("Link as atomic note").setIcon("link").onClick(() => this.makeLink(editor, true)));
        }
        const file = view instanceof MarkdownView ? view.file : null;
        if (file && this.plainLinkAt(editor)) {
          menu.addItem((i) => i.setTitle("Rename link with agent").setIcon("wand").onClick(() => void this.renameLink(editor, file)));
        }
      }),
    );
  }

  /** What the link command would replace, or null when it does not apply. */
  private linkTarget(editor: Editor, fromMenu = false): { from: number; to: number; line: number; raw: string } | null {
    const a = editor.getCursor("from");
    const b = editor.getCursor("to");
    if (a.line !== b.line) return { from: a.ch, to: b.ch, line: a.line, raw: editor.getSelection() };
    const t = resolveLinkTarget(editor.getLine(a.line), a.ch, b.ch, fromMenu);
    return t && { ...t, line: a.line };
  }

  private makeLink(editor: Editor, fromMenu = false) {
    const t = this.linkTarget(editor, fromMenu);
    if (!t) return;
    const v = validateSelection(t.raw);
    if (!v.ok) {
      new Notice(v.reason);
      return;
    }
    editor.replaceRange(`[[${v.text}]]`, { line: t.line, ch: t.from }, { line: t.line, ch: t.to });
  }

  private plainLinkAt(editor: Editor) {
    const c = editor.getCursor();
    const l = findLinkAt(editor.getLine(c.line), c.ch);
    return l && l.alias === null ? l : null;
  }

  private async renameLink(editor: Editor, file: TFile) {
    if (this.busy) {
      new Notice("Agent already running.");
      return;
    }
    const cursor = editor.getCursor();
    const link = this.plainLinkAt(editor);
    if (!link) return;
    const original = link.target;
    const lines = editor.getValue().split("\n");
    const prompt = buildPrompt({
      text: original,
      context: paragraphAround(lines, cursor.line),
      title: firstHeading(editor.getValue(), file.basename),
    });
    const base = (this.app.vault.adapter as { getBasePath?: () => string }).getBasePath?.();
    this.busy = true;
    const running = new Notice(`Asking agent to name "${original}"...`, 0);
    let name: string | null;
    try {
      const out = await runAgent(this.settings.ompPath, this.settings.model, prompt, base ?? process.cwd(), (c) => (this.child = c));
      name = validateName(out);
      if (!name) {
        new Notice(`Agent gave an invalid name: ${out.trim().slice(0, 80)}`);
        return;
      }
    } catch (e) {
      if (!this.unloaded) new Notice(`Agent failed: ${(e as Error).message}`);
      return;
    } finally {
      running.hide();
      this.busy = false;
      this.child = null;
    }
    if (this.unloaded) return;

    // The note may have changed during the call. Find the link first; if it is gone, rename nothing.
    const find = (targets: string[]) => locateLink(editor.getValue().split("\n"), targets, cursor.line, link.from);
    if (!find([original])) {
      new Notice(`The link [[${original}]] is gone from this note; nothing renamed. Suggested name: ${name}`);
      return;
    }

    // Rename an existing note so other links update.
    const existing = this.app.metadataCache.getFirstLinkpathDest(original, file.path);
    if (existing && existing.basename !== name) {
      const dir = existing.parent && existing.parent.path !== "/" ? existing.parent.path + "/" : "";
      await this.app.fileManager.renameFile(existing, `${dir}${name}.${existing.extension}`);
    }

    // Obsidian may have rewritten the link during the file rename; look again right before editing.
    const now = find([original, name]);
    if (!now) {
      new Notice(`Renamed the note to ${name}, but the link in this note moved; alias not set.`);
      return;
    }
    if (now.alias === null) {
      editor.replaceRange(`[[${name}|${original}]]`, { line: now.line, ch: now.from }, { line: now.line, ch: now.to });
    }
    new Notice(`Renamed to ${name}`);
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }
}

class AnnotateSettingTab extends PluginSettingTab {
  constructor(app: App, private plugin: AnnotatePlugin) {
    super(app, plugin);
  }
  display() {
    const el = this.containerEl;
    el.empty();
    new Setting(el).setName("omp path").setDesc("Absolute path to the omp binary.").addText((t) =>
      t.setValue(this.plugin.settings.ompPath).onChange(async (v) => {
        this.plugin.settings.ompPath = v.trim();
        await this.plugin.saveSettings();
      }),
    );
    new Setting(el).setName("Model").setDesc("Model passed to omp --model.").addText((t) =>
      t.setValue(this.plugin.settings.model).onChange(async (v) => {
        this.plugin.settings.model = v.trim();
        await this.plugin.saveSettings();
      }),
    );
  }
}
