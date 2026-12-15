# Potential skills and tooling (copies)

These are unmodified copies taken 2026-12-01 for evaluation, not active skills. Nothing here is loaded by any agent. Source list: `.agents/state/research/2026-12-01-inventory-skills-and-tooling.md`.

Copy rules: folders copied whole (`SKILL.md`, `references/`, `scripts/`, `assets/`), symlinks dereferenced, `node_modules`, `__pycache__`, `.DS_Store`, SQLite files, `.venv`, and secret-looking files excluded. No symlinks in `potential/`.

| ID | Component | Copied to (repo path) | Origin (absolute path) | Notes |
| --- | --- | --- | --- | --- |
| SK-1 | anki (agent-config) | `potential/agent-config/skills/anki/` | `/Users/benjaminjamal/agent-config/skills/anki` | Only `scripts/` exists at origin. No SKILL.md, so it is not a full skill. |
| SK-2 | anki skill (vault) | `potential/vault/02 AREAS/Learning/.agents/skills/anki/` | `/Users/benjaminjamal/BJsObsidianVault/02 AREAS/Learning/.agents/skills/anki` | Whole folder, including SKILL.md, references, and `scripts/`. |
| SK-3 | cloze_store.py (agent-config) | `potential/agent-config/scripts/cloze_store.py` | `/Users/benjaminjamal/agent-config/scripts/cloze_store.py` | Single file. |
| SK-4 | cloze_store.py (vault copy) | `potential/vault/02 AREAS/Learning/.agents/skills/anki/scripts/cloze_store.py` | `/Users/benjaminjamal/BJsObsidianVault/02 AREAS/Learning/.agents/skills/anki/scripts` | Copied as part of SK-2's folder. Not a link to SK-3. |
| SK-5 | active-teaching | `potential/agent-config/skills/active-teaching/` | `/Users/benjaminjamal/agent-config/skills/active-teaching` | Whole folder. |
| SK-6 | deep-mastery-teach | `potential/agent-config/skills/deep-mastery-teach/` | `/Users/benjaminjamal/agent-config/skills/deep-mastery-teach` | Whole folder. |
| SK-7 | pdf-intelligence | `potential/agent-config/skills/pdf-intelligence/` | `/Users/benjaminjamal/agent-config/skills/pdf-intelligence` | Whole folder. The `pdfi` CLI was not run. |
| SK-8 | ocr-document-parser | `potential/agent-config/skills/ocr-document-parser/` | `/Users/benjaminjamal/agent-config/skills/ocr-document-parser` | Whole folder. Description only, not tested. |
| SK-9 | defuddle | `potential/agent-config/skills/defuddle/` | `/Users/benjaminjamal/agent-config/skills/defuddle` | Whole folder. The Defuddle CLI was not run. |
| SK-10 | youtube-summarizer | `potential/agent-config/skills/youtube-summarizer/` | `/Users/benjaminjamal/agent-config/skills/youtube-summarizer` | Whole folder. |
| SK-11 | seminar-transcript-notes | `potential/agent-config/skills/seminar-transcript-notes/` | `/Users/benjaminjamal/agent-config/skills/seminar-transcript-notes` | Whole folder. |
| SK-12 | detailed-notes | `potential/agent-config/skills/detailed-notes/` | `/Users/benjaminjamal/agent-config/skills/detailed-notes` | Whole folder. |
| SK-13 | lecture-transcript-slide-matcher | `potential/agent-config/skills/lecture-transcript-slide-matcher/` | `/Users/benjaminjamal/agent-config/skills/lecture-transcript-slide-matcher` | Whole folder. |
| SK-14 | macwhisper-transcript-properties | `potential/agent-config/skills/macwhisper-transcript-properties/` | `/Users/benjaminjamal/agent-config/skills/macwhisper-transcript-properties` | Whole folder. MacWhisper was not run. |
| SK-15 | macwhisper-audio-copy | `potential/agent-config/skills/macwhisper-audio-copy/` | `/Users/benjaminjamal/agent-config/skills/macwhisper-audio-copy` | Whole folder. MacWhisper was not run. |
| SK-16 | note-taker | `potential/agent-config/skills/note-taker/` | `/Users/benjaminjamal/agent-config/skills/note-taker` | Whole folder. |
| SK-17 | obsidian-markdown | `potential/agent-config/skills/obsidian-markdown/` | `/Users/benjaminjamal/agent-config/skills/obsidian-markdown` | Whole folder. |
| SK-18 | obsidian-bases / obsidian-cli | `potential/agent-config/skills/obsidian-bases/`, `potential/agent-config/skills/obsidian-cli/` | `/Users/benjaminjamal/agent-config/skills/obsidian-bases`, `/Users/benjaminjamal/agent-config/skills/obsidian-cli` | Two folders. Obsidian CLI was not run. |
| SK-19 | skills-index.py | `potential/agent-config/scripts/skills-index.py` | `/Users/benjaminjamal/agent-config/scripts/skills-index.py` | Single file. Reads local transcript files when run; not run here. |
| SK-20 | bj-vault-standards (vault) | `potential/vault/.agents/skills/bj-vault-standards/` | `/Users/benjaminjamal/BJsObsidianVault/.agents/skills/bj-vault-standards` | Whole folder. |
| SK-21 | atomic-notes (vault) | `potential/vault/.agents/skills/atomic-notes/`, `potential/vault/02 AREAS/Learning/.agents/skills/atomic-notes/` | `/Users/benjaminjamal/BJsObsidianVault/.agents/skills/atomic-notes`, `/Users/benjaminjamal/BJsObsidianVault/02 AREAS/Learning/.agents/skills/atomic-notes` | Two separate copies at origin. Both copied; not compared. |
| SK-22 | note-taking-system (vault) | `potential/vault/.agents/skills/note-taking-system/` | `/Users/benjaminjamal/BJsObsidianVault/.agents/skills/note-taking-system` | Whole folder. |
| SK-23 | Teach workspace checker | `potential/vault/02 AREAS/Learning/.agents/skills/teach/scripts/check_teaching_workspace.py` | `/Users/benjaminjamal/BJsObsidianVault/02 AREAS/Learning/.agents/skills/teach/scripts/check_teaching_workspace.py` | Single file. Parent `teach/` folder not copied (not in inventory). |
| SK-24 | Vault schema tree generator | `potential/vault/01 PROJECTS/vault-standardization/scripts/` | `/Users/benjaminjamal/BJsObsidianVault/01 PROJECTS/vault-standardization/scripts` | Includes `generate-schema-tree.py`, `test_generate_schema_tree.py`, and `fixtures/fileclass-schemas.json`. |
| SK-25 | Entry template script | `potential/vault/03 RESOURCES/Templates/Entry/scripts/entry.js` | `/Users/benjaminjamal/BJsObsidianVault/03 RESOURCES/Templates/Entry/scripts/entry.js` | Single file. Not run. |
| SK-26 | Card and lecture agent personas | `potential/agent-config/agents/card-writer.md`, `card-reviewer.md`, `auto-anki-cards.md`, `detailed-note-writer.md`, `lecture-writer.md` | `/Users/benjaminjamal/agent-config/agents/` (the five files named in the inventory) | Five single files. Not run. |
| SK-27 | Vault plugins (names) | `potential/vault/obsidian-plugins.md` (manifest list only) | `/Users/benjaminjamal/BJsObsidianVault/.obsidian/plugins/` | No plugin code copied. 52 plugin folders found, not "about 60+" as the inventory says. All 52 had a readable manifest.json. |
| SK-28 | Project AIEduc base view | `potential/vault/00 INBOX/AIEduc-FinalProj.base` | `/Users/benjaminjamal/BJsObsidianVault/00 INBOX/AIEduc-FinalProj.base` | Single file. |
| SK-29 | first-principles (vault) | `potential/vault/02 AREAS/Learning/.agents/skills/first-principles/` | `/Users/benjaminjamal/BJsObsidianVault/02 AREAS/Learning/.agents/skills/first-principles` | Whole folder, copied 2026-12-08. Work in progress: its `[uses]`/F-label rules conflict with `teach` (see vault handoff `102226-learning-agents-teach-redesign-handoff.md`). |
