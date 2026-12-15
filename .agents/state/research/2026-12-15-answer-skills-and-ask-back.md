# Answer skills and asking back (2026-12-15)

Builds on `2026-12-15-question-types-and-diagnostic-answers.md` (question classes, guess-first g = 0.54, annotation costs). That file is not repeated here.

## 1. How deployed tutors are built

| Product | Structure | When it asks back | Published result |
|---|---|---|---|
| ChatGPT study mode | One custom system prompt ([extracted copy](https://simonwillison.net/2025/Jul/29/openai-introducing-study-mode/)). No per-question routing. | Rule 1: "If you don't know their goals or grade level, ask ... (Keep this lightweight!)". Default if no reply: 10th grade. | None found. |
| Claude learning style | One instruction set sent with every response ([docs](https://code.claude.com/docs/en/output-styles)). Skills, by contrast, load "only when ... the task matches". | Only at "a real design decision". Leaves a `TODO(human)`, then waits. | None found. |
| Gemini Guided Learning | Fine-tuned model (LearnLM). Google: "simply improving prompting wasn't enough" ([blog](https://blog.google/products-and-platforms/products/education/guided-learning)). Teachers set behavior in system instructions ([LearnLM](https://arxiv.org/abs/2412.16429)). | Scaffolding questions in 76% of messages; direct solutions in 2%. | RCT, 1,763 students, 8 weeks: +0.258 SD in math. Stronger students gained most ([DeepMind](http://deepmind.google/blog/measuring-the-impact-of-learning-with-ai-in-sierra-leone-and-beyond)). |
| Khanmigo | Tutor prompt plus a separate "math agent". A pre-check decides whether to call it ([Khan, 2026](https://blog.khanacademy.org/how-khan-academy-is-building-a-better-ai-tutor-our-most-recent-learnings)). | Withholds answers by design. | 15M threads of A/B tests. Learner history in the prompt: +6.1% next-item correct. Adding examples of problem types to the prompt: no effect. |

No product routes by question type. Khan routes by task (math checking), not by question type.

## 2. One prompt or one skill per type

| Fact | Source |
|---|---|
| Anthropic: routing fits "distinct categories that are better handled separately" when "classification can be handled accurately". Without it, "optimizing for one kind of input can hurt performance on other inputs." | [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) |
| Splitting a task into regions, each with its own instruction and examples, won 81% against single-prompt methods. These were benchmark tasks, not tutoring. | [Wang et al., ICML 2024](https://arxiv.org/abs/2407.00256) |
| Instruction following drops as rules pile up. The best model scored 68% at 500 rules. Earlier rules were favored. | [IFScale, 2025](https://arxiv.org/abs/2507.11538) |
| Questions often mix types. Verification was 22% of student questions and was often mixed with another type. | Graesser & Person 1994, in the prior file |

I found no study comparing per-type prompts with one prompt with per-type sections for explanations or tutoring. Six answer shapes in one skill is far below the rule counts where IFScale saw losses. A router adds one classification step, and a wrong label picks the wrong shape.

## 3. The two local styles

| | `feynman` | `write-like-agni` |
|---|---|---|
| Core move | One-sentence core, jargon map, ladder one rung at a time, analogies that say where they break | Problem, naive model, show why it breaks, real concept as the fix |
| Extras | Honesty pass; 1 or 2 check questions at the end | Required visuals, first-person reasoning traces, references per section |
| Asks back first | No | No |
| Output size | A saved file in `FEYNMAN/`, plus an index entry | A blog-length document |

Agni's "break it" step works like a refutation text: state the wrong idea, then correct it. Refutation texts: g = 0.41 over 44 comparisons ([Schroeder & Kucera, 2022](https://pubmed.ncbi.nlm.nih.gov/35095236)). Neither skill is written for a 3-to-10-line inline answer.

## 4. What a depth setting could control

| Evidence | What it says |
|---|---|
| Expertise reversal ([Kalyuga, 2007](https://link.springer.com/article/10.1007/s10648-007-9054-3)) | Worked examples and full explanations help novices. For more knowledgeable learners they become redundant and can hurt. The variable is prior knowledge, not how deep the reader wants to go. |
| Assistance dilemma ([Koedinger & Aleven, 2007](https://link.springer.com/article/10.1007/s10648-007-9049-0)) | Help should be tuned, "not maximized or minimized". |
| Contingent tutoring (Wood, Wood & Middleton 1978, [via VanLehn 2006](https://cs.uky.edu/~sgware/reading/papers/vanlehn2006behavior.pdf)) | After a failure, give more help. After a success, give less. |
| Khanmigo history test | Showing the tutor the learner's record raised next-item correctness. |

One possible 3-level mapping, each level tied to evidence:

| Level | Agent does | Evidence |
|---|---|---|
| 1 Explain | Answers in full | Novices, worked examples |
| 2 Guess first | Gives a one-line prompt to guess, with the answer folded below | Guess-first, g = 0.54 |
| 3 You first | Asks the reader to answer first, then refines | Self-explanation, g = 0.55 |

## 5. Ask-back form: multiple choice, open text, or both

| Study | Finding |
|---|---|
| [Bertsch et al., 2007](https://pubmed.ncbi.nlm.nih.gov/17645161) | Generating beats reading: d = 0.40 over 86 studies. |
| [Little et al., 2012](https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/07/Little_EBjork_RBjork_Angello_2012.pdf) | MC with plausible wrong options worked as well as cued recall for tested facts. It also helped recall of facts tied to the wrong options. |
| [Smith & Karpicke, 2014](https://learninglab.psych.purdue.edu/downloads/2014/2014_Smith_Karpicke_Memory.pdf) | N = 372. Short-answer, MC, and hybrid (recall first, then pick) differed little. Short-answer won only when recall usually succeeded. |
| [Greving & Richter, 2022](https://www.tandfonline.com/doi/full/10.1080/20445911.2022.2085281) | Real lecture, no feedback: short-answer helped; MC did not. |
| [Clark et al., 2025](https://www.mdpi.com/2076-328X/15/4/477) | MC plus a required reason: 64% vs 55%, d = 0.54, on the immediate test. After 2 days the gap was only numerical. Writing the reason costs time. |
| Papadopoulos et al. 2022, cited in Clark | Reason optional, 140 characters: students wrote one for 76% of questions. |

Wrong MC options can be remembered as true. Feedback reduces this effect ([Roediger & Marsh, 2005](https://doi.org/10.1037/0278-7393.31.5.1155)). The agent answers after every pick, so feedback is built in.

## 6. Reader explains first, then the LLM refines

| Study | Finding |
|---|---|
| [Chen, ..., Koedinger, 2026](https://arxiv.org/abs/2604.00142) | N = 92 calculus. Menu-based vs open self-explanation with LLM feedback: same post-test scores. The open group wrote better transfer explanations (+11.9 points) but finished fewer problems. |
| [Chase et al., 2009](https://eric.ed.gov/?id=EJ855299) | Protégé effect: students worked harder teaching an agent than learning for themselves. The gain was largest for low achievers. |
| [Roscoe & Chi, 2007](https://journals.sagepub.com/doi/10.3102/0034654307309920) | Explainers learn when they build knowledge. They often just retell facts, which helps less. |

## Tradeoffs to decide

- Routing: separate shapes per type vs one skill. No evidence was found either way for tutoring.
- Depth: prior knowledge (Kalyuga) or desired effort; static per source, or shifted after each success or failure.
- Ask-back form: MC is fast and gives a clear signal. Open text drives more retrieval. A reason added to MC sits between them, and the gain is measured only on immediate tests.
