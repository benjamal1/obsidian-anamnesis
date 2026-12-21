# EDUC 1485 final project

Agent skills that take a source through Benjamin's annotations and atomic notes into Anki cards, inside his Obsidian vault (`~/BJsObsidianVault`). This repo is also the record of how he used Claude, for the presentation and reflection.

## pstack principles

pstack principles are the main way this app is built. They live in `~/agent-config-v2/harnesses/pstack/skills/principle-*/SKILL.md`, and `poteto-mode/SKILL.md` lists when each one applies. Read a principle's file before you apply it. Name the principle behind each decision in your reply and in the `why` column of `.agents/state/build/decisions.tsv`. Every subagent kickoff and handoff names the principles its work needs.

## Domain modeling

Run the `domain-modeling` skill in every working session here. The annotation system, its key, note kinds, and each pipeline stage need precise terms. Record each resolved term in `GLOSSARY.md` the moment it settles. Offer an ADR only when the skill's three tests pass, and write it after Benjamin says yes.

## Layout

- `README.md`: the folder map. Keep it current when folders change.
- `obsidian-plugin/`: the plugin (prod). Its test harness is in `scripts/`.
- `dev/`: test vault, prototypes, examples, and `potential/` (unmodified copies of skills under evaluation; promote one by copying it into `.agents/skills/`).
- `docs/`: class work (assignment, presentation, report, research) and the process log.
- `docs/diagrams/`: spec diagrams. `fileclass-maps.html` is the main spec for Fill properties: user flow and data model.
- `.agents/skills/`: project-only skills, local only (gitignored, not published). Skills that already exist in the global harness do not go here.
- `.agents/state/research/`: research artifacts, named `YYYY-MM-DD-topic.md`.
- `docs/PROCESS-LOG.md`: the process log (see below).

## Fileclass

Ground every Fileclass claim or suggestion in the [Fileclass docs](https://mdelobelle.github.io/fileclass/), and name the page you used. That covers schema, binding, inheritance, field types, required fields, and field conflicts. The pages that matter most are [Schema layer](https://mdelobelle.github.io/fileclass/schema/) (binding, inheritance, global fileClass), [Fields & input](https://mdelobelle.github.io/fileclass/fields/), [Modeling](https://mdelobelle.github.io/fileclass/modeling/), and [CLI & API](https://mdelobelle.github.io/fileclass/cli/). Read a class's fields from its frontmatter. Its body text is not part of the schema.

## Diagrams

Use the `diagram-design` skill for any diagram Benjamin reviews or uses as a spec: user flows, data models, trees of choices.

Also reach for it when Benjamin has the context and requirements but not the structure: he knows what should happen and what the data holds, but not how to organize it into a spec or plan. Turn what he gives you into the structure that fits, such as a user flow for behavior or a data model for what each class owns. Then iterate on it with him on CoInk until he approves it.

- Write one self-contained HTML file in `docs/diagrams/` and show it on the **EDUC Proj** CoInk board as a file card with ink, pins, and edits on. Read his marks back from the card.
- Show every option and branch, so he can audit it. Lay it out so no lines cross. Show a shared class once; when that would cross lines, use a table of where it applies.
- Use the skill's presentation type sizes, so labels read at 100%.
- Before showing it, `self_check.py` and `verify_geometry.py` from the skill report nothing, and you have rendered it and looked.

Pick a table when it says the same thing, a Mermaid block for a quick sketch in chat, and CoInk `create_diagram` for the task board.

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
- Tasks are stickies in columns: Current state, Plan to finish, Waiting on you, Doing, Todo, Later, Stale?. Move a sticky between columns to change its state. Delete his ink once you have responded to it; leave ink you have not handled.
- Keep card IDs (`AE-T7`) stable and put the ID at the start of the sticky text.
- Place new stickies in empty space, 40+ units from other elements. Pass `agentName: Claude` on every write.
