# Type and subtype definitions

The type says **what kind of thing the note is**. The subtype says **what it is about or where it came from**. The same subtype under different types means different notes: `transcript · class` is the raw record of a lecture, `note · class` is the processed notes on it.

`date` is the note's **date of relevance**: the day the class, meeting, talk, recording or logged event happened; for anything else, the day the note was written. `createEntry` fills in today's date, so overwrite it when the material is dated.

## Types

| Type | Meaning |
|---|---|
| `note` | Processed writing: what you or an agent made of something. |
| `reading` | A source itself (book, paper, article, webpage): its catalog entry and status, plus annotations on it. |
| `transcript` | A verbatim or near-verbatim record of spoken content. |
| `log` | A dated record of something that happened (`date` is when it happened). |
| `action` | Something to do, attend or buy. |

## Subtypes

### note

| Subtype | Meaning |
|---|---|
| `class` | Notes from one course session (`course`, `term`; `date` is the session date). |
| `meeting` | Notes from a meeting. |
| `seminar` | Notes from a talk, guest lecture or seminar. |
| `youtube` | Notes on a YouTube video. |
| `paper` | Notes on a paper, separate from its `reading · paper` entry. |
| `book` | Notes on a book, separate from its `reading · book` entry. Only when a separate note is useful. |
| `atomic` | One idea per note; `kind` says which (definition, claim, procedure, comparison, example, formula, diagram, question). Made with the `atomic-notes` skill. |
| `synthesis` | Combines several sources or notes into a new argument or overview. |
| `working` | An evolving draft. |
| `reference` | Lookup material: how-tos, cheat sheets, specifications. |
| `index` | Navigation: a note that mainly links to other notes. |

### reading

| Subtype | Meaning |
|---|---|
| `book` | A book. |
| `paper` | An academic paper. |
| `article` | A published article with named authors. |
| `webpage` | Any other web page. |

### transcript

| Subtype | Meaning |
|---|---|
| `youtube` | Transcript of a YouTube video. |
| `class` | Transcript of a course session. |
| `meeting` | Transcript of a meeting. |
| `seminar` | Transcript of a talk or seminar. |

### action

| Subtype | Meaning |
|---|---|
| `todo` | A task with a due date and status. |
| `event` | Something scheduled (`starts-on`, `ends-on`). |
| `shopping-list` | Things to buy. |
| `reading-list` | Sources to read. |

`log` has no subtypes.
