import { ItemView } from "obsidian";
import type { StatsSnapshot } from "../types";
import { gradeWord, percent } from "./store";

export const VIEW_TYPE_STATS = "anamnesis-stats";
const MIN_REVIEWS = 10;

export class StatsView extends ItemView {
  private data: { s: StatsSnapshot; titles: Record<string, string> } | null = null;

  getViewType(): string {
    return VIEW_TYPE_STATS;
  }

  getDisplayText(): string {
    return "Anamnesis stats";
  }

  getIcon(): string {
    return "bar-chart-2";
  }

  async onOpen(): Promise<void> {
    this.contentEl.addClass("anamnesis-stats");
    this.render();
  }

  setData(s: StatsSnapshot, titles: Record<string, string>): void {
    this.data = { s, titles };
    this.render();
  }

  private render(): void {
    const el = this.contentEl;
    el.empty();
    if (!this.data) {
      el.createDiv({ cls: "anamnesis-muted", text: "No stats read from Anki yet." });
      return;
    }
    const { s, titles } = this.data;
    if (s.totalReviews30d < MIN_REVIEWS) {
      el.createDiv({ cls: "anamnesis-muted", text: `Stats appear after ${MIN_REVIEWS} reviews (now ${s.totalReviews30d}).` });
      return;
    }
    table(
      el,
      "By source",
      ["Source", "Recall grade", "Retention", "Reviews"],
      s.sources.map((x) => [
        titles[x.sourceSlug] ?? x.sourceSlug,
        gradeWord(x.recallGrade),
        percent(x.retention30d),
        String(x.reviews30d),
      ]),
    );
    table(
      el,
      "By kind",
      ["Kind", "Retention", "Reviews"],
      s.kinds.map((x) => [x.kind, percent(x.retention30d), String(x.reviews30d)]),
    );
    el.createDiv({ cls: "anamnesis-muted anamnesis-small", text: "Last 30 days." });
  }
}

function table(parent: HTMLElement, caption: string, head: string[], rows: string[][]): void {
  const t = parent.createEl("table", { cls: "anamnesis-table" });
  t.createEl("caption", { text: caption });
  const tr = t.createEl("thead").createEl("tr");
  for (const h of head) tr.createEl("th", { text: h, attr: { scope: "col" } });
  const body = t.createEl("tbody");
  for (const r of rows) {
    const row = body.createEl("tr");
    for (const c of r) row.createEl("td", { text: c });
  }
}
