# Obsidian plugin UX: evidence and links

Evidence behind each principle in [`SKILL.md`](SKILL.md). Official docs are the same text as https://docs.obsidian.md (repo: https://github.com/obsidianmd/obsidian-developer-docs). Plugin repos were read at their default branch on 2026-12-01. "(inferred)" marks conclusions drawn from code or docs, not stated by a source.

## P1. Command-first
- Ribbon icons can be hidden by users; offer a command: https://docs.obsidian.md/Plugins/User+interface/Ribbon+actions
- Annotator makes every bar action a command so users bind keys: https://github.com/elias-sundqvist/obsidian-annotator/blob/HEAD/README.md
- Copilot menu entries call `executeCommandById`: https://github.com/logancyang/obsidian-copilot/blob/HEAD/apps/obsidian/src/commands/contextMenu.ts
- Highlightr generates one command per color: https://github.com/chetachiezikeuzor/Highlightr-Plugin/blob/HEAD/src/plugin/main.ts
- `editorCheckCallback` for editor commands: https://docs.obsidian.md/Plugins/User+interface/Commands#Editor+commands
- Linter hides a command it cannot run via `editorCheckCallback`: https://github.com/platers/obsidian-linter/blob/HEAD/src/main.ts
- QuickAdd and Templater turn user choices/templates into palette commands: https://github.com/chhoumann/quickadd, https://github.com/SilentVoid13/Templater

## P2. Hotkeys
- Guideline: https://docs.obsidian.md/Plugins/Releasing/Plugin+guidelines#Avoid+setting+a+default+hotkey+for+commands and the warning box at https://docs.obsidian.md/Plugins/User+interface/Commands
- Footnote Shortcut README opens with "set up your hotkeys": https://community.obsidian.md/plugins/obsidian-footnotes
- Note Refactor sets defaults on two extract commands, none on destructive split commands: https://github.com/lynchjames/note-refactor-obsidian/blob/HEAD/README.md
- Various Complements ships defaults (Mod+Space and others), the pattern the guideline warns against: https://github.com/tadashi-aikawa/obsidian-various-complements-plugin/blob/HEAD/src/main.ts
- Text Format README tells users to bind keys themselves: https://github.com/Benature/obsidian-text-format
- Templater makes hotkeys opt-in per template: https://github.com/SilentVoid13/Templater/blob/HEAD/src/handlers/CommandHandler.ts

## P3. Menus
- Menu API (`setTitle`, `setIcon`, `setSection`, `setWarning`, `onClick`): https://docs.obsidian.md/Plugins/User+interface/Context+menus, https://docs.obsidian.md/Reference/TypeScript+API/MenuItem/setSection
- Section ids are found by inspecting `data-section` in the DOM; the typing example is `'danger'`.
- Menu got crowded and unordered, `setSection` was the answer: https://forum.obsidian.md/t/dev-improving-file-and-editor-menu/29697 (submenus "not in the API and not on mobile")
- Submenus are not public API: https://forum.obsidian.md/t/make-setsubmenu-public-api/59175. `setSubmenu` is absent from `obsidian.d.ts` (checked in a 1.14.4 install), so use needs a cast.
- Highlightr: "Highlight" always, "Erase highlight" only with a selection: https://github.com/chetachiezikeuzor/Highlightr-Plugin/blob/HEAD/src/plugin/contextMenu.ts
- Various Complements returns early from `editor-menu` without a selection: https://github.com/tadashi-aikawa/obsidian-various-complements-plugin/blob/HEAD/src/main.ts
- Commander groups its items with `setSection("cmdr")`: https://github.com/phibr0/obsidian-commander/blob/HEAD/src/manager/commands/menuManager.ts
- Copilot folds items into one parent with `item.setSubmenu()`: contextMenu.ts above
- Link Converter hides menu items behind a setting: https://github.com/ozntel/obsidian-link-converter/blob/HEAD/src/main.ts
- Text Generator makes the right-click item a setting: https://github.com/nhaouari/obsidian-textgenerator-plugin/blob/HEAD/src/main.ts
- View-scoped hotkeys (`View.scope` outranks global commands when that view has focus): https://forum.obsidian.md/t/is-it-possible-to-assign-one-set-of-keyboard-shortcuts-for-plugin-a-and-another-set-for-plugin-b/107831

## P4. Undo and editing
- Transaction is one undo step: https://docs.obsidian.md/Plugins/Editor/State+management, https://docs.obsidian.md/Reference/TypeScript+API/Editor/transaction
- Editor API for the open note, `Vault.process` for background files: https://docs.obsidian.md/Plugins/Releasing/Plugin+guidelines#Vault
- Linter batches changes "so that undo will only need to happen once": https://github.com/platers/obsidian-linter/blob/HEAD/src/main.ts
- Text Format uses one `editor.transaction({changes, selections})` for multi-range edits: https://github.com/Benature/obsidian-text-format/blob/HEAD/src/main.ts
- Footnote Shortcut: one undo per action: https://community.obsidian.md/plugins/obsidian-footnotes
- Cmd+Z is the text stack, not app actions: https://forum.obsidian.md/t/undo-for-obsidian-functions-itself-not-note-editing/7219. A file rename does not come back with Cmd+Z (inferred).
- CodeMirror merges nearby edits (`newGroupDelay` 500 ms default); `isolateHistory` separates: https://codemirror.net/docs/ref/#commands.history, https://codemirror.net/docs/ref/#commands.isolateHistory. An agent edit seconds after typing is its own undo step (inferred).
- Annotator: delete has no confirm; a notice with Undo stays 15 s (`ACTION_NOTICE_MS`); `undoMove` refuses if the note changed since: https://github.com/elias-sundqvist/obsidian-annotator/blob/HEAD/src/main.ts

## P5. Long-running and agent calls
- Text Generator: status bar spinner, in-editor spinner (`startProcessing`), same menu item aborts the run (`signalController.abort()`): https://github.com/nhaouari/obsidian-textgenerator-plugin/blob/HEAD/src/main.ts
- Claudian: Esc rejects; `#isSourceUnchanged` check before write, "stale" notice otherwise: https://github.com/YishenTu/claudian/blob/HEAD/src/features/inline-edit/ui/InlineEditModal.ts
- Linter notice when the file changed mid-run (`file-content-changed-mid-lint`, 5 s): https://github.com/platers/obsidian-linter/blob/HEAD/src/main.ts
- Docs: compare content before writing after async work: https://docs.obsidian.md/Plugins/Vault#Asynchronous+modifications
- Blog: `cachedRead` then `process` for async work, compare before writing, Hot-Reload plugin, throwaway vault: https://danholloran.me/posts/writing-an-obsidian-plugin-is-smaller-than-you-think
- Lifecycle for resources, including child processes: https://docs.obsidian.md/Plugins/Guides/Manage+plugin+lifecycle
- Failure seen in one plugin (as a pattern to design out): rename the file first, search for the link afterwards, then report "nothing changed" with the rename already done; `getLine(cursor.line)` is stale if lines were added during the call (inferred).

## P6. Refuse early
- Footnote Shortcut refuses with a notice saying why rather than half-editing: https://community.obsidian.md/plugins/obsidian-footnotes
- Copilot: "Please select some text first. Selected text is required for quick commands.": https://github.com/logancyang/obsidian-copilot/blob/HEAD/apps/obsidian/src/commands/index.ts

## P7. Propose, then accept
- Claudian shows a word-level diff, Enter accepts, Esc rejects, accept is one `replaceRange`: InlineEditModal.ts above
- Annotator offers Undo after the action instead of a confirm dialog: Annotator main.ts above

## P8. Native
- Core highlight colors (Obsidian 1.14, a color emoji right after `==`): https://obsidian.md/changelog/2026-10-05-desktop-v1.14.4/, https://obsidian.md/help/syntax#Highlight%20colors
- Highlightr's inline `<mark style>` HTML was a workaround for a missing core feature, and its README calls it "proprietary formatting": https://github.com/chetachiezikeuzor/Highlightr-Plugin/blob/HEAD/README.md
- Annotator keeps notes as plain Markdown.
- Footnote Shortcut writes standard `[^n]`; Obsidian's own rename and delete items for footnotes coexist with its own.
- No hardcoded styling: https://docs.obsidian.md/Plugins/Releasing/Plugin+guidelines#No+hardcoded+styling
- No `innerHTML`: https://docs.obsidian.md/Plugins/Releasing/Plugin+guidelines#Avoid+innerHTML,+outerHTML+and+insertAdjacentHTML
- Preference for fewer, better plugins: https://docs.obsidian.md/community-directory/developer-policies#Forks (about forks, same spirit)

## P9. Reader stays in place
- Footnote Shortcut edits the definition in a popup at the cursor, no scroll to the bottom.
- Highlightr palette via `menu.showAtPosition`: https://github.com/chetachiezikeuzor/Highlightr-Plugin/blob/HEAD/src/ui/highlighterMenu.ts
- Annotator's bar appears at the selection.
- Modals: https://docs.obsidian.md/Plugins/User+interface/Modals

## P10. Names and icons
- UI text and command names: https://docs.obsidian.md/oo/plugin, https://docs.obsidian.md/community-directory/submission-requirements-for-plugins, https://docs.obsidian.md/Plugins/Releasing/Plugin+guidelines#UI+text
- Good family: Annotator "Highlight selection", "Highlight selection: Yellow", "Add note to selection". Text Format "Wrapper - name".
- Counter-example: Link Converter's Title Case "Active File: Links to Markdown" (`src/main.ts:20-82`): https://github.com/ozntel/obsidian-link-converter/blob/HEAD/src/main.ts
- Icons (Lucide up to v0.446.0): https://docs.obsidian.md/Plugins/User+interface/Icons, https://lucide.dev

## P11. Settings
- Sentence case, no "settings" in headings, no top-level heading, `setHeading()`: https://docs.obsidian.md/Plugins/Releasing/Plugin+guidelines#UI+text
- Counter-example: Highlightr `h1` plugin name and `h2` "Plugin Settings" (`settingsTab.ts:26,31`): https://github.com/chetachiezikeuzor/Highlightr-Plugin/blob/HEAD/src/settings/settingsTab.ts
- Note Refactor: plain-language descriptions, dependent field only when relevant (`settings-tab.ts:42`): https://github.com/lynchjames/note-refactor-obsidian/blob/HEAD/src/settings-tab.ts
- Smart Connections sells "Zero-setup" and "Private and offline by default": https://github.com/brianpetro/obsidian-smart-connections (README)
- Secrets: https://docs.obsidian.md/Plugins/Guides/Store+secrets
- Declarative settings (`getSettingDefinitions`) need Obsidian 1.13+: https://docs.obsidian.md/Plugins/User+interface/Settings
- Test button for a fragile field is inferred, not seen in a studied plugin.

## P12. Onboarding
- Annotator README has a short "Start" list before the details (README lines 263-300): https://github.com/elias-sundqvist/obsidian-annotator
- Disclosures for external services and processes: https://docs.obsidian.md/community-directory/developer-policies#Disclosures

## P13. Lifecycle
- `register*` helpers: https://docs.obsidian.md/Plugins/Guides/Manage+plugin+lifecycle, https://docs.obsidian.md/Plugins/Releasing/Plugin+guidelines#Clean+up+resources+when+plugin+unloads
- Link Converter attaches `file-menu` by hand and removes it on unload, the pattern the guide calls "more tedious and error-prone": Link Converter main.ts above
- Load time: https://docs.obsidian.md/Plugins/Guides/Optimize+plugin+load+time
- `isDesktopOnly` and `vault.adapter` `instanceof` guidance: https://docs.obsidian.md/community-directory/submission-requirements-for-plugins, https://docs.obsidian.md/oo/plugin (Mobile support)
- Console logging only for errors: https://docs.obsidian.md/Plugins/Releasing/Plugin+guidelines#Avoid+unnecessary+logging+to+console

## P14. Failure text
- Text Generator: errors as an 8 s Notice with a hint for common causes (CORS): Text Generator main.ts above
- Notice API (`new Notice(msg | DocumentFragment, ms)`; `0` stays until dismissed): https://docs.obsidian.md/Reference/TypeScript+API/Notice/(constructor)

## Source research
Full study with line references and 13 plugins: `.agents/state/research/2026-12-01-obsidian-plugin-ux-principles.md`.
