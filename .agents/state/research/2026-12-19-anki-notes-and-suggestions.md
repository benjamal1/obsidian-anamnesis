# Anki for Anamnesis: notes, tools, and suggestions (2026-12-19)

This note joins four research reports into one read. The full per-page notes are in these files:

- `2026-12-19-anki-matuschak-hub.md`: every note linked from Andy Matuschak's [Spaced repetition memory system](https://notes.andymatuschak.org/z2D1qPwddPktBjpNuwYFVva) hub, outside the two clusters below (35 notes, plus 12 notes one level down).
- `2026-12-19-anki-matuschak-prompts.md`: the prompt-writing cluster, the attention and synthesis cluster, every note one hop from them, and his essay [How to write good prompts](https://andymatuschak.org/prompts/). Eleven linked notes return 404 because they are unpublished; that file lists them.
- `2026-12-19-anki-tools.md`: the plugins and add-ons you named, plus tools and research that pick or write cards.
- `2026-12-19-anki-project-research.md`: what this project already found and decided about cards.

"Navigate through all the pages" meant the hub, every note it links to, and one hop further for the two clusters that bear most on card design. The whole site has thousands of notes on other topics.

## 1. Notes on Matuschak's memory system notes

### 1.1 Why the system works

- Trying to recall something strengthens memory more than rereading it. This is the testing effect. It holds without feedback and across subjects. Producing an answer (short answer, cloze) beats recognizing one (multiple choice). ([Testing effect](https://notes.andymatuschak.org/zTpJdbe6ub7uhBFLuHkFsrT))
- Reviews spread over separate days beat cramming. Each successful review makes the next gap longer. ([Spacing effect](https://notes.andymatuschak.org/z4KScVkQCD2XmVwvSDUbZtn))
- Gaps grow geometrically, so a steady stream of new cards keeps the daily load about flat. A few minutes a day keeps thousands of answers. ([Extremely efficient](https://notes.andymatuschak.org/z64yjxVfMvJTSAjWFpyEtnA))
- About 20 new prompts a day keeps reviews near 10 minutes. ([Maximum intake rate](https://notes.andymatuschak.org/zQQjjGJKWXbiA67R4jhzvz8))
- Scheduling details matter less than what the cards ask and why you care. He does not tune schedules. FSRS already handles expected failures better than older algorithms. ([Optimizing schedules](https://notes.andymatuschak.org/zYK41LaWjuWkRmv3ZGnNmoF), [Simple algorithms mistreat expected failures](https://notes.andymatuschak.org/zKmMYFJ7xhbddLaxTfLYgdB))

### 1.2 What the system is for

- **Memory is a choice.** You decide to remember something, and the system makes that cheap. ([Memory a choice](https://notes.andymatuschak.org/zSTqsQ4ATXB61k3Z43TforN))
- **It is not only for facts.** Well-written prompts can build conceptual understanding: attributes, similarities and differences, parts and wholes, causes and effects, significance. ([Conceptual understanding](https://notes.andymatuschak.org/z9Vi7YVx7NzxU2wawNgsJbk))
- **It can program attention.** A prompt can bring an idea back at the moment you might use it, such as "What should I ask myself when I notice X?". This is a salience prompt, and it is not a memory test. ([Program attention](https://notes.andymatuschak.org/zB92WZZ5baBHKZPPbWMbYEv))
- **It can prompt application, synthesis, and creation.** Example: "Name a soup you might make with stock (give an answer you haven't given before)." The answer changes each time. Only self-graded systems such as Anki can grade these. ([Application, synthesis, creation](https://notes.andymatuschak.org/z4KxfCZPkVEf2R8nayLJZBG))
- **It can work like a catechism.** Open questions with a blank back ("What unsolved question about X do I find most fascinating right now?") keep a question alive over months. ([Catechism](https://notes.andymatuschak.org/zPtcwHaKGoLEZRzSoScYXha))
- He suggests calling these "practice systems", not "memory systems", because they do more than store facts. ([Practice systems](https://notes.andymatuschak.org/zUdBBp4QwMGcUujgfbyBZcC))

### 1.3 Why people quit

- **Writing good prompts is hard, and it is the limit.** The bottleneck is writing enough good prompts, not the schedule. ([Hard](https://notes.andymatuschak.org/zKy4FsHTcf8LdkgXkMueeGL), [Limiting factor](https://notes.andymatuschak.org/z2ySBuuMjHwuewNBi65YmXD))
- **Reviews must feel connected to what you care about.** He calls emotional connection to the session the main thing to optimize. Cards about things you no longer care about become "orphans" and make review boring. ([Emotional connection](https://notes.andymatuschak.org/zPiRwRHQxGfF9Zej765PB8M), [Disconnected](https://notes.andymatuschak.org/zEmEnm29YT9Lp4mnWzPVQZJ), [Boring without new prompts](https://notes.andymatuschak.org/zgpG2pyVtsVgvoXTj1dfDU))
- **Benefits show up late, and review makes memory feel worse than it is**, because you mostly see what you are about to forget. ([Slow benefits](https://notes.andymatuschak.org/z8a6SPMmmTjzDGkbCmJP75Y), [Feels worse](https://notes.andymatuschak.org/z7eDbmw9aUV7FCYYVstUQz4))
- **Other people's prompts rarely work.** You lose the generation effect, and you lack their context. Self-made cards beat premade ones (d = 0.45 for definitions, 0.29 for application). ([Another person's prompts](https://notes.andymatuschak.org/zAPNwLWboaoymgEAPyUwjnT), [Write your own?](https://notes.andymatuschak.org/zV7ho8fLnyvPCGV3zpLFTHb))

### 1.4 How to write good prompts (the essay)

Five properties of a retrieval prompt:

1. **Focused:** one detail at a time.
2. **Precise:** it says exactly what it asks for.
3. **Consistent:** it asks for the same answer every time.
4. **Tractable:** you can almost always answer it.
5. **Effortful:** the answer is not trivial to infer.

Other rules: write more prompts than feels natural, because an easy prompt costs 10 to 30 seconds in its first year. Ask "why" and "how", not yes or no. Learn lists as one cloze per item in a fixed order. Strip procedures to keywords and ask about each one. ([How to write good prompts](https://andymatuschak.org/prompts/))

### 1.5 What he says about machine-written prompts

- **Choosing targets is the hard part, not writing.** A model cannot know your interests or goals. A highlight "mostly does the job" of choosing. ([Targets](https://notes.andymatuschak.org/zPZqDQquq8TAxRVqCQTkxkq))
- **Models write well for simple facts** when they get a chosen target, principles, a one-word angle hint ("why", "notation"), and surrounding text. ([Angle hint](https://notes.andymatuschak.org/zRQJZytpQme5JHS83MSboQ4), [First try](https://notes.andymatuschak.org/zJRDpsHzhrx87XxabV5jqXg))
- **Models fail on concepts.** They test what the text says, not what it means. They do not ask for examples, non-examples, or purpose unless told to. ([Concepts](https://notes.andymatuschak.org/zGkLPdiEs7Qohkesq7TNiBe))
- **Personal notes are better input than raw text**, because they already hold what you care about. ([Targets](https://notes.andymatuschak.org/zPZqDQquq8TAxRVqCQTkxkq))

## 2. Does anything already pick which notes deserve cards?

No. No existing tool picks cards from a reader's marks and note kinds. ([tools report](2026-12-19-anki-tools.md))

- **Card writers exist, card pickers do not.** Ankinator, Auto Anki, Cardsmith, and Qard write cards from whatever note you hand them. ObsidianKi is the only one that picks notes, by tags, note age, and how often a note was processed.
- **The best evidence says your marks are the selection.** [Memory Machines](https://memory-machines.com/report) (Kirkby and Matuschak, April 2026) tested 42 experienced readers. Readers agreed on what to keep only 39% of the time. The researchers mapped each topic of interest to a passage before the study. Intersecting those passages with a reader's highlights halved unwanted prompts. No model inferred the interests.
- **Models rarely miss the target; they fail on construction.** Off-target prompts were about 10% of output, and judges caught them about 93% of the time. The expensive failure is a prompt that looks fine but drifts in review (their tier T1). The best generator, GPT-5.2, was still unusable about a third of the time.
- **Judges catch some problems, not drift.** A rubric judge caught "lacks context" well (F1 0.85 to 0.87). It caught "many valid answers" (F1 0.32 to 0.50) and "wordy" (0.07 to 0.37) poorly. Precision rose from 56% to 78% only when the judge saw already-rated prompts for the same passage, which the authors call "impractically helpful". Anamnesis will not have rated prompts for your passages. The rated dataset, `laddermedia/srs-prompts` (about 1,500 prompts), is [public](https://github.com/laddermedia/memory-machines).
- **Two vault rules do not apply.** `importance-criteria.md` (five criteria for a new note) and the "interest-led reading gets no cards" rule in `scope-and-routing.md` are not part of Anamnesis. ([project report](2026-12-19-anki-project-research.md), section 4.9)

**What this means:** the "agent suggests takeaways" step makes you choose twice, once when you mark and again at the wrap-up. Your marks and the Atomic notes you keep are already the targets. The agent's real job is to write good cards for them.

## 3. The other plugins and the Gemini summary

| Tool | Verdict for Anamnesis |
|---|---|
| [AnkiConnect](https://ankiweb.net/shared/info/2055492159) | Keep. Every sync tool uses it. Its October 2026 update broke Obsidian_to_Anki, so test against the current API. |
| [Anki Flashcard Sync Pro](https://community.obsidian.md/plugins/anki-cloze-sync-pro) | Do not use. You write card blocks by hand, which is more work. Borrow its rule to pause a card, not delete it, when its note changes. |
| [Ankinize](https://ankinize.com/docs) | Not relevant now. It is a self-hosted Anki sync server, not a card tool. |
| [Incremento](https://ankiweb.net/shared/info/1013949798) | Not as the core, because it lives in Anki. Its idea of priorities for revisit topics is worth copying. |
| [Yanki](https://github.com/kitschpatrol/yanki-obsidian), [Simple Anki Sync](https://github.com/lukmay/simple-anki-sync) | Do not use. One note equals one card does not fit Atomic notes. Borrow the `obsidian://` link on each card that opens the exact note. |
| [Dynamic Cards](https://ankiweb.net/shared/info/1902186394) | Optional add-on for Memorize cards. An LLM rewords the card at each review. Nothing to build. |
| [Obsidian Spaced Repetition](https://github.com/st3v3nmw/obsidian-spaced-repetition) | Shows that "review this whole note again" works, but in Obsidian, not Anki. |

**Gemini's FSRS advice, checked against [Anki's deck options](https://docs.ankiweb.net/deck-options.html) and the [FSRS tutorial](https://github.com/open-spaced-repetition/fsrs4anki/blob/main/docs/tutorial.md):**

| Gemini claim | What the sources say |
|---|---|
| Put idea cards in their own preset | Correct. A preset keeps its own parameters and retention. |
| Desired retention 0.70 to 0.75 | Allowed; 0.70 is the lowest Anki accepts. No source recommends it for memory, but forgetting is not a failure for revisit cards. |
| Never optimize parameters | Wrong for normal decks; the docs say to optimize about monthly. It holds only for a preset whose grades do not mean "I recalled it". |
| Use the buttons as an interest signal | No source. FSRS assumes the buttons rate recall. Use suspend, a flag, or a tag for "less of this" instead. |

## 4. What the project already has, and where it conflicts

From `2026-12-19-anki-project-research.md`:

- **Evidence we already cite:** recall beats rereading at a delay (Roediger and Karpicke 2006). The first test works best after a delay (Glover 1989). Recall of the whole source beats recall section by section (Stern and Halamish 2023). Feedback helps most after an error (Pashler et al. 2005).
- **Built and working:** the card gate in `src/anki/gate.ts`, nine kinds with card counts per kind, `Anamnesis::<course>` decks and `anamnesis::*` tags, a guard that never changes cards with reviews, the next-day recall card per source, new-angle cards for weak cards, and stats.

Conflicts, now settled by your feedback:

1. **Empty notes.** An empty note is never card input. Cards come only from notes you have written in, so you shape every card.
2. **Choosing twice.** The takeaway step goes. Your marks and the notes you write are the selection.
3. **Card types.** Every card stays a Cloze note. Cloze also holds a plain question and answer (`question<br>{{c1::answer}}`). A card's purpose sets its deck and its rules, not its note type.
4. **Kind `question`.** `/save` questions become Revisit cards. You save a missed `/check-understanding` question into a note yourself, and it becomes a Memorize card like any other.
5. **Cards per note.** There is no limit. The agent writes as many cards as your note supports.

### What the built code does today (your comment 12)

| Part | Today | Keep? |
|---|---|---|
| Card drafting (`flows/marks.ts`) | Drafts and pushes cards the moment the Atomic note is created, from its body, with no review | Change. Drafting moves to the wrap-up, after you write in the note |
| Card limits per kind (`core/kinds.ts`, `gate.ts`) | 0 to 4 cards per kind; the gate blocks extras | Remove the limits. Keep the card shapes as angle hints |
| Format gate (`anki/gate.ts`) | One deletion, no yes/no, length caps, "Must mention" for why cards, no answer in Extra | Keep. Runs before you see the list |
| Decks, tags, `obsidian://` link (`anki/push.ts`) | `Anamnesis::<course>`, `anamnesis::*` tags, a link back to the note | Keep |
| Never edit reviewed cards (`anki/guard.ts`) | Blocks changes to a card with reviews | Keep |
| Next-day recall card (`flows/recall.ts`) | One card per source, due tomorrow | Keep, as each reading's Revisit card |
| New-angle cards for weak cards (`flows/recall.ts`) | Offers one new card from a new lens, once per card; pushed after you confirm | Keep. A card is weak at 2 lapses; a single Again no longer counts |
| Stats and status line (`anki/stats.ts`) | Recall grade, 30-day retention, ideas left | Keep for now; low cost |

The project never researched revisit or synthesize cards, how to schedule them, or how to route a note to a purpose.

## 5. Proposal for the Anki part of the spec (revised after your feedback)

### 5.1 The wrap-up

1. You press Finish reading.
2. The agent drafts cards for every Atomic note from this source that you have written in. Empty notes get none.
3. The cards are checked before you see them (5.5). A card that fails is rewritten once. If it still fails, it is dropped and logged. You never review a card that will then be rejected.
4. You see one list. Every card is kept by default. You skip any card you do not want. A skipped card is gone.
5. The plugin pushes the kept cards. If Anki is closed, they wait and push later. Nothing comes back for review again.

There is no takeaway step. Memory Machines gives no evidence that a model's summary of your focus improves cards, because its readers' interests were mapped by the researchers, not inferred.

### 5.2 Card input

- **Your note.** The text you wrote, including any reflection inside it, is the main input. Your own words carry what struck you, which Memory Machines says a good prompt must keep.
- **The kind.** It is the angle hint Matuschak found models need.
- **The source.** The marked sentence and its paragraph are context. They may carry the wording only for simple facts: a definition, a person, a formula symbol.
- **Outside context.** Only the reading context brief, when you have run it. The card agent does no research of its own, so nothing unverified becomes a card you memorize.

### 5.3 Two purposes, one note type

Revisit and Synthesize merge: they share a preset, a meaning for the grade, and a gate. Every card is a Cloze note.

| | Memorize | Revisit |
|---|---|---|
| Goal | Recall it exactly | Bring an idea back to think with |
| Card shape | Cloze, or `question<br>{{c1::answer}}` | A question that asks for a new answer, an open question, or a salience prompt ("What should I ask when I notice X?"), with your current thinking in the deletion |
| Grade means | I recalled it | Normal reminder |
| Deck and preset | `Anamnesis::<course>`, FSRS defaults, retention 0.90, optimize monthly | A Revisit subdeck with its own preset, retention about 0.75, never optimized |
| Gate | Today's format gate | Must link to its note; no single-answer checks |

Every card links back to its Atomic note with `obsidian://`.

### 5.4 Kind, purpose, and angles

No limit on cards per note or idea. The agent writes as many as your note supports and adds no filler cards.

| Kind | Purpose | Angles the agent must cover |
|---|---|---|
| definition, formula | Memorize | From the `feynman-technique` skill: the mechanism before the name (a card that asks only for the name is Feynman's "bird" trap), the idea restated without the new word, an example, where the picture breaks, why it exists |
| person, procedure, comparison | Memorize | Today's shapes |
| claim, argument | Memorize | What is claimed; why the author claims it; where it breaks or what objects to it; historical or scientific context when your note or the context brief gives it |
| example | Revisit | "Give another instance you haven't given" |
| question (from `/save`) | Revisit | Keeps an open question alive |
| thoughts (new) | Revisit | One card with your reaction and its context: the passage it reacts to and the source |
| diagram | Image occlusion hint | Unchanged |

### 5.5 Checks before you see a card

1. **Format gate in code.** The existing `gate.ts` rules, without the card limits.
2. **One LLM judge pass.** It uses the Memory Machines tiers (T0 off-target, T1 drifts, T2 needs polish, T3 ready). It checks the two problems models catch reliably: off-target and lacks context. It also checks the angle rules in 5.4.
3. **You.** Models cannot tell a drifting card from a good one (T1 vs T2). Your skip is the only filter for that, and no build step replaces it.

There is no omp advisor. It reviews every turn of a session, and card drafting is one call, so it would repeat the judge's work at extra cost.

### 5.6 Dropped

The takeaway step, the card limits per kind, the intake limit (Anki's new-cards-per-day setting covers it), Dynamic Cards (out of scope), and the "interest-led reading gets no cards" rule.

## 6. Decisions for you

All settled:

1. `thoughts` is an Atomic kind. The note class of the same name, used by 16 notes (14 brain dumps), is renamed `braindump` in the migration.
2. A thoughts note gets one Revisit card with the reaction and its context.
3. The next-day recall card stays as each reading's Revisit card.
4. New-angle cards stay. A card is weak at 2 lapses, and each card gets one offer. A leech (8 lapses by default) already has 2, so it needs no rule of its own.
5. `importance-criteria.md` is not part of Anamnesis.
