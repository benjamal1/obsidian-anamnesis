---
name: atomic-notes
description: Split a teaching, lecture, or source note into atomic notes (one reusable knowledge building block each) plus an ordered index note, ready for Anki card generation. Use when the user asks to atomize a note, make atomic notes, or prepare a note for cards.
argument-hint: "Which note should be split into atomic notes?"
---

# Atomic Notes

Turn one source or teaching note into **atomic notes** — each one self-contained knowledge building block — and an **index note** that keeps the original teaching order. The atomic notes are what the card maker reads; every card traces back to exactly one atomic note.

The definition, failure modes, and quality checks come from the vault note `WhatisanAtomicNote?.md` (vault root). Read it before the first split in a session. The card rules come from `../../../../../01 PROJECTS/LearningHowtoLearn/Research/08-Writing Anki Cards for Understanding.md` (relative to this skill directory).

## Rules

- **Atomic = one focus, complete enough context.** Not tiny, not one sentence. Keep a definition with its critical distinction and one example; a claim with its reasoning and qualifications; a procedure with preconditions and success check.
- **Not every chunk earns a note.** Logistics, repetition, asides, and low-value detail stay in the source note, which remains the full record.
- **Build up, don't only break down.** When the source leaves an idea incomplete (missing premise, unexplained step), flag it `needs context` rather than writing a fragment. Fill it only from a cited source, labelled as a teaching bridge.
- **Verify before teaching.** For every atomic-note claim, check the source passage itself and independently verify technical behavior against authoritative current documentation or a safe reproducible example. Do not promote an incorrect lecture statement to a reusable fact. Label conflicts or unsupported claims `needs context` rather than teaching them as true. Never use undefined behavior as a predictable demonstration.
- **Own words.** Never paste source text as the note body. Preserve attribution and uncertainty.
- **Frontmatter is truth.** Find, deduplicate, and link notes by frontmatter, never by folder. Folder placement is cosmetic: write where the user says, otherwise next to the source note.
- **No writes before approval.** Show the plan first; write only what the user approves.

## Workflow

### 1. Read and classify

Read the source note. For each candidate chunk decide: **atomic note**, **leave in source**, or **needs context**. Give each atomic candidate:

| Field | Content |
|---|---|
| Title | A claim ("An inner join keeps only rows with matching keys") or, for a definition, a precise noun phrase |
| Kind | definition · claim (includes mechanisms) · procedure · comparison · example · formula · diagram · question (open, unanswered) |
| Summary | One sentence; revise title and summary against each other |
| Source location | Heading, timestamp, slide, or page |
| Links | Real relationships to other candidates or existing notes (requires, causes, contrasts with, part of, applies to) |

### 2. Check for existing notes

Search frontmatter for `subtype: atomic` notes covering the same idea (title and summary similarity). If one exists, propose **link** or **merge into existing** instead of a duplicate. Never silently overwrite an existing note.

### 3. Run the quality tests on each candidate

- **Name:** can it be titled without "and"? If not, it is compound — split it.
- **Glance:** is it understandable at a glance?
- **Cut:** can anything be removed without hurting the idea?
- **Complete:** what must be added so it stands alone without the source?
- **Fragment:** is it a bare fact a reader can't use alone? Merge it or add context.
- **Copy:** is it the source's wording? Rewrite.

### 4. Draft the index note

One ordered list in teaching order (prerequisites first), each line a link plus how it relates to the next. This preserves the lesson sequence that splitting destroys.

### 5. Present the plan and stop

Show: the candidate table, items left in the source (one line each, with reason), `needs context` items with the specific missing piece, proposed merges/links with existing notes, and the index draft. Wait for approval or edits.

### 6. Write

Create every approved note with the vault's `bj-vault-standards` skill, which sets the frontmatter (`fileClass`, `title`, `date`, `note-author`) and validates the note:

- Atomic notes: `createEntry` with `type: "note"`, `subtype: "atomic"`, the path the user named (otherwise next to the source note), and the body from the template below.
- Index note: `createEntry` with `type: "note"`, `subtype: "index"` and the index template body.
- Then fill `kind` with the note's Kind (required by the `atomic` class) and `source` with `[[<Source note>]]` (leave `source` empty when there is no vault source record), and finish with the skill's validate step.

Then report: files created, files updated, items left out, open `needs context` questions, and any required fields still empty.

## Atomic note template

Body only; `bj-vault-standards` writes the frontmatter.

```markdown
# <Informative title>

> [!abstract] <Kind>
> <One-sentence answer, claim, or definition.>

<Explanation in own words — mechanism, reasoning, or steps as the kind requires.>

## Boundaries

<When it applies, when it doesn't, key assumptions.>

## Example

<One concrete example, if it clarifies.>

## Related

- [[<Note>]] — <relationship>
```

- Omit any section with nothing real to say.
- Math is always LaTeX: inline `$...$`, block `$$...$$`.
- Procedures use **Preconditions / Steps / Verify success / Failure modes** instead of Boundaries/Example.
- `anki-ids` is written onto the note when cards are made from it (see below), not when the note is first created.

## Index note template

Body only. Name the note `<Topic> — atomic index`.

```markdown
# <Topic> — atomic index

> [!info] Teaching order
> Read top to bottom; each note builds on the ones above it.

1. [[<Note A>]] — foundation
2. [[<Note B>]] — requires A; explains <link>
3. [[<Note C>]] — applies B to <case>

## Needs context

- <Idea> — missing <specific premise>; source <location>
```

## Card handoff contract

After the user approves the atomic notes and separately requests cards, hand off their full paths to the **local `anki` skill** (`../anki/SKILL.md`), which reads its modular references before drafting/publishing. Do not invoke `card-writer` or the global `auto-anki-cards` agent for this Learning workflow, or claim that an atomic note already produced cards. The skill follows `../../../../../01 PROJECTS/LearningHowtoLearn/Research/08-Writing Anki Cards for Understanding.md`:

- **Every card is Cloze.** Facts use sentence Cloze (`… is {{c1::distribution}}.`); why, contrast, and prediction cards use `Question? {{c1::1–2 sentence answer}}`, with **Must mention:** elements in `Extra`.
- Card count and mix by kind (definition 1–3, claim 2–4, procedure 1 per decision point, comparison 2, example 0–1, formula 1–3, diagram 0 → "Image Occlusion recommended", question 0 until it is answered).
- Each card ID is `<note-slug>.<prompt-slug>`, where `<note-slug>` is fixed from the note's title **the first time cards are made** and never changes after, even if the title is rewritten.
- After a successful card publish, and only when the user has authorized the source-note writeback, the card agent records IDs in that note's frontmatter (`anki-ids` is not a field of the `atomic` class; write it anyway):

  ```yaml
  anki-ids:
    - inner-join-matching-keys.def
    - inner-join-matching-keys.vs-left-join
  ```

- The local `anki` skill's copied deterministic companion writes a **reviewable CSV and SQLite drafts** to a verified existing output folder. With `anki_id` present, its CSV columns are `Text,Extra,Tags,GUID`; the GUID is **column four**, not the first Cloze field. The companion uses `#guid column:4`. Updating the same Anki note and preserving its schedule on re-import has **not** been verified by a real import; do not promise that behavior.
- The skill writes `anki-ids` on an atomic source only after a successful publish and with authorization for that source edit. Its `publish` operation does **not** import into Anki; `approve` marks a draft as approved in SQLite after explicit user approval but still does not import. Re-runs compare source objectives with drafts and reuse stable IDs for unchanged objectives; removed IDs must be reported, never silently deleted in Anki. Verify CSV existence, headers, row count, and any requested source writeback before reporting the handoff complete.
