# Andy Matuschak's "Spaced repetition memory system" hub: notes for Anamnesis's Anki design

Hub: https://notes.andymatuschak.org/z2D1qPwddPktBjpNuwYFVva

**Scope.** These are all the hub links outside the prompt-writing and attention/synthesis clusters, which the other researcher covers. All 35 loaded. Some links appear twice on the hub; each gets one section here. The "About these notes" link is site chrome and is not covered. After the hub notes there is a short appendix of second-level notes that matter for Anamnesis.

---

## 1. Testing effect
https://notes.andymatuschak.org/zTpJdbe6ub7uhBFLuHkFsrT
- Trying to recall something strengthens memory of it. Used as a learning activity, this is called "retrieval practice."
- The effect holds even with no feedback (though it is weaker) and even in open-book conditions. It has been shown across fields and age levels.
- Retrieval gives more durable memory than re-reading, even though people do worse during the practice itself (Roediger 2006). It also beats elaborative encoding and concept mapping (Karpicke & Blunt 2011; Karpicke & Smith 2012).
- Production formats (short answer, essay) show a bigger effect than recognition formats (multiple choice, true/false) (Kang et al. 2007). This may be the generation effect.
- Pan & Rickard (2018) found a medium-large transfer effect across test formats (d=0.58). Agarwal (2019) found that matching practice to the test type works best, and mixed practice is a good compromise.
- The effect may shrink or reverse on immediate tests.

**Applies to Anamnesis:** Memorize. Cards should ask him to produce the answer (Q/A or cloze), not to recognize it. Synthesize cards should be practiced in the same mode he will need later (application), per the matched-modality finding.

## 2. Spacing effect
https://notes.andymatuschak.org/z4KScVkQCD2XmVwvSDUbZtn
- Studying on separate occasions beats cramming. Each successful review flattens the forgetting curve, so the gaps can grow.
- Gaps should not grow without limit. The best gap depends on how long you need to remember. Mozer & Lindsey (2016) fit: optimal ISI = 0.097 × RI^0.812, valid only for retention intervals up to 1 year. It fits Cepeda et al. (2008) poorly.
- Kornell (2009), GRE vocabulary: 90% of participants learned more with spaced study, 6% with massed study.
- Proposed explanations: encoding variability, less concentrated effort, harder retrievals strengthen memory more, and predictive utility.
- The note itself ends with a dozen embedded Q/A prompts. This is an example of prompts living inside notes.

**Applies to Anamnesis:** Memorize. It supports leaving scheduling to FSRS. The retention-interval dependence hints that per-course retention targets (for example, final exam date) could matter [INFERENCE].

## 3. Spaced repetition memory systems are extremely efficient
https://notes.andymatuschak.org/z64yjxVfMvJTSAjWFpyEtnA
- Thousands of answers can be kept with a few minutes a day.
- Intervals grow geometrically (5 days, 2 weeks, 1 month, 2 months, 4 months...). If new cards are added at a constant rate, daily review load stays roughly constant.

**Applies to Anamnesis:** Wrap-up workload. Each Memorize card costs little, so the bar for "deserves a card" can be lower than it feels.

## 4. Spaced repetition memory systems make memory a choice
https://notes.andymatuschak.org/zSTqsQ4ATXB61k3Z43TforN
- Remembering normally happens by chance. With an SRS, writing a question makes it deliberate.
- Because it is cheap, the choice is "low-stakes." He compares it to a magic wand you point at anything that catches your interest.
- The same move works for any kind of material, which makes the SRS a general place for practice.
- Caveat: SRS does not solve "people forget most of what they read." Choosing details and writing questions for a whole text is effortful. The mnemonic medium (author-written prompts) is meant to fill that gap.

**Applies to Anamnesis:** Wrap-up workload. This states his problem exactly: covering a whole reading by hand is costly. It supports the agent drafting cards for him. It also suggests his own marks (interest impulses) should be the main trigger for cards [INFERENCE].

## 5. Supermemo
https://notes.andymatuschak.org/z2oUypiCEtPaDqNjbUsawCj
- The original digital SRS, by Piotr Wozniak.
- It includes related personal information tools, notably Incremental Reading.

**Applies to Anamnesis:** Revisit. Incremental reading (scheduling texts and excerpts, not just Q/A) is the classic precedent for Revisit cards.

## 6. Piotr Wozniak
https://notes.andymatuschak.org/zT8N3LTbePn2LVD7ZhJ5TLr
- Created Supermemo. Popularized spaced repetition and incremental reading.

**Applies to Anamnesis:** none.

## 7. Differences in my approach to spaced repetition systems
https://notes.andymatuschak.org/zHfGyWHe5JaMW3874CHqf69
- Existing systems and research focus almost entirely on definitions and simple facts. He wants conceptual understanding.
- Prompt writing is the key blocker, and system designers ignore it ("like a publishing company ignoring the importance of sentences").
- Prompts on their own are a poor medium. Embedding them in richer context, as the mnemonic medium does, may fix that.
- Aim: support meaningful work, not memory for its own sake. He sees SRS as one case of "programming attention."

**Applies to Anamnesis:** All three types. It supports keeping cards linked to their Atomic note and source text instead of as free-floating flashcards.

## 8. Mnemosyne
https://notes.andymatuschak.org/zJJX5DtJFGkgWTtPmkgR3ih
- Open-source SRS by Peter Bienstman. It has collected anonymized data since 2006, but almost no analysis has been done.
- Data problem: users share few prompts, so there is about one sample per prompt per repetition.

**Applies to Anamnesis:** none.

## 9. Anki
https://notes.andymatuschak.org/z9HA7vGGZbu1QBUKc41eYm1
- Open-source SRS by Damien Elmes, released 2006. The name comes from 暗記, Japanese for "memorization."

**Applies to Anamnesis:** none beyond confirming the target platform.

## 10. Execute Program
https://notes.andymatuschak.org/zSsjk5UvNPGrYp8B6DEFCMS
- Lessons mix prose with live programming problems. Those tasks are repeated over time with spaced repetition.
- Every prompt is executed, so prompts act as both application and recall prompts. Non-executable (conceptual) prompts are not possible.
- Lessons are short. A lesson does not unlock until its prerequisites have been reviewed successfully.
- Missed answers are not penalized unless the student gives up. Progress rewards finishing new lessons over longer recall intervals.

**Applies to Anamnesis:** Synthesize. Application prompts can double as recall prompts. Gating new material on prior recall is an option for course sequences [INFERENCE].

## 11. RemNote
https://notes.andymatuschak.org/zvZiz35n9aN8RJSEoa4yE5
- An outliner where any node can hold flashcards. Cards are made with `{{cloze}}` or `>>`, `<<`, `<>` markers, and child bullets become the back of a card.
- It has transclusion ("portals"). Matuschak worries that the data model limits how well pieces compose.

**Applies to Anamnesis:** Wrap-up workload. Card syntax inside notes is the precedent for "the Atomic note is the card source." Inline markers could let the plugin skip a separate review step [INFERENCE].

## 12. Mochi
https://notes.andymatuschak.org/zMxXQHmTuLN9mKA46RPpqJs
- A Markdown notes app with built-in SRS. A deck and a notebook are the same object shown in different views. Typing `---` inside a paragraph makes a card.
- Flaw: in a long note with a few embedded prompts, every plain paragraph also becomes a review item. He calls this odd.
- Scheduler: modified SM-2 with fixed ease, and a lapse halves the interval instead of resetting it.

**Applies to Anamnesis:** Memorize and wrap-up workload. Do not turn every note or paragraph into a card. Only explicit card-worthy content should sync.

## 13. Readwise
https://notes.andymatuschak.org/zAt1K9ARQYguinoHH8cfaqQ
- Sends random saved highlights by daily email. Users can "upgrade" a highlight into a cloze or Q/A prompt. Passive users get a little value, and effort pays off more over time.
- **The feedback buttons tune timing ("sooner, later, eventually"). You do not grade yourself as right or wrong.**
- The goal is not detailed memory. It is to "prime your mind to spot patterns, form connections, and resurface the right idea at the right time." Evidence for this is unclear, though paying customers suggest people value it.
- Critiques: cloze prompts may build less understanding than Q/A pairs. A 1:1 mapping of passage to prompt is weak for real learning, since ideas need prompts from several angles. Organizing by book makes it hard to combine insights.
- He suggests tuning how often each book's highlights resurface through "see more / see less" during review.

**Applies to Anamnesis:** Revisit. This is the closest model for Revisit cards: schedule by interest, not by correctness. Anki's grading buttons do not fit this well. Options are a dedicated note type or deck with a "Good means keep, Hard means less often" convention, or skipping Anki for Revisit [INFERENCE].

## 14. Chessable MoveTrainer
https://notes.andymatuschak.org/zDr94hP6bG3jJYrdYy8B5hx
- Chess SRS woven into instruction at very fine grain: comment on a move, then replay the move, and at the end replay the whole sequence.
- It works like a simple form of incremental reading. The chessboard input allows automatic grading, but that also rules out conceptual prompts.

**Applies to Anamnesis:** none directly. It reinforces that machine grading narrows the kinds of prompts possible.

## 15. Revuu
https://notes.andymatuschak.org/zHFCJHPFLdVLSP2uHjEZAKY
- A command-line SRS of programming exercises by Larry Sanger. Tasks are larger than flashcards, and the user writes all of them. Inactive since 2019.

**Applies to Anamnesis:** Synthesize (weak). Larger tasks are possible but costly to write by hand.

## 16. Prefer "memory system" to "spaced repetition system"
https://notes.andymatuschak.org/zKa9YkyLmK8ynFKCWZBDBpk
- Nielsen: "spaced repetition" puts too much weight on one mechanism.
- How ideas are encoded into prompts likely matters more than spacing details.
- In the mnemonic medium, the first review inside the reading (no spacing at all) shapes much of the experience.

**Applies to Anamnesis:** Memorize and wrap-up. Effort should go into card quality and card choice, not scheduler tuning. FSRS defaults are fine. An in-reading first retrieval could be worth doing.

## 17. Perhaps "practice systems", not "memory systems"
https://notes.andymatuschak.org/zUdBBp4QwMGcUujgfbyBZcC
- Used well, his sessions mean "making new connections, thinking new thoughts, putting ideas to use." The more of that, the more valuable the session.
- Transfer needs application and problem solving, not only recall.
- The "practice" framing may reduce people's aversion to memory work. The downside is that it underplays reflection and digestion.

**Applies to Anamnesis:** Synthesize. Supports treating Synthesize cards as first-class practice, not an add-on.

## 18. What's the maximum intake rate of an efficient spaced repetition memory system?
https://notes.andymatuschak.org/zQQjjGJKWXbiA67R4jhzvz8
- Model: 40 new prompts a day, all correct, on Quantum Country's schedule, gives about 200 reviews a day after a year (about 20 min at 6 s each). A 10-minute cap allows about 20 new prompts a day.
- Error rates: 5% allows about 18 a day, 10% about 16 a day, 20% about 13 a day. Cutting errors from 20% to 5% allows one third more prompts.
- Over a lifetime, about 10^6 items.

**Applies to Anamnesis:** Wrap-up workload. This gives a budget. For a course, a cap of roughly 10 to 20 new cards per reading day is a reasonable default ceiling [INFERENCE]. Lower lapse rates (better cards) raise that ceiling.

## 19. Optimizing spaced repetition system schedules
https://notes.andymatuschak.org/zYK41LaWjuWkRmv3ZGnNmoF
- Points to Mozer & Lindsey 2016; Ye et al. 2022 (the basis of FSRS); Ebisu; the open-spaced-repetition srs-benchmark; and KARL (Shu et al. 2024), which uses BERT similarity to set parameters for new items.
- His own findings: conceptual material may support slower schedules. Forgotten prompts should come back the next day and get smaller intervals afterward.

**Applies to Anamnesis:** Memorize. FSRS defaults are well supported. KARL is worth knowing as a way to start new cards from similar existing ones [INFERENCE].

## 20. Self-grading vs. machine-grading in spaced repetition memory systems
https://notes.andymatuschak.org/zScaVuH9r2pwo24iD3f39bU
- Self-graded systems beat machine-graded ones in most respects: they are more efficient, avoid false negatives, and support a wider variety of prompts.
- Machine grading allows richer modeling of what the learner knows.
- Open questions: do people lie when self-grading, and is out-loud retrieval better than silent retrieval?
- Oddly, the commercially successful systems are all machine-graded.

**Applies to Anamnesis:** Synthesize. Anki's self-grading is what makes open-ended application prompts possible.

## 21. To what extent does spaced repetition memory system practice constitute deliberate practice?
https://notes.andymatuschak.org/zAEV61QhJaiWLYQ8vZF36uT
- Like deliberate practice: it aims at improvement, is not inherently fun, and backoff roughly targets weak spots.
- Unlike it: monitoring only roughly matches a coach, and recall feels automatic ("you know it or you don't"), not like pushing against a limit.

**Applies to Anamnesis:** Synthesize. Recall cards do not challenge him much. Synthesize cards are where real effort comes in.

## 22. SRS retry mechanism
https://notes.andymatuschak.org/zHkEUb5tTkCJSYgmbDFqcMq
- A failed item comes back later in the same session with a short interval, then moves to a longer post-lapse interval. Anki's learning queue was the inspiration.
- In Quantum Country and Orbit, an item missed in-essay comes back at the next review area. Retry "produces substantial increases in early accuracy."
- Spacing theory predicts quick retry should be weak, but their data suggests it helps.
- Even after a retry, the next review should come soon (next day).

**Applies to Anamnesis:** Memorize. Keep Anki's learning steps on. No change is needed with FSRS defaults.

## 23. Many people view memory as unimportant to deep creative work
https://notes.andymatuschak.org/z3R2EmEqQz6CVZifHWYMB7B
- Common objection: "rote knowledge isn't what matters."
- His answers: basic thinking relies on memory, some creative insight depends on long-term memory, memory support frees working memory, and expertise needs fundamentals and chunking.

**Applies to Anamnesis:** Memorize. Useful framing for the EDUC 1485 write-up. No direct design effect.

## 24. The critical thing to optimize in spaced repetition memory systems is emotional connection to the review session and its contents
https://notes.andymatuschak.org/zPiRwRHQxGfF9Zej765PB8M
- The key target is emotional connection, not scheduler efficiency. "Ruthlessly minimize elements which provoke a sigh."
- Sessions decay into dutiful chores unless groomed. Without new prompts they go stale. Prompts he often forgets need rewriting.
- Shifting interests are the main upkeep problem. Prompts from a paper that no longer interests him become "orphan prompts."
- Possible fix: a "skip" button with exponential backoff.

**Applies to Anamnesis:** All three types and wrap-up. Selection should favor notes he cares about (marked, asked about, linked), not completeness. Revisit cards need a cheap "less of this" action.

## 25. Memory system practice sessions are too disconnected from activities you actually care about
https://notes.andymatuschak.org/zEmEnm29YT9Lp4mnWzPVQZJ
- Review feels abstract: a jumble from many sources in an artificial setting, "not *doing the thing*."
- Open question: can practice be grounded in real goals, activities, or social settings?

**Applies to Anamnesis:** Synthesize and Revisit. Tie cards to the course and to his own questions. Link each card back to its note and reading so review can lead back into the work [INFERENCE].

## 26. Regular spaced repetition memory practice is an onerous habit to adopt
https://notes.andymatuschak.org/z3DiwZKDuLxMV17mt2nWH7y
- Building the habit is a burden. Most systems are "an empty box," new users write mediocre prompts, and the benefits show up late, so people quit.
- Matuschak and Nielsen 2019: failing users write terrible questions or study subjects they do not care about.
- O'Day (2022): adding easy questions at the end of a session improved attitudes toward retrieval practice.

**Applies to Anamnesis:** Wrap-up workload. Agent-drafted cards from his own marks solve the "empty box" problem. Ending sessions on easy cards is a cheap, evidence-backed option.

## 27. Spaced repetition memory systems don't rapidly demonstrate their benefits
https://notes.andymatuschak.org/z8a6SPMmmTjzDGkbCmJP75Y
- Effort comes first and results come later. People have poor intuitions about exponential growth.
- You rarely see what you have already mastered, so progress is invisible.
- Fixes: coach users about the exponential up front, and show overall progress (Quantum Country does this).

**Applies to Anamnesis:** Wrap-up and reporting. Showing per-course progress (cards matured, notes retained) could keep motivation up [INFERENCE].

## 28. Spaced repetition memory systems make you feel like your memory is worse than it really is
https://notes.andymatuschak.org/z7eDbmw9aUV7FCYYVstUQz4
- Review time goes mostly to hard items. Overall accuracy can be 95% or more while a given session feels much lower.
- It is worse after a big batch followed by a long gap: later sessions are mostly the hard leftovers.
- Fixes: keep adding new material steadily, or use hints (Vaughn & Kornell 2019, "black coffee vs. coffee with milk").
- Evidence: Kornell (2009). Spacing beat massing for 90% of participants, yet 72% believed massing was better. Postal workers trained with massed practice were more satisfied (Baddeley & Longman 1978, via Bjork 1994).

**Applies to Anamnesis:** Memorize and wrap-up. Prefer small steady batches per reading over a big dump at the end of the term.

## 29. Spaced repetition review sessions often become boring and detached without a steady stream of new prompts
https://notes.andymatuschak.org/zgpG2pyVtsVgvoXTj1dfDU
- A common failure is a burst of cards at the start followed by months of the same set.
- A user quote: bored, "taken to answering 'yes' to everything, which spoils the integrity of it."

**Applies to Anamnesis:** Wrap-up. Per-reading syncing gives a natural steady flow. Watch for a semester-end cliff when readings stop [INFERENCE].

## 30. The dominant culture around spaced repetition memory systems is fixated on meaningless goals
https://notes.andymatuschak.org/z4ULp2KUgq3hBCJMWTUnLDX
- Retention is not valuable for its own sake. Memory matters insofar as it serves meaningful goals.
- r/anki culture: party-trick lists, optimization for its own sake, remembering every detail "just in case." This ties to "collecting material feels more useful than it usually is."
- Exceptions: medical students and language learners.

**Applies to Anamnesis:** Wrap-up. This argues against carding everything. Selection should follow purpose (course goals, his questions), not coverage.

## 31. People underrate the importance of memory because of bad experiences with rote memorization in school
https://notes.andymatuschak.org/zBH2vhMvD5xqMRocpFU7xux
- Meaningless school rote work leads people to conclude that memory in general is unpleasant and useless.
- The fix is "good tools and good judgment to memorize what truly matters" (Matuschak & Nielsen 2019).

**Applies to Anamnesis:** none for design. Useful for the project's rationale.

## 32. Memory systems help you focus on deeper engagement by automating away rote memorization
https://notes.andymatuschak.org/zXZus2qnrjqQMMRGAfvWJxv
- SRS automates the essential rote parts so attention can go to conceptual work. Rote is just the easiest place to use it.

**Applies to Anamnesis:** Memorize. Definition, formula, and person notes are the natural Memorize targets.

## 33. Memory augmentation can accelerate the unpleasant early stages of learning a subject
https://notes.andymatuschak.org/zQKe7JZs1CYqHBnLyDhMQYQ
- Early on you cannot hold enough terms in mind to do anything meaningful. SRS speeds you through this stage (the French conversation example).
- Related: the mnemonic medium works well for linear primers in established fields.

**Applies to Anamnesis:** Memorize. Early readings in a course should get more Memorize cards for core vocabulary. Later readings can shift toward Synthesize [INFERENCE].

## 34. Simple spaced repetition algorithms mistreat expected failures
https://notes.andymatuschak.org/zKmMYFJ7xhbddLaxTfLYgdB
- At an 85 to 90% target, 10 to 15% misses are expected noise. SM-2 permanently lowers ease anyway.
- A Bayesian approach is better: if the card keeps succeeding, treat it like its peers again (Ebisu). FSRS regresses toward the initial difficulty, and he asks whether a mean would be better.

**Applies to Anamnesis:** Memorize. Supports FSRS over SM-2. No action needed.

## 35. Using spaced repetition with young children
https://notes.andymatuschak.org/z3YDGbq68pHnAkpo9bjKFZg
- Parent accounts on Reddit and a blog: about 10 to 30 cards a day per language, parent grades, reward incentives. Gains in mechanical reading, but "reading comprehension is more age-appropriate."
- Weaker results for languages not spoken at home ("don't show her cool stuff").

**Applies to Anamnesis:** none directly. A weak hint that cards help decoding more than comprehension, and that use outside review matters.

---

## Appendix: second-level notes that bear on Anamnesis

- **Deciding to remember something ... is (aspirationally) a lightweight gesture**, https://notes.andymatuschak.org/z4ipbCkPaf5wwDkpgqUFgTg. Adding to memory should feel like highlighting or a Twitter "like": habitual, almost unconscious, "not a bookmark; not a vote; not costly." *Applies:* wrap-up. Card creation should be a light default, not a step-by-step review.
- **Avoid orphan spaced repetition memory prompts**, https://notes.andymatuschak.org/z3uFvLFRt8ognrjd6ADZMJc. Prompts unconnected to current thinking become a burden and are harder to remember. Nielsen: "never put in one question... at least two, preferably three." *Applies:* selection. Link density and course relevance are concrete signals for card-worthiness.
- **A "skip" mechanism may help ... remain emotionally connected**, https://notes.andymatuschak.org/zCajfeVzLxpqtCzvF7jXVVy. Skip with exponential backoff. But Kornell & Bjork 2008: letting learners drop cards had "small but consistently negative effects" (68% dropped after one correct answer). Whitmer 2020: Marines allowed to drop cards remembered substantially less. *Applies:* allow skip for Revisit. Be careful with Memorize.
- **Spaced repetition can lower the stakes around destructive inbox-maintenance operations**, https://notes.andymatuschak.org/zJ5Yzvba2729XKXivBBZ91J. Reframe deletion as "not right now," with exponentially growing deferral, so stale items "compost." *Applies:* Revisit. A good model for resurfacing notes and papers. It also suggests a wrap-up where unkept suggestions are deferred, not lost [INFERENCE].
- **The mnemonic medium keeps readers in contact with material over time**, https://notes.andymatuschak.org/zCQuiDgcNqncwB6pTvhdRWk. Ongoing contact changes how you identify with a subject, creates chances for spontaneous connections, and reflection prompts deepen over time. Readwise aims for the same effect passively. *Applies:* Revisit and Synthesize. The stated rationale for both.
- **The mnemonic medium can be extended to one's personal notes**, https://notes.andymatuschak.org/zWWh96dE6YZYmDCoo37977X, and **Existing spaced repetition systems discourage evergreen notes**, https://notes.andymatuschak.org/zMXZQANJPzCDUFPrUAYAFrn. SRS prompts are "too atomized," "disposable flotsam" with no tie to a notes system. Fix: write prompts inside notes (Q./A. lines, cloze braces). Lists Obsidian_to_Anki and Ankify as prior Obsidian-to-Anki tools that need manual steps. *Applies:* all three types. Anamnesis's Atomic-note-to-card link is exactly this idea.
- **Self-graded ... accommodate a wider variety of prompts**, https://notes.andymatuschak.org/z7poxg3iw5ofdYCgK36Vcic. Prompts like "Improvise a melody in pentatonic minor" need self-grading. *Applies:* Synthesize.
- **Conceptual information may have much slower optimal schedules**, https://notes.andymatuschak.org/zPJXUmNVuoMtkn4E1CZzRrZ, and **Forgotten prompts should probably be reviewed the next day**, https://notes.andymatuschak.org/zVdX3T4ZCsgeHa3nsd5sKZD. Interconnected, narrative-embedded material is forgotten more slowly in Quantum Country (possibly inflated by cuing). Lapses still need a next-day review. *Applies:* Memorize and Synthesize scheduling.
- **A reading inbox to capture possibly-useful references**, https://notes.andymatuschak.org/zDXBGEWk7msyonQ2Ngnrf8h. Each item is trashed, read seriously, read shallowly and filed, or moved to another list. Items must not pile up, and the inbox should flag items passed over many times. *Applies:* Revisit for papers.
- **Incremental reading**, https://notes.andymatuschak.org/zHwr5v9VJGX3MzHyzz4V8wt. Only a TODO stub that links to SuperMemo docs. *Applies:* none.

---

## Cross-cutting takeaways

1. **Choose cards by meaning, not coverage.** The best-supported signal is connection: to his current goals or course, and to other notes. Concrete selection features for the agent: the note came from his own mark or chat question; its link count in the vault; whether it touches a course goal; whether it is a definition, formula, or person in an early reading (Memorize). Penalize isolated "interesting" notes (orphans) [INFERENCE on the exact feature list]. Sources: notes 24, 30, orphan-prompt note.
2. **Make keeping the default and vetoing the action.** Matuschak wants "deciding to remember" to feel like a highlight or a like. Cards from notes he marked could sync automatically, with one batch "undo or skip any" screen instead of a keep/edit/skip pass on each takeaway [INFERENCE on the UI]. Sources: lightweight-gesture note, note 4.
3. **Revisit is a different contract from Memorize.** Readwise's buttons are "sooner, later, eventually," not right or wrong. Matuschak's skip proposal uses exponential backoff. Revisit cards need an interest-based response and a cheap "less of this," and should not count as memory failures. Sources: note 13, skip note, inbox note.
4. **Never apply skip or drop to Memorize cards.** Kornell & Bjork 2008 and Whitmer 2020 show that dropping cards hurts learning. Keep skip/backoff for Revisit and maybe Synthesize. Memorize cards should be rewritten, not dropped, when they keep failing. Sources: skip note, note 24.
5. **Synthesize cards fit Anki because Anki is self-graded.** Open application prompts cannot be machine-graded. Recall alone is not real practice. Transfer needs application. Sources: notes 17, 20, 21, self-graded-variety note.
6. **Group cards per idea instead of one per note.** Nielsen's rule of at least two or three prompts per new idea, plus Readwise's 1:1 passage-to-prompt weakness, suggests fewer ideas each covered from more angles, instead of one card per Atomic note. Sources: orphan note, note 13.
7. **Budget the intake.** About 20 new prompts a day keeps reviews near 10 minutes. Lower lapse rates raise the budget by up to a third. Small batches after each reading beat big dumps, which create "memory feels worse" sessions and boredom. Sources: notes 18, 28, 29.
8. **Keep cards attached to their notes.** Separate SRS decks turn into "disposable flotsam." Each card should carry a link back to its Atomic note and reading so review leads back into the work. This is the "personal mnemonic medium" idea. Sources: evergreen-notes and personal-notes appendix entries, notes 7, 25.
9. **Don't tune the scheduler. FSRS defaults are fine.** Matuschak says encoding and card choice matter more than spacing details. FSRS already handles expected failures better than SM-2. Keep learning steps on (retry, next-day review after a lapse). Sources: notes 16, 19, 22, 34.
10. **Show progress and end sessions on easy cards.** Benefits show up late and sessions feel worse than real retention. Per-course progress views and easy cards at the end (O'Day 2022) are cheap fixes. Sources: notes 26, 27, 28.

**Gap:** None of these notes gives an existing algorithm for picking which notes deserve cards. KARL (Shu et al. 2024, http://arxiv.org/abs/2402.12291, cited in note 19) is the only automated, content-aware method mentioned, and it addresses scheduling, not selection.