# Component inventory: EDUC 1485 final project (2026-12-01)

Pipeline: **source → annotate → atomic notes → Anki cards**, adapted from [tuan3w/obsidian-vault-agent](https://github.com/tuan3w/obsidian-vault-agent) (MIT).

This file merges five slice inventories. Paths and evidence live in the slice files:

| Prefix | Slice file | Rows |
|---|---|---|
| ORG | `2026-12-01-inventory-vault-organization.md` | 28 |
| CAP | `2026-12-01-inventory-capture-and-notes.md` | 24 |
| REV | `2026-12-01-inventory-annotation-atomic-anki.md` | 26 |
| SK | `2026-12-01-inventory-skills-and-tooling.md` | 28 |
| UP | `2026-12-01-inventory-obsidian-vault-agent.md` | 28 |

`Suggest` is the agent's first guess for the Dec 3 deadline. Benjamin decides.

## 1. Source: material into the vault as Markdown

| IDs | Component | Status | Suggest |
| --- | --- | --- | --- |
| SK-7, CAP-13 | `pdf-intelligence` (PDF or slides to reading note) | working, CLI not run this session | Now |
| SK-12, CAP-11 | `detailed-notes` (lecture transcript to notes, coverage audit) | working | Now |
| CAP-15, CAP-16 | BookOrbit export (EPUB to Markdown, PDFs kept) | working, 18 readings | Later (or now as optional extension) |
| SK-10, CAP-19 | `youtube-summarizer` | working | Now |
| SK-13, CAP-12 | `lecture-transcript-slide-matcher` | partial | Now |
| CAP-20 | Canvas readings download | working | Later&#32; |
| UP-5, UP-6, UP-8, UP-10 | Upstream `/lecture`, `/course`, `/book-analyzer`, `/youtube` | partial | Later |
| CAP-14 | Book to ordered reading notes (FPCV01-30) | working | Later |

## 2. Annotate: Benjamin marks what matters

| IDs | Component | Status | Suggest |
|---|---|---|---|
| CAP-16, REV-18 | Highlights embedded as `==highlight==`, comments as footnotes | working, 157 highlights | Now |
| REV-17 | In-line annotation with `%%` comments answered by agent | working, used once | Now |
| Nov 28 note | Annotation categories: definition, claim, procedure, comparison, example, formula, diagram, question (audit: dates, people) | idea | Now |
| UP-2 | Upstream `/process` recall questions before extraction | working upstream | Now |
| REV-16 | One `==highlight==` per section convention | working | Now |
| UP-27 | Upstream has no annotation format | gap | Now (this is the project's gap to fill) |
| CAP-18 | KOReader Kindle highlight sync | idea | Later |

## 3. Atomic notes: built from annotations

| IDs | Component | Status | Suggest |
|---|---|---|---|
| REV-8, SK-21 | `atomic-notes` skill (splits by kind, index note, approval before writes) | partial, not piloted | Now |
| UP-1, UP-9 | Upstream `/process` and concept-extractor (dedupe against vault) | working upstream | Now |
| UP-16, UP-18 | Upstream Term template and `create-note.py` | working upstream | Now |
| SK-20, ORG-13, ORG-14 | `bj-vault-standards` (frontmatter, titles, tags) | working | Now |
| ORG-2, ORG-3 | Fileclass library incl. `atomic` class | working | Now |
| REV-9 | `WhatisanAtomicNote?.md` (atomic-notes depends on it) | missing | Now (find or rewrite) |
| UP-13 | Upstream CLAUDE.md conventions | working upstream | Later (vault already has its own) |

## 4. Anki cards: built from atomic notes

| IDs | Component | Status | Suggest |
|---|---|---|---|
| REV-1, SK-2 | Vault `anki` skill (cloze drafts, CSV + SQLite, manual import) | partial, not piloted | Now |
| REV-2, SK-3 | `cloze_store.py` (validate + publish) | working; vault copy diverged | Now |
| REV-10, REV-11 | Research notes 03 and 08 (card rules, cards per atomic kind) | working guidance | Now |
| REV-3, REV-4 | `anki_push.py` and AnkiConnect helpers (two copies) | partial, not run | Now or Later |
| REV-5, REV-6, SK-26 | `auto-anki-cards`, `card-writer` agents | spec only | Later |
| REV-24 | `language-anki` genanki + AnkiConnect pattern | working | Later (reference) |
| UP-14, UP-26 | Upstream Anki support: marker only, no exporter | gap | Now (this is the project's gap to fill) |

## 5. Review and engagement

| IDs | Component | Status | Suggest |
|---|---|---|---|
| REV-25 | Quiz agent on notes (Nov 17 idea) | idea | Later |
| UP-3, UP-4 | Upstream `/recall` (interleaving, surprise connections) | working upstream | Later |
| REV-13 | FSRS stats as prioritization signal | idea | Later |
| REV-20, REV-21, REV-22 | `teach`, mastery ladders, `feynman` | partial / working | Later |
| REV-19 | Random Review plugin | installed | Later |

## 6. Organize and enforce

| IDs | Component | Status | Suggest |
|---|---|---|---|
| ORG-7 | Fileclass validation (manual call) | working | Now |
| UP-19, UP-20, UP-21 | Upstream hooks: validate frontmatter, protect templates, protect `.obsidian` | working upstream | Now or Later |
| ORG-9, SK-28 | Bases dashboards incl. `AIEduc-FinalProj.base` | working | Now (demo view) |
| ORG-12 | `designed-experience/*` tag tree | working | Now (presentation example) |
| REV-15 | `needs-anki` status | partial | Now |
| ORG-10, ORG-18, ORG-21, ORG-26 | Schema.base, inbox triage rule, frontmatter automation, comment agent | idea | Later |

## 7. Capture: AutoNotes (optional integration)

| IDs | Component | Status | Suggest |
|---|---|---|---|
| CAP-1, CAP-2 | AutoNotes CLI and queue (voice memo to transcript to note) | working | Later (optional source adapter) |
| CAP-5, CAP-6 | `autonotes import`, `collect` (PRs #51, #53, merge status unknown) | partial | Later |
| CAP-9, CAP-10 | Class-note writer prompt from transcript + readings | working, manual | Later |
| CAP-23, CAP-24 | `autonotes-intake`; four writers skip `entry.js` | idea / partial | Later |

## Conflicts to settle before building

1. **Property case:** archived RULES.md says snake_case; live notes use kebab-case (ORG-15).
2. **Duplicate code:** `cloze_store.py` vault copy diverged from agent-config (REV-2); `anki_push.py` has two copies (REV-3, REV-4).
3. **Missing dependency:** `atomic-notes` reads `WhatisanAtomicNote?.md`, not found (REV-9).
4. **Upstream hook paths:** plugin `hooks.json` and `/init` scaffold both register hooks (UP-25).
5. **Nov 17 vs Nov 28:** Nov 17 doubted agent-made cards; Nov 28 pipeline answers it because Benjamin's annotations decide what matters.
