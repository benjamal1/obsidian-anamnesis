# Co-reader user workflow

**Date**: 2026-12-15
**Status**: First draft, written before the build. Live testing confirms, corrects and completes it.
**Board**: rendered as a Mermaid diagram on CoInk board EDUC Proj.

Every action the reader can take, and what the plugin does in response. Feature numbers refer to `2026-12-15-project-goal.md`.

## Map

```mermaid
flowchart TD
  subgraph Setup
    S1[Install plugin] --> S2[Settings: model, deck root Co-reader, vault standards]
    S2 --> S3[Plugin adds missing fileClass files]
  end

  subgraph Source
    A1[Open or add a Source note] --> A2[Plugin fills exact properties 4.4a]
    A2 --> A3[Agent guesses authors, channel, dates, type]
    A3 --> A4{Reader confirms guesses in panel}
    A4 --> A5[Reader sets depth in panel: Explain or Guess first]
  end

  subgraph Reading
    R1[Reader types a link with a kind label] --> R3[Concept name by kind title format]
    R2[Reader types a link with no label] --> R2a{Agent guesses kind, reader confirms}
    R2a --> R3
    R3 --> R4[Atomic note created with properties 4.2 + 4.4a]
    R4 --> R5[Cards pushed to Co-reader::class 4.4]
    R5 --> R6{Blocked cards listed in panel with reason}
    R5 --> R7[8 s Undo]
    Q1[Reader writes a question comment] --> Q2{Depth}
    Q2 -- Explain --> Q3[Short answer in panel]
    Q2 -- Guess first --> Q4[MCQ + optional why in panel]
    Q4 --> Q5[Answer + why each wrong option fails]
    Q1 -- starts with ! --> Q3
    C1[Reader selects text or asks in chat] --> C2[Agent gives connection options with relation + reason 4.1]
    C2 --> C3{Reader picks one or none}
    F1[Reader writes a footnote] --> F2[No agent action]
  end

  subgraph Finish
    E1[Reader finishes the source] --> E2[Recall card due tomorrow 4.3a]
  end

  subgraph Anki
    K1[Reader reviews the recall card] --> K2[Self-check against idea list, grade]
    K3[Reader reviews term cards] --> K4[Anki records grades]
  end

  subgraph Back_in_Obsidian
    B1[Obsidian starts or a source opens] --> B2[Agent reads Anki stats, once a day]
    B2 --> B3{Recall graded Again or Hard?}
    B3 -- yes --> B4[Panel lists unlinked ideas: Confirm or Skip]
    B4 -- Confirm --> R4
    B2 --> B5{Term card 2+ lapses?}
    B5 -- yes --> B6[Offer 1 new-angle card, reader confirms]
    B2 --> B7[Status line: recall grade, 30-day retention, ideas left]
    B8[Reader opens stats view] --> B9[Retention by source and kind]
  end

  A5 --> R1
  A5 --> R2
  R5 --> E1
  E2 --> K1
  K2 --> B1
  K4 --> B1
```

## Every action

| # | Reader action | Plugin response | Feature |
|---|---|---|---|
| 1 | Installs the plugin and opens settings | Sets model, deck root `Co-reader`, vault standards; adds missing fileClass files | 4.5, 4.4a |
| 2 | Opens or adds a Source note | Fills exact properties; agent guesses the rest | 4.4a |
| 3 | Confirms or edits property guesses | Writes the confirmed values | 4.4a |
| 4 | Sets depth for the source in the panel | Stores it in plugin data, not the note | 4.3 |
| 5 | Types `[[term]]%%kind%%` | Names the link by the kind's title format, creates the Atomic note, pushes cards | 4.0, 4.2, 4.4 |
| 6 | Types `[[term]]` with no label | Agent guesses the kind; reader confirms; then as 5 | 4.0 |
| 7 | Undoes within 8 s | Reverts the note and the card push | UI rules |
| 8 | Reads blocked cards in the panel | Shows each with the rule it broke | 4.4 |
| 9 | Writes `%% question %%` | Explain: short answer. Guess first: MCQ, then the answer | 4.3 |
| 10 | Writes `%% !question %%` | Always Explain | 4.3 |
| 11 | Answers the MCQ, optionally with a why | Shows the answer and why each wrong option fails | 4.3 |
| 12 | Selects text, or asks in chat | Shows connection options with relation and reason | 4.1 |
| 13 | Picks a connection, or none | Inserts the chosen link | 4.1 |
| 14 | Writes a footnote | Nothing | 4.0 |
| 15 | Finishes the source | Schedules the recall card for tomorrow | 4.3a |
| 16 | Reviews the recall card in Anki | Shows the idea list on the back | 4.3a |
| 17 | Reviews term cards in Anki | Anki records grades | 4.4 |
| 18 | Opens Obsidian or a source the next day | Reads Anki stats, once a day | 4.3a |
| 19 | Confirms or skips missed ideas | Confirm adds the link and a card | 4.3a |
| 20 | Confirms a new-angle card for a weak note | Pushes it; the old card is untouched | 4.3a |
| 21 | Reads the status line | Recall grade, 30-day retention, ideas left | 4.3a |
| 22 | Opens the stats view | Retention by source and kind | 4.3a |

## Not yet known

Live testing fills these in:

- When "finished the source" is detected: a command, a status change, or closing the note.
- Where the status line sits (two versions get built).
- How a connection link is written into the note.
