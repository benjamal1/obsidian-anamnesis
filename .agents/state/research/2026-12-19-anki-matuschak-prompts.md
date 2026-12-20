# Matuschak on prompt writing, attention and synthesis: findings for Anamnesis card design

Abbreviations in "Applies to Anamnesis" lines: **M** = memorize, **R** = revisit, **S** = synthesize. Mapping notes to Atomic kinds is my inference throughout unless a source is cited.

## A. Essay: "How to write good prompts" (2020)
URL: https://andymatuschak.org/prompts/

**Core claims**
- Writing a prompt gives your future self a recurring task. Prompt design is task design.
- The main way prompts work is retrieval practice. Rereading only reminds you and gives much weaker memory.
- Five properties of retrieval prompts:
  - Focused: one detail at a time.
  - Precise: says exactly what it asks for.
  - Consistent: lights the same "bulbs" every time, so it avoids retrieval-induced forgetting.
  - Tractable: you can almost always answer it.
  - Effortful: you can't infer the answer trivially.
- "Write more prompts than feels natural." An easy prompt costs 10 to 30 seconds across its whole first year. Coarse prompts don't reduce what you must learn, they only make it harder to review.

**Prompt types and examples**
- **Simple facts.** "What type of chicken parts are used in stock? Bones."
- **Explanation prompts.** These are worth adding when a detail is hard or the reason is interesting. "How do bones produce a chicken stock's rich texture? They're full of gelatin." This replaced a vaguer "Why do we use bones?"
- **Closed lists.**
  - Write one cloze per item and keep the list order fixed, so you learn its "shape".
  - Add cues that leave work to do ("??? (herb)"). A cue like "rhymes with parrots" gives the answer away.
  - Mnemonics go in the answer, in parentheses.
  - An image cloze is easier to remember than its text version.
- **Interpretation.** Ask for ratios, not one recipe's amounts: "What's the ratio of chicken bones to water?"
- **Procedural knowledge.**
  - Strip the step list down to keywords ("slowly", "bare simmer", "90m"), then ask about each one, Jeopardy style.
  - Capture conditions and branches.
  - Add "heads-up" prompts: "How long should it take to heat a batch?"
  - Add explanation prompts, worded tentatively when the source doesn't explain: "Why does Andy's recipe claim...?"
- **Conceptual knowledge**, through five lenses:
  - Attributes and tendencies
  - Similarities and differences ("How is stock different from soup broth?")
  - Parts and wholes ("Name at least three examples of stock")
  - Causes and effects
  - Significance and implications ("What should I ask myself if I notice I'm using water in savory cooking?")
  - A definition pair ("What is stock?" and its reverse) is not the same as knowing the concept.
- **Open lists.** Think of them as tags. Write three kinds of prompt:
  - Instance to tag.
  - A prompt about a pattern across the tag.
  - Tag to examples: "Name two ways you might use chicken stock".
  - The tag-to-examples prompt is weak on its own.
- **Creative prompts.** "Name a vegetable purée soup you might try making with chicken stock (give an answer you haven't given before)."
  - These are no longer retrieval prompts. They work through generation and elaboration.
  - He says their effects and the right schedule are open questions.
- **Salience prompts.** These extend the Baader-Meinhof effect: they keep an idea top of mind until it connects to something in your life.
  - Phrase them around concrete situations: "To keep my freezer full of stock, I'll ??? instead of ??? when buying chicken."
  - Being able to answer a fact question does not mean the idea will come to mind when it's useful (the transfer problem).
  - The right schedule and feedback buttons for these are open questions.
- **Practice rules.**
  - Iterate: aim for 5 to 10 prompts per article on the first pass, about whatever seems most important.
  - Highlight hard texts first, then write prompts in a batch at the end.
  - Avoid completionism. You can write more prompts later.
- **Litmus tests.**
  - False positives: pattern matching (cloze copied from the text is especially prone) and binary prompts. Turn a yes/no question into an open one.
  - False negatives: missing context ("What's the first step to cook an omelette?").
  - Make general knowledge general. Don't tie it to one source.
- **Revision.**
  - Flag any prompt that makes you sigh during review, and fix it later.
  - Revise holistically: merge, split, reframe.
  - Optimize for emotional connection, and delete prompts you no longer care about.

**Applies to Anamnesis**
- M: use the five properties as the card gate's checklist [INFERENCE].
- R: salience prompts tied to concrete situations in his EDUC work.
- S: creative prompts with the "answer you haven't given before" rule.
- Kinds:
  - definition: the concept lenses, not just a definition and its reverse.
  - procedure: keyword prompts plus heads-up and why prompts.
  - comparison: the similarities and differences lens.
  - example: open-list instance to tag.
  - diagram: image cloze.
  - claim and argument: explanation prompts with source attribution ("according to X").
- His "5 to 10 prompts per reading" target is a direct argument for a lighter wrap-up.

---

## B. Cluster 1: Prompt writing

### B1. Writing good spaced repetition memory prompts is hard
URL: https://notes.andymatuschak.org/zKy4FsHTcf8LdkgXkMueeGL
- Good prompts look at an idea from several angles, hold one precise thought (one "chunk"), avoid ambiguity, are concise, and get at what matters, not what is easy to memorize.
- It's not obvious when your prompts are bad, so people blame the system.
- Even skilled writers find it slow and taxing, which is a big barrier to adoption.
- His proposed fixes: author-provided prompts (the mnemonic medium) or machine generation.

Applies to Anamnesis: a direct case for the agent drafting cards so he doesn't write them from scratch. It applies to all three purposes.

**One-hop links**
- **"Chunks" in human cognition** ([zXxUPAFZBthh97wAKBEj7Tq](https://notes.andymatuschak.org/zXxUPAFZBthh97wAKBEj7Tq))
  - Miller: working memory holds a limited number of chunks, whatever each chunk's complexity.
  - Recoding makes chunks bigger.
  - Experts think in abstract chunks ("tension", "lines of force").
  - Applies: what counts as "one idea" depends on his prior knowledge, so card granularity should follow how familiar he is with the course. M.
- **To what extent do review sessions offer prompt-writing feedback?** ([zWvJME6Mj3CVaZEguDcz6zX](https://notes.andymatuschak.org/zWvJME6Mj3CVaZEguDcz6zX))
  - Novices get little feedback that their prompts are bad.
  - An attentive reviewer can notice problems, but review doesn't tell you how to fix them.
  - Cedric Chin saw all his prompt flaws at his first review.
  - Applies: add a "flag for revision" action during Anki review (a tag or flag) and feed it back to the agent [INFERENCE].
- **The mnemonic medium may help scaffold prompt-writing through author-provided prompts** ([zJSUEFHrJLVspreiCpnAnKJ](https://notes.andymatuschak.org/zJSUEFHrJLVspreiCpnAnKJ))
  - Expert examples work as templates.
  - Some Quantum Country readers went back to Anki once they saw what good prompts look like.
  - Better cards can make up for the lost benefit of writing your own.
  - Applies: agent drafts can teach him good prompt shapes. Keep edits easy.
- **The mnemonic medium supplies expert-authored prompts to remove the burden of prompt-writing** ([zPkuLaEFFPqkcWpLcPzbW6i](https://notes.andymatuschak.org/zPkuLaEFFPqkcWpLcPzbW6i))
  - Author prompts remove the burden.
  - They work because they sit inside a narrative.
  - Risk: the setup becomes authoritarian.
  - Applies: keep each card linked to its Atomic note and source passage, for M and R.
- **Using spaced repetition systems to see through a piece of mathematics (Nielsen)** ([zT8XEeFLdnpYheco8XxSicY](https://notes.andymatuschak.org/zT8XEeFLdnpYheco8XxSicY))
  - Phase 1: iterative grazing. Write tight, multi-angle prompts on parts of a proof, and end with a "forcing question" that captures its essence.
  - Phase 2: push the boundaries by changing assumptions.
  - Most of the value is in picking the material apart. Deep cards become unreadable to others.
  - Applies: S cards for argument notes could ask for the "essence" of the argument. M cards stay atomic.

### B2. Important attributes of good spaced repetition memory prompts
URL: https://notes.andymatuschak.org/z9xavmmNq7xvNqzpnJ3HFXx
- Hub note. Prompts should be:
  - concise
  - focused on one atomic unit
  - multi-angle and connected
  - unambiguous, with a clear answer "shape"
  - retrieval-forcing (no yes/no)
  - resistant to pattern matching
- Be wary of set/enumeration prompts. Cloze gives less understanding than question/answer.
- Use the expert-response heuristic. Avoid orphan prompts. Write more prompts than feels natural. Prompt design is task design.

Applies to Anamnesis: this is the card gate's rule list for M cards.

**One-hop links**
- **Prompts should be concise** ([z9vSQjkBVL6dCVC6QhCu4Br](https://notes.andymatuschak.org/z9vSQjkBVL6dCVC6QhCu4Br))
  - Wozniak's example: a long PageMaker passage becomes "PageMaker lost ground to... Quark".
  - Concise prompts keep reviews light and seem to need fewer repetitions.
  - Long prompts invite pattern matching.
  - Applies: gate on a short front for M cards (exact limit is my INFERENCE).
- **Prompts should usually focus on one atomic unit** ([zFgK9ArxAXq57iMukRsVVE9](https://notes.andymatuschak.org/zFgK9ArxAXq57iMukRsVVE9))
  - "How do I cook peas sous vide? 18m @ 70°C" holds two ideas and fails often.
  - Nielsen: with a combined question, you can't tell where you went wrong.
  - "One idea" means one step beyond what you already know.
  - Wozniak breaks a Dead Sea paragraph into 9 cards.
  - The fix is to split, then maybe add one card that integrates the parts.
  - Applies: an Atomic note is "one idea", but it may need 2 to 5 cards. M.
- **Prompts should encode ideas from multiple angles** ([zEm3fU6X2i4YViURG8cd3Zx](https://notes.andymatuschak.org/zEm3fU6X2i4YViURG8cd3Zx))
  - Cloud example angles: causes, explanations, generate an example (visualize), comparison, and significance ("so what?").
  - Isolated flashcards give brittle knowledge.
  - Applies: definition, comparison and claim notes each get angle templates. M and S.
- **Prompts should connect and relate ideas** ([z3whk8UxFRFLgUQX9f7Fr2o](https://notes.andymatuschak.org/z3whk8UxFRFLgUQX9f7Fr2o))
  - Nielsen's example: Telstar (1962) went up before ASCII, a connection that makes the date stick.
  - Munger: isolated facts are not usable. You need a latticework of models.
  - Applies: S cards can be built from links between Atomic notes.
- **Prompts should unambiguously produce a specific answer** ([zTYDjcneyTby8DhVGMU3zvc](https://notes.andymatuschak.org/zTYDjcneyTby8DhVGMU3zvc))
  - The omelette "first step" problem: many answers are reasonable.
  - Fix with a different angle, not a source-specific framing.
  - This rule does not apply to creative or application prompts.
  - Applies: an M gate rule. Explicitly exempt S cards.
- **Prompts must make clear what "shape" of answer they expect** ([zPKBfnnCWUEb2F8SNCWzNn8](https://notes.andymatuschak.org/zPKBfnnCWUEb2F8SNCWzNn8))
  - "In the short run [...] inputs are variable": the blank doesn't say what kind of answer it wants.
  - Cloze makes this worse.
  - Bjornstad: a vague prompt makes you memorize "what the prompt is asking" as well.
  - Applies: add answer-type hints ("(name two)", "(metaphor)"). M.
- **Prompts should ensure reviewers must retrieve answers from memory** ([zENFxxXLVZqyJz2qaXxuy2p](https://notes.andymatuschak.org/zENFxxXLVZqyJz2qaXxuy2p))
  - Avoid leading questions.
  - Better: "What's the characteristically meta-rational rejoinder to 'Is X true?'"
  - Prompts wear "grooves" in the mind, so ask for vivid, specific retrieval.
  - Applies: M gate.
- **Avoid yes-no prompts** ([z4jRNWgKHL9dq1fH9qq3JhM](https://notes.andymatuschak.org/z4jRNWgKHL9dq1fH9qq3JhM))
  - "Is meta-rationality an alternative to rationality?" becomes "Why isn't...?"
  - Issa Rice's workaround: several related yes/no prompts with different answers.
  - Applies: claim notes become "why" or "what follows" prompts, not "is it true". M.
- **Prompts should discourage shallow "pattern matching"** ([zSiuztCZ594AZuCweRghcXT](https://notes.andymatuschak.org/zSiuztCZ594AZuCweRghcXT))
  - The only "who" question in Quantum Country always gets "John Preskill".
  - Fixes: vary the question, add connected prompts, add application prompts, keep prompts short.
  - Orphan prompts are the most prone.
  - Applies: person notes need cards about what the person did and why it matters, not just the name. M.
- **Beware set/enumeration SRS prompts** ([zDYrYNprkxkdWbgcELpXw9e](https://notes.andymatuschak.org/zDYrYNprkxkdWbgcELpXw9e))
  - Loaded, but the note is a stub with only its title and a backlink.
  - The essay's section on lists covers the same advice: one cloze per item, fixed order.
  - Applies: lists inside comparison or procedure notes. M.
- **Cloze deletion prompts seem to produce less understanding than question-answer pairs** ([zPJt42JTcoAPTTTa2vdDonV](https://notes.andymatuschak.org/zPJt42JTcoAPTTTa2vdDonV))
  - Copy-paste cloze carries extra hints, one angle, wordiness, ambiguity and giveaways.
  - Still better than no prompts at all.
  - Fine for "timeful text" uses like Readwise.
  - Applies: cloze is acceptable for R. Prefer question/answer for M.
- **Expert response heuristic (Issa Rice)** ([z2pzGHXwct867CYxcBwUABg](https://notes.andymatuschak.org/z2pzGHXwct867CYxcBwUABg))
  - An expert should be able to answer the prompt without the source.
  - Source-specific framing gives narrow knowledge and false negatives.
  - Applies: an M gate check. S and R cards may be personal on purpose.
- **Avoid orphan prompts** ([z3uFvLFRt8ognrjd6ADZMJc](https://notes.andymatuschak.org/z3uFvLFRt8ognrjd6ADZMJc))
  - Disconnected prompts feel like a burden and get pattern matched.
  - Example: a few prompts on a paper outside your field feel pointless months later.
  - Nielsen's rule: never add a single question on an idea, add at least 2 or 3.
  - Applies: a selection signal. Prefer notes linked to other notes or to the course. Avoid one-card notes. [INFERENCE]
- **A pattern language of prompt-writing** ([z8d1Rq2d13fdQCjQiWzJybD](https://notes.andymatuschak.org/z8d1Rq2d13fdQCjQiWzJybD))
  - What a prompt should be about depends on the kind of idea, the context and your interest. He wants a pattern language for this.
  - Automated systems will need one.
  - Applies: Atomic kind mapped to prompt templates is a small pattern language. All purposes.
- **Rule of thumb: write more prompts than seems natural** ([zXteepWVP13Ch2snpGHHSSG](https://notes.andymatuschak.org/zXteepWVP13Ch2snpGHHSSG))
  - The amount of knowledge is fixed, so coarse prompts don't reduce it. Prompts are cheap.
  - Write fewer prompts for familiar material.
  - Applies: M.
- **Prompt design is about designing tasks for your future self** ([z53zJy6y76MGuJuWW4Qvab9](https://notes.andymatuschak.org/z53zJy6y76MGuJuWW4Qvab9))
  - Learning prompts reinforce understanding. Creative-work prompts make you notice possibilities.
  - Writing them is like translation: which tasks light the bulbs of the "fully loaded" idea?
  - Applies: each purpose is a different task type. All.
- **The "reflected essay" metaphor** ([zVx1Fxg5nRVskwLA3q7Wwfa](https://notes.andymatuschak.org/zVx1Fxg5nRVskwLA3q7Wwfa))
  - The set of cards is a "reflected essay" of the text.
  - Giacomo Randazzo: readers also want links to their own lives (Kintsch: textbase vs situation model).
  - Applies: M covers the textbase. R and S cover his situation model.
- **Wozniak, Twenty rules** ([z96Xr88dMaAGrn3CobJnMUD](https://notes.andymatuschak.org/z96Xr88dMaAGrn3CobJnMUD))
  - The first known text on writing these prompts. Key rule: learn before you memorize.
  - Applies: make cards only after the reading is understood. That fits wrap-up timing.
- **Soren Bjornstad** ([zB2cf1tzHqvLRg5Px4rBNbq](https://notes.andymatuschak.org/zB2cf1tzHqvLRg5Px4rBNbq))
  - Backlink-only page.
  - Points to his card patterns, the "memorize what the prompt is asking" point, and TiddlyRemember and TakeAway.
  - Applies: TiddlyRemember is prior art for prompts written inside notes.

### B3. The limiting factor in spaced repetition system capacity is writing enough good prompts
URL: https://notes.andymatuschak.org/z2ySBuuMjHwuewNBi65YmXD
- Once the review habit is in place, the bottleneck is writing prompts, not reviewing them.
- He can handle about 40 new prompts a day. Writing them would add 30 to 60 minutes to casual reading, so he writes only a handful.
- Pooled decks (Quizlet) don't solve it. Author prompts might.
- Writing prompts inside his own notes takes less effort, and he writes more of them there.

Applies to Anamnesis: strong support for generating cards from Atomic notes, not from raw text. All purposes.

**One-hop links**
- **Spaced repetition memory systems are extremely efficient** ([z64yjxVfMvJTSAjWFpyEtnA](https://notes.andymatuschak.org/z64yjxVfMvJTSAjWFpyEtnA))
  - Intervals grow geometrically, so daily load stays roughly constant even as you keep adding cards.
  - Applies: M.
- **Quizlet** ([zNeYdw8ag4qijewtZ3BEc9J](https://notes.andymatuschak.org/zNeYdw8ag4qijewtZ3BEc9J))
  - Commercial system (ads, subscriptions, publisher deals). Chooses answer formats adaptively.
  - Applies: none directly.
- **Writing one's own prompts seems to promote understanding** ([zL3dp2Zri9y1wHKC5NZNA53](https://notes.andymatuschak.org/zL3dp2Zri9y1wHKC5NZNA53))
  - The generation effect. Pan et al. 2022: self-made definition and application cards beat pre-made ones (d=0.45 and d=0.29).
  - Quantum Country worked anyway, perhaps because its cards were higher quality.
  - Applies: there is a real cost to auto-generated cards. Keep a light edit or confirm step, especially for S. [INFERENCE]
- **What's the maximum intake rate?** ([zQQjjGJKWXbiA67R4jhzvz8](https://notes.andymatuschak.org/zQQjjGJKWXbiA67R4jhzvz8))
  - 40 new a day means about 200 reviews a day after a year (about 20 minutes).
  - A 10-minute limit allows about 20 new a day. Lowering error from 20% to 5% allows a third more cards.
  - Applies: cap new cards per reading. Sizing is my INFERENCE.
- **The mnemonic medium can be extended to one's personal notes** ([zWWh96dE6YZYmDCoo37977X](https://notes.andymatuschak.org/zWWh96dE6YZYmDCoo37977X))
  - A personal mnemonic medium: cloze in curly braces, "Q./A." lines inside notes.
  - Implementations: Obsidian_to_Anki, Ankify, RemNote, Mochi, org-fc, TiddlyRemember.
  - Nielsen also puts open problems and questions into Anki.
  - Applies: Anamnesis is one of these. Obsidian_to_Anki is the closest prior art. All purposes.

### B4. Using machine learning to generate good spaced repetition prompts from explanatory text
URL: https://notes.andymatuschak.org/zBjh9jUahGSm7VpFtEjvKqT
- He calls it a challenging research problem.
- GPT-4 often produces usable declarative prompts when given guidance. Picking targets and writing prompts are two separate problems.
- Easier subtasks LLMs can do:
  - shallow rewordings of a prompt
  - converting cloze to question/answer
  - judging whether two cards are equivalent
  - judging whether one card spoils another
- He wants a dataset of expert-written prompts.
- Other attempts he lists: autonki, Polar, Sana Labs (fine-tuned GPT-3), a T5 question generator, Aithal et al. (ProphetNet + BERT), Steuer et al. (content selection), and an R-bloggers comparison.

Applies to Anamnesis: this is the blueprint for the agent. See section E.

**One-hop links**
- **GPT-4 can often generate usable prompts for declarative knowledge... with guidance** ([zJRDpsHzhrx87XxabV5jqXg](https://notes.andymatuschak.org/zJRDpsHzhrx87XxabV5jqXg))
  - Recipe: a human chooses the targets by pointing at phrases. Give the model principles, angle hints and context.
  - Usually works on the first try for simple statements.
  - Applies: M cards for definition, formula and person notes.
- **Choosing reinforcement targets and writing prompts are two separate problems** ([zPZqDQquq8TAxRVqCQTkxkq](https://notes.andymatuschak.org/zPZqDQquq8TAxRVqCQTkxkq))
  - "Write prompts about this passage" rarely works.
  - The model can't know your interests, prior knowledge or goals.
  - Highlighting is a natural way to pick targets.
  - Models do better on sentences from personal notes that already distill what you care about.
  - Applies: Atomic notes plus his marks are the targets. The agent shouldn't re-decide them. All purposes.
- **Framing prompt generation as a filtering problem** ([zH8aesAjdej6KjCrPA8cAMi](https://notes.andymatuschak.org/zH8aesAjdej6KjCrPA8cAMi))
  - Good prompts appear if you sample enough. With GPT-3 you discard about 10, fewer with GPT-4.
  - Rejected prompts are well formed but miss what's interesting.
  - Bad targets are low-entropy details ("laced up his sneakers") and details unimportant to the text.
  - Applies: generate several candidates and rank them. Filter out generic details. M.
- **LLMs may perform better when given prompt-writing principles** ([zPXE9jtKyU7AQRBmAUQrbWQ](https://notes.andymatuschak.org/zPXE9jtKyU7AQRBmAUQrbWQ))
  - Supply the principles and ask the model to explain how each prompt meets them.
  - The effect is inconsistent.
  - Applies: put the five properties in the agent's system prompt. M.
- **LLMs often need extra hints about what angle to reinforce** ([zRQJZytpQme5JHS83MSboQ4](https://notes.andymatuschak.org/zRQJZytpQme5JHS83MSboQ4))
  - Example: highlighting "V" for potential energy gives a physics question. Adding the hint "notation" gives the wanted notation question.
  - Interface idea: write "why" above a highlight.
  - Hints are only unneeded for simple facts.
  - Applies: the mark should carry a one-word angle (why, notation, contrast, surprising). That's cheaper than editing each card. [INFERENCE]
- **LLMs may perform better with ample context** ([zHRwF3FnuQnSUt67g9LYkww](https://notes.andymatuschak.org/zHRwF3FnuQnSUt67g9LYkww))
  - Pass a few thousand tokens around the target.
  - Example: a Schrödinger/Newton prompt stays closer to the text's framing when context is included.
  - Applies: send the source paragraph with each Atomic note.
- **LLMs lack prompt-writing patterns for complex conceptual material** ([zGkLPdiEs7Qohkesq7TNiBe](https://notes.andymatuschak.org/zGkLPdiEs7Qohkesq7TNiBe))
  - For "echelon form", LLMs write term-to-definition and definition-to-term cards.
  - He would also write:
    - example to classification ("Is this in echelon form? Why?")
    - classification to example (and a non-example)
    - links to other concepts (Gaussian elimination)
    - questions about the concept's purpose
  - Only explicit instructions get these, not one-word hints.
  - Applies: definition notes need explicit templates. This is the core of S. M and S.
- **GPT-3 can generate shallow variations of prompt questions** ([zBcEii9Hf2Rv7vsUSB7pBoP](https://notes.andymatuschak.org/zBcEii9Hf2Rv7vsUSB7pBoP))
  - Reword the question on each review to resist pattern matching.
  - Worked in 2023 tests with GPT-4 and 3.5.
  - Applies: optional M feature [INFERENCE].
- **GPT-3 can transform cloze deletion prompts into question-answer prompts** ([zD2WjXZBgbYhQambBLt1N1t](https://notes.andymatuschak.org/zD2WjXZBgbYhQambBLt1N1t))
  - A middle path: cloze is easy to write, question/answer works better.
  - Worked immediately with GPT-4.
  - Applies: he could mark cloze spans quickly and the agent converts them. M.
- **GPT-4 can probably estimate whether two flashcards are functionally equivalent** ([zJ7PMGzjcgBUoPjLUHBF9jn](https://notes.andymatuschak.org/zJ7PMGzjcgBUoPjLUHBF9jn))
  - Likert-rating method. Ratings shift with wording, so check them against human ratings.
  - Applies: dedupe new cards against the existing deck. M.
- **GPT-4 can probably estimate whether one prompt will spoil retrieval of another** ([zK9Y15pCnRMLoxUahLCzdyc](https://notes.andymatuschak.org/zK9Y15pCnRMLoxUahLCzdyc))
  - Reverse cards and multi-cloze cards give each other away.
  - Spread a cluster across days.
  - Applies: Anki's "bury siblings" setting covers part of this [INFERENCE]. M.
- **A dataset of expert-written prompts would help** ([zAetJawFYvTkJHubeyCbevq](https://notes.andymatuschak.org/zAetJawFYvTkJHubeyCbevq))
  - Use his own highlight-to-prompt stream as gold data.
  - Applies: log Benjamin's keep/edit/skip decisions as evaluation data for the course project [INFERENCE].
- **OpenAI** ([zWBf9to9Ye3jBWqybfU1Q5w](https://notes.andymatuschak.org/zWBf9to9Ye3jBWqybfU1Q5w))
  - Backlink-only page. Mentions autonki by Sunny Chen.
  - Applies: none.
- **Sana Labs**: failed to load (404). See section F.
- **Ozzie Kirkby** ([zMyVLkT2M9DUrRLhvx7Lf28](https://notes.andymatuschak.org/zMyVLkT2M9DUrRLhvx7Lf28))
  - Backlinks. Prompts generated from personal-note sentences are much better.
  - Idea: "starter templates" that the user completes.
  - Tried to make machine prompts match Andy's.
  - Applies: S templates he finishes himself.
- **Aithal et al. 2021** ([zJAsDX559bChJj1P2U2kPca](https://notes.andymatuschak.org/zJAsDX559bChJj1P2U2kPca))
  - Generate with ProphetNet, filter by similarity to SQuAD questions, answer with BERT.
  - Output still needs a lot of human filtering. Example items are trivial ("G7 ... A7: prepared").
  - Applies: a warning against generating from the passage alone.

### B5. How important is it to write your own spaced repetition memory prompts?
URL: https://notes.andymatuschak.org/zV7ho8fLnyvPCGV3zpLFTHb
- Writing prompts supports reading comprehension.
- It probably gives more reliable memory of the details through elaborative encoding.
- Nielsen: making any Anki card is itself elaborative encoding.

Applies to Anamnesis: Benjamin already does the generative step when he writes the Atomic note. The card can be a derivative of that note [INFERENCE].

**One-hop links**
- **Prompt-writing supports reading comprehension** ([zSv7fL6SRMchq1bvuoQjrxz](https://notes.andymatuschak.org/zSv7fL6SRMchq1bvuoQjrxz))
  - Prompt writing is self-explanation. It involves construction, integration and error-catching.
  - But "prompts create obligations": the cards pile up densely.
  - Shallow paraphrase prompts mean shallow comprehension. It's exhausting.
  - Applies: don't card everything. Choose which notes get cards. All purposes.
- **Elaborative encoding** ([z9Uq4yzBT1QaBU8twwyvm7P](https://notes.andymatuschak.org/z9Uq4yzBT1QaBU8twwyvm7P))
  - Linking knowledge to memories helps recall.
  - Karpicke and Smith 2012: elaborative prompts may add little beyond retrieval.
  - Applies: put mnemonics in the answer, not in a separate card. M.

### B6. Studying another person's spaced repetition memory prompts is usually ineffective
URL: https://notes.andymatuschak.org/zAPNwLWboaoymgEAPyUwjnT
- Learn before you memorize. A textbook chapter beats someone else's deck.
- Prompts alone communicate poorly. Most shared decks are bad.

Applies to Anamnesis: cards must come from what he actually read and marked, not a generic deck.

**One-hop links**
- **Spaced repetition memory systems make memory a choice** ([zSTqsQ4ATXB61k3Z43TforN](https://notes.andymatuschak.org/zSTqsQ4ATXB61k3Z43TforN))
  - A "magic wand": point at something and remember it.
  - Deciding to remember should be a lightweight gesture.
  - Not a fix for forgetting whole texts, because choosing and writing prompts is effortful.
  - Applies: marking a phrase should be the whole gesture. All purposes.
- **Learning increasingly complex ideas may amount to forming larger effective chunk sizes** ([zV7JyZE547zrC5Wkm1iymGg](https://notes.andymatuschak.org/zV7JyZE547zrC5Wkm1iymGg))
  - Expertise is bigger chunks (Miller, Nielsen).
  - Applies: M granularity grows as his expertise grows.
- **Learn before you memorize** ([z7nmQ12agpmDmFoonENsQQN](https://notes.andymatuschak.org/z7nmQ12agpmDmFoonENsQQN))
  - Spaced repetition "saves state" after you understand.
  - Reviewing a prompt also lightly reinforces nearby knowledge, but only if that knowledge is well connected.
  - Applies: only card notes he understood (kept or edited). Skip confusing notes, or ask him first.
- **Spaced repetition memory prompts alone are a poor communications medium** ([zHV9RymMTYzjYv8ioA3xaAs](https://notes.andymatuschak.org/zHV9RymMTYzjYv8ioA3xaAs))
  - Atomized prompts lose order and narrative.
  - Applies: put a back-link to the Atomic note and source on every card. All purposes.

---

## C. Cluster 2: Attention and synthesis

### C1. Spaced repetition systems can be used to program attention
URL: https://notes.andymatuschak.org/zB92WZZ5baBHKZPPbWMbYEv
- The value of the software is scheduling your attention: "cron for your mind".
- Generalized, a spaced repetition system is three things:
  - a priority queue of microtasks
  - an interface that shows the high-priority ones
  - feedback actions that change a task's priority
- Example: a piano exercise scheduler where priority depends on recency and tempo.
- Uses: incremental reading, timeful text, developing inklings, inbox maintenance, Readwise.

Applies to Anamnesis: R cards are attention tasks, not memory tests. Their feedback buttons should mean "sooner" and "later", not "remembered" and "forgot" [INFERENCE from this note and C6].

**One-hop links**
- **Programmable attention** ([zPpaHZYKuBPyoDtgcsiZ9RV](https://notes.andymatuschak.org/zPpaHZYKuBPyoDtgcsiZ9RV))
  - Michael Nielsen's term. Review sessions orchestrate attention across hundreds of tiny tasks.
  - Alternative terms: "designer attention", "algorithmic attention".
  - Applies: R.
- **Spaced repetition may be a helpful tool to develop or change habits** ([z9AH3dD42uGiJzR1WH1eo7n](https://notes.andymatuschak.org/z9AH3dD42uGiJzR1WH1eo7n))
  - Example: "Recall a situation in which you went around in circles... (Generate one you haven't thought about before)", with a blank answer.
  - Later, switch to specific triggers: "When I pick up my toothbrush... open Anki".
  - Applies: S cards for procedure and claim notes about teaching practice.
- **Spaced everything** ([z9hscgkG2TeqgUtu3vAEW3U](https://notes.andymatuschak.org/z9hscgkG2TeqgUtu3vAEW3U))
  - Another name for programmable attention through spaced-repetition-style systems.
  - Applies: R.
- **Incremental reading** ([zHwr5v9VJGX3MzHyzz4V8wt](https://notes.andymatuschak.org/zHwr5v9VJGX3MzHyzz4V8wt))
  - Stub pointing to SuperMemo's incremental reading.
  - Applies: R for papers he only half-read [INFERENCE].
- **Timeful text** ([zAb9R6nYuTyN6PBC4rQY9aY](https://notes.andymatuschak.org/zAb9R6nYuTyN6PBC4rQY9aY))
  - Texts with a designed time dimension.
  - Applies: R.
- **Spaced repetition may be a helpful tool to incrementally develop inklings** ([zSK4LyrCbG9zDrdCWmcovUW](https://notes.andymatuschak.org/zSK4LyrCbG9zDrdCWmcovUW))
  - Show a few inbox prompts a day. You append thoughts, then mark "fruitful" (comes back soon) or "unfruitful" (much longer interval). Ignored prompts back off.
  - "Incremental thinking." Issa Rice built spaced-inbox.
  - Applies: the model for R cards from question notes. All purposes.
- **Spaced repetition can lower the stakes around destructive inbox-maintenance operations** ([zJ5Yzvba2729XKXivBBZ91J](https://notes.andymatuschak.org/zJ5Yzvba2729XKXivBBZ91J))
  - "Not right now" with growing back-off instead of delete. Unused items "compost".
  - Applies: an R skip action. It also lightens the wrap-up: "skip" can mean "maybe later", not "never". [INFERENCE]
- **Readwise** ([zAt1K9ARQYguinoHH8cfaqQ](https://notes.andymatuschak.org/zAt1K9ARQYguinoHH8cfaqQ))
  - Resurfaces highlights. Feedback means sooner, later or eventually, not right or wrong.
  - You can upgrade a highlight to cloze or question/answer.
  - Poor for memory, but aimed at "contact over time".
  - Applies: closest model for R cards (notes and papers).
- **OS-level spaced repetition system** ([zNLoqjEVe5dheMKmTTyB9E3](https://notes.andymatuschak.org/zNLoqjEVe5dheMKmTTyB9E3))
  - Prompts as system-wide objects: a "to be reviewed" button in any editor.
  - Example: "remember to reflect: what novel contexts might benefit from...?" sets up repeated reflection, not a one-off to-do.
  - Applies: R and S.
- **Evergreen note maintenance approximates spaced repetition** ([zWbMsEFW9LD4vsoVhaDcF4u](https://notes.andymatuschak.org/zWbMsEFW9LD4vsoVhaDcF4u))
  - Revisiting linked notes follows your current interests. No testing effect, but a generation effect.
  - Applies: R may partly come from the vault itself, not Anki [INFERENCE].
- **Triage strategies for maintaining inboxes are often too brittle** ([z2Pg1CbUyvjV4jEoqmr8Xua](https://notes.andymatuschak.org/z2Pg1CbUyvjV4jEoqmr8Xua))
  - Inbox Zero forces a decision on every item, and deferring becomes numbing.
  - Better: fewer decisions, longer waits.
  - Applies: the current wrap-up (keep/edit/skip every takeaway) is this kind of triage. Defaults plus back-off would lighten it. [INFERENCE]
- **A reading inbox to capture possibly-useful references** ([zDXBGEWk7msyonQ2Ngnrf8h](https://notes.andymatuschak.org/zDXBGEWk7msyonQ2Ngnrf8h))
  - Each item is trashed, read seriously, read shallowly and filed, or moved to another list.
  - Lingering items should be easy to see and remove.
  - Applies: R for papers.

### C2. Spaced repetition memory systems can be used to prompt application, synthesis, and creation
URL: https://notes.andymatuschak.org/z4KxfCZPkVEf2R8nayLJZBG
- The same machinery supports unusual cards that ask for application, synthesis or creation.
- Limit: a prompt you wrote yourself must stay vague ("apply utilitarianism to a recent decision"). A specific one ("...to the death penalty") turns into a memory prompt, because you already thought it through.
- Author-written application prompts can get around this.

Applies to Anamnesis: an agent can write the specific S prompts he can't usefully write himself, because he hasn't seen them before. This is a real argument for machine-written synthesis cards [INFERENCE]. Uses claim, argument and comparison notes.

**One-hop links**
- **The mnemonic medium can help readers apply what they've learned through simple application prompts** ([zJoWJEpRvrjnm2zL3gdxBjg](https://notes.andymatuschak.org/zJoWJEpRvrjnm2zL3gdxBjg))
  - Use knowledge, possibly in combination, in a new situation. Example: compute an X gate on a state.
  - The prompt should vary when repeated: "What is X(0.8|0>+0.6|1>)?"
  - It should be only a small step from memorized knowledge.
  - Application prompts are much harder to write than recall prompts.
  - Applies: S cards for formula and procedure notes.
- Habits, Unusual applications, Program attention: see C1 and C5.

### C3. Spaced repetition memory systems can be used to develop conceptual understanding
URL: https://notes.andymatuschak.org/z9Vi7YVx7NzxU2wawNgsJbk
- Most users only memorize facts.
- Conceptual prompts test connections, implications, causes and consequences, and they keep you in contact with the topic.
- Conceptual prompts are much harder to write.
- The testing effect holds for conceptual knowledge (Butler 2010; Karpicke and Blunt 2011).
- Integrative tasks may be needed, not only atomic ones. Conceptual material may tolerate slower schedules.

Applies to Anamnesis: definition, claim and argument notes should get conceptual-lens M cards, not just definition cards.

**One-hop links**
- **The mnemonic medium keeps readers in contact with material over time** ([zCQuiDgcNqncwB6pTvhdRWk](https://notes.andymatuschak.org/zCQuiDgcNqncwB6pTvhdRWk))
  - Identity ("someone thinking about X"), spontaneous connections, and deeper engagement over time.
  - A reflection prompt works differently on day 1 than on day 1000.
  - Applies: the core rationale for R.
- **Many people view memory as unimportant to deep creative work** ([z3R2EmEqQz6CVZifHWYMB7B](https://notes.andymatuschak.org/z3R2EmEqQz6CVZifHWYMB7B))
  - Rebuttals: cognition relies on memory, insight needs long-term memory, memory reduces working-memory load, expertise is chunks.
  - Applies: framing for the EDUC writeup.
- **Testing effect** ([zTpJdbe6ub7uhBFLuHkFsrT](https://notes.andymatuschak.org/zTpJdbe6ub7uhBFLuHkFsrT))
  - Retrieval beats restudy and elaboration. Stronger for production (short answer) than recognition.
  - Pan and Rickard: transfer d=0.58.
  - Applies: M cards should ask for short answers, not yes/no or multiple choice.
- **How complex should tasks be for test-enhanced learning?** ([z4jkVxd8nCgsfsz5mYGPU4z](https://notes.andymatuschak.org/z4jkVxd8nCgsfsz5mYGPU4z))
  - Evidence is mixed: practice that matches the test format wins in some studies. In others, high-complexity practice helps both.
  - Applies: mix atomic M cards with some integrative S cards.
- **Conceptual information may have much slower optimal schedules** ([zPJXUmNVuoMtkn4E1CZzRrZ](https://notes.andymatuschak.org/zPJXUmNVuoMtkn4E1CZzRrZ))
  - Quantum Country users rarely forget after showing 5-day retention.
  - But forgotten items should come back the next day.
  - Applies: FSRS defaults are probably fine. No extra tuning needed [INFERENCE].
- **Butler 2010** ([zR5b3iqxVzWDbjmUuhrmY1X](https://notes.andymatuschak.org/zR5b3iqxVzWDbjmUuhrmY1X))
  - Retrieval beats restudy on near and far transfer, for both concepts and facts.
  - Rewording questions had no effect. Students were told the test was related to what they studied.
  - Applies: evidence base for M.
- **Karpicke and Blunt 2011** ([zFUBZG5yY1aKJ4hpak2jWPA](https://notes.andymatuschak.org/zFUBZG5yY1aKJ4hpak2jWPA))
  - Retrieval beats concept mapping, even on concept-mapping tests. Students expected the opposite.
  - Applies: evidence base for M.
- Important attributes, multiple angles, atomic unit, memory a choice, writing is hard, write your own: see B.

### C4. Spaced repetition systems as catechism
URL: https://notes.andymatuschak.org/zPtcwHaKGoLEZRzSoScYXha
- Brad DeLong's joke: the mnemonic medium is a catechism.
- Catechisms memorize doctrine but also change identity through repetition. You become a "student of that topic", not someone who read it once.
- His own experience is mixed: sometimes rote, sometimes new questions.
- Direct identity cards (blank back):
  - "At this instant, what unsolved question do I instinctively find most fascinating about quantum computing?"
  - Habit and value cards: "What's an unusual recent situation in which you thought on the century scale?"
- Nielsen: memory systems "concentrate your experience" by distilling the few significant things.

Applies to Anamnesis: R and S. Question notes become blank-back "what do I currently think about X?" cards, which build his identity as an AI-in-education thinker.

**One-hop links**
- DeLong interview, Michael Nielsen, 2023-04-04: failed (see F).
- Habits, Spaced everything, OS-level, Unusual applications: see C1 and C5.

### C5. Unusual applications of spaced repetition memory systems
URL: https://notes.andymatuschak.org/z8v56RCUFx6Zp6sBG6mTL95
- Salience prompts. Reflection-style recall of things you encountered:
  - something clever a writer did: why did it work?
  - flashes of insight
  - model-breaking moments: "what's the delta between that view and mine?"
  - changes in intention
  - failures: precise error, causes of the causes
  - tough decisions
  - good operational patterns
  - quotes, learned through first-letter prompts
- Habits, application and synthesis.
- Visualizing happy memories (photo on the back). Stay-in-touch prompts with a message link.
- Motor memory. Aesthetic kindling with a blank back ("what do you find striking?").
- Optional tasks ("look at who links your blog"). Thoughts you flinch away from, as cloze.
- Emotional reinforcement: many of his prompts exist to strengthen connection to a person, place or idea.

Applies to Anamnesis: question and argument notes map to "model-breaking moment" and "flash of insight" templates. These work for R and S cards about papers that changed his view.

**One-hop links**
- **Salience prompts** ([zF8pCkzLVarNsaFyBxF9Aib](https://notes.andymatuschak.org/zF8pCkzLVarNsaFyBxF9Aib))
  - Aim: the thought occurs to you when the situation arises. Close to "spontaneous retrieval" and "prospective memory".
  - "You can sort of implement these in a spaced repetition system, but the scheduling is probably all wrong."
  - Applies: R. FSRS grading doesn't fit, so consider a separate deck or note type [INFERENCE].
- **Kawara** ([zMbLoCcRACLn2Enfuo5KjyK](https://notes.andymatuschak.org/zMbLoCcRACLn2Enfuo5KjyK))
  - Resurfacing app with no grading, and the user picks the interval when adding an item.
  - He finds choosing intervals up front heavy.
  - Applies: R. Don't ask him to pick intervals.
- Taylor Rogalski, Ava (bookbear): failed (see F).

### C6. Mnemonic medium
URL: https://notes.andymatuschak.org/zKPv6qkSErdRGqyryvgS2wS
- Spaced repetition prompts embedded in narrative prose (Quantum Country, Orbit).
- Design properties:
  - expert-authored prompts
  - prompts interleaved with the text
  - lightweight prompts
  - structure for otherwise atomized prompts
  - emotional connection
- Challenges:
  - authoritarian premise
  - onboarding needs a critical mass of prompts
  - weak transfer
  - prompts written for others are harder to write
- Future directions: idea-centric memory system, timeful text, extending to personal notes.

Applies to Anamnesis: Anamnesis is a personal, reader-driven mnemonic medium. His later notes favor reader control and idea-centric design, which matches Atomic notes as the unit.

**One-hop links**
- **Quantum Country** ([zNVVrcxnkjk7pCabiBvaic1](https://notes.andymatuschak.org/zNVVrcxnkjk7pCabiBvaic1))
  - First mnemonic medium project, a quantum computing primer.
  - Applies: none directly.
- **Orbit** ([zDRdgSZguFsSj49gtbf1dJg](https://notes.andymatuschak.org/zDRdgSZguFsSj49gtbf1dJg))
  - His platform. Links to reader control and "overly memory-focused; where's the poetry?"
  - Applies: R.
- **Substantive examples of the mnemonic medium** ([z7tvoovbepeoM99XZCSntef](https://notes.andymatuschak.org/z7tvoovbepeoM99XZCSntef))
  - Prompts essay, Chapman, Nintil, Dawnguide, TakeAway, Thought Saver, Execute Program, Chessable.
  - Applies: none.
- **The mnemonic medium gives structure to normally-atomized prompts** ([z8e98xn7t5QNHr5cf8oqjbJ](https://notes.andymatuschak.org/z8e98xn7t5QNHr5cf8oqjbJ))
  - Review is anchored in the narrative.
  - Without interleaved review, saved prompts may feel as atomized as a downloaded deck.
  - Applies: link each card to its reading session.
- **Mnemonic medium prompts are interleaved into the reading experience** ([zTzb8spnoqzxs3mkvPKprmn](https://notes.andymatuschak.org/zTzb8spnoqzxs3mkvPKprmn))
  - Effects: slower reading, a feeling of safety, natural breaks, prompts show what the author finds important.
  - Depends on prompts being lightweight.
  - Applies: an in-reading check could replace part of the wrap-up [INFERENCE].
- **The mnemonic medium's design relies on lightweight prompts** ([zCfJ4TfWWa24aKoRS7dpNc5](https://notes.andymatuschak.org/zCfJ4TfWWa24aKoRS7dpNc5))
  - Median review is 6 seconds, one-tap marking.
  - 112 prompts cost about 90 minutes over the following months.
  - Readers tolerate a few uninteresting prompts.
  - Applies: M cards should take 6 to 10 seconds to answer.
- **The critical thing to optimize is emotional connection to the review session and its contents** ([zPiRwRHQxGfF9Zej765PB8M](https://notes.andymatuschak.org/zPiRwRHQxGfF9Zej765PB8M))
  - Cut whatever makes you sigh. Refactor prompts you often forget.
  - Interests shift and old cards become orphans. Proposes a "skip" mechanism.
  - Applies: a gate signal is whether he cares (kept, linked, or asked about in chat). All purposes [INFERENCE].
- **SRS retry mechanism** ([zHkEUb5tTkCJSYgmbDFqcMq](https://notes.andymatuschak.org/zHkEUb5tTkCJSYgmbDFqcMq))
  - Re-show forgotten items within the same session. It helps.
  - Applies: Anki's learning steps already do this.
- **Effects of the mnemonic medium on reader memory** ([zqetsQERteJhyPitmRoaeE](https://notes.andymatuschak.org/zqetsQERteJhyPitmRoaeE))
  - Strong evidence of retention, moderate evidence of time cost, no evidence of generalizing beyond Quantum Country.
  - Applies: evaluation framing for the project.
- **What's the big-picture impact of the mnemonic medium on readers?**: failed (see F).
- **How does the mnemonic medium's efficacy vary across platform-knowledge-style topics?** ([zWhT8vaBTMNbStwKE9z8JpC](https://notes.andymatuschak.org/zWhT8vaBTMNbStwKE9z8JpC))
  - Each domain may need its own prompt-encoding work.
  - Applies: EDUC readings are not platform knowledge.
- **How might the mnemonic medium enable readers in genres outside platform knowledge?** ([z6eSdsLVZLGWuR7m3WQGgAY](https://notes.andymatuschak.org/z6eSdsLVZLGWuR7m3WQGgAY))
  - For persuasive writing and academic papers, rely less on detailed memory and more on contact over time.
  - Applies: EDUC papers lean toward R and S, with M only for terms and key findings [INFERENCE].
- **Lessons learned from applying the mnemonic medium to non-technical texts** ([zG29usta2L9LLjkVbnvCzcV](https://notes.andymatuschak.org/zG29usta2L9LLjkVbnvCzcV))
  - Consistent prompts are hard to write. Cloze frustrates. The author's wording gets in the way.
  - Readers report "feels like homework" and stress, but also deeper reading.
  - Applies: for non-technical readings, keep M cards few and let him reword them.
- **The mnemonic medium works well for linear primers in established fields** ([zP8MVDmomB7UrTddVY34E1B](https://notes.andymatuschak.org/zP8MVDmomB7UrTddVY34E1B))
  - Readers defer to the author when they are novices in a settled field.
  - Applies: course readings in a contested field mean he should own selection.
- **Memory augmentation can accelerate the unpleasant early stages of learning a subject** ([zQKe7JZs1CYqHBnLyDhMQYQ](https://notes.andymatuschak.org/zQKe7JZs1CYqHBnLyDhMQYQ))
  - Example: French vocabulary so you can reach real conversations sooner.
  - Applies: M for a new course's core vocabulary.
- **How might the mnemonic medium adapt to readers' differing backgrounds and goals?** ([z3BAzmUnG7hvAmfhKytuCWF](https://notes.andymatuschak.org/z3BAzmUnG7hvAmfhKytuCWF))
  - Opt-in vs opt-out prompts. "Skip" with back-off.
  - Applies: default-accept agent cards, with skip and back-off [INFERENCE].
- **How might spaced repetition memory systems intervene when the student struggles with material?** ([z2hjUxMumvaotoFbPNdrg5W](https://notes.andymatuschak.org/z2hjUxMumvaotoFbPNdrg5W))
  - Re-show the source article (Sana), variations, cues.
  - The right intervention depends on why the student failed.
  - Applies: a "lapse" in Anki could link back to the Atomic note or passage. M.
- **The mnemonic medium may push readers to read more slowly and attentively** ([z5aepnaCuu6XiPqB4LgBDkH](https://notes.andymatuschak.org/z5aepnaCuu6XiPqB4LgBDkH))
  - Readers say prompts make them more careful. The downside is extra demand on attention.
  - Applies: none directly.
- **Interleaved mnemonic medium prompts promote a feeling of safety** ([zWDbxJ2Ffc2EtFqvXMZEkte](https://notes.andymatuschak.org/zWDbxJ2Ffc2EtFqvXMZEkte))
  - Partly misleading: relying on the prompts can replace real engagement with the text.
  - Applies: auto-cards shouldn't replace his own engagement [INFERENCE].
- **What if the mnemonic medium were reframed as a means to engage more deeply with a text?** ([zSKTbk3MzrCU4Dv9nFUrqS7](https://notes.andymatuschak.org/zSKTbk3MzrCU4Dv9nFUrqS7))
  - "Bringing ideas into your orbit." Alec Resnick: how do you go deeper from a moment of interest?
  - Applies: R and S.
- **How might the mnemonic medium support readers in building more complex understanding?** ([z85VbMd4D4Z3SrYgaXENKAm](https://notes.andymatuschak.org/z85VbMd4D4Z3SrYgaXENKAm))
  - Move up Bloom's taxonomy. Add synthesis prompts after recall is solid.
  - Applies: schedule S cards to appear after the related M cards mature [INFERENCE].
- **What might constitute canonical uses of the mnemonic medium?** ([zGi5kDHJWeKAi2QdPQpNasj](https://notes.andymatuschak.org/zGi5kDHJWeKAi2QdPQpNasj))
  - Big platform-knowledge texts, authored with great skill.
  - Applies: none.
- **In what senses is the mnemonic medium more than an annotation layer on ordinary prose?** ([zM9UeA4hLHZBYD4kdAmbCNk](https://notes.andymatuschak.org/zM9UeA4hLHZBYD4kdAmbCNk))
  - Prompts can extend the text, not only repeat it. Authors can rely on details readers have memorized.
  - Applies: S.
- **Embedded prompt templates may actively scaffold prompt-writing for mnemonic medium readers** ([zGZAVcDnNSnWF3oPLn2JmQp](https://notes.andymatuschak.org/zGZAVcDnNSnWF3oPLn2JmQp))
  - For personal goals, the reader fills in templates.
  - Multi-part prompts: "what habit... / what frictions... / how might you ease them".
  - Applies: S templates he fills in during wrap-up, one answer generating several cards.
- **Question-writing in the mnemonic medium may help the writer think about their topic** ([zASrUgV82dsvB2ZzJ39WmTP](https://notes.andymatuschak.org/zASrUgV82dsvB2ZzJ39WmTP))
  - Writing questions forces a formal theory of what's important.
  - Applies: none directly.
- **How should mnemonic medium review sets be spaced in the text?**: failed (see F).
- **Idea-centric memory system** ([z7wCFe7MP9VeCVApcBLC7SN](https://notes.andymatuschak.org/z7wCFe7MP9VeCVApcBLC7SN))
  - Put "the thing itself" (an idea) into the system. The system then generates varied activities.
  - Why:
    - avoids pattern matching
    - multi-angle prompts can be spread across days
    - pointing at the idea matches intent
    - understanding deepens over time
    - a progression from recall to application to inference
  - Readwise-style pure resurfacing gives no testing effect. Ideas lack a natural chunk size.
  - Applies: the closest model to Anamnesis, with the Atomic note as the idea. All purposes.
- **Taking emotion seriously** ([zLYGz27y8Ba6wbQLJbqyXkr](https://notes.andymatuschak.org/zLYGz27y8Ba6wbQLJbqyXkr))
  - Tools for thought should take emotion as seriously as film or games.
  - Applies: R.
- **How might we apply insights from the mnemonic medium to forms which focus on deep emotional connection?** ([zDG6oSEj3Z6x5eLuAZcDWUH](https://notes.andymatuschak.org/zDG6oSEj3Z6x5eLuAZcDWUH))
  - Mnemonic video is one idea.
  - Applies: none.
- **The mnemonic medium can be adapted to author an experience which unfolds over time** ([zKRrv2DmKp3VyDEp3oXrKXQ](https://notes.andymatuschak.org/zKRrv2DmKp3VyDEp3oXrKXQ))
  - Add more holistic and synthetic questions over time. Unlock content. A "boss fight" paragraph response.
  - Applies: S cards that unlock later [INFERENCE].
- **The mnemonic medium can generate interesting author analytics** ([zNMBiA9U8NpBHgJR384JC46](https://notes.andymatuschak.org/zNMBiA9U8NpBHgJR384JC46))
  - Where readers stop, which prompts get forgotten, reworded or skipped.
  - Applies: log edits and skips for the project's evaluation.
- **The mnemonic medium can surface "proof of memory" social signals** ([zQLzzf8VcSgTHn75yiEU7mJ](https://notes.andymatuschak.org/zQLzzf8VcSgTHn75yiEU7mJ))
  - "Active installs for ideas."
  - Applies: none.
- **Turning any web page into the mnemonic medium** ([zW94dg4Wym9QNwo471EaKpV](https://notes.andymatuschak.org/zW94dg4Wym9QNwo471EaKpV))
  - Web components and plaintext Q/A parsing. Third-party cookies are a barrier.
  - Applies: none.
- **How might we adapt existing texts to the mnemonic medium, without participation of the author?** ([zLcjaBnM5J2VdvfYVHKSEfF](https://notes.andymatuschak.org/zLcjaBnM5J2VdvfYVHKSEfF))
  - Companion app, browser extension, proxy, custom PDF reader.
  - Applies: Anamnesis is a reader-side adaptation.
- **Mnemonic video may present a smoother on-ramp to mass adoption than mnemonic text** ([zJuj1GF5zEQ6vWFhnK9PKcX](https://notes.andymatuschak.org/zJuj1GF5zEQ6vWFhnK9PKcX))
  - YouTube habits could carry reviews.
  - Applies: none.
- **Twitter threads could be an interesting context for the mnemonic medium** ([zJkR7LEzpMF7NzxuGZb1zwC](https://notes.andymatuschak.org/zJkR7LEzpMF7NzxuGZb1zwC))
  - A Mochi deck built from a thread.
  - Applies: none.
- **The early mnemonic medium's structures are too rigid for others to help define the medium** ([zMYvLZwa3oW9oUYrz5B5et4](https://notes.andymatuschak.org/zMYvLZwa3oW9oUYrz5B5et4))
  - Primitives should allow experimentation.
  - Applies: none.
- **The initial mnemonic medium is implicitly authoritarian in premise** ([zR5H2t4iYJECveXmu1DnYvS](https://notes.andymatuschak.org/zR5H2t4iYJECveXmu1DnYvS))
  - Readers can't skip, edit or add prompts.
  - Applies: agent cards must stay editable and deletable by him.
- **The mnemonic medium should give readers control over the prompts they collect** ([z8kPkXQZ3wVR5DfJ79uhnuz](https://notes.andymatuschak.org/z8kPkXQZ3wVR5DfJ79uhnuz))
  - Pick-and-choose: click a highlighted phrase and "now you'll remember it forever".
  - Ozzie's starter templates. Make it clear the collection is "yours".
  - Applies: marking a phrase as the gesture is the selection step, which validates Anamnesis's design.
- **Mnemonic medium onboarding depends on a critical mass of content** ([zPUXHmQEkd33qkuTCnvKVL6](https://notes.andymatuschak.org/zPUXHmQEkd33qkuTCnvKVL6))
  - About 200 prompts justifies the habit. A steady flow of new prompts is needed.
  - Applies: steady per-reading intake suits this.
- **Spaced repetition review sessions often become boring and detached without a steady stream of new prompts** ([zgpG2pyVtsVgvoXTj1dfDU](https://notes.andymatuschak.org/zgpG2pyVtsVgvoXTj1dfDU))
  - A user says: "taken to answering yes to everything".
  - Applies: same point as the line above.
- **Mass adoption of the mnemonic medium seems to require mass adoption of web publishing** ([z7qAUiBvoBGrsXVdxH7tj1M](https://notes.andymatuschak.org/z7qAUiBvoBGrsXVdxH7tj1M))
  - Applies: none.
- **Reading texts on computers is unpleasant** ([z2bSwDuxY2Jbv1ntLKB3SL1](https://notes.andymatuschak.org/z2bSwDuxY2Jbv1ntLKB3SL1))
  - Scrolling, poor marginalia, digital annotation feels too formal.
  - Applies: none directly.
- **Regular spaced repetition memory practice is an onerous habit to adopt** ([z3DiwZKDuLxMV17mt2nWH7y](https://notes.andymatuschak.org/z3DiwZKDuLxMV17mt2nWH7y))
  - Mediocre early prompts lead to churn.
  - O'Day: ending a session on easy questions improves attitudes.
  - Applies: put good M cards in his first weeks.
- **Spaced repetition memory systems don't rapidly demonstrate their benefits** ([z8a6SPMmmTjzDGkbCmJP75Y](https://notes.andymatuschak.org/z8a6SPMmmTjzDGkbCmJP75Y))
  - Show overall progress.
  - Applies: none directly.
- **Spaced repetition memory systems make you feel like your memory is worse than it really is** ([z7eDbmw9aUV7FCYYVstUQz4](https://notes.andymatuschak.org/z7eDbmw9aUV7FCYYVstUQz4))
  - Sessions are dominated by hard cards. Hints can help.
  - Applies: M.
- **Retrieval practice and transfer learning** ([zRTw8KaPErhSCyC2NYGHyP7](https://notes.andymatuschak.org/zRTw8KaPErhSCyC2NYGHyP7))
  - Knowledge from the mnemonic medium seems brittle and transfers poorly (his 2024 view).
  - Pan and Rickard d=0.4. Agarwal: factual practice doesn't help higher-order tests.
  - Applies: S cards are needed for transfer.
- **Active learning insights need memory support too** ([zJhkUm4qnimLAY38KdaMg2R](https://notes.andymatuschak.org/zJhkUm4qnimLAY38KdaMg2R))
  - Corner cases, your own misconceptions, connections, examples and tricks found while working often need cards more than definitions do.
  - Applies: chat-session discoveries (his questions and confusions) are high-value card targets. A strong selection signal. M and S.
- **The dominant culture around spaced repetition memory systems is fixated on meaningless goals** ([z4ULp2KUgq3hBCJMWTUnLDX](https://notes.andymatuschak.org/z4ULp2KUgq3hBCJMWTUnLDX))
  - Memorizing everything "just in case" is a trap.
  - Applies: selectivity matters.
- **The mnemonic medium should be developed in a context where people really need fluency**: failed (see F).
- **I can't easily iterate on the design of the mnemonic medium by testing it on myself** ([z9BqARVT4NtZfph7FUZhcmJ](https://notes.andymatuschak.org/z9BqARVT4NtZfph7FUZhcmJ))
  - Applies: Benjamin is his own test user, which is an advantage.
- **Quantum Country lacks a coherent spatial representation of cards as objects** ([zPYQGQSsYZQbhhSe2R13xUM](https://notes.andymatuschak.org/zPYQGQSsYZQbhhSe2R13xUM))
  - Applies: show where each card lives (its note).
- **Extremely data-dense texts need a different mnemonic medium design** ([zFX1Dwhh5cUn8RXi3qbUYS6](https://notes.andymatuschak.org/zFX1Dwhh5cUn8RXi3qbUYS6))
  - Use summary prompts ("rough range of virus sizes") plus a few anchor examples.
  - Applies: for data-heavy readings, write range cards, not one card per number. M.
- **Aggressively scaling the mnemonic medium in 2020 is premature** ([zAMGD5ZWBpmzRD3tMgVqfg1](https://notes.andymatuschak.org/zAMGD5ZWBpmzRD3tMgVqfg1))
  - Applies: none.
- **Writing good prompts for others is likely harder than writing good prompts for oneself** ([z38RfesDX92VLV4En1AuMSv](https://notes.andymatuschak.org/z38RfesDX92VLV4En1AuMSv))
  - Authors get no review feedback and suffer the curse of knowledge.
  - Applies: an agent writing for him has the same problem, so his review feedback loop matters.
- **How often and where should mnemonic medium review areas be inserted?** ([zMRiwR4HFJHfFpyzLySREB9](https://notes.andymatuschak.org/zMRiwR4HFJHfFpyzLySREB9))
  - 10 or more new ideas probably overflows working memory.
  - Applies: an optional mid-reading checkpoint [INFERENCE].
- **What kind of memory support do proofs want?** ([zHfnJGF5Y8e6uMJ2AK3bUR](https://notes.andymatuschak.org/zHfnJGF5Y8e6uMJ2AK3bUR))
  - Remember the theorem, its implications, the key insight and the "moves".
  - Applies: argument notes.
- **TakeAway** ([zDqSzDqyvMJpUZ2aGfBogQh](https://notes.andymatuschak.org/zDqSzDqyvMJpUZ2aGfBogQh))
  - Bjornstad's TiddlyWiki mnemonic medium.
  - Applies: prior art.
- **Thought Saver** ([zMEdfuUnanJcbi5TKxybiPs](https://notes.andymatuschak.org/zMEdfuUnanJcbi5TKxybiPs))
  - Embeddable spaced repetition widgets.
  - Applies: prior art.
- Dawnguide (external login page), Programmable attention, Spaced everything, OS-level, Timeful text, personal notes, Important attributes, Memory unimportant, Application prompts, contact over time, scaffold, expert-authored: covered above.

---

## D. Prompt patterns by purpose

### Memorize (retrieval practice; must be consistent)
| Pattern | Example | Source |
|---|---|---|
| Simple fact | "What type of chicken parts are used in stock? Bones." | essay |
| Explanation / how | "How do bones produce a chicken stock's rich texture? Gelatin." | essay |
| Closed-list cloze, fixed order | "Aromatics: onion, ???, celery, garlic, parsley → carrots" | essay |
| Cue that leaves work | "??? (herb) → parsley" | essay |
| Mnemonic in answer | "carrots (rhymes with parrots...)" | essay |
| Image cloze | Ingredient photo with one item blanked | essay |
| Ratio / interpretation | "Ratio of bones to water? A quart per pound." | essay |
| Procedure keyword | "How long must chicken stock simmer? 90m." | essay |
| Heads-up | "How long should it take to heat a batch? About an hour." | essay |
| Attributed claim | "Why does Andy's recipe claim low heat? 'Brighter, cleaner' flavor." | essay |
| Concept lens: compare | "How is stock different from soup broth?" | essay |
| Concept lens: parts | "Name at least three examples of stock." | essay |
| Example to classification | "Is this system in echelon form? Why?" | [zGkLPdiEs7Qohkesq7TNiBe](https://notes.andymatuschak.org/zGkLPdiEs7Qohkesq7TNiBe) |
| Classification to example | "Give an example (and a non-example) of echelon form." | same |
| Purpose of concept | "What does echelon form quickly show about a solution set?" | same |
| Range summary for data | "Rough range of virus sizes? Tens to hundreds of nm." | [zFX1Dwhh5cUn8RXi3qbUYS6](https://notes.andymatuschak.org/zFX1Dwhh5cUn8RXi3qbUYS6) |
| Binary turned into why | "Why isn't meta-rationality an alternative to rationality?" | [z4jRNWgKHL9dq1fH9qq3JhM](https://notes.andymatuschak.org/z4jRNWgKHL9dq1fH9qq3JhM) |

### Revisit (salience and attention; not a pass/fail test)
| Pattern | Example | Source |
|---|---|---|
| Behavioral cue | "What should I ask myself if I notice I'm using water in savory cooking? 'Should I use stock instead?'" | essay |
| Situation-targeted salience | "To keep my freezer full of stock, I'll ??? instead of ??? when buying chicken." | essay |
| Identity / open question (blank back) | "At this instant, what unsolved question do I find most fascinating about X?" | [zPtcwHaKGoLEZRzSoScYXha](https://notes.andymatuschak.org/zPtcwHaKGoLEZRzSoScYXha) |
| Inkling marination with fruitful/unfruitful | Daily writing prompt from the inbox; append thoughts; mark fruitful or unfruitful | [zSK4LyrCbG9zDrdCWmcovUW](https://notes.andymatuschak.org/zSK4LyrCbG9zDrdCWmcovUW) |
| Highlight resurfacing (sooner/later) | Readwise daily highlight; feedback tunes the interval, no correctness | [zAt1K9ARQYguinoHH8cfaqQ](https://notes.andymatuschak.org/zAt1K9ARQYguinoHH8cfaqQ) |
| "Not right now" back-off | A skipped item comes back in a day, then days, then a week | [zJ5Yzvba2729XKXivBBZ91J](https://notes.andymatuschak.org/zJ5Yzvba2729XKXivBBZ91J) |
| Reflective recall of a source | "Model-breaking moment: what made them say that? What's the delta from my view?" | [z8v56RCUFx6Zp6sBG6mTL95](https://notes.andymatuschak.org/z8v56RCUFx6Zp6sBG6mTL95) |
| Aesthetic kindling (blank back) | Image or quote plus "what do you find striking about this?" | same |
| Lightweight optional task | "Have you looked at who's linked to your blog recently? (link)" | same |
| Repeated reflection | "Remember to reflect: what novel contexts might benefit from X?" | [zNLoqjEVe5dheMKmTTyB9E3](https://notes.andymatuschak.org/zNLoqjEVe5dheMKmTTyB9E3) |

Scheduling caveat: he says scheduling for salience prompts is "probably all wrong" in a standard system, and that the right buttons are an open question ([zF8pCkzLVarNsaFyBxF9Aib](https://notes.andymatuschak.org/zF8pCkzLVarNsaFyBxF9Aib), essay).

### Synthesize (application, connection, creation; answer changes each time)
| Pattern | Example | Source |
|---|---|---|
| Creative with novelty rule | "Name a purée soup you might make with stock (give an answer you haven't given before)." | essay |
| Vague self-authored application | "Apply the lens of utilitarianism to a recent decision." | [z4KxfCZPkVEf2R8nayLJZBG](https://notes.andymatuschak.org/z4KxfCZPkVEf2R8nayLJZBG) |
| Varying application | "What is X(0.8\|0>+0.6\|1>)?" with different inputs each time | [zJoWJEpRvrjnm2zL3gdxBjg](https://notes.andymatuschak.org/zJoWJEpRvrjnm2zL3gdxBjg) |
| Habit generation | "Imagine a specific situation where you'd have trouble escaping a prioritization quagmire (new one)." | [z9AH3dD42uGiJzR1WH1eo7n](https://notes.andymatuschak.org/z9AH3dD42uGiJzR1WH1eo7n) |
| Habit trigger | "When I pick up my toothbrush... open Anki." | same |
| Multi-part template | "What habit... / What frictions... / How might you ease them?" | [zGZAVcDnNSnWF3oPLn2JmQp](https://notes.andymatuschak.org/zGZAVcDnNSnWF3oPLn2JmQp) |
| Connection / elaboration | "Telstar was launched the year before ASCII." | [z3whk8UxFRFLgUQX9f7Fr2o](https://notes.andymatuschak.org/z3whk8UxFRFLgUQX9f7Fr2o) |
| Forcing question (essence) | Distill a whole proof into one prompt | [zT8XEeFLdnpYheco8XxSicY](https://notes.andymatuschak.org/zT8XEeFLdnpYheco8XxSicY) |
| Failure analysis | "Precisely, what was your error? Causes of those causes? Strategy next time?" | [z8v56RCUFx6Zp6sBG6mTL95](https://notes.andymatuschak.org/z8v56RCUFx6Zp6sBG6mTL95) |
| Time-unlocked synthesis | Add more holistic questions as levels advance; a paragraph "boss fight" | [zKRrv2DmKp3VyDEp3oXrKXQ](https://notes.andymatuschak.org/zKRrv2DmKp3VyDEp3oXrKXQ) |

### Atomic kind to prompt style [INFERENCE, built on the cited patterns]
| Kind | Memorize | Revisit | Synthesize |
|---|---|---|---|
| definition | term↔definition, plus example→classification, classification→example, purpose | rarely | "Give a new example of X from your own teaching" |
| claim | why / what follows / "according to [author]" (no yes/no) | situation salience: "When would this matter in my work?" | apply to a new case |
| procedure | keyword steps, conditions, heads-up, why-step | behavioral trigger | habit generation |
| comparison | "How is X different from Y?" | rarely | "Where would X beat Y?" (new case) |
| example | instance→tag | resurface | open list: "give another instance you haven't given" |
| formula | fact, notation, symbol meaning | rarely | varying application with new inputs |
| diagram | image cloze (one label hidden) | resurface the image | rarely |
| question | rarely | blank-back "What do I currently think about Q?" with fruitful/unfruitful | combine with linked notes |
| argument | premises/conclusion, explanation, multiple angles | model-breaking reflection | forcing question: "essence in one line" |
| person | what they claimed or did and why it matters (avoid bare "who" cards) | resurface their paper | rarely |

---

## E. What he says about machine-generated prompts

**Concerns**
- Choosing targets is harder than writing prompts. The model can't know your interests, prior knowledge or goals. There are no principles for target selection, so user input will probably always be needed. ([zPZqDQquq8TAxRVqCQTkxkq](https://notes.andymatuschak.org/zPZqDQquq8TAxRVqCQTkxkq))
- A highlight alone is too ambiguous. Many good prompts could be written, and the model can't tell which angle you want. The best prompts are personal (a detail you found surprising), and a model can't easily know that. ([zRQJZytpQme5JHS83MSboQ4](https://notes.andymatuschak.org/zRQJZytpQme5JHS83MSboQ4))
- On conceptual material, the output stays at the surface: it reinforces "what is said, rather than what it means or why it matters". Models don't think to ask about examples, non-examples, purpose or connections unless told explicitly. ([zGkLPdiEs7Qohkesq7TNiBe](https://notes.andymatuschak.org/zGkLPdiEs7Qohkesq7TNiBe))
- Rejected samples are well formed but "lack any sense of understanding what's interesting". Low-entropy details and details unimportant to the text should be filtered out. ([zH8aesAjdej6KjCrPA8cAMi](https://notes.andymatuschak.org/zH8aesAjdej6KjCrPA8cAMi))
- Generating from a raw passage gives trivial pairs that need heavy human filtering (Aithal example). ([zJAsDX559bChJj1P2U2kPca](https://notes.andymatuschak.org/zJAsDX559bChJj1P2U2kPca))
- Using other people's prompts loses the generation effect. Self-made cards beat pre-made ones (Pan 2022: d=0.45 for definitions, 0.29 for application). ([zL3dp2Zri9y1wHKC5NZNA53](https://notes.andymatuschak.org/zL3dp2Zri9y1wHKC5NZNA53))
- Effects of giving the model principles are inconsistent. Evaluation needs a gold dataset. ([zPXE9jtKyU7AQRBmAUQrbWQ](https://notes.andymatuschak.org/zPXE9jtKyU7AQRBmAUQrbWQ), [zAetJawFYvTkJHubeyCbevq](https://notes.andymatuschak.org/zAetJawFYvTkJHubeyCbevq))

**Conditions under which it works**
1. A human picks the target, for example by pointing at a phrase. ([zJRDpsHzhrx87XxabV5jqXg](https://notes.andymatuschak.org/zJRDpsHzhrx87XxabV5jqXg))
2. The model gets prompt-writing principles and checks its output against them. ([zPXE9jtKyU7AQRBmAUQrbWQ](https://notes.andymatuschak.org/zPXE9jtKyU7AQRBmAUQrbWQ))
3. A one- or two-word angle hint ("why", "notation", "how"). ([zRQJZytpQme5JHS83MSboQ4](https://notes.andymatuschak.org/zRQJZytpQme5JHS83MSboQ4))
4. A few thousand tokens of surrounding text. ([zHRwF3FnuQnSUt67g9LYkww](https://notes.andymatuschak.org/zHRwF3FnuQnSUt67g9LYkww))
5. Generate several candidates and filter them (about 10 per keeper with GPT-3, fewer with GPT-4). ([zH8aesAjdej6KjCrPA8cAMi](https://notes.andymatuschak.org/zH8aesAjdej6KjCrPA8cAMi))
6. Start from personal-note sentences that already distill what you care about. ([zPZqDQquq8TAxRVqCQTkxkq](https://notes.andymatuschak.org/zPZqDQquq8TAxRVqCQTkxkq))
7. Works "usually on the first try" for simple declarative facts. For concepts, give explicit pattern instructions such as "Generate an example linear system and ask whether it's in echelon form". ([zGkLPdiEs7Qohkesq7TNiBe](https://notes.andymatuschak.org/zGkLPdiEs7Qohkesq7TNiBe))
8. Reliable narrow subtasks: rewording, cloze to question/answer, equivalence checks, spoiler checks. ([zBcEii9Hf2Rv7vsUSB7pBoP](https://notes.andymatuschak.org/zBcEii9Hf2Rv7vsUSB7pBoP), [zD2WjXZBgbYhQambBLt1N1t](https://notes.andymatuschak.org/zD2WjXZBgbYhQambBLt1N1t), [zJ7PMGzjcgBUoPjLUHBF9jn](https://notes.andymatuschak.org/zJ7PMGzjcgBUoPjLUHBF9jn), [zK9Y15pCnRMLoxUahLCzdyc](https://notes.andymatuschak.org/zK9Y15pCnRMLoxUahLCzdyc))
9. A pattern language of prompt writing would give models enough guidance. ([z8d1Rq2d13fdQCjQiWzJybD](https://notes.andymatuschak.org/z8d1Rq2d13fdQCjQiWzJybD))
10. Longer term, an "idea-centric" system would store the idea and generate activities from it. ([z7wCFe7MP9VeCVApcBLC7SN](https://notes.andymatuschak.org/z7wCFe7MP9VeCVApcBLC7SN))

**What this means for a lighter wrap-up [INFERENCE]**
- Skip the "agent suggests takeaways" step. His marks and Atomic notes already are the targets (conditions 1 and 6).
- The agent then does only what Matuschak says it does well. It writes cards per Atomic kind, using kind templates, the source context and any angle hint on the mark. It dedupes against the deck and filters for the card gate.
- Signals that a note deserves cards, all from his notes:
  - he marked or kept it
  - it links to other notes (not an orphan)
  - it came out of a chat question or confusion ("active learning insights")
  - it is not a low-entropy detail
  - he would care in six months (emotional connection)
- Default-accept the cards, with a skip that backs off ("not right now") rather than a yes/no on each one.
- Put revisit cards in a separate deck or note type, because FSRS grading assumes recall.

---

## F. Failed to load
Each returned HTTP 404, mostly name-only links to unpublished notes. Alternate URL forms or a web search were tried for several.
- Sana Labs (`/Sana_Labs`, also with a trailing slash): linked from B4 and C6.
- James ("Brad") DeLong - Quantum Country interview - 2019-11-22: linked from C4.
- Michael Nielsen (`/Michael_Nielsen`): linked from C4.
- 2023-04-04 (daily log): linked from C4.
- Taylor Rogalski: linked from C5.
- Ava (bookbear): linked from C5.
- What's the big-picture impact of the mnemonic medium on readers?: also tried the search-found ID zNGtyWTwns63fhzixGKZ1Bb, which also 404s. Linked from C6.
- How should mnemonic medium review sets be spaced in the text?: linked from C6.
- The mnemonic medium should be developed in a context where people really need fluency: linked from C6.
- Beware set/enumeration SRS prompts: did load via redirect (zDYrYNprkxkdWbgcELpXw9e), but it is an empty stub.
- Not fetched, as external non-note links: Westminster Catechism (C4), Dawnguide login (C6), and outside references in B4 (autonki, Kurdi et al., Steuer et al., R-bloggers).