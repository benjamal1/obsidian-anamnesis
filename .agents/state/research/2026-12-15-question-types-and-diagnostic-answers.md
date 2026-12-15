# Question types and asking back before answering (2026-12-15)

## Question

On feature 4.3, Ask while reading:

> May need to have different answering skills for different question types. Also possibility of agent asking questions back (or just one open ended question) so that it can evaluate the level of the users understanding and explain from first principles up to where they need to understand

## Short answer

- Graesser and Person (1994) sort questions into 18 types. About 6 groups can be told apart from a question's first words.
- Each group has a known answer shape: definition with examples, causal chain, comparison table, worked steps, or a link to the reader's goals.
- Asking back pays off mainly when the material is above the reader's level. When reader and material matched, dialogue did not beat reading (VanLehn et al., 2007).
- A guess before the answer helps memory for that item (g = 0.54), not for nearby material (g = 0.04).
- Costs are real: mid- or low-quality questions back lower satisfaction, and in OpenAI's own demo a student tells the tutor to stop asking.
- `feynman` covers the shape for "what" and "why" questions. No local skill asks one question back, then answers.

## Findings

### Classes and answer shapes

| Class | Graesser types / Bloom level | Example comment | Answer shape and evidence |
|---|---|---|---|
| Meaning | definition, interpretation / Understand | `%% What does "affordance" mean here? %%` | Plain sentence, one example, one non-example. Examples improve concept learning ([Rawson et al., 2015](https://doi.org/10.1007/s10648-014-9273-3)). |
| Why / how it works | causal antecedent, consequence, enablement / Analyze | `%% Why is bending power a distance? %%` | Causal chain from first principles. Causal answers "convey events and states in causal chains" ([Graesser & Person, 1994](https://gwern.net/doc/psychology/spaced-repetition/1994-graesser.pdf)). |
| Compare | comparison / Analyze | `%% How is this different from retrieval practice? %%` | Table on shared dimensions, then the key difference. Comparing cases beats studying them one at a time ([Alfieri et al., 2013](https://doi.org/10.1080/00461520.2013.775712)). |
| Procedure | instrumental/procedural / Apply | `%% How do I compute the FDR cutoff? %%` | Worked steps with a reason each. Detail that helps novices hurts experts ([Kalyuga et al., 2003](https://doi.org/10.1207/S15326985EP3801_4)). |
| So what / is it right | judgmental, expectational / Evaluate | `%% Why does this matter? %%` | Link to the reader's goals; for "is it right", claim, evidence, best counter. Relevance links raised interest and grades ([Hulleman & Harackiewicz, 2009](https://doi.org/10.1126/science.1177067)). |
| Check | verification / Remember | `%% So X causes Y? %%` | Yes or no, one line why, the source sentence. |

- Verification was the most common question for students (22%) and tutors (45%). It is often mixed with another type, and the coding rule gave the other type priority (Graesser & Person, 1994).
- Exam scores went with the share of deep questions, not the number of questions ([abstract](https://journals.sagepub.com/doi/10.3102/00028312031001104)).
- King's stems ("How are ... and ... alike?") use the same classes. Taught question generation: median effect 0.36 on standardized tests, 0.86 on researcher tests ([Rosenshine et al., 1996](https://doi.org/10.3102/00346543066002181)).

### Asking back: benefits

| Source | Finding |
|---|---|
| [VanLehn et al., 2007](https://pubmed.ncbi.nlm.nih.gov/21635287) | 7 experiments. Dialogue beat reading only when novices studied material written for intermediates. |
| [AutoTutor review](https://files.eric.ed.gov/fulltext/ED586834.pdf) | Tutor asks, student answers, tutor fills gaps and fixes misconceptions. About 0.8 SD over a textbook, same time. |
| [St. Hilaire et al., 2023](https://link.springer.com/article/10.3758/s13423-023-02353-8) | Guessing first: g = 0.54 asked item, 0.04 other material. |
| [Sinha & Kapur, 2021](https://doi.org/10.3102/00346543211019105) | Trying before instruction: g = 0.36. |
| [Koedinger & Aleven, 2007](https://eric.ed.gov/?id=EJ785065) | When to give or withhold help is "a fundamental open problem". Rough rule: give when floundering is likely. |
| [Bastani et al., 2025](https://pubmed.ncbi.nlm.nih.gov/40560616/) | Plain GPT-4: practice +48%, exam -17%. A hint-only tutor mostly removed the harm. |
| [Kestin et al., 2025](https://pubmed.ncbi.nlm.nih.gov/40537565/) | A guided AI tutor beat an active-learning class in less time. |

### Asking back: costs

| Cost | Evidence |
|---|---|
| Annoyance | Good clarifying questions raised satisfaction; low and mid-quality ones hurt it ([Zou et al., 2022](https://pure.uva.nl/ws/files/169537246/Users_Meet_Clarifying_Questions.pdf)). |
| Unwanted turns | OpenAI's demo student: "If I want to do interactions and questions, I will ask." Study mode is a toggle ([OpenAI](https://openai.com/index/chatgpt-study-mode)). |
| Start-up | The repo cites starting as the main ADHD barrier (`docs/research/memory-argument.md:139`). Each question back is one more start. `[INFERENCE]` |

### Products and local skills

| Tool | Behavior |
|---|---|
| ChatGPT study mode | Questions "that assess skill level", plus chat memory |
| Claude learning mode | "How would you approach this problem?" ([Anthropic](https://www.anthropic.com/news/introducing-claude-for-education)) |
| Khanmigo | "Never gives you the answer" ([Khan](https://www.khanmigo.ai/learners)) |
| LearnLM | Teachers set teaching behavior in system instructions ([arXiv](https://arxiv.org/abs/2412.16429)) |
| `~/.agents/skills/feynman` | First-principles ladders, analogies that say where they break. No asking back. |
| `deep-mastery-teach`, `active-teaching` | Whole-document lessons, Bloom ladder, 80% mastery gates. Session-sized, not one-question-sized. |

### Repo claims this touches

- `docs/report/design-spec-draft.md:49` calls ask-and-answer ICAP "interactive"; `docs/research/memory-argument.md:77` calls it "constructive". [Chi et al. (2018)](https://education.asu.edu/sites/g/files/litvpz656/files/lcl/chi_et_al-2018-cognitive_science.pdf) require both partners to add ideas and build on each other. A one-shot answer does not meet that; a question back the reader answers could.
- `memory-argument.md:81-82` cites "time for telling" (grapple first, then explanation). A guess-first prompt applies it directly.

## What this means for the spec

- Routing: stems separate most classes. Mixed questions are common, so a tie rule is needed.
- Skills: one skill with a shape per class, separate skills, or an extended `feynman` are all open. `feynman` already covers Meaning and Why.
- When to ask back: evidence ties the gain to material above the reader's level and to deep questions, and shows little for Check or Meaning.
- Level signals the agent can read: the question's wording, Reader footnotes, and existing Atomic notes on the concept.
- Form: a blocking question delays the answer; a "guess first" line above a folded answer stays one turn. Each changes the start-up cost.
- An opt-out, per question or per note, is what the demo and the clarifying-question studies point to.
- The ICAP wording in the two docs disagrees and will need to match the chosen design.

## Sources

- Graesser & Person 1994: https://gwern.net/doc/psychology/spaced-repetition/1994-graesser.pdf
- Krathwohl 2002 (revised Bloom): https://doi.org/10.1207/s15430421tip4104_2
- Rosenshine et al. 1996: https://doi.org/10.3102/00346543066002181
- VanLehn et al. 2007: https://pubmed.ncbi.nlm.nih.gov/21635287
- Nye, Graesser & Hu 2014: https://files.eric.ed.gov/fulltext/ED586834.pdf
- St. Hilaire et al. 2023: https://link.springer.com/article/10.3758/s13423-023-02353-8
- Sinha & Kapur 2021: https://doi.org/10.3102/00346543211019105
- Koedinger & Aleven 2007: https://eric.ed.gov/?id=EJ785065
- Kalyuga et al. 2003: https://doi.org/10.1207/S15326985EP3801_4
- Alfieri et al. 2013: https://doi.org/10.1080/00461520.2013.775712
- Rawson et al. 2015: https://doi.org/10.1007/s10648-014-9273-3
- Hulleman & Harackiewicz 2009: https://doi.org/10.1126/science.1177067
- Bastani et al. 2025: https://pubmed.ncbi.nlm.nih.gov/40560616/
- Kestin et al. 2025: https://pubmed.ncbi.nlm.nih.gov/40537565/
- Chi et al. 2018: https://education.asu.edu/sites/g/files/litvpz656/files/lcl/chi_et_al-2018-cognitive_science.pdf
- Zou et al. 2022: https://pure.uva.nl/ws/files/169537246/Users_Meet_Clarifying_Questions.pdf
- OpenAI study mode: https://openai.com/index/chatgpt-study-mode
- Anthropic learning mode: https://www.anthropic.com/news/introducing-claude-for-education
- Khanmigo: https://www.khanmigo.ai/learners
- LearnLM: https://arxiv.org/abs/2412.16429
