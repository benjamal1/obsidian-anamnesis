# Fileclass migration plan

**Date**: 2026-12-19
**Spec**: `docs/diagrams/fileclass-maps.html` (Part 2, data model). This plan holds the implementation steps that used to sit in the spec.

## What changes from today

1. **The fileClass list is the only record.** `type` and `subtype` repeated the class names, so they go away. `global` stays out of the list because Fileclass applies it to every note.
2. **`role` and `family` are parent classes.** Fill properties reads the choices from them, so the plugin keeps no list of its own. A new class becomes a choice once it extends its parent.
3. **A note can take several family classes.** Today one `subtype` allows one.
4. **Note kinds become classes that extend `note`:** atomic, synthesis, working, reference, index, quick-research, and braindump. `braindump` replaces the old `thoughts` subtype, because `thoughts` is now an Atomic kind. raw and output go away.
5. **New parents under `family`:** `material` holds `publication` (authors, published-on; webpage leaves authors optional), `talk` (speakers), and `media` (media-status, channel, and dates for youtube, podcast, and tiktok). `group` holds class, lab, and project.
6. **`meeting` adds `meeting-type` as free text.** `source` moves to global, so every note can have one.
7. **Fill properties writes through the Fileclass API.** `setValue` validates each value, and `validate` reports what is still wrong ([CLI & API](https://mdelobelle.github.io/fileclass/cli/)).

## How today's notes map to the new classes

For the test vault first. Fields keep their values. Extras such as Anki and autonotes stay after the family classes.

| Today: type + subtype | New fileClass list (before any extras) |
|---|---|
| note + class / meeting / seminar | note, class · note, meeting · note, seminar |
| note + youtube / podcast | note, youtube · note, podcast |
| note + paper / book | note, paper · note, book |
| note + atomic | atomic |
| note + synthesis, working, reference, index, quick-research | that class, such as synthesis |
| note + thoughts | braindump |
| note + raw / output | note (those classes go away) |
| transcript + youtube / class / meeting / seminar | transcript, youtube · transcript, class · … |
| reading + book / paper / article / webpage | reading, book · reading, paper · … |
| log, action | unchanged, out of scope |

## Open

- When should the test-vault changes go to the real vault? Removing "Refresh schema" from `entry.js` waits until then.
