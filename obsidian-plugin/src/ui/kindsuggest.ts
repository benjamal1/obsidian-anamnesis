import {
  EditorSuggest,
  type App,
  type Editor,
  type EditorPosition,
  type EditorSuggestContext,
  type EditorSuggestTriggerInfo,
} from "obsidian";
import { KIND_NAMES, type Kind } from "../types";

const TRIGGER = /\]\]%%([a-z]*)$/;
const REST_OF_LABEL = /^[a-z]*(%%)?/;

/** Suggests a kind while typing the label after a link: `[[term]]%%de` -> `[[term]]%%definition%%`. */
export class KindSuggest extends EditorSuggest<Kind> {
  constructor(app: App, private hints: Record<Kind, string>) {
    super(app);
    this.setInstructions([
      { command: "↵", purpose: "use kind" },
      { command: "esc", purpose: "keep typing" },
    ]);
  }

  onTrigger(cursor: EditorPosition, editor: Editor): EditorSuggestTriggerInfo | null {
    const m = editor.getLine(cursor.line).slice(0, cursor.ch).match(TRIGGER);
    if (!m) return null;
    return { start: { line: cursor.line, ch: cursor.ch - m[1].length }, end: cursor, query: m[1] };
  }

  getSuggestions(context: EditorSuggestContext): Kind[] {
    return KIND_NAMES.filter((k) => k.startsWith(context.query));
  }

  renderSuggestion(kind: Kind, el: HTMLElement): void {
    el.addClass("anamnesis-suggest");
    el.createSpan({ text: kind });
    el.createSpan({ cls: "anamnesis-muted anamnesis-small", text: this.hints[kind] });
  }

  /** Replaces the partial label, and any label text already right of the cursor, with `<kind>%%`. */
  selectSuggestion(kind: Kind): void {
    const ctx = this.context;
    if (!ctx) return;
    const rest = ctx.editor.getLine(ctx.end.line).slice(ctx.end.ch).match(REST_OF_LABEL)?.[0] ?? "";
    const end = { line: ctx.end.line, ch: ctx.end.ch + rest.length };
    ctx.editor.replaceRange(`${kind}%%`, ctx.start, end);
    ctx.editor.setCursor({ line: ctx.start.line, ch: ctx.start.ch + kind.length + 2 });
  }
}
