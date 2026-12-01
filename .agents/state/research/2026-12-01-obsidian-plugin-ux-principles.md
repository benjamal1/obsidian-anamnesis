# Obsidian plugin UX principles, applied to aieduc-annotate (2026-12-01)

Scope: what Obsidian's docs and 13 real plugins say about building a plugin that feels right, and what that means for `obsidian-plugin/` (`src/main.ts`, `src/annotate.ts`, `README.md`). Claims carry a URL. Anything I worked out myself is marked "(inferred)".

How I read sources: the official docs from a clone of https://github.com/obsidianmd/obsidian-developer-docs (the same text as https://docs.obsidian.md), and 13 plugin repos cloned and read at their current default branch on 2026-12-01.

## 0. Four findings that change the plan

1. **Obsidian now has colored highlights built in.** Obsidian 1.14 Desktop (2026-10-05) added six colors: put a color emoji right after `==`, as in `==🟡Remember this==`. Typing `==` suggests colors, and the formatting menu has a color picker. https://obsidian.md/changelog/2026-10-05-desktop-v1.14.4/ and https://obsidian.md/help/syntax#Highlight%20colors. The annotation key should use these six emoji, not custom HTML or CSS. Our installed API typings are 1.14.4 (`node_modules/obsidian/package.json`), so Benjamin's Obsidian is new enough.
2. **Our own code would put the emoji into link names.** `resolveLinkTarget` in `src/annotate.ts:120-130` returns `h.inner` (everything between the `==` markers). For `==🟡Remember this==` that is `🟡Remember this`, and `validateSelection` (`src/annotate.ts:45-52`) does not strip it. So "Link as atomic note" would write `[[🟡Remember this]]`. It also replaces the markers, so the highlight and its color disappear.
3. **One path in `renameLink` renames the note and then says "nothing changed".** In `src/main.ts:145-165` the file is renamed first (`fileManager.renameFile`), and only afterwards is the link searched for on `cursor.line`. If it is not found, the notice reads "Link moved; nothing changed." but the file is already renamed. Also, `editor.getLine(cursor.line)` is the wrong line if the reader added a line above during the call (inferred from the code).
4. **Footnotes and Footnote Shortcut already exist.** The plugin Footnote Shortcut (155k downloads) does insert, jump, selection-to-footnote, rename and delete. https://community.obsidian.md/plugins/obsidian-footnotes. Building our own is a choice, not a need (see open question 2).

## 1. Official rules that apply to us

| Rule | Source | Our status |
|---|---|---|
| Do not set default hotkeys; they clash with other plugins and the user's own | https://docs.obsidian.md/Plugins/Releasing/Plugin+guidelines#Avoid+setting+a+default+hotkey+for+commands, https://docs.obsidian.md/Plugins/User+interface/Commands (warning box) | OK, none set |
| Use `editorCheckCallback` when a command needs an editor and conditions | https://docs.obsidian.md/Plugins/User+interface/Commands#Editor+commands | OK (`src/main.ts:56,65`) |
| Command names: no plugin name, no plugin id in the command id (Obsidian adds both) | https://docs.obsidian.md/oo/plugin, https://docs.obsidian.md/community-directory/submission-requirements-for-plugins | OK |
| Sentence case for all UI text; no "settings" in headings; no top-level heading in the settings tab; use `setHeading()` not `<h1>` | https://docs.obsidian.md/Plugins/Releasing/Plugin+guidelines#UI+text | OK today (no headings). Keep it so |
| Edit the open note with the Editor API, never `Vault.modify`; use `Vault.process` for background files | https://docs.obsidian.md/Plugins/Releasing/Plugin+guidelines#Vault | OK for the link edits. `renameFile` goes through `fileManager`, which is the documented way |
| `Editor.transaction` groups changes; a transaction is one undo step | https://docs.obsidian.md/Plugins/Editor/State+management, https://docs.obsidian.md/Reference/TypeScript+API/Editor/transaction | Single `replaceRange` today. Needed once one action makes 2+ edits |
| Register everything through `addCommand`, `registerEvent`, `registerInterval`, `registerDomEvent` so unload cleans up | https://docs.obsidian.md/Plugins/Guides/Manage+plugin+lifecycle, https://docs.obsidian.md/Plugins/Releasing/Plugin+guidelines#Clean+up+resources+when+plugin+unloads | `registerEvent` used. The spawned `omp` child is not killed on unload (gap) |
| Keep `onload` light; run startup work in `onLayoutReady` | https://docs.obsidian.md/Plugins/Guides/Optimize+plugin+load+time | OK |
| Node/Electron APIs need `isDesktopOnly: true` | https://docs.obsidian.md/community-directory/submission-requirements-for-plugins | OK (`manifest.json`) |
| Do not cast `Vault.adapter` to a file-system adapter without `instanceof` | https://docs.obsidian.md/oo/plugin (Mobile support) | We cast structurally at `src/main.ts:126`. Desktop only, low risk |
| Do not use `console.log` except for errors | https://docs.obsidian.md/Plugins/Releasing/Plugin+guidelines#Avoid+unnecessary+logging+to+console | OK |
| No hardcoded styles; use CSS classes and Obsidian CSS variables | https://docs.obsidian.md/Plugins/Releasing/Plugin+guidelines#No+hardcoded+styling | N/A until we add a legend or decorations |
| No `innerHTML`; build DOM with `createEl` | https://docs.obsidian.md/Plugins/Releasing/Plugin+guidelines#Avoid+innerHTML,+outerHTML+and+insertAdjacentHTML | N/A |
| Disclose network use, external processes and account needs in the README (only if listed publicly) | https://docs.obsidian.md/community-directory/developer-policies#Disclosures | Not needed for a private class plugin. Needed if published |
| Menu items: `setTitle`, `setIcon`, `setSection`, `setWarning`, `onClick` | https://docs.obsidian.md/Plugins/User+interface/Context+menus, https://docs.obsidian.md/Reference/TypeScript+API/MenuItem/setSection | `setSection` is public; section IDs are found by inspecting `data-section` in the DOM. Its own typing example is `'danger'` (`node_modules/obsidian/obsidian.d.ts:6387`) |
| Ribbon icons can be hidden by users; always offer a command too | https://docs.obsidian.md/Plugins/User+interface/Ribbon+actions | We have no ribbon icon. Do not add one |
| Icons: Lucide, up to v0.446.0 | https://docs.obsidian.md/Plugins/User+interface/Icons | Check names on https://lucide.dev before use |
| Notice: `new Notice(msg \| DocumentFragment, ms)`; `0` stays until dismissed | https://docs.obsidian.md/Reference/TypeScript+API/Notice/(constructor) (local copy: `en/Reference/TypeScript API/Notice/(constructor).md`) | We use it |
| Secrets go in `SecretStorage`/`SecretComponent`, not `data.json` | https://docs.obsidian.md/Plugins/Guides/Store+secrets | N/A: `omp` holds the logins. If we ever take an API key, use this |
| Declarative settings (`getSettingDefinitions`) need Obsidian 1.13+ | https://docs.obsidian.md/Plugins/User+interface/Settings | Optional. Our `manifest.json` says `minAppVersion` 1.5.0. Not worth a migration for two fields |

## 2. Community tips found

Obsidian forum (Developers: Plugin & API) and blogs gave little UX advice directly, so I note what I did find and where it was thin.

- **The editor menu gets crowded and unordered.** Many plugins add items with no separator; the answer was the `setSection` API. https://forum.obsidian.md/t/dev-improving-file-and-editor-menu/29697 (2022, reply 2023-09-26: sections exist; submenus "not in the API and not on mobile").
- **Submenus work but are not public API.** Moderator reply says it is technically possible and each plugin must implement it; links an example typing. https://forum.obsidian.md/t/make-setsubmenu-public-api/59175. Confirmed in our install: `grep setSubmenu node_modules/obsidian/obsidian.d.ts` finds nothing, so Copilot's use of it (below) needs a cast.
- **View-scoped hotkeys exist.** `View.scope` outranks global commands while that view has focus. https://forum.obsidian.md/t/is-it-possible-to-assign-one-set-of-keyboard-shortcuts-for-plugin-a-and-another-set-for-plugin-b/107831. Only matters if we add a custom view.
- **Undo covers text, not app actions.** A 2020 request to undo non-text actions is evidence that the Cmd+Z stack is the text stack. https://forum.obsidian.md/t/undo-for-obsidian-functions-itself-not-note-editing/7219. So a file rename will not come back with Cmd+Z (inferred).
- **CodeMirror merges nearby edits into one undo step.** `newGroupDelay` defaults to 500 ms and changes that touch are joined; `isolateHistory` keeps a transaction separate. https://codemirror.net/docs/ref/#commands.history and https://codemirror.net/docs/ref/#commands.isolateHistory. So an agent edit that lands seconds after the user's typing is its own undo step (inferred).
- **Blog, practical.** Develop in a throwaway vault; use `Vault.process` instead of `read` then `modify`; use `cachedRead` then `process` for async work and compare content before writing; install the Hot-Reload plugin. https://danholloran.me/posts/writing-an-obsidian-plugin-is-smaller-than-you-think. Obsidian's own page says the same about async: https://docs.obsidian.md/Plugins/Vault#Asynchronous+modifications.
- **Not covered.** Obsidian Discord has no public archive I could reach with these tools. I did not use it.

## 3. Plugins studied

| Plugin | Why it is close to ours | Repo and files read | What I learned |
|---|---|---|---|
| Highlightr | Highlight colors from the right-click menu | https://github.com/chetachiezikeuzor/Highlightr-Plugin: `src/plugin/contextMenu.ts`, `src/plugin/main.ts`, `src/ui/highlighterMenu.ts`, `src/settings/settingsTab.ts`, `README.md` | Menu has "Highlight" always and "Erase highlight" only when text is selected. One command per color plus "Open Highlightr". A palette menu opens at the cursor (`showAtPosition`). Settings tab breaks the rules: `h1` plugin name and `h2` "Plugin Settings" (`settingsTab.ts:26,31`). Writes `<mark style>` HTML, which its README admits is "proprietary formatting" |
| Obsidian Annotator | Closest in purpose: marks, notes, review | https://github.com/elias-sundqvist/obsidian-annotator: `README.md` lines 263-300, `src/main.ts` lines 287, 4115, 4420-4470 | Every bar action is also a command ("Highlight selection: Yellow", "Add note to selection"), so users bind their own keys. Notes saved as plain Markdown. Deleting has no confirm dialog; a notice with an Undo button stays 15 s (`ACTION_NOTICE_MS`). Undo refuses if the note changed since (`undoMove`) |
| Footnote Shortcut (old and current) | Footnote insert, jump, convert | Current: https://community.obsidian.md/plugins/obsidian-footnotes. Old source: https://github.com/akaalias/obsidian-footnotes `main.ts`, `README.md` | Ships commands with no hotkeys and tells the user first: "FIRST: set up your hotkeys". One key does insert, open, or jump back depending on cursor place. Popup at the cursor, no scroll to the bottom. Refuses with a reason instead of half-editing ("One rule behind every edit"). One undo per action. Own right-click items only on a footnote |
| Note Refactor | Selection becomes a link to a new note (nearest to "Link as atomic note") | https://github.com/lynchjames/note-refactor-obsidian: `src/main.ts:38-62`, `README.md`, `src/settings-tab.ts` | Sets default hotkeys on two extract commands (Mod+Shift+N, Mod+Shift+C) but "deliberately" none on the destructive split commands. Settings are plain-language with a description each, and a dependent field appears only when relevant (`settings-tab.ts:42`) |
| Text Format | Many editor commands | https://github.com/Benature/obsidian-text-format: `src/main.ts:177-560, 946` | A family of verb commands with an `icon` each, named "Wrapper - name" for user-defined ones. Multi-range edits use one `editor.transaction({changes, selections})`. README tells users to bind hotkeys themselves |
| Commander | Menu and command placement | https://github.com/phibr0/obsidian-commander: `src/manager/commands/menuManager.ts:30-60,140-175`, `src/main.ts:145-160` | Puts its items in one custom section via `setSection("cmdr")` so they sit together. Add/remove items inside the menu itself |
| Various Complements | Link helper with a menu item and status bar | https://github.com/tadashi-aikawa/obsidian-various-complements-plugin: `src/main.ts:30-60, 88-150` | Menu item only when there is a selection (`editor-menu` handler returns early). Status bar shows state. Sets default hotkeys (Mod+Space, Mod+Shift+R, Mod+Shift+Space), which the guidelines warn against |
| Link Converter | Link rewriting | https://github.com/ozntel/obsidian-link-converter: `src/main.ts:20-125` | Context-menu items are behind a setting. Command names are Title Case with prefixes ("Active File: Links to Markdown"), which breaks the sentence-case rule. Attaches `file-menu` with `workspace.on` and removes it by hand, not `registerEvent` |
| Linter | Command-centric, edits the open note | https://github.com/platers/obsidian-linter: `src/main.ts:194-225, 620-632, 1025-1060, 1130-1145` | `editorCheckCallback` hides the command when it cannot run. Notice if the file changed mid-run (`file-content-changed-mid-lint`, 5 s). Comment at line 1137: changes batched into one transaction "so that undo will only need to happen once" |
| QuickAdd | Command-centric launcher | https://github.com/chhoumann/quickadd: `src/main.ts` (`addCommandsForChoices`) | Each user "choice" becomes a palette command, so hotkeys bind to it |
| Templater | Command-centric | https://github.com/SilentVoid13/Templater: `src/handlers/CommandHandler.ts:20-115` | Fixed commands plus per-template commands. Hotkeys are opt-in per template in its settings, not shipped |
| Copilot | AI from the editor | https://github.com/logancyang/obsidian-copilot: `apps/obsidian/src/commands/contextMenu.ts`, `apps/obsidian/src/commands/index.ts:160-180` | One parent menu item "Copilot" with a submenu (`item.setSubmenu()`), each entry calls `executeCommandById`. No default hotkeys found in `src`. Precondition notices say the next step: "Please select some text first. Selected text is required for quick commands." |
| Text Generator | AI from the editor, long runs | https://github.com/nhaouari/obsidian-textgenerator-plugin: `src/main.ts:130-150, 456-500, 576-650` | Menu item "Generate" aborts the run if clicked while processing (`signalController.abort()`). Status bar spinner while running. In-editor spinner (`startProcessing`). Errors as an 8 s Notice (`new Notice("TG Error: " + ...)`). Menu item is a setting (`generate-in-right-click-menu`) |
| Claudian | AI agent edits in notes | https://github.com/YishenTu/claudian: `src/features/inline-edit/inlineEditCommand.ts`, `src/features/inline-edit/ui/InlineEditModal.ts:171-180, 1086-1135, 1170-1190` | Proposed edit shown as a word-level diff; Enter accepts, Esc rejects. Before writing it checks the document is the same object (`#isSourceUnchanged`); if not, it rejects with a "stale" notice. Accepting is one `replaceRange` |
| Smart Connections | AI, onboarding | https://github.com/brianpetro/obsidian-smart-connections: `README.md` | Pitches "Zero-setup: ships with a local embedding model that just works" and "Private and offline by default". The first run needs no keys (inferred: that is the claim, I did not run it) |

## 4. Principles

Each has evidence from the docs, from at least one plugin, or both.

**P1. Commands are the backbone; menus and toolbars are views onto them.**
Docs say users can hide the ribbon, so offer a command: https://docs.obsidian.md/Plugins/User+interface/Ribbon+actions. Annotator makes every bar action a command so users bind keys: https://github.com/elias-sundqvist/obsidian-annotator/blob/HEAD/README.md. Copilot's menu entries just call `executeCommandById`: https://github.com/logancyang/obsidian-copilot/blob/HEAD/apps/obsidian/src/commands/contextMenu.ts. Highlightr generates one command per color: https://github.com/chetachiezikeuzor/Highlightr-Plugin/blob/HEAD/src/plugin/main.ts.

**P2. Ship no default hotkeys; document suggested ones.**
https://docs.obsidian.md/Plugins/Releasing/Plugin+guidelines#Avoid+setting+a+default+hotkey+for+commands. Footnote Shortcut puts "set up your hotkeys" first in its README: https://community.obsidian.md/plugins/obsidian-footnotes. Note Refactor sets defaults but leaves them off on risky commands: https://github.com/lynchjames/note-refactor-obsidian/blob/HEAD/README.md. Various Complements ships defaults, the pattern the guidelines warn about: https://github.com/tadashi-aikawa/obsidian-various-complements-plugin/blob/HEAD/src/main.ts.

**P3. Show a menu item only where it applies, keep the menu short, group it.**
Highlightr shows "Erase highlight" only with a selection (`contextMenu.ts`, above). Various Complements returns early without a selection (`src/main.ts:38-42`). `setSection` exists because the menu got messy: https://forum.obsidian.md/t/dev-improving-file-and-editor-menu/29697. Commander groups under one section (`setSection("cmdr")`): https://github.com/phibr0/obsidian-commander/blob/HEAD/src/manager/commands/menuManager.ts. Copilot folds many items into one submenu: contextMenu.ts above.

**P4. One user action is one undo step.**
Obsidian's state docs: two edits that belong together must be one transaction or the user must undo twice: https://docs.obsidian.md/Plugins/Editor/State+management. Linter batches with `editor.transaction` for that reason (`src/main.ts:1137`): https://github.com/platers/obsidian-linter/blob/HEAD/src/main.ts. Text Format does the same (`src/main.ts:946`). Footnote Shortcut says "in one undo": https://community.obsidian.md/plugins/obsidian-footnotes. Be honest where undo cannot reach (file renames): https://forum.obsidian.md/t/undo-for-obsidian-functions-itself-not-note-editing/7219.

**P5. Slow work must show it is running, be cancellable, and re-check before it writes.**
Text Generator: status bar spinner, in-editor spinner, and the same menu item aborts the run (`src/main.ts:134-150,576-600`): https://github.com/nhaouari/obsidian-textgenerator-plugin/blob/HEAD/src/main.ts. Claudian: Esc rejects, and a stale-source check runs before writing (`InlineEditModal.ts` `#isSourceUnchanged`, `accept()`): https://github.com/YishenTu/claudian/blob/HEAD/src/features/inline-edit/ui/InlineEditModal.ts. Linter warns if the file changed mid-run (`src/main.ts:629`). Docs: async edits must compare content before writing: https://docs.obsidian.md/Plugins/Vault#Asynchronous+modifications. Resources, including child processes, belong to the plugin lifecycle: https://docs.obsidian.md/Plugins/Guides/Manage+plugin+lifecycle (the guide covers listeners and timers; the child-process application is inferred).

**P6. Refuse early with a plain reason; never half-do an edit.**
Footnote Shortcut: "refuses with a notice saying why, rather than half doing it": https://community.obsidian.md/plugins/obsidian-footnotes. Copilot says what to do next: "Please select some text first." (`commands/index.ts:175`). Our `validateSelection` already follows this.

**P7. AI proposes, the human accepts, and accepting is reversible.**
Claudian shows a diff before anything is written (above). Annotator offers Undo after the action instead of a confirm dialog (`src/main.ts:4115,4436`): https://github.com/elias-sundqvist/obsidian-annotator/blob/HEAD/src/main.ts. For this class project it also matches the project's own role split, see `.agents/state/research/2026-12-01-human-vs-ai-roles.md` (internal; I did not re-read it for this file).

**P8. Do not fight core: store ordinary Markdown, and use Obsidian's own syntax.**
Core highlight colors use `==🟡text==` (1.14): https://obsidian.md/help/syntax#Highlight%20colors. Highlightr's inline `<mark style>` was a workaround for the missing feature: https://github.com/chetachiezikeuzor/Highlightr-Plugin/blob/HEAD/README.md. Annotator keeps annotations as plain Markdown notes. Footnote Shortcut writes standard `[^n]` and Obsidian's own rename and delete items for footnotes coexist with its own. Style via CSS classes and variables, never inline: https://docs.obsidian.md/Plugins/Releasing/Plugin+guidelines#No+hardcoded+styling.

**P9. Keep the reader where they are.**
Footnote Shortcut edits the definition in a popup at the cursor, no scroll to the bottom. Highlightr's palette opens at the cursor via `menu.showAtPosition` (`src/ui/highlighterMenu.ts`). Annotator's bar appears at the selection. For annotation, avoid a modal per action. A modal is right only when text input is required (Obsidian's pattern: https://docs.obsidian.md/Plugins/User+interface/Modals).

**P10. Name things as sentence-case verb phrases in families, without the plugin name.**
https://docs.obsidian.md/oo/plugin (UI and command names). Annotator's family: "Highlight selection", "Highlight selection: Yellow", "Add note to selection". Text Format: "Wrapper - name". Counter-example: Link Converter's Title Case "Active File: Links to Markdown" (`src/main.ts:20-82`).

**P11. Settings: few, plain, safe defaults, and a way to check them.**
Sentence case, no top heading, headings only with 2+ sections: https://docs.obsidian.md/Plugins/Releasing/Plugin+guidelines#UI+text. Counter-example: Highlightr's `h1`+`h2` at the top of settings. Note Refactor shows dependent fields only when relevant (`settings-tab.ts:42`). Smart Connections sells "Zero-setup" (README). Our `omp` path is the one setting that can break everything, so it deserves a test button (inferred).

**P12. Onboarding is a three-line "Start" and a first run that works or fails with a pointed message.**
Annotator's README has a short "Start" list before the details. Footnote Shortcut says the one thing to do first. Developer policies say to disclose external services and processes if you publish: https://docs.obsidian.md/community-directory/developer-policies#Disclosures.

**P13. Make long-lived pieces clean up and keep startup light.**
`register*` helpers, no manual listener bookkeeping: https://docs.obsidian.md/Plugins/Guides/Manage+plugin+lifecycle. Link Converter attaches `file-menu` by hand and removes it on unload (`src/main.ts:86-91`), which is the pattern the guide calls "more tedious and error-prone". Load-time rules: https://docs.obsidian.md/Plugins/Guides/Optimize+plugin+load+time.

**P14. Treat user-visible failure text as part of the UI.**
Text Generator shows errors in a Notice for 8 s with a hint for common causes (`src/main.ts:646`, CORS hint). Our "Agent failed: ..." should name the fix for the likely cause (omp not found). (The "likely cause" is from our own feasibility notes: omp is not on Obsidian's PATH, `.agents/state/research/2026-12-01-obsidian-rightclick-feasibility.md`.)

## 5. Checklist for aieduc-annotate

Size: **S** = under an hour, one file. **M** = a few hours, touches 2+ files or a new concept. **L** = a feature.

### Menu and discovery

| # | Change | Principle | Size |
|---|---|---|---|
| C1 | Today (2 items): keep flat, put both in one custom section, e.g. `setSection("aieduc-annotate")` (Commander pattern). From 4+ items (colors, footnote), switch to one parent item "Annotate" with a submenu (Copilot pattern). Needs a small typed cast for `setSubmenu`; desktop only, so the "not on mobile" caveat does not bite | P3 | S now, M later |
| C2 | Show items by context: color items only on a selection or inside a highlight; "Remove highlight" only inside a highlight (Highlightr's "Erase highlight"); "Link as atomic note" only where it applies (already done via `linkTarget`) | P3 | S |
| C3 | Icons (check names on lucide.dev, v0.446.0 max): highlight = `highlighter`; link = `link` (current); agent actions = a sparkle-style icon instead of `wand` so AI items look different from manual ones; footnote = a note-style icon. Choices are mine (inferred) | P3, P7 | S |
| C4 | Order: manual items first, AI items last, separated | P7 | S |
| C5 | Add `icon` to each `addCommand` (used by toolbars) | P1 | S |

### Annotation key

| # | Change | Principle | Size |
|---|---|---|---|
| C6 | Commands from one array of key definitions: "Highlight as claim", "Highlight as fact" (the exact set and wording come from the key survey, not decided here). Each wraps the selection as `==<emoji>text==` using the six core emoji. Re-running with the same color removes it; a different color swaps the emoji; never nest `====` | P1, P8 | M |
| C7 | Fix finding 2 in section 0: strip a leading color emoji from `inner` before it becomes link text, and decide whether the highlight stays around the link (`==🟡[[Name\|text]]==`) or is replaced (current). See open question 1 | P8, P6 | S |
| C8 | Footnote command "Add footnote" if we build it: in one `editor.transaction`, insert `[^n]` after the selection and append `[^n]: ` at the end, cursor lands in the definition. A second press on the reference jumps to the definition and back. Refuse inside code, frontmatter, or an existing footnote, with a reason. See open question 2 | P4, P6, P9 | M (L if it grows past numbered footnotes) |
| C9 | README "Suggested hotkeys" table; set none in code. Footnote Shortcut recommends `Alt`+`0`, `Alt`+`-`, `Alt`+`=` (community page, above). Pick non-clashing keys for ours, e.g. `Alt`+`1`..`4` for colors (inferred; check Settings > Hotkeys for conflicts) | P2 | S |
| C10 | Set `minAppVersion` to 1.14.0 and say in the README that the colors need it | P8 | S |

### Agent call (rename link, and later auto-annotate)

| # | Change | Principle | Size |
|---|---|---|---|
| C11 | Cancel: replace the permanent `new Notice(..., 0)` with a notice holding a Cancel button (a `DocumentFragment` with a button, Annotator's pattern at `src/main.ts:4430-4445`). Pass an `AbortSignal` to `spawn` so Cancel kills the child. Add a command "Cancel agent request" that shows only while busy (`checkCallback`). While busy, the menu item becomes "Cancel agent request" (Text Generator's toggle) | P5 | M |
| C12 | Kill the child in `onunload` | P13, P5 | S |
| C13 | Status bar item while busy ("Naming link..."), click to cancel; cleared in `finally` | P5 | S (optional) |
| C14 | Fix finding 3 in section 0: do the link re-find first, then rename the note, then write; or write the link first. And search the whole document for the link text nearest the original offset, not `getLine(cursor.line)` | P5, P6 | S to M |
| C15 | Add a stale check like Claudian's: if the document changed in a way that moves the link, still apply (the link is found) but if it is gone, make no changes at all (including no rename), and say so | P5, P6 | M |
| C16 | After renaming an existing note, show a 15 s notice with Undo that renames it back while the new name is unused (Annotator's `undoMove` pattern). Cmd+Z only reverts the text (inferred from P4) | P4, P7 | M |
| C17 | Error text: if `spawn` reports ENOENT, say "omp not found. Set its path in settings." Keep the 80-char output slice for bad names | P14 | S |
| C18 | Auto-annotate mode (later): the agent returns proposals; show them in place, distinct from human marks; Enter accepts, Esc rejects per item; accept-all is one transaction; stale check before write; nothing writes without review | P7, P4, P5 | L |

### Settings and onboarding

| # | Change | Principle | Size |
|---|---|---|---|
| C19 | Settings: keep two fields, no heading, sentence case (already true). Add a "Test" button on the omp path (`Setting.addButton`) that runs `omp --version` and reports in a Notice | P11 | S |
| C20 | Do not ship a user-specific path as the code default (`DEFAULTS.ompPath` is `/Users/benjaminjamal/...`). Default to empty and show a first-run notice "Set the omp path in settings" on the first agent call. Keep the real path in his own `data.json` | P11, P12 | S |
| C21 | README: put a 3-line "Start" first (install, set omp path, right-click a highlight), then the key table, then the suggested hotkeys, then build steps | P12 | S |
| C22 | If we ever publish: disclose that the plugin starts an external program and sends selected text and the paragraph to a model | P12 | S |
| C23 | Replace the structural cast on `vault.adapter` with an `instanceof FileSystemAdapter` check | P13 | S |

### What to avoid

- Default hotkeys (P2).
- A modal per annotation. Annotation is high frequency; use keys and menu (P9).
- Inline styles or `<mark style>` HTML (P8).
- Title Case command names and plugin-name prefixes (P10).
- Writing anything from an AI call before checking the note is unchanged (P5, P7).
- Settings headings like "Plugin settings" (P11).
- Adding a ribbon icon as the only way in (P1).
- Rebuilding what core and mature plugins do without a reason (footnotes, colors) (P8; and https://docs.obsidian.md/community-directory/developer-policies#Forks is about forks, not this, but it states the same preference for fewer, better plugins).

## 6. Open questions

1. **When "Link as atomic note" runs on a colored highlight, should the highlight stay?** Option A: `==🟡[[Name|text]]==` keeps the color and the link. Option B: `[[Name|text]]` (current behavior: markers removed). A keeps his annotation key intact.
2. **Build our own footnote command or use Footnote Shortcut?** Our own is about 100 lines and can be one transaction that also tags the highlight. The plugin is mature (selection-to-footnote, rename, delete) and Benjamin could bind its commands.
3. **What are the color meanings and how many?** Core gives six emoji. The key survey will say which four or so we use, and whether the agent gets its own color or marker so AI marks never look like his.
4. **Is renaming the existing note worth the risk?** It keeps other links correct but Cmd+Z will not undo it. Keep it with an Undo notice (C16), or ask once in settings ("Rename existing note too", default on)?
5. **Is a status bar item enough feedback, or do we need an in-text marker for pending agent work?** The in-text marker (a CM6 decoration, like Text Generator's spinner) is a large change and only pays off once auto-annotate runs many calls at once.
