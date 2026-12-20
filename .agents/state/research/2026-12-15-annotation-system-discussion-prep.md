# Annotation system: discussion prep (2026-12-15)

## Question

From `.agents/state/specs/2026-12-15-project-goal.md`:

1. "First feature needs to be annotation system. Must discuss: highlights vs hyperlinks or both; categories of annotations; rules per category. these form the connection to atomic notes which then form the connection to anki cards"
2. On 4.2: "I think this depends on the hyperlink type maybe? or a freeform one line gist? we need to discuss this"
3. On 4.4: "Not just facts and claims" and "Agent shouldnt have to wait for confirmation if our process before this is right. This should produce consistent card quality to where the user may only have to make slight edits to their cards within the app". On 2a: "Sometimes a user wont want to annotate. An agent can follow an annotation system to create potential highlights, but it cannot go thru the whole process of creating notes on its own"

## Short answer

- A highlight carries a category but no note target. An empty link carries a note target but no category.
- His vault has 8 atomic kinds; his brainstorm adds dates and people. The anki skill has a card shape for each kind except question and fact.
- Matuschak gets good LLM cards when a human picks the target and adds a one-word "angle". A category can be that angle.
- Own flashcards beat premade ones (d = 0.45). Supplied highlights still help reading (g = 0.44). Learners prefer the AI help that teaches less.
- The anki skill forbids import. A push script exists. AnkiConnect overwrites fields on update, so in-app edits survive a re-push only if the tool checks first.

## Findings

### Highlights vs links in Key A

| | Highlight `==🟡==` / `==🔵==` | Empty link `[[Concept\|his words]]` |
|---|---|---|
| Carries | Span, category by color (`GLOSSARY.md`) | Phrase, note name after rename |
| Lacks | Note target | Category; agent classifies kind (spec Rule 1) |
| Feeds now | Rule 4: Fact highlight to one Cloze (`2026-12-02-spec-live-anamnesis.md`) | Rule 2: atomic note from the sentence |
| FPCV03 | 12 highlights, no notes; kept apart from links | 13 links, 13 notes, 24 cards planned by kind (`dev/examples/exemplar-1/BREAKDOWN.md`) |

The atomic step needs one idea, a kind, the source sentence, the heading and optionally a gist (`2026-12-01-rename-and-atomic-patterns.md` §5, §6). The card step needs one target, an angle, a kind to pick a shape, a stable ID and a source (`card-design.md`).

### Candidate categories

| Category | Reader marks | Note kind | Card shapes (`card-design.md`) | Gist natural? | Found in |
|---|---|---|---|---|---|
| Claim | Author's assertion | claim | 2 to 4: why per causal link, new-case prediction | Yes: restate or "why" | Key A, `atomic.md` |
| Fact | Date, person, name, number | `fact` (proposed) | No row; audit proposes 1 Cloze | Weak [inference] | Key A, Brainstorm, old key |
| Definition | Term | definition | 1 to 3: term Cloze, contrast | Yes: paraphrase | `atomic.md`, old key |
| Procedure | Steps | procedure | 1 per decision point | Partly: goal or trigger | `atomic.md` |
| Comparison | Two things contrasted | comparison | 2, one per attribute | Yes: "key difference" | `atomic.md` |
| Example | Concrete case | example | 0 to 1 | Yes: "example of ___" | `atomic.md`, old key |
| Formula | Equation | formula | 1 to 3; calculation to practice | Yes: meaning in words (FPCV03 `q-3`) | `atomic.md` |
| Diagram | Figure | diagram | 0; Image Occlusion by user | Partly | `atomic.md` |
| Question | Own gap `[^q-1]` | question | No row; 0 until answered | Already his words | `atomic.md`, Key A |

Kinds and gaps: `2026-12-01-atomic-fileclass-audit.md` §1, §4. Old key: `2026-12-01-active-reading-annotation.md`. Published keys use 4 to 7 marks, and 5 to 6 color schemes get dropped (`2026-12-01-annotation-keys-survey.md`, entries 11, 14). For conceptual cards Matuschak lists lenses: attributes, similarities, parts and wholes, causes and effects, significance ([guide](https://andymatuschak.org/prompts/)).

### Gist

| Finding | Source |
|---|---|
| Generating beats reading, d = 0.40 | [Bertsch 2007](https://link.springer.com/article/10.3758/BF03193441) |
| Text generation g = 0.41; best when it adds processes the text does not prompt | [Schindler and Richter 2023](https://link.springer.com/article/10.1007/s10648-023-09758-w) |
| How constrained the generation is changes the effect | [McCurdy 2020](https://doi.org/10.3758/s13423-020-01762-3) |
| Learner paraphrased definitions were 71% complete | [Pan 2023](https://sc-pan.github.io/pdf/PZIZQ_2022.pdf) |

### Agent-proposed highlights

| Finding | Source |
|---|---|
| Supplied highlights g = 0.44. Learner-made: memory 0.36, comprehension 0.20 (n.s.). Rereading highlights -0.06 | [Ponce 2022](https://link.springer.com/article/10.1007/s10648-021-09654-1) |
| No main effect of either; quality of learner picks predicted outcomes | [Mason 2024](https://onlinelibrary.wiley.com/doi/10.1111/jcal.12903) |
| A 150-word highlight cap beat unlimited and none (N = 127) | [Joshi and Vogel 2024](https://nikhitajoshi.ca/constrained-highlighting) |
| Own flashcards beat premade: memory d = 0.45, application d = 0.29, even copy-pasted | [Pan 2023](https://doi.org/10.1037/mac0000083) |
| Notes beat chatbot at 3 days; with both, a quarter copied it; students preferred it | [Kreijkes 2026](https://doi.org/10.1016/j.compedu.2025.105514) (via [summary](https://edtechdev.github.io/aied/articles/kreijkes-llm-note-taking-reading-comprehension-2026)) |
| People over-accept AI picks; deciding first reduced it but was rated least | [Buçinca 2021](https://arxiv.org/abs/2102.09692) |
| Start-up cost: without forcing, "I will not do it" | `2026-12-01-human-vs-ai-roles.md` H5 |

### Skipping card confirmation

| Fact | Source |
|---|---|
| Skill: CSV drafts, never import, approval separate, GUID re-import unverified | `~/BJsObsidianVault/02 AREAS/Learning/.agents/skills/anki/references/publishing-and-review.md` |
| Push script: tags `anki-id::<id>`, updates matches, never deletes; live run unverified | `~/BJsObsidianVault/02 AREAS/TeachingDocs/.agents/skills/teach-mastery/scripts/anki_push.py`; inventory REV-3 |
| Duplicate check: first field, deck scope; a reworded card passes | [AnkiConnect](https://github.com/FooSoft/anki-connect/blob/master/API_LEGACY.md) |
| `updateNoteFields` overwrites; `notesModTime` gives last edit; `updateNote` tags replace the set | same |
| CSV import updates in place, keeps scheduling | [Anki manual](https://docs.ankiweb.net/importing/text-files.html) |
| LLM cards usable "usually on the first try" given human targets, principles, angle, context; weak on complex concepts | [Matuschak](https://notes.andymatuschak.org/zJRDpsHzhrx87XxabV5jqXg) |
| Gate: gradeable in seconds, one target, prerequisites visible, practice routed | `card-design.md` |
| Wozniak: understand first, minimum information, avoid sets | [20 rules](https://www.supermemo.com/en/blog/twenty-rules-of-formulating-knowledge) |
| Over-carding is the usual LLM failure; no card pushed yet | roles file C1; BREAKDOWN §3 |

## What this means for the spec

- **Main mark:** highlight, link, or both? Does one imply the other? Needs: first table; his 4.1 comment.
- **Categories:** which, and how many? Needs: category table, 4 to 7 norm, highlight cap.
- **Form:** color, label, or agent-classified? Needs: 6 native colors, angle hints.
- **Notes:** does every category make a note? FPCV03 made notes only from links.
- **Gist:** required, optional or none, per category? Needs: gist table, copying rate.
- **Agent highlights:** when, how marked, where they stop? Needs: anchoring rows; survey OQ5.
- **Auto-push:** what must hold upstream, and which skill rules change?
- **Re-push after in-app edits:** overwrite, skip, or ask? Needs: `notesModTime`.
- **Deck:** OQ-10.

## Sources

- [Bertsch 2007](https://link.springer.com/article/10.3758/BF03193441); [Schindler and Richter 2023](https://link.springer.com/article/10.1007/s10648-023-09758-w); [McCurdy 2020](https://doi.org/10.3758/s13423-020-01762-3)
- [Pan 2023](https://doi.org/10.1037/mac0000083); [Ponce 2022](https://link.springer.com/article/10.1007/s10648-021-09654-1); [Mason 2024](https://onlinelibrary.wiley.com/doi/10.1111/jcal.12903); [Joshi and Vogel 2024](https://doi.org/10.1145/3613904.3642314)
- [Kreijkes 2026](https://doi.org/10.1016/j.compedu.2025.105514); [Buçinca 2021](https://arxiv.org/abs/2102.09692)
- Matuschak: [guide](https://andymatuschak.org/prompts/), [targets](https://notes.andymatuschak.org/zPZqDQquq8TAxRVqCQTkxkq), [angles](https://notes.andymatuschak.org/zRQJZytpQme5JHS83MSboQ4); [Wozniak](https://www.supermemo.com/en/blog/twenty-rules-of-formulating-knowledge)
- [AnkiConnect API](https://github.com/FooSoft/anki-connect/blob/master/API_LEGACY.md); [Anki manual](https://docs.ankiweb.net/importing/text-files.html)
