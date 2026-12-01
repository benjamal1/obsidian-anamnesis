# Atomic-note fileClass audit (2026-12-01)

Question: is the vault's fileClass setup for atomic notes good enough for link to empty note, then atomic note, then Anki cards?

Paths: `Vault` = `~/BJsObsidianVault`. `FC` = `Vault/03 RESOURCES/Templates/Fileclasses/`. Everything here is read-only. Changes in section 5 are **proposals only**; nothing was edited.

## Short answer

Mostly yes. The `atomic` class already has the right bones: required `kind` with the eight kinds, `source` (via `note`), `status`, `note-author` (via `global`). Three real gaps:

1. No place to store card IDs or card state on an atomic note (`anki-ids` is not in any class; `Anki` is not bound to atomic notes).
2. No kind for dates or people, and two real notes already use a kind that is not allowed (`documentation`).
3. Most existing atomic notes (89 of 103) have no `kind` at all, so the kind-to-card routing has almost nothing to read yet.

Everything else (link state, who wrote it) can reuse fields that exist. No new field is needed for those.

---

## 1. Current schema

How classes stack: a note lists `fileClass: [global, note, atomic]`. `global` is set as the global class in `Vault/.obsidian/plugins/fileclass/data.json` (`globalFileClass: "global"`, `classFilesPath: "03 RESOURCES/Templates/Fileclasses/"`). Plugin is Fileclass 0.2.15 (`Vault/.obsidian/plugins/fileclass/manifest.json`).

| Class (file in `FC`) | Field | Type | Required | Allowed values |
|---|---|---|---|---|
| `global.md` | `title` | Input | yes | auto: kebab-case of title or file basename |
| | `date` | Date | yes | auto: today |
| | `type` | Select | yes | note, reading, transcript, log, action |
| | `note-author` | Multi | yes | me, agent, obsidian-web-clipper, pdf-extract-agent, autonotes |
| `note.md` | `type` | Select | yes | note |
| | `subtype` | Select | yes | class, meeting, seminar, youtube, paper, book, **atomic**, synthesis, working, reference, index, quick-research, thoughts, output, raw, podcast |
| | `source` | MultiInput | no | free text or wikilinks |
| | `status` | Multi | no | draft, needs-review, done, in-progress, blank, needs-anki, reviewed |
| | `tags` | MultiInput | yes | free |
| `atomic.md` | `subtype` | Select | yes | atomic |
| | `kind` | Select | yes | definition, claim, procedure, comparison, example, formula, diagram, question |
| `Anki.md` | `anki-status` | Multi | no | needs-anki, anki-made, anki-mature, needs-annotations, annotations-done, annotations-inprogress |

Notes on the table:

- `note.md` lists `reviewed` in its field values, but the generated schema comment lower in the same file omits it. The comment is stale (low impact).
- `anki-ids` is in no class file. The Learning atomic skill says so itself and tells the card agent to write it anyway (`Vault/02 AREAS/Learning/.agents/skills/atomic-notes/SKILL.md`, "Card handoff contract").
- `Anki` is not part of `note`/`atomic`. It is added by hand to source notes, for example `FPCV01-ImageFormationOverview.md` has `fileClass: [global, note, media, Anki]` and `anki-status: [needs-anki, annotations-inprogress]` (`Vault/02 AREAS/YoutubeCourses/ImageProcessingCVNotes/`). Only 7 notes in the vault have `anki-status`, none of them atomic (rg count, below).
- `createEntry` in `Vault/03 RESOURCES/Templates/Entry/scripts/` has no mention of Anki (rg found nothing), so new atomic notes will not get `Anki` automatically (inferred from the empty match).

---

## 2. Survey of real atomic notes

Method: `rg -l 'subtype: atomic'` over the vault, then parsed frontmatter. 106 files match; 103 have frontmatter with `type: note` (3 archived files in `01 PROJECTS/vault-standardization/` and `SessionLogs/` only quote the string and were skipped). Counts are from a throwaway script, so treat as accurate to a note or two.

### Where they live

| Folder | Notes | What they are |
|---|---|---|
| `02 AREAS/TeachingDocs/ENGN2912B/atomic/` | 55 | Agent-made teaching notes (C++ course) |
| `02 AREAS/TeachingDocs/archive/engn2912b-*` | 24 | Older versions of the same |
| `00 INBOX/` | 9 | Benjamin's hand-made notes, including `Image formation.md` |
| `Sorted/` | 6 | Includes the guide `WhatisanAtomicNote?.md` itself |
| `03 RESOURCES/Atomic Notes/` | 8 | Mixed, older |
| `03 RESOURCES/Reading/` | 1 | `DIKW hierarchy.md` |

### Fields filled

| Field | Result |
|---|---|
| `kind` | **14 of 103 set.** definition 8, documentation 2, procedure 2, question 1, empty 1. 89 have none. |
| `source` | About 97 of 103 present. ENGN notes use a wikilink to the lecture note (`[[02-dev-tools-and-git-workflow]]`). INBOX notes use `duck.ai`, `chatgpt` or a wikilink. |
| `status` | 14 set (done 9, needs-review 3, draft 2, plus formatting variants). 89 none. |
| `note-author` | 13 set (me 10, agent 3). The 55 ENGN notes have none. |
| `fileClass` list | Only the hand-made INBOX and Sorted notes carry `[global, note, atomic]`. ENGN notes have no `fileClass` line, so the plugin does not validate them. |
| `anki-ids` | 25 notes (the one ENGN note I opened has it). |
| `anki-status` | 0 |

Takeaway: the schema is only enforced on about 15 notes. The bulk of the "atomic" corpus is agent-made teaching notes that predate `kind`.

### `Image formation.md` (the pipeline's reference case)

Path: `Vault/00 INBOX/Image formation.md`.

```yaml
title: Image formation        # rule says kebab-case: image-formation
type: note
note-author: [me]
subtype: atomic
source: ["[[FPCV01-ImageFormationOverview]]"]
status: [done]
tags: [anki]                  # a workflow tag, not a topic tag
kind: definition
fileClass: [global, note, atomic]
```

Body: one sentence, 11 words, no H1, no example, no links. It is created by Benjamin (`note-author: me`), source link back to the exact note is present, kind is set. It meets the schema. Against the guide it is thin (no boundary, no example), but for a definition card that is fine.

### Naming against the rule

Rule: condensed PascalCase, hyphens between parts, small words dropped (`Vault/.agents/skills/bj-vault-standards/SKILL.md`, "Titles"). Also `title` property is lowercase kebab, H1 is a normal title.

| Examples | Verdict |
|---|---|
| `FDRCorrection`, `LatinRootforDoctor`, `SocraticQuestioning` | Follow the filename rule |
| `Image formation`, `Heavy Tailed Distribution`, `Digital phenotyping` | Spaces, sentence case. Break the rule |
| `git-add.md`, `cpp-three-year-cadence.md` | Lowercase kebab filenames with claim-style titles. Follow the skill's "informative title", not the filename rule |
| `Entity-relationship modeling represents database concepts.md` | Claim title as filename with spaces |

Three conventions are in use. The one the pipeline needs, a PascalCase name that carries sentence context such as `LimitationofPinholeCameras` or `PinholePurpose-ImageFormation` (from `FPCV01...md`), is the vault rule and is already followed by the pipeline's own alias examples. The existing note `Image formation.md` is the outlier.

### Body shape

| Shape | Seen in | Fit for cards |
|---|---|---|
| One sentence | `Image formation`, `ancillary`, `the design matrix cannot be inverted` | Best: one target |
| Pasted chat answer with headings (`LASSO`, `du`, `rsync`) | INBOX | Poor: several ideas, source wording |
| Callout `> [!abstract] <Kind>` + explanation + `## Boundaries` + `## Related`, about 120 to 250 words | ENGN notes, template in the Learning skill | Good: a "one answer" lead plus context |

---

## 3. Comparison with the pipeline and the skills

Sources compared: Brainstorm (`Vault/00 INBOX/Final Project Brainstorming.md`), the root atomic skill (`Vault/.agents/skills/atomic-notes/SKILL.md`), the Learning atomic skill (`Vault/02 AREAS/Learning/.agents/skills/atomic-notes/SKILL.md`), the guide (`Vault/Sorted/WhatisanAtomicNote?.md`, "Practical atomic-note subtypes"), and section (c) of `.agents/state/research/2026-12-01-human-vs-ai-roles.md`.

### Kinds across sources

| Kind | `atomic.md` | Brainstorm | Skills | Guide taxonomy | Card rule (note 08 §4, via roles file) |
|---|---|---|---|---|---|
| definition | yes | yes | yes | Definition (+ Concept) | 1 to 3 |
| claim | yes | yes | yes ("includes mechanisms") | Claim, Principle, Insight, Argument | 2 to 4 |
| procedure | yes | yes | yes | Procedure, Checklist, Heuristic | 1 per decision point |
| comparison | yes | yes | yes | Distinction | 2 |
| example | yes | yes | yes | Example, Case | 0 to 1 |
| formula | yes | yes | yes | none | 1 to 3 |
| diagram | yes | yes | yes | none | 0 (Image Occlusion recommended) |
| question | yes | yes | yes ("open, unanswered") | Question | **no row**. Learning skill: 0 until answered |
| dates / people | **no** | "Maybe add something for dates, people" | no | Evidence, Source extraction (not the same) | **no row** |
| documentation | **no** | no | no | Reference notes are `subtype: reference`, a different class | none |

Good news: the three vault sources agree on the same eight kinds, so there is no list conflict inside the vault. The guide's longer list collapses onto them (mapping in section 4).

### Conflicts and gaps

| # | Finding | Evidence | Matters for pipeline? |
|---|---|---|---|
| G1 | No kind for dates or people. | Brainstorm; none of the skills | Yes. He wants it. Short single-answer targets make good cards. |
| G2 | `documentation` is used as a kind but is not allowed. | `du.md`, `rsync.md` in INBOX | Low. Only a validation error. Shows a command-reference habit with no kind. |
| G3 | `question` has no card row. | note 08 §4 table; roles file section (c) | Medium. Already open question 4 in the roles file. |
| G4 | `kind` missing on 89 of 103. | survey | High if the agent routes by kind. Old notes would need a pass, new notes will have it (field is required). |
| G5 | No `anki-ids` field and `Anki` class not bound to atomic notes. | `atomic.md`, `note.md`, Learning skill | Yes. Card handoff writes a field the plugin does not know. |
| G6 | `anki-status` mixes two things. `needs-annotations`, `annotations-*` describe a **source** being read. `needs-anki`, `anki-made`, `anki-mature` describe **cards**. | `Anki.md` | Fine as is if used on the right note type: annotation values on sources, card values on atomic notes. |
| G7 | Link state (empty / drafted / reviewed) has no field. | none | Not needed. See below. |
| G8 | Who wrote it: field exists but ENGN notes leave it empty. | `global.md` `note-author`; survey | Covered for new notes since `note-author` is required in `global`. |
| G9 | `source` is optional and free text. It can hold `duck.ai`, so it does not guarantee a link to the exact source note. | `note.md`; INBOX notes | Yes. Pipeline needs the wikilink. |
| G10 | Two atomic skills with different rules. The root one puts notes in `00 INBOX/`, uses three recall questions, and says `status` on the source goes `in-progress`. The Learning one writes next to the source and keeps its own card contract. | both SKILL.md files | Medium. Not a fileClass issue, but the pipeline should say which one applies (inferred: the root one is the closer match to the wikilink flow, since it also wires `[[Filename|Normal Title]]` back into the source, step 8). |
| G11 | Filename conventions differ (section 2). | survey | Medium. The stub name that Benjamin writes in the wikilink becomes the filename, so the rule is applied by him, not the agent. |

### Link state, using fields that exist (G7)

Benjamin's flow: he writes `[[geometric relation]]`. Until a file exists, that is an "empty note" by definition (no file, no schema needed). After that:

| State | How to show it with current fields |
|---|---|
| Empty (unresolved link) | No file. Detectable from Obsidian's unresolved-links index. |
| Stub created | `status: blank` (already allowed) |
| Agent drafted | `status: draft`, `note-author: agent` |
| Benjamin read or rewrote it | `status: needs-review`, then `done` |
| Cards wanted | `status: needs-anki` or `anki-status: needs-anki` (pick one; see proposal 3) |
| Cards made | `anki-status: anki-made`, `anki-ids` filled |

`note-author` is a Multi, so `[agent, me]` can mean "drafted by agent, edited by me" (inferred use; the schema allows it).

---

## 4. Proposed kind list and card shapes (PROPOSAL)

Keep the eight, add one, and say how the guide's extra types fold in. Card counts come from note 08 §4 as quoted in the roles file section (c); the new row is my proposal and is marked (inferred).

| Kind | One-line definition | Card shape it implies |
|---|---|---|
| `definition` | What a term means, with its key boundary. | 1 to 3. Term Cloze, plus contrast with the nearest neighbour. |
| `claim` | A statement that something is true and why (includes mechanisms, principles, insights). | 2 to 4. One why-card per causal link, plus one new-case prediction. |
| `procedure` | Repeatable steps, with a trigger and a success check (includes command references, checklists). | 1 per decision point: next step, trigger, why the step exists. |
| `comparison` | How two or more things differ on named attributes. | 2. One per contrasting attribute. |
| `example` | A concrete case that makes an idea clear. | 0 to 1. Usually context for another card. |
| `formula` | A symbolic relation, with meaning and assumptions. | 1 to 3: meaning, direction, assumption. Calculations go to practice, not cards. |
| `diagram` | A figure or spatial structure. | 0 cards. Output "Image Occlusion recommended"; Benjamin makes it. |
| `question` | An open question not yet answered. | 0 until answered, then re-kind it. (Matches the Learning skill; needs a row added to the card table.) |
| `fact` **(new, proposed)** | A single dated, named or located item: a date, a person and what they did, a place. | (inferred) 1 sentence Cloze with the date or name as the answer. No split. |

Why one `fact` kind and not `date` plus `person`: both are one short answer and one card, so they share a shape. Splitting costs a kind and a card rule each. If people notes later need "why they matter" cards, split then.

Guide types not added (fold into the nine above):

| Guide type | Use kind |
|---|---|
| Concept, Model/framework | `definition` (or `claim` if it explains how it works) |
| Principle, Insight, Argument, Counterexample | `claim` |
| Distinction | `comparison` |
| Heuristic, Checklist, Pattern, Decision | `procedure` (Decision and Pattern are unlikely in class notes) |
| Case, Evidence, Source extraction | `example` or stay in the source note |
| Flashcard prompt | not a note; it is the card |

---

## 5. Minimal fileClass changes (PROPOSALS, none made)

Ordered by how much the pipeline depends on each.

| # | Change | File | Why |
|---|---|---|---|
| 1 | Add `fact` to the `kind` Select values. | `FC/atomic.md` | Covers dates and people (G1). One line. |
| 2 | Add `anki-ids` as a `MultiInput` field (not required). | `FC/Anki.md` | Gives the card handoff a real field (G5). |
| 3 | Bind `Anki` to atomic notes: `fileClass: [global, note, atomic, Anki]`. Use `anki-status` values `needs-anki`, `anki-made`, `anki-mature` on atomic notes; keep the three `annotations-*` values for source notes only. Pick `anki-status` over `status: needs-anki` as the one card-state field. | `FC/Anki.md` plus the `bj-vault-standards` / atomic skill step that sets `fileClass` | Card state lives in one place (G5, G6). `status: needs-anki` in `note.md` becomes redundant (inferred: it is the older way to say the same). |
| 4 | Make `source` required on `atomic`, with a wikilink to the exact source note (optionally with a heading, `[[Note#Heading]]`). | `FC/atomic.md` (add a `source` MultiInput with `required: true`) | Guarantees the link back (G9). **Caveat (inferred):** I did not check how the plugin merges a field defined in both `note` and `atomic`. Test with `fileclass.api.validate` on one note first. A cheaper option is no schema change and a rule in the atomic skill: "`source` must be a wikilink". |
| 5 | Use `status: blank` for stubs the agent creates from an unresolved link, `draft` once drafted. No schema change; add one sentence to the atomic skill. | atomic skill text | Link state without a new field (G7). |
| 6 | Decide about `documentation`: re-kind `du.md` and `rsync.md` to `procedure` rather than add a kind. | two INBOX notes (Benjamin's, so his call) | Clears G2 with no schema growth. |
| 7 | Optional housekeeping: add `reviewed` to the generated schema comment in `note.md`, and add a `question` row to the Anki card table. | `FC/note.md`, note 08 / `card-design.md` | Removes drift (G3). Not blocking. |

Not proposed (to keep this small): a link-state field, an author-role field, per-kind templates, a `person` and `date` pair, and backfilling `kind` on the 89 old notes. The ENGN teaching notes can keep working without `kind` if the card agent skips them until classified (inferred; the Learning skill's contract assumes `kind` is filled at creation, so a backfill is only needed if those notes should feed cards).

## 6. Decisions only Benjamin can make

1. Is `fact` the right name and scope, or does he want `person` and `date` separate?
2. Should `Image formation.md` be renamed to the filename rule (`ImageFormation`) and `title` set to kebab? Renaming the file will not break `[[Image formation]]` links if Obsidian updates them, but that is his vault.
3. For the card-state field: `anki-status` on atomic notes (proposal 3), or keep `status: needs-anki`?

## Sources read

- `Vault/03 RESOURCES/Templates/Fileclasses/{atomic,note,global,Anki}.md`, `fileclass.log` (tail)
- `Vault/.obsidian/plugins/fileclass/{manifest,data}.json`
- `Vault/00 INBOX/{Image formation,LASSO,du}.md`, `Final Project Brainstorming.md`
- `Vault/02 AREAS/TeachingDocs/ENGN2912B/atomic/git-add.md`
- `Vault/02 AREAS/YoutubeCourses/ImageProcessingCVNotes/FPCV01-ImageFormationOverview.md`
- `Vault/.agents/skills/atomic-notes/SKILL.md`, `Vault/.agents/skills/bj-vault-standards/SKILL.md`
- `Vault/02 AREAS/Learning/.agents/skills/atomic-notes/SKILL.md`
- `Vault/Sorted/WhatisanAtomicNote?.md`
- `Vault/01 PROJECTS/LearningHowtoLearn/Research/08-Writing Anki Cards for Understanding.md` (§4 table)
- `.agents/state/research/2026-12-01-human-vs-ai-roles.md` (section c)
