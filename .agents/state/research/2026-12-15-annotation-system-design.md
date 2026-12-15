# Annotation system design: term-like vs passage-like marks (2026-12-15)

His ink: "Question should not be a kind. What about nuanced kinds like argument, main idea, etc.? -> maybe these should just be highlights?" and "Do research to figure out a good system". Builds on `2026-12-15-annotation-system-discussion-prep.md`, `2026-12-01-annotation-keys-survey.md` and FPCV03.

## Short answer

- Published keys circle words and underline sentences. Adler names three levels: terms, propositions, arguments.
- A claim can be a named note if its title is a sentence, as Matuschak's are. Main idea and argument depend on one source's sentence order.
- In FPCV03 all 5 claim highlights repeat ideas that link notes already turn into cards.
- Highlighting helps most when capped or paired with a second activity. No study tests learner-chosen highlight categories.

## 1. Term-like vs passage-like

Test: could the idea be named by a phrase that recurs in other sources? [inference, from Matuschak]

| Idea | Type | Published handling |
|---|---|---|
| Definition, term, person, date, formula | Term | Circle (Adler, AVID, UNC); orange in Zotero schemes |
| Procedure, diagram | Term, named by goal or subject | Rare in keys |
| Claim | Either | AVID underline; Zotero yellow; Matuschak titles notes as claims ([titles](https://notes.andymatuschak.org/Evergreen_note_titles_are_like_APIs)) |
| Main idea, thesis | Passage | Adler star (top 10 to 20); Cornell bottom summary |
| Argument | Passage | Adler margin numbers; Hunter "number the arguments"; Toulmin, argument maps |
| Evidence, example | Passage | AVID underline; UNC "*"; Hunter "EX" |

Adler: "arguments... in the connection of sentences" ([ch. 9 rules](https://pabloernesto.github.io/2022/03/28/summary-adler-book.html)). Matuschak: notes by concept, "rather than by author, book" ([source](https://notes.andymatuschak.org/Evergreen_notes_should_be_concept-oriented)). Ahrens (2017): literature notes "very short, be extremely selective, and use your own words" ([summary](https://zettelkasten.de/posts/concepts-sohnke-ahrens-explained)). Hypothesis and Readwise use one highlight color plus tags; Hypothesis suggests tagging "by what they're doing" ([source](https://web.hypothes.is/blog/everything-you-can-do-with-the-hypothesis-lms-app-as-of-october-2026/)).

## 2. What a passage highlight could become

| Output | Example | Limit |
|---|---|---|
| Claim plus evidence card | "What does the lecture claim about aperture and blur, and why?" | Wozniak: avoid sets ([20 rules](https://www.supermemo.com/en/blog/twenty-rules-of-formulating-knowledge)); `card-design.md`: gradeable in seconds |
| Claim note, sentence title | `Wider aperture means more blur` | One title per claim |
| Source summary | 3 to 5 lines atop the source note | Learners pick weak main points ([Spirgel 2016](https://eric.ed.gov/?id=EJ1090979)) |
| Recall answer key | Agent hides marks, asks "main point of section 3?" | See `2026-12-15-remember-without-annotations.md` |
| Bookmark only | Nothing generated | Rereading highlights g = -0.06 |

FPCV03: the 🟡 highlights (lines 28, 58, 78, 82, 102) map onto `Lens-LightGathering`, `Lens-Zooming`, `PlaneFocus-Lens`, `BlurCircle-ApertureSize`, `Lens-Refocusing`, each with a why-card (`BREAKDOWN.md` §3). The lecture has no thesis or opposing view, so it cannot test argument marks.

## 3. Role vs plain highlighting

| Finding | Source |
|---|---|
| Learner highlights g = 0.36; trained 1.02; plus second activity 0.82 (few studies) | [Ponce 2022](https://link.springer.com/article/10.1007/s10648-021-09654-1) |
| 150-word cap (~10%): 14.3 vs 12.1 unlimited vs 10.5 none, n = 127; 4.8 vs 13.7 words per highlight | [Joshi and Vogel 2024](https://nikhitajoshi.ca/papers/constrained-highlighting.pdf) |
| Designer signaling: retention g = 0.53 | [Schneider 2018](https://www.learntechlib.org/p/204443/) |
| Text-structure teaching g = 0.95; 1 or 2 structures beat more (K-12) | [Pyle 2017](https://doi.org/10.1002/rrq.179) |
| Toulmin training helped most with warrants | [von der Mühlen 2019](https://link.springer.com/article/10.1007/s11251-018-9471-3) |
| Heavy argument-mapping practice: 0.78 SD (unpublished thesis) | Alvarez-Ortiz 2007 via [Dwyer 2012](https://eprints.teachingandlearning.ie/id/eprint/4011/1/Dwyer%20et%20al%202012.pdf) |

FPCV03 highlights total about 150 of 1,616 words.

## 4. Mark count and cost

| Finding | Source |
|---|---|
| Working memory holds about 4 chunks | [Cowan 2001](https://doi.org/10.1017/S0140525X01003922) |
| Keys use 4 to 7 marks; 5 to 6 color schemes reported dropped | survey entries 11, 14 |
| Adult ADHD set shifting d = 0.65 | [Boonstra 2005](https://pubmed.ncbi.nlm.nih.gov/16116936) |
| Inattention predicted switch costs only without a visible cue | [Arabacı 2020](https://link.springer.com/article/10.1007/s00426-019-01214-1) |

## 5. Candidate systems

Term kinds: definition, formula, procedure, comparison, diagram, example, fact (proposed). Question is a comment, not a kind, in all three.

### A. Links carry kinds, one plain highlight

| Mark | Kind | Reader types | Becomes |
|---|---|---|---|
| `[[term]]%%kind%%` | term kinds, claim | selects; confirms kind | atomic note, cards by kind |
| `==main point==` | none | at most 1 per section | summary line; recall key; no card |
| `%% question %%` | none | question | agent answers inline |

### B. Links plus two role highlights

| Mark | Kind | Reader types | Becomes |
|---|---|---|---|
| `[[term]]%%kind%%` | term kinds | selects; confirms | atomic note, cards |
| `==🟡 ==` | claim, main idea | selects | card front, one per section; summary line |
| `==🟢 ==` | evidence, example | selects | card back |
| `%% because %%` | optional warrant | one line | card answer in his words |
| `%% question %%` | none | question | agent answers |

### C. Everything is a link

| Mark | Kind | Reader types | Becomes |
|---|---|---|---|
| `[[term]]%%kind%%` | term kinds | selects; confirms | atomic note, cards |
| `[[clause]]%%claim%%` | claim | selects; approves sentence title | claim note, 2 to 4 cards |
| `[[thesis]]%%argument%%` | main idea, argument | selects | source-bound note linking claims; 0 to 1 cards |
| `%% question %%` | none | question | agent answers |

### Tradeoffs

| | A | B | C |
|---|---|---|---|
| Marks to tell apart | 3 | 5 | 2, more labels |
| Choices per highlight | select | select, then claim or evidence | none |
| Passage cards | none | 1 per section | via claim notes |
| Second activity for passages | recall prompt | card plus warrant | naming |
| FPCV03 | as built | 🟡 duplicates claim notes | as built |
| Argument readings | thesis only | claim and support kept | every argument named |

None of the three is tested as a whole system.
