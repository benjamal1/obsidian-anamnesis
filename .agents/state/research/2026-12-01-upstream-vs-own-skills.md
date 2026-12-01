# Upstream (tuan3w/obsidian-vault-agent) vs Benjamin's own skills, by stage

Date: 2026-12-01. Read-only comparison. No vault or config files changed.

## Sources read

Upstream (raw files on `main`, fetched to a temp dir): `skills/process`, `recall`, `synthesize`, `vault-graph` (SKILL, `agents/graph-analyst.md`, `scripts/analyze_vault_graph.py` missing-links block), `youtube` (SKILL + `video-noter`), `lecture` (SKILL + `lecture-noter`), `course` (SKILL + `course-noter`), `book-analyzer` (SKILL + `concept-extractor`), `agents/vault-{writer,editor,researcher}.md`, `hooks/*` (all five), `scripts/create-note.py`, `skills/init/scaffold/CLAUDE.md`, templates `Term.md`, `Note extraction.md`, `Create Anki card.md`.
Base URL: `https://raw.githubusercontent.com/tuan3w/obsidian-vault-agent/main/`. I cite upstream as `up:<path>`.

His: `~/BJsObsidianVault/.agents/skills/{atomic-notes,bj-vault-standards,note-taking-system}/SKILL.md` (cited `vault:`), `~/BJsObsidianVault/02 AREAS/Learning/.agents/skills/{anki,teach,atomic-notes}` (cited `learning:`), `~/agent-config/skills/{detailed-notes,active-teaching}/SKILL.md` and `scripts/cloze_store.py` (cited `cfg:`).

## Facts that change the picture

1. **There are two different `atomic-notes` skills.** `vault:.agents/skills/atomic-notes/SKILL.md` (64 lines) is a close adaptation of upstream `/process`: same three questions, same EXISTING/NEW/SKIP table, same "plan, approve, write" flow, plus `importance-criteria.md`, PREREQUISITE and DEFER classes. `learning:atomic-notes/SKILL.md` is a different design: card-first, with a six-test quality check, an ordered index note, and a handoff to `anki`. The two disagree on what an atomic note is for (idea you chose vs. building block that becomes cards), where it is written (`00 INBOX/` vs next to the source), and what the body looks like.
2. **`WhatisanAtomicNote?.md` is not missing. It is at the wrong path.** `learning:atomic-notes/SKILL.md` line 11 says "vault root". The file is at `~/BJsObsidianVault/Sorted/WhatisanAtomicNote?.md`. The other dependency, `01 PROJECTS/LearningHowtoLearn/Research/08-Writing Anki Cards for Understanding.md`, exists. Fix the path, not the content.
3. **`cloze_store.py` copies differ in three real ways** (diff of `cfg:scripts/cloze_store.py` vs `learning:anki/scripts/cloze_store.py`): the agent-config copy claims GUID re-import "keeps its schedule" (the vault copy says this is unverified); it has a built-in `BASE_TEMPLATE` frontmatter fallback (the vault copy refuses to create `Anki.md` without an approved `--template`); and the fallback frontmatter has no `fileClass` or `title`. The vault copy is the honest, safer one.
4. **`note-taking-system` is a generic third-party skill** (footer links to `mohitagw15856.github.io/pm-claude-skills`). It is not tied to his vault, schema, or pipeline. It tells you to "keep it simple" and has no gates.
5. **Upstream has no card-quality logic at all.** Its "Anki" support is a tag (`#all-anki`) and an anchor (`[ ](#anki-card)`) inside note bodies (`up:skills/init/scaffold/templates/Term.md`, `up:agents/vault-writer.md`). `Create Anki card.md` is a 6-line template stub. Cards come from an external plugin that exports the whole note.

## Link suggestion: what upstream actually does

Searched all fetched files for suggest/link patterns. Result:

- **No hook, script, or tool suggests wikilinks while you write.** The five hooks (`up:hooks/hooks.json`) do: protect `templates/`, protect `.obsidian/`, validate frontmatter after Write, and re-inject `CLAUDE.md` after compaction. None touch links. `validate-frontmatter.sh` is warn-only: every branch ends `exit 0`, so it never blocks.
- Link suggestion is **a prompt instruction**: `up:skills/init/scaffold/CLAUDE.md` lines 165-170 and 193 ("When reading a note, notice concepts that could link...", "ALWAYS suggest wikilinks"); `up:skills/lecture/agents/lecture-noter.md` line 146 and `up:skills/youtube/agents/video-noter.md` line 41 (agent is told the vault's domains and to suggest cross-domain links). These work only while the agent is generating a source note, and quality depends on the model's guess; the agent does not search the vault first.
- The only grounded linking happens in `/process` Stage 4 (grep the vault for each of 5 to 12 candidate concepts, classify EXISTING/NEW) and Stage 7 (insert inline links to the exact filename stem). That is link suggestion at atomization time, not while writing.
- `vault-graph` "missing_links" means **dangling links** (wikilinks to files that do not exist; `analyze_vault_graph.py` "phantom" nodes, lines 254-258). Real "suggested new connections" are produced by the LLM agent reading the JSON (`up:skills/vault-graph/agents/graph-analyst.md` line 27, 70). The script has no similarity step.
- `/recall` "surprise connection" is a keyword grep across two domain folders plus a check that no wikilink exists (`up:skills/recall/SKILL.md`, Stage 1c). Cheap and real, but keyword-only.

## Per-stage comparison

Verdict key: TAKE upstream, KEEP his, MERGE, BUILD new.

### 1. Source (class material or video to vault note)

| Upstream piece | His piece | Stronger and why | Verdict |
|---|---|---|---|
| `up:skills/youtube` + `video-noter`: fetch transcript, agent writes a Feynman-style summary by theme, sets `processing_status: inbox`, checks duplicates by title (Stage 3). `lecture`, `course`, `book-analyzer` add slide frames, course crawl, parallel chapter agents, and a Stage 4.6 completeness gate (`up:skills/book-analyzer/SKILL.md` line 275). | `cfg:skills/detailed-notes`: reconstructs the whole lecture, no summarizing. Ledger of instructional units with IDs, a two-pass audit (coverage accounting plus semantic reread), honest `verified/partially_verified/unverified`, strips provenance comments, ADHD formatting rules. | **His, clearly.** Upstream deliberately distills ("organized by theme, not timestamp", "reader could skip the lecture"), which silently drops content he may be quizzed on. His has a measurable coverage gate. Upstream is stronger only on non-transcript media: PDF slide extraction (`course/scripts/extract_pdf_slides.py`), EPUB/PDF books, course crawling, plus the fetch scripts. | **Keep his** `detailed-notes` as the source stage. **Adapt** upstream extraction scripts (`fetch_youtube.py`, `extract_pdf_slides.py`) only where his `fetch_youtube_transcript.py` does not cover the input. |
| `up:agents/vault-writer.md` / `scripts/create-note.py`: create notes with `(Type) Title.md` names, `id` timestamp frontmatter. | `vault:bj-vault-standards`: `createEntry` via Obsidian CLI, Fileclass validation, three title forms, tag tree rules. | His. Schema-validated and matches the live vault. Upstream conventions (`(Type)` prefixes, `processing_status`, inline tags) conflict with his. | **Keep his.** Skip upstream naming and frontmatter. |

### 2. Annotate (he links words in the source; each link target becomes a note)

| Upstream piece | His piece | Stronger and why | Verdict |
|---|---|---|---|
| `up:skills/process` Stage 3 + Stage 7: three desirable-difficulty questions before extraction, then inline links added to the source "where concepts are first mentioned". Agent does the annotating. | Annotation is his own manual act (project design). `vault:atomic-notes` Step 8 and `bj-vault-standards` "Links" rule: link on words already in the sentence, first mention only, verify the target exists with `find`. | Different roles. Upstream makes the agent annotate; he wants the human to. His link rule is stronger on style (prose reads the same with or without the link). Upstream's Q1-Q3 are the best idea here: they make the human generate before the agent extracts (generation effect, `up:skills/process` Purpose). His root `atomic-notes` already adopted them. | **Keep his** (human annotates, link rules). **Merge** Q1-Q3 into the annotate step as the prompt that precedes or follows his annotation. Wikilinks he made become the extraction candidates instead of an agent-guessed list. |
| (none) | (none) | Neither handles "he annotated, now read the annotations". | **Build new:** a step that reads the wikilinks he placed in the source and treats each unresolved target as a candidate note. |

### 3. Atomic notes (what goes in each, and how to split)

| Upstream piece | His piece | Stronger and why | Verdict |
|---|---|---|---|
| `up:skills/process` Stages 4-6 and `up:skills/book-analyzer/agents/concept-extractor.md`: classify EXISTING/NEW TERM/NEW NOTE/SKIP, 5-12 candidates (5-15 per book), search the vault first, extract only reusable concepts, plan then approve, quality gate: lead with insight, one concrete example, cross-domain link, "cut 20%". Term notes are bullet lists. | `learning:atomic-notes`: six tests (name without "and", glance, cut, complete, fragment, copy), kinds (definition, claim, procedure, comparison, example, formula, diagram, question), `needs context` flag instead of fragments, claim verification against source and docs, index note preserving teaching order, no write before approval, card-count guidance per kind. `vault:atomic-notes`: importance criteria, PREREQUISITE and DEFER classes, criteria-update step with approval. | **His, on splitting.** Upstream has no split test beyond "is it reusable" and "too broad". His tests directly target Anki failure modes (compound answers, bare facts). His `kind` taxonomy answers "what goes in each note". His index note fixes the order that splitting destroys. Upstream wins on two things: Q1-Q3 as the selection signal, and its explicit cross-domain-match search before creating. His root skill already has both. | **Merge into one skill.** Base: `learning:atomic-notes` (tests, kinds, index, handoff). Fold in from `vault:atomic-notes`: Q1-Q3, importance criteria, PREREQUISITE and DEFER, criteria update. Drop the duplicate. |
| Upstream note body: bullets, `[ ](#anki-card)` anchor, `🏷️Tags` line. | Atomic template: callout with one-sentence answer, explanation, Boundaries, Example, Related. Math as LaTeX. | His. Boundaries and one-sentence answer feed card writing. Upstream body has no field that tells a card writer what the single testable claim is. | **Keep his.** Skip upstream body format. |
| `up:agents/vault-writer.md`: create-only agent that never edits. `vault-editor.md`: edit-only, never touches `id`/`created_date`. | `vault:atomic-notes` Rules: nothing written before approval. | Upstream's tool-separated agents are a cheap safety pattern. His approval gate is the stronger rule. | **Adapt** the create-only / edit-only split as a permission idea. |

### 4. Anki (atomic note to card)

| Upstream piece | His piece | Stronger and why | Verdict |
|---|---|---|---|
| `#all-anki` tag + `[ ](#anki-card)` anchor; `Create Anki card.md` stub. No card rules. | `learning:anki`: Cloze only, one target per card, scope and routing (what is a card vs. practice vs. visual), source-grounded check, draft CSV plus SQLite ledger, explicit review, approve, import as separate actions, stable `<note-slug>.<prompt-slug>` IDs, `anki-ids` writeback only with approval. `cfg:scripts/cloze_store.py` validates and publishes. | **His, by a wide margin.** Upstream exports whole notes, which breaks the atomic-card principle. His has the learning-science rules (08-Writing Anki Cards for Understanding.md) and deterministic validation. | **Keep his.** Skip upstream's Anki anchor. |
| (none) | `cfg:active-teaching` step 3 pushes cards straight to Anki; `learning:anki` refuses to import. | Policy conflict in his own system. | **Fix:** pick one (the approval-first rule is safer, and matches the project's "agent drafts, human approves" design). |

### 5. Connections and links

| Upstream piece | His piece | Stronger and why | Verdict |
|---|---|---|---|
| `up:skills/vault-graph` + `analyze_vault_graph.py` (NetworkX: PageRank, betweenness, orphans, dead ends, clusters, dangling links) + `graph-analyst` (max 5 findings, concrete "Link X to Y because Z", warns against over-linking and within-domain bias). | `vault:atomic-notes` Step 4 vault scan and `learning:atomic-notes` Step 2 (frontmatter dedup, "link or merge"). `bj-vault-standards` Links rules. Nothing graph-wide. | **Upstream.** Real graph metrics plus an interpretation prompt with good guardrails. It reads wikilinks, not frontmatter or tags, so it works on his vault only if note parsing is checked (it assumes `type:` frontmatter and `notes/`; line 66 `parse_note`, inferred from the vault-graph SKILL context block, not verified against his vault). | **Adapt:** keep the script and analyst prompt, re-point the parser at his frontmatter and folders. |
| Link suggestion while writing: prompt instruction only (see section above). `vault-editor` "Add Wikilinks": grep, verify exact filename, don't over-link. | `bj-vault-standards` link rules; `atomic-notes` Step 8 inserts links on first mention. | **Neither is strong.** Upstream's is a reminder, not a mechanism. His inserts links only at atomization. | **Build new:** a suggest-links pass for a draft note (see "Build new" below). Borrow `vault-editor`'s verify-before-link rule and `graph-analyst`'s anti-over-linking rule. |

### 6. Synthesis

| Upstream piece | His piece | Stronger and why | Verdict |
|---|---|---|---|
| `up:skills/synthesize`: parallel search on topic plus synonyms, read up to 20 notes (own Thoughts first), output with Key insights, Cross-domain table, Agreements, Tensions, Gaps; then 3-4 challenge questions anchored in his own notes, waits for answers; never writes a Thought for him; refuses to invent tension. | `cfg:active-teaching` end-of-session synthesis test (Bloom-style questions, 80% threshold). `learning:teach` checkpoint explain/apply questions. Neither synthesizes across notes. | **Upstream.** The tensions section and the challenge-questions rule ("do not soften", "if no tension, say so") are the best content in the repo and have no equivalent in his set. His synthesis questions test one lesson, not the vault. | **Take upstream** `synthesize`, adapt: replace `(Type)` filename rules and `processing_status` search with his `type`/`subtype: atomic` frontmatter. Keep its "don't write the Thought for the user" rule. |

### 7. Recall

| Upstream piece | His piece | Stronger and why | Verdict |
|---|---|---|---|
| `up:skills/recall`: title-only prompt, answer first, then reveal; queue of notes older than 14 days, domains interleaved (at least 3 folders), inbox triage, surprise connection. No scoring, no stored schedule: "spacing" is a date filter on `updated_date`. Rank uses `processing_status`. | Anki itself (real spaced repetition with a scheduler) plus `learning:teach/CHECKPOINT-FORMAT.md` (rubric stated before the question, explain/apply/contrast/analyze, pass or "not yet, name the missing element", results to `MAP.md`) and `cfg:active-teaching` mastery ladder and prerequisite probing. | **His, for retention and mastery evidence.** Upstream's spacing is approximate and it grades nothing; Anki has the real scheduler, and checkpoints test explanation and transfer, which Anki cards do not. **Upstream, for one thing:** note-level resurfacing (reread a stale note, update it) and the unlinked-cross-domain surprise. Those serve the vault, not memory. | **Keep his** for recall. **Adapt** upstream `recall` stages 1c and note-update prompt as an optional "vault review" mode. Skip its queue and scoring as a memory tool. |

### 8. Organize and validate

| Upstream piece | His piece | Stronger and why | Verdict |
|---|---|---|---|
| Hooks: protect `templates/` and `.obsidian/` (blocking, exit 2), warn-only frontmatter check, `on-compact.sh` re-injects `CLAUDE.md` after compaction. `vault-graph` orphans and phantom links. | `vault:bj-vault-standards`: Fileclass `validate` returns `[]` or you list remaining fields; three title forms; topic tag tree with a retag approval; `teach/scripts/check_teaching_workspace.py`. `vault:note-taking-system` is generic advice. | **His for validation** (schema-bound, checked by tool, not by warning). **Upstream for guard rails:** `.obsidian/` and `templates/` protection and compaction re-injection are cheap and his set has neither. Upstream's frontmatter hook would reject his notes (requires `id`, `created_date`, `updated_date`, fixed `type` list); do not copy it as is. `note-taking-system` adds nothing his vault standard does not. | **Keep his** validation. **Adapt** `protect-obsidian.sh`, `protect-templates.sh`, and `on-compact.sh` (point at his `Templates/Fileclasses/` and AGENTS/CLAUDE file). **Skip** `validate-frontmatter.sh`. |

## Does the evidence support his belief about upstream?

| Belief | Verdict | Evidence |
|---|---|---|
| Strong at **synthesis** | **Confirmed.** | `up:skills/synthesize`: tension surfacing, own-notes-first reading, challenge questions that wait for answers, no fake contradictions. Nothing in his set matches it. |
| Strong at **recall** | **Partly.** Good pedagogy, weak mechanism. | Title-first prompt and domain interleaving are sound (`up:skills/recall` Execution_Policy). But "spacing" is `updated_date` older than 14 days, there is no scoring, and the "today" date is hard-coded to 2026-03-20 in Stage 1a. Anki and his checkpoint already do the memory work better. Its value is note upkeep and the surprise pairing. |
| Strong at **connections** | **Partly.** Strong at analysis, weak at making links. | `vault-graph` is real graph math with a good analyst prompt. But the "suggested connections" come from an LLM reading JSON; the script only finds dangling links, orphans, and centrality. Per-note linking is a keyword grep (`recall` 1c, `process` Stage 4). |
| Strong at **suggesting hyperlinks while writing** | **Not supported.** | No hook or tool does it. It is a one-line "ALWAYS suggest wikilinks" instruction in `CLAUDE.md` and in the video and lecture note-writer prompts, and the agent is not told to search the vault before suggesting. The real linking happens at `/process` time, once, after the source exists. |

What upstream is actually strong at, which he did not name: **the human-generates-first discipline** (Q1-Q3 before extraction, "never write Thoughts for the user", "never auto-process"), the Stage 4.6 style verify-before-continue gates in `book-analyzer`, and the cheap hook guard rails.

## Summary lists

### Upstream: adopt as-is
- `skills/synthesize` (after swapping filename and frontmatter assumptions, see "adapt"). Logic and challenge-question rules stay unchanged.
- `skills/vault-graph/scripts/analyze_vault_graph.py` and `agents/graph-analyst.md` prompt text (constraints and failure modes). Needs `uv` and NetworkX.
- Hook scripts `protect-obsidian.sh` and `protect-templates.sh` (path edits only).

### Upstream: adapt
- `process` Q1-Q3 and Stage 4 cross-domain scan: already folded into `vault:atomic-notes`; keep in the merged skill.
- `synthesize`: change search to his frontmatter (`type`, `subtype`), links to his `[[Filename|words]]` form, outputs to his schema; drop `(Type)` prefix and `processing_status`.
- `vault-graph`: re-point `parse_note` and folder assumptions.
- `recall`: use only stage 1c (unlinked pair) and the note-update prompt as a "vault review" mode; remove the hard-coded date.
- `on-compact.sh`: re-inject his standards file instead of `CLAUDE.md`.
- `vault-writer` (create-only) / `vault-editor` (edit-only, protected fields) as permission patterns.
- `youtube`/`course`/`book-analyzer` extraction scripts for non-transcript inputs.

### Upstream: skip
- `validate-frontmatter.sh` (wrong schema, warn-only).
- `(Type) Title.md` naming, `processing_status`, inline `🏷️Tags` line, `[ ](#anki-card)` and `#all-anki` (conflict with his Fileclass schema, kebab tags, and Cloze-only cards).
- `create-note.py` and `Term.md` / `Note extraction.md` / `Create Anki card.md` templates.
- Upstream summarizing source-note agents (`lecture-noter`, `video-noter`, `course-noter`) as the source stage.
- `recall` queue as a memory scheduler.

### His: keep
- `detailed-notes` (source), `learning:atomic-notes` core (split tests, kinds, index), `learning:anki` and its references, `bj-vault-standards`, `teach` checkpoint and workspace checker, `active-teaching` mastery ladder and prerequisite probing.

### His: fix
1. **Two `atomic-notes` skills.** Merge into the Learning version, bringing Q1-Q3, `importance-criteria.md`, PREREQUISITE and DEFER, and the criteria-update step. Decide one output folder rule (`00 INBOX/` vs next to source) and delete the other file.
2. **Broken path.** `learning:atomic-notes` line 11 points at vault root; the file is `Sorted/WhatisanAtomicNote?.md`. Also decide whether the `?` in the filename is worth keeping.
3. **`cloze_store.py` divergence.** Keep the vault copy's claims (re-import behavior unverified, no frontmatter fallback). Update `cfg:scripts/cloze_store.py` to match it, or make the vault copy a symlink or sync step. The agent-config copy's "keeps its schedule" claim has not been tested.
4. **Frontmatter conventions.** `learning:atomic-notes` writes `fileClass`, `title`, `note-author`; the `cloze_store.py` fallback template has none of these and `anki-ids` is not in the `atomic` class; `teach` says not to add `schema-version`; `bj-vault-standards` requires Fileclass validation. Pick the Fileclass schema as the single source of truth, add `anki-ids` to the class or stop writing it, remove the fallback.
5. **Anki policy conflict.** `active-teaching` pushes cards straight to Anki; `learning:anki` forbids import without approval. Choose one.
6. **`note-taking-system`.** Third-party generic skill with no vault fit; remove or replace by `bj-vault-standards`.
7. **Atomic template placement.** `vault:atomic-notes` says "Leave the H1 out of the body" (because `createEntry` writes it) while `learning:atomic-notes` template starts with `# <Informative title>`. Make them agree.

### Build new
- **Annotation reader:** takes the source note after he adds wikilinks, lists unresolved targets as candidate atomic notes, checks each for an existing note, and feeds the atomic-notes plan step.
- **Link-suggest pass for a draft:** for a given note, search the vault (title, H1, body, tags) for the same idea under other wording, propose `[[Filename|words]]` on existing phrases, verify the target exists, cap suggestions, and never write without approval. Borrow upstream's anti-over-linking and cross-domain priority rules. (Inferred: this is the one upstream strength that really is not built, so it is the highest-value new piece for the project.)
- **Atomic-note to card bridge check:** before `anki`, a lint that each atomic note has a one-sentence answer line and a `kind`, so card count rules can run deterministically.
