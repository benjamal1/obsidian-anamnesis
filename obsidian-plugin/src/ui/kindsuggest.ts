import {
  EditorSuggest,
  type App,
  type Editor,
  type EditorPosition,
  type EditorSuggestContext,
  type EditorSuggestTriggerInfo,
} from "obsidian";
import { KIND_NAMES, type Kind } from "../types";

export type KindChoice = Kind | "later";

const CARET_TRIGGER = /\]\]\^\{?([a-z]*)$/i;
const COMMENT_TRIGGER = /\]\]%%([a-z]*)$/i;
const REST_CARET = /^[a-z]*\}?/i;
const REST_COMMENT = /^[a-z]*(%%)?/i;

/**
 * Kind picker when typing `[[term]]^` or `[[term]]^{def` (spec 1c), plus legacy `[[term]]%%`.
 * Choosing "Later" writes `^{null}` so the link waits without creating a note.
 */
export class KindSuggest extends EditorSuggest<KindChoice> {
  private mode: "caret" | "comment" = "caret";

  constructor(app: App, private hints: Record<Kind, string>) {
    super(app);
    this.setInstructions([
      { command: "↵", purpose: "pick kind" },
      { command: "esc", purpose: "dismiss" },
    ]);
  }

  onTrigger(cursor: EditorPosition, editor: Editor): EditorSuggestTriggerInfo | null {
    const before = editor.getLine(cursor.line).slice(0, cursor.ch);
    const caret = before.match(CARET_TRIGGER);
    if (caret) {
      this.mode = "caret";
      const brace = before.endsWith(`^{${caret[1]}`) ? 2 : 1;
      return {
        start: { line: cursor.line, ch: cursor.ch - caret[1].length - brace },
        end: cursor,
        query: caret[1].toLowerCase(),
      };
    }
    const comment = before.match(COMMENT_TRIGGER);
    if (comment) {
      this.mode = "comment";
      return {
        start: { line: cursor.line, ch: cursor.ch - comment[1].length },
        end: cursor,
        query: comment[1].toLowerCase(),
      };
    }
    return null;
  }

  getSuggestions(context: EditorSuggestContext): KindChoice[] {
    const q = context.query.toLowerCase();
    const matches: KindChoice[] = KIND_NAMES.filter((k) => k.startsWith(q));
    if (!q || "later".startsWith(q) || "null".startsWith(q)) matches.push("later");
    return matches;
  }

  renderSuggestion(choice: KindChoice, el: HTMLElement): void {
    el.addClass("anamnesis-suggest");
    if (choice === "later") {
      el.createSpan({ text: "Later" });
      el.createSpan({ cls: "anamnesis-muted anamnesis-small", text: "wait (no note written)" });
      return;
    }
    el.createSpan({ text: choice });
    el.createSpan({ cls: "anamnesis-muted anamnesis-small", text: this.hints[choice] });
  }

  selectSuggestion(choice: KindChoice): void {
    const ctx = this.context;
    if (!ctx) return;
    if (this.mode === "comment") {
      const kind = choice === "later" ? "null" : choice;
      const rest = ctx.editor.getLine(ctx.end.line).slice(ctx.end.ch).match(REST_COMMENT)?.[0] ?? "";
      const end = { line: ctx.end.line, ch: ctx.end.ch + rest.length };
      const text = choice === "later" ? "" : `${kind}%%`;
      ctx.editor.replaceRange(text, ctx.start, end);
      ctx.editor.setCursor({ line: ctx.start.line, ch: ctx.start.ch + text.length });
      return;
    }
    const rest = ctx.editor.getLine(ctx.end.line).slice(ctx.end.ch).match(REST_CARET)?.[0] ?? "";
    const end = { line: ctx.end.line, ch: ctx.end.ch + rest.length };
    const inserted = choice === "later" ? "^{null}" : `^{${choice}}`;
    ctx.editor.replaceRange(inserted, ctx.start, end);
    ctx.editor.setCursor({ line: ctx.start.line, ch: ctx.start.ch + inserted.length });
  }
}
