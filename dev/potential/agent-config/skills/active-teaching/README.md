# active-teaching

An agent skill that teaches technical material (slide decks, papers, notes) for deep understanding. It works in Claude Code, Codex, and Pi.

Based on `teach-mastery` (Bloom's-taxonomy mastery ladder, 80%+ to advance). What it adds:

- Lessons are written to **Obsidian notes**, not the chat. The chat is for questions and the mastery ladder.
- The material is split **by content into units, then into short lessons** of 2–3 related concepts.
- Each lesson comes with **atomic notes** linked from it with `[[wikilinks]]`, so you can hover to preview them.
- After reading, **Anki cards** are pushed straight into Anki through AnkiConnect.
- Each lesson is written by a script that gives the writer only that lesson's slide pages (as images and text). A **separate reviewer** checks the lesson for undefined terms, missing "why"s and references to unseen material, and the writer fixes what it finds.

## The lesson cycle

1. **Write:** `scripts/write_lesson.py` writes the lesson and its atomic notes, then runs review → fix rounds.
2. **Read and ask:** you read the note and ask questions in chat. Answers are folded into the lesson as clarifications. Your questions aren't quoted.
3. **Cards:** cards made from the atomic notes and clarifications go straight into Anki (`scripts/anki_push.py`).
4. **Study:** you do the cards.
5. **Mastery ladder:** 3–5 questions in chat. Pass, and you move to the next lesson.

## Requirements

- Python 3.10+ (standard library only)
- Poppler (`pdftoppm`, `pdftotext`, `pdfinfo`): `brew install poppler`
- At least one of the `claude`, `codex`, or `pi` CLIs, logged in
- Anki with the [AnkiConnect](https://ankiweb.net/shared/info/2055492159) add-on, open while cards are pushed
- The [`obsidian-markdown`](https://github.com/kepano/obsidian-skills) skill (the skill installs it if it's missing)

## Install

Clone it into any folder your agent loads skills from. For a vault workspace:

```sh
git clone https://github.com/benjamal1/active-teaching "<workspace>/.agents/skills/active-teaching"
```

Pi and Codex discover `.agents/skills/`. Claude Code reads `~/.agents/skills/` and `.claude/skills/`; otherwise point it at the skill from an `AGENTS.md`/`CLAUDE.md` in the workspace, for example: "When the user asks to learn something here, read and follow `.agents/skills/active-teaching/SKILL.md`."

## Layout it creates

```
<workspace>/
├── .teach-agent/<topic>/progress.md      # learning path, scores; runs/ holds write/review records
└── <topic>/
    ├── lessons/NN-<name>.md
    └── atomic/<name>.md
```

## Development

```sh
python3 -m unittest discover -s tests
```

`prompts/` holds the writer, reviewer, and fixer prompts that `write_lesson.py` sends.
