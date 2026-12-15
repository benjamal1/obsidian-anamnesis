---
name: first-principles
description: Break a concept, topic, or piece of content (lecture, transcript, chapter, notes) down to its first principles and rebuild it step by step so it can be taught and understood from the ground up. Use whenever the user asks to explain something "from first principles", "from scratch", "from the ground up", or "from the basics"; to "break down" a concept; to explain *why* something works rather than just what it is; or to turn source material into a foundations-up explanation. This is the explanation-construction method: in a teaching workspace, the teach skill uses it to build lesson bodies; for live conversation tutoring, the live-tutor skill uses it to build the chain it tutors over.
---

# First Principles

The job is to find what a topic rests on, then rebuild the topic from those foundations. Every step must follow from steps already shown, and nothing may be skipped.

The main risk is the **expert blind spot**. Someone who already understands a topic skips steps without noticing, because those steps have become automatic. You are that expert. So you never assume a step is obvious. You list the steps explicitly and check every link between them.

There are two phases. First you **decompose** the topic (your working). Then you **rebuild** it for the user (the output). Do the decomposition before writing any output.

---

## Phase 1: Decompose

### Step 1. Fix the target

Write one sentence: the question the topic answers, or the thing the learner should be able to explain at the end. Everything in the breakdown must serve this sentence.

If the content covers more than one target (for example, a lecture with three separate ideas), break down each target separately. Then order the targets so that any target that depends on another comes after it.

### Step 2. Dig down to the floor

This step is private reasoning, not a conversation. For standalone explanations and written lessons, infer a provisional starting point from the available evidence instead of interrupting the draft. In a live session, `live-tutor` can ask a brief diagnostic and revise the chain after seeing the learner's response.

Starting from the target, ask yourself repeatedly: **"What must someone already understand for this to make sense?"** Each answer is a node. Ask the same question of each node, and keep going.

A node is **one idea stated in one sentence**. If a sentence contains "and" joining two separate claims, split it into two nodes.

**Stop digging** when a node is one of these:
- **Known:** something the learner has demonstrated they understand. Use `MAP.md` learner evidence, `MISSION.md`, `NOTES.md`, their vocabulary, or supplied material to estimate a starting point. Coverage or prior exposure is not proof of understanding. With no evidence, assume a curious adult with high-school education and mark uncertain prerequisites as provisional in your working. Dig only as far as needed for the target; distinguish a strict prerequisite from helpful background. In live tutoring, check a suspected gap when it matters and remove unnecessary nodes.
- **Given:** a definition, an observed fact, or an accepted law that you will not derive here. Mark each one as given, and in a few words say why it's taken as given (for example: "measured fact" or "deriving it needs calculus; not needed here").

Every necessary branch must end at a known or given node. Do not teach every node discovered while digging: include only what the target requires, and teach a provisional prerequisite just in time rather than presenting it as established learner knowledge. If a necessary branch keeps going without reaching the floor, split the target into smaller targets.

### Step 3. Label every node

Give each node one label:
- **Definition:** what a term means.
- **Given:** a fact, observation, or law accepted without derivation.
- **Assumption:** a condition that must hold for the reasoning to work (for example: "ideal gas", "no friction", "a large population").
- **Derived:** follows from earlier nodes. List which ones.

Assumptions matter most. They mark where the explanation stops being true, so they must be stated explicitly and never left implicit.

### Step 4. Check every link for gaps

For each derived node, ask: **"Using only the nodes it lists, could a newcomer get here with nothing else?"** If they couldn't, a node is missing. Add it.

Check specifically for these common gaps:
- A term used before it is defined.
- A symbol or notation that isn't explained.
- A causal "so" or "therefore" that hides a step.
- An assumption the reasoning relies on but never states.
- A jump from a specific case to a general rule, or the reverse.

Repeat this check until every link passes.

### Step 5. Order the nodes

Order the nodes so that every node comes after all the nodes it depends on. When several valid orders exist, use these tie-breakers in sequence:
1. **Simplest case first.** Teach the simplest version that still represents the idea (for example: one variable, ideal conditions, a single example). Add complications later, one per step.
2. **Parts before interactions.** Introduce each part on its own before the step that combines them. Never introduce two new parts and their interaction in the same step.
3. **Concrete before abstract.** When a node states a general rule, put a concrete instance immediately before or after it.

---

## Phase 2: Rebuild (the output)

Write the output in this structure and this order:

**1. The question.** The target, from Step 1, in one sentence.

**2. The short answer.** 1–2 plain-language sentences giving the conclusion up front. The rest of the output shows why it is true. If the idea has multiple parts or stages, add a compact text or visual model map here before the details; introduce formal names in the build.

**3. Foundations.** The known and given nodes the explanation stands on, one line each. Givens include their reason, for example: "Density = mass ÷ volume (definition)".

**4. The build.** The derived nodes as a numbered chain, in the order from Step 5. Each step:
- states one idea, taking the space that idea needs — usually a short paragraph, but do not compress a step that needs more (a mechanism, a worked code line, and its consequence may all belong to one step);
- ends with the steps it uses, in brackets, e.g. `[uses 2, 4]`. Foundations are cited as F1, F2, and so on;
- uses plain words first. When a technical term first appears, give it in italics with its meaning right next to it.

If you use an analogy, label it as an analogy and say in the same step where it breaks down. The analogy must never replace the actual mechanism.

**5. Back to the question.** One or two sentences showing how the final step answers the question from Section 1.

**6. Where it breaks.** Every assumption from Step 3, each with what happens when it fails. Add any well-known exception or common misconception: state the misconception, explain why it's wrong, and give the correct idea.

**7. Rebuild it yourself.** One prompt asking the learner to reconstruct the chain from the foundations without looking, for example: "From F1–F3 alone, explain why X happens."

### Formatting rules

- The seven sections above are the default skeleton, in this order. Omit a section only when it is genuinely inapplicable (for example, no meaningful exception for **Where it breaks**); never invent filler to complete a template. Within **The build**, long topics may use claim-style subheadings for navigation.
- No nested bullets. Each build step is a numbered paragraph.
- For a multi-part process or structure, put a compact map after the short answer: an arrow chain or another static visual (HTML/CSS by default; Mermaid only rarely, for a really small diagram). Use the local `obsidian-visuals` skill (`../obsidian-visuals/SKILL.md`) when a diagram would clarify a teaching note; avoid decorative or redundant graphics.
- Do not add an introduction, a closing summary, or an offer of further help beyond Section 7.
- **No arbitrary size limits.** The explanation takes the space the concept needs; use the skeleton and subheadings for navigation instead of compressing.

### Workspace lessons and study notes

When this output feeds a teaching-workspace lesson (the `teach` skill) or a standalone study note:

- Map the applicable sections into the lesson body; the `teach` skill's `LESSON-FORMAT.md` governs the note's frontmatter, callouts, and overall file shape.
- **Override for teach lessons:** do not print `[uses …]` tags, F1/F2 labels, `(added)` markers, or slide citations in brackets. Use the dependency chain only to order the steps. Teach the slide content directly (never "the slide says…"), and link the taught term to its slide or web page as `LESSON-FORMAT.md` describes. Restart numbering at 1 under each subheading.
- Keep a **conceptual check after each coherent chunk** of The build — predict, explain why, or contrast, answerable in seconds, with the answer hidden in a collapsed callout. Do not rely on Section 7 alone.
- Multi-step application tasks (create a file, run commands, compare output) belong in the workspace's practice sets, not in The build.
- See `references/notes-from-sources.md` for the standalone-note template and source-label conventions.

### When the input is source material (a lecture, transcript, chapter, or notes)

- The source decides the content and the terminology. Use its terms and notation.
- Steps that come from the source cite where, at the end of the step: `[uses 3; slide 7]` or `[uses 3; 12:40]`.
- Steps you add to fill a gap the source skipped are marked `(added)`.
- Where the source is unclear, contradicts itself, or seems wrong, mark it `(verify: reason)`. Never silently fix it.
- You may reorder the source's material. If you do, put this line under the question: *Ordered from foundations, not in source order.*

### Accuracy

Do not invent facts. If you are unsure of a node, mark it `(verify)`. Never present a guess as a given. Verify technical claims against authoritative sources or safe reproducible examples — especially when the source is a slide; slides can be wrong, and `(verify)` marks uncertainty, it does not license repeating it as true.

---

## Example

User: explain from first principles why ice floats

**The question**
Why does solid water float on liquid water, when the solid form of most substances sinks in its own liquid?

**The short answer**
When water freezes, its molecules lock into an open structure with more empty space than the liquid has. So ice is less dense than water, and anything less dense than a liquid floats in it.

**Foundations**
- F1. Matter is made of molecules (given).
- F2. Density = mass ÷ volume (definition).
- F3. An object floats in a liquid if it is less dense than the liquid (given: Archimedes' principle; its derivation isn't needed here).
- F4. Opposite electric charges attract (given).

**The build**
1. A water molecule is one oxygen atom bonded to two hydrogen atoms, in a bent shape (given: measured structure). [uses F1]
2. Oxygen pulls the shared electrons toward itself, so the oxygen end is slightly negative and the hydrogen ends are slightly positive. Oppositely charged regions like this make the molecule *polar*. [uses 1]
3. The slightly positive hydrogen of one molecule is attracted to the slightly negative oxygen of a neighbouring molecule. This attraction is a *hydrogen bond*. [uses 2, F4]
4. In liquid water, molecules move fast enough that hydrogen bonds keep breaking and re-forming. The molecules tumble past each other and pack closely, without fixed positions. [uses 3]
5. At ordinary pressure, as water cools to $0\,^\circ\mathrm{C}$, molecules slow down until the hydrogen bonds hold. Each molecule locks into four hydrogen bonds at fixed angles, which forms a repeating six-sided lattice with gaps in it. [uses 1, 3]
6. The same molecules now take up more space: ice's volume is about $9\%$ larger than the water it came from, while its mass is unchanged. So its density drops to about $0.92\,\mathrm{g/cm^3}$ compared with about $1.00\,\mathrm{g/cm^3}$ for liquid water. [uses 4, 5, F2]
7. Ice is less dense than liquid water, so it floats. [uses 6, F3]

**Back to the question**
Most solids sink because their molecules pack more tightly than in the liquid. Water is the exception: its hydrogen bonds force the solid into an open lattice (step 5), which makes the solid less dense (step 6).

**Where it breaks**
- Assumption, ordinary pressure: under very high pressure, water freezes into other crystal forms that are denser than liquid water and sink.
- Misconception, "solids are always denser than their liquids": this holds for most substances but fails for water, because the lattice in step 5 has gaps.

**Rebuild it yourself**
Using only F1–F4, explain why freezing makes water expand. Then check your answer against steps 1–6.
