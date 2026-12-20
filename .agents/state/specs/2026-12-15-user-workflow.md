# Anamnesis user workflow

> **Superseded.** The settled journey map (`2026-12-15-journey-map.md`) replaced this workflow: no `%%kind%%` typing, `/` commands with the explanation first, and cards only after the wrap-up. The current flow is Part 1 of `docs/diagrams/fileclass-maps.html`.

**Date**: 2026-12-15
**Status**: Confirmed and corrected by live testing on 2026-12-15 (`.agents/state/build/live-test.log`, demo run `dev/demo/`).
**Board**: rendered as a Mermaid diagram on CoInk board EDUC Proj.

Every action the reader can take, and what the plugin does in response. Feature numbers refer to `2026-12-15-project-goal.md`. The Live column says how each row was checked: a live-test step number, or the demo run.

## Map

```mermaid
flowchart TD
  subgraph Setup
    S1[Install plugin] --> S2[Settings: models, atomic note folder, Test buttons, versions]
    S2 --> S3[Install packaged skills into .agents/skills]
  end

  subgraph Source
    A1[Open or add a Source note] --> A2[Plugin binds fileClasses and fills exact properties 4.4a]
    A2 --> A3[Agent guesses empty fields: authors, channel, dates]
    A3 --> A4{Reader confirms guesses in panel}
    A4 --> A5[Reader sets depth in panel: Explain or Guess first]
  end

  subgraph Reading
    R1[Reader types a link, picks a kind from the list] --> R0{Target note exists?}
    R0 -- yes --> R0a[Panel: linked to existing note, no cards]
    R0 -- no --> R3[Concept name by kind title format]
    R2[Reader types a link with no label] --> R2a{Agent guesses kind, reader confirms}
    R2a --> R3
    R3 --> R3a{Kind in atomic.md?}
    R3a -- no --> R3b[Note saved, kind blank, needs-review; panel offers Add kind]
    R3a -- yes --> R4[Atomic note created with properties 4.2 + 4.4a]
    R4 --> R5[Cards pushed to Anamnesis::class 4.4]
    R5 --> R6{Blocked cards listed in panel with reason}
    R5 --> R7[8 s Undo]
    Q1[Reader writes a question comment] --> Q0[One at a time: a newer question waits as Next]
    Q0 --> Q2{Depth}
    Q2 -- Explain --> Q3[Short answer in panel]
    Q2 -- Guess first --> Q4[MCQ + optional why in panel]
    Q4 --> Q5[Answer + why each wrong option fails]
    Q1 -- starts with ! --> Q3
    C1[Reader selects text or asks in chat] --> C2[Agent gives connection options with relation + reason 4.1]
    C2 --> C3{Reader picks one or none}
    C3 -- Link --> C4[Link on the selected words, Cmd+Z undoes]
    F1[Reader writes a footnote] --> F2[No agent action]
  end

  subgraph Finish
    E1[Reader presses Finish reading] --> E2[Idea list made, recall card due tomorrow 4.3a]
  end

  subgraph Anki
    K1[Reader reviews the recall card] --> K2[Self-check against idea list, grade]
    K3[Reader reviews term cards] --> K4[Anki records grades]
  end

  subgraph Back_in_Obsidian
    B1[Obsidian starts or a source opens, or Refresh Anki stats] --> B2[Plugin reads Anki stats, once per Anki day]
    B2 --> B3{Recall graded Again or Hard?}
    B3 -- yes --> B4[Panel lists up to 5 unlinked ideas: Confirm or Skip]
    B4 -- Confirm --> R4
    B2 --> B5{Term card 2+ lapses or last Again?}
    B5 -- yes --> B6[Offer 1 new-angle card, reader confirms]
    B2 --> B7[Status line, 2 versions: recall grade, 30-day retention, ideas left after a weak recall]
    B8[Reader opens stats view] --> B9[Retention by source and kind, after 10 reviews]
  end

  A5 --> R1
  A5 --> R2
  R5 --> E1
  E2 --> K1
  K2 --> B1
  K4 --> B1
```

## Every action

| # | Reader action | Plugin response | Feature | Live |
|---|---|---|---|---|
| 1 | Installs the plugin and opens settings | Settings: omp path, fast and strong model, atomic note folder, Test buttons for omp and Anki, Versions group. Command installs the 5 packaged skills into `.agents/skills` | 4.5 | Step 1. Corrected: no fileClass files are added; kinds are added one at a time (row 25) |
| 2 | Opens or adds a Source note | Binds `[global, type, subtype class]`, fills title, date, note-author, course, source; Fileclass inserts the remaining empty fields once; agent guesses empty authors, channel, dates | 4.4a | Steps 2, 2b |
| 3 | Confirms or edits property guesses | Save writes them (lists for Multi fields); Skip drops them | 4.4a | Step 3 |
| 4 | Sets depth in the panel | Stored in plugin data per source. Default: Guess first for a reading in a Class folder, else Explain | 4.3 | Steps 4, 2b |
| 5 | Types `[[term]]%%kind%%` (kind list opens after `]]%%`) | When the cursor leaves the mark, or right after its closing `%%`: names the link `[[Name|term]]`, writes the Atomic note, gates and pushes cards to `Anamnesis::<course>` | 4.0, 4.2, 4.4 | Step 5, demo scene 2 |
| 6 | Types `[[term]]` with no label | Agent guesses; reader picks in the panel or in a menu at the link (V2); Later parks it | 4.0 | Step 6, demo scene 4, clips V2 |
| 7 | Undoes within 8 s | Reverts the link, trashes the note, deletes its unstudied cards and any cards still waiting for Anki | UI rules | Step 7 |
| 8 | Reads blocked cards in the panel | Each with the rule it broke; diagrams get an Image Occlusion hint and no cards | 4.4 | Step 8 |
| 9 | Writes `%% question? %%` | Guess first: one MCQ in the panel. Explain: short streamed answer | 4.3 | Steps 11, 12, demo scene 5 |
| 10 | Writes `%% !question? %%` | Always Explain | 4.3 | Step 12 |
| 11 | Picks an MCQ option, optionally with a why | Shows the answer and why each option fails; a wrong pick is saved for the notes and cards | 4.3 | Step 11, clips V3 |
| 12 | Selects text and runs Find connections, or Ask for a connection (typed) | Local BM25 index, then options with relation and reason | 4.1 | Step 13, demo scene 6 |
| 13 | Picks a connection, or Skip | Link on the anchor words inside the selection, else `([[Note]])` after it; Cmd+Z undoes | 4.1 | Step 13 |
| 14 | Writes a footnote | Nothing | 4.0 | Step 14 |
| 15 | Presses Finish reading | Agent lists the ideas; one recall card (Basic) due tomorrow; `anki-status: annotations-done` | 4.3a | Step 15, demo scene 8 |
| 16 | Reviews the recall card in Anki | Back shows the idea list with the reader's links marked | 4.3a | Demo scene 9 |
| 17 | Reviews term cards in Anki | Anki records grades | 4.4 | Demo scene 9 |
| 18 | Opens a source the next day | Reads Anki stats once per Anki day (4 am rollover); silent when Anki is closed | 4.3a | Step 18, demo scene 10 |
| 19 | Confirms or skips missed ideas | Up to 5, one at a time or as a checklist (V4); Confirm writes `[[term]]%%kind%%` and runs row 5 | 4.3a | Demo scene 10, clips V4 |
| 20 | Confirms a new-angle card for a weak note | Pushes one new card; the old card is untouched | 4.3a | Demo scene 10 |
| 21 | Reads the status line | Status bar or line above the note (V1): recall grade, 30-day retention (10+ reviews), ideas left only after Again or Hard | 4.3a | Demo scene 11, clips V1 |
| 22 | Opens the stats view | By source and by kind, after 10 reviews | 4.3a | Step 22 |
| 23 | Links to a note that already exists | Panel says so; no note, no cards | 4.0 | Step 9 |
| 24 | Uses a kind atomic.md lacks (`%%fact%%`) | Note saved with kind blank and needs-review, no cards; panel offers "Add fact to atomic.md" | 4.4a | Step 10 |
| 25 | Says yes to Add kind | Adds the value to atomic.md, sets the kind, pushes cards when the kind has card rules | 4.4a | Not run live |
| 26 | Asks a second question while one is answering | It waits as "Next"; a newer one replaces it | 4.3 | Step 12 |
| 27 | Presses Cancel on the busy line | Stops the agent call; nothing is written | UI rules | Not run live |
| 28 | Runs Refresh Anki stats | Reads stats now, ignoring the once-a-day rule | 4.3a | Step 18 |

## Settled by live testing

- Finished the source: a Finish reading button in the panel and a command.
- Status line: two versions, picked in settings (status bar, or a line above the note).
- Connection link: on the reader's words inside the selection when the agent names an anchor, else appended after the selection.
- A mark acts when the cursor leaves it, or right after its closing `%%`; a half-typed label waits.
