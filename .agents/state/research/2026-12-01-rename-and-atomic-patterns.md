# How Benjamin links and renames: patterns mined from the vault

Source: `~/BJsObsidianVault` (read only), 2006 `.md` notes, skipping `.obsidian/`, `.trash/`, `.git/`. `04 ARCHIVE` was scanned and counted but not used for rules. Counts come from a Python regex pass (`[[Target|display]]`, image embeds `![[...]]` excluded, frontmatter excluded). Basename resolution is case-insensitive across all files.

## 1. Counts

| Measure | Count |
|---|---|
| Non-embed wikilinks | 4,620 |
| Aliased links, display differs from target, not a size alias | 1,373 |
| ...in `02 AREAS` | 1,141 |
| ...in `04 ARCHIVE` | 202 |
| ...in `00 INBOX` | 19 |
| ...in `03 RESOURCES` / `.agents` / `01 PROJECTS` / root | 4 / 3 / 1 / 3 |
| Aliased, kebab-case lowercase target (agent-generated ENGN2912B atomics) | 787 (786 resolve) |
| Aliased, target is a `.pdf` filename (agent-generated ENGN2912B lessons) | 346 |
| Aliased, vault-path target (`Folder/Note`) | 180 |
| Aliased, PascalCase target (hand style) | 20 |
| Hand-renamed candidates (PascalCase target, display is prose) | 23 (some overlap; see below) |
| Unique unresolved (empty) link targets | 342 |
| Unresolved link occurrences | 989 |

Unresolved occurrences by top folder: `02 AREAS` 445, `04 ARCHIVE` 319, `01 PROJECTS` 149, `00 INBOX` 34, `03 RESOURCES` 22, `.agents` 12, `Sorted` 6, root 2. Most of the large unresolved targets are agent noise: ENGN2912B `.pdf` names (about 350 occurrences), YouTube video titles, `Note Name` / `Filename` placeholders in skills, `_overview` paths in the archive wiki.

**Real hand-renamed links in the vault: 12 distinct links, 9 distinct targets, all from Nov 2026.** Benjamin has barely started this workflow, so the vault gives a thin but real sample. Everything else aliased is agent output (kebab-case `term|Sentence`) or path/Obsidian-rename plumbing.

### Template / agent aliases (exclude from rules)
- `[[version-control-system|Version control system]]`, `[[vscode-is-not-the-compiler|VSCode does not compile code itself]]`: teach-agent atomics. Lowercase kebab filename, display is the sentence or term. 786 of 787 resolve to real atomic files (55 live in `02 AREAS/TeachingDocs/ENGN2912B/atomic`, median filename 20 chars, max 41).
- `[[100526-ENGN2912B-PhasesOfTranslation.pdf|claim that assembly emitted...]]`: lesson-to-PDF provenance links.
- `[[Filename|Normal Title]]`, `[[Note Name]]`: documentation examples in `.agents/skills`.
- `[[04 ARCHIVE/Wiki/Topics/Lighting Correction/_overview|Lighting Correction]]`: old LLM wiki.

## 2. Hand-renamed links (the real signal)

Style test: PascalCase (optionally hyphenated) target, ordinary prose display. Target existence: "none" means no file in the vault, so the link is still empty.

| # | Display text | Target | Sentence (trimmed) | Source note | Target exists? | atomic / kind |
|---|---|---|---|---|---|---|
| 1 | `limitation` | `LimitationofPinholeCameras` | "To address this [[...\|limitation]], we use lenses." | `FPCV01-ImageFormationOverview` | no | none |
| 2 | `each point in the scene now projects onto a single point in the image` | `PinholePurpose-ImageFormation` | "We see that [[...\|each point ... image]]. For instance, there is a single ray..." | `FPCV02-PinholePerspectiveProjection` | no | none |
| 3 | `Friction` | `Friction-AsDesingingFrictionDefinesIt` (typo "Desinging" is in the filename) | "[[...\|Friction]] is an essential ingredient that makes up our humanness" | `Clippings/DesigningFriction-MaurerWouters` | no | none |
| 4 | `Haroon Sheikh` | `HaroonSeikhIdeasOnInteractionsWithTech` (surname typo too) | "Philosopher [[...\|Haroon Sheikh]] explains that digital technology turns our interactions with things into interactions with..." | same | no | none |
| 5 | `Miriam Rasch` | `MiriamRasch-RemovalofFriction-DesigningFriction` | "Philosopher [[...\|Miriam Rasch]] argues that complete removal of friction means standing still." | same | no | none |
| 6 | `Discomfort` | `DiscomfortInDesignedExperiences-DesigningFriction` | "==[[...\|Discomfort]] allows us to experience boundaries both physically and mentally==" | same | no | none |
| 7 | `Instant gratification` | `InstantGratificationInTech-DesigningFriction` | "[[...\|Instant gratification]] is what digital technology currently optimizes for." | same | no | none |
| 8 | `fulfillment in the non-positive` | `FullfillmentintheNonPositive-DesigningFriction` (typo "Fullfillment") | "Acknowledge the [[...\|fulfillment in the non-positive]]." | same | no | none |
| 9 | `Avoiding Boredom Vs Being Bored` | `AvoidingVsBeingBored-DesigningFriction` | `[^1]: [[...\|Avoiding Boredom Vs Being Bored]]` (footnote, not inline) | same | no | none |
| 10 | `profession` | `Profession-AsDefinedByBiesta` | "a **[[...\|profession]]** is a practice where you take theoretical knowledge and apply it unreflectively" | `AutoNotes/03-Notes/111726-educ1485` | no | none |
| 11 | `mammogram` | `Mammography` | "They saw 'something' on her [[Mammography\|mammogram]]." | `Empathy The Human Connection to Patient Care` | no | none |
| 12 | `transplant` | `Heart Transplantation` | "The long wait of [[Heart Transplantation\|transplant]] candidates." | same | no | none |
| 13 | `Do-Not-Resuscitate` | `Do-Not-Resuscitate Order` | "A [[...\|Do-Not-Resuscitate]] order and end-of-life decisions." | same | no | none |

Rows 1-2 are the two examples already known. Rows 11-13 use a different style (Title Case spaces, the normal term, display is the inflected form in the sentence), which is plain Obsidian aliasing, not the PascalCase-hyphen convention. Rows 3-9 come from one reading clipping and are the richest sample.

Existing-target links that look hand-renamed but are not concept renames:

| Display | Target | Note |
|---|---|---|
| `"Health is Membership,"` | `HealthisMembership-Berry` | Points to a real source note (`03 RESOURCES/Reading`, `subtype: article`, not atomic). Name = Title-Author. |
| `"Designing Friction."` | `DesigningFriction-MaurerWouters` | Real source note (the clipping itself). Name = Title-Authors. |
| `knowledge is situated`, `"heathy"` | `HealthisMembership-Berry` | Both look like accidental links to the Berry reading, not a concept rename (the Brown/Collins/Duguid sentence is about situated cognition). Treat as noise; do not use as few-shot. |

Zero target notes of any hand-renamed link exist yet with `subtype: atomic` or `kind`. No empty hand-renamed link has been converted into an atomic note.

### Plain empty links (not renamed) in Benjamin's own notes
`[[geometric relation]]`, `[[photometric relation]]`, `[[pinhole camera]]`, `[[pinhole]]`, `[[effective focal length]]` in the FPCV notes. Also `[[Empathy]]`, `[[Biostatistics]]`, `[[Epidemiology]]`, `[[Neuroscience]]`, `[[Psychology]]`, `[[Informed Consent]]`, `[[Chronic Pain]]`. So the starting state of an empty link is usually lowercase/Title Case with spaces (the phrase as typed), and the rename step is what he does later by hand.

## 3. Existing atomic notes (what the target ends up looking like)

Atomic notes in the vault: about 100, of them 55 current in `ENGN2912B/atomic` (agent-made), 9 in `00 INBOX`, 8 in `03 RESOURCES/Atomic Notes` (older, free-form names), rest archived. `kind` values seen in Benjamin's INBOX ones: `definition` (LASSO, Heavy Tailed Distribution, LatinRootforDoctor, SocraticQuestioning, austerity, Image formation), `documentation` (du, rsync). Not in the schema's list, so note it. FDRCorrection has empty `kind` and `source`.

Hand-made atomic filenames in `00 INBOX` (pure term, no context): `LASSO`, `FDRCorrection`, `LatinRootforDoctor`, `SocraticQuestioning`, `Heavy Tailed Distribution`, `Image formation`, `austerity`. Note `LatinRootforDoctor` keeps "for" (an exception to word dropping) and `FDRCorrection` is acronym + noun.

Image formation (`00 INBOX/Image formation.md`): `source` is `[[FPCV01-ImageFormationOverview]]`, body is one sentence, "Projection of a three-dimensional (3D) scene onto a two-dimensional (2D) plane". So a context-free term needs no hyphen.

## 4. Derived rules

### When the name is just the term (no context)
- The phrase is a standalone concept that means the same thing in every source: `Image formation`, `LASSO`, `SocraticQuestioning`, `HeavyTailedDistribution`. Benjamin's own atomic notes are named this way.
- Plain proper-noun-like terms (`Mammography`, `Heart Transplantation`) keep the dictionary name.

### When the name adds context (the pattern that matters)
The display text is a pronoun-like or vague word whose meaning depends on the sentence. Benjamin names the target for what it means there:

| Display (vague) | Target (resolved) | What got added |
|---|---|---|
| `limitation` | `LimitationofPinholeCameras` | The referent (limitation of what), joined with "of" (no hyphen). |
| `Friction` | `Friction-AsDesingingFrictionDefinesIt` | A sense qualifier: "friction as this source defines it". |
| `profession` | `Profession-AsDefinedByBiesta` | A sense qualifier: "as the author defines it". |
| `Discomfort`, `Instant gratification` | `...-DesigningFriction` | Source/topic tag after the hyphen. |
| a full sentence | `PinholePurpose-ImageFormation` | A short label of the claim: **what it is** (`PinholePurpose`) then **topic it lives under** (`ImageFormation`). |

So the display text is not a filename seed in two cases: a vague single word, and a whole clause or sentence (rename by compressing the clause's point).

### Hyphen pattern
Observed shape: `Concept-Context`.
- Part 1 (before first hyphen) is the thing: `PinholePurpose`, `Friction`, `Profession`, `Discomfort...`, `MiriamRasch`.
- Part 2 (after) is the scope: the topic (`ImageFormation`), the source note's short title (`DesigningFriction`), or a "how it's defined" tag (`AsDefinedByBiesta`, `AsDesingingFrictionDefinesIt`).
- Three parts appear once: `MiriamRasch-RemovalofFriction-DesigningFriction` = person - the idea attributed to them - source. This is "who-what-where".
- Source-note naming uses `Title-Author` (`HealthisMembership-Berry`, `DesigningFriction-MaurerWouters`), so the hyphen is also "this thing, from that origin". Context suffix equals source or topic in 6 of 8 hyphenated names; in the other two it is an `As...` qualifier.
- Hyphen is not used when the context is a plain modifier: `LimitationofPinholeCameras` has none.

### Word dropping and case
- Small words are mostly dropped (`AvoidingVsBeingBored`, `RemovalofFriction` keeps "of" in lowercase; `FullfillmentintheNonPositive` keeps "in the"; `LimitationofPinholeCameras` keeps "of"). In the 8 hand-made context names, 5 keep a small word (of/in/the/Vs), lowercase and joined without a hyphen. So his real behavior is "condense and PascalCase, small words often lowercase-fused, not always dropped". The skill rule (drop small words) is the target; do not penalize a kept "of".
- Display text is never changed (stays in his words, including case and quotes).
- Filename has no spaces. Hand-typed names contain typos (`Desinging`, `Seikh`, `Fullfillment`), so never copy-correct a typo into a new name; generate clean spellings.
- Capitals: PascalCase every content word; hyphen followed by a capital. Acronyms stay upper (`FDRCorrection`).

### Length
Hand-renamed names: 26 to 49 characters (`LimitationofPinholeCameras` 26, `PinholePurpose-ImageFormation` 29, `Profession-AsDefinedByBiesta` 28, `AvoidingVsBeingBored-DesigningFriction` 38, `MiriamRasch-RemovalofFriction-DesigningFriction` 47, `FullfillmentintheNonPositive-DesigningFriction` 46). Agent kebab names median 20, max 41. Recommended cap for the rename agent: 3 to 6 content words, up to about 45 characters, two parts at most unless a person is involved.

### Which form to choose (decision list for the agent)
1. Display text is a complete concept noun phrase that is meaningful without the sentence ("pinhole camera", "Image formation") -> PascalCase it, no hyphen.
2. Display text is a vague word or pronoun-like reference ("limitation", "this", "it", "the problem", "profession" in a contested sense) -> rewrite with the referent: `LimitationofPinholeCameras`.
3. Display text is a full clause (a claim) -> compress to a short claim label, then `-Topic`.
4. The term is likely to collide with the same word in another source or sense ("Friction", "Discomfort") -> add `-SourceShort` or `-AsDefinedByAuthor`.
5. Person or named idea -> `Person-Idea-Source` (the source is the Source note's short title).

## 5. Implications for the rename agent prompt

Context to send per empty link (the display text alone is not enough in rows 1, 2, 3, 5, 10):
- The display text (exact; never modify).
- The full sentence containing the link, plus the previous and next sentence.
- The nearest heading(s) (the topic: `ImageFormation` came from the note title and `FPCV01` heading).
- Source note filename (short title becomes the hyphen part) and its `title`/H1.
- Existing filenames in the vault (so it can reuse a name or avoid collision) and the list of other empty links in the same note (to keep naming consistent, e.g. all `-DesigningFriction`).
- Whether the link is inside a `==🟡==` or `==🔵==` highlight, or a footnote (footnote links like row 9 should reuse the label of the footnote text).
- Output format: JSON `{display, target, reason, context_added: bool}`; do not rewrite display text.

Few-shot examples to use (all real): rows 1, 2, 5, 6, 7, 10 above, plus the term-only `Image formation` (no context) and `Heavy Tailed Distribution` as a negative example for "do not add context". Skip the typo names and the Berry mislinks; clean the spelling in few-shot copies (`Friction-AsDesigningFrictionDefinesIt`).

Hard rules to state in the prompt: PascalCase; hyphen only between thing and scope; max about 45 chars; no spaces or punctuation; do not repeat the display text inside the name when it adds nothing; do not append a source suffix when the term is a standalone concept; return the original display text unchanged so the final link is `[[Target|his words]]`.

## 6. Implications for atomic-note creation

When the filename carries context, the note must hold the same context in its body, because the file will be read without the source sentence:
- `title`: kebab-case of the target (`pinhole-purpose-image-formation`), H1: readable title ("Pinhole purpose in image formation").
- First line = definition or claim stated so it stands alone, resolving the vague display text. For `LimitationofPinholeCameras`: "A pinhole camera gathers too little light, so its images are not clear." Do not leave "limitation" as the sentence.
- `kind`: `claim` for rows 2, 5, 6, 7, 10 style (full or arguable statements); `definition` for rows 1, 3 and for plain terms; `example` or `procedure` when the sentence shows one. Benjamin's existing notes use `definition` for everything, so default to `claim` only when the display text is a full proposition.
- `source`: `[[SourceNote]]` the link came from (as in `Image formation`).
- Keep the original display wording as an alias or a "How it was said" line (so the link still reads naturally and Anki can quote him): `aliases: [limitation]` or one quoted line under the definition.
- Hyphen scope part goes in the body as one line: "Context: DesigningFriction". If scope is `AsDefinedByX`, state "As defined by X:" before the definition.
- Never create notes for typo'd names; create the clean name and fix the link in the same pass.
- Card per kind: use the existing `human-vs-ai-roles` section (c); for context-bearing names, put the context in the card prompt (front side), because the card stands alone ("In pinhole cameras, what is the limitation?").

## Caveats
- Sample is small (12 hand-renamed links, one clipping gives 7). Rules on word dropping rest on about 9 names; treat them as soft.
- "Target exists" was resolved by basename; none of the hand-renamed concept targets exist yet. A rename agent that creates them is the first producer of these notes.
- The vault is changing quickly; counts reflect the state on 2026-12-01.
