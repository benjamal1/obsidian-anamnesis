import type { MarkdownView, TFile } from "obsidian";

/** True when an Atomic note has frontmatter and at most an H1 heading, with no body prose yet. */
export function isEmptyAtomicBody(content: string): boolean {
  const withoutFm = content.replace(/^---\n[\s\S]*?\n---\n?/, "");
  const withoutH1 = withoutFm.replace(/^\s*# [^\n]+\n?/, "");
  return withoutH1.trim().length === 0;
}

const BANNER_CLS = "anamnesis-empty-atomic-banner";

/**
 * Shows calm inline banner buttons ("Fill with agent", "Discuss first", or just start typing)
 * at the top of an opened empty Atomic note (spec 1c, settled decision #10).
 * Removes itself when the note is no longer empty or not an Atomic note.
 */
export function syncAtomicBanner(
  view: MarkdownView | null,
  file: TFile | null,
  show: boolean,
  actions: { onFill: () => void; onDiscuss: () => void },
): void {
  if (!view) return;
  const host = view.contentEl.querySelector(".view-content") ?? view.contentEl;
  const existing = host.querySelector<HTMLElement>(`.${BANNER_CLS}`);
  if (!show || !file) {
    existing?.remove();
    return;
  }
  if (existing && existing.dataset.path === file.path) return;
  existing?.remove();

  const bar = document.createElement("div");
  bar.className = BANNER_CLS;
  bar.dataset.path = file.path;
  bar.setAttribute("role", "region");
  bar.setAttribute("aria-label", "Empty atomic note actions");

  const label = document.createElement("span");
  label.className = "anamnesis-muted";
  label.textContent = "Empty atomic note. Start typing, or:";
  bar.appendChild(label);

  const btns = document.createElement("div");
  btns.className = "anamnesis-actions";

  const fillBtn = document.createElement("button");
  fillBtn.className = "mod-cta";
  fillBtn.textContent = "Fill with agent";
  fillBtn.addEventListener("click", () => {
    fillBtn.disabled = true;
    actions.onFill();
  });

  const discussBtn = document.createElement("button");
  discussBtn.textContent = "Discuss first";
  discussBtn.addEventListener("click", () => {
    actions.onDiscuss();
  });

  btns.appendChild(fillBtn);
  btns.appendChild(discussBtn);
  bar.appendChild(btns);
  host.prepend(bar);
}
