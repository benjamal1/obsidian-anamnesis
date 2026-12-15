import { Menu, type Editor } from "obsidian";
import { KIND_NAMES, type Kind } from "../types";

interface CodeMirrorView {
  coordsAtPos(pos: number): { left: number; bottom: number } | null;
  dom: HTMLElement;
}

/** Menu at the link: the guess first, then every other kind. Esc or a click away counts as "Later". */
export function showKindMenu(
  editor: Editor,
  at: { line: number; ch: number },
  guess: Kind,
  reason: string,
  onPick: (k: Kind) => void,
  onDismiss: () => void,
): void {
  // Obsidian's Editor wraps a CodeMirror 6 view that its typings do not expose.
  const withCm = editor as unknown as { cm: CodeMirrorView };
  const cm = withCm.cm;
  const hadFocus = editor.hasFocus();
  let picked = false;
  const pick = (k: Kind) => {
    picked = true;
    onPick(k);
  };

  const menu = new Menu();
  menu.addItem((i) => i.setTitle(`${guess} (guess)`).setIcon("check").setSection("guess").onClick(() => pick(guess)));
  menu.addItem((i) => i.setTitle(reason).setDisabled(true).setSection("guess"));
  menu.addSeparator();
  for (const k of KIND_NAMES) {
    if (k !== guess) menu.addItem((i) => i.setTitle(k).setSection("other").onClick(() => pick(k)));
  }
  // Item clicks may run after the menu hides, so the dismiss check waits a tick.
  menu.onHide(() =>
    window.setTimeout(() => {
      if (hadFocus) editor.focus();
      if (!picked) onDismiss();
    }, 0),
  );

  // coordsAtPos is null when the position is scrolled out of view; then the menu opens at the editor's top.
  const rect = cm.dom.getBoundingClientRect();
  const box = cm.coordsAtPos(editor.posToOffset(at)) ?? { left: rect.left, bottom: rect.top };
  menu.showAtPosition({ x: box.left, y: box.bottom });
}
