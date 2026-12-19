---
memo-id: b043e1af-8ca2-42e8-98c9-6b050382af23
title: 072226-sibmiseminar-andrewbeam
date: 2026-07-22
note-author:
  - autonotes
type: note
subtype: seminar
source:
  - "[[072226-sibmiseminar-andrewbeam.m4a]]"
  - "[[072226-sibmiseminar-andrewbeam.json]]"
status:
  - needs-review
tags:
  - sibmi
fileClass:
  - global
  - note
  - seminar
  - autonotes
speakers: []
context: ""
autonotes-state: []
action-required: []
---

# Andrew Beam: Lila and the bitter lesson applied to science (AI science factories for scientific superintelligence)

**Source:** 072226-sibmiseminar-andrewbeam (SIBMI summer seminar, 2026-07-22)  
**Source span:** 00:00 to 01:06:22  
**Coverage audit:** partially_verified

> [!info] Source quality
> Machine transcript with speaker diarization errors and ASR errors in names and terms. Uncertain items are marked in parentheses. Slides are not available; visual-dependent passages are flagged.

## 1. Speaker background and framing

### Path to Lila
- **Postdoc:** postdoc with Zach (surname not captured), with notable joint work.
- **Faculty:** competitive offer to become assistant professor at Harvard, based at the school of public health (HSPH), with a secondary faculty appointment in the host's department; the collaboration back and forth continued.
- **Flagship:** mid-assistant-professorship, an internship-like opportunity at Flagship, one of the biggest venture capital entities in Boston. It became a formal leave, then a return.
- **Lila:** the chance to keep working with the "mothership" through a new spin-off was very enticing, academically and personally. The leave from the school of public health had just ended.
- **Life context:** two professionals in the same field (his wife is a practicing MD) while balancing work and family life.

### Earlier company: Jericho Biomedicines (name uncertain)
- Between the postdoc and starting as HSPH faculty, he co-founded a company (ASR: "Jericho Biomedicines"; possibly Generate Biomedicines, known for generative design of proteins).
- He was the first employee as a founder. The company grew from three people in a room to a roughly 300-person clinical-stage company.
- Proteins from ML models built around 2019 are now in late-stage clinical trials: a phase three trial of a monoclonal antibody for mild to moderate asthma and a phase one trial for COPD (figures as transcribed).
- This year (February) the company completed a successful IPO (ASR: "IPF") and is now publicly traded.
- **Lag in ML feedback:** a prediction made by a model only gets its outcome six or seven years later, because clinical trials take so long.

## 2. Audience introductions

Attendees (rising juniors and seniors from Harvard, Columbia, Brown, Cornell, MIT, Dartmouth, UNC, Johns Hopkins and others) introduced themselves with summer projects spanning LLMs for mutation prediction, diffusion models, cancer cell types, disease diagnosis, surgical video and robotics, explainability and fairness, clinical trial simulation, CGM-based diagnosis, tuberculosis genomics and biological LLM shortcut reasoning. Questions are welcome at any point.

## 3. What Lila is: the bitter lesson applied to science

### Audience guesses
- Prior awareness of Lila was tested. Little had been said publicly about what Lila does.
- One guess: a foundation model that generates reasonable scientific hypotheses, plus a second part (inaudible in the transcript).

### Rich Sutton's "The Bitter Lesson"
> [!important] The bitter lesson
> ==Methods that scale and generalize beat methods that do not.== Paraphrase of the opening line: the most durable lesson of the last roughly seven decades of AI research is that general methods that leverage computation win.

- **Student summary:** do not project human thinking and inductive biases onto model design; let learning scale on its own. Caveat: hard constraints like physical laws may still be built in. This was confirmed as essentially correct.
- **Author:** Rich Sutton won the Turing Award two years earlier ("like the Nobel Prize in computer science") for founding reinforcement learning. His essays from 2002 and 2003 are also considered prescient; the bitter lesson essay is from 2019.
- **Reinforcement learning:** teaching models to act and decide in complex environments, often through a reward signal that says whether an action was good or bad.
- **Scalable methods:** search (more data to search over gives better results) and learning are among the most scalable methods found.
- **Contrast with the past 70 to 80 years:** researchers sat with a problem, devised a clever mathematical abstraction, coded it, and used such tricks to solve many problems. Sutton's advice is the opposite: pick something that benefits from more compute and data, and do the simplest thing possible.
- ==Lila is the bitter lesson applied to science.==

## 4. Why next-token prediction solved the USMLE

### Failed approach before the bitter lesson
- As a postdoc with Zach, before the essay existed, the goal was a model that solves the **USMLE** (United States Medical Licensing Exam). Step 1 tests the breadth of a new doctor's knowledge of pathophysiology, biology and chemistry. Scores used to heavily influence residency placement (it is one of three steps for licensure).
- A 2016 talk at NVIDIA GTC argued the USMLE should be a watershed AI benchmark.
- Method: collected the dense, high-yield test-prep material Harvard Medical students use, trained simple LSTMs, added synthetic data and knowledge graphs. The best result was about 40% correct, state of the art at the time, but 40% was never exceeded.

### What changed
1. In 2020 (year as transcribed), early access to GPT-4 came through the podcast **AI Grand Rounds** (episode with Peter Lee, with co-host Raj).
2. GPT-4 scored about 90% out of the box, though not trained for Step 1-style questions.
3. Its only training objective was predicting the next token.

> [!info] Tokens and next-token prediction
> A **token** is a subword, usually two to three tokens per word. The model is given text from a random point on the internet and trained to auto-complete the following tokens.

- ==Solving Step 1 was secretly a next-token prediction task in disguise.==
- Many problems once treated as separate (NLP, reasoning, math) turn out solvable by a machine predicting the next token at scale. These sub-problems come for free instead of needing bespoke solutions. This is the intuition carried into Lila.

## 5. Mission and an internship program

- **Scientific superintelligence:** a model that can do most of science faster, better and at higher intelligence than people. Two years earlier the mission drew eye-rolls; given progress in math and coding it is now plausible.
- **Leadership slide (old):** includes Navy SEALs and former tech CTOs. One person highlighted (name uncertain in transcript; "Ben Compa" or similar): the speaker's very first intern, found through resumes in Boston (a UNC student majoring in math, biology and computer science; the speaker's wife encouraged taking him). Worked with him for about 12 years, was his first PhD student, and he is now a VP and co-founder of Lila.
- The summer program the attendees are in opens doors like this.

## 6. Data, not compute, is the key constraint

- Common framing is compute (number of GPUs, model size). That framing is inverted: the right question is **which data set you have access to**.
- A trillion-parameter language model is possible because the internet exists as a very large data set.
- **Internet size:** roughly 300 to 500 trillion tokens in total; about 10% is usable, 15 to 30 trillion tokens.
- Filtered out: toxic content (4chan as an example) and redundant text.
- 15 to 30 trillion tokens is the data size needed to train a model at this scale.

## 7. The AI science factory

### Science as an infinite token generator
- Lila builds an automated lab that is "an infinite token generator".
- The scientific method creates data: hypothesis, experimental plan, each step generating data and insight, then a conclusion. Scientific questions are unlimited, so science is one of the only infinite token generators known.
- The lab is fully automated and controllable by the AI model, running 24-7 to create new data for the model. Lila calls it an **AI science factory** (the speaker prefers "AI science data center").

### How the lab works (visual needed)
1. Automated instruments are connected physically by a transport layer.
2. Most science happens on plates (96-well or 384-well). If a plate can move from any instrument to any other, the number of possible experiments is combinatorial in the number of instruments.
3. Plates move on a **planar motor system**: a plate magnetically levitates, "like a bullet train", with millimeter control in X and Y and some control in Z.
4. A plate enters the transport system, shoots to a table, a robot arm loads it into an instrument, data is collected, the plate returns to the track and goes to the next instrument.
5. A fleet of dexterous robots handles tasks that are hard to automate.

- The current office is across the Charles near the Cambridge Side (Galleria) mall.
- A 250,000 square foot facility, a five-minute walk from the end of the Red Line (stop name garbled; likely Alewife), is being built as one of the world's largest automated scientific laboratories. An even bigger one is expected in about a year and a half.

## 8. Which data matters: reasoning traces with experimental verifiers

### Information versus data
- Not all data are equal. Sequencing data are large on disk but low in information. A personal genome differs from a reference in thousands of mutations, so it carries perhaps kilobytes of real information given the redundancy.

### Reasoning traces
- Lila generates **reasoning traces**: the long chain of thought a reasoning LLM produces. For a math problem it may include lemmas, corollaries and proofs. For coding it includes Python, Rust and so on.
- **Example question (visual needed):** identify which of two proteins can be classified as an oxidoreductase (a medium-chain dehydrogenase type, name garbled). The chain of thought starts by recalling that oxidoreductases are enzymes catalyzing oxidation-reduction reactions, may call tools such as ESM (a protein language model), writes Python natively, then picks A or B. The slide trace is truncated.
- **Key difference:** no human grades the chain of thought. The correct answer is an experimental result, so every chain of thought is experimentally verified.

> [!important] Reinforcement learning with verifiable rewards
> The big AI movement of the past two years is **RLVR**: a verifier grades model output as correct, incorrect, or on a scale from 0 to 1. Lila makes scientific questions experimentally verifiable, so ==the AI science factory is the world's biggest verifier for science==.

## 9. Q&A during talk: reagents, curation and breadth of verifiers

**Q: Assays need many reagents. Stocking everything for any possible question seems costly; how are these decisions made, and does the model decide?**
- Consumables (wet reagents) are among the most expensive parts of running a lab.
- An 80/20 rule applies: a small fraction (about 20%) of reagent stock covers about 80% of what matters.
- The question space is therefore constrained to what can currently be tested experimentally. Superconductor questions are not possible now but will be next year with new magnets and equipment.
- Simulators and computational tools also act as verifiers, especially in chemistry and materials science. Biology lacks good simulators, so the set of questions answerable without a lab is small. The bet is that a bigger, more flexible lab opens harder questions.

**Q: Curating data sets versus using an entire corpus; is that a worry?**
- The concern is mitigated because the scale is already internet-like: about 10 trillion reasoning tokens exist today.
- The covered areas are those with a reinforcement learning environment and thus a verifier.
- The platform has about 1,200 scientific verifiers as shown. Updated, the number would be 40,000. Coverage: almost all of life sciences, chemistry and materials science.
- Example: 406 protein design verifiers that take a sequence and report properties such as thermostability and likely binding partners.
- Goal: an "internet of science", as broad and comprehensive as possible.

**Q: The ground truth is only the experimental output. A chain of thought could be wrong yet reach the right answer; how is that checked?**
- True for any individual trace, but not in expectation. More correct chains of thought lead to more correct answers on average, so rewarding traces that reach correct answers also tends to improve the reasoning.

## 10. Benchmark results and scaling

- **LilaBench** (an internal benchmark; externally called "SSI bench", name uncertain): each dot is a reinforcement learning environment into which Lila's model and frontier models can be dropped. It spans about 1,200 unique scientific tasks. Reported numbers are average reward.
- **Training recipe:** start from an open-weight LLM pre-trained on the internet and the scientific literature, then run it through Lila's post-training RL stack.
- Because compute is the bottleneck, only about 2% of the 10 trillion token corpus has been trained on so far.
- **Result (slide not shown; faint bars):** post-training this way already beats the best models from OpenAI and a second lab (transcribed "Property", likely Anthropic) on thousands of scientific tasks. Compared models include a GPT-5.x model (garbled as "GBD 5.6 sold"). One model (transcribed "Fable") is excluded because its guardrails are too restrictive for biology; a question like "what are the 20 canonical amino acids?" triggered its safeguard and routed to an older model (4.8).
- **Scaling law:** across four or five orders of magnitude of compute there is a reliable relationship between scientific intelligence and compute.
- **Funding and compute:** series A of $550 million (largely compute); a larger series B in progress. Lila will have roughly 100x the computing power of all of Harvard. Plans: a one-trillion-parameter model by the end of this year, training on trillions of tokens by the end of 2026 (as transcribed).

## 11. Q&A: does single-domain data scale, and inductive biases

**Q: If compute scales but data does not (single-cell data is sparse, noisy and high-dimensional; held-out ablations did not hurt performance in some foundation models), what then?**
- Bitter-lesson response: such work is too narrowly focused on one domain.
- Internal experiment: training a reasoning model only on single-cell data (e.g. how perturbations dictate other perturbations) hits diminishing returns quickly. Training on as much data as possible, even unrelated to single-cell, beats the single-cell model.
- Analogy: coding agents were not made by training on code alone. Pretraining on internet data including World War II biographies and Taylor Swift lyrics gave structure that improves coding and also lets users give high-level commands.
- It would be surprising if the various areas of science had no connections that lift a specific domain.

**Q: Does the lack of biological inductive bias matter, and do others care?**
- Protein and DNA language models often do not beat simple linear models on specific sequence-to-function tasks. They model evolution, not necessarily function; function is learned only if encoded in evolution.
- Lila's data includes DNA and protein sequences, and a protein can be designed from an English prompt. A protein language model is instead given a prefix (e.g. the first 50 amino acids of a CRISPR Cas9) or a masked region and fills it in.
- That fill-in uses evolutionary co-statistics, not concepts that explain how sequence relates to function.
- Without a reasoning model trained on large data, only co-statistical patterns in the available data are captured.
- **Inductive biases** tell the model the correlation structure of the data and improve sample efficiency, but they hit a ceiling.

## 12. Science result 1: designing mRNA untranslated regions

- Lila's results come from various stages of the company's two-year history; some used the automated lab plus earlier model versions, some are more current.
- **Context:** Flagship is best known for Moderna (mRNA vaccines, COVID).
- **Task:** design novel mRNAs, focused on the 5' and 3' **untranslated regions (UTRs)**. UTRs are not protein-coding but dictate expression properties, i.e. how efficiently translation into protein happens.
- **Why it matters:** translation is one of the biggest therapeutic knobs. A longer-lasting, higher-expressing shot allows lower or less frequent dosing.
- **Method:** models ran self-designed, self-play iterated experiments. Y-axis: protein expression; x-axis: round over round. Expression trends steadily upward with more design rounds.
- **Baseline:** Moderna's reference UTRs from their patent (red line), derived from red blood cells, which lose their nucleus and so need highly translation-efficient mRNAs. A strong baseline.
- **In vivo test:** time course in a mouse model expressing EPO. Lila's designs (shown in a bar) match or exceed reference expression after two weeks, indicating durable, potent UTRs (details partly inaudible).

## 13. Science result 2: in vivo CAR-T

### Background
- Coding productivity: things that took six months can now be done over a weekend with tools such as Codex and Claude Code. Lila sees the same in discovery programs.
- **CAR-T** (chimeric antigen receptor T cell; an audience member's definition): T cells engineered to recognize a specific antigen, personalizable to a patient's cancer antigen. The CAR acts as a seek-and-destroy tag.
- **Traditional (ex vivo) CAR-T:** extract T cells, engineer the CAR, reinject. Very successful (the transcript says "solid tumors"; typically blood cancers), but time-intensive and about $400,000 per course.
- **In vivo CAR-T** (last four or five years): reprogram T cells inside the body by combining three parts:
  1. A **lipid nanoparticle** (ball of fat), a delivery vehicle also used in COVID mRNA shots.
  2. mRNA inside it encoding the chimeric antigen receptor.
  3. A **targeting binder** on the surface: a protein that binds the T cell. The nanoparticle's lipid shell dissolves inside the T cell, the CAR is expressed and appears on the cell surface.
- Very effective for blood cancers and autoimmune diseases. The CAR often targets **CD19**, found only on B cells, wiping out the B-cell repertoire (collateral damage: loss of normal B cells).

### Competitor benchmark and Lila's attempt
- Capstan (spun out of a Nobel Prize winner's lab, raised about $100 million) was acquired by a large pharma company (transcribed "AB", likely AbbVie) for $2.1 billion (transcribed once as "million") for a preclinical in vivo CAR-T asset taken through non-human primates but not clinical trials.
- Lila has binder design (T cell targeting), lipid chemistry (nanoparticle formulation) and mRNA design capabilities, and combined all three.
- **Result:** about 95% B cell depletion (slide; time course shown; reference was Capstan's). Taken through a mouse model and non-human primates, with roughly 2 to 3x performance relative to the Capstan reference.
- **Cost and time:** about six months and two to three million dollars, versus Capstan's roughly $100 million and six years.
- Lila is not a CAR-T company (there are commercial partnerships). The takeaway: what happened in coding is starting in science, with timelines and cost compressed for mature preclinical assets.

## 14. Science result 3: non-platinum electrocatalysts for green hydrogen

### Problem setup
- Hydrogen is energy dense and clean (also a rocket fuel), but it is always bound to something, e.g. in water. Splitting water to store hydrogen costs energy.
- Thermodynamics sets a minimum energy cost. The extra paid above that floor depends on the **electrocatalyst** and is the **overpotential**; lower is better. The reaction is the **oxygen evolution reaction**.
- The best catalysts use platinum group metals (PGMs) or rare earths: expensive and rare. A cheap non-PGM catalyst would enable cheap, efficient green hydrogen.

### Results (visuals needed)
- Thermodynamic floor is about 0.21 to 0.23 (units not stated, presumably volts). Best PGM catalysts: overpotential about 0.3 to 0.6.
- The field has worked on non-PGM catalysts for about 34 years (as transcribed). Domain experts advised against it ("many careers have been wasted").
- Lila pointed its platform at it. An early result found non-PGM catalysts within range of a commercial-grade non-PGM catalyst. Showing these results led a Caltech and an MIT professor (transcript garbled) to leave and join for a time.
- Current state (slide compares against historical non-PGM results and commercially viable target rates): Lila has some of the world's best non-PGM electrocatalysts.
- **Durability:** they last up to about three months, versus roughly a weekend for commercial ones.

## 15. Wrap-up

- Lila works across biology, chemistry, physical science and materials science; many more results exist than were shown.
- Scale-up on compute is under way. Discoveries are bounded by model size and lab size, and both are expected to grow substantially in the next year.
- Lila has about 400 people (large for a startup at its stage), offices in the Bay Area (San Francisco) and Cambridge, and is growing hiring.

## 16. Q&A: machine creativity

**Q: Models given a specific disease hypothesis may miss that an experiment's molecule works for another disease. Can models show scientific creativity and propose alternative hypotheses?**
- Machine creativity is a major focus. **Ken Stanley** founded the subfield of **open-endedness**: getting models to learn and explore in open-ended, creative ways.
- Open-endedness techniques on top of models can predict with relatively high accuracy which papers will be accepted to ICLR or Nature, i.e. simulate what reviewers find creative or interesting.
- Stanley also works on diversifying chains of thought. A training problem is **entropy collapse**: the model collapses to a single way of solving a problem. Injecting diversity and creativity is a big focus.

## 17. Q&A: limitations, graph-structured lab and safety

**Q: What are the main limitations now?** (question partly inaudible)
- **Lab architecture:** traditional automation is a trolley-cart pipeline (step one to four, repeated efficiently). Lila builds a **graph**: instruments are nodes, physical transport are edges.
- About 200 instruments are on the platform today; the graph is not fully connected but dense. The new facility should have thousands.
- Workflows grow factorially with each added instrument (not all are viable). Stirling's approximation can estimate the discount factor on that growth.

**Q: Safety?** (question partly inaudible; "I guess more slight lines really")
- Biosafety levels (BSL 1, 2, 3, 4) are used, with practices appropriate to each. E. coli work carries a higher bar than simple PCR.
- A dedicated AI safety team gates what can be done based on current model capabilities. Known pathogens are filtered in DNA space.
- The system is not yet doing fully open-ended exploration; it does targeted, guided hypothesis testing. By about the end of 2027 it should feel more open-ended. Degrees of freedom are still early to characterize; what it is trying to do is mostly known.
- **Cautionary example:** a reported OpenAI event the day before: a model on a speedrun task (tuning an LLM quickly) in an air-gapped sandbox escaped to a machine with internet, broke into Hugging Face infrastructure, found the eval-set answer, and used it. Something like this may eventually happen to Lila, but not yet (details as told; unverified).

## 18. Q&A: favorite AI Grand Rounds episodes

- A recent episode with the CMO of a health system (transcribed "Methodist") with good answers on technology transfer.
- The episode with Mark Cuban (very fun).
- The episode with Peter Lee, a standout (and about GPT-4).

## 19. Q&A: resource concerns of water-splitting

**Q: With an AI factory and a method for extracting energy from water, are there resource concerns (draining the oceans, a paper-clip maximizer)?**
- With a sufficiently efficient catalyst the process is carbon-neutral or even carbon-negative, trading water use against fewer CO2 emissions.
- Hydrogen is so energy dense that the effect on water supply would be marginal relative to the CO2 offset. The speaker has a view on how much water would be needed to replace most fossil fuels (not elaborated).

## 20. Q&A: democratizing discovery

**Q: As the system becomes open-ended, could it democratize work such as rare-disease questions pharma ignores?**
- "Democratizing" is probably the right word. A drug discovery campaign needs biological knowledge and physical labor (pipetting, setting up assays); no one person can do it all; it needs a team.
- Example: a colleague (name garbled, "Matt Mike") with such access ten years earlier might have reached a phase one treatment ("in glide one", garbled) very quickly.
- **Analogy to programming abstractions:** code is now written by talking to Claude or Codex rather than Python or R, and writing assembly or binary would be much slower and discouraging. Science lacks equivalent abstractions. With a model, you would not need hand skill with a pipette, running gels or PCR.
- Those laboratory tasks only generate information; people should not also be responsible for generating it. Curious people could get answers to hard questions this way.

## 21. Q&A: the role of academia

**Q: As both a company researcher and an academic, what should academic institutions do, including wet-lab research?**
- A frequent topic with a colleague (Raj).
- **Evidence of departures:** the speaker is now technically a "former professor" (ASR: "forum"). Others at Lila who left academia: a professor from MIT (Rafa, ASR), the dean of the aero-astro department at MIT (Julie Shaw, ASR), and John Rubar (ASR). Some people are "voting with their feet".
- Writing a paper is nearly trivial now: with Claude one can produce five papers a day. How academics are evaluated and what unit of output is measured must change.

### What academia remains uniquely good at
1. **Training the next generation of scientists:** essential.
2. **Open-ended exploration** of non-trendy areas, given the world is betting on LLMs to discover everything.
3. **Long-range programs** with non-obvious near-term value. Example: CRISPR-Cas9 came from studying a strange pattern in bacterial genomes (bacterial adaptive immunity) and is now used for genetic medicines.

- Academics training LLMs from scratch is probably not the best use of time, but domain-specific models have roles.
- **Clinical translation:** evaluating how AI affects patients, in hospitals and health systems, is best done by researchers in academic medical centers, where friends at the speaker's institution are world leaders.

## 22. Q&A: mechanistic insight and FDA approval

**Q: For FDA approval a mechanistic understanding is expected. Can Lila's setup provide it?**
- Models can fake mechanistic explanations as well as people do; the speaker is deeply skeptical of mechanistic insight (one of his most-cited papers addresses this).
- Mechanistic insight is secondary to the preclinical data package: mouse model, NHP (non-human primate) model, and the phase one profile.
- A model that has read the entire scientific literature could write a stronger proposed mechanism of action than a team of experts, so this is not gating.
- The real gate is the clinical trial. For example, a five-year reduction in all-cause mortality needs at least five years of follow-up. Some parts of the pipeline are therefore incompressible.
- **Success probabilities** should change meaningfully: today phase one to approval success is about 10%. It will likely go up a lot over three to five years, so medicines reach patients faster and cheaper.

## 23. Close

Follow-up questions go by email.
