import { Notice } from "obsidian";
import { AnkiBusyError } from "../anki/push";

/** One calm notice per batch with an Undo button. No countdown. `onUndo` may return what it could not undo. */
export function undoNotice(message: string, onUndo: () => Promise<string | void> | string | void, ms = 8000): void {
  const frag = createFragment();
  const wrap = frag.createDiv({ cls: "anamnesis-undo" });
  wrap.createSpan({ text: message });
  const btn = wrap.createEl("button", { text: "Undo" });
  const notice = new Notice(frag, ms);
  btn.addEventListener("click", async (evt) => {
    evt.stopPropagation();
    btn.disabled = true;
    notice.hide();
    try {
      const partial = await onUndo();
      new Notice(partial || "Undone.", partial ? 8000 : 4000);
    } catch (e) {
      // Anki's Browse window held the note: say so and offer Undo again for after it is closed.
      if (e instanceof AnkiBusyError) undoNotice(e.message, onUndo, 20_000);
      else new Notice(e instanceof Error ? e.message : String(e), 8000);
    }
  });
}
