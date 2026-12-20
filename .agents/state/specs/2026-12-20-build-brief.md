# Build brief: Anamnesis, full app build

**Date**: 2026-12-20
**Status**: Ready for handoff. Builder: `agy` with the pstack harness.
**Author**: Benjamin Jamal, AI-assisted
**Source of truth**: `docs/diagrams/fileclass-maps.html` (user flow 1a to 1f, data model 2, open questions). Terms: `GLOSSARY.md`.

## Start

In the repo root, with pstack loaded:

```
/poteto-mode
/interrogate docs/diagrams/fileclass-maps.html and this brief, then report gaps before building.
/figure-it-out Build Anamnesis per .agents/state/specs/2026-12-20-build-brief.md.
```

Log every judgment call with `show-me-your-work` in the existing `.agents/state/build/decisions.tsv` (`.agents/state/build/log.sh` appends a row).

## Intent

Build the whole app the spec describes, in the test vault `dev/aieduc-testvault/`, so Benjamin can use it for one full reading: open a source, fill properties, mark and link, pause to understand in a chat, find connections, wrap up, and review in Anki.

## What is built and what is not

Checked against the code on 2026-12-20.

| Area | Spec | Code today | Gap |
|---|---|---|---|
| Agent runtime | 1a, 1d: the app runs its own omp with its own folder (`PI_CODING_AGENT_DIR`), Mnemopi memory with defaults, skills from `obsidian-plugin/skills/` | `src/agent/run.ts` spawns the omp at the `ompPath` setting | Own omp instance, own folder, Mnemopi |
| Link marker | 1c: `[[term]]^{kind}`; kind picker; Later writes `^{null}`; kind shows as a superscript | `src/core/marks.ts` parses `[[term]]%%kind%%` | New marker, picker, Later, rendering. Storage of the kind is open question 2 |
| Atomic note titles | `skills/librarian/SKILL.md`, "Atomic note titles" | The model writes the whole title; `filenameFromTitle()` builds the filename | Model fills the parts; code assembles each kind's pattern (question ends with `?`, procedure starts "How to", example is "case as concept", comparison is "A vs B") and rejects the author's name as work context except for argument and person. Decided 2026-12-20 |
| Formula notes | 1c | Built: `src/core/figure.ts`, tutor writes the context | None |
| Diagram notes | 1c | Not built | Mark an image embed (open question 3); send the image to the model (omp `@image`); reuse `figure.ts` |
| Understand chat | 1d: a question mark opens a popup chat per passage under one resource cap; explain first; teaching commands `/check-understanding`, `/example`, `/simpler`, `/feynman` (bundled `feynman-technique`, answers in the chat); `/save` makes an Atomic note | `src/flows/questions.ts` answers in the side panel | Popup windows, cap, commands, `/save` |
| Fill properties | 1b, data model 2 | `src/flows/source.ts` `fillSourceProperties` through the Fileclass API | Move to the role and family classes after the migration (`.agents/state/plans/2026-12-19-fileclass-migration-plan.md`); `atomicFrontmatter()` still writes pre-migration fields |
| Connections | 1e | `src/flows/connections.ts`, `src/connect/bm25.ts` | Check against 1e |
| Wrap-up and Anki | 1f, with its two tables | Cards are drafted when a note is created (`src/flows/marks.ts`); per-kind card limits in `src/core/kinds.ts` and `src/anki/gate.ts`; next-day recall card in `src/flows/recall.ts`; weak card at 2 lapses | Draft at Finish reading, only from notes he wrote in; remove per-kind limits (also the table in `skills/card-writer/SKILL.md`); one judge pass; one list, kept by default; Memorize and Revisit decks and presets; Revisit gate; the recall card becomes the reading's Revisit card; misses list writes the new marker |
| Kinds | `thoughts` is an Atomic kind | Present | Note class `thoughts` becomes `braindump` in the migration |

## Important decisions

| Decision | Why |
|---|---|
| The model writes words; code does deterministic work: filenames, title patterns, note layout, copying formulas and images, checking quotes | The model slipped on every mechanical rule tested (session 2026-12-19) |
| Four subagents, each a skill in `obsidian-plugin/skills/`: `tutor`, `librarian`, `card-writer`, `connection-finder` | Names say the job. The recall skill was folded into `card-writer` on 2026-12-20 |
| The name is Anamnesis everywhere. Deck root `Anamnesis::`, tag `anamnesis` | Benjamin, 2026-12-20: "no coreader anywhere anymore" |
| Memory is omp's Mnemopi with its defaults. No custom memory | Benjamin |
| Anki decisions are closed | `.agents/state/research/2026-12-19-anki-notes-and-suggestions.md`, sections 4 to 6 |
| Every Fileclass claim names its page in the [Fileclass docs](https://mdelobelle.github.io/fileclass/) | Repo `AGENTS.md` |

## Ask Benjamin first

- The three open questions at the end of the spec.
- Running the Fileclass migration in the test vault.
- Moving or deleting cards in his Anki that carry the old `coreader` tag or sit in the old `Co-reader` deck. The guard no longer treats them as the app's cards.
- Anything in his real vault `~/BJsObsidianVault`.

Decide everything else that is reversible, and log it.

## Constraints

- Feature branches only, conventional commits, no AI attribution. Push and open a PR for finished work; never merge or force-push.
- Checks, from `obsidian-plugin/`: `bun run check`, `bun test`, `bun run build`. Install and reload in the isolated Obsidian with `scripts/install.ts` and `scripts/ob.ts` (data dir `/tmp/ob-anamnesis`, CDP port 9333).
- Spawn omp with `stdin: "ignore"`. With stdin left open it hangs in `readPipedInput`.
- Test models: `fastModel` `anthropic/claude-haiku-5-5`, `strongModel` `anthropic/claude-sonnet-5`.
- UI work: `adhd-design`, `obsidian-plugin-ux`, pstack `principle-experience-first`.
- Update the spec page and `GLOSSARY.md` when behavior or a term changes. Append to `docs/PROCESS-LOG.md` at the end of each session (rules in `AGENTS.md`).

## Success criteria

- [ ] Every step and branch in spec 1a to 1f runs in the test vault, checked with a script or a live run, not by reading code.
- [ ] Atomic note titles pass the code pattern checks for all ten kinds on the Winner 1980 and FPCV03 sources.
- [ ] Cards reach the `Anamnesis` deck in his Anki, Memorize and Revisit in their own presets, and no card outside the `anamnesis` tag changes.
- [ ] `bun run check` and `bun test` pass, and the build is installed in the test vault.
- [ ] The decision log lists every judgment call.

## References

- Spec: `docs/diagrams/fileclass-maps.html` (generator: `/tmp/fcreview/gen_app4.py`, on this machine only)
- Journey map: `.agents/state/specs/2026-12-15-journey-map.md`
- Anki decisions: `.agents/state/research/2026-12-19-anki-notes-and-suggestions.md`
- Migration plan: `.agents/state/plans/2026-12-19-fileclass-migration-plan.md`
- Earlier brief: `.agents/state/specs/2026-12-15-build-brief.md`
