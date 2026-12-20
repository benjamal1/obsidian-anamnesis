# Anamnesis: first full build

**Date**: 2026-12-15
**Status**: Implemented (first build), open edge cases listed below
**Author**: Benjamin Jamal, AI-assisted
**Branch**: `feat/annotation-plugin`
**Inputs**: `2026-12-15-project-goal.md` (source of truth, features 4.0 to 4.5, 4.3a, 4.4a), `2026-12-15-build-brief.md` (order of work, limits, demo), `2026-12-15-user-workflow.md` (reader actions), research `../research/2026-12-15-*.md`.

## Overview

Turn the `aieduc-annotate` plugin into the Anamnesis: while Benjamin reads a Source note in Obsidian, his `[[term]]%%kind%%` marks become named Atomic notes with filled properties and Anki cards in the `Anamnesis` deck, his `%% question %%` comments get answers in a side panel (Explain or Guess first), selected text gets typed connection options, and a next-day recall card plus Anki stats bring missed ideas back. The pipeline skills the agent follows ship inside the plugin.

## Motivation

### Current State

The plugin has two manual commands and one agent call (`obsidian-plugin/src/main.ts`):

```ts
// Link as atomic note: selection -> [[text]], no file created
editor.replaceRange(`[[${v.text}]]`, from, to);
// Rename link with agent: one omp call returns a name, link becomes [[Name|text]]
const out = await runAgent(ompPath, model, buildPrompt({ text, context, title }), cwd, onChild);
```

The prompt sends title, link text and paragraph only. No kinds, no notes, no cards, no panel, no vault check. Features 4.2 to 4.4 exist only in the Dec 2 video prototype (`dev/prototypes/live-anamnesis/`). The test harness (`scripts/click-test.ts`) drives Obsidian through the `obsidian` CLI, which talks to whichever Obsidian is running, including Benjamin's real vault.

This creates problems:

1. **Every step after the mark is manual.** Naming, note writing, properties and cards each need a command or a separate agent session. Start-up cost is what stops him (goal section 1).
2. **Cards are inconsistent.** Card rules live in three copies with conflicting update rules; none checks `reps` before an update (card plan, "Conflicts").
3. **Questions get answers that do the thinking for him.** Explain-only answers raise practice and cut unaided performance (Bastani 2025, answer-skill decision).
4. **Recall never happens.** Nothing schedules a recall or reads Anki to find what he forgot.
5. **Testing can touch his real vault.** The CLI harness has no isolation.

### Desired State

```
reader types  [[social determination of technology]]%%definition%%   and keeps reading
plugin        [[SocialDeterminationTechnology|social determination of technology]]%%definition%%
              03 RESOURCES/Atomic Notes/SocialDeterminationTechnology.md  (fileClass [global, note, atomic, Anki], kind, source, quote)
              Anki: Anamnesis::EDUC1485, 1-3 Cloze cards, tags Anamnesis, anamnesis::src::..., anamnesis::kind::definition
              Notice "Pushed 2 cards" with Undo (8 s)
```

## Research Findings

### Probes run for this spec (2026-12-15)

| Probe | Result | Implication |
|---|---|---|
| `omp -p --output-schema '{...}' --no-tools` with Haiku 5.5 | JSON on stdout, 5.3 s cold | Structured agent replies need no parsing heuristics |
| `omp -p --mode json` | `message_update` events with `text_delta`; 3-line answer in 1.1 s | Panel answers can stream |
| Default omp system prompt | ~5.9k cached tokens per call | Pass the skill text as `--system-prompt` instead |
| AnkiConnect `apiReflect` | v6 has `setDueDate`, `cardsInfo`, `getReviewsOfCards`, `deleteNotes`, `canAddNotesWithErrorDetail`, `guiAnswerCard` | Recall due tomorrow and stats are possible as planned |
| AnkiConnect `findNotes tag:anamnesis*` | `[]` | Baseline: no Anamnesis notes in his collection |
| Obsidian with `--user-data-dir=/tmp/ob-anamnesis --remote-debugging-port=9333` and a pre-written `obsidian.json` | Opens only the test vault, community plugins load | Live tests and the demo run in an isolated Obsidian that cannot see his vault |
| commentd | Running on 8779 from `~/.agents/skills/show-me/commentd`, store `~/.cache/bj-workspace`, keyed by page file name only | The review page gets its own commentd on a free port with `data-port`, so `index.html` comments do not mix with other pages |

### Prior research (summaries; details in the research files)

| Topic | Key finding | Implication | File |
|---|---|---|---|
| Annotation system | System C: everything is a link with a Kind label; questions are comments | One parser for `[[x]]%%kind%%`, `[[x]]`, `%% q %%`, footnotes | annotation-system-design |
| Properties | Plugin computes exact fields; agent guesses authors, channel, dates, type; reader confirms | Two-step fill: code write, then panel confirm for guesses | fileclass-property-filling |
| Cards | Gate in code, not judgment: one deletion, no yes/no, length caps, tags, count per kind; never update a started card | Gate is a pure function with tests; push checks `reps` | anki-card-plan |
| Stats | Anki stores only the button pressed; per-source and per-kind retention from tagged cards | Weak recall grade opens a confirm list of unlinked ideas | anki-stats-for-recall |
| Answers | One skill, two depths; MCQ with optional why; refutation of each wrong option | One answer prompt, depth chosen in the panel | answer-skill-decision |
| Connections | BM25 or embeddings retrieve in ms; one LLM call explains top candidates | Local BM25 index, then one agent call for 3+ options with relation and reason | note-connections-efficiency |
| UI | adhd-design rules R1 to R6; prototype surfaces 2, 4, 5 | Panel is quiet, one thing at a time, 8 s Undo on pushes | ui-skills-plan |
| Harness | pstack `interrogate`, `figure-it-out`, `show-me-your-work` | Decision log in `.agents/state/build/decisions.tsv` | harness-for-autonomy |

**Key finding**: no Obsidian plugin starts from a span the reader chose, names the relation, and asks the reader to pick (connections research), and no card tool blocks bad cards in code before a no-confirm push (card plan).

## Design Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Runtime language | TypeScript in the plugin for parsing, gate, push, stats, index | One runtime, bun tests, no Python dependency for the reader. Gate rules are ported from `anki_push.py` (credited in the card skill) |
| Packaged skills | `obsidian-plugin/skills/<name>/SKILL.md`, embedded in `main.js` at build, passed as the system prompt of each agent call; command "Install packaged skills" copies them to the vault's `.agents/skills/` when missing | 4.5 (OQ-11). One copy of each instruction |
| Skills shipped | `anamnesis-cards`, `anamnesis-answer`, `anamnesis-vault-standards` (port of `bj-vault-standards`, plus naming and atomic-note drafting), `anamnesis-recall` (idea list, misses, new angle), `anamnesis-connections` | The brief names four; connections needs its own relation list |
| Agent calls | `omp -p --no-session --no-tools --no-context-files --no-skills --no-rules --system-prompt <skill> --output-schema <schema>`; answers use `--mode json` streaming | Measured fast; JSON is validated in code |
| Models | Haiku 5.5 for kind guess, naming, connections, property guesses; Sonnet-class model setting for cards and answers (default `anthropic/claude-sonnet-5`, falls back to Haiku if missing) | Card and answer quality matter most; the rest is classification |
| Kinds | definition, claim, argument, procedure, comparison, example, formula, person, diagram | Card plan's kinds table. Goal lists `fact`; the card plan drops it. `fact` stays out of `atomic.md`, so it exercises "kind with no fileClass" |
| Trigger for a mark | Debounced: a complete mark is processed when the cursor leaves it and 1.2 s pass with no edit inside it | Never acts on half-typed marks; never moves his cursor |
| Atomic note folder | Setting, default `03 RESOURCES/Atomic Notes` | Matches his real vault |
| Existing target note | Link to it, no new note, no new cards; panel line says so | No duplicates |
| Deck | `Anamnesis::<course or topic>`; course from folder `Class/<COURSE>`, else first topic tag, else `General` | Brief |
| Tags on every card | `anamnesis`, `anamnesis::src::<source-slug>`, `anamnesis::kind::<kind>`, `anki-id::<id>`; recall adds `anamnesis::recall` | Card plan, stats |
| Safety guard | Every Anki write goes through one module that refuses notes without the `anamnesis` tag, refuses updates to cards with `reps > 0`, and refuses deletes of cards with `reps > 0` | Hard limit of the brief, enforced in code and tested |
| Depth | Panel toggle, stored in plugin data per source path. Default Guess first for `type: reading` under a `Class/` folder, else Explain | Goal 4.4a: not a property, not a folder setting the reader edits |
| Finish source | Panel button "Finish reading" and a command; sets reading status `read` and pushes the recall card due tomorrow | Workflow map left it open; one explicit act is predictable |
| Stats storage | Live only, never frontmatter | Goal 4.4a |
| Connections index | In-memory BM25 over paragraph chunks of the vault, built on layout ready, updated on file change | No model download; ms queries at vault size |
| Undo | One `editor.transaction` for text; an 8 s Notice with Undo that also deletes the cards it pushed (reps = 0 only) and the note it created | adhd-design R2, obsidian-plugin-ux P4 |
| Live test driver | Playwright `connectOverCDP` to the isolated Obsidian on port 9333 | Protects his vault; same driver records the demo |
| Fileclass changes (test vault) | `atomic.md`: add `argument`, `person`, required `source`. `Anki.md`: add `anki-ids`. `book.md`: remove `rating` | Brief and goal 4.4a |

## Versions for Benjamin to pick (settings, "Versions" group)

| Set | Versions | Why not decided |
|---|---|---|
| V1 Status line | (a) status bar item; (b) a line above the note | Workflow map: "two versions get built" |
| V2 Kind confirm for an unlabeled link | (a) panel card; (b) menu at the link, guess first | Both meet R6; feel differs |
| V3 Guess-first layout | (a) stacked: question, options, answer below; (b) one card at a time: question card swaps to answer card | ui-skills-plan surface 2 |
| V4 Recall misses | (a) one at a time, "2 of 5"; (b) checklist, one Confirm for the checked ones | ui-skills-plan surface 4 |

## Architecture

```
┌──────────────── Obsidian (isolated instance for tests and demo) ───────────────┐
│ main.ts  wiring: commands, events, settings, versions                         │
│  ├─ core/          pure: marks parser, kinds table, frontmatter, slugs        │
│  ├─ agent/         omp runner (schema, streaming, cancel, one queue)          │
│  │   └─ skills/*.md embedded as system prompts                                │
│  ├─ anki/          connect (requestUrl) → guard → gate, push, stats           │
│  ├─ connect/       BM25 index over vault paragraphs                           │
│  ├─ flows/         mark → name → note → cards; question; connection;          │
│  │                 source open → properties; finish → recall; daily stats     │
│  └─ ui/            panel (ItemView), kind suggest, status line, stats view,   │
│                    undo notice                                                │
└───────────────────────────────────────────────────────────────────────────────┘
        │ omp -p (Haiku / Sonnet)                 │ HTTP 127.0.0.1:8765
        ▼                                          ▼
   agent replies (JSON)                    AnkiConnect → his collection, deck Anamnesis only
```

```
MARK FLOW
─────────
1. parse: [[term]]%%kind%% complete, cursor left it, 1.2 s idle
2. target exists?  yes → note in panel "Linked to existing note", stop
3. kind: label, or agent guess → reader confirms (V2)
4. kind in atomic.kind?  no → note with kind blank, status needs-review, panel offers "Add <kind> to atomic.md"; no cards
5. agent (vault-standards): concept name by kind format + atomic body with quoted source sentence
6. re-find mark; abort whole if gone; one transaction renames link to [[Name|term]]; create note; Fileclass validate
7. agent (cards): manifest → gate → blocked list in panel → push to Anamnesis::<course>
8. write anki-ids, anki-status anki-made; Notice "Pushed N cards" + Undo 8 s
```

## Implementation Plan

### Phase 1: Foundation (parallel slices, disjoint files)

- [ ] **1.1 core**: `src/core/{marks,kinds,frontmatter,slug}.ts` + tests. Marks parser, kinds table (title format, card count range, shapes), exact-property computation, course/deck from folder.
- [ ] **1.2 anki**: `src/anki/{connect,guard,gate,push,stats}.ts` + tests against a fake AnkiConnect; one integration test against real AnkiConnect in deck `Anamnesis::_test` that cleans up after itself.
- [ ] **1.3 agent + skills**: `src/agent/{run,schemas,prompts}.ts`, `skills/*/SKILL.md`; integration test that runs one real call per schema.
- [ ] **1.4 connect index**: `src/connect/bm25.ts` + tests.
- [ ] **1.5 test vault fileclass edits** and the CDP harness `scripts/ob.ts` (launch isolated Obsidian, connect, eval, type at reading pace, screenshot, record).

### Phase 2: Flows and UI

- [ ] **2.1 ui**: panel with sections (source, kind confirm, answer, connections, blocked cards, misses, status), versions V1 to V4, stats view, kind suggest, undo notice, styles with Obsidian variables.
- [ ] **2.2 flows + main.ts**: wire everything; settings tab with Test buttons for omp and AnkiConnect.

### Phase 3: Live tests, workflow map, debug

- [ ] **3.1** `scripts/live-test.ts`: one case per workflow action, run in the isolated Obsidian against real omp and real Anki (`Anamnesis::_test`), log to `scripts/out/live-test.log`.
- [ ] **3.2** Update the workflow map from what the live test shows; post a CoInk sticky when it changes.
- [ ] **3.3** adhd-design Mode B audit and obsidian-plugin-ux checklist; fix all P0 and P1.

### Phase 4: Demo

- [ ] **4.1** `dev/demo/record.ts`: agent plays the reader in the isolated Obsidian (Winner 1980, course reading), real agent and Anki; one clip per version; second-type clip (video source note, Explain).
- [ ] **4.2** `dev/demo/anamnesis-demo.mp4`, clips, `dev/demo/index.html` (one `data-comments-anchor` per scene, loads `docs/presentation/comments.js`), `dev/demo/serve.sh`.

## Edge Cases

Each has a recommendation; the live test or a unit test proves the behavior.

### Link whose target note already exists
1. Reader types `[[Lens]]%%definition%%` and `Lens.md` exists.
2. No new note, no cards, link kept as typed.
3. Panel: "Linked to existing note Lens." **Recommendation**: as built; a later version may offer a new-angle card.

### Link with no label, agent's guess is wrong
1. `[[Robert Moses]]` typed; agent guesses `claim`.
2. V2 confirm shows the guess first and every other kind; reader picks `person`.
3. Flow continues with the reader's kind. Esc leaves the link untouched and parked in the panel. **Recommendation**: never write a guessed kind without a confirm.

### Kind with no fileClass yet
1. `[[x]]%%fact%%`, `fact` not in `atomic.kind`.
2. Note written with `kind` blank and `status: needs-review`; no cards.
3. Panel offers "Add fact to atomic.md"; after yes, the plugin appends the value and pushes cards. **Recommendation**: never edit a class file without that yes.

### Card already started in Anki when the source changes
1. Anamnesis card has `reps > 0`; the note is re-processed.
2. Guard refuses any update; result lists it under "kept, already studied".
3. **Recommendation**: offer a new-angle card instead (4.3a rule).

### Anki closed during a push or a stats read
1. AnkiConnect refuses the connection.
2. Push: cards are kept in plugin data as pending; panel says "Anki is closed. Cards will push when it opens." Retry on next mark or next stats check. Stats: silent.
3. **Recommendation**: as built; no background timer.

### Question while an earlier answer is still streaming
1. Reader writes a second `%% question %%` while the first streams.
2. The second waits in a one-item queue; the panel shows "Next: <question>". A third replaces the waiting one.
3. **Recommendation**: one question at a time (goal UI rule).

### Found in live tests and interrogation (added during the build)

Two adversaries (Opus 5.5 and GPT-6.2 Sol) tried to break the build with runs; only proven findings are kept. Full lists: `/tmp/anamnesis-briefs/out/interrogate-{a,b}.txt` at build time, summarized in the decision log (phase `interrogate`).

| Case | Status | Recommendation |
|---|---|---|
| Reader pauses in the kind list or after one `%` of a label | Fixed: a half-typed label waits | Keep |
| A mark under the cursor never acts if the reader scrolls on without clicking | Fixed: acts on cursor moves, and right after a closing `%%` | Keep |
| Same link typed twice in one note | Fixed: marks are counted per key | Keep |
| Undo while Anki is closed left cards waiting to push | Fixed: Undo drops waiting cards | Keep |
| Connection link landed on an earlier copy of the selected words | Fixed: uses the selection's position | Keep |
| Idea linked after Finish reading came back as missed | Fixed: checks the source's current links | Keep |
| Anki refuses to delete a note open in its Browse editor, so Undo fails there | Fixed: the delete is retried for about 10 s, then a notice says to close Browse and offers Undo again | Keep |
| Pausing mid-question rescans older marks | Fixed: handled marks follow edits by position (CodeMirror mapPos) | Keep |
| Confirming a guessed kind after editing earlier on the same line | Fixed: the link is re-found by a mapped position; label and rename land in one edit | Keep |
| Confirming a missed idea can write inside an existing link or the frontmatter | Fixed: only visible body text outside links, comments and code is searched | Keep |
| Recall records keyed by source slug can collide; a second Finish resets the handled grade | Fixed: keyed by vault path; a second Finish keeps the card, ideas and handled grade | Keep |
| New notes are missing from the connection index until edited | Fixed: indexed on create, rename and delete | Keep |
| Undo deletes a card studied between its check and the delete | Fixed as far as Anki allows: each note is deleted right after the guard re-reads it; a review inside that one request can still be lost (no transactions in Anki) | Keep |
| Undo deletes a card the reader moved out of the Anamnesis deck | Fixed: moved cards are the reader's; Undo keeps them and the note | Keep |
| A half-typed label swallows the next line's annotation, or a backticked example acts | Fixed: neither is a mark | Keep |
| Adding `!` to an answered question does nothing | Fixed: it asks again in Explain mode | Keep |
| A question on its own line is sent without its passage | Fixed: the paragraph above comes along | Keep |
| Finish reading with Anki closed is lost | Fixed: the recall card waits and pushes on the next mark or stats read | Keep |
| Finish leaves `status: reading`; Undo leaves properties changed | Fixed: Finish sets `read`; Undo restores the old values | Keep |
| A recalled idea that could not be linked is marked done; an old Again list stays after a Good | Fixed: it stays to retry; the list is withdrawn | Keep |
| A link to a note whose name is shared drops the folder | Fixed: the folder is kept when needed | Keep |
| A kind missing from `atomic.md` gets cards before approval | Fixed: kind left blank, approval offered, cards after yes | Keep |
| Strong model missing | Fixed: falls back once to the fast model | Keep |
| Gate passes cards whose problem hides behind HTML or a line break | Fixed: judged on the text Anki shows | Keep |

## Open Questions

1. **Gist first for atomic notes (AE-D2)?**
   - Options: (a) agent drafts from the source sentence (built); (b) reader writes a one-line gist first.
   - **Recommendation**: keep (a) for this build; (b) is a learning choice for Benjamin, not a feel choice, so it is not built as a version.
2. **Where the misses come from when the reader linked everything.**
   - **Recommendation**: the idea list includes linked ideas; misses list shows only unlinked ones, so it can be empty. Then the panel says "Nothing left to check."
3. **Should `fact` become a kind?**
   - **Recommendation**: leave it to Benjamin; the add-kind flow handles it in one click.

## Success Criteria

From the brief, each checked by a script or run in the test vault:

- [ ] Features 4.0 to 4.5, 4.3a and 4.4a run in the test vault against the `Anamnesis` deck in his Anki (live-test log).
- [ ] The workflow map lists every reader action, each confirmed or corrected by the live test.
- [ ] Demo video shows the full workflow in one run, plus a clip per version set.
- [ ] The review page loads and takes comments per scene.
- [ ] The decision log lists every judgment call and every version set.
- [ ] Nothing written to his real vault; no Anki card outside the `anamnesis` tag changed (before/after counts of non-anamnesis notes and their `mod` sums).
- [ ] Unit and integration tests pass (`bun test`); `bun run check` passes.
- [ ] adhd-design audit: no P0 or P1 open.

## References

- `obsidian-plugin/src/main.ts`, `src/annotate.ts`: reused agent runner, paragraph lookup, link location, rename.
- `obsidian-plugin/scripts/click-test.ts`: old harness; replaced by the CDP harness.
- `~/agent-config/skills/active-teaching/references/cards.md`, `~/agent-config/skills/anki/scripts/`: card rules and gate origin.
- `~/BJsObsidianVault/.agents/skills/bj-vault-standards/`: ported as `anamnesis-vault-standards` (read only).
- `.agents/skills/adhd-design/` (by Benjamin Jamal), `.agents/skills/obsidian-plugin-ux/`: UI rules.
- `docs/presentation/comments.js`: review page comments.
