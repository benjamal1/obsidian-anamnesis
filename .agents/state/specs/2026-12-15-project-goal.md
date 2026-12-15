# Project goal: Co-reader

**Date**: 2026-12-15
**Status**: Draft for Benjamin's review
**Author**: Benjamin Jamal, AI-assisted
**Board step**: "Finalize Project Goal" on CoInk board EDUC Proj

This doc says what the project is for and who does what. Every feature spec starts from it. It leaves open ideas open on purpose. Feature specs settle them one at a time.

## 1. Intent

Reading and note-taking are passive by default. I read, I highlight, I take notes, and I never review them, so I do not remember them. Anki works once cards exist, but making good cards costs too much to stay consistent.

I want a tool that makes reading active, first while I read and later when I recall.

The design rule: **sort friction before you remove it.**

- Remove friction where it blocks engagement: typing, filing, naming, formatting, looking things up outside the document.
- Keep friction where engagement happens: deciding what matters, asking questions, recalling.

The first learner is me: an ADHD student who reads in Obsidian and reviews in Anki. The tool begins with my settings for organization, annotation, and card creation. While meaningful engagement cannot be standardized, these provide an evidence-based starting point which users can adapt to fit their process.

<!-- Sources for this intent: docs/research/111726-thoughts-educ1485finalproject.md (Nov 17 memo), docs/research/memory-argument.md, docs/report/design-spec-draft.md. -->



## 2. Two kinds of roles

This project has two pairs of roles. Keep them apart.

| Pair | Who | Where it matters |
|---|---|---|
| In the tool | The reader and the co-reader agent | What the plugin does. The report's "AI integration" section. |
| In building the tool | Benjamin and the coding agent | How specs, code and decisions get made. The reflection and the AI Methods Note. |

### 2a. In the tool: reader and co-reader

|  | Reader (Benjamin) | Co-reader agent |
| --- | --- | --- |
| Owns | What matters: which phrases to link and label, which questions to ask | Setup: checking the vault, classifying, naming, drafting, formatting, writing cards |
| Never gives away | Choosing what matters, and doing the recall | Control of the vault: the reader can see, redirect or undo what the agent changes |
| Together | The agent suggests, the reader confirms, denies or discusses. The agent shows its cursor while it works. |  |

The agent cannot take a source all the way to notes and cards on its own: the reader's judgment of what matters has to enter before notes are made. The agent does not make marks in the source.

<!--Full per-stage table: .agents/state/research/2026-12-01-human-vs-ai-roles.md, section (b).-->



### 2b. In building the tool: Benjamin and the coding agent

| Benjamin's jobs | The coding agent's jobs |
|---|---|
| Intent: what the tool is for and why | Facts: look things up instead of asking |
| App behavior: what the reader sees and does | Implementation: code, structure, libraries |
| Taste: what feels right while reading | Research: what exists, what others do, with sources |
| Scope: what is in, what is cut, what waits | Plans and tests: how to build it and prove it works |
| Done: approves each spec and says when a feature is finished | Proposes edge cases, with a recommendation where it has one; gives Benjamin the information each decision needs |

**Where we collaborate:**

1. **Edge cases.** The agent finds them on its own and gives a recommendation for each. Benjamin approves the spec. After that, the agent implements autonomously. Method: the pstack harness skills, used as they are. `interrogate` has models try to break the spec, and only edge cases proven by a run survive. `poteto-mode` sets done as the spec's criteria. `figure-it-out` runs the work and logs what it would have asked. `show-me-your-work` keeps one row per decision for Benjamin to review afterwards. Writing to his real Anki collection is the one stop that needs his yes.
2. **Open questions.** The agent gives Benjamin the information he needs to decide, without options or a recommendation. If he has more questions, he asks and they discuss. Benjamin answers, or leaves it open for the agent to decide.
3. **The board.** Benjamin writes in ink on CoInk. The agent reads it, confirms what it read when the ink is unclear, and replies on the board. Board cards carry the details a decision needs. A linked doc is extra context, never required reading.
4. **The record.** The agent keeps `docs/PROCESS-LOG.md`. Benjamin corrects it. Dead ends and reversals stay in.

**Lessons so far** (from the process log), which the agent follows:

- Check that research was actually done, not copied from Benjamin's own notes.
- Name the destination of every artifact before making it.
- Evidence can be cited correctly and still miss the purpose of the design. Check the purpose first.
- Ask early, before work starts. A late question means a missed fact.

## 3. How feature specs work

Feature specs will be less constrained than the Dec 2 co-reader spec. Each one gives the coding agent room to work. Each spec has these parts:

| Part | Written by | Says |
| --- | --- | --- |
| Intent | Benjamin | Why the feature exists and what the reader should experience |
| Reader and agent roles | Both | What the reader keeps, what the co-reader does (section 2a applied to this feature) |
| Important decisions | Benjamin | The decisions that must hold, each with its reason |
| Open to the agent | Benjamin | Choices the coding agent makes and records, such as model, prompts, UI layout |
| Open questions | Agent | The information Benjamin needs to decide; discussed until he rules or hands it back |
| Edge cases | Agent proposes, Benjamin adds and rules | Situations that could break the feature, and what should happen in each |
| Testing | Agent | How each Done item and edge case is checked in the test vault |
| Done | Benjamin | What Benjamin can see or do in the test vault when it works |

Research findings and design decisions go in the spec when the agent has them, not before. Specs live in `.agents/state/specs/`.

\<!-- Spec also needs edge cases + testing, and do more research for if i am missing anything -->
<!-- Claude: added Edge cases and Testing rows. Other sections are still open on CoInk as AE-D6. -->

**UI work.** The coding agent uses three existing skills for every surface the reader sees. `adhd-design` (from `~/Downloads/adhd-design/`, installed as is in this repo's `.agents/skills/`) sets the rules for mental load. `obsidian-plugin-ux` sets the Obsidian rules. pstack's `principle-experience-first` and `principle-exhaust-the-design-space` prototype 2 or 3 layouts before code. Obsidian's look wins on style; `adhd-design` wins on mental load. The review step is the `adhd-design` 15-item audit with no P0 or P1 findings left. Rules it adds: card pushes and Confirm get an 8-second Undo; the panel never opens on its own; one question at a time; no badges, streaks, red marks or looping motion; depth per source is a toggle in the panel.

## 4. Features

One line each. Each gets its own spec. State as of 2026-12-15.

This project builds 4.0 to 4.5, and 4.6 if time allows. "Feature" is the unit for specs and planning. "Rule" is the agent behavior the reader sees.

<!-- First feature needs to be annotation system 
Must discuss: 
- highlights vs hyperlinks or both
- categories of annotations
- rules per category
these form the connection to atomic notes which then form the connection to anki cards
-->
<!-- Claude: system C settled (below). Still open: the exact list of kinds and the rule for each kind. -->

### 4.0 Annotation system

The marks I make while reading, their kinds, and the rule for each kind. These connect a Source note to Atomic notes, and Atomic notes to Anki cards.

- The main mark is an Empty link followed by a Kind label: `[[term]]%%definition%%`.
- The agent may infer the kind when I leave out the label. Then I must confirm it.
- Each kind has its own title format for the Concept name.
- Everything is a link. Claim and argument are kind labels too, so every mark becomes an Atomic note. There are no highlights.
- Questions are not a kind. They stay as Reader comments (4.3).

State: the Annotation key in `GLOSSARY.md` is updated to this system.

### 4.1 Connections between notes (Rule 1)

I select part of the text (a word, paragraph or section), or I ask the agent in the chat interface for a connection between notes. I can ask about one connection I have in mind, or ask in general. The agent gives several options, each with the kind of relation and a reason, and I pick.
A local index of the vault on my Mac is acceptable as long as it is effective.
State: not built. Reusable from `obsidian-plugin/`: the agent call, the right-click menu, paragraph lookup and file rename. The old version (agent renames an Empty link) works there; the vault check was never built.

### 4.2 Atomic note from the reading (Rule 2)

I open a new linked note. The agent drafts it from the source sentence and quotes that sentence.
State: video prototype only.
Open: should I write a one-line gist first, so the agent expands my words and not the source's (generation effect)?

<!-- I think this depends on the hyperlink type maybe? or a freeform one line gist? we need to discuss this -->
<!-- Claude: still open on CoInk as AE-D2 (gist per kind). -->



### 4.3 Ask while reading (Rule 3)

I write a question as a Reader comment in the note. The agent answers below it in plain language and ends with check-yourself questions.
State: video prototype only. Works in source notes and atomic notes; the answer design per source type is not specified yet.

Decided 2026-12-15 (delegated to the agent: pick the simpler option when it does not hurt learning, where learning means what I can recall, explain and apply without the tool):

- One answer skill. It holds an answer shape for each question type; there is no routing step.
- Each source has a depth: **Explain** (a short direct answer) or **Guess first** (default for course readings). In Guess first, the agent asks one multiple-choice question with an optional "why" line, then shows the answer. The answer says why each wrong option fails.
- The ask-back happens in the plugin panel. Nothing temporary is written into the note.
- Check questions always get a direct answer. A question that starts with `!` always gets Explain.
- The answer borrows two moves: core sentence first (feynman), and naive idea, why it breaks, the fix (write-like-agni). Neither skill is called.
- Missed picks feed the atomic notes and Anki.

### 4.3a Recall after reading

Decided 2026-12-15 (delegated to the agent, revised after Benjamin asked why recall would happen outside Anki). Recall happens in Anki.

- Each source gets one "source recall" card, due the next day.
- Front: "What do you remember from this source?" I recall in my head or on paper.
- Back: the agent's list of the source's ideas, with my links marked. I check myself against the list, then grade the card.
- Term cards go to Anki right away, as in 4.4.
- AnkiConnect sets the recall card due tomorrow with `setDueDate` (`days: "1!"`). The recall card stays in Anki after use, so its review history is kept.
- Every pushed card is tagged with its source and kind (`coreader::src::<source>`, `coreader::kind::<kind>`), so the agent can read stats per source and per kind with `findCards`, `cardsInfo` and `getReviewsOfCards`.
- Anki stores only the button I pressed, not which idea I missed. If I grade a recall card Again or Hard, the panel lists the ideas from that source I did not link. I confirm or skip each one. Confirm adds the link to the source note and pushes a term card.
- A term card with 2 or more lapses, or whose last review was Again, flags its Atomic note as weak. The agent offers one new card from another angle, and I confirm it. It never edits the old card.
- The agent reads stats when Obsidian starts and when I open a source note, at most once per Anki day. If Anki is closed, it stays silent.
- The source note shows one line: the recall grade, retention over 30 days, and how many ideas are left to check. A stats view by source and by kind opens only when I ask, once there are at least 10 reviews.



### 4.4 Links to Anki cards (Rule 4)

I mark what I want to remember, in any annotation kind, not only facts and claims. The agent turns the marks into cards and sends them straight to Anki, with no confirm step. The steps before it must make card quality consistent enough that I only make small edits in Anki. New cards get pushed. A card I have already started learning is never changed.
State: video prototype only. Deck choice (OQ-10) is open.

Card plan:

- The packaged card skill is built from rules and scripts I already have: `~/agent-config/skills/active-teaching/references/cards.md` and `~/agent-config/skills/anki/scripts/`. The vault `anki` skill and `cloze_store.py` are not packaged; their quality rules move in.
- With no confirm step, the push script blocks bad cards in code (two deletions in one card, yes/no answers, prompts over 30 words, missing tags, more cards than the kind allows). Blocked cards show in the panel with the reason.
- Cards are tagged `coreader::src::<source>`, `coreader::kind::<kind>` and `anki-id::`. A card with reps above 0 is never updated.
- Cards per kind: claim 2 to 4, argument 2 to 3, definition 1 to 3, person 1 to 2, diagram 0 (an Image Occlusion hint only).
- Code changes the build needs: the push script checks reps before any update, and it supports a Basic card for the source recall card.
- Research: `.agents/state/research/2026-12-15-anki-card-plan.md`.

### 4.4a Property filling with fileClasses

Every note the pipeline touches gets its properties filled to match my fileClass system.

- My system: the Fileclass plugin (0.2.15), class files in `Templates/Fileclasses`, and notes that list `fileClass: [global, note, subtype]`. When two classes define a field, the later one wins. The plugin has no default values; today my Templater script `entry.js` does all the filling.
- Plugin code fills the exact fields: fileClass, title, date, author, course (from the folder), source link, status, and the Anki ids and tags.
- The agent guesses authors, channel and date from the text, and the kind when a link has no label. I confirm each guess.
- I set the "done" status and any new kind.
- Depth (Explain or Guess first) is set only in the agent interface. It is not a note property and not a folder setting.
- Whether a paper is a note or a reading follows my own definitions in the vault. My `bj-vault-standards` skill (`~/BJsObsidianVault/.agents/skills/bj-vault-standards/`) is ported into the plugin as a packaged vault-standards skill.
- Anki stats and the weak flag show only in the agent interface. They are not written to frontmatter. (Agent's call, following "only in agent interface" and "temporary writing shouldn't make notes more messy".)
- A kind with no fileClass yet: kind is left blank, the note is marked needs-review, and no cards are made until I add the kind.
- Changes to my class files: `atomic.md` gets `argument` and `fact` and a required `source`; `Anki.md` gets `anki-ids`. No `weak` field, because stats stay in the interface.
- Research: `.agents/state/research/2026-12-15-fileclass-property-filling.md`. Questions for me are on the board.



### 4.5 Pipeline skills packaged with the plugin

The skills each rule calls ship inside the plugin, with recommended starting settings (OQ-11, decided 2026-12-15).



### 4.6 Maybe in this project, if time allows

- PDF annotation: process highlights and comments made in PDFs. A test PDF is in the test vault.

### 4.7 Later, not in this project

- Source import: AutoNotes and other sources into Source notes.

* Scaffold fading: turn agent help down as I do more steps alone.

## 5. Open questions (Benjamin rules)

1. **Order of the feature specs.** 4.0 comes first, because every later feature depends on its kinds. 4.1 is partly built but under rethink (AE-D4). 4.3 is where the interactive learning happens. 4.4 needs the kinds from 4.0 to make cards.
2. **Does section 2b go in the report or only the reflection?** The report's "AI integration" section asks where AI enters the learning and what cognitive work stays with the learner. That is section 2a. Section 2b is about how the tool was built with AI. The AI Methods Note lists tools and the capacity each was used in. The reflection asks how your view of AI and learning changed.
3. **fileClass, card and UI questions.** On the board, on the yellow fileClass card, the orange card plan and the UI skills card.


