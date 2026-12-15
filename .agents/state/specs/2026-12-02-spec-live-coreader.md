---
branch: feat/annotation-plugin
status: draft, waiting on Benjamin's answers to Open Questions
prototype: .agents/state/specs/2026-12-02-live-coreader-prototype.md (video: dev/prototypes/live-coreader/walkthrough.mp4)
---
# Spec: Live co-reader for Obsidian

## Problem Statement

Benjamin reads a **Source note** and marks ideas with **Annotations**. Today each follow-up step needs a command: right-click to rename a link, then later ask an agent to write notes and cards. Each command is a start-up cost, and start-up cost is what stops him (roles analysis H1, H2, A12).

The co-reader removes that cost. It watches his edits live, acts on the ones his rules name, shows its work with a visible cursor, and asks before it changes his words. The thinking stays his: he picks what to link, asks the questions, and picks what goes on cards (roles analysis F1, A1, C2).

## Terms

Terms already in `GLOSSARY.md`: Source note, Annotation, Highlight, Claim highlight, Fact highlight, Empty link, Concept name, Atomic note, Reader footnote.

Proposed new terms (see OQ-12):
- **Co-reader**: the agent that watches edits and acts on them by rule.
- **Rule**: a trigger (an edit kind) plus the co-reader's response. Benjamin can switch each rule on or off.
- **Suggestion box**: the floating box next to an edit, with Confirm, Deny, and Discuss.
- **Side panel**: the Co-reader view in Obsidian's right sidebar. It holds the rules, the feed of past actions, and parked suggestions.
- **Agent cursor**: the co-reader's vim-style cursor, an orange block (normal), bar (insert), or selection (visual), with a flag that names the mode and the last keys.
- **Reader comment**: an Obsidian comment (`%% … %%`) that asks the co-reader a question.

## User Stories

- As a reader, I want the co-reader to notice a new link when I leave its line, so I never right-click or run a command.
- As a reader, I want it to tell me if the link points to an existing note, so I do not make duplicates.
- As a reader, I want a suggested Concept name that fits the atomic note kind, so my names stay consistent.
- As a reader, I want to confirm, deny, or discuss each suggestion, so nothing changes without my say.
- As a reader, I want to press Esc and answer later in the side panel, so a suggestion never blocks my reading.
- As a reader, I want to see the agent's cursor while it edits, so I know what it is changing and where.
- As a reader, I want a new atomic note to start with a definition taken from the reading, quoted, so I can check it against the source.
- As a reader, I want to ask a question in a `%% comment %%` and get a plain-language answer in the note, so I can clear up confusion without leaving the note.
- As a reader, I want one button that turns my highlights into Anki cards, so card-making costs me nothing.

## Behavior

### Rule 1: New link → check, classify, suggest a name

1. Trigger: a wikilink with no alias (`[[text]]`) appears in a note, and Benjamin's cursor leaves that line. Links he types and links the old "Link as atomic note" command makes both count.
2. Check 1, existing note: exact filename match, then alias match, then near match (see OQ-5).
   - Match found: the Suggestion box offers "Link to existing note `X`" or "Make a new note".
3. Check 2, kind: one of the eight `atomic` kinds (definition, claim, procedure, comparison, example, formula, diagram, question).
4. Check 3, name: a Concept name built by the naming rule for that kind (rename research §4; see OQ-4 for the six kinds with no rule yet).
5. The Suggestion box opens next to the link: old link, new link, kind, a one-line reason, then Confirm (⏎), Deny, Discuss. While the co-reader works, a small checklist shows the three checks ticking off.
6. Confirm: the agent cursor types the new target into the link (`[[FocalLength-Lens|focal length]]`). Benjamin's words stay as the display text.
7. Deny: the link stays as typed. The side panel logs it as denied.
8. Discuss or Esc: the suggestion moves to the side panel as an open item with a chat thread. Benjamin can confirm or deny from there.
9. No change needed (the name is already good): no box. The side panel logs it as "kept" (see OQ-6).

### Rule 2: Open new note → define it from the reading

1. Trigger: Benjamin opens a note the co-reader named under Rule 1, and the note is empty or missing (see OQ-2).
2. The co-reader writes the `atomic` fileClass frontmatter: `type: note`, `subtype: atomic`, `kind`, `source: [[<Source note>]]`, `status: needs-review`, `note-author: [agent]`, `tags: [anki, <topic>]`, `fileClass: [global, note, atomic]`.
3. It writes an H1, then one definition built from the sentence around the link, then that sentence as a quote with its place in the source note.
4. It uses only what the source says. It flags what the source leaves unclear instead of filling the gap.

### Rule 3: Reader comment → answer, Feynman style

1. Trigger: a closed `%% … %%` comment containing a question appears, and Benjamin's cursor leaves it (see OQ-7 for which notes count).
2. The co-reader writes the answer under the comment: a label line, then "In one sentence", "The gist", "Picture it" (an analogy with where it breaks), and "Check yourself" (1 or 2 questions). This follows the `feynman` skill's output, shortened for an atomic note.
3. The comment stays. See OQ-8 for whether it gets marked answered.

### Rule 4: Create cards → from my highlights

1. Trigger: Benjamin clicks "Create Anki cards" in the side panel while an atomic note is open.
2. Each Fact highlight in the note becomes one Cloze card. Each "Check yourself" question becomes one Basic card.
3. The side panel shows the cards first. They go to Anki through AnkiConnect (add-on 2055492159 is installed; see OQ-9 and OQ-10).
4. The card IDs are written to the note's `anki-ids` property, so a second click updates the cards instead of duplicating them (AE-Q8).

### Shared behavior

- **Agent cursor**: a CodeMirror 6 decoration that behaves like a vim cursor. Normal mode shows a block, insert mode a bar, visual mode an orange selection. It moves only by vim motions (`/pattern`, `0`, `H`, `gg`, `G`, `e`) and edits only through `i`, `o`, and `v`. Its flag shows "Agent", the mode, and the last keys. When idle, it rests at the start of a paragraph and stays still. It moves only when scrolling takes that paragraph out of view, then jumps to the first visible paragraph (`H`). It never moves your cursor.
- **Undo**: each co-reader edit is one undo step. ⌘Z removes the whole edit.
- **Never on your line**: the co-reader never edits the line Benjamin's cursor is on. If he moves onto that line mid-edit, the edit waits.
- **One box at a time**: a second suggestion waits in the side panel until the first is settled.
- **Status pill**: the side panel header shows Watching, Thinking, Waiting on you, Editing, or Writing.
- **Dock presence**: deferred; see Out of Scope.

## Skills baseline

Each rule calls one skill, so Benjamin can edit a skill without editing plugin code. Each skill has a fixed JSON input and output that the plugin validates (see OQ-11 for the folder).

| Skill | Input | Output | Builds on |
|---|---|---|---|
| `coreader-link` | link text, sentence ±1, headings, source title, vault filenames | `{existing?, kind, target, reason}` | `annotate.ts` `buildPrompt`, rename research §4–5 |
| `coreader-define` | target name, kind, sentence ±1, source path | frontmatter fields, H1, definition, quote | atomic-notes skill (SK-21), rename research §6 |
| `coreader-answer` | comment text, note body, source paragraph | answer blocks | `feynman` skill |
| `coreader-cards` | note body, Fact highlights, check questions, existing `anki-ids` | `[{id, type, front/text, back}]` | anki skill card-design (SK-2), `cloze_store.py` ID format |

## Acceptance Criteria

Rule 1
- [ ] AC-1: Leaving a line that has a new unaliased link starts Rule 1 exactly once for that link. | verify: test `src/watch.test.ts`::"fires once when the cursor leaves the line"
- [ ] AC-2: Staying on the line, or adding a link that already has an alias, does not start Rule 1. | verify: test `src/watch.test.ts`::"ignores the active line and aliased links"
- [ ] AC-3: An exact or alias match to an existing note is reported as `existing`. | verify: test `src/match.test.ts`::"finds exact and alias matches"
- [ ] AC-4: `coreader-link` output that fails validation (bad name, unknown kind) shows an error in the side panel and changes nothing. | verify: test `src/skills.test.ts`::"rejects invalid link output"
- [ ] AC-5: Confirm rewrites only the link span to `[[Target|original text]]`, and one ⌘Z restores the original. | verify: manual: link "focal length" in a test vault, Confirm, press ⌘Z once.
- [ ] AC-6: Deny leaves the note unchanged. Esc and Discuss park the item in the side panel, where Confirm still works. | verify: manual: run each of the three paths on a test note.

Rule 2
- [ ] AC-7: Opening a co-reader-named empty note writes valid `atomic` frontmatter, an H1, a definition, and a quote of the source sentence. | verify: test `src/skills.test.ts`::"define output becomes a valid atomic note"
- [ ] AC-8: The quote text appears word for word in the source note. | verify: test `src/skills.test.ts`::"rejects a quote not found in the source"

Rule 3
- [ ] AC-9: A closed `%% … ? %%` comment fires Rule 3 when the cursor leaves it. An unclosed comment does not. | verify: test `src/watch.test.ts`::"comment trigger needs a closed question"
- [ ] AC-10: The answer is inserted after the comment, and the comment text is unchanged. | verify: test `src/edits.test.ts`::"answer goes below the comment"

Rule 4
- [ ] AC-11: Each Fact highlight becomes one Cloze card and each check question one Basic card. | verify: test `src/cards.test.ts`::"cards from highlights and questions"
- [ ] AC-12: A second run with `anki-ids` present updates the same Anki notes and adds no duplicates. | verify: manual: run twice with Anki open, count the notes in the deck.

Shared
- [ ] AC-13: The co-reader never inserts text on the line holding the user's cursor. | verify: test `src/edits.test.ts`::"defers edits on the active line"
- [ ] AC-14: The agent cursor is visible at the insertion point during every co-reader edit. | verify: manual: watch Rule 1 Confirm and Rule 3 in a test vault.
- [ ] AC-15: Each rule toggle in the side panel turns its trigger off and on without a reload. | verify: manual: toggle Rule 1 off, add a link, confirm no box.
- [ ] AC-16: Type check and unit tests pass. | verify: cmd `cd obsidian-plugin && bun run check && bun test`

## Seams

- Pure functions in `annotate.ts` and new `watch.ts`, `match.ts`, `cards.ts`, `edits.ts`: take document text and cursor position, return triggers or edit plans. Unit tests live here.
- The skill boundary: one `runSkill(name, input)` that calls omp and validates JSON. Tests use a stub omp script that returns fixed JSON.
- Obsidian, CodeMirror, and AnkiConnect wiring stays thin. It is checked by hand in a test vault (`scripts/reset-testvault.sh`).

## Non-Functional Requirements

- Latency: the classify checklist appears within 300 ms of leaving the line. Target time to the Suggestion box: see OQ-3.
- Privacy: note text goes to the model provider through omp. Only the note being edited, its source paragraph, and vault filenames are sent; no other note bodies.
- Accessibility: Suggestion box buttons work by keyboard (⏎ Confirm, Esc park, Tab between buttons), with visible focus. Agent color is never the only signal; the flag text names the action.
- Reliability: a failed or timed-out skill call (60 s, existing `TIMEOUT_MS`) leaves the note untouched and shows the error in the side panel.
- UX: follows `.agents/skills/obsidian-plugin-ux` (the 23-item checklist, AE-T27).

## Technical Constraints

- Extends the existing plugin `obsidian-plugin/` (`aieduc-annotate`), desktop only, built with bun, type-checked with `tsc`.
- Agent calls go through the omp CLI, as `runAgent` in `src/main.ts:17` does today.
- Editor UI uses CodeMirror 6 extensions registered with `registerEditorExtension`. The side panel is an Obsidian `ItemView`.
- Anki delivery uses AnkiConnect on `localhost:8765`, so Anki must be running.

## Out of Scope

- Dock icon and macOS badge: the video shows them, but an Obsidian plugin cannot drive the macOS Dock. The status pill replaces them.
- Triggers on Claim highlights, Fact highlights in the Source note, and Reader footnotes: Rule 1 and Rule 3 cover the demo, and the other triggers need their own rules.
- Naming rules for the six kinds without one: Benjamin wants to discuss them separately (OQ-4).
- Mobile: omp and AnkiConnect need the desktop.
- Agent-proposed links ("you did not link X"): the roles analysis warns this anchors his judgment (open question 5 there).

## Open Questions (Benjamin answers)

- **OQ-1 update 2026-12-15:** The project builds features 4.0 to 4.5 of `2026-12-15-project-goal.md`. The scope is not tied to the submission deadline.
- **OQ-1 Dec 3 slice:** Recommended: Rule 1 working end to end in the real plugin with the polished Suggestion box, side panel, and agent cursor. Rules 2–4 shown with the video and specified here. Agree, or does more need to run live?
- **OQ-2 When the note is made:** On Confirm (written in the background), or on first open (written live, as in the video)? Recommended: on open.
- **OQ-3 Speed:** How long may the wait for the Suggestion box be before it feels broken: 3 s, 5 s, or 10 s? This decides between Haiku and a faster local model.
- **OQ-4 Naming rules:** Definition and claim have rules. Should I draft rules for procedure, comparison, example, formula, diagram, and question from your notes, for you to approve later?
- **OQ-5 Near match:** Should check 1 also catch close spellings and plural forms ("pinhole camera" vs `PinholeCameras`), or only exact and alias matches for now?
- **OQ-6 Already-good names:** No box and a "kept" log line, or always show the box?
- **OQ-7 Which notes:** Resolved 2026-12-03: both source notes and atomic notes. The answer design differs by source type; details to be specified later.
- **OQ-8 Answered comments:** Leave the comment as is, or change it to `%% … ✓ answered %%`?
- **OQ-9 Anki import policy:** Decided 2026-12-15: cards go straight to Anki through AnkiConnect with no confirm step. The steps before must make card quality consistent enough that Benjamin only makes small edits in Anki. The anki skill's never-import rule does not apply to this tool (AE-T19).
- **OQ-10 Deck:** One deck per source topic (`Image Processing`), per class, or one fixed deck?
- **OQ-11 Skill location:** Decided 2026-12-15: the pipeline skills ship packaged with the plugin, with initial recommended settings. Not in the project's or the vault's `.agents/skills/`.
- **OQ-12 Terms:** Accept Co-reader, Rule, Suggestion box, Side panel, Agent cursor, and Reader comment for `GLOSSARY.md`?
