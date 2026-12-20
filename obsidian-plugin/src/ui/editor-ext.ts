import { RangeSetBuilder, StateEffect, StateField, type Extension } from "@codemirror/state";
import { Decoration, EditorView, ViewPlugin, WidgetType, type DecorationSet, type ViewUpdate } from "@codemirror/view";

// ── 1. Superscript widget for `[[term]]^{kind}` (and hidden `^{null}`) ───────

class KindSuperscriptWidget extends WidgetType {
  constructor(readonly kind: string) {
    super();
  }
  eq(other: KindSuperscriptWidget): boolean {
    return this.kind === other.kind;
  }
  toDOM(): HTMLElement {
    const sup = document.createElement("sup");
    sup.className = this.kind === "question" ? "anamnesis-kind-sup anamnesis-kind-question" : "anamnesis-kind-sup";
    sup.textContent = this.kind;
    sup.setAttribute("aria-label", `kind ${this.kind}`);
    return sup;
  }
  ignoreEvent(): boolean {
    return false;
  }
}

class HiddenMarkerWidget extends WidgetType {
  eq(): boolean {
    return true;
  }
  toDOM(): HTMLElement {
    const span = document.createElement("span");
    span.className = "anamnesis-hidden-null";
    return span;
  }
}

const MARKER_RE = /(?:\]\]|==)?\^\{([a-zA-Z0-9_-]+)\}/g;

function buildSuperscriptDecorations(view: EditorView): DecorationSet {
  const builder = new RangeSetBuilder<Decoration>();
  const sel = view.state.selection.main;
  for (const { from, to } of view.visibleRanges) {
    let pos = from;
    while (pos <= to) {
      const line = view.state.doc.lineAt(pos);
      const text = line.text;
      // Skip math spans `$...$` on this line so LaTeX superscripts are never touched.
      const mathSpans: [number, number][] = [];
      if (text.includes("$")) {
        for (const mm of text.matchAll(/\$\$[^$\n]+?\$\$|\$(?!\s)[^$\n]+?(?<!\s)\$/g)) {
          mathSpans.push([mm.index, mm.index + mm[0].length]);
        }
      }
      MARKER_RE.lastIndex = 0;
      let m: RegExpExecArray | null;
      while ((m = MARKER_RE.exec(text)) !== null) {
        const prefixLen = m[0].startsWith("]]") || m[0].startsWith("==") ? 2 : 0;
        const startRel = m.index + prefixLen;
        const endRel = m.index + m[0].length;
        if (mathSpans.some(([a, b]) => startRel >= a && startRel < b)) continue;
        // Only style after `]]`, after `==`, or when explicitly `^{question}`.
        const kind = m[1].trim();
        if (prefixLen === 0 && kind.toLowerCase() !== "question") continue;
        const absFrom = line.from + startRel;
        const absTo = line.from + endRel;
        // Reveal raw text when the cursor touches the marker so editing stays effortless.
        if (sel.from >= absFrom && sel.to <= absTo) continue;
        if (sel.head >= absFrom && sel.head <= absTo) continue;
        const widget = kind.toLowerCase() === "null" ? new HiddenMarkerWidget() : new KindSuperscriptWidget(kind);
        builder.add(absFrom, absTo, Decoration.replace({ widget }));
      }
      pos = line.to + 1;
    }
  }
  return builder.finish();
}

const superscriptPlugin = ViewPlugin.fromClass(
  class {
    decorations: DecorationSet;
    constructor(view: EditorView) {
      this.decorations = buildSuperscriptDecorations(view);
    }
    update(u: ViewUpdate) {
      if (u.docChanged || u.selectionSet || u.viewportChanged) {
        this.decorations = buildSuperscriptDecorations(u.view);
      }
    }
  },
  { decorations: (v) => v.decorations },
);

// ── 2. Live agent cursor (SelectionHighlight on active mark/passage) ─────────

export interface AgentCursorRange {
  id: string;
  from: number;
  to: number;
}

export const addAgentCursor = StateEffect.define<AgentCursorRange>();
export const clearAgentCursor = StateEffect.define<string>();

interface CursorState {
  ranges: AgentCursorRange[];
  decorations: DecorationSet;
}

function buildCursorDecos(ranges: AgentCursorRange[], docLen: number): DecorationSet {
  const sorted = ranges
    .map((r) => ({ from: Math.max(0, Math.min(r.from, docLen)), to: Math.max(0, Math.min(r.to, docLen)) }))
    .filter((r) => r.to > r.from)
    .sort((a, b) => a.from - b.from || a.to - b.to);
  const builder = new RangeSetBuilder<Decoration>();
  for (const r of sorted) {
    builder.add(r.from, r.to, Decoration.mark({ class: "anamnesis-agent-cursor" }));
  }
  return builder.finish();
}

const agentCursorField = StateField.define<CursorState>({
  create: () => ({ ranges: [], decorations: Decoration.none }),
  update(value, tr) {
    let ranges = value.ranges;
    let changed = false;
    if (tr.docChanged && ranges.length) {
      ranges = ranges
        .map((r) => ({ id: r.id, from: tr.changes.mapPos(r.from, 1), to: tr.changes.mapPos(r.to, -1) }))
        .filter((r) => r.to > r.from);
      changed = true;
    }
    for (const e of tr.effects) {
      if (e.is(addAgentCursor)) {
        ranges = [...ranges.filter((r) => r.id !== e.value.id), e.value];
        changed = true;
      } else if (e.is(clearAgentCursor)) {
        const next = ranges.filter((r) => r.id !== e.value);
        if (next.length !== ranges.length) {
          ranges = next;
          changed = true;
        }
      }
    }
    if (!changed) return value;
    return { ranges, decorations: buildCursorDecos(ranges, tr.state.doc.length) };
  },
  provide: (f) => EditorView.decorations.from(f, (v) => v.decorations),
});

/** Helper to toggle a live agent cursor highlight on an Obsidian Editor (no-op in unit tests without CM6). */
export function showAgentCursor(editor: unknown, id: string, from: number, to: number): () => void {
  const cm = (editor as { cm?: EditorView } | null)?.cm;
  if (!cm?.dispatch) return () => {};
  try {
    cm.dispatch({ effects: addAgentCursor.of({ id, from, to }) });
  } catch {
    return () => {};
  }
  return () => {
    try {
      cm.dispatch({ effects: clearAgentCursor.of(id) });
    } catch {
      // editor closed
    }
  };
}

export function anamnesisEditorExtensions(): Extension[] {
  return [superscriptPlugin, agentCursorField];
}
