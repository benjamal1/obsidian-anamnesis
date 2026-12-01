# Feasibility: right-click a highlight, get a wikilink and an agent-drafted atomic note (2026-12-01)

Verdict: feasible. Both halves were checked: the UI half from Obsidian's docs, the agent half by a live call from inside Benjamin's running Obsidian.

## Flow

1. Benjamin right-clicks inside a `==highlight==` (or a selection) in a source note.
2. The plugin adds a menu item "Make atomic note".
3. On click, the plugin swaps the highlight text for `[[Title]]` right away, and creates a stub note.
4. The plugin starts `omp -p "/skill:<atomic-note skill> ..."` in the background, with the source path, the highlighted text, and the surrounding paragraph.
5. The agent writes the stub's body. A Notice says when it is done.

## Evidence

| Piece | Status | Evidence |
|---|---|---|
| Add an item to the editor right-click menu | Documented | `workspace.on("editor-menu", (menu, editor, view) => ...)`, https://docs.obsidian.md/Plugins/User+interface/Context+menus |
| Replace the selection with a wikilink | Documented | `Editor.replaceSelection()`, https://docs.obsidian.md/Reference/TypeScript+API/Editor/replaceSelection |
| Start omp from inside Obsidian, reusing omp's logins | Tested 2026-12-01 | `obsidian eval` ran `child_process.spawn(<omp>, ['-p','--no-session','--no-tools','--model','anthropic/claude-haiku-5-5','--thinking','off','Reply with exactly: pong'])` with cwd = vault. Result: exit 0, stdout `pong`, 884 ms. No keys passed. |
| Skill call from the command line | Documented, not tested | `omp -p "/skill:x args"`, `omp://skills.md` (see `2026-12-01-omp-tui-and-packaging.md` line 18) |

## Gotchas found in the test

- **stdin must be closed.** The first try used `execFile` with default stdio. omp waited on stdin and never exited, even past the 120 s timeout. Fix: `spawn(..., { stdio: ['ignore','pipe','pipe'] })`.
- **omp is not on Obsidian's PATH.** Obsidian's `process.env.PATH` has 4 entries. The plugin needs the absolute omp path as a setting. On this Mac it is `~/Library/Application Support/Tern/omp/bin/omp`.
- **Desktop only.** Node APIs are not allowed on mobile, so the manifest sets `isDesktopOnly: true` (plugin guidelines, cited in the omp research file).

## Design points still open

- **Latency:** the test prompt took under 1 s. A real atomic-note draft with the skill will take longer (not measured). Design for that: link and stub appear at once, the body fills in later.
- **Editing conflicts:** the agent writes the stub while Obsidian is open. Keep the stub closed while drafting, or have the plugin write the agent's output through `Vault.process` instead of letting omp write the file.
- **Highlight without a selection:** find the `==...==` span around the cursor on that line. Simple text work, not yet written.
- **Which skill runs:** the merged `atomic-notes` skill (see `2026-12-01-upstream-vs-own-skills.md`). The plugin stays thin; the skill holds the logic.
- **Testing:** build in a throwaway vault first. The vault's `AGENTS.md` requires approval before any vault edit.
