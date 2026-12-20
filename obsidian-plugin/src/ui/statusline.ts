import type { MarkdownView, Plugin } from "obsidian";
import type { Versions } from "../types";

/** One quiet line of source status, in the status bar or above the note. Never both. */
export class StatusLine {
  private barEl: HTMLElement | null = null;
  private lineEl: HTMLElement | null = null;

  constructor(private plugin: Plugin) {}

  render(text: string, mode: Versions["statusLine"], view: MarkdownView | null): void {
    if (mode === "statusbar") {
      this.lineEl?.remove();
      this.barEl ??= this.plugin.addStatusBarItem();
      this.barEl.addClass("anamnesis-statusbar");
      this.barEl.setText(text);
      this.barEl.toggle(text !== "");
      return;
    }
    this.barEl?.toggle(false);
    if (!view || text === "") {
      this.lineEl?.remove();
      return;
    }
    this.lineEl ??= createDiv({ cls: "anamnesis-statusline" });
    this.lineEl.setText(text);
    if (this.lineEl.parentElement !== view.contentEl) view.contentEl.prepend(this.lineEl);
  }

  destroy(): void {
    this.barEl?.remove();
    this.lineEl?.remove();
    this.barEl = null;
    this.lineEl = null;
  }
}
