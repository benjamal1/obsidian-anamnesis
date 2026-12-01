# Exemplar 1: FPCV03 Image Formation Using Lenses

Files:
- `source-annotated.md`: the annotated source (also in the test vault under `02 AREAS/YoutubeCourses/ImageProcessingCVNotes/`).
- `Atomic/`: 13 atomic notes (also in the test vault under `Atomic/`).
- Original text is untouched. Only marks were added.

Totals: 5 yellow claims, 7 blue facts, 13 empty links (renamed), 3 footnotes.

## Why this source

- FPCV03 had 0 `==` marks and 11 plain `[[` links in the vault copy (checked all FPCV notes; FPCV02 to FPCV19 are all unannotated).
- 1,580 words, 14 text paragraphs. Long enough to show every kind, short enough to review in one sitting.
- Self-contained teaching text: definitions, formulas, procedures, one cause-and-effect chain (aperture to blur). FPCV01 is already partly marked and too short. FPCV02 (2,193 words) is too long for a first example.

## Key used

- `==🟡..==` claim. `==🔵..==` fact or something to remember. `[[Concept|his words]]` empty link renamed. `[^q-1]` question footnote (agent placeholders, labeled `(agent placeholder)`; these are normally yours).
- At most one highlight per paragraph. Paragraphs with no mark are either setup, an example, or a derivation (see "Left out").

## 1. Annotations

### Highlights

| Passage (shortened) | Mark | Reason |
|---|---|---|
| The lens performs perspective projection just as the pinhole does | 🟡 | The paragraph's thesis. A claim you can test: lens geometry equals pinhole geometry. |
| $P_i$ is where $P_o$ is focused behind the lens | 🔵 | Defines what "focused" means. You need it for every later paragraph. |
| in any lens system there is a single plane in the scene that is perfectly focused | 🔵 | A fact to remember. It sets up plane of focus and blur. |
| $f$ will be equal to $i$ | 🔵 | The one result the measurement trick depends on. |
| the refractive index is significantly greater than that of air | 🔵 | The detail that explains why glass or plastic bends light. |
| magnification is defined as the image height divided by the object height | 🔵 | The definition. The formula note builds on it. |
| the magnification of the complete system is the magnification due to $L_1$ multiplied by that of $L_2$ | 🟡 | A claim (product rule) with a reason behind it. |
| diaphragm | 🔵 | Small term to remember: it is the part that sets the aperture. |
| as the aperture goes from open to closed, the f-number increases while the diameter decreases | 🔵 | Direction of change. Easy to get backwards. |
| Any object that lies outside of this plane will be out of focus | 🟡 | The cost of using a lens. A claim that leads into blur. |
| The larger the lens aperture, the more blur ... outside the plane of focus | 🟡 | The paragraph's takeaway. A claim with a causal link. |
| In each case, we are changing the object distance and/or the image distance ... | 🟡 | Explains why all three refocus options work. |

### Empty links (before rename, then after)

| Phrase (display text) | Renamed to | Why this phrase |
|---|---|---|
| gather significantly more light | `Lens-LightGathering` | The reason lenses are used at all. A claim, so the phrase is a whole clause. |
| focal length | `FocalLength-Lens` | Core term. Suffix because focal length also exists for mirrors and cameras. |
| Gaussian lens law | `GaussianLensLaw` | Named formula; used everywhere after this. |
| plane of focus | `PlaneFocus-Lens` | Core term. "of" dropped per the filename rule. |
| distant light source | `FocalLength-Measurement` | The phrase that points to a procedure. |
| two main factors | `FocalLength-Determinants` | Stands in for "refractive index and lens shape". |
| magnification | `Magnification-Lens` | Core term. Suffix to tell it from image-magnification in software. |
| zooming | `Lens-Zooming` | Named process. |
| aperture | `Aperture-Lens` | Core term. |
| f-number | `FNumber-Lens` | Core term and formula. |
| blur circle | `BlurCircle` | Core term. Specific enough alone. |
| inversely proportional to the f-number of the lens | `BlurCircle-ApertureSize` | The relationship as a claim. |
| move the image plane away from the lens, move the lens itself, or move both ... | `Lens-Refocusing` | The three options as a procedure. |

### Footnotes (agent placeholders)

| Where | Footnote | Reason |
|---|---|---|
| Lens center plays the pinhole | `[^q-1]` which ray does not bend? | The text states it without a why. A real reader gap. |
| "zooming" | `[^q-2]` why does magnification change if distances stay fixed? | Sounds contradictory until you see each lens's own factor. |
| blur proportional to $f^2/N$ | `[^q-3]` plain-words meaning | Marks the derivation you skipped and asks for the meaning instead. |

## 2. Atomic notes

| Note | Kind | Why this note |
|---|---|---|
| `Lens-LightGathering` | claim | Why lenses exist. Has a reason and a cost. |
| `FocalLength-Lens` | definition | Core term used by 6 other notes. |
| `GaussianLensLaw` | formula | Central relation. Includes meaning, limit case, and one check. |
| `PlaneFocus-Lens` | definition | Needed for blur and refocusing. |
| `FocalLength-Measurement` | procedure | Three steps plus a why. |
| `FocalLength-Determinants` | claim | Two factors and how each acts. |
| `Magnification-Lens` | formula | $m = h_i/h_o = i/o$ with the similar-triangle reason. |
| `Lens-Zooming` | claim | Product rule and its consequence. |
| `Aperture-Lens` | definition | Core term. |
| `FNumber-Lens` | formula | $N = f/D$, direction of change. |
| `BlurCircle` | definition | Core term. |
| `BlurCircle-ApertureSize` | claim | Causal link: wider aperture, more blur. |
| `Lens-Refocusing` | procedure | Three options, one rule behind them. |

Each note has `source` set to `[[FPCV03-ImageFormationLenses]]`, a Related line, and a Source link. Frontmatter follows the audit schema.

## 3. Anki cards (draft plan, per card-per-kind table)

Total 24 cards. No cards written; this is the plan the card agent would follow.

| Note (kind) | Cards | Shape |
|---|---|---|
| `Lens-LightGathering` (claim) | 2 | Why is a lens image brighter than a pinhole image? / New case: what stays the same between lens and pinhole geometry? |
| `FocalLength-Lens` (definition) | 1 | Cloze: a lens's {{c1::focal length}} measures how strongly it bends light. |
| `GaussianLensLaw` (formula) | 2 | Cloze the relation's meaning; direction card: as $o \to \infty$, $i \to$ {{c1::$f$}}. Calculation goes to practice set (50 mm, 300 mm). |
| `PlaneFocus-Lens` (definition) | 1 | Definition cloze. |
| `FocalLength-Measurement` (procedure) | 2 | What do you aim at? / Why does the image distance equal $f$ then? |
| `FocalLength-Determinants` (claim) | 2 | The two factors. / Why do glass and plastic bend light? |
| `Magnification-Lens` (formula) | 2 | Meaning of $m$. / Why $i/o$ (similar triangles). |
| `Lens-Zooming` (claim) | 3 | Product rule. / What is fixed while zooming? / New case with $m_1 = 2$, $m_2 = 0.5$. |
| `Aperture-Lens` (definition) | 1 | Definition cloze. |
| `FNumber-Lens` (formula) | 2 | $N = $ {{c1::$f/D$}}. / Closing the aperture raises or lowers $N$? |
| `BlurCircle` (definition) | 1 | Definition cloze. |
| `BlurCircle-ApertureSize` (claim) | 3 | Why more blur with wider aperture. / Link to $N$. / New case: stopping down to a pinhole. |
| `Lens-Refocusing` (procedure) | 2 | The three options. / Why do they all work (change $o$ and/or $i$)? |

## 4. Left out

| Item | Why |
|---|---|
| Blur circle derivation (the $i'$, $o'$ algebra and $b = \frac{f^2}{N}\left|\frac{o-o'}{o'(o-f)}\right|$) | Heavy algebra, and a calculation. Better as a practice set than an atomic note. Footnote `q-3` asks for the plain-words meaning instead. |
| The 50 mm / 300 mm example | Example, not a concept. Put in `GaussianLensLaw` as a check. |
| Pinhole-model paragraph (center of lens as pinhole) | Covered inside `Lens-LightGathering`; avoided a second note for the same idea. |
| Slide images | Diagrams. Candidates for Image Occlusion, not notes. |
| The `[1]` markers in the source text | Source citation numbers, not footnotes; left alone. |
| Paragraphs with no highlight (pinhole-model, worked examples, derivations, multi-lens setup) | Setup, example, or derivation; links or footnotes carry them. Keeps to one mark per paragraph at most. |

## 5. Decisions for Benjamin

1. **Filenames**: `Concept-Context` (hyphen-separated, PascalCase). I added a `-Lens` suffix when the term could be ambiguous. `PlaneFocus-Lens` is awkward because "of" is dropped; maybe `FocusPlane-Lens`.
2. **Title and H1**: the vault standards say `title` is kebab-case and H1 is a normal title. Your `Image formation.md` example is plain text with no H1. I followed the standards.
3. **Display text vs. clause links**: three links wrap whole clauses (`Lens-LightGathering`, `BlurCircle-ApertureSize`, `Lens-Refocusing`). Check the long links read fine in the source.
4. **Highlights inside links**: none overlap. Where a claim and a link shared a sentence I put the link on the key term and the highlight on the claim, or the other way.
5. **Source arithmetic error**: the source says $f = 15$ mm, $N = 1.8$ gives $D = 27.8$ mm. $15 / 1.8 = 8.3$ mm. I wrote 8.3 in `FNumber-Lens`. (27.8 is 50 / 1.8.) Check the video.
6. **Tags**: I gave notes `anki` plus `image-processing`, as in your example.
7. **Not set**: `status` of source note and `anki-status` were left as they were. Update after you review.
