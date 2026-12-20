# Anki card plan (2026-12-15)

Benjamin's ink: "You need a plan/skill for making good anki cards. I have done a lot of research on this... Refinement may be needed."

Decision: the packaged card skill is a new `anamnesis-cards` skill built from two of his existing pieces. The rule text starts from `~/agent-config/skills/active-teaching/references/cards.md` (it already pushes straight to Anki with no approval). The scripts come from `~/agent-config/skills/anki/scripts/` (`anki_connect.py`, `anki_push.py`, `anki_pull.py`, `anki_stats.py`, with tests). The vault `anki` skill and `cloze_store.py` are not packaged. Their CSV, SQLite and approval steps do not fit the new workflow. Their quality rules move into the new skill.

## What I found

| Piece | Path | Keep |
|---|---|---|
| Research 03, 08 (card rules, cards per kind, stable IDs, stats as signal) | `~/BJsObsidianVault/01 PROJECTS/LearningHowtoLearn/Research/03-How to Build Anki Cards That Teach.md`, `08-Writing Anki Cards for Understanding.md` | All card rules |
| Research 04 (stats audit, "a weak card is a diagnostic, not a verdict") | same folder, `04-Interactive Anki Review and Learning Analytics.md` | Weak-card rule |
| Research 05 (review of `auto-anki-cards`) | same folder, `05-Evaluation of Note-Taking and Anki Generation Agents.md` | Over-carding warning |
| Vault `anki` skill | `~/BJsObsidianVault/02 AREAS/Learning/.agents/skills/anki/` | Quality gate, purpose to mechanism to consequence check, qualifiers kept |
| active-teaching `cards.md` | `~/agent-config/skills/active-teaching/references/cards.md` | Base text: Anki HTML and MathJax rules, Extra rules, push steps |
| `anki` scripts | `~/agent-config/skills/anki/scripts/` | Push, pull with edit-conflict check, read-only stats |
| Self-improving cards spec | `~/Projects/active-teaching/.agents/state/specs/2026-11-18-spec-self-improving-anki-cards.md` | Later: learn from his Anki edits |
| Repo docs | `2026-12-01-human-vs-ai-roles.md` (c), `2026-12-15-anki-stats-for-recall.md` | Note vs card criteria; tags and stats rules |

## What the research already does well

- One `{{c1::}}` per card, gradeable in seconds; no yes/no prompts.
- Shape follows the demand: sentence Cloze (remember), `Why ...? {{c1::short answer}}` (understand), new case (apply), "what's wrong" (analyze).
- 2 to 3 angles per idea worth keeping; `Must mention` and `Common error` in Extra.
- Low counts per kind; stable ID `<note-slug>.<prompt-slug>` in the note's `anki-ids`.
- Stats point at cards to look at; they never change scheduling.

## What must change for Anamnesis

1. **Kinds.** Add rows for claim, argument and person. Drop fact and question rows (question is a Reader comment, not a kind).
2. **No confirm step, so the gate is code, not judgment.** `anki_push.py validate` must block a card that has: more than one deletion; a deletion with `{}`, `::` or `$`; a yes/no answer; a prompt over 30 words or an answer over 20; a `Why` card without `Must mention`; Extra that contains the answer; a missing source or kind tag; more cards for a note than its kind allows. Blocked cards are not pushed. The panel lists them with the reason. The agent also runs the five-question self-check from `cards.md` before validation.
3. **Push, not CSV.** AnkiConnect v6 through `anki_push.py`. No CSV, no SQLite ledger, no approve command.
4. **Tags.** Every card gets `anamnesis::src::<source-slug>`, `anamnesis::kind::<kind>` and `anki-id::<id>`. The recall card adds `anamnesis::recall`.
5. **Never change a started card.** Before any update, the push reads `cardsInfo`. If any card of the note has `reps > 0` or is not new, the update is refused and logged. Only never-reviewed cards may be reworded. The existing `mod` check (his own Anki edits win) stays.
6. **Source recall card.** One per source, note type Basic (not Cloze, because its back is a list). Front: "What do you remember from <Source>?" Back: the agent's idea list, his links marked. After adding, `setDueDate` with `days: "1!"`. Never deleted. `anki_push.py` needs Basic support for this one card.
7. **New angle for weak cards.** A card with 2+ lapses, or whose last review was Again, flags its atomic note. The agent offers one new card from a lens the note does not have yet (order: contrast, new case, cause, significance). He confirms it in the panel. The new card gets id `<note-slug>.<lens>-n`. The old card is never touched. No new card if the note already has its kind's maximum plus one.
8. **Anki formatting.** Math `\(...\)`, not `$...$`. Escape `<`, `>`, `&`.

## Cards per kind

Counts are maximums. Start at the low end.

| Kind | Card shapes | Count |
|---|---|---|
| definition | Term Cloze inside a context sentence; contrast with nearest neighbour; optional boundary case | 1 to 3 |
| claim | "What does <author> claim about X?" Cloze; one `Why ...?` per reason given; one new-case prediction or the claim's limit | 2 to 4 |
| argument | "What does <author> conclude from A and B?"; one card per load-bearing premise ("Why does the conclusion need B?"); one weak point or objection card | 2 to 3 |
| procedure | Next step or trigger condition per decision point; one "why this step exists" | 1 per decision point, max 4 |
| comparison | One per contrasting attribute | 2 |
| example | "X is an example of {{c1::Y}}" only when the example carries the idea | 0 to 1 |
| formula | Meaning of a symbol; direction ("if A rises, B {{c1::falls}}"); one assumption. Calculations never become cards | 1 to 3 |
| person | Contribution with role in the prompt ("<field> idea <person> is known for: {{c1::...}}"); never name-only | 1 to 2 |
| diagram | No card. The panel says "Image Occlusion recommended: occlude <labels>" | 0 |
| source recall | Basic card, due next day | 1 per source |

## Conflicts across his copies

- **Two `cloze_store.py` versions** (AE-T19). A (`~/agent-config/scripts/`, plus archive and `dev/potential/agent-config/` copies) claims GUID re-import "keeps its schedule" and has a frontmatter fallback. B (vault Learning `anki`, `teach-mastery`, `dev/potential/vault/`) calls that unverified and requires a template. `~/.cache/bj-workspace/` holds two older variants. Moot: neither is packaged.
- **Update rule.** active-teaching `anki_push.py` updates any existing id in place, review history or not. The `anki` copy skips existing ids and updates only after a pull, if he has not edited. Neither checks `reps`. Packaged rule: the `anki` copy plus the `reps` check. teach-mastery has a third `anki_push.py`.
- **ID storage.** Research 08 says first field; `cloze_store.py` says GUID column; both push scripts say `anki-id::` tag. Packaged: tag.
- **Approval.** Vault `anki` skill: never import, approve per batch. active-teaching and this project (OQ-9): push with no approval. Packaged: no approval, with the code gate above.
- **Math.** Vault `card-design.md` uses `$...$`; `cards.md` says Anki's MathJax needs `\(...\)`. Packaged: `\(...\)`.
- **Tags and fields.** `cloze_store.py` rejects `::` in tags and writes `Extra`; push scripts allow `::` and write `Back Extra`. Packaged: push.
- **Kinds.** Research 08 joins mechanism and claim and has no argument or person; earlier repo docs proposed fact and question rows. Packaged: the table above.

Later: the self-improving spec (S5, S6) learns rules from his Anki edits. Not in this build.
