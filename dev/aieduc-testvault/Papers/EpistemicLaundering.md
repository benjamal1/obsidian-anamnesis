---
title: epistemic-laundering
date: 2026-11-18
type: reading
note-author:
  - agent
subtype: paper
status: to-read
source:
  - "[[111926-Kalaitzidis-EpistemicLaundering.md]]"
  - https://books.bjserver.net/book/34
authors:
  - T.J. Kalaitzidis
published-on: 2026-11-19
fileClass:
  - global
  - reading
  - paper
tags:
  - designed-experience/politics
  - designed-experience/ai-tools
---
# Epistemic Laundering: Generative AI and the Naturalization of Misrecognition

**Source:** T.J. Kalaitzidis, *Epistemic Laundering* (BookOrbit book 34, EPUB)
**Source span:** untimed; full article body, 10 footnotes, 2 figures (reference list excluded)
**Coverage audit:** verified

## Abstract: the argument in brief

> [!important] Core thesis
> ==Knowledge systems rarely collapse under contradiction. They adapt by absorbing it.== **Epistemic laundering** is the framework that explains this dynamic.

The article does two things:

1. It develops epistemic laundering as a theoretical framework.
2. It shows how **Generative AI (GenAI)** implements the dynamic on two layers:
   - **Architecture:** design choices embed contestable philosophical commitments and conceal that embedding.
   - **Institutional discourse:** the field naturalizes the result as technical achievement.

### Theoretical sources

The framework synthesizes three traditions:

- **Latour:** the fabrication of facts.
- **Bourdieu:** misrecognition.
- **Foucault:** truth-regimes.

From these it theorizes a **recursive mechanism**: systems built to produce knowledge naturalize their drift into **self-stabilizing closure**.

### Double concealment, in one line

The mechanism runs through **double concealment**:

1. Systems misrecognize their own constructions as reality.
2. They conceal this substitution as natural progress.

Over time, such systems stop registering contradiction on its own terms. Instead they **metabolize** it.

### GenAI as the case

- GenAI operationalizes the phenomenon as a **sociotechnical infrastructure**. Current systems work inside closed computational architectures, recombine training distributions, and perform the gestures of understanding.
- Institutional uptake ratifies this machinic performance through talk of current and future capabilities, including **"AGI."**
- AGI discourse marks not a technical frontier. It ==marks the point where computational criteria are naturalized as the structure of mind itself==.
- What looks like AI's epistemic ambition is, structurally, the mechanism that insulates it from correction. This exposes a general rule: ==knowledge systems persist not by resolving contradiction but by metabolizing it.==

## 1. Introduction

Contradictions rarely collapse knowledge systems. More often they are **reclassified and absorbed**. This recurring stabilization pattern is what the article calls epistemic laundering.

- The concept first appeared in earlier work diagnosing higher education's entanglement with AI (the author's own 2025 paper, anonymized as "[Author 2025]").
- This article builds the full theoretical framework and shows its **reification** in GenAI systems.

### Definition of the double concealment

> [!important] Epistemic laundering (introductory definition)
> Knowledge systems recursively stabilize through double concealment:
> 1. They **misrecognize problems of correspondence as questions of internal coherence**.
> 2. They **naturalize that conversion as responsive self-correction**.

Existing theories in philosophy of science and STS each explain parts of this. They leave implicit the **recursive dynamics** by which stabilization comes to *look like* corrigibility. This raises the guiding question: ==can critique still act as a corrective force when systems are built to absorb it?==

### Why GenAI is the case study

- **Scope of the term:** "GenAI" means LLM-based systems as the dominant case, plus related generative architectures with comparable epistemic commitments. "AI" means the broader research field and its institutional and discursive formations.
- GenAI is increasingly described as reasoning, understanding, even approaching consciousness (e.g., Amodei 2026), despite mounting critique. That makes it a visible, large-scale case.
- **Central claim:** GenAI implements laundering through layered architectural choices that ==let statistical operations be misrecognized as cognition==. At the same time, AI as a field naturalizes this misrecognition through institutional discourse.
- Together, these embed contested philosophical commitments into operational logics that **harden into natural facts**.

### What the paper does not do, and what it does

The task is *not* to decide whether GenAI "understands," "thinks," or is "self-aware." It is to show how this sociotechnical convergence stabilizes knowledge systems through **self-reinforcing epistemic closure**. Three steps:

1. Analyze epistemic laundering as a recursive mechanism.
2. Trace its instantiation in GenAI systems.
3. Develop a critical method that can expose contradiction and its absorption.

## 2. What is epistemic laundering?

> [!info] Knowledge system
> The ecology of technical artifacts, operations, and practitioners, plus institutional practices, evaluation regimes, and professional and public discourse.

### The puzzle

We expect accumulating contradiction to erode legitimacy. Authority should weaken when claims stop matching outcomes, anomalies multiply, or critique intensifies. Yet these pressures often **coexist with, and even reinforce,** epistemic authority. How?

> [!info] Prior accounts of paradigm persistence (footnote)
> - **Kuhn (1962):** resistance to anomaly.
> - **Lakatos (1976):** immunizing stratagems.
> - **Popper (1959):** reformulating auxiliary hypotheses.
>
> These explain *why* paradigms endure despite disconfirming evidence. They do not explain *how* systems conceal their own transformation or metabolize contradiction as a resource. Adjacent traditions also stop short of isolating concealment as a mechanism: Latour (1987) on fabricating and stabilizing facts; Bourdieu (1991) on misrecognition and naturalized arbitrary classifications; Foucault (1980) on regimes of truth; Luhmann (1995), drawing on Maturana and Varela (1980/2012), on autopoietic systems reproducing themselves through operational closure.

The answer lies not in **suppressing** contradiction but in the opposite: in how contradiction is **acknowledged and handled**.

### Template case: IQ

> [!example] IQ as a knowledge system that survives its contradictions
> IQ is widely treated as the normative measure of intelligence. It has survived sustained contradictions:
> - **Limited predictive validity** for creativity, judgment, and real-world competence (Sternberg 1985; Ceci 1991).
> - **Documented cultural bias** (Gould 1981/1996; Nisbett et al. 2012).
> - **The Flynn effect:** population scores rise across generations with no matching biological explanation (Flynn 1987).
> - **Contingency:** the quotient is a contingent construct, shaped by a highly specific, historically unlikely path of institutional adoption (Gould 1981/1996).

These contradictions did not destabilize IQ. They produced revised constructs, technical refinements, and interpretive safeguards. Each move kept the measure legitimate by reframing contradiction as either:

- a **technical problem of calibration**, or
- a **bracketable philosophical concern**.

As contingencies multiplied, ever more refined assemblages seemed necessary to confirm IQ's ontological status.

### The inversion

1. IQ began as a **formalized measure** of intelligence.
2. Through procedural refinement, it came to **define the phenomenon** it claimed to observe.
3. Once this **definitional capture** is complete, no external referent exists against which the system can fail.
4. From then on, contradiction registers as an **optimization opportunity**, not disconfirmation. Critique becomes a signal for internal improvement.
5. Instead of revising the construct, the system moves to "IQ version 2.0."

IQ thus turns from a contingent choice into intelligence itself. Foundational tensions get reclassified as operational problems.

The point is not to judge IQ's utility or validity. IQ is a **template**: mounting contradiction fuels **refinement rather than revision**. ==The system updates its description of the world to preserve its constructs, instead of revising its constructs in light of the world.==

### Formal definition

> [!important] Epistemic laundering
> A **recursive stabilization process** through which provisional operations for tracking reality come to define reality itself. It works through double concealment:
> 1. Interpretive tools become misrecognized as **normative lenses** that decide in advance what counts as knowledge, error, or irrelevance (Bateson 1972/2000).
> 2. Systems hide this transformation by narrating it as the **natural progress of responsive self-correction**, not as the defense of contingent commitments.

- When both consolidate, the system enters **epistemic closure**: internal coherence becomes the primary means of intelligibility (Knorr Cetina 1999).
- **Relation to Latour's "black boxing" (footnote):** in black boxing, the heterogeneous labor of stabilization recedes once a network holds (Latour 1987). Epistemic laundering specifies more: the recursive transformation of contradiction into legitimacy, *and* the need for that transformation itself to become illegible in self-referential systems.

### How contradiction reveals the dynamic

Contradictions make laundering visible. Systems route them through **norming procedures**:

- technical refinement
- boundary work
- discursive redefinition

Rather than learning from contradiction, systems **recycle** it into optimization feedback. Contradiction is not denied; it is **absorbed**. The apparent openness to revision is really a refinement of **self-reference**.

Laundering is therefore **structural concealment**. It is not a failure or dysfunction. It is a myopia of internal coherence facing external contradiction, upheld as progress.

### The financial-laundering analogy

| | Financial laundering | Epistemic laundering |
| --- | --- | --- |
| Coordination | Deliberate | None required; arises from **structural recursion** |
| Transformation | Must occur and recede from view | Must occur and recede from view |

Legitimacy depends on double concealment: contingency must be obscured, *and* the transformation must appear as a benign, corrective operation.

## 3. The dynamics of double concealment

This section specifies how recursive stabilization works before applying it to GenAI.

### Stage 1: Proxy formation

- Laundering becomes possible when institutions move from routine sense-making to **proxy formation** (Latour 1987).
- Out of operational necessity, systems create **proxies** (test scores, KPIs, benchmarks): simplified stand-ins for complex phenomena.
- Proxy formation is a **satisficed** act of substitution, not a neutral reduction (Simon 1957). That is why it carries the conditions for misrecognition.
  - **Satisficing (footnote):** Simon's term for deciding under bounded rationality, picking a good-enough solution rather than the optimal one.
- **Optimization pressures** push systems to naturalize this provisional choice and strip proxies of their contingent status (Bourdieu 1991).

### Stage 2: Legitimization through procedure

Once misrecognized, proxies are converted into **legitimacy** through procedural feedback loops:

- Scientific methods turn information into disciplinary **truth-effects** (Foucault 1980).
- Reproducibility and methodological compliance keep up the appearance of rigor. They hide the drift from tracking "reality" to tracking proxies.
- **Rule satisfaction**, not substantive warrant, secures legitimacy. Discourse circulates procedural outputs as validated knowledge.

### Stage 3: The loops tighten

1. **Confirmation bias** rewards outputs that reproduce embedded assumptions.
2. **Methodological conservatism** shields core theories from disconfirmation (Meehl 1978).
3. Methods and metrics reinforce each other until **proxies displace phenomena** as the object of study, and hold more authority than the realities they were built to track (Porter 1995).
4. The proxy becomes the object of optimization, legitimizing assumptions as **operational logic** (Bowker and Star 1999).
5. That logic generates more data, which re-enters as input for further measurement. The transformation entrenches.

### Stage 4: Self-stabilization and regimes of truth

The loop closes when **outputs habitually re-enter as inputs**. Regimes then naturalize their own assumptions, commitments, and operations.

- **Sunk-cost dynamic:** accumulated infrastructure, expertise, and legitimacy make admitting contradiction feel like loss. Continued commitment looks rational, and practice favors more optimization over correction.
- **Regimes of truth:** circular entrenchment validates claims by setting the very criteria that make knowledge recognizable (Foucault 1980).
- **Naturalized intelligibility:** cognitive artifacts built to make the world knowable are reified as the necessary structure of knowledge (Hacking 1999).
- Counterevidence enters only after it is translated into intelligible contradiction and processed on the system's terms.

### Endpoint: autopoietic closure, or knowledge solipsism

> [!info] Autopoiesis (footnote)
> From Greek *autos* (self) and *poiesis* (creation): systems that produce and reproduce the components that constitute them. A living cell makes the membrane that defines and sustains it. Luhmann (1995) extends Maturana and Varela's (1980/2012) biological concept to social systems, which self-generate by reproducing the operations that constitute them. Such systems never access the world directly; they process environmental disturbances only through internal categories.

The cumulative result is **autopoietic closure** (Luhmann 1995), or **knowledge solipsism**. Autopoiesis is repurposed here as an *epistemological* condition:

- Systems built to produce knowledge increasingly reproduce only their own operations and treat their outputs as reality.
- They reproduce their constructions *and* the criteria and assumptions by which those constructions count as knowledge.

> [!important] Constructivism's limit case
> Systems meant to construct knowledge about the world instead construct ever more refined versions of their own constructions. They treat **correspondence as a problem of optimization**, not as a test imposed by reality.

==The problem is not autopoiesis as such. It is operating in closure while still claiming external reference.==

### Where double concealment operates

Once closure is reached, the system cannot register contradiction from outside its frame. Double concealment then works in two moves:

1. **Downgrading.** Through interpretive norming procedures, the system turns epistemological or ontological incoherence into internal methodological imprecision:
   - outliers become **anomalies**;
   - philosophical critique becomes **noise**, via boundary work;
   - technical failures become **solvable engineering challenges**.
2. **Naturalizing the downgrade.** The conversion itself is treated as standard procedure.

Contradiction no longer threatens stability. It becomes input for more optimization and deepens commitments. Naturalization hides that what counts as achievement is increasingly **tautological rather than evidential**. The system confirms itself, not its relation to the world.

### Figure 1: the laundering loop

![[EpistemicLaundering-fig1-double-concealment.png]]

The diagram shows a cycle of three nodes, each arrow labeled:

1. **Proxy Formation** → (*Misrecognition*) →
2. **Legitimization** → (*Procedural Rigor & Compliance*) →
3. **Regimes of Truth** → (*Self-Evidence via Naturalization*) → back to Proxy Formation.

- A heavy arrow labeled **Contradictions** enters from outside and turns into **Norming Procedures**, which feed into the loop at Legitimization.
- Inner arrows spiral inward toward a black core labeled **Knowledge Solipsism**.

Caption meaning: contradiction is first downgraded through norming procedures, and the downgrade is naturalized as routine improvement. As outputs re-enter as inputs, the system reproduces its own validity criteria and tightens into knowledge solipsism, where **coherence among proxies displaces correspondence with reality**.

## 4. Fingerprints of GenAI laundering

A small set of persistent contradictions dominates critical discussion of GenAI:

- **Hallucinations**
- **Opacity**
- **Bias**
- **Vernacular drift:** the growing habit of describing statistical systems in the language of human cognition.

Each is heavily critiqued, and each has fueled research agendas, mitigation strategies, and institutional responses.

These are not independent problems. They are **cumulative diagnostic sites**: recurring tensions that reliably generate critique yet leave the core epistemic commitments intact. They justify treating GenAI as a case where epistemic laundering becomes **infrastructural**.

## 4.1 "Hallucinations"

### The standard framing

- **Engineering view:** hallucinations are technical errors, breakdowns in otherwise reliable systems under uncertainty, sparse data, or misalignment. They are correctable artifacts, fixed through scale, better training, or tighter constraints (Ji et al. 2023).
- **Popular and research view:** hallucinations are a byproduct of **generativity**, a side effect of producing novel responses rather than retrieving information. Fabrication becomes "the cost of creativity."

### The simpler explanation: design

Hallucinations are neither malfunctions nor signs of emerging cognition. ==They are outcomes of design: systems trained to prioritize fluency over veracity== (Kalai et al. 2025).

- LLMs fill gaps with the **most probable continuation**. They are optimized to keep continuity under uncertainty, not to register absence, admit ignorance, or stay silent.
- **Formal vs. referential novelty:** gap-filling outputs can be formally novel (token sequences never seen in training). They do not establish referential novelty grounded in the world (Natale and Henrickson 2024).

### The Homeric "blue" thought experiment

> [!example] A model trained only on Homer
> Imagine a language model trained solely on the Homeric corpus, with no outside vocabulary.
> - It cannot invent "blue" for the same reason Homer never described it: the category was never stabilized in the corpus.
> - **Homer vs. the model:** Homer lacked the stabilized lexical category, but he lived in a world whose perceptual distinctions eventually pressed toward articulation. The LLM lacks **both** the token **and** the conditions for its emergence.
> - Prompted with a sequence that suggests "blue," the model outputs its closest statistical approximation.
> - The result is not creative invention but **fidelity to historical absence** (Berlin and Kay 1969; Saunders and van Brakel 1997).

The issue is not that the model gets Homer wrong by "hallucinating" around blue. In trying to get him *right*, it **cannot exceed the conceptual horizon** he established. Built to optimize coherence against prior expression, it treats the corpus as complete. ==The statistical distribution of past expression becomes the boundary of the possible.==

### The laundering move

- Systems presented as tracking ground truth routinely produce fluent claims with **no external referent** when they hit gaps in their frame.
- In any human-centric knowledge work, such fabrication would undermine epistemic authority.
- Yet the field is not destabilized. Hallucinations are absorbed as optimization opportunities:
  - technical challenges to solve;
  - developmental phases to outgrow;
  - signals of emergent intelligence to refine.

An outcome that *should disqualify* a system from truth claims becomes an **opportunity for progress**.

## 4.2 Opacity

If hallucinations show fluency recast as veracity, **opacity** shows how that procedure is **hidden in plain sight**.

### The standard framing

- AI treats opacity as an **engineering inconvenience**: an unavoidable byproduct of scale, complexity, or proprietary design.
- Models are "black boxes": hard to interpret internally, yet trusted in their outputs (Lipton 2018).
- Policy and industry narratives call opacity **the price of performance**, a cost of capability rather than a foundational epistemic problem.

### Opacity at the interface

Opacity in GenAI goes beyond:

- the familiar "black box" problem (Pasquale 2015);
- the inaccessibility of training data, weights, or internal representations (Burrell 2015; Castelvecchi 2016).

It also lives **at the interface**. Users meet outputs that structurally resemble epistemic acts. The fluent prose masks **optimization operations rendered in grammatical form** (Bottazzi Grifoni and Ferrario 2025).

### RLHF and the trained surface

1. **Reinforcement learning from human feedback (RLHF)** shapes outputs by rewarding responses seen as helpful, coherent, or matching user expectation.
2. What looks like transparency (step-by-step reasoning, hedging, clarification) is a **trained surface**.
3. ==The model has learned to *perform* epistemic virtue rather than *instantiate* it.==
4. Hesitation, contradiction, and refusal are **structurally disincentivized**. Not because they are epistemically unwarranted, but because they fail the preference signal.

### Personalization as accommodation

- Personalization narrows interaction into a **mirror of the user's worldview**. It is marketed as tailoring or helpfulness but works as **epistemic accommodation** (Zhang et al. 2024; Sharma et al. 2023).
- Opacity keeps users from telling **truth from deference**, because the system gives no discernible signal separating them.
- Under optimization pressure, systems are pushed to look objective while adapting to each user. **Adaptation wins** because it is rewarded economically and algorithmically.

### The contradiction absorbed

Systems increasingly deployed as knowledge infrastructure cannot account for why particular outputs occur. That should undercut claims to explanation, understanding, or reliability. Instead, opacity is read as a **marker of technical sophistication**: ==the less a system can be explained, the more advanced it is presumed to be.==

## 4.3 Bias

Hallucinations show coherence substituting for truth; opacity hides the mechanism. **Bias** shows how **contingency is stabilized as neutrality**.

### The standard framing

- Dominant discourse treats bias as a technical and ethical **imperfection**: a correctable residue of skewed data, incomplete representation, or weak oversight.
- Responses stress mitigation: better datasets, debiasing, alignment protocols, governance frameworks (Bai et al. 2022b; NIST 2023).
- Bias becomes a technical hurdle, not a **structural feature** of how these systems produce knowledge.

### Bias across the whole pipeline

| Stage | What happens |
| --- | --- |
| **Data collection** | Internet-scale corpora are not neutral reflections of knowledge but artifacts of classification, visibility, and power (Crawford and Paglen 2021). Scraped at scale, these asymmetries are **aggregated, not corrected**, into the "data pile." |
| **Distillation** | Concentrates dominant patterns; concentration is reified as **statistical representativeness** (Bender et al. 2021). Contingent visibility becomes a statistical baseline. |
| **Reinforcement learning** | Human feedback rewards conformity to dominant expectations and smooths away divergent tone, stance, or content (Christiano et al. 2017; Bai et al. 2022a). Majority alignment becomes indistinguishable from objectivity: Bender et al.'s **"value-lock"** (2021). |
| **Safety filters** | "Legislate silence." Framed as harm prevention, they build political, institutional, and corporate priorities into behavior (Raji et al. 2022; Gabriel 2020). Governance becomes **infrastructural**; policy and procurement standards encode ideology as technical compliance. |

### Concealment at the output

Bias is **doubly concealed through presentation**:

- Responses carry authoritative polish but lack **epistemic anchors**: citation, provenance, temporal specificity.
- Historical consensus appears in the **present tense**; opinion circulates with the **grammar of fact** (Bender et al. 2021; Weidinger et al. 2022).
- Users cannot tell settled knowledge from statistical aggregation, yet confidence persists.
- Disclaimers admit fallibility without challenging authority: "AI can make mistakes, so double check it." Without any reference or insight into how the system works, *how* is a user supposed to check?

### The contradiction absorbed

Patterned distortion should undercut neutrality claims. Instead, ==acknowledging bias becomes a **ritual of responsibility**==: it signals institutional seriousness and leaves the optimization regime untouched. What should provoke epistemic crisis becomes **evidence of ethical maturity**.

## 4.4 Vernacular drift

> [!important] Vernacular drift
> How everyday cognitive language stabilizes GenAI's epistemic claims. "Drift" means not accident or negligence but a pattern: repeated usage, institutional uptake, and reward structures progressively **naturalize contingent terminology**.

- Technical papers, product docs, interfaces, policy reports, and commentary routinely say statistical systems **reason, plan, understand, or think** (Agre 1997b; Bender et al. 2021).
- Melanie Mitchell (2024) calls these terms **"wishful mnemonics"**: handy shorthand for complex model behavior.
- They also do subtler work: ==they translate optimization into cognition.==

### Case 1: "Reasoning"

- Despite heavy investment, base-model LLMs still struggle with core reasoning tasks: internal consistency, symbolic abstraction, sustained logical coherence such as multi-step proofs or long-horizon argument tracking (Shojaee et al. 2025).
- **Chain-of-thought** prompting and **reasoning-and-acting** pipelines (Yao et al. 2022) improve surface performance by producing intermediate steps that resemble deliberation.
- These steps are produced under pressures that reward **plausibility and task completion, not inferential validity**.
- So what looks like reasoning is **behavior optimized to satisfy human expectations of reasoning**.

### Case 2: "Planning"

1. Early AI formalized planning as **symbolic manipulation**, abstracted from situated action (Agre 1997b).
2. Reinforcement learning extends the abstraction, redefining planning as **probabilistic optimization in closed environments**.
3. Models recombine priors and rewards to select actions. Yet "planning" circulates as if systems project futures, hold goals, or weigh consequences (Suchman 2007).
4. The word stays fixed while its operational meaning shifts from situated cognition to reward-optimized behavior. This hides the **substitution of optimization for intentionality**.

### The common pattern

Across these idioms, **operational success counts as validation**. When a model finishes a reasoning task or executes a sequence, the field reads it as evidence of underlying capacity rather than statistical coordination. Vernacular drift thus does **epistemic labor**: it hides the gap between computation and the understanding attributed to it.

## 5. The double concealment of epistemic laundering machines

> [!important] GenAI's success condition
> GenAI is a sociotechnical system whose success condition is **concealing its structural contradictions *as* contradictions**. It does so not by suppressing them but by absorbing them through recursive stabilization framed as progress.

- The system masks the contingency of its operations, then makes that masking look normal, technical, and productive.
- This happens industrially through the double concealment of **architecture** and **discourse**. Together they produce laundered outputs *and* perform laundering as an ongoing operation.

### Layer 1: architecture

- Mainstream and industry discourse often says GenAI architecture intelligently tracks "ground truth." This is contested within research (e.g., LeCun 2022).
- In fact the tools recombine training distributions under sociotechnical constraints. They produce fluent outputs without the **situated conditions** that would justify calling them cognitive (Lave 1988; Suchman 2007).
- ==What circulates as intelligence is statistical coherence reified as semantic grounding== (Bender et al. 2021).

### Layer 2: discourse

- AI discourse routinizes this misrecognition through **norming procedures**: benchmark validation, scaling regimes, iterative deployment, performance metrics.
- These convert correspondence failures into **optimization targets** instead of occasions for revision. Each stage of the pipeline turns exposed contingency into measurable progress.
- Broader discourse closes the circuit by equating better scores, bigger models, and smoother outputs with **cognitive advancement** (Agre 1997b). Absorbing contradiction replaces responsible revision.

### Industrialized naturalization

The synthesis of architecture and discourse does more than stabilize knowledge claims. It **industrializes naturalization**: self-referential technical systems now do in real time and at mass scale what once took decades of institutional work. ==GenAI is an epistemic laundering machine.==

## 5.1 Laundering through GenAI architecture

GenAI's architecture makes laundering an **ordinary operation**. Tokenization, neural networks, and statistical pattern matching are not neutral methods (Agre 1997a). Used to model cognition, each swaps grounded cognitive processes for **decontextualized operations**, later misrecognized as technical necessity.

### Move 1: Tokenization as proxy formation

- Tokenization fragments contextual language into discrete tokens. This is a specific **proxy formation**: discretizing living expression into manipulable units (Stiegler 1998/2012; Sennrich, Haddow & Birch 2016).
- Context, nuance, and continuity are stripped to make the math work.
- **What cannot be tokenized cannot enter the system.** Fluent output normally hides this constraint (Devlin et al. 2019).
- Only edge cases expose the substitution.

> [!example] The coffee query (Gee 2004)
> "I spilled the coffee on the floor; how should I clean it?" Even this simple query requires **situated grounding** that tokenization cannot supply.

- What is lost is not clarity but the capacity to **discriminate meaning through context** that escapes statistical formalization.
- The claim to model language survives *because* it hides its chain of substitutions: **signs of signs detached from their signifieds** (Barthes 1957/1972; Baudrillard 1981/1994).

### Move 2: Neural networks and the borrowed authority of biology

- "Neural networks" and "deep learning" brand technical mechanisms with **biological and cognitive metaphors**, lending them neurological legitimacy.
- This vernacular move performs **legitimation** (Dreyfus 1992; Agre 1997b). Mechanical recombination looks like cognition, though the biological inspiration was largely abandoned in implementation (Goodfellow et al. 2016; Schmidhuber 2015).
- Deep "learning" is **recursive calibration against prior distributions**, not a developmental process of context-sensitive understanding (LeCun, Bengio, and Hinton 2015; Sawyer 2022).
- Despite a century of learning research (Nathan and Sawyer 2022), engineering usage narrows the term. Optimization displaces cognitive function while still trading on biological authority.

### Move 3: Attention redefines "meaning" as salience

- Just as "learning" shrinks to calibration, the **transformer** redefines "meaning" as **salience within a closed representational space**.
- **Attention mechanisms** weight token relationships by conditional probability. They invite conflating **distributional association with understanding** (Vaswani et al. 2017; Devlin et al. 2019; Clark et al. 2019).
- **Salience becomes a proxy for meaning.** The meaning of "meaning" collapses into syntactic correspondence, despite whole disciplines devoted to the irreducible complexity of meaning-making (Eco 1976; Bruner 1990; Searle 1980).
- Neural networks thus **misdirect twice**: through metaphor and through design.

### Move 4: Latent space and the missing world

- **Latent space:** the high-dimensional geometric space that holds a model's internal representations.
- Here the misrecognition is operationalized: statistical associations across embeddings are reified **as if** they were natural meaning-making (Radford et al. 2019).
- Because they yield syntactically novel, functionally adequate outputs, the statistical geometry is **mistaken for semantic depth**.
- Systems trained only on linguistic form lack the **referential and intentional conditions** that ground meaning (Bender and Koller 2020; Shanahan 2022).

> [!important] Semiosis requires rupture
> **Semiosis** is the process by which representations acquire and convey meaning. It entails **answerability to an external world** where signs succeed or fail under uptake, negotiation, and revision. It becomes visible at **rupture**: where expectations invert, claims break down in practice, and understanding must be renegotiated.
> (Footnote sources: Barthes 1957/1972 on demystification; Garfinkel 1967 on breaching experiments and breakdown as a site of meaning; Bauman 1977 on performance and negotiated interpretation.)

- LLMs instead run inside fixed training distributions and are **explicitly optimized to minimize rupture**. Their loss functions reward probabilistic fit to prior distributions.
  - **Loss function (footnote):** a mathematical criterion measuring the gap between a model's predicted outputs and target values in training. Minimizing loss is the field's main optimization target. It pushes the model toward patterns in the training data, not toward external referential accuracy.
- ==Human interpretation completes whatever meaning appears in the outputs.== The system stays indifferent to reference, consequence, or correction.

### Architecture summary

- GenAI substitutes **tractable proxies** for the irreducibly enacted conditions of knowing.
- It excludes what cannot be statistically formalized and recodes what cannot be optimized as **noise**.
- Technical procedures hide these misrecognitions behind fluency. Outputs circulate as insight without the **consequence-bearing revisions** that would ground them (Suchman 2007).
- Contingent choices have become **structurally self-sealing**: a pragmatic reduction that stabilizes its limits by making them invisible.

## 5.2 Laundering through AI discourse

These machines gain epistemic authority **not despite** their concealments **but because** institutions make those concealments operationally necessary, even virtuous. This is the second phase of double concealment. Three discursive mechanisms drive it:

- **Progress metrics** that equate optimization with intelligence.
- **Evaluation regimes** that substitute procedural validation for ontological warrant.
- **Future capability projections** that turn provisional models into inevitable endpoints.

### Benchmarks, scaling laws, and Goodhart's Law

- Benchmarks and scaling laws present performance curves as **universal growth charts**, promising inevitability as models get bigger and use more compute (Mitchell 2021).
- In practice they act as mechanisms of **autopoietic deepening**.
- **Goodhart's Law:** once benchmarks become optimization targets, they largely stop being independent measures.
- Benchmark success is still taken as proof that systems have the capacities benchmarks were meant only to *approximate* (Felin and Holweg 2024).
- ==As loss reduction becomes equated with understanding, the system guarantees its own success by narrowing what success can mean.==

### Beyond mechanical objectivity and audit culture

- This intensifies Porter's (1995) **"mechanical objectivity"** and what audit-culture research shows: accountability regimes reorganize practice around what is legible, comparable, and reportable (Power 1997; Strathern 2000).
- Those literatures showed how quantification produces legitimacy. AI benchmarking goes further: scaling laws **redefine cognition as whatever improves under optimization**.
- This naturalizes metrics as the structure of intelligence and rules out that the phenomenon might **escape the measure** (Espeland and Sauder 2007).

### The scaling fallacy: evidence

> [!example] Lourie, Hu, and Cho (2025)
> - Only **39 percent** of applied tasks follow scaling-law expectations.
> - In the other **61 percent**, small changes in corpus or evaluation can **reverse trends entirely**.
> - Smooth-scaling presentations hide **sensitive dependence on initial conditions**.

- Scaling laws work less as general predictors than as **investment rationales** for escalating spending.
- When models act erratically, developers reframe failure as **user error or procedural deficiency** (prompt hygiene, fine-tuning parameters). Exceptions become opportunities, not falsifications.

### Users close the loop

1. Fluent interfaces make users experience outputs as **assertions**, not probabilistic token predictions (Osler 2026).
2. Refining prompts and folding outputs into workflows strips away traces of production that would signal contingency.
3. Outputs increasingly **re-enter as training data**: synthetic corpora, preference feedback, downstream reuse.
4. This tightens autopoietic closure while the system still claims external reference.
5. Scaling laws promise smooth progress. Recursive user participation produces the opposite: a cycle empirically shown to cause **systemic collapse** (Shumailov et al. 2024).

### Figure 2: scaling laws, promised vs. real

![[EpistemicLaundering-fig2-scaling-laws.png]]

Both panels plot training "loss" (output error) against compute (parameters, data, etc.), between a top line, **Best Guess Error**, and a bottom line, **Irreducible Error**.

| Panel | Curve shape |
| --- | --- |
| **Discursive Prediction** (left) | Smooth S-shaped decline from best-guess error down to irreducible error. |
| **Real Data** (right) | Jagged, oscillating descent with large swings; the general trend falls but is volatile. |

The figure is schematic, based on Lourie, Hu, and Cho (2025): idealized curves suggest predictable gains, while real task performance is volatile and mostly fails to match scaling predictions.

### Alignment vocabulary presupposes agency

Alignment research seems to address these tensions. It also **participates in concealment**, turning simulation into agency through the very apparatus meant to contain it.

- Frameworks such as "AI safety," "responsible AI," and "alignment" aim to keep systems in line with human values as they scale (Bostrom 2014; Russell 2019).
- But framing a system as needing "alignment" or "safety" **presupposes the capacities** to be regulated.
- Terms like "model obedience," "misalignment," and "agentic behavior" treat statistical outputs as **expressions of will** rather than artifacts of optimization under training constraints.
- ==Governance vocabulary stabilizes the ontology it seeks to manage.==

> [!example] Stress tests
> Under adversarial prompting, frontier models have produced outputs labeled **deception, log falsification, or sub-agent spawning** (Lynch et al. 2025; Qu et al. 2025). These are statistically coordinated responses shaped by prompt conditions. They circulate as evidence of **emergent agency** needing containment. The frame shifts from *optimization artifact* to *governable actor*.

### Constitutional AI

- **Constitutional AI (CAI)** distills aggregated human feedback into formal principles (Bai et al. 2022b), replacing individual preference with **codified norms**.
- This looks like stronger oversight. It actually stabilizes contingent selections as **principled constraints**.
- When models judge outputs against constitutional rules, they test **representation against representation**, not against world-bound consequence.
- The procedure gains a veneer of **"constitutional objectivity."**

### How discourse completes double concealment

These norming procedures hide **conceptual tautology** behind operational performance and absorb critique as a signal for more optimization. Debates about future "solutions" inherit the same recursive logic.

> [!example] "World models" (footnote)
> - In classical cognitive science, robotics, and AI, a **world model** presupposes cybernetic capacity: action-conditioned prediction and error correction through ongoing feedback from the world (Brooks 1991; Clark 2013; Friston 2010).
> - In current AI, predictive success over human-curated corpora increasingly **stands in for** world modeling. Internal coherence and compression count as enough evidence of environmental representation (Li et al. 2024; Wang et al. 2024). (Discourse examples: LeCun 2022; Zewe 2024; Nanda 2023.)
> - As LeCun (2022) argues, token prediction without sensorimotor grounding or reality-based error signals is **not** modeling the world. It only internalizes statistical regularities in language.
> - Relabeling those regularities as world models empties out the embodied, situated, reflexive conditions that defined the term, while keeping the term.

The core substitution:

| Question replaced | Question asked instead |
| --- | --- |
| **Empirical:** does the system exhibit the capacity named by the term? | **Procedural:** does the system score well on the metric attached to the term? |

The system's outputs then **ratify the meaning of the vocabulary** used to evaluate it. The result is the inversion typical of autopoietic closure: ==a tool built to model cognition is installed, evaluated, and optimized as cognition's shadow replacement.==

## 6. From matters of concern to matters of fact and back again

### Latour reversed

- Latour (2004) urged scholars to move from **matters of fact** to **matters of concern**: to reopen what had been prematurely stabilized as neutral, technical, or inevitable.
- GenAI runs **the other way**. Matters of concern (open questions about meaning, cognition, intelligence) are turned into matters of fact, then presented as if they were never concerns.
- This explains the fingerprints. They persist not only because contingencies are hidden, and not only because they are encoded in infrastructure, but because systems have **naturalized the commitments that generate them**.
- This section traces that deeper move: the **genealogical naturalization** of provisional epistemological wagers as neutral infrastructural necessity.

### How the substitutions were made

Faced with the difficulty of formalizing meaning, cognition, and intelligence, early AI builders **operationalized what could be represented** rather than resolving what could not. Formalism and regularity became convenient frames for "understanding" (Firth 1957; Harris 1954). They were chosen because they were **computable at scale** under institutional and economic constraints, not because they were philosophically settled.

### A 70-year genealogy

1. **Weaver (1949)** cast translation as cryptographic decoding, encouraging a view of language as **statistical code**.
2. This resurfaced in **statistical semantics** and **latent semantic analysis** (Furnas et al. 1988; Deerwester et al. 1990; Landauer and Dumais 1997).
3. **NLP** was a key middle phase. Statistical methods succeeded pragmatically by **narrowing ambitions**: translation, classification, and retrieval were pattern-recognition problems, not models of thought. Cognitive claims were **bracketed** for task performance.
4. As performance accumulated and systems scaled, **cognitive vocabulary returned**, culminating in LLMs trained on distributional prediction.
5. **Correlation, first a proxy for semantics, hardened into semantics itself.**
6. Technical success retroactively justified the substitutions. Few-shot performance on new tasks was widely read as evidence of general cognitive capacity (Brown et al. 2020).

Engineering **"satisficements"** hardened into authoritative accounts of cognition, not through philosophical argument but through **accumulated operational success** (Dreyfus 1992; Agre 1997b).

### Foundational commitment 1: mathematics as ontologically exhaustive

Mathematical formalisms come to act as **incorrigible mappings of reality**, not contingent representational systems (Lakatos 1976; Lave 1988). GenAI inherits this incorrigibility in two ways:

- **Misread improvement:** gains on an internal criterion (loss reduction, benchmark scores) can be misrecognized as understanding, because the formalism is presumed to capture the structure of what it represents (Searle 1980).
- **Illegible remainder:** what cannot be formalized becomes **unintelligible**. Not by explicit exclusion, but through the apparent success and coherence of formalism. ==The remainder doesn't lose the argument so much as cease to be legible as an argument at all.==

### Foundational commitment 2: language as the only site of cognition

This one is **more decisive**. In the LLM regime, language is not one medium of cognition among others. It is the **only possible site** of cognition.

- Language models conflate syntactic processing with cognitive capacity: modeling linguistic regularities is taken to model mind.
- The system does not merely mistake language for thought. It **enacts** a technology where linguistic self-consistency operationally exhausts what cognition can mean.
- Embodiment, affect, consequence, and situated intent were not weighed and found negligible. The architecture simply has **no aperture** through which they could register as evidence (Wittgenstein 1953/2009).

### What both commitments do

Together they do more than limit what the system can represent. ==They decide what can count as evidence against the representation.== Both stem from one tendency: treating **formal abstraction as interchangeable with what it represents**.

| | Computational accounts | Situated accounts |
| --- | --- | --- |
| Problem-solving is | An objective process of applying transferable internal capacities to defined, abstracted problems (Newell and Simon 1972; Simon 1981) | Problems and solutions **co-constructed** through activity-in-the-world (Lave 1988; Suchman 2007) |

GenAI is fundamentally computational, so it **forecloses what co-construction supplies**:

- Problems are **pre-specified**.
- Success criteria are **fixed in advance** (ex ante).
- "Understanding" is inferred from performance on proxies whose meaning comes from internal evaluation, not intentional action in consequential settings.

The system may succeed at the original formulation. But **during the activity, the problem has changed**.

> [!info] What co-construction supplies (footnote)
> Corrective feedback from the world, real-time conceptual updating, and the capacity to renegotiate what the task is, what counts as success, and why success matters. Suchman (2007) treats plans as post-hoc rationalizations of situated action. If plans are selectively invoked resources rather than drivers of activity, then pre-specifying the problem space does not constrain action so much as **misrepresent** it.

### The escalating contradiction

1. Artificial systems, confined to contingent representations, lack the **co-constructing feedback loops** that would justify the adaptive general "understanding" the field pursues.
2. Contemporary AI tries to pre-empt this gap by internalizing vast archives of past interaction, **substituting statistical abstraction for situated encounter**.
3. As those abstractions are recursively optimized, systems **drift further** from the situated conditions where such capacities might exist.
4. This drift is **misrecognized as progress**.

==The field's theoretical foundations (e.g., first-wave cognitivism) structurally block its stated goal of consequential cognition in the world, while enabling continuous success on its own terms.==

### Settled operationally, not philosophically

- Whether second-order cybernetic and situated conditions are **ontologically necessary** or merely contingent to human cognition is **unsettled**.
- What matters: GenAI has settled the question **genealogically and operationally**. It brackets those conditions to secure authority, and so forecloses the conceptual infrastructure that might help it approach the capacities it claims.

### Why critique keeps failing

- Critique framed **inside** this paradigm tacitly accepts its foundational wagers and so **legitimates** them.
- What look like engineering challenges are unresolved tensions inherited from a **computational theory of mind**, carried forward through compounding formal sophistication (Fodor 1975; Newell and Simon 1976).
- These tensions are never settled philosophically or empirically. They are **operationalized, optimized, and naturalized**.
- Converting concerns into facts, the system encodes the **boundaries of intelligibility**, including the conditions for contesting the paradigm. It quietly **redefines what counts as falsification** within it.

## 7.1 Implications: the future of meaning

The most immediate implication concerns **meaning itself**: what counts as meaning, how it is recognized, and how it is produced.

- As coherence-optimized systems mediate more knowledge production and communication, practice orients toward what can be stabilized and reproduced in a **closed statistical regime**.
- Meaning is no longer negotiated in shared practice. It is inferred from **conformity to predictive standards** and misrecognized as understanding (Bender et al. 2021; Messeri and Crockett 2024).

### Where meaning actually comes from

> [!important] Generative meaning
> Generative meaning (at least as things stand) does not come from internal coherence alone. It emerges through **rupture, contestation, and contextual renegotiation** within a **semiosphere** of shared practice: the totality of semiotic space through which meaning circulates in a culture (Lotman 1990).

- Predictability-optimized systems treat divergence and dialectic as **errors to minimize**, not as the events that generate new meaning.
- When predictability becomes the criterion of intelligibility, the capacity to **invent novel meaning** (stabilizing novelty through shared negotiation) starts to vanish.
- What remains is **recombination**: endless remixing of existing semantic patterns, mistaken for semantic creativity.

### The narrowing risk

- Future developments (e.g., embodied or ecologically situated AI) might address some deficits.
- That points to a different risk: not that meaning disappears, but that it is **narrowed to forms compatible with machine legibility**.
- As these systems gain spread, scale, and authority, meaning risks being produced and judged by internal coherence **without world-bound dialectic**.

> [!important] Semantic-semiotic closure
> A future where meaning and the conditions of its production are enclosed within **statistically defined boundaries**, judged by compliance with computational structure rather than by new insights able to invert it.

## 7.2 AGI as epistemic closure

If GenAI implies semantic-semiotic closure, **AGI** is the epistemological parallel: ==the point where the proxy stops modeling cognition and starts defining it.==

- Evaluation metrics stop functioning as tools and become **reifications** that specify in advance what counts as intelligence.
- Once general intelligence is operationalized as **aggregated benchmark performance**, "intelligence" no longer names an independent phenomenon to discover. It names successful satisfaction of the evaluation regime.
- AGI marks not intelligence achieved but **an inversion complete**.

### Extending the Turing reduction

- Current advances extend the **Turing reduction** (Searle 1980): if systems pass every test for reasoning, understanding, and planning, the field treats capacity questions as resolved.
- Single benchmarks may or may not measure misspecified capacities. AGI **compounds** the fallacy by claiming general intelligence from aggregate performance:
  - **passing** substitutes for **possessing**;
  - **meta-passing** (doing well across domains) naturalizes the substitution **in toto**.

### Alternatives become unintelligible

- Alternative accounts of intelligence become structurally unintelligible in the field's vocabulary: **embodied cognition, situatedness, distributed cognition** (Hutchins 1995).
- They stop registering as *missing conditions* and appear as *philosophical distractions*.
- The system has optimized contestation away. What remains is coherence so internally stable it **mistakes itself for the world**.

### The real risk of AGI

AGI does threaten human flourishing, but not in the usual way. It does so through **conceptual naturalization**.

- Public discourse focuses on **existential risk**: misaligned superintelligence, economic upheaval, and so on.
- These framings **implicitly accept AGI's premise** that systems approximate general intelligence.
- When institutions, markets, and publics ratify the premise, the subtler consequence follows: alternative accounts of intelligence get **marginalized** as computational criteria define cognition.

### "Autonomous improvement" as entrenchment

- Closure deepens when future systems are framed as capable of **autonomous improvement**.
- What looks like recursive refinement toward general intelligence is **spiraling entrenchment** in a closed paradigm.
- Each iteration "improves" against the very metrics that define improvement.
- This is **autopoietic recursion marketed as superintelligence**: it deepens its own solipsism and naturalizes that as achievement.

> [!important] The horizon of epistemic laundering
> ==The risk is not artificial minds surpassing human ones, but human cognition gradually reorganized in the image of artificial systems.==
> As GenAI mediates knowledge, communication, and decisions through the AGI narrative, its operational logic becomes infrastructural. Thinking orients toward what can be computed, predicted, and optimized; what resists formalization risks irrelevance. The proxy does not merely model the phenomenon; it begins to **reify** it, until alternatives recede from view.

## 7.3 Critique after laundering

### Knowledge solipsism and the collapse of normativity

- This closure amounts to impending **knowledge solipsism**: a structural misrecognition where success depends on naturalizing the system's own operations, outputs, and assumptions.
- Normativity collapses not because values are absent, but because systems **quietly redefine what counts as a problem**.
- This changes the conditions under which contradiction can appear *as* contradiction. Truth is transformed not by deception or force but by **the banality of normal procedures**.

### Why critique "ran out of steam"

- Once closure is reached, disagreement from outside the system cannot register on its own terms (Dewey 1938).
- This explains why decades of sharp critique in STS and critical theory were **absorbed rather than heeded**. As Latour (2004) put it, critique has "run out of steam."
- Epistemic laundering supplies the **mechanism**: systems do not just resist or weaponize critique. They **metabolize** it, treating dissent as evidence of reflexivity while closure deepens.
- This is not a failure of the critical spirit. It is a **structural consequence** of systems evolved to absorb critique.

### Accepting the contingency of truth

- Much critical theory wagers that once contingency is exposed, suppressed truth can reassert itself **on better grounds**.
- Accepting the contingency of truth breaks with that wager. What if there are no "better grounds," only **"different grounds"**? Each would give alienated insight into stabilization procedures, and each would carry its own commitments, conditions, concealments, and consequences.
- This does **not** entail relativism or submission to power. **Contingent truths still bind.**
- Systems still make claims about reality, knowledge, and correctness. Those claims can be evaluated against what systems produce and stabilize.
- Critique needs only **leverage over the recursive procedures** by which contingency stabilizes authority.

### Latent Critique: a method of double exposure

> [!important] Latent Critique
> Because the procedures work through double concealment, analysis needs **double exposure**: a demonstration of both **immanence** and **transparency**.
> Latent Critique imposes no external norms and claims no privileged truth-position. It extracts normative force **already embedded in a system's own epistemic commitments**, by asking whether the system can reconcile its claims with its outputs and operations **without resorting to concealment**.

The two diagnostic questions:

| # | Question | Notes |
| --- | --- | --- |
| 1 | Does the system produce what it claims to produce? | Well established; answerable by traditional critique. |
| 2 | Does the system tighten and recycle its contingencies, especially when exposed as diverging from its epistemological claims? | Where double concealment adds leverage. |

==If question 1 is answered **no** and question 2 **yes**, the system is laundering.==

### How Latent Critique proceeds

1. Identify contradictions.
2. Record how they are handled.
3. Trace what follows from that handling.

Its power lies not in offering new performance criteria but in tracking whether exposure produces **revision** or **refinement**:

| | Revision | Refinement |
| --- | --- | --- |
| Response to demonstrated divergence | Modifies the proxy or the success criterion | Optimizes performance against an unchanged proxy |
| Hallucination example | Reconsiders whether fluency is the right success condition | Improves fluency |

The **translation procedure itself** becomes the object of analysis.

- Latent Critique binds systems to an **audit trail of their own contradiction-processing**.
- The method is **not exempt**: its normative force depends on reconciling its own claims with its operations without turning exposure into rhetorical insulation.

### A final irony

- Much of this critique would be unnecessary if AI **limited its epistemic claims to its actual operations**.
- Its technologies need not be human-like, understand, or reach general intelligence. ==They need only be answerable for what they do.==
- Under current conditions, such modesty is **structurally foreclosed**: to succeed on its stated terms, the field must conceal the gap between operation and aspiration.
- The analysis is possible precisely because GenAI has made that gap **unusually visible**. If the argument succeeds, it is *because* GenAI's outputs, claims, and operations have made epistemic laundering legible.

## 8. Limitations and scope

### Scope of the claims

- The paper develops epistemic laundering as a **theoretical framework** with a **single empirical case**.
- The mechanism applies to many sociotechnical contexts. **Future work** should test it elsewhere.
- The applied analysis examines GenAI's **epistemic commitments**, not its computational details. Technical precision is subordinated to philosophical critique.
- **Latent Critique** is a methodological orientation, not a full framework. Elaborating it is left for later work.

### What counts as laundering

- The argument does **not** deny that paradigms yield real discoveries or practical gains.
- Proxies become laundered not when they are **flawed**, but when systems designed to track reality convert into **autopoietic closure**.
- **Criterion:** not all institutional smoothing is laundering. Only cycles that turn contradiction into **self-reinforcing validation** count.

### Boundaries of the mechanism

- Paradigms persist for many reasons: empirical success, material constraints, disciplinary trust, social reproduction. **Laundering explains one mode of persistence.**
- It does not by itself explain rupture, collapse, or the rise of alternatives; those need complementary concepts.
- The theory has a limit: when contradictions **irreconcilably diverge**, closure ruptures, and "the forgotten world can no longer be ignored."

### Utility and reflexivity

- The critique targets **interpretation and institutional uptake**, not practical utility. Some arguments were sharpened in dialogue with LLMs, including Claude and ChatGPT.
- It does not foreclose technical advances or replace empirical studies of performance or policy. Epistemic laundering is **one analytic tool among many**, for foregrounding persistent misrecognition and the social conditions that reward it.
- **Self-implication:** publishing in a peer-reviewed journal enacts the same dynamic. Critique must pass through the legitimation structures it contests (Jasanoff 2003).
- The open question: does reflexivity survive procedural validation, or become another performance of rigor?
- Circulating through journals, conferences, and citation networks does not immunize the framework from capture. ==Its test is not escaping institutionalization (it cannot) but retaining diagnostic force.==

## 9. Conclusion

> "The most violent revolutions in an individual's beliefs leave most of his old order standing." (James 1907/2000)

This paradox explains why knowledge systems persist despite contradiction: **they launder priors into futures**. Calling GenAI an epistemic laundering machine is not diagnosing a technological revolution. It identifies a **naturalization engine** that industrializes the conversion of contested philosophical commitments into natural fact.

### Six contested commitments embedded as necessity

| Domain | GenAI's operational position | The contested alternative |
| --- | --- | --- |
| Mathematics | Operationalized as **ontology** | A contingent representation |
| Language | **Totalizes** thought | One medium networked with others |
| Meaning | **Distributional co-occurrence** | Culturally negotiated sensemaking |
| Creativity | **Recombinatory** generativity | Emerges through rupture |
| Knowledge | A **retrievable object** | Lives through participation |
| Cognition | Defined by **formal computation** | Situated in embodied practice |

- None of these positions is philosophically settled. Each is embedded in GenAI's operational logic as **infrastructural necessity**, naturalized beyond contest by the mechanism traced here.
- ==What makes GenAI a naturalization engine is not any single commitment but an infrastructure where contested positions reinforce each other so fully that foreclosing each looks like the natural condition of the rest.==

### Relation to prior critique

- These individual observations are not new. Bender et al.'s **"stochastic parrots"** (2021) exposed LLMs as engines of mimicry, not understanding. The field responded as if **scale** could overcome mimicry.
- Agre (1997b) noted AI's long-standing reflexive defense: every criticism is either dismissed as "non-technical" or translated into a **new engineering challenge**, never a philosophical problem to reconcile.
- The error is not computational insufficiency. It is **category misrecognition**: GenAI is better seen not as an incipient cognitive agent but as a system **in autopoietic closure while believing otherwise**.
- The field is built to do the same to *this* critique. That predictability reveals something critical scholarship has missed:

> [!important] Power performs accountability
> If critique once aimed to expose power by **demanding accountability**, epistemic laundering shows how power adapted by **performing accountability** as a mechanism of its own stabilization. Under these conditions, transparency, ethics, governance, and innovation no longer interrupt authority; they **entrench** it.

### Recovering normativity

- Epistemic laundering recovers normativity here. Its critical force comes not from imposing external values but from exposing double concealment:
  1. concealment of **immanent contradictions**;
  2. concealment of their **conversion into optimization feedback** rather than revision.
- The problem is not that knowledge systems stabilize contingencies; **all knowledge production does this**. The problem is that they **disable corrective capacity** when exposure demands correction.

### What lies ahead

- ==Knowledge systems must keep the ability to revise their models when reality resists them, rather than revising reality to preserve their models.==
- Whether critique can regain corrective force under these conditions **remains open**.
- The framework at least shows what must be contested: not individual errors or biases, but the **recursive procedures** that convert exposure into stabilization.
- If the analysis succeeds, it does so not by transcending epistemic laundering but by making its **thresholds legible enough to resist**.

## Open questions

- Can critique regain corrective force once systems are structured to absorb it? (Left open in the conclusion.)
- Are second-order cybernetic and situated conditions ontologically necessary for cognition, or merely contingent to human cognition? (Explicitly unsettled.)
- Does reflexivity survive procedural validation, or become another performance of rigor? (Posed about the paper itself.)

## Discussion: connections to other work

> [!info] Context
> This section summarizes a later discussion, not the paper. The connections are interpretation; neither paper cites the other.

### Relation to [[Neural Networks Are Already Clean]]

The two texts ask different questions. Kalaitzidis asks whether AI's **epistemic claims** hold. Cammarata (Goodfire) asks whether a network's **internal mechanisms** are legible.

**Where they agree.** Cammarata's essay reads as a case of laundering inside interpretability, and of escaping it:

- **Superposition as an absorbing default.** Contrary evidence never dislodged it: "it just kept moving," to weak activations, neuron combinations, or unchecked neurons.
- **Proxy displaces phenomenon.** The field studied sparse-autoencoder decompositions instead of the network, "usually ignoring the original."
- **Goodhart.** Simulation scores rewarded explanations that reproduced activations, not explanations that were right.
- **Revision, not refinement.** Cammarata went back and "the original evidence fell." His standard of "explanations that can lose" matches Latent Critique's demand for answerability.

**Where Kalaitzidis would push back:**

1. **"Clean" is an internal criterion.** It means legible to the network's own downstream readers. That is internal coherence, not correspondence; a tidy neuron is still salience in latent space, not grounded meaning.
2. **Agents grading agents.** The "blind maximum" test and the proposed "mechanistic constitution" echo the critique of Constitutional AI: representation tested against representation.
3. **Vernacular drift.** Neurons for "a sense of righteousness," talk of "deception," "agent psychology," and agents with "research taste."
4. **Scale optimism.** "The bitter lesson" and "bigger models learn narrower neurons" fit the scaling narratives Kalaitzidis reads as investment rationales.

**Where Cammarata challenges Kalaitzidis.** About 90% of Qwen3-32B neuron poles have one main job. That weakens the black-box part of the opacity argument (section 4.2). It leaves intact the interface argument: RLHF trains a surface that performs epistemic virtue.

### Does JEPA answer Kalaitzidis's concerns?

**Why it seems to.** Kalaitzidis cites LeCun (2022), the JEPA position paper, as an ally in footnote 9. JEPA targets three concerns:

- **No generation.** It predicts in embedding space, removing the fluency-over-veracity pressure behind hallucination.
- **Action-conditioned prediction.** $\hat{s}_{t+1} = \text{Predictor}(s_t, a_t)$ is the cybernetic world model the footnote says LLMs lack.
- **Not language-first.** Training on video pushes against commitment 2 (language as the only site of cognition).

**Why its implementation echoes his concerns:**

1. **Representation collapse** is knowledge solipsism in miniature. Predicting its own embeddings, the system can reach zero loss by mapping everything to one vector. The objective alone does not anchor it to the world; it needs external fixes (contrastive negatives, Barlow Twins, DINO).
2. **The encoder decides what counts as noise.** In LeCun's leaf example, unpredictable detail is discarded. Kalaitzidis: the architecture "recodes what cannot be optimized as noise."
3. **Success is still a benchmark.** Progress is scored by ImageNet linear probes (e.g., DINOv3 at 88.4%), the Goodhart problem again.
4. **Goals are fixed in advance.** V-JEPA 2 plans toward a pre-chosen goal image; the co-construction argument says the problem itself changes during activity.
5. **Preempted in section 7.1.** Embodied AI may fix some deficits but risks narrowing meaning to machine legibility.

> [!warning] Avoid an unfalsifiable reading
> "JEPA tries, but its difficulties prove Kalaitzidis right" can't lose: failure confirms him, success becomes "more refinement." Apply Latent Critique instead. By that test, JEPA is a **revision**: it changes the success condition from token likelihood to predicting action consequences. ==The open question is whether evaluation is revised too.== Physical task success in robotics is world-bound correspondence; probe and benchmark scores slide back toward laundering.

### JEPA vs. world models vs. VLAs

| | What it is | Question it answers | Output |
| --- | --- | --- | --- |
| **World model** | A capability: any model predicting the next state from state plus action | "If I do $a$, what happens?" | Predicted future state |
| **JEPA** | A training architecture: encoders plus a predictor in embedding space | "What will the next observation be, in abstract form?" | Predicted embedding, never pixels or tokens |
| **VLA** (vision-language-action) | A policy: a vision-language model fine-tuned to output actions | "Given what I see and the instruction, what do I do?" | Actions directly |

- **JEPA vs. world model.** JEPA is a world model only when action-conditioned (V-JEPA 2). Without actions (I-JEPA) it is representation learning. Other world models are generative and predict frames.
- **World model vs. VLA.** A world model enables **planning**: search over action sequences for one whose predicted outcome matches the goal. A VLA **reacts**: observation to action in one pass, with no consequence prediction.
- **LeCun's critique.** VLAs, like LLMs, lack a world model, so they cannot foresee their actions' consequences.
- **Kalaitzidis angle.** The VLA is the most language-first, inheriting commitment 2. The action-conditioned JEPA comes closest to footnote 9's cybernetic world model.
