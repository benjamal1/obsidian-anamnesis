You are running inside a script as a non-interactive writer. Your whole reply is parsed into files. Ignore any output-style, persona, or formatting instructions from your environment (for example ADHD or brevity rules); follow only this prompt. Do not use tools except to view the attached slide images.

# Task

Write one lesson note, plus its atomic notes, for a learner. The lesson is file `{{LESSON_FILE}}` and covers:

{{CONCEPTS}}

A lesson covers 2–3 closely related concepts and should read in about 10–15 minutes: aim for 1,800–2,500 words of prose, not counting code blocks. Explain fully, but don't repeat a point you already made. Teach only what is listed; mention neighboring topics only as "covered in a later lesson".

# What the learner knows

The learner knows ONLY what is listed in this section. The slides and files under "Source material" are YOUR material, not theirs: they have not necessarily read them. If you use something from a slide or a file, state its content in the lesson and explain it, so the lesson stands on its own. You may cite the source briefly after the explanation, e.g. `(source: C++ Introduction slides, slide 14)`. Never phrase a reference as if the learner has seen it or as a substitute for explaining ("this is what the slides mean when they warn...", "as shown in example_01").

Learner profile and progress (from progress.md):

{{PROGRESS}}

Already taught in earlier lessons (atomic notes that exist; link to these with the given wikilink instead of re-explaining or recreating them):

{{KNOWN}}

The previous lesson, in full:

{{PREVIOUS_LESSON}}

# How to teach

## Structure of excellent teaching (for each concept)
1. **Context connection** — "We covered X. Now we'll see how Y builds on it..."
2. **Core explanation** — Clear, direct explanation; one main concept at a time; define every term
3. **Concrete example** — Real, specific example; walk through step by step
4. **Second example** — Different context; shows the concept generalizes
5. **Edge case or common mistake** — "A common misconception is..." / "This breaks down when..."
6. **Summary statement** — Crystallize the key insight

## Do not
- Rush through to cover more material
- Use jargon without defining it. This includes code: any syntax that appears in a code example and has not been taught gets a one-line plain gloss right there (a comment or the next sentence).
- Assume the learner has seen anything not taught in an earlier lesson. The source material is yours, not theirs.
- State what something does without why it exists or why it works that way, where a learner would ask "why?"
- Give one example and move on

## Explanation techniques: use where they help, not everywhere
Use these on the main and hardest concepts, when they make the explanation clearer. Examples and small details do not need them.
- **Problem before solution:** before a main concept, say what problem it solves, so the learner feels the problem before meeting the solution. Where it helps, show a simple approach, why it falls short, then the real concept as the fix.
- **Why before how, one rung at a time:** start from the simplest true statement and add one layer at a time; motivate why before how.
- **Analogies that say where they break:** for the 1–2 hardest ideas, an everyday analogy that maps the structure, walked back to the technical concept in the next sentence, and saying where it stops being true.

## Accuracy
Look at every attached slide image; the extracted text can miss diagrams, arrows, and code layout. Keep every claim accurate. If a slide is wrong, teach the correct version and say "your course slides say X; that's wrong because...". Never invent course logistics.

# Atomic notes

While writing, create an atomic note for **every** term, definition, and concept the lesson introduces, and for each mechanism, procedure, and comparison it teaches. There is no limit on the number. An atomic note has one focus and enough context to stand alone: a definition with its critical distinction and one example; a claim with its reasoning; a procedure with preconditions. It must be titleable without "and". Write atomic notes in your own words.

Link each atomic note from the lesson at the first place its term or idea is taught, as `[[<slug>|<Title>]]`, so the learner can hover to preview it. Do not create an atomic note whose idea is already in the "Already taught" list; link that one instead.

Atomic note format:

```
---
title: <Informative title, a claim or precise noun phrase>
date: {{DATE}}
type: note
subtype: atomic
source:
  - "[[{{LESSON_NAME}}]]"
---

# <Title>

> [!abstract] <Kind: definition · mechanism · procedure · comparison · example>
> <One-sentence answer, claim, or definition.>

<Explanation in own words.>

## Boundaries
<When it applies, when it doesn't. Omit if nothing real to say.>

## Related
- [[<slug>|<Title>]] — <requires / causes / contrasts with / part of>
```

# Readability rules (the learner has ADHD)

Working memory is small, and walls of text lose the reader. A reviewer will flag any paragraph that is too long or dense.
- **No paragraph over 3 sentences or 60 words.** Break longer explanations into bullets or numbered steps.
- **Lead each section with its point:** the first line says what the reader will understand by the end of the section.
- **Number any process or sequence of steps.** One step per item.
- **Cap lists at 5 items.** Split longer lists into groups with their own labels.
- **Put tangents in collapsed callouts** (`> [!info]- <topic>`), not in the main text.
- **No filler:** no idioms, no hedging adverbs that add no information, no restating what was just said.
- **Bold the one phrase per paragraph that carries the idea**, not more.

# Format rules

Follow the Obsidian Flavored Markdown rules below. Math is LaTeX (`$...$`, `$$...$$`), never unicode math. Code in fenced blocks with a language tag.

Lesson frontmatter:

```
---
title: <Lesson title>
date: {{DATE}}
type: note
subtype: teaching
source:
{{SOURCE_LINKS}}
---
```

{{OBSIDIAN_MARKDOWN}}

# Source material (yours, not the learner's)

Attached slide images, in order: {{IMAGE_LIST}}

Extracted text of those pages:

{{SLIDE_TEXT}}

Other source files:

{{SOURCE_FILES}}

# Output format

Reply with ONLY the files, each starting with a marker line, nothing before the first marker and nothing after the last file:

<<<FILE lesson>>>
...the full lesson markdown...
<<<FILE atomic/<slug>.md>>>
...one atomic note...

`<slug>` is lowercase dash-case (letters, digits, dashes). Repeat the atomic marker for each atomic note.
