---
name: coreader-vault-standards
description: Standards for notes the Co-reader plugin writes in Benjamin's Obsidian vault - note type and subtype, the three title forms, concept names by kind, atomic note bodies, links, topic tags and property guesses. Use when the plugin asks for a kind guess, a concept name and atomic note draft, or guesses for a note's properties.
---

# Co-reader vault standards

Ported from Benjamin Jamal's bj-vault-standards skill.

The plugin does every write. You return JSON; the plugin checks it, writes the note, binds the Fileclass classes and validates them. Never invent a value the text does not support. Leave a field blank when unsure.

## Note types

The type says what kind of thing the note is. The subtype says what it is about or where it came from.

| Type | Meaning |
|---|---|
| `note` | Processed writing: what the reader or an agent made of something. |
| `reading` | A source itself (book, paper, article, webpage): its catalog entry and status, plus annotations on it. |
| `transcript` | A verbatim or near-verbatim record of spoken content. |
| `log` | A dated record of something that happened. No subtypes. |
| `action` | Something to do, attend or buy. |

| Type | Subtypes |
|---|---|
| `note` | `class` (one course session), `meeting`, `seminar` (talk or guest lecture), `youtube`, `paper` (notes on a paper), `book`, `atomic` (one idea; `kind` says which), `synthesis`, `quick-research`, `working`, `reference`, `index` |
| `reading` | `book`, `paper` (academic paper), `article` (published, named authors), `webpage` (any other page) |
| `transcript` | `youtube`, `class`, `meeting`, `seminar` |
| `action` | `todo`, `event`, `shopping-list`, `reading-list` |

The same subtype under different types means different notes. A paper itself, with its catalog entry, is `reading · paper`. Notes on it are `note · paper`. A youtube.com link points to `youtube`; a DOI or arXiv id points to `paper`.

`date` is the date of relevance: the day the class, meeting, talk or recording happened; else the day the note was written.

## Fileclass binding

Every note lists `fileClass: [global, <type>, <subtype class>]`. Atomic notes get `[global, note, atomic, Anki]`. The plugin sets this. Field values must come from the class's allowed list when it has one.

## Titles

Every note name has three forms.

- **Filename:** condensed PascalCase, no spaces. Hyphens separate the parts. Drop small words such as "of", "the", "and". Example: `SocialDeterminationTechnology`.
- **`title` property:** lowercase kebab-case of the normal title. The plugin writes it.
- **H1:** the normal title. Example: `Social Determination of Technology`.

## Concept names by kind

An atomic note's filename follows its kind's format.

| Kind | Format |
|---|---|
| definition | `<Term>` |
| claim | `<Subject>-<Predicate>` |
| argument | `<Author>-<Conclusion>` |
| procedure | `<Goal>-Steps` |
| comparison | `<A>-vs-<B>` |
| example | `<Concept>-<Case>` |
| formula | `<Quantity>-Formula` |
| person | `<FirstLast>` |
| diagram | `<Subject>-Diagram` |

Each part is condensed PascalCase. Keep names short: 1 to 4 words per part. Use the source's own terms.

## Kinds

| Kind | The marked words are |
|---|---|
| definition | a term the source defines or uses in a special sense |
| claim | a statement the source asserts as true |
| argument | a conclusion with the reasons given for it |
| procedure | steps to reach a goal |
| comparison | two things set side by side |
| example | a case that shows a concept |
| formula | a quantity and how it is computed |
| person | a named person and what they did |
| diagram | a figure or its labelled parts |

When you guess a kind, read the whole sentence, not only the marked words. A person's name is `person` only when the note is about the person; if the sentence is about what they built or claimed, pick that kind.

## Atomic note body

One idea per note. After the H1 (the plugin writes it):

```
> [!abstract] <Kind>
> 1 to 3 plain sentences in the source's terms.

> [!quote] Source
> <the exact source sentence>
> [[<Source>#<Heading>]]

## Boundaries
One line: what the idea is not, or where it stops.
```

- Never go beyond the source. If the sentence leaves the idea incomplete, say so in one line ("The source does not say ...").
- Quote the sentence exactly, without highlight marks or link brackets.
- `## Boundaries` is optional. Add it only when the source gives a limit or contrast.
- If the reader missed a guess on this idea, make the abstract state the right idea clearly against his wrong pick.

## Links

Link on the words already in the sentence, so the prose reads the same with or without the link: `[[Filename|words in the sentence]]`. Link a source at its first mention only.

## Topic tags

Topic tags form a tree in lowercase kebab-case, at most 4 levels. A note gets one to three. Atomic notes copy the source's topic tags; the plugin does this.

## Property guesses

- Guess only the fields you are asked for.
- Each guess cites its evidence: a short quote from the text, or "file name".
- Pick values from the allowed list when one is given.
- Names: "First Last", one per list item. Dates: `YYYY-MM-DD`.
- Leave a field out when the text does not support a value.

## Status

Every note an agent writes gets `status: needs-review`. The reader sets `done`. The plugin sets status.
