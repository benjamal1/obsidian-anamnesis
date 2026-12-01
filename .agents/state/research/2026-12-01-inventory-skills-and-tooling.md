# Skills and tooling inventory (2026-12-01)

| ID | Component | What it does (1 line) | Where it lives | Status (working / partial / idea) | Pipeline stage (source, annotate, atomic, anki, review, organize, capture) | Evidence (file path) |
| --- | --- | --- | --- | --- | --- | --- |
| SK-1 | anki (agent-config) | Anki skill entry; only a `scripts/` folder exists, no SKILL.md | ~/agent-config/skills/anki | partial | anki | ~/agent-config/skills/anki/scripts |
| SK-2 | anki skill (vault) | Drafts source-grounded atomic Cloze cards, with CSV and SQLite drafts and manual import | BJsObsidianVault/02 AREAS/Learning/.agents/skills/anki | working | anki | 02 AREAS/Learning/.agents/skills/anki/SKILL.md |
| SK-3 | cloze_store.py (agent-config) | Validates cloze drafts, writes an Anki CSV plus a SQLite draft ledger (stdlib only) | ~/agent-config/scripts/cloze_store.py | working | anki | ~/agent-config/scripts/cloze_store.py |
| SK-4 | cloze_store.py (vault copy) | Same cloze validator and publisher, bundled inside the vault anki skill | BJsObsidianVault/02 AREAS/Learning/.agents/skills/anki/scripts | working | anki | 02 AREAS/Learning/.agents/skills/anki/scripts/cloze_store.py |
| SK-5 | active-teaching | Turns slides, papers, and notes into lessons with linked atomic notes, then pushes Anki cards | ~/agent-config/skills/active-teaching | working | source | ~/agent-config/skills/active-teaching/SKILL.md |
| SK-6 | deep-mastery-teach | Builds mastery-gated learning journeys from technical documents | ~/agent-config/skills/deep-mastery-teach | working | annotate | ~/agent-config/skills/deep-mastery-teach/SKILL.md |
| SK-7 | pdf-intelligence | Converts a PDF to EPUB, an Obsidian reading note with figures, or a figure folder via the `pdfi` CLI (macOS) | ~/agent-config/skills/pdf-intelligence | working (CLI not run here) | source | ~/agent-config/skills/pdf-intelligence/SKILL.md |
| SK-8 | ocr-document-parser | OCR for documents, including tables, handwriting, and layout | ~/agent-config/skills/ocr-document-parser | idea (description only, not tested) | source | ~/agent-config/skills/ocr-document-parser/SKILL.md |
| SK-9 | defuddle | Extracts clean Markdown from HTML pages with the Defuddle CLI | ~/agent-config/skills/defuddle | working (CLI not run here) | capture | ~/agent-config/skills/defuddle/SKILL.md |
| SK-10 | youtube-summarizer | Pulls YouTube transcripts and writes detailed summaries | ~/agent-config/skills/youtube-summarizer | working | source | ~/agent-config/skills/youtube-summarizer/SKILL.md |
| SK-11 | seminar-transcript-notes | Turns seminar and talk transcripts into structured Obsidian seminar notes | ~/agent-config/skills/seminar-transcript-notes | working | annotate | ~/agent-config/skills/seminar-transcript-notes/SKILL.md |
| SK-12 | detailed-notes | Rebuilds chronological, play-by-play notes from lecture transcripts | ~/agent-config/skills/detailed-notes | working | annotate | ~/agent-config/skills/detailed-notes/SKILL.md |
| SK-13 | lecture-transcript-slide-matcher | Aligns lecture slide images with transcript concepts for inline embedding | ~/agent-config/skills/lecture-transcript-slide-matcher | working | annotate | ~/agent-config/skills/lecture-transcript-slide-matcher/SKILL.md |
| SK-14 | macwhisper-transcript-properties | Matches a MacWhisper transcript to its session and fills Obsidian properties | ~/agent-config/skills/macwhisper-transcript-properties | working | capture | ~/agent-config/skills/macwhisper-transcript-properties/SKILL.md |
| SK-15 | macwhisper-audio-copy | Copies the combined MacWhisper audio into the vault Memos folder and sets the source link | ~/agent-config/skills/macwhisper-audio-copy | working | capture | ~/agent-config/skills/macwhisper-audio-copy/SKILL.md |
| SK-16 | note-taker | Captures and restructures notes from meetings, lectures, research, and brainstorms | ~/agent-config/skills/note-taker | working | organize | ~/agent-config/skills/note-taker/SKILL.md |
| SK-17 | obsidian-markdown | Writes Obsidian Flavored Markdown: wikilinks, callouts, embeds, properties | ~/agent-config/skills/obsidian-markdown | working | atomic | ~/agent-config/skills/obsidian-markdown/SKILL.md |
| SK-18 | obsidian-bases / obsidian-cli | Creates `.base` views and drives the vault through the Obsidian CLI | ~/agent-config/skills/obsidian-bases, ~/agent-config/skills/obsidian-cli | working | organize | ~/agent-config/skills/obsidian-bases/SKILL.md |
| SK-19 | skills-index.py | Builds a skills index note from local Claude, Codex, and Pi transcript usage counts | ~/agent-config/scripts/skills-index.py | working | organize | ~/agent-config/scripts/skills-index.py |
| SK-20 | bj-vault-standards (vault) | Governs note creation and frontmatter; wins over other skills on frontmatter per vault AGENTS.md | BJsObsidianVault/.agents/skills/bj-vault-standards | working | organize | BJsObsidianVault/.agents/skills/bj-vault-standards/SKILL.md |
| SK-21 | atomic-notes (vault) | Vault skill for atomic note writing; a second copy sits in the Learning area | BJsObsidianVault/.agents/skills/atomic-notes, 02 AREAS/Learning/.agents/skills/atomic-notes | working | atomic | BJsObsidianVault/.agents/skills/atomic-notes/SKILL.md |
| SK-22 | note-taking-system (vault) | Vault skill for note capture and organization | BJsObsidianVault/.agents/skills/note-taking-system | working | capture | BJsObsidianVault/.agents/skills/note-taking-system/SKILL.md |
| SK-23 | Teach workspace checker | Python check of the teaching workspace files | BJsObsidianVault/02 AREAS/Learning/.agents/skills/teach/scripts/check_teaching_workspace.py | working | review | 02 AREAS/Learning/.agents/skills/teach/scripts/check_teaching_workspace.py |
| SK-24 | Vault schema tree generator | Generates the vault schema tree; has its own test file and fixtures | BJsObsidianVault/01 PROJECTS/vault-standardization/scripts/generate-schema-tree.py | working | organize | 01 PROJECTS/vault-standardization/scripts/generate-schema-tree.py |
| SK-25 | Entry template script | Templater entry script for the Entry note template | BJsObsidianVault/03 RESOURCES/Templates/Entry/scripts/entry.js | working (not run here) | capture | 03 RESOURCES/Templates/Entry/scripts/entry.js |
| SK-26 | Card and lecture agent personas | Subagent personas for cards, card review, auto Anki cards, detailed notes, and lectures | ~/agent-config/agents/card-writer.md, card-reviewer.md, auto-anki-cards.md, detailed-note-writer.md, lecture-writer.md | working (persona files; not run) | anki | ~/agent-config/agents/card-writer.md |
| SK-27 | Vault plugins (names) | learning-os, templater-obsidian, obsidian-git, obsidian-local-rest-api, obsidian-importer, smart-connections, omnisearch, obsidian-linter, auto-card-link-enhanced, scientific-article-card, signal-rss, and about 60 more | BJsObsidianVault/.obsidian/plugins/ | working | organize | .obsidian/plugins/learning-os |
| SK-28 | Project AIEduc base view | Obsidian Base view for this project's notes | BJsObsidianVault/00 INBOX/AIEduc-FinalProj.base | working | organize | 00 INBOX/AIEduc-FinalProj.base |

## How skills get installed

- Source of truth is `~/agent-config`. `scripts/setup-symlinks.sh:14` runs `scripts/setup-hosts.sh --apply --adopt --host claude`; `:17` runs the report-only `--check`. Shared `~/.agents` links come from `scripts/setup-hosts.sh:706-722`, which links `skills`, `rules`, `scripts`, `hooks`, `templates`, `references`, and `agents` into `~/.agents/`.
- Global (all hosts): `scripts/setup-hosts.sh:115` sets `SHARED_DIR=~/.agents`. `:155` `manage_link` decides each link. `:219` creates a new symlink; `:183` and `:204` back up an existing path (with `--adopt`) and then symlink it. So installs are symlinks, never copies.
- Global (Claude): `scripts/setup-hosts.sh:653-666` links `skills` and `agents` from the repo into each Claude config dir (`~/.claude`).
- Project-local: `rules/hosts.md:42` says a repo keeps its skills in `.agents/skills`. `hooks/agents-link.sh:15-26` creates `.claude/skills -> ../.agents/skills` at SessionStart and adds `/.claude/skills` to `.git/info/exclude`. Codex and Pi read `.agents/skills` directly.
- Machine scope: `scripts/setup-hosts.sh:86` reads `~/.agents/hosts.env` (override: `AGENT_HOSTS_ENV`). `README.md:28-30` lists the host and adopt options. `README.md:21-25` is the quick start. `rules/hosts.md:33` and `:43` say to add skills in `~/agent-config`, never in a linked host dir.
- Observed on this Mac: `~/.claude/skills` and `~/.agents/skills` are symlinks to `~/agent-config/skills`. The Nov 4 adopt left `skills.bak.20261104-163214` next to them.
- Projects and vault:
  - `~/Projects/00-class/engn1240-bmecapstone`: `.agents/skills` holds real folders (copies or authored in place, not links to agent-config). `.claude/skills` is a symlink to `../.agents/skills` (hook pattern).
  - `~/Projects/bj-whoop`: `.agents/skills` holds real folders. No `.claude` checked.
  - `~/Projects/personal-site`: `.agents/skills` exists; not inspected.
  - Vault root: `.claude/skills -> ../.agents/skills` (symlink, Nov 5). `.agents/skills` holds real folders.
  - Vault `02 AREAS/Learning/.agents/skills`: real folders. The `anki` SKILL.md there is a real file and agent-config has no `anki/SKILL.md`, so it is a separate copy, not a link.
  - `~/Projects/00-class/aieduc-finalproj`: `.agents/` holds only `state/research/` (empty before this file). No skills and no `.claude`.

## Notes

- agent-config `skills/anki/` has only `scripts/`; the vault copy is the one with a SKILL.md and references. Treat the vault copy as the working anki skill.
- Vault skill folders are real copies, so edits to agent-config do not reach them. Re-running setup only links agent-config into the home dirs.
- Vault `AGENTS.md` says frontmatter goes through `bj-vault-standards` and that vault files need explicit approval before edits.
- Plugin list is names only; plugin contents were not read.
- CLI-backed skills (pdfi, defuddle, Obsidian CLI, MacWhisper) were described from SKILL.md; none was run.
- Status for personas and skills is from their files and descriptions, not from running them.
- Rows SK-1 and SK-8 are the weakest evidence; check before relying on them for the pipeline.
