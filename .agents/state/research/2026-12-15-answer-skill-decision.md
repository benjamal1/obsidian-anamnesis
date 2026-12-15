# Answer skill decision (2026-12-15)

Rule from Benjamin: if something is simpler with no detriment to learning, pick it. "Learning" must match his EDUC 1485 notes.

Builds on [answer skills and ask-back](2026-12-15-answer-skills-and-ask-back.md) and [question types](2026-12-15-question-types-and-diagnostic-answers.md). Vault paths are under `~/BJsObsidianVault/02 AREAS/Class/EDUC1485/`.

## 1. What "learning" means in his notes

- "Better performance does not necessarily mean the individual has better cognitive abilities." (`ReadingsSummaries/Norman - Cognitive Artifacts - Detailed Notes.md:130`)
- "Friction must be removed from setting up active recall, so the friction can go into the active recall itself." (`docs/research/111726-thoughts-educ1485finalproject.md:165`)
- "This was more offloading than outsourcing because the ideas and connections came from my own process." (`Assignments/weekly-reflections/bj-wk2-reflection.md:13`)
- "The way to do that is to encounter and use knowledge in many different ways." (`Assignments/weekly-reflections/bj-wk6-reflection.md:18`)
- "Your goal is understanding you can explain, not exam scores." (`docs/research/memory-argument.md:133`, on Biesta)

**Working definition.** Learning is what Benjamin can recall, explain and apply without the tool (Norman's personal view). It comes from his own effort in reading and recall, with setup effort removed, and aims at understanding he can use in new contexts.

Test for each choice: does the simpler option remove *his* thinking, or only setup?

## 2. Decisions

### One answer skill, not one per question type

Pick: one skill. Inside it, a 6-row table maps question class to answer shape (meaning, why, compare, procedure, so what, check).

- No deployed tutor routes by question type. Khan added problem-type examples to its prompt: no effect ([Khan, 2026](https://blog.khanacademy.org/how-khan-academy-is-building-a-better-ai-tutor-our-most-recent-learnings)).
- Questions mix types. Verification was 22% of student questions and often mixed (Graesser & Person, 1994). A router would mislabel these.
- No detriment: the shapes stay. Only routing goes, and routing is not his thinking.

### Two depth levels: Explain and Guess first

Pick: set per source. Drop "You first".

- **Explain:** answer in 3 to 10 lines. For background reading.
- **Guess first:** one multiple-choice question, answer folded below. Default for course readings, where material is above his level ([VanLehn et al., 2007](https://pubmed.ncbi.nlm.nih.gov/21635287)).
- A guess before the answer: g = 0.54. Self-explanation: g = 0.55. Same size, so cutting a level costs little.
- Guess first stays one agent turn with nothing blocking. Each question back is one more start, his main barrier (`memory-argument.md:139`).
- Explain-only would hurt: plain GPT-4 raised practice 48% and cut the unaided exam 17% ([Bastani et al., 2025](https://pubmed.ncbi.nlm.nih.gov/40560616/)). System view up, personal view down.
- Check questions ("So X causes Y?") get a direct answer at both levels. The question already is his guess.
- Override: a question starting with `!` gets Explain. Unwanted questions back hurt satisfaction ([Zou et al., 2022](https://pure.uva.nl/ws/files/169537246/Users_Meet_Clarifying_Questions.pdf)).

### Ask-back form: multiple choice, reason optional

Pick: 3 or 4 options, wrong ones built from common misconceptions, then a "Why? (optional)" line. The folded answer names the right option and says why each wrong one fails.

- MC, short answer and recall-then-pick differed little (N = 372, [Smith & Karpicke, 2014](https://learninglab.psych.purdue.edu/downloads/2014/2014_Smith_Karpicke_Memory.pdf)).
- A required reason helped right away (d = 0.54) but the gap faded by day 2 ([Clark et al., 2025](https://www.mdpi.com/2076-328X/15/4/477)). Durable learning is what counts, so required adds cost with no lasting gain.
- With the reason optional, students still wrote one 76% of the time.
- Open text gave better transfer explanations (+11.9) ([Chen et al., 2026](https://arxiv.org/abs/2604.00142)). The optional line keeps that path for transfer.
- Explaining each wrong option is a refutation text: g = 0.41 ([Schroeder & Kucera, 2022](https://pubmed.ncbi.nlm.nih.gov/35095236)). It also stops wrong options being remembered as true.
- The agent reads his picks later when writing atomic notes and cards. Learner history raised next-item correctness 6.1% at Khan.

### feynman and write-like-agni: borrow two moves, invoke neither

- From `feynman`: one-sentence core first, one rung at a time, analogies that say where they break.
- From `write-like-agni`: naive idea, why it breaks, real concept. This is the folded MC answer.
- Both write files or blog-length pieces with visuals. Inline answers are 3 to 10 lines. Redundant help can hurt readers who know more ([Kalyuga, 2007](https://link.springer.com/article/10.1007/s10648-007-9054-3)).
- No detriment: the teaching moves stay. Length and extra files go. `feynman` stays usable by hand for whole documents.

## 3. What changes in the workflow

1. Source frontmatter gets `depth: explain | guess`.
2. One `answer-question` skill replaces any per-type plan.
3. At `guess`, the agent writes an MC question under the `%% question %%`, a "Why?" line and a folded answer.
4. He picks, maybe writes why, then unfolds.
5. Missed picks feed the atomic notes and Anki cards.
