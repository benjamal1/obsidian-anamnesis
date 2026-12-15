import { Notice } from "obsidian";

/** One calm notice per batch with an Undo button. No countdown. */
export function undoNotice(message: string, onUndo: () => Promise<void> | void, ms = 8000): void {
  const frag = createFragment();
  const wrap = frag.createDiv({ cls: "coreader-undo" });
  wrap.createSpan({ text: message });
  const btn = wrap.createEl("button", { text: "Undo" });
  const notice = new Notice(frag, ms);
  btn.addEventListener("click", async (evt) => {
    evt.stopPropagation();
    btn.disabled = true;
    notice.hide();
    try {
      await onUndo();
      new Notice("Undone.", 4000);
    } catch (e) {
      new Notice(e instanceof Error ? e.message : String(e), 8000);
    }
  });
}
