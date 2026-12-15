# EDUC 1485 final project

Agent skills that take a source through Benjamin's annotations and atomic notes into Anki cards, inside his Obsidian vault (`~/BJsObsidianVault`). This repo is also the record of how he used Claude, for the presentation and reflection.

## Domain modeling

Run the `domain-modeling` skill in every working session here. The annotation system, its key, note kinds, and each pipeline stage need precise terms. Record each resolved term in `GLOSSARY.md` the moment it settles. Offer an ADR only when the skill's three tests pass, and write it after Benjamin says yes.

## Layout

- `README.md`: the folder map. Keep it current when folders change.
- `obsidian-plugin/`: the plugin (prod). Its test harness is in `scripts/`.
- `dev/`: test vault, prototypes, examples, and `potential/` (unmodified copies of skills under evaluation; promote one by copying it into `.agents/skills/`).
- `docs/`: class work (assignment, presentation, report, research) and the process log.
- `.agents/skills/`: project-only skills. Skills that already exist in the global harness do not go here.
- `.agents/state/research/`: research artifacts, named `YYYY-MM-DD-topic.md`.
- `docs/PROCESS-LOG.md`: the process log (see below).

## Process log

`docs/PROCESS-LOG.md` is Benjamin's dated record of how he built the project with AI. It feeds the final reflection and the AI Methods Note. It is not for submission.

At the end of every working session, before the final reply, append this session's entries:

- Pull times and prompts from the transcript with the eval `archive` namespace. Use local (Eastern) times.
- Merge entries from parallel sessions by timestamp under the right date heading. Never rewrite older entries.
- Give each entry a heading `#### HH:MM [thread] Title`, with tags from the Threads table. Add a tag to the table only when none fits.
- In each entry, say what happened, what Benjamin decided or corrected ("Me:"), and what the AI did ("AI:"). Quote the prompt that steered the work, verbatim.
- Record dead ends, reversals and corrections. They matter most for the reflection.
- Update "Open threads" at the bottom.
- Write in the `ste80-humanizer` style. Leave quoted prompts as typed.

## Task board (CoInk)

The task board is the CoInk board **EDUC Proj** (`boardId: yqGBDae7Ivj1`, https://ink.tailacbf74.ts.net/b/yqGBDae7Ivj1). There is no `TODO.md`.

- Start each session with `list_comments` for this board and handle every pin that needs a response; reply with what you did.
- Read the board with `get_board_overview`. Benjamin writes with a pencil, so read his ink with `read_handwriting` or `read_region`.
- Tasks are stickies in columns: Current state, Plan to finish, Waiting on you, Doing, Todo, Later, Stale?. Move a sticky between columns to change its state; never delete his ink.
- Keep card IDs (`AE-T7`) stable and put the ID at the start of the sticky text.
- Place new stickies in empty space, 40+ units from other elements. Pass `agentName: Claude` on every write.
