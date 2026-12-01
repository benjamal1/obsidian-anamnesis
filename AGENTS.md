# EDUC 1485 final project

Agent skills that take a source through Benjamin's annotations and atomic notes into Anki cards, inside his Obsidian vault (`~/BJsObsidianVault`). This repo is also the record of how he used Claude, for the presentation and reflection.

## Domain modeling

Run the `domain-modeling` skill in every working session here. The annotation system, its key, note kinds, and each pipeline stage need precise terms. Record each resolved term in `GLOSSARY.md` the moment it settles. Offer an ADR only when the skill's three tests pass, and write it after Benjamin says yes.

## Layout

- `potential/`: unmodified copies of existing skills under evaluation. They are inactive; promote one by copying it into `.agents/skills/`.
- `TODO.md`: the task board, opened in Tern as a board block. Keep card IDs (`AE-T7`) stable.
- `.agents/state/research/`: research artifacts, named `YYYY-MM-DD-topic.md`.
