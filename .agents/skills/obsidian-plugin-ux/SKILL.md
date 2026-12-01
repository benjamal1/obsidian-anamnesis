---
name: obsidian-plugin-ux
description: "Obsidian plugin UX. Use when building or reviewing plugin UI: context menus, commands, hotkeys, settings tab, notices, long-running or agent calls, undo, or editor edits."
---

Rules for a plugin that feels native in Obsidian. Each rule has evidence (official docs, forum, 13 studied plugins) in [`references.md`](references.md), keyed by the same P-number. Open it when you must cite a rule, check a URL, or see how a real plugin did it.

## Leading words

- **Command-first**: every action is a command; menus, ribbon, and toolbars are views onto commands.
- **One gesture, one undo**: a user action reverts with one Cmd+Z, or the plugin says it cannot.
- **Propose, then accept**: an AI or slow call proposes; the human accepts; accepting is reversible.
- **Native**: ordinary Markdown, Obsidian syntax, Obsidian CSS variables.

## Principles

**P1. Command-first.** Register each action with `addCommand`, with an `icon`. Menu items call the command (`executeCommandById`). A ribbon icon is an extra way in, never the only one (users hide it). Generate one command per variant from one array of definitions. Use `editorCheckCallback` when a command needs an editor, and `checkCallback` for a command that exists only in some states (e.g. while busy).

**P2. Hotkeys belong to the user.** Set no default hotkey in code. Document suggested keys in the README as a table. Defaults on destructive commands are the worst case.

**P3. Menu items appear only where they apply.** In `editor-menu`, return early when the context does not fit (no selection, not inside the target construct). Put the plugin's items in one `setSection(...)`. Keep it flat for up to about 3 items; from 4 on, use one parent item with a submenu (`setSubmenu` is not public API, needs a typed cast, and is not on mobile). Order manual items first, AI items last, separated.

**P4. One gesture, one undo.** Group every edit one action makes into a single `editor.transaction`. Edit the open note through the Editor API; use `Vault.process` for background files; avoid `Vault.modify`. Cmd+Z covers text only, so name each non-text effect (file rename, move) and give it its own reversal (an Undo button on a notice, about 15 s), checking the world is unchanged before reversing.

**P5. Slow work shows, cancels, and re-checks.** While a call runs, show it (status bar item, spinner) and offer Cancel (notice with a button, a toggling menu item, a command visible only while busy). Pass an `AbortSignal`. Kill child processes and abort requests in `onunload`. After the call returns, re-read the document and locate the target again; apply only if it is found; if not, make no change at all (including side effects such as renames) and say so. Order side effects so the check precedes the first one.

**P6. Refuse early, with a reason and the next step.** Validate before any edit. Notice text says why and what to do ("Select some text first."). A half-applied edit is the failure to design out.

**P7. Propose, then accept.** AI output lands as a proposal (diff, ghost text, distinct marking) the human accepts or rejects (Enter / Esc). Accepting many is one transaction. Where a confirm dialog would slow a high-frequency action, apply and offer Undo instead.

**P8. Native.** Use Obsidian's own syntax and features when core ships them; store plain Markdown; use `[^n]` footnotes, wikilinks, core highlight syntax. Style with CSS classes and Obsidian CSS variables. Build DOM with `createEl` and `setHeading()`. Check whether core or a mature plugin already does the job before building it.

**P9. Keep the reader in place.** Open palettes and popups at the cursor (`menu.showAtPosition`). Reserve modals for actions that need typed input. High-frequency actions run from keys and menus without a dialog.

**P10. Names.** Sentence-case verb phrases in families ("Highlight selection", "Highlight selection: yellow"). Leave out the plugin name and id (Obsidian adds both). Icons come from Lucide (v0.446.0 max); verify names on lucide.dev.

**P11. Settings: few, plain, safe.** Sentence case, a description per setting, no top-level heading, no word "settings" in headings, headings only for 2+ sections. Reveal dependent fields only when relevant. Ship no machine-specific default (paths, usernames). A setting that can break the plugin gets a Test button that reports in a Notice. Secrets go in `SecretStorage`, never `data.json`.

**P12. Onboarding.** README opens with a three-line Start, then the feature table, then suggested hotkeys, then build steps. First run works, or fails with a message naming the fix. A published plugin discloses external processes, network use, and accounts.

**P13. Lifecycle.** Register everything through `addCommand`, `registerEvent`, `registerInterval`, `registerDomEvent`. Keep `onload` light; run startup work in `onLayoutReady`. Node or Electron APIs need `isDesktopOnly: true`; narrow `vault.adapter` with `instanceof FileSystemAdapter`. Log with `console` for errors only.

**P14. Failure text is UI.** Error notices last about 8 s, name the likely cause, and name the fix ("omp not found. Set its path in settings.").

## Steps: build

1. List the plugin's user actions. Done when each has a command id, a sentence-case name, and an icon (P1, P10).
2. Decide surfaces per action: menu condition, section, hotkey suggestion (P2, P3). Done when each menu item has a stated "shown only when" condition.
3. For each action that edits, write the validation, then the edit as one transaction (P4, P6). Done when every refusal path produces a notice with a reason and no edit.
4. For each action that calls out or runs long, add progress, Cancel, unload cleanup, and a pre-write re-check (P5, P7, P14). Done when the sequence is: call, re-find target, apply or abort whole.
5. Write settings and README (P11, P12). Done when the settings tab has no heading violations and the README starts with Start.
6. Run the checklist below.

## Steps: review

1. Read the plugin's `main.ts`, settings tab, `manifest.json`, README.
2. Run every checklist item; record pass, fail, or N/A with `file:line`.
3. Report failures ordered by user harm (data loss and half-edits first, then undo, then naming and polish), each with the principle number and the fix. Done when every checklist item has a recorded verdict.

## Checklist

1. No `hotkeys` field in any `addCommand` (P2).
2. Every command has `icon`; editor-bound ones use `editorCheckCallback` (P1).
3. No command name or id carries the plugin name; names are sentence case (P10).
4. Each menu item has an applicability guard; items share a `setSection`; 4+ items use a submenu (P3).
5. Edits to the open note go through `Editor`; multi-edit actions use one `editor.transaction` (P4).
6. Every non-text side effect (rename, move, delete) has a stated reversal or an honest notice (P4).
7. Async calls: progress visible, Cancel present, abort on unload, target re-found before write, no side effect before that check (P5).
8. Every validation failure notice states reason and next step (P6).
9. AI writes pass through a proposal the human accepts; one undo for accept-all (P7).
10. Output is plain Markdown plus core syntax; no inline styles, no `innerHTML` (P8).
11. No modal for a high-frequency action (P9).
12. Settings: no top heading, sentence case, no user-specific defaults, Test button for fragile fields (P11).
13. README has Start first and a suggested-hotkeys table (P12).
14. All listeners and timers use `register*`; `onunload` kills child processes; `isDesktopOnly` matches API use (P13).
15. Error notices name a cause and a fix (P14).
