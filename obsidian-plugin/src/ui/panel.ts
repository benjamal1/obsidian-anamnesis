import { Component, ItemView, MarkdownRenderer, type WorkspaceLeaf } from "obsidian";
import { KIND_NAMES, type Depth, type PanelHeader, type PanelItem, type Versions } from "../types";
import { editGuesses, gradeWord, openIdeas, optionLetter, plural, toInputValue, type PanelStore } from "./store";

export const VIEW_TYPE_ANAMNESIS = "anamnesis-panel";

export interface PanelActions {
  setDepth(d: Depth): void;
  finish(): void;
  cancel(): void;
  brief?(): void;
}

type ItemOf<T extends PanelItem["type"]> = Extract<PanelItem, { type: T }>;

/** View-only state that lives across re-renders of one item. */
interface Local {
  drafts: string[];
  why: string;
  whyOpen: boolean;
  showQuestion: boolean;
  showAll: boolean;
  handled: Set<string>;
  checked: Set<string>;
}

interface Rendered {
  el: HTMLElement;
  comp: Component | null;
  rev: number;
  key: string;
  token: number; // last build started
  shown: number; // build on screen; Infinity once removed
}

const SHOWN_CONNECTIONS = 3;
const DEPTHS: { value: Depth; label: string }[] = [
  { value: "explain", label: "Explain" },
  { value: "guess", label: "Guess first" },
];

type Variant = "cta" | "plain" | "text";

function button(parent: HTMLElement, text: string, variant: Variant, onClick: () => void): HTMLButtonElement {
  const cls = variant === "cta" ? "mod-cta" : variant === "text" ? "anamnesis-text-btn" : "";
  const b = parent.createEl("button", { text, cls });
  b.addEventListener("click", onClick);
  return b;
}

export class AnamnesisView extends ItemView {
  private headerEl!: HTMLElement;
  private listEl!: HTMLElement;
  private emptyEl!: HTMLElement;
  private footerEl!: HTMLElement;
  private lastHeader: PanelHeader | null = null;
  private rendered = new Map<string, Rendered>();
  private local = new Map<string, Local>();
  private unsubscribe: (() => void) | null = null;

  constructor(
    leaf: WorkspaceLeaf,
    private store: PanelStore,
    private versions: () => Versions,
    private actions: PanelActions,
  ) {
    super(leaf);
  }

  getViewType(): string {
    return VIEW_TYPE_ANAMNESIS;
  }

  getDisplayText(): string {
    return "Anamnesis";
  }

  getIcon(): string {
    return "book-open-check";
  }

  async onOpen(): Promise<void> {
    const root = this.contentEl;
    root.empty();
    root.addClass("anamnesis-panel");
    this.headerEl = root.createDiv({ cls: "anamnesis-header" });
    this.listEl = root.createDiv({ cls: "anamnesis-items" });
    this.emptyEl = root.createDiv({ cls: "anamnesis-empty" });
    this.buildEmpty();
    this.footerEl = root.createDiv({ cls: "anamnesis-footer" });
    this.unsubscribe = this.store.subscribe(() => this.render());
    this.render();
  }

  async onClose(): Promise<void> {
    this.unsubscribe?.();
    this.unsubscribe = null;
    for (const r of this.rendered.values()) {
      r.shown = Infinity;
      if (r.comp) this.removeChild(r.comp);
    }
    this.rendered.clear();
    this.local.clear();
    this.lastHeader = null;
  }

  /** Re-renders every item, e.g. after a version setting changed. */
  refresh(): void {
    for (const r of this.rendered.values()) r.key = "";
    this.lastHeader = null;
    this.render();
  }

  private render(): void {
    if (!this.unsubscribe) return;
    if (this.lastHeader !== this.store.header) {
      this.lastHeader = this.store.header;
      this.renderHeader(this.store.header);
      this.renderFooter(this.store.header);
    }
    this.syncItems();
    this.emptyEl.toggle(this.store.items.length === 0);
  }

  // ── Header and footer ──────────────────────────────────────────────────────

  private renderHeader(h: PanelHeader): void {
    const el = this.headerEl;
    el.empty();
    el.createEl("h4", { cls: "anamnesis-source", text: h.sourcePath ? h.sourceTitle : "Open a source note" });
    if (h.sourcePath && this.actions.brief) {
      const actions = el.createDiv({ cls: "anamnesis-actions" });
      button(actions, "Reading context brief", "plain", () => this.actions.brief?.());
    }
    if (h.busy) {
      const busy = el.createDiv({ cls: "anamnesis-busy", attr: { role: "status" } });
      busy.createSpan({ text: h.busy });
      button(busy, "Cancel", "plain", () => this.actions.cancel());
    }
    if (h.next) el.createDiv({ cls: "anamnesis-muted", text: `Next: ${h.next}` });
  }

  private renderFooter(h: PanelHeader): void {
    const el = this.footerEl;
    el.empty();
    if (!h.sourcePath) return;
    if (h.finished) el.createDiv({ cls: "anamnesis-muted", text: "Reading wrapped up. Revisit card is due tomorrow." });
    else button(el, "Finish reading", "plain", () => this.actions.finish());
  }

  private buildEmpty(): void {
    const line = (label: string, syntax: string) => {
      const p = this.emptyEl.createDiv({ cls: "anamnesis-muted" });
      p.createSpan({ text: `${label} ` });
      p.createEl("code", { text: syntax });
    };
    line("Mark a phrase:", "[[phrase]]^{kind}");
    line("Pause to understand:", "==passage==^{question}");
  }

  // ── Items ──────────────────────────────────────────────────────────────────

  private syncItems(): void {
    const ids = new Set(this.store.items.map((x) => x.id));
    for (const [id, r] of this.rendered) {
      if (ids.has(id)) continue;
      r.shown = Infinity;
      r.el.remove();
      if (r.comp) this.removeChild(r.comp);
      this.rendered.delete(id);
      this.local.delete(id);
    }
    const key = JSON.stringify(this.versions());
    let prev: HTMLElement | null = null;
    for (const item of this.store.items) {
      let r = this.rendered.get(item.id);
      if (!r) {
        r = { el: this.listEl.createDiv(), comp: null, rev: -1, key: "", token: 0, shown: 0 };
        this.rendered.set(item.id, r);
      }
      const rev = this.store.rev(item.id);
      if (r.rev !== rev || r.key !== key) {
        r.rev = rev;
        r.key = key;
        this.rebuild(item, r);
      }
      const at: Element | null = prev ? prev.nextElementSibling : this.listEl.firstElementChild;
      if (at !== r.el) {
        if (prev) prev.after(r.el);
        else this.listEl.prepend(r.el);
      }
      prev = r.el;
    }
  }

  private rerender(id: string): void {
    const item = this.store.get(id);
    const r = this.rendered.get(id);
    if (item && r) this.rebuild(item, r);
  }

  /** Builds off-screen and swaps in once Markdown has rendered, so streaming text does not flicker.
   *  A build that finishes after a newer one is already on screen is dropped. */
  private rebuild(item: PanelItem, r: Rendered): void {
    const comp = this.addChild(new Component());
    const el = createDiv({ cls: `anamnesis-item anamnesis-${item.type}` });
    const pending: Promise<void>[] = [];
    this.renderItem(item, el, comp, pending);
    const token = ++r.token;
    const swap = () => {
      if (token <= r.shown) {
        this.removeChild(comp);
        return;
      }
      r.el.replaceWith(el);
      if (r.comp) this.removeChild(r.comp);
      r.el = el;
      r.comp = comp;
      r.shown = token;
    };
    if (pending.length) void Promise.all(pending).then(swap);
    else swap();
  }

  private state(id: string): Local {
    let s = this.local.get(id);
    if (!s) {
      s = { drafts: [], why: "", whyOpen: false, showQuestion: false, showAll: false, handled: new Set(), checked: new Set() };
      this.local.set(id, s);
    }
    return s;
  }

  /** A final choice: the item leaves the panel before the flow runs, so the flow may post a follow-up. */
  private decide(id: string, fn: () => void): void {
    this.store.remove(id);
    fn();
  }

  private markdown(parent: HTMLElement, text: string, comp: Component, pending: Promise<void>[]): void {
    const div = parent.createDiv({ cls: "anamnesis-md" });
    pending.push(MarkdownRenderer.render(this.app, text, div, this.store.header.sourcePath ?? "", comp));
  }

  private renderItem(item: PanelItem, el: HTMLElement, comp: Component, pending: Promise<void>[]): void {
    switch (item.type) {
      case "info":
        return this.renderInfo(item, el);
      case "properties":
        return this.renderProperties(item, el);
      case "kind-confirm":
        return this.renderKindConfirm(item, el);
      case "add-kind":
        return this.renderAddKind(item, el);
      case "wrapup-cards":
        return this.renderWrapupCards(item, el);
      case "answer":
        return this.renderAnswer(item, el, comp, pending);
      case "connections":
        return; // Connections removed from UI per spec 1e.
      case "blocked-cards":
        return this.renderBlocked(item, el);
      case "misses":
        return this.renderMisses(item, el);
      case "new-angle":
        return this.renderNewAngle(item, el);
    }
  }

  private renderInfo(item: ItemOf<"info">, el: HTMLElement): void {
    el.createSpan({ cls: "anamnesis-info-text", text: item.text });
    button(el, "Dismiss", "text", () => this.store.remove(item.id));
  }

  private renderProperties(item: ItemOf<"properties">, el: HTMLElement): void {
    const st = this.state(item.id);
    if (st.drafts.length !== item.guesses.length) st.drafts = item.guesses.map((g) => toInputValue(g.value));
    el.createDiv({ cls: "anamnesis-item-title", text: "Check these guesses" });
    item.guesses.forEach((g, i) => {
      const row = el.createEl("label", { cls: "anamnesis-prop" });
      row.createSpan({ cls: "anamnesis-prop-field", text: g.field });
      const input = row.createEl("input", { type: "text", value: st.drafts[i] });
      input.addEventListener("input", () => (st.drafts[i] = input.value));
      row.createSpan({ cls: "anamnesis-muted anamnesis-small", text: g.evidence });
    });
    const actions = el.createDiv({ cls: "anamnesis-actions" });
    button(actions, "Save", "cta", () => this.decide(item.id, () => item.onConfirm(editGuesses(item.guesses, st.drafts))));
    button(actions, "Skip", "plain", () => this.decide(item.id, item.onSkip));
  }

  private renderKindConfirm(item: ItemOf<"kind-confirm">, el: HTMLElement): void {
    el.createDiv({ cls: "anamnesis-item-title", text: `Kind for “${item.term}”` });
    button(el, item.guess, "cta", () => this.decide(item.id, () => item.onPick(item.guess)));
    el.createDiv({ cls: "anamnesis-muted anamnesis-small", text: item.reason });
    const others = el.createDiv({ cls: "anamnesis-wrap" });
    for (const k of KIND_NAMES) {
      if (k !== item.guess) button(others, k, "plain", () => this.decide(item.id, () => item.onPick(k)));
    }
    button(el, "Later", "text", () => this.decide(item.id, item.onDismiss));
  }

  private renderWrapupCards(item: ItemOf<"wrapup-cards">, el: HTMLElement): void {
    const st = this.state(item.id);
    // Keep-by-default: `st.handled` stores skipped card ids.
    const kept = () => item.cards.filter((c) => !st.handled.has(c.id));
    el.createDiv({ cls: "anamnesis-item-title", text: `Wrap-up cards for ${item.sourceTitle}` });
    const sub = `${kept().length} of ${item.cards.length} kept by default${item.droppedCount ? ` (${item.droppedCount} failed checks and dropped)` : ""}. Skip any card you do not want.`;
    el.createDiv({ cls: "anamnesis-muted anamnesis-small", text: sub });

    for (const h of item.hints) {
      el.createDiv({ cls: "anamnesis-muted anamnesis-small", text: `${h.noteTitle}: ${h.hint}` });
    }

    const list = el.createDiv({ cls: "anamnesis-wrapup-list" });
    for (const c of item.cards) {
      const skipped = st.handled.has(c.id);
      const row = list.createDiv({ cls: skipped ? "anamnesis-wrapup-card is-skipped" : "anamnesis-wrapup-card" });
      const head = row.createDiv({ cls: "anamnesis-review-head" });
      head.createSpan({ cls: "anamnesis-tag", text: `${c.purpose === "revisit" ? "Revisit" : "Memorize"}${c.noteTitle ? ` · ${c.noteTitle}` : ""}` });
      button(head, skipped ? "Keep" : "Skip", "text", () => {
        if (st.handled.has(c.id)) st.handled.delete(c.id);
        else st.handled.add(c.id);
        this.rerender(item.id);
      });
      row.createDiv({ cls: "anamnesis-card-text", text: c.text });
      if (c.extra) row.createDiv({ cls: "anamnesis-muted anamnesis-small", text: c.extra });
    }

    const actions = el.createDiv({ cls: "anamnesis-actions" });
    button(actions, `Push ${kept().length} card${kept().length === 1 ? "" : "s"} to Anki`, "cta", () =>
      this.decide(item.id, () => item.onPush(kept())),
    );
    button(actions, "Cancel", "plain", () => this.decide(item.id, item.onCancel));
  }

  private renderAddKind(item: ItemOf<"add-kind">, el: HTMLElement): void {
    el.createDiv({
      cls: "anamnesis-text",
      text: `“${item.kind}” is not a kind in atomic.md yet. ${item.noteName} was saved without cards.`,
    });
    const actions = el.createDiv({ cls: "anamnesis-actions" });
    button(actions, `Add ${item.kind} to atomic.md`, "cta", () => this.decide(item.id, item.onYes));
    button(actions, "Not now", "plain", () => this.decide(item.id, item.onNo));
  }

  private renderAnswer(item: ItemOf<"answer">, el: HTMLElement, comp: Component, pending: Promise<void>[]): void {
    el.createDiv({ cls: "anamnesis-question", text: item.question });
    if (item.status === "waiting") el.createDiv({ cls: "anamnesis-muted", text: "Waiting for the answer…" });
    else if (item.status === "error") el.createDiv({ cls: "anamnesis-muted", text: item.text });
    else if (item.mcq) this.renderMcq(item, item.mcq, el, comp, pending);
    else this.markdown(el, item.text, comp, pending);
  }

  private renderMcq(
    item: ItemOf<"answer">,
    mcq: NonNullable<ItemOf<"answer">["mcq"]>,
    el: HTMLElement,
    comp: Component,
    pending: Promise<void>[],
  ): void {
    if (item.picked === null) return this.renderMcqQuestion(item, mcq, el, comp, pending);
    if (this.versions().guessLayout === "stacked") {
      this.renderMcqQuestion(item, mcq, el, comp, pending);
      this.renderMcqReview(item, mcq, el, comp, pending);
      return;
    }
    const st = this.state(item.id);
    if (st.showQuestion) this.renderMcqQuestion(item, mcq, el, comp, pending);
    else this.renderMcqReview(item, mcq, el, comp, pending);
    button(el, st.showQuestion ? "See the answer" : "See the question again", "text", () => {
      st.showQuestion = !st.showQuestion;
      this.rerender(item.id);
    });
  }

  private renderMcqQuestion(
    item: ItemOf<"answer">,
    mcq: NonNullable<ItemOf<"answer">["mcq"]>,
    parent: HTMLElement,
    comp: Component,
    pending: Promise<void>[],
  ): void {
    const st = this.state(item.id);
    const locked = item.picked !== null;
    const card = parent.createDiv({ cls: "anamnesis-card" });
    // The stem often repeats the reader's question word for word; show it only when it adds something.
    if (mcq.stem.trim().replace(/\W+$/, "") !== item.question.trim().replace(/\W+$/, "")) this.markdown(card, mcq.stem, comp, pending);
    const list = card.createDiv({ cls: "anamnesis-options" });
    const buttons = mcq.options.map((o, i) => {
      const b = list.createEl("button", { cls: "anamnesis-option" });
      b.createSpan({ cls: "anamnesis-option-letter", text: optionLetter(i) });
      b.createSpan({ text: o.text });
      if (locked) {
        b.disabled = true;
        b.setAttr("aria-pressed", String(i === item.picked));
        b.toggleClass("is-picked", i === item.picked);
      }
      return b;
    });
    if (locked) {
      if (item.why) card.createDiv({ cls: "anamnesis-muted anamnesis-small", text: `Your reason: ${item.why}` });
      return;
    }
    buttons.forEach((b, i) =>
      b.addEventListener("click", () => {
        for (const x of buttons) x.disabled = true;
        item.onPick(i, st.why);
      }),
    );
    const details = card.createEl("details", { cls: "anamnesis-why" });
    details.open = st.whyOpen;
    details.createEl("summary", { text: "Why? (optional)" });
    const area = details.createEl("textarea", { attr: { rows: "2", "aria-label": "Why you picked it" } });
    area.value = st.why;
    area.addEventListener("input", () => (st.why = area.value));
    details.addEventListener("toggle", () => (st.whyOpen = details.open));
  }

  private renderMcqReview(
    item: ItemOf<"answer">,
    mcq: NonNullable<ItemOf<"answer">["mcq"]>,
    parent: HTMLElement,
    comp: Component,
    pending: Promise<void>[],
  ): void {
    const card = parent.createDiv({ cls: "anamnesis-card anamnesis-review" });
    mcq.options.forEach((o, i) => {
      const row = card.createDiv({ cls: "anamnesis-review-option" });
      const head = row.createDiv({ cls: "anamnesis-review-head" });
      head.createSpan({ cls: "anamnesis-option-letter", text: optionLetter(i) });
      head.createSpan({ text: o.text });
      if (i === item.picked) head.createSpan({ cls: "anamnesis-tag", text: "Your pick" });
      if (o.correct) head.createSpan({ cls: "anamnesis-tag anamnesis-tag-answer", text: "Answer" });
      row.createDiv({ cls: "anamnesis-muted anamnesis-small", text: o.why });
    });
    this.markdown(card, mcq.answer, comp, pending);
  }

  private renderConnections(item: ItemOf<"connections">, el: HTMLElement): void {
    el.createDiv({ cls: "anamnesis-item-title", text: `Connections for “${item.query}”` });
    if (item.status === "working") el.createDiv({ cls: "anamnesis-muted", text: "Looking for related notes…" });
    else if (item.status === "error") el.createDiv({ cls: "anamnesis-muted", text: item.error });
    else if (!item.options.length) el.createDiv({ cls: "anamnesis-muted", text: "No related notes found." });
    else {
      const st = this.state(item.id);
      const shown = st.showAll ? item.options : item.options.slice(0, SHOWN_CONNECTIONS);
      shown.forEach((o, i) => {
        const row = el.createDiv({ cls: "anamnesis-connection" });
        const head = row.createDiv({ cls: "anamnesis-connection-head" });
        head.createSpan({ cls: "anamnesis-connection-title", text: o.title });
        head.createSpan({ cls: "anamnesis-tag", text: o.relation });
        row.createDiv({ cls: "anamnesis-text", text: o.reason });
        button(row, "Link", i === 0 ? "cta" : "plain", () => this.decide(item.id, () => item.onLink(o)));
      });
      const hidden = item.options.length - shown.length;
      if (hidden > 0) {
        button(el, `Show ${hidden} more`, "text", () => {
          st.showAll = true;
          this.rerender(item.id);
        });
      }
    }
    if (item.status === "done" && item.error) el.createDiv({ cls: "anamnesis-muted", text: item.error });
    if (item.status !== "working") button(el, "Skip", "text", () => this.decide(item.id, item.onSkip));
  }

  private renderBlocked(item: ItemOf<"blocked-cards">, el: HTMLElement): void {
    const title = item.blocked.length
      ? `${plural(item.blocked.length, "card", "cards")} held back from ${item.noteName}`
      : item.noteName;
    el.createDiv({ cls: "anamnesis-item-title", text: title });
    for (const b of item.blocked) {
      const row = el.createDiv({ cls: "anamnesis-blocked" });
      row.createDiv({ cls: "anamnesis-card-text", text: b.card.text });
      row.createDiv({ cls: "anamnesis-muted anamnesis-small", text: b.reason });
    }
    if (item.hint) el.createDiv({ cls: "anamnesis-text", text: `Image Occlusion recommended: ${item.hint}` });
    button(el, "Dismiss", "text", () => this.store.remove(item.id));
  }

  private renderMisses(item: ItemOf<"misses">, el: HTMLElement): void {
    el.createDiv({ cls: "anamnesis-item-title", text: `Ideas you did not link in ${item.sourceTitle}` });
    el.createDiv({ cls: "anamnesis-muted anamnesis-small", text: `Recall grade: ${gradeWord(item.grade)}` });
    if (this.versions().misses === "one-at-a-time") this.renderMissesOne(item, el);
    else this.renderMissesChecklist(item, el);
  }

  private renderMissesOne(item: ItemOf<"misses">, el: HTMLElement): void {
    const st = this.state(item.id);
    const next = openIdeas(item.ideas, st.handled);
    if (!next) {
      el.createDiv({ cls: "anamnesis-muted", text: "No ideas left." });
      return;
    }
    const { idea, position, total } = next;
    el.createDiv({ cls: "anamnesis-muted anamnesis-small", text: `Idea ${position} of ${total}` });
    el.createDiv({ cls: "anamnesis-text", text: idea.idea });
    el.createDiv({ cls: "anamnesis-muted anamnesis-quote", text: idea.sentence });
    const answer = (fn: () => void) => {
      st.handled.add(idea.idea);
      if (openIdeas(item.ideas, st.handled)) {
        fn();
        this.rerender(item.id);
      } else this.decide(item.id, fn);
    };
    const actions = el.createDiv({ cls: "anamnesis-actions" });
    button(actions, "Add link and card", "cta", () => answer(() => item.onConfirm([idea])));
    button(actions, "Skip", "plain", () => answer(() => item.onSkip(idea)));
  }

  private renderMissesChecklist(item: ItemOf<"misses">, el: HTMLElement): void {
    const st = this.state(item.id);
    const ideas = item.ideas.filter((x) => !x.linked);
    const list = el.createDiv({ cls: "anamnesis-checklist" });
    const add = button(el.createDiv({ cls: "anamnesis-actions" }), "Add checked", "cta", () =>
      this.decide(item.id, () => item.onConfirm(ideas.filter((x) => st.checked.has(x.idea)))),
    );
    add.disabled = st.checked.size === 0;
    for (const idea of ideas) {
      const row = list.createEl("label", { cls: "anamnesis-check" });
      const box = row.createEl("input", { type: "checkbox" });
      box.checked = st.checked.has(idea.idea);
      box.addEventListener("change", () => {
        if (box.checked) st.checked.add(idea.idea);
        else st.checked.delete(idea.idea);
        add.disabled = st.checked.size === 0;
      });
      const body = row.createDiv();
      body.createDiv({ cls: "anamnesis-text", text: idea.idea });
      body.createDiv({ cls: "anamnesis-muted anamnesis-quote", text: idea.sentence });
    }
    button(el, "Skip all", "text", () => this.decide(item.id, () => ideas.forEach((x) => item.onSkip(x))));
  }

  private renderNewAngle(item: ItemOf<"new-angle">, el: HTMLElement): void {
    el.createDiv({
      cls: "anamnesis-text",
      text: `A card on ${item.noteName} keeps slipping. One new card from another angle:`,
    });
    el.createDiv({ cls: "anamnesis-card-text", text: item.card.text });
    const actions = el.createDiv({ cls: "anamnesis-actions" });
    button(actions, "Add card", "cta", () => this.decide(item.id, item.onConfirm));
    button(actions, "Skip", "plain", () => this.decide(item.id, item.onSkip));
  }
}
