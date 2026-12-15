# Human vs AI roles in the pipeline (2026-12-01)

Question: in the source, annotate, atomic, Anki pipeline, what is Benjamin good at, what is the agent good at, and how should work hand off?

Paths: `Sources/` means `~/BJsObsidianVault/02 AREAS/Class/EDUC1485/FinalProject/Sources/`. `Memo` means `docs/research/111726-thoughts-educ1485finalproject/notes.md` in this project (Nov 17). `Brainstorm` means `~/BJsObsidianVault/00 INBOX/Final Project Brainstorming.md` (Nov 28). Research notes `03`, `05`, `08` are in `~/BJsObsidianVault/01 PROJECTS/LearningHowtoLearn/Research/`. "Atomic skill" is `~/BJsObsidianVault/.agents/skills/atomic-notes/SKILL.md`. "Anki skill" is `~/BJsObsidianVault/02 AREAS/Learning/.agents/skills/anki/` (SKILL.md and `references/`). "Atomic guide" is `~/BJsObsidianVault/Sorted/WhatisanAtomicNote?.md`.

Scope read: all 13 notes tagged `project/ai-educ-finalproj` (summaries, main takeaways, open questions; transcripts not needed), the Memo, the Brainstorm, the Designing Friction clipping, research notes 03, 08, 05, the atomic-notes skill and its `importance-criteria.md`, and the anki skill. Section-level reads of the long source notes were not exhaustive; I read each note's TLDR, takeaways and gaps, plus full text for Balmer and Copper.

## Short answer

Benjamin's own account says he is good at deciding what matters and at the retrieval itself once it is set up. He is weak at starting, setting up, and keeping up consistent effort, especially on slow tasks like hand-writing good cards (Memo sections 2, 3, 7). The sources add a warning: a learner cannot reliably tell which effort is the useful kind (Belsky). So the design, not his in-the-moment judgment, has to protect the useful effort.

The agent is good at setup, conversion, formatting, drafting to a spec, scanning the vault, enforcing schemas and generating varied questions. It is bad at the thinking that builds memory, and it tends to flatter and fill gaps with average content (Delman, Zechner, Balmer).

Working rule from the Memo: "Friction must be removed from setting up active recall, so the friction can go into the active recall itself" (Memo section 7).

---

## (a) Evidence table

Human strengths and weaknesses come first, then agent. "Implies" is my reading and is marked (inferred) where the source does not say it.

### About Benjamin

| # | Claim | Source | Implies |
|---|---|---|---|
| H1 | Note-taking competes with attention: "If I focus on taking notes, I cannot also engage with the material meaningfully." | Memo section 1 | Agent takes over capture and conversion. Benjamin's attention goes to engagement. |
| H2 | Anki works for him because it has no setup: "Eliminating friction is what lets me make myself do things that are difficult." | Memo section 2 | Any new step before review must be near zero cost. Agent builds the cards and the queue. |
| H3 | He learned by going straight into cards and noticing links between them ("oh, these two connect"). | Memo section 2 | Noticing connections is a human skill he already has. Cards should be sized so connections can still be noticed. |
| H4 | Card-making "takes too much time for me to stay consistent"; he does not want to spend time there, though he agrees it teaches. | Memo section 3 | Agent drafts cards. Keep some of the learning value by making him supply the idea first (see stage 4). |
| H5 | He goes lazy by default: without something forcing active recall "I will not do it." | Memo section 7 | The agent must force the recall (ask, quiz), not offer it. |
| H6 | He never reviews notes, so notes are not remembered. Rereading options are still passive. | Memo section 8 | Notes alone are not the end product. Cards or questioning are. |
| H7 | His goal is understanding and explaining, "not memorization". | Memo section 6 | Cards should include why/contrast targets, not only facts (research note 08 section 1). |
| H8 | He sees the annotation step as "the user step that's important" and the atomic notes as "the main thing the agent will read to create anki cards". | Brainstorm (dictation) | Annotation is the human's decision point. The wikilink is the handoff signal. |
| H9 | He has not tuned what counts as important. `importance-criteria.md` is a ChatGPT starter rubric, "Kept: None yet." | `importance-criteria.md` | Human judgment is not yet written down. The agent cannot apply it until examples accumulate. |

### About friction and where to place it

| # | Claim | Source | Implies |
|---|---|---|---|
| F1 | Two kinds of friction exist. Copper's friction blocks starting; desirable difficulty is effort inside the task. "Reduce friction" and "add friction" refer to different things. | `Sources/CopperADHDMotivationFriction.md` (For reference) | Remove start-up friction. Keep learning friction. This is the project's central design rule. |
| F2 | Students "don't have consciousness" of where the line between friction and drudgery is; educators must teach it. Belsky's own example (AI makes flashcards) is easy to misdraw. | `Sources/BelskyStudentsStruggleThroughAI.md` | Do not leave the sorting to Benjamin in the moment. Put the line into the pipeline. Also, flashcard making is a contested case. |
| F3 | "Sort friction before removing it": remove what "gets in students' ways" (start, access, organizing), keep retrieval. | `Sources/ShafferRethinkingHowWeLearn.md` (takeaways) | Same rule as F1, from ADHD practice. |
| F4 | In Zechner's electronics example, the agent wrote code he already knew how to write; friction on what he was not learning was dropped. | `Sources/ZechnerCodeIsntFree.md` | Hand AI the part that does not build the target skill. |
| F5 | Placement matters for learning too, not just UX. | Memo section 7; `00 INBOX/Clippings/DesigningFriction-MaurerWouters.md` | Argues for deliberate friction placement as the artifact's core claim. |
| F6 | Designing Friction warns that "keeping friction out maintains a fragile equilibrium" and that AI can drift toward predictability. | Clipping, "Loss of autonomy" | Do not make the pipeline fully frictionless, or learning disappears with the setup cost. |
| F7 | Easier practice, worse retention: section recall scored 0.81 in practice but 0.37 at the two-day test; whole-text recall 0.54 then 0.45. Held for ADHD participants too. | `Sources/SternHalamish2023FreeRecallADHD.md` | An agent that chunks questions into easy pieces may look good and teach less. Do not make retrieval easy by default. |
| F8 | Better scores while using AI went with worse unaided performance (Turkey study, as reported by the video). | `Sources/SciencePetrAITerribleEducationFix.md` | Measure without the tool. Do not trust in-session feel. |
| F9 | Preference is not evidence: what students liked best taught them least. Summary sections beat full AI write-ups. | `Sources/GenioWhyLearningNeedsFrictionAI.md` | Benjamin's comfort with a step is a poor test of whether to keep it. |

### About the agent

| # | Claim | Source | Implies |
|---|---|---|---|
| A1 | AI that questions rather than answers keeps the thinking with the learner. "Think first and then scaffold." | `Sources/EstlingAINotFixADHDTrainingWheels.md` | Order matters: Benjamin produces first (annotation, one-sentence gist), then the agent expands. |
| A2 | Rule of 10 to 15 minutes alone, then ask AI for help, "not fix it." | `Sources/BalmerAIKillingBrainFightBack.md` | Human attempt precedes agent draft for atomic content. |
| A3 | AI output "looks competent" without any thinking: the illusion of competence. Balmer admits his NotebookLM deck taught him less. | Balmer, same note | Agent-written atomic notes can feel like learning when they are not. Reading them is not enough. |
| A4 | Flattery inflates how well you think you are doing; compulsive use; atrophy. | `Sources/KaridiDelmanExecutiveFunctionsAgeAI.md` | Agent should not praise. Questioning mode should push back (Balmer's demo: "good honest answer but that's surface level"). |
| A5 | Voice-dump for 2 to 3 minutes, then AI outlines main points, support, gaps; the ideas stay yours. | Karidi/Delman note | Fits Benjamin's dictation habit (Brainstorm is a dictation). Agent organizes raw speech. |
| A6 | Gaps in a prose spec are filled "with the internet's average." | Zechner note | An agent writing atomic content from a vague stub will average. Give it his own words and importance reasons. |
| A7 | Bad inputs give confident wrong quizzes. Verify sources fed to AI. | Balmer note (takeaways) | Atomic notes and cards stay source-linked and checkable. |
| A8 | Scaffolded, packaged AI beats open chat. | Belsky note | Use fixed skills with approval gates, not open chat. |
| A9 | Fade the scaffold on purpose; check whether a support is still needed. | `Sources/VeritasiumMullerAILearning.md`; Karidi note | Plan to reduce agent help over time. Track which stages he can do alone. |
| A10 | AI can start tasks and remove access barriers. It should not do encoding and retrieval. | Genio note (takeaways) | Agent does initiation, conversion, scheduling. |
| A11 | Retrieval practice helps ADHD students as much as controls, but unmedicated ADHD students still encode less deeply and retrieval does not close the gap. Teaching deep strategies (imagery, meaningful sentences, links to prior knowledge) may be needed. | `Sources/Minear2023RetrievalPracticeADHD.md` | Cards alone are not enough. The agent should add an encoding step that is linking, not only testing. (Medication status is not recorded in these notes, so this may not apply to Benjamin; inferred.) |
| A12 | ADHD is "a disorder of doing what you know"; support belongs at the point of performance. | `Sources/BarkleyADHDPerformanceDisorder.md` | Knowing the method is not the problem. The agent should trigger the action at the moment and place. |
| A13 | Structural guardrails beat willpower: gates, review steps, "prove you understand" rules. | Zechner note (takeaways) | Approval gates in the skills (plan approved before writes) are the right tool. |
| A14 | Every remedy in Balmer's talk depends on a deliberate behavioral choice, which is hardest under low motivation. | Balmer note (takeaways, inferred) | The agent has to initiate the choice, not wait for it. |

### About cards and notes

| # | Claim | Source | Implies |
|---|---|---|---|
| C1 | Over-carding is the common LLM failure; stay at the low end of card counts. | Research note 08 section 4 | Human approves scope. Agent proposes a small set. |
| C2 | Interest-led material defaults to no cards unless the learner picks a few ideas. | Research note 03; Anki skill `references/scope-and-routing.md` step 2 | Benjamin's choice of cards is the signal for selected-for-retention. |
| C3 | A card answered correctly for months may have been learned as a string; asking from 2 to 3 angles and using new cases reduces that. | Research note 08 section 2 | Agent generates angles and new cases. Human judges whether a card tests understanding. |
| C4 | Agents should draft atomic content in the user's own framing, not the source's wording, and ask three recall questions first. | Atomic skill, step 3 and "Note body" | Already encodes the "human first" handoff. Needs piloting. |
| C5 | Nov 17 doubted agent-made cards; the Nov 28 pipeline answers that because Benjamin's annotations decide what matters. | `2026-12-01-component-inventory.md`, Conflicts item 5 | The annotation is what makes agent-made cards acceptable to him. |
| C6 | Upstream's strengths (per Benjamin): connections between notes, synthesis, recall, link suggestions. Upstream has no annotation format and no Anki exporter. | `2026-12-01-component-inventory.md` UP-2, UP-14, UP-27 | Agent role in connections is already supported. The two gaps are the human step and the cards. |

---

## (b) Roles per stage

Short form: what Benjamin does, what the agent does, what friction to keep or remove. A single handoff is named for each stage.

### 1. Source (class material or video into a vault note)

| | |
|---|---|
| Human | Chooses what to bring in. Decides whether it is worth learning from at all. |
| AI | Converts PDF, slides, transcript, video into a Markdown note with correct fileClass and frontmatter. Fixes formatting. Notes the source span and flags unclear audio. |
| Remove | All conversion, naming, frontmatter, file placement (H1, F1, Memo section 8). |
| Keep | The decision to include the item (a small human act, not friction to engineer away). |
| Handoff | Agent says "note ready, N sections, status needs-review." Benjamin opens it. |

Caution: the source note is the agent's summary (A3). It is a reading aid, not proof he learned anything. Notes in the project are marked `status: needs-review`, which fits (`02 AREAS/SessionLogs/Logs/112826-...-tags.md`).

### 2. Annotate (Benjamin creates wikilinks)

| | |
|---|---|
| Human | Reads actively. Highlights and creates a wikilink on each idea he thinks should become an atomic note. Picks a category (definition, claim, procedure, comparison, example, formula, diagram, question; Brainstorm). |
| AI | Nothing during reading, except making annotation cheap: opens the note, keeps the highlight and link syntax consistent, maybe offers an optional "suggest candidates" list after he finishes. |
| Remove | Setup friction: file opening, template, category lookup. |
| Keep | The decision of what matters. This is the first and most important desirable difficulty: it is retrieval-adjacent (what stuck?) and it is the human step Brainstorm calls important. |
| Handoff | Wikilinks in the source (each a target atomic note title). Benjamin marks the source `annotations-done` or equivalent. |

Risk (inferred): if the agent pre-highlights, he will accept the agent's view of importance (illusion of competence, A3). Offer candidates only after his pass, as a diff ("you did not link X").

### 3a. Atomic: choose what (which annotations become notes)

| | |
|---|---|
| Human | Answers the three recall questions from memory, without the source: most important idea, what it connects to, what surprised him (Atomic skill, step 3). Approves or drops each candidate. |
| AI | Scans the vault for existing notes on the same idea under other wording. Classifies each candidate (EXISTING, NEW, PREREQUISITE, DEFER, SKIP). Presents a plan. Writes nothing until approved (Atomic skill, steps 4 to 6). |
| Remove | Vault search, dedupe, classification, plan formatting. |
| Keep | Q1 to Q3 from memory. This is retrieval (Balmer, Genio, Stern and Halamish: harder recall pays off). Also keep the approve or drop decision. |
| Handoff | An approved plan: list of titles, kinds, one-sentence ideas. |

Gap: his wikilinks already say what he chose, so Q1 to Q3 after annotating may repeat work. See open question 1.

### 3b. Atomic: write the content

| | |
|---|---|
| Human | Supplies the core idea in his own words, as a sentence or short voice memo, before the agent drafts. Reads and edits the draft. |
| AI | Expands his gist into the note body: leads with the insight, adds scope, one concrete example, source link, relationship links (Atomic skill, "Note body"). Writes in his framing, not the source's. Cuts 20 percent. |
| Remove | Formatting, frontmatter, title wording, link formatting, kind tagging, validating the fileclass. |
| Keep | The gist. Without it the agent averages (A6) and he reads the result passively (A3). Also keep a short check that he can say the idea without looking (Feynman check; Balmer). |
| Handoff | Draft note in `00 INBOX/`, `status` set for review. Benjamin edits or approves. |

Open design choice: how much of the body he writes himself. Memo section 3 says writing takes too long. A one-sentence gist is the smallest human input that still counts as generation (inferred). Whether even that is too much is open question 2.

### 3c. Atomic: split for Anki

| | |
|---|---|
| Human | Decides which atomic notes are worth cards at all (C2). Approves the card scope. |
| AI | Checks each note for the card criteria in section (c): is the target single, quick to grade, self-contained. Proposes splits (one note to several card targets) or "this note already is one card." Applies the per-kind card counts from research note 08 section 4. Flags diagrams for Image Occlusion and formulas with calculations for practice. |
| Remove | Counting, kind routing, scope tables, ledger. |
| Keep | The scope choice (Main points, Core understanding, Broad coverage, Custom, from `references/scope-and-routing.md` step 3). Each is an ownership choice about how much to retain. |
| Handoff | Approved scope plus a routing list: card, teaching note, practice, visual, reference, exclude. |

Note: splitting for cards happens in the card plan, not by splitting the atomic note. The atomic note stays one focus with context. Cards are small targets drawn from it (research note 03, MMRA section).

### 4. Anki cards

| | |
|---|---|
| Human | Spot-checks a sample of drafts. Imports manually (the skill never imports itself). Reviews in Anki. Presses Again, then notices links between cards (H3). |
| AI | Drafts one-target Cloze cards, 2 to 3 angles for ideas worth keeping, new-case prediction cards. Adds stable IDs, source links, Must mention lines. Validates, writes CSV and SQLite drafts outside Anki. |
| Remove | Card writing, formatting, ID bookkeeping, CSV production, source provenance. |
| Keep | Retrieval in Anki, which is already the low-setup habit (H2). Keep the human check on whether a card tests understanding or just a phrase (C3). |
| Handoff | Draft CSV. Benjamin approves, imports. Agent never marks imported. |

Tension to state in the design spec: Memo section 3 agrees that making cards teaches, and then chooses not to spend time on it. The pipeline's answer is that the learning moves to annotating (3a) and the gist (3b), which are earlier and cheaper. That is a claim to test, not a finding (inferred).

### 5. Links, synthesis, recall

| | |
|---|---|
| Human | Decides which suggested links are real. Explains connections aloud or in writing. Answers recall questions. |
| AI | Suggests links while he writes or after atomic creation (cross-domain matches are valued, Atomic skill step 4). Produces synthesis drafts from approved atomic notes. Asks varied questions about a note: question, what interested you, what do you wonder (Memo section 9). Tracks usage stats for him alone. |
| Remove | The search for what to link or ask about. The scheduling of which note to revisit. |
| Keep | Answering. The agent should push back on a vague answer instead of praising it (Balmer demo; A4). Link choice stays his: a link only helps if he understands the relation. |
| Handoff | Session summary: what he answered, what he missed, new links approved. |

Evidence is thin here. His notes show he wants this (Memo section 9) but have no data on how good he is at synthesis. The upstream strengths are Benjamin's belief (C6), not tested.

### Summary matrix

| Stage | Benjamin | Agent | Friction kept |
|---|---|---|---|
| 1 Source | Choose item | Convert, format | None needed |
| 2 Annotate | Read, link, categorize | Template, syntax | Deciding what matters |
| 3a Choose | Answer Q1 to Q3, approve | Scan, classify, plan | Recall from memory |
| 3b Write | Give the gist, edit | Expand, format, link | The gist; edit pass |
| 3c Split | Approve scope | Check, route, propose | Scope choice |
| 4 Cards | Sample-check, import, review | Draft, validate | The review itself |
| 5 Links and recall | Approve links, answer | Suggest, ask, track | Answering |

---

## (c) Atomic-note criteria vs Anki-card criteria

Criteria sources: atomic notes from the atomic guide (`Sorted/WhatisanAtomicNote?.md`) and the Atomic skill's "Note body"; cards from research notes 03 and 08, and `references/card-design.md` in the Anki skill. "Shared" means the same rule, possibly with a different threshold. Where wording differs I say how.

| Criterion | Atomic note | Anki card | Class |
|---|---|---|---|
| One focus | One answerable focus (guide, "The core rule") | One target per card (note 03 "One target"; card-design.md) | Shared. Card focus is narrower than note focus. |
| Self-contained | Understandable later without the source (guide, goal 2) | Prompt makes sense alone, in any review order (card-design.md; note 03) | Shared. Card context is the minimum needed to disambiguate, not full background. |
| Own words, not the source's | Required (guide step 4; Atomic skill) | Implied. Prompt should not be a source sentence (note 08 section 2 on pattern matching) | Shared |
| Source provenance | Source link kept (guide step 5; skill `source`) | Source path and heading in each card, link in `Extra` (card-design.md) | Shared |
| Goal relevance (is it worth keeping) | Five criteria: goal, reasoning, connection, surprise, durability; two to pass (`importance-criteria.md`) | Goal and scope first; interest-led defaults to no cards (scope-and-routing.md steps 2 and 3) | Shared in spirit, different test. Passing the atomic bar does not mean the card bar. |
| Accurate, qualifiers kept | Scope, limits, evidence confidence (guide step 5) | Preserve qualifiers and uncertainty (card-design.md) | Shared |
| Informative title as a claim | Title says what the note delivers (guide step 3) | Not applicable. The prompt is the title. | Atomic-only |
| Complete context and reasoning | Answer, why/how, scope, one example (guide "Minimum useful context") | Brief answer with at most a tiny explanation. Long explanation goes in the linked note (note 03) | Atomic-only for the full form. Cards carry only the minimum. |
| Links by relationship | At least one link, with meaningful text (guide step 6; skill) | Optional link in `Extra`. Not required. | Atomic-only |
| Concept-oriented, reusable across sources | Yes (guide "Source-bound" failure) | Not required | Atomic-only |
| Subtype or kind | Eight kinds (skill; Brainstorm); guide lists more | Kind sets card count and shape (note 08 section 4 table) | Shared as input. The kind decides the card routing. |
| May bundle supporting parts | Yes: definition, boundary, example; claim, reason, qualifier (guide) | No. A list or multi-step answer is not a quick card. | Atomic-only |
| Quick to answer and grade | Not applicable | A few seconds, one word, phrase or short clause (note 03) | Anki-only |
| Single gradable answer | Not applicable | One `{{c1::...}}` or one short model answer (card-design.md) | Anki-only |
| Cloze format | Not applicable | All routine cards Cloze, questions as `Question? {{c1::answer}}` (note 08) | Anki-only |
| Several angles for an idea worth keeping | Not applicable | 2 to 3 cards from different angles or cases (notes 03, 08) | Anki-only |
| No yes/no, avoid pattern-matchable wording | Not applicable | Required (note 08 section 2) | Anki-only |
| Bloom level of the target | Not specified | Remember, understand, apply, analyze matched to goal (note 08 section 3) | Anki-only |
| Stable ID | Frontmatter `anki-ids` stores them | `<note-id>.<prompt-slug>` as first field (note 08 section 4) | Anki-only, but stored on the atomic note |
| Diagram or spatial content | Allowed (kind `diagram`) | Not a Cloze. Recommend Image Occlusion; user creates it (card-design.md) | Anki-only handling |
| Calculation | Allowed in a procedure or formula note | Not in routine cards. Practice set instead (note 03) | Anki-only handling |
| Cluster has purpose, mechanism, consequence | Held inside one note | Must hold across sibling cards, each still self-contained (card-design.md, quality gate 4) | Shared goal, different location |

### When does an atomic note already make a good card?

An atomic note is probably already one good card, or close to it, when all four hold (inferred from the table above):

1. The idea is a single short target: a definition with a term, one causal link, one contrast attribute.
2. The answer fits one word, phrase or short clause.
3. The prompt can include enough context without copying the note body.
4. The goal says retention is wanted (not interest-led by default).

Typical fits, using the per-kind table in research note 08 section 4:

| Atomic kind | Already a card? | Extra split needed |
|---|---|---|
| Definition | Usually yes, 1 card | Optionally add a contrast with the nearest neighbour (2 to 3 max) |
| Claim | Rarely. A claim holds reasoning and qualifiers. | Split into one why card per causal link, plus one new-case prediction (2 to 4) |
| Procedure | No | One card per decision point (next step, trigger, why the step exists) |
| Comparison | No | One card per contrasting attribute (2) |
| Example | Rarely | Usually 0 or 1, as context for another card |
| Formula | Partly | Meaning, direction, assumption (1 to 3). Calculation to practice. |
| Diagram | No | 0 cards. Image Occlusion recommendation. |
| Question | Unknown | The Anki skill's table has no row for `question`. Open question 4. |

Rules of thumb for the extra split:

- Count the independent answers in the note. Each is a card candidate. A note with one answer needs no split.
- Anything needing a list, steps in order, or a derivation does not become a card. Route it to teaching note or practice.
- The Brainstorm categories lack dates and people ("Maybe add something for dates, people", Brainstorm). These would be short single-answer targets, so likely good cards, but no card rule exists for them yet.

---

## (d) Open questions for Benjamin (max 5)

1. **Do the three recall questions repeat your annotation?** The Atomic skill asks Q1 to Q3 from memory after you have already chosen what to link. Do you want them as the retrieval step (good friction, extra effort), or is your wikilink choice enough and the questions only ask "what surprised you"?
2. **How much of each atomic note do you write?** The cheapest human input that still makes you generate is a one-sentence gist, spoken or typed, before the agent drafts. Is that acceptable, or is even that too much given "takes too much time to stay consistent"?
3. **Is making cards part of the learning you want to keep?** You agree card-making teaches but chose not to spend time on it (Memo section 3). Should the design assume the learning moves earlier (annotation and gist), or should you still write one or two cards per note yourself?
4. **How should `question`, dates and people notes become cards?** The card rules have no row for `question`, and your category list may add dates and people. Should those be added to the audit and given card shapes now?
5. **Should the agent show its own candidates?** After your annotation pass, would you want the agent to list ideas you did not link (diff view), knowing it could anchor your view of importance? Or should it stay silent until you ask?
