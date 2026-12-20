import { Menu, type Editor } from "obsidian";
import { KIND_NAMES, type Kind } from "../types";

interface CodeMirrorView {
  coordsAtPos(pos: number): { left: number; bottom: number } | null;
  dom: HTMLElement;
}

/**
 * Kind picker menu at the link (spec 1c): optional agent guess on top, all 11 kinds, and "Later" (`^{null}`).
 * Esc or clicking away also picks "Later".
 */
export function showKindMenu(
  editor: Editor,
  at: { line: number; ch: number },
  guess: Kind | null,
  reason: string,
  onPick: (k: Kind) => void,
  onLater: () => void,
): void {
  const withCm = editor as unknown as { cm: CodeMirrorView };
  const cm = withCm.cm;
  const hadFocus = editor.hasFocus();
  let picked = false;
  const pick = (k: Kind) => {
    picked = true;
    onPick(k);
  };
  const later = () => {
    picked = true;
    onLater();
  };

  const menu = new Menu();
  if (guess) {
    menu.addItem((i) => i.setTitle(`${guess} (guess)`).setIcon("check").setSection("guess").onClick(() => pick(guess)));
    if (reason) menu.addItem((i) => i.setTitle(reason).setDisabled(true).setSection("guess"));
    menu.addSeparator();
  }
  for (const k of KIND_NAMES) {
    if (k !== guess) menu.addItem((i) => i.setTitle(k).setSection("kinds").onClick(() => pick(k)));
  }
  menu.addSeparator();
  menu.addItem((i) => i.setTitle("Later (no note yet)").setIcon("clock").setSection("later").onClick(later));

  menu.onHide(() =>
    window.setTimeout(() => {
      if (hadFocus) editor.focus();
      if (!picked) onLater();
    }, 0),
  );

  const rect = cm.dom.getBoundingClientRect();
  const box = cm.coordsAtPos(editor.posToOffset(at)) ?? { left: rect.left, bottom: rect.top };
  menu.showAtPosition({ x: box.left, y: box.bottom });
}
