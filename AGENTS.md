# EDUC 1485 final project

Agent skills that take a source through Benjamin's annotations and atomic notes into Anki cards, inside his Obsidian vault (`~/BJsObsidianVault`). This repo is also the record of how he used Claude, for the presentation and reflection.

## Domain modeling

Run the `domain-modeling` skill in every working session here. The annotation system, its key, note kinds, and each pipeline stage need precise terms. Record each resolved term in `GLOSSARY.md` the moment it settles. Offer an ADR only when the skill's three tests pass, and write it after Benjamin says yes.

## Layout

- `potential/`: unmodified copies of existing skills under evaluation. They are inactive; promote one by copying it into `.agents/skills/`.
- `TODO.md`: the task board, opened in Tern as a board block. Keep card IDs (`AE-T7`) stable.
- `.agents/state/research/`: research artifacts, named `YYYY-MM-DD-topic.md`.
- `PROCESS-LOG.md`: the process log (see below).

## Process log

`PROCESS-LOG.md` is Benjamin's dated record of how he built the project with AI. It feeds the final reflection and the AI Methods Note. It is not for submission.

At the end of every working session, before the final reply, append this session's entries:

- Pull times and prompts from the transcript with the eval `archive` namespace. Use local (Eastern) times.
- Merge entries from parallel sessions by timestamp under the right date heading. Never rewrite older entries.
- Give each entry a heading `#### HH:MM [thread] Title`, with tags from the Threads table. Add a tag to the table only when none fits.
- In each entry, say what happened, what Benjamin decided or corrected ("Me:"), and what the AI did ("AI:"). Quote the prompt that steered the work, verbatim.
- Record dead ends, reversals and corrections. They matter most for the reflection.
- Update "Open threads" at the bottom.
- Write in the `ste80-humanizer` style. Leave quoted prompts as typed.
