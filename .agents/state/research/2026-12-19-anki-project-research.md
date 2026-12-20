# Anki in Anamnesis: what the project already knows (2026-12-19)

## 1. What we already found

### Retrieval, timing, recall after reading
- **Recall beats rereading at a delay.**
  - One week later: 56% recalled after one recall attempt vs 42% after rereading. Rereading won at 5 minutes. [Roediger & Karpicke 2006](https://learninglab.psych.purdue.edu/downloads/2006/2006_Roediger_Karpicke_PsychSci.pdf). Source: `.agents/state/research/2026-12-15-remember-without-annotations.md`.
  - Read-recite-review beat rereading and note-taking. It took 13.5 min vs 17.5 for notes. [McDaniel et al. 2009](https://bpb-us-w2.wpmucdn.com/blogs.charleston.edu/dist/6/250/files/2025/01/McDaniel-Howard-Einstein-2009.pdf). Same file.
- **Practice tests:** g = 0.51 vs restudy, and feedback added little. [Adesope et al. 2017](https://doi.org/10.3102/0034654316689306), taken from a summary because the full text was blocked. Same file.
- **The first test should come after a delay.**
  - A free-recall test two days after reading helped the final test. The same test right after reading did not. [Glover 1989](https://gwern.net/doc/psychology/spaced-repetition/1989-glover.pdf), Exp. 2.
  - The long-term gain came from a delayed first test. [Karpicke & Roediger 2007](https://learninglab.psych.purdue.edu/downloads/2007/2007_Karpicke_Roediger_JEPLMC.pdf).
  - Source: `2026-12-15-recall-after-reading-method.md`.
- **Recall the whole source, not each section.** Section recall scored higher in practice (0.81 vs 0.54) but lower two days later (0.37 vs 0.45). This held for ADHD students too. [Stern & Halamish 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10715433). Sources: the recall-method file and `docs/research/memory-argument.md` (section 3).
- **Free recall vs cued recall.**
  - Free-recall practice won on all final test types: 10.75 idea units vs 8.44 for cued, 7.20 for recognition, 3.71 for control. Glover Exp. 4.
  - Short-answer (cued) practice kept the targeted facts better. Free recall kept more of the rest and raised interest. [Endres et al. 2020](https://link.springer.com/article/10.1007/s11251-020-09526-1).
  - Source: the recall-method file.
- **Feedback.**
  - Showing the right answer after an error raised one-week retention by 494%. After a correct answer it did almost nothing. [Pashler et al. 2005](https://wixtedlab.ucsd.edu/publications/wixted/Pashler_et_al._(2005).pdf).
  - Feedback at the end beat item-by-item feedback, 0.56 vs 0.45. [Butler & Roediger 2008](http://psychnet.wustl.edu/memory/wp-content/uploads/2018/04/Butler-Roediger-2008_MemCog.pdf).
  - Checking against an idea-unit list cut overconfidence. [Dunlosky et al. 2011](https://doi.org/10.1080/17470218.2010.502239).
  - Being able to look back after the test raised willingness to self-test from 18% to 42%. [Karpicke, Butler & Roediger 2009](https://learninglab.psych.purdue.edu/downloads/2009/2009_Karpicke_Butler_Roediger.pdf).
  - Source: the recall-method file.
- **Lectures and videos:** recall at the end of each segment cut mind-wandering from 41% to 19%. [Szpunar et al. 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3631699). Source: both recall files.
- **ADHD.**
  - Retrieval practice helps ADHD students as much as controls (Minear 2023: 0.52 tested vs 0.46 restudied).
  - Final recall was 0.07 for items never retrieved and 0.97 after four retrievals.
  - 22% of ADHD students never self-tested, vs 0% of controls. Retrieval does not close the encoding gap.
  - Source: `docs/research/memory-argument.md` §3, §5 O2, citing the vault source notes marked [CHECK]. [PMC10397724](https://pmc.ncbi.nlm.nih.gov/articles/PMC10397724/).
- **Friction.** Copper: each extra step lowers the chance of starting. Barkley: help belongs at the point of performance. Source: `memory-argument.md` §3.
- **High-utility techniques.** Practice testing and spaced practice are the only two rated high utility. [Dunlosky et al. 2013](https://doi.org/10.1177/1529100612453266). Source: `2026-12-01-active-reading-annotation.md`.

### Generation, and who makes the card
- **Self-made cards beat premade ones** at 48 hours: memory d = 0.45, application d = 0.29. The gain held even for copy-and-paste cards. [Pan et al. 2023](https://doi.org/10.1037/mac0000083). Source: `memory-argument.md` §5 O1.
- The defense in that file is that choosing the material carries the benefit. This is marked [INFERENCE] there, and it is "a claim to test".
- A one-line gist before the agent drafts was proposed as a generative step. It is still open as AE-D2. Sources: `memory-argument.md`, `2026-12-15-project-goal.md` 4.2, and spec Open Question 1.
- **Generative learning** (select, organize, integrate). [Fiorella & Mayer 2016](https://link.springer.com/article/10.1007/s10648-015-9348-9).
- **Self-explanation:** g = 0.55. [Bisra et al. 2018](https://link.springer.com/article/10.1007/s10648-018-9434-x).
- **ICAP** (passive, active, constructive, interactive). [Chi & Wylie 2014](https://eric.ed.gov/?id=EJ1044018).
- The last three sources are cited in the active-reading file and `memory-argument.md` §4.
- **Guessing before the answer:** g = 0.54 on the item asked, 0.04 on other material. [St. Hilaire et al. 2023](https://link.springer.com/article/10.3758/s13423-023-02353-8). Source: `2026-12-15-question-types-and-diagnostic-answers.md`.
- **Refutation texts:** g = 0.41. This is the basis for "card states the wrong idea, then corrects it". Source: the recall-in-workflow decision.

### Desirable difficulty and the illusion of competence
- Practice performance misleads. Rereading feels better in the moment, so students pick the wrong winner. Recall practice beat concept mapping by d = 1.50 at one week. [Karpicke & Blunt 2011](https://learninglab.psych.purdue.edu/downloads/2011/2011_Karpicke_Blunt_Science.pdf). Source: the remember-without-annotations file.
- The Nov 17 memo mentions "difficult teeth", likely "desirable difficulties", then drops it. Source: `docs/research/111726-thoughts-educ1485finalproject.md` §4.
- Plain GPT-4 raised practice scores by 48% and cut exam scores by 17%. A hint-only tutor mostly removed the harm. [Bastani et al. 2025](https://pubmed.ncbi.nlm.nih.gov/40560616/). Source: question-types file.

### Highlights, summaries, and cards that make "inert" knowledge
- **Highlighting.**
  - Learner highlighting: g = 0.36.
  - Rereading your own highlights: g = -0.06.
  - Highlighting plus a second activity: g = 0.82.
  - [Ponce et al. 2022](https://link.springer.com/article/10.1007/s10648-021-09654-1). Source: active-reading file and `memory-argument.md` §4.
- **Summaries and takeaways give mixed results.** Students picked weak main points, and five experiments found no gain over restudy. [Spirgel & Delaney 2016](https://eric.ed.gov/?id=EJ1090979). Source: the remember-without-annotations file.
  - This matters for the wrap-up. The file's suggested agent move is to "ask for 3 takeaways before showing any summary", then "list missed points".
- **Inert knowledge.** Flashcards can make decontextualized, "inert" knowledge (Brown, Collins & Duguid 1989; HPL p. 9, p. 51).
  - Agarwal 2019: fact quizzes alone did not help higher-order questions.
  - The defense: keep the source sentence, use links, and use 2 to 3 angles and new cases (research note 08).
  - Source: `memory-argument.md` §5 O3.
- **His own experience.** He learned by missing a card, seeing a related card, and thinking "oh, these two connect". His goal is "to understand and remember... well enough to explain it", and "the goal is not memorization". Source: Nov 17 memo §2, §6.
- **Spaced review of notes is "still passive"** (Obsidian Recall, random note). In the memo he proposed a separate skill that asks him questions about a note "without creating extra Anki cards". Source: Nov 17 memo §8 to §9.

### Card-making rules (from his vault research notes 03, 04, 05, 08)
- One `{{c1::}}` per card, and gradeable in seconds.
- The card shape follows the level: Cloze for remember, `Why...?` for understand, a new case for apply, "what's wrong" for analyze.
- Each idea gets 2 to 3 angles. Extra holds `Must mention` and `Common error`.
- Card counts per kind stay low. Over-carding is the usual LLM failure.
- Stats are a diagnostic: "a weak card is a diagnostic, not a verdict".
- Source: `.agents/state/research/2026-12-15-anki-card-plan.md` and `2026-12-01-inventory-annotation-atomic-anki.md` (REV-10 to REV-13).
- Research note 08 also has a staged mastery heuristic: introduced, durable recall, explained, applied. Source: inventory REV-11.

### Existing aids for "which notes deserve cards"
- **Atomic-note importance rubric.** Five criteria: goal, reasoning, connection, surprise, durability. A note passes on two. The vault has not tuned it yet ("Kept: None yet").
- **Vault Anki skill, `scope-and-routing.md` step 2:** interest-led material gets no cards unless he picks a few ideas.
- **Passing the note bar is not the card bar.** Passing the atomic-note bar does not mean a note passes the card bar.
- **Four-part test for "this note already is one card":**
  1. The target is single.
  2. The answer is short.
  3. The prompt carries its own context.
  4. Retention is the goal.
- **Routing list:** card, teaching note, practice, visual, reference, exclude.
- The four items above are all in `.agents/state/research/2026-12-01-human-vs-ai-roles.md`, section (c) and stage 3 (lines 139 to 143, 185 to 243).
- **Recall idea list.** It has 6 to 15 idea units per source, each marked `linked` or `unlinked`, with kind and exact source sentence. It already ranks a source's main ideas. Source: `obsidian-plugin/skills/anamnesis-recall/SKILL.md`.

### AnkiConnect facts that were checked
- Calls: `cardsInfo`, `getReviewsOfCards`, `findCards`, `setDueDate` (`days: "1!"` makes a card due tomorrow), `getNumCardsReviewedByDay`.
- Anki stores only the button he pressed, not which idea he missed.
- Sources: [AnkiConnect API](https://github.com/FooSoft/anki-connect/blob/master/API_LEGACY.md), `2026-12-15-anki-stats-for-recall.md`, and the spec probes in `2026-12-15-spec-anamnesis.md`.

## 2. What was decided

| Item | Decision | File, date |
|---|---|---|
| Card skill | `anamnesis-cards`, built from `active-teaching/references/cards.md` plus the `anki` scripts. The vault `anki` skill and `cloze_store.py` are not packaged. | anki-card-plan, Dec 15 |
| Approval | No confirm step. The gate is code, not judgment. | anki-card-plan; project-goal 4.4, Dec 15 |
| Gate rules | Block a card when: it has more than one deletion or a deletion other than c1; a deletion holds `{}`, `::` or `$`; the answer is yes/no; the prompt is over 30 words or the answer over 20; a Why/How card lacks `Must mention`; Extra gives away the answer; the source or kind is missing; a card is a duplicate; there are more cards than the kind allows. | anki-card-plan; `obsidian-plugin/src/anki/gate.ts` |
| Kinds and counts | definition 1-3, claim 2-4, argument 2-3, procedure 1 per decision point (max 4), comparison 2, example 0-1, formula 1-3, person 1-2, diagram 0 (Image Occlusion hint). `question` and `fact` have no card row. | anki-card-plan; spec-anamnesis; `src/core/kinds.ts` |
| Card format | All cards are Cloze, except the source recall card, which is Basic. Math uses `\(...\)`. | anki-card-plan |
| Deck | `Anamnesis::<course>`, else the first topic tag, else `General`. | spec-anamnesis "Deck"; `src/core/frontmatter.ts` `deckFor` |
| Tags | `anamnesis`, `anamnesis::src::<source>`, `anamnesis::kind::<kind>`, `anki-id::<id>`. The recall card adds `anamnesis::recall`. | anki-stats; spec-anamnesis |
| Studied cards | Never updated or deleted when reps > 0. A guard module refuses writes outside Anamnesis tag or deck. | anki-card-plan; spec-anamnesis "Safety guard"; Process log Dec 15 "Answers in ink" |
| FSRS | Keep the default parameters. Stats never change scheduling. | journey-map §2, §6, Dec 15; anki-card-plan |
| Recall loop | One Basic card per source ("What do you remember from <Source>?") is due tomorrow via `setDueDate "1!"`. The back holds the idea list with his links marked. Again or Hard opens up to 5 unlinked ideas to confirm or skip. The card is kept forever. This replaced the earlier next-day blank-note recall plan ("Why would I recall outside of Anki...?"). | project-goal 4.3a; recall-in-workflow-decision (superseded parts); Process log 09:10 Dec 15 |
| Weak cards | 2 or more lapses, or a last answer of Again, gives one new-angle card (contrast, then new case, then cause, then significance) after he confirms. No new card past the kind's maximum plus one. | anki-stats; anamnesis-cards; `src/flows/recall.ts` |
| Stats | Read once per Anki day, on Obsidian start or when a source opens. 30-day retention shows only after 10 reviews. Stats stay out of frontmatter. | anki-stats; project-goal 4.4a |
| When cards are made (Dec 15) | Right after each mark. | user-workflow (now superseded); spec-anamnesis |
| When cards are made (Dec 15 evening, then Dec 19) | Only at the wrap-up. The agent suggests takeaways, he keeps, edits or skips, the plugin syncs notes and cards, and blocked cards are listed. | journey-map stage 4; `docs/diagrams/fileclass-maps.html` §1f; Process log 17:33 Dec 19 |
| Atomic notes (Dec 19) | Start empty and stay empty until he opens them. Then he picks /fill, /discuss, or writes the note himself. | `GLOSSARY.md` "Atomic note"; Process log 19:08 and 20:30 Dec 19 |
| `/check-understanding` misses | Suggest saving a missed question as a note so it gets a card. | fileclass-maps 1d; Process log 20:58 Dec 19 |

## 3. What exists in code today
- **`obsidian-plugin/src/anki/`**
  - `connect.ts`: AnkiConnect at `127.0.0.1:8765`, with Closed and Error types.
  - `guard.ts`: Anamnesis deck and tag guard, reps > 0 refusals, `answerCards` refused.
  - `gate.ts`: pure gate (rules above), judged on the text as Anki shows it.
  - `push.ts`: `pushCards`, `pushRecallCard`, `undoPush`, `updateIfUnstudied`, `findById`, `ankiHtml`.
  - `stats.ts`: per-source and per-kind 30-day retention (Hard and above counts as recalled; needs a minimum number of answers), recall grade, weak cards, status line.
  - Tests cover each file, plus a live test against `Anamnesis::_test`.
- **`src/core/kinds.ts`:** a table of 9 kinds with title format, min and max cards, and shapes. A kind with no rules falls back to the definition plan.
- **`src/flows/marks.ts` `makeAndPushCards`:**
  - Drafts cards from the atomic note body plus the source sentence and his missed picks, using the strong model.
  - Gates the cards, then pushes them.
  - Writes `anki-ids` and `anki-status: anki-made`.
  - Keeps the job pending when Anki is closed.
  - It runs when he marks a link, not at a wrap-up.
- **`src/flows/recall.ts`:**
  - `finishSource`: the agent writes the idea list, then the plugin pushes the Basic recall card and sets `status: read` and `annotations-done`.
  - `checkStats`: reads stats once per Anki day.
  - `offerMisses`: shows up to 5 unlinked ideas after Again or Hard.
  - `offerNewAngles`.
- **Skills:**
  - `obsidian-plugin/skills/anamnesis-cards/SKILL.md`: card rules, per-kind table, Extra rules, self-check, gate list, new-angle lens order.
  - `obsidian-plugin/skills/anamnesis-recall/SKILL.md`: idea list, misses, weak cards.
- **Not in code:** the wrap-up or takeaway step, "notes stay empty until opened", card purposes, any card type other than Cloze and the one Basic recall card, and any selection step deciding which notes get cards (every labeled mark gets cards).

## 4. Open or conflicting items
1. **Empty notes vs card input.** Cards are drafted from the atomic note body (`marks.ts`). On Dec 19 notes became empty until he opens them (GLOSSARY, Process log 20:30 Dec 19). At wrap-up most kept notes may be empty. So either cards come from the source sentence, or the agent fills notes he never opened, which goes against "filled notes nobody reads pile up". [INFERENCE]
2. **Wrap-up workload.** The journey map put a guided takeaway step before any card ("cards pushed before deciding what matters" is listed as bad friction). Dec 15 had no such step: he chose by marking, and recall was one tap. Now he decides twice, once by marking and again at the wrap-up. He finds this too much work. Research has a warning that bears on it: students pick weak main points when summarizing (Spirgel & Delaney 2016), and each extra step lowers starting (Copper).
3. **Recall loop status.** It is built and working, but it is not in the journey map. It is an open question in `fileclass-maps.html` and in the Process log open threads ("Whether the Dec 15 recall loop stays").
4. **One purpose vs three.** All decided card types are Cloze memory tests with an "Again" grade. The journey map asks for "memorizing what needs to be memorized, revisiting what needs to be revisited" and "conceptual card types", still TBD. His memo wants understanding, not memorization, and calls note review via spaced rereading "still passive".
5. **Generation effect.** Agent-drafted cards are "premade" (Pan 2023). The gist-first fix (AE-D2) is still open. Empty-until-opened notes partly restore his own generation, but only for the notes he opens. [INFERENCE]
6. **Counts per note vs "1 per topic?"** His Dec 15 ink said "I don't know if it should be 1 card per note, maybe 1 per topic? agent can manage". The code sets counts per kind, often 2 to 4 per note (Process log 09:50 Dec 15 entry).
7. **Kinds.** `question` has no card row, but chat `/save` now makes kind-`question` notes, and missed `/check-understanding` questions are meant to become cards. `fact` is out of `atomic.md` in the spec, while the project goal said to add it.
8. **Smaller drifts.**
   - The design-spec draft still describes "fact highlights become cloze cards; check-yourself questions become basic cards" (`docs/report/design-spec-draft.md` §2). System C removed highlights.
   - The ICAP label for ask-and-answer is still "interactive" in one file and "constructive" in another.
   - The superseded user-workflow still shows per-mark pushes.
9. **Selection aids are unused.** The importance rubric, the interest-led default and the routing list exist in the vault and the roles note, but no skill or code uses them to pick which notes get cards.

## 5. Gaps (never researched)
- **Revisit cards.**
  - No study or design for a card whose aim is to look at a note, paper or idea again, rather than test recall.
  - Nothing on how to grade such a card in FSRS. A pass/fail grade drives the interval, so "Again" means something different here. [INFERENCE]
  - Nothing on deck or note-type separation, intervals, or linking the card back to the Obsidian note.
  - The only related material: Readwise Daily Review and half-life "Mastery" (`recall-after-reading-method.md` §5), and his memo calling spaced rereading passive. Matuschak's "memory system" note is named but never reviewed (journey-map §6, item 2).
- **Synthesize cards.**
  - No research on Anki prompts for application, connection across sources, or creation.
  - Nothing on how to write or grade open-ended prompts that change each time.
  - The closest pieces:
    - depth 3 "how does X connect to Y?" in the dropped recall design
    - "new case" and "significance" lenses
    - his "these two connect" habit
    - the Nov 17 quiz-agent idea that varies questions
- **Purpose routing.** Nothing on how the agent picks memorize, revisit or synthesize for a note, by kind or by his signal.
- **Load.** No time or effort data for the wrap-up, or for checking and fixing misses ("Not found: timing data... Test it on his first five sources", recall-in-workflow-decision).
- **Evaluation.** The planned test (self-made vs Anamnesis cards, two-day delayed recall) was never run.