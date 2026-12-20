# Anki stats for recall (2026-12-15)

Benjamin's ask: "The agent can easily see Anki stats. Card + overall. Do research then add to plan."
Decision (delegated): yes. The agent reads Anki stats through AnkiConnect. Stats tell it **how well** he recalled, and which cards he keeps failing. They cannot tell it **which idea** he forgot on the source recall card, because Anki stores only the button he pressed. So the plugin turns a weak grade into suggested links he confirms.

## What AnkiConnect really has (checked in the docs)

Source: [AnkiConnect legacy API](https://github.com/FooSoft/anki-connect/blob/master/API_LEGACY.md) (mirror of [git.foosoft.net/alex/anki-connect](https://git.foosoft.net/alex/anki-connect)). Use the legacy endpoint, version 6. It is stable and supported. A newer [v1 API](https://github.com/FooSoft/anki-connect/blob/master/API_V1.md) exists but is not needed.

| Need | Action | Notes |
|---|---|---|
| Card stats | `cardsInfo` | Not `getCardsInfo`. Returns `reps`, `lapses`, `interval`, `factor` (ease), `due`, `queue`. A `fields` list trims the reply. |
| Every review | `getReviewsOfCards` | Per card: `ease` 1 Again, 2 Hard, 3 Good, 4 Easy; `ivl`; `type`; time. |
| Deck history | `cardReviews(deck, startID)` | All reviews after a review ID. |
| Find cards | `findCards(query)` | [Anki search](https://docs.ankiweb.net/searching.html): `rated:1:1` (Again today), `prop:lapses>3`, `prop:reps<10`, `is:new`, `tag:`, `deck:`. |
| Overall | `getNumCardsReviewedByDay`, `getNumCardsReviewedToday` | Review counts only. |
| Not useful | `getDeckStats` (due counts only), `getCollectionStatsHTML` (one HTML page for the whole collection) | No retention per source. |
| Due tomorrow | `setDueDate(cards, days)` | Exists. Added Nov 2024 ([docs](https://github.com/FooSoft/anki-connect/blob/master/API_LEGACY.md#setduedate)). `days: "1!"` = due tomorrow, interval 1 day. Works on new cards. |

The open item in 4.3a ("whether AnkiConnect can set the recall card due the next day") is closed: yes.

## Setup that makes stats usable

Every pushed card gets tags: `anamnesis::src::<source-slug>` and `anamnesis::kind::<kind>`. The recall card also gets `anamnesis::recall`. Then one `findCards` query returns the cards of any source or kind. The recall card stays in Anki after use. Deleting it would erase its history.

## Card-level rules

1. **Recall card graded Again or Hard.** The panel lists the source's unlinked ideas (from the hidden idea list). He taps Confirm or Skip on each. Confirm writes `[[term]]%%kind%%` into the source note and pushes a term card. Good or Easy: nothing to do.
2. **Recall card not reviewed and overdue.** One nudge line: "Recall for <Source> is waiting in Anki."
3. **Weak term card:** `lapses >= 2`, or last review was Again. The atomic note gets a "weak" flag. The agent offers one new card from another angle (an example or a contrast), which he confirms. It never edits the old card (Rule 4).
4. **Never recalled:** `reps = 0` after 7 days. Listed, not flagged; he may have not opened Anki.

## Overall stats

- **Per-source retention:** share of review-type answers (not learning, manual or rescheduled) that were Hard, Good or Easy, last 30 days. Anki's own "true retention" counts the same way.
- **Per-kind retention:** same, grouped by kind tag. Shows which kinds (term, claim, argument...) he forgets.
- Shown only after 10 reviews, so small numbers do not mislead.
- Reviews per day from `getNumCardsReviewedByDay`, as a small strip.

## When it reads, and what he sees

- **When:** on Obsidian start and when he opens a source note, at most once per Anki day. Query: `tag:anamnesis rated:N`, where N = days since the last check. Anki closed: silent, retry next time. No background timer; Anki is often closed.
- **Panel, top:** "To do" lines from rules 1 to 3, each one tap.
- **Source note:** one line, e.g. "Recall: Hard (Dec 16). Retention 82% (24 reviews). 3 ideas to check."
- **Stats view:** a table of sources and kinds with retention, on demand only.

## Limits

- One grade per recall card. "Hard" cannot say which idea was missed; the confirm step fills that gap with his judgment.
- Retention per source needs weeks of reviews before it means much.
