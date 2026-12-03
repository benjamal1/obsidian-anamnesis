# Memory argument: active reading, active recall, and where friction goes

Draft for discussion. Built from 3 read-throughs of the vault: course readings (EDUC1485 `Readings/`, `ReadingsSummaries/`, `ClassNotes/`, `Assignments/`), project sources (`FinalProject/Sources/`, brainstorm, Designing Friction clipping), and learning research (`01 PROJECTS/LearningHowtoLearn/Research/`, repo research).
`[CHECK]` = agent-written vault note (`needs-review`); verify against the original before quoting.

---

## 1. The thesis

> Friction belongs in two places: **active reading** (deciding what is important as you read) and **active recall** (retrieving it later in Anki). The co-reader moves friction out of the work between them: typing and organizing the **cognitive artifacts** (atomic notes, links, cards).

**Still the learner's job (the tool does not touch it):**
1. **Understanding before Anki.** You decide what matters, ask your `%% questions %%`, and read the answers. How well you understand before cards exist is up to you.
2. **How you use Anki.** Start from understanding and build connections between concepts. Do not brute-force memorize. Your memo: you miss a card, it comes back after a related card, and you notice "oh, these two connect" (`notes.md` section 2). "Anki done properly is a skill" (section 4).

Slide version: **Think while reading. Recall while reviewing. Let the agent do the typing.**

---

## 1b. Main class concept: cognitive artifacts (Norman, 1991)

**Norman's claims** (PDF p. 2, exact): "artifacts do not actually change an individual's capabilities. Rather, they change the nature of the task performed by the person." From the Fig. 2.2 caption: "New things have to be learned, and old procedures and information may no longer be required."

| Norman idea | In the co-reader |
|---|---|
| **Cognitive artifact**: a tool that holds, displays or works on information | Atomic notes, links and Anki cards are artifacts. Your vault is a memory artifact. |
| **It changes the task, not the ability** | Your task changes from "type and file notes, build cards" to "judge importance while reading, then recall." The design is a choice about **which task you keep**. |
| **Personal view vs system view** | System view: you plus vault plus Anki "remember" more. Personal view: did *you* get better? Norman warns that better system performance does not mean better personal ability. So the co-reader is judged by **unaided** recall and explanation, not by how many cards exist. |
| **Precomputation**: cognitive work done ahead of time, when time is not short | The agent does the clerical work right after you read. Recall time goes to recall only. |
| **Distributed cognition** | Work is split on purpose. Judgment and memory stay in your head. Formatting and organizing sit in the tool. |

**Why this frame wins:** most AI study tools hand the student the artifact (summaries, premade cards), which removes the personal task. The co-reader hands the agent only the **making** of the artifact. Deciding what goes in it, and using it, stay personal tasks.

**Norman as an objection, too:** in the personal view, building notes and cards was part of your old task, and some learning lived there (Pan et al., 2023; see O1). Your answer: the learning-rich part of that task was the selecting, and you keep it.

**Related course readings that extend this frame:**
- Norman (1993), *Cognition in the head and in the world*: situated action is "not… the claim that nothing occurs inside people" (`ReadingsSummaries/cognition-in-the-head-and-world-situated-action.md:74`). Memory in the head still matters.
- Your wk2 reflection: **offloading** (AI handles the mess) vs **outsourcing** (AI does the thinking). This is the same line, in your own words.

---

## 2. Memory model the argument rests on

```mermaid
flowchart LR
  E["Encoding<br/>active reading:<br/>select, link, question"] --> C["Construction<br/>notes + cards<br/>(agent drafts the mechanics)"]
  C --> R["Retrieval<br/>Anki: spaced, effortful recall"]
  R -->|each successful retrieval<br/>strengthens the trace| R
```

| Stage | Memory process | Who does it in the co-reader | Friction kept? |
|---|---|---|---|
| Active reading | Encoding: selecting, organizing, connecting (Fiorella & Mayer, 2016) | You: claim/fact highlights, empty links, `%% questions %%` | **Kept.** This is generative. |
| Note + card making | Part encoding, part clerical work | Agent: names, frontmatter, source quote, card format | **Removed** (mechanics only) |
| Active recall | Retrieval practice + spacing | You, in Anki | **Kept and increased** |

---

## 3. Active recall: the evidence for putting friction there

- **Retrieval beats restudy, for ADHD students too.** Minear et al. (2023): tested 0.52 vs restudied 0.46. The benefit was the same size in ADHD and control students. `Sources/Minear2023RetrievalPracticeADHD.md:39` `[CHECK]`
- **More successful retrievals, more memory.** Same study: final recall rose from 0.07 for items never retrieved to 0.97 after four retrievals (`:152`).
- **ADHD students under-use it.** 22% of ADHD students did not self-test, against 0% of controls (`:119`). This is a setup and initiation gap, not an ability gap. **This is the strongest single fact for your design.**
- **Harder recall is better recall (desirable difficulty).** Stern & Halamish (2023): section-by-section recall scored higher in practice (0.81 vs 0.54). Whole-text recall won two days later (0.45 vs 0.37), in ADHD students too. "Practice performance misleads." `Sources/SternHalamish2023FreeRecallADHD.md:38,150,182` `[CHECK]`
- **Retrieval and spacing rate as high-utility techniques** (Dunlosky et al., 2013). Your research note adds: "Anki provides scheduling; it does not guarantee meaningful prompts" (`LearningHowtoLearn/Research/03…md:24`).
- **ADHD is a performance problem, not a knowledge problem.** Barkley calls it "a disorder of doing what you know." Help belongs at the point of performance (`Sources/BarkleyADHDPerformanceDisorder.md:49`). You already know retrieval works. The co-reader makes it happen.
- **Two kinds of friction.** Copper: friction is the number of steps to start, and "the more friction… the less chance you're going to do it" (`Sources/CopperADHDMotivationFriction.md:46`). That is different from effort inside the task. Your memo: "Friction must be removed from setting up active recall, so the friction can go into the active recall itself." Your wk10 reflection: Anki "removes the friction of deciding what to study… and directs all of it toward active recall" (`00 INBOX/bj-wk10-reflection-assignment.md:23`).
- **Course reading, Norman (1991):** artifacts "change the nature of the task performed by the person" (p. 2). Precomputation does cognitive work ahead of time, when there is no time pressure. The co-reader is a precomputation artifact. It changes your task from "build the cards" to "recall the material." That is the change you want.

## 4. Active reading: the evidence for keeping friction there

- **Highlighting alone does little. Highlighting plus a second activity does a lot.** Ponce, Mayer & Mendez (2022) meta-analysis:
  - self-highlighting: g = 0.36
  - rereading highlights: g = -0.06
  - highlighting plus another activity: g = 0.82
  - In the co-reader, every highlight feeds a later activity: a card or a link.
- **ICAP (Chi & Wylie, 2014):** marking text is "active." Linking ideas and asking questions is "constructive," a higher level. Empty links and `%%` questions push reading up from active to constructive.
- **Self-explanation** (Bisra et al., 2018): g = 0.55. The `%% why…? %%` comment is a self-explanation prompt you write yourself.
- **How People Learn** (Bransford, Brown & Cocking, 2000):
  - reciprocal teaching works through "explicating, elaborating, and monitoring" while reading (pp. 18, 67)
  - "time for telling": students who grapple first learn more from the explanation that follows (p. 58, Box 3.6)
  - This matches the order in the co-reader: you question first, then the agent explains.
- **Vygotsky (Tool and Symbol):** guidance from another person comes before inner speech. The agent answering your comment is that outside partner. `ReadingsSummaries/tool-and-symbol-in-child-development.md:76,103`
- **Generative learning** (Fiorella & Mayer, 2016): learning means selecting, organizing and integrating. Your highlights select. Your links organize. Your questions integrate.

---

## 5. Objections you must defend against (strongest first)

### O1. Making the cards is itself learning (generation effect)
- **Evidence against you:** Pan, Zung, Imundo, Zhang & Qiu (2023), six experiments, 48-hour delay. Self-made flashcards beat premade ones:
  - memory: d = 0.45
  - application: d = 0.29
  - Cards the agent drafts are premade cards from your point of view.
  - https://doi.org/10.1037/mac0000083
- Your memo concedes "you do learn by making them" (`notes.md:54`). Belsky agrees, and Balmer says NotebookLM decks "robbed myself of the additional cognitive load" (`Sources/BalmerAIKillingBrainFightBack.md:98`).
- **Defense:**
  1. In Pan, the benefit held even for **copy-and-paste** cards. That suggests choosing the material carries much of the benefit, not the typing. The co-reader keeps choosing: your fact highlight is the card selection. [INFERENCE: Pan did not test highlight-then-generate.]
  2. Pan holds total study time fixed. Your problem is that card-making cost stops you from doing it at all (memo section 3). Cards that never get made yield zero learning. Consistency over months is the comparison that matters.
  3. Put back a small generative step: you write a one-line gist before the agent drafts the note. Estling calls this "think first and then scaffold" (`Sources/EstlingAINotFixADHDTrainingWheels.md:39`).
- **Honest status:** this is a claim to test, not a finding. The test: self-made vs co-reader cards, two-day delayed recall.

### O2. Encoding is the ADHD bottleneck, not retrieval
- Minear: retrieval practice "does not make up for the encoding deficit" in unmedicated ADHD students (`:190`).
- **Defense:** the co-reader does not take over encoding. Highlighting, linking and questioning are deep-processing strategies done while reading. The agent drafts from *your* selection. Risk: if you start accepting drafts without reading them, encoding is lost.

### O3. Flashcards make "inert" knowledge (situated cognition)
- Brown, Collins & Duguid (1989): decontextualized knowledge is "inert," and learning from dictionary definitions fails (`ReadingsSummaries/102026-situated-cognition…md:10`).
- HPL p. 9: usable knowledge is "conditionalized," not a "list of disconnected facts." HPL p. 51: "Some kinds of learning experiences result in effective memory but poor transfer."
- Lave (1988): school arithmetic did not predict supermarket arithmetic.
- **Defense:**
  - Every atomic note keeps its source sentence and a link back to the source, so the context survives.
  - Links between notes rebuild the structure.
  - Cards should ask from 2–3 angles and use new cases (`Research/08…md:22-33`). Agarwal 2019: fact quizzes alone did not help higher-order questions.
  - Your wk6 reflection already argues this: transfer comes from meeting knowledge "in many different ways" (Epstein, *Range*).
  - Memory is necessary, not sufficient. HPL p. 16 still requires "a deep foundation of factual knowledge," organized "to facilitate retrieval and application."

### O4. The scaffold never fades
- Vygotsky: scaffolding should "support internalization, not permanent dependence" (`tool-and-symbol…md:117`). Brown, Collins & Duguid: modeling, then scaffolding, then **fading**.
- **Defense:** this is next-version work. Track which steps you do alone and reduce the agent's help. Name it as a limitation.

### O5. Fluent AI output performs understanding
- Kalaitzidis: GenAI performs "the gestures of understanding" (`Readings/md/111926-Kalaitzidis-EpistemicLaundering.md:44`).
- Bender et al. (2021): automation bias.
- SciencePetr: GPT-4 users scored 48% better in practice and 17% worse on the unaided test.
- **Defense:**
  - Every definition quotes the exact source sentence, so you can check it.
  - Notes are flagged needs-review, and nothing changes without your Confirm.
  - Success is measured by unaided recall, not by how smooth the session felt.

### O6. "What works" is not "what is good" (Biesta, 2007)
- Biesta: "what counts as 'effective' crucially depends on judgments about what is educationally desirable" (`Readings/md/111726-Biesta2007…md:42`).
- **Defense:** your goal is understanding you can explain, not exam scores (memo section 6). Retention serves that goal. Say this out loud instead of resting on effect sizes.

---

## 6. One-paragraph version for the report

> Memory research gives a clear lever: effortful, spaced retrieval strengthens memory more than restudy, and it works as well for students with ADHD (Minear et al., 2023; Dunlosky et al., 2013). Students with ADHD under-use it, and the barrier is starting the task, not the strategy itself (Barkley; Copper). Active reading supplies the other half: highlighting helps only when it feeds a second activity (Ponce et al., 2022), and linking and questioning move reading from active to constructive (Chi & Wylie, 2014). The co-reader keeps both of those effortful acts with the learner. It removes only the clerical construction between them, acting as what Norman (1991) calls a precomputation artifact. The main risk is that card-making is itself generative (Pan et al., 2023). The design answers that risk by keeping selection with the reader, and it leaves a delayed-recall test as the open check.

---

## Sources added by this pass
- Pan, S. C., Zung, I., Imundo, M. N., Zhang, X., & Qiu, Y. (2023). User-generated digital flashcards yield better learning than premade flashcards. *Journal of Applied Research in Memory and Cognition, 12*(4), 574–588. https://doi.org/10.1037/mac0000083 (verified on PsycNet)
- Bransford, J. D., Brown, A. L., & Cocking, R. R. (Eds.). (2000). *How people learn* (ch. 1, 3). National Academy Press. (course PDF)
- Freire, P. (1970). *Pedagogy of the oppressed*, ch. 2. Optional: "banking" critique; defense is that the learner chooses what goes on cards.
- Biesta, G. (2007). Why "what works" won't work. *Educational Theory, 57*(1).
- Bender, E. M., Gebru, T., McMillan-Major, A., & Shmitchell, S. (2021). On the dangers of stochastic parrots.
- Your own weekly reflections: wk2 (offloading vs outsourcing), wk5, wk6, wk10.

Not found in the vault: the final project prompt or rubric, and a Vygotsky passage on mediated memory (that is *Mind in Society* ch. 3, which is not assigned in your folder).
