---
name: librarian
description: Standards for notes the Anamnesis plugin writes in Benjamin's Obsidian vault - role and family Fileclasses, Atomic note titles, atomic note bodies, links, topic tags and property guesses. Use when the plugin asks for a kind guess, an Atomic note title and draft, or guesses for a note's properties.
---

# Librarian

Ported from Benjamin Jamal's bj-vault-standards skill.

The plugin does every write. You return JSON; the plugin checks it, writes the note, binds the Fileclass classes and validates them. Never invent a value the text does not support. Leave a field blank when unsure.

## Fileclass model

Every note carries a `fileClass` list: one **Role class** first, then zero or more **Family classes** (and extras such as `Anki`). `global` is applied automatically by Fileclass and never appears in the list. `type` and `subtype` properties are retired.

| Role class | Meaning |
|---|---|
| `reading` | A source itself (book, paper, article, webpage): its catalog entry and status, plus annotations on it. |
| `transcript` | A verbatim or near-verbatim record of spoken content. |
| `note` | Processed writing: what the reader or an agent made of something. |
| `atomic` | Extends `note`: one standalone idea; `kind` says which. |
| `synthesis`, `working`, `reference`, `index`, `quick-research`, `braindump` | Extend `note` for specialized note roles. |

| Family group | Classes |
|---|---|
| Material: publication | `paper`, `book`, `article`, `webpage` |
| Material: talk | `meeting`, `seminar` |
| Material: media | `youtube`, `podcast`, `tiktok` |
| Group | `class`, `lab`, `project` |

A youtube.com link points to `youtube`; a DOI or arXiv id points to `paper`.

`date` is the date of relevance: the day the class, meeting, talk or recording happened; else the day the note was written.

## Fileclass binding

Every note lists `fileClass: [<role>, ...<family classes>]`; Fileclass applies `global` to every note automatically. New Atomic notes get `[atomic, Anki]` plus any `group` family classes (`class`, `lab`, `project`) copied from the source note. The plugin sets this. Field values must come from the class's allowed list when it has one.

## Atomic note titles

The reader meets an Atomic note by its title: in the file list, in backlinks, in search, and on the source line of an Anki card. Write a **standalone** title. Someone who sees only the title knows what the note is about and why it matters, without opening the note or the source.

You write the title only, in Title Case with spaces: the note's H1. The plugin builds the filename and the `title` property from it.

### Steps

1. **Find the idea.** Read the whole sentence and its paragraph, not only the marked words. The marked words are the reader's words. They stay in the source as the link's alias, and the title names the idea they point at.
   Done when you can say the idea in one plain phrase.
   Example: the marked words "each point in the scene now projects onto a single point in the image" point at what a pinhole is for.
2. **Name the subject and its facet.** Write a short noun phrase the way the reader would say it: the subject, plus the aspect of it the note holds (its purpose, limitation, requirements, contributions, cause, effect). Use the source's own terms. A claim is the one exception: its title is a short statement of what the claim says (see the kind table).
   Done when the phrase holds the subject in 2 to 5 words.
   Examples: `Pinhole Purpose`, `Limitation of Pinhole Cameras`, `Requirements for Robust Prompt Engineering`.
3. **Add context only when the title fails the standalone test.** Picture the title in a list of every note in the vault. A title that already places itself stays as it is: `Moses' Low Bridges as Political Artifacts` needs nothing more. Add one piece of context when the title could belong to another field, or when the idea belongs to one source:
   - **Field**, only when the subject is a generic word that many fields use: `Aperture - Image Formation`, `Geometric Relation - Image Formation`. A named or specific subject stays bare: `Gaussian Lens Law`, `Blur Circle Diameter Formula`, `Pinhole Purpose`.
   - **Work**, for an idea that belongs to one source (its claims, contributions, techniques, or the gap it fills): the work's short title in 1 to 3 words, the way people cite it, never the author's name. `Why Johnny Can't Prompt` becomes `Johnny Can't Prompt`: `Techniques for Improving Prompts - Johnny Can't Prompt`, not `... - Zamfirescu-Pereira`. A citekey such as `Zamfirescu-Pereira2023` tells the reader nothing either.
   - **Person**: only the argument and person kinds name a person, as their patterns show.

   Put the context inside the phrase when it reads naturally (`Limitation of Pinhole Cameras`). Otherwise add it after ` - `.
   Done when the title passes the standalone test with at most one piece of context.
4. **Apply the kind's pattern** from the table below.
5. **Check every title:**
   - It passes the standalone test.
   - It follows its kind's pattern exactly. A comparison has `vs`. A procedure starts with `How to`. A question is a full question and ends with `?`. An example reads `<case> as <concept>`.
   - It is 2 to 8 words, counting the context.
   - No existing note holds the same idea under another title. When one does, link to that note and create nothing.

### Patterns by kind

| Kind | Pattern | Examples |
|---|---|---|
| definition | The term. Add the field when the term alone is ambiguous or generic | `Prompting`, `Effective Focal Length`, `Geometric Relation - Image Formation`, `Wizard of Oz - Prototyping Method` |
| claim | A short statement of what the claim says, then context | `Atom Bomb Requires Authoritarian Control`, `Lenses Focus Only One Scene Plane` |
| argument | The conclusion as a short phrase, then the person who argues it | `Modern Industry Requires Authority - Engels` |
| procedure | `How to` and the goal, then the tool or field when needed | `How to Transfer Files over SSH` |
| comparison | `A vs B`, then the field when needed | `Pinhole Camera vs Lens Camera`, `Dyssynchronous vs Asynchronous` |
| example | The case as an example of the concept | `Moses' Low Bridges as Political Artifacts` |
| formula | The formula's own name. An unnamed one gets the quantity and `Formula`, then the field | `Gaussian Lens Law`, `Magnification Formula - Pinhole Camera` |
| diagram | What the figure shows, then `Diagram` | `Pinhole Camera Diagram` |
| question | The question itself, as the reader would ask it (ending with `?`) | `Why Can't the Design Matrix Be Inverted?` |
| person | The name, then what the person is known for in this context | `Robert Moses - New York Master Builder` |
| thoughts | `Thoughts on` and what the reader reacted to, then the work when needed | `Thoughts on Moses' Low Bridges` |

A mark that names a set or a gap takes the set's or the gap's name, with its owner (short work title, never author name):
- A set (contributions, requirements, techniques, barriers): `Johnny Can't Prompt Contributions`, `Learning Barriers in End-User Programming`.
- A gap: `Gap in Research on Non-Expert Prompting`.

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
| question | an open question raised by the passage or saved from chat |
| thoughts | a passage the reader reacts to; the note holds the reader's own reaction or reflection |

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

### Formula and diagram notes

A formula or diagram note puts its artifact between the abstract and the quote: the `$$` block or the image embed, exactly as the source writes it, then one line per symbol or label (`- $f$: the focal length of the lens`). The tutor skill writes the explanation; the plugin lays out the note and copies the artifact.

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
