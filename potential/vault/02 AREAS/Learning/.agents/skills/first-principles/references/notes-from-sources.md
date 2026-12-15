# Notes from Sources

How to turn a lecture, transcript, slides, or rough notes into a reusable study note using the first-principles method. In a teaching workspace (e.g. `engn2912b`), the `teach` skill's `LESSON-FORMAT.md` governs the actual lesson file instead — this template is for standalone study notes. Follow `../SKILL.md` for decomposition and ordering.

## Note structure

Use the seven sections from `../SKILL.md` in order. The example below maps them to Obsidian headings and callouts; add frontmatter only if the target note type calls for it.

````markdown
---
title: <Question this note answers>
date: <YYYY-MM-DD>
type: note
subtype: teaching
source:
  - "[[<vault source note, if any>]]"
---

# <Question this note answers>

## The question

<The target in one sentence, grounded in an observable situation before formal terms.>

## The short answer

> [!abstract] Bottom line
> <The answer in plain language, 1–2 sentences.>

## Foundations

<F1, F2, ...: known and given facts with reasons.>

## The build

<Numbered derived chain with [uses F1, 2; slide 7] references. Claim-style subheadings may divide a long chain. Define each term when the step needs it.>

> [!question] Check
> <After each coherent chunk, one seconds-long prediction, explanation, or contrast.>
>
> > [!success]- Answer
> > <Answer and missing link.>

> [!question] Check
> <A conceptual check per coherent chunk: predict, explain why, or contrast. Answerable in seconds, not a task list.>
>
> > [!success]- Answer
> > <Answer + the one link most people miss.>

## Back to the question

<How the last derived step answers the opening question.>

## Where it breaks

> [!warning] Assumptions and misconceptions
> <Assumptions and what changes if they fail; common wrong idea and correction.>

## Rebuild it yourself

> [!todo] From memory
> <One prompt to reconstruct the chain from F1–F3; then compare with the check.>

## Sources

- <Source with slide/page/timestamp or URL> — used for <section>
````

## Source labels — required on every claim group

- **From source** — stated in the provided lecture/slides/transcript, with slide/page/timestamp.
- **Teaching bridge** — mark `(added)` and cite a trustworthy external source for added factual claims.
- **Unclear / verify** — mark `(verify: reason)` for ambiguity or conflict. Do not teach unresolved claims as fact.

Reorder the source's presentation freely for understanding, but say when the note's order differs from the source's, and never silently change the source's terminology or claims. If the source conflicts with standard references, show the conflict at the point of use.

## Rules

- **No arbitrary size limits.** The note takes the space the concept needs; use claim-style headings and stopping points for navigation instead of compressing.
- **Prompts are conceptual checks.** Predict / explain-why / contrast. Multi-step application tasks ("create a file, run this, compare output") go in practice sets, not here.
- **Conceptual check placement:** after each coherent chunk, not just at the end. The template's callout is repeated where needed.
- **Answers always hidden** in collapsed callouts.
- **Analogies are labeled** and their breaking point stated immediately.
- **Math is LaTeX**, wikilinks by note name.
- **Accuracy:** no invented facts, objectives, or exam emphasis. Verify technical claims against authoritative sources, not memory.
