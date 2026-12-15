---
name: detailed-notes
description: Reconstruct detailed, chronological, play-by-play educational notes from lecture transcripts, captions, interviews, or timestamped recordings. Use when the user asks for exhaustive lecture notes, faithful teaching-style explanations, transcript-to-notes conversion, or notes that preserve every substantive concept rather than summarizing. Produces traceable source-unit coverage and optional handoffs for slide/video alignment.
---

# Detailed Notes

## Mission
Turn the *entire* spoken instructional sequence into a readable, standalone teaching document. **Reconstruct, do not summarize.** Preserve each distinct definition, claim, mechanism, equation, derivation, example, comparison, caveat, correction, question-and-answer, and instructor emphasis in the order encountered. Remove filler and verbatim repetition, never substantive content.

This skill is the **base layer**. Do not create slides, flashcards, takeaways, task lists, or supplemental teaching material unless explicitly requested or supplied by a downstream extension. Pass a stable evidence/section manifest to those extensions.

## Non-negotiable writing contract

- **Teach directly:** write as a textbook author or instructor. E.g., "ATP hydrolysis changes the motor protein's conformation," not "the lecturer says ATP is important" or "as shown on the slide." No source-reporting narration in the instructional body: avoid "the speaker said," "the professor explains," "as seen in the slide," "the lecture covers," "the transcript mentions," and variants.
- **Complete, chronological, substantive:** every unique instructional unit must appear somewhere in the notes. Do not reorder across topic boundaries without an explicit, documented reason. Intra-topic rewriting for clarity is allowed.
- **Standalone:** define terms, explain antecedents and mechanisms, preserve contextual details; notes must work without opening the recording.
- **No unsupported additions:** clarify only what is entailed by the source; label external explanations as additions *only if the user requests enrichment*. If source is unclear, mark the uncertainty or create an unresolved-item entry; never silently guess.
- **Provenance without passive prose:** attach timestamps/unit IDs to section metadata or optional footers, **not** as lecturer-centered sentences.
- **Do not fake determinism:** the pipeline, schema, ordering, and audit are reproducible; LLM-generated wording is not necessarily byte-identical on repeated runs.

## Inputs and defaults

Required: a readable transcript (TXT, SRT, VTT, or supplied text) or a YouTube URL. If it is only other audio/video, transcribe with an available tool first; do not pretend speech was recovered if it was not. Preserve original transcript and original timestamps.

Default output: `notes.md`, `units.json`, `coverage.json`, and `handoff.json`. If no timestamp exists, maintain sequential cue IDs and set `start_ms`/`end_ms` to null. If working in chat without filesystem access, present the notes and compact coverage report directly and state what could not be saved.

Before starting, read `references/coverage-policy.md` and `references/output-contract.md`; use `assets/notes-template.md` as the output model. Normalize the source to `segments.json` with the script that matches it:

- **YouTube URL:** `uvx --with youtube-transcript-api python -I scripts/fetch_youtube_transcript.py URL --out segments.json`.
- **SRT/VTT file:** `python3 -I scripts/prepare_transcript.py input.vtt --out segments.json`.

## Workflow — execute in this order

### 1. Establish source inventory
1. Record source name, input type, timestamp availability, and full coverage span. Identify any missing/corrupt passages.
2. Normalize timestamped transcript to ordered segments. **Keep the raw transcript unchanged.** Use the matching script from "Inputs and defaults" when possible; for plain text, use paragraph or natural utterance boundaries and avoid invented timestamps.
3. Partition into contiguous processing windows of approximately **3–7 minutes** or **1,000–2,000 spoken words**, preferring pauses/topic boundaries; use a small context overlap between windows. Overlap is context only—each source unit receives a single canonical owner window. Do not omit trailing fragments.

### 2. Make an atomic instructional-unit ledger BEFORE writing prose
For **every window**, read the complete source and identify each distinct substantive instruction. Assign stable IDs (`u000001`, ...), in chronological order. Store at least: `id`, `source_segment_ids`, `start_ms`, `end_ms`, `kind`, `content`, `notes_section_id` (initially null), `status` (`pending`), and `flags`. Supported `kind`: `definition`, `claim`, `mechanism`, `sequence`, `example`, `derivation`, `equation`, `comparison`, `exception`, `qualification`, `question`, `answer`, `emphasis`, `correction`, `other`.

Split compound passages into independently checkable units. Keep numeric values, directions, conditions, caveats, counterexamples, analogies, and mathematical symbols. Repeated restatements of the *same* fact can be consolidated, but reference **all** source segment IDs. Questions are captured with their answers; if no answer, record the open question. Corrections supersede earlier incorrect statements but retain a ledger trace (`superseded` plus corrected-by ID).

Do not turn filler, logistics, or irrelevant interruptions into instructional units unless the user requests them. Log these as intentionally excluded ranges in `coverage.json`.

### 3. Write sequential teaching notes from the ledger
1. Draft in source order, window by window; maintain clear headings keyed to `sec_001`, `sec_002`, ...
2. Convert each atomic unit into explanation, not transcript paraphrase. Preserve examples at their point of introduction and show causal/stepwise reasoning rather than listing keywords.
3. Group closely related units, but **never merge away a meaningful distinction**. Lay them out per "Formatting for easy reading" below.
4. Attach machine-readable source mappings (IDs/time intervals) in `handoff.json`. While drafting, you may add section provenance comments (`<!-- section: ... -->`) to the Markdown to aid the audit; step 6 removes them. Keep main instructional prose independent of the lecture source.
5. When text refers to a visual that isn't available, explain the spoken content as far as supported and flag `visual_needed` on the relevant unit/section. Do not write "see slide" filler or invent diagram contents.

### Formatting for easy reading

The reader has ADHD and skims. Change the **shape** of the notes, never the **amount**: every unit still appears, in order, at full detail.

Pick the shape that fits each group of units. These are tools, not a fixed layout:

- **Short paragraphs:** at most 3 sentences, one idea each. Use prose only where reasoning must flow.
- **Bullets** for parallel points, lists of examples, pros and cons, or gains and losses. Start a bullet with a **bold label:** when items share a pattern.
- **Numbered lists** for sequences, causal chains, feedback loops, procedures, and derivation steps.
- **Tables** when 2+ items share the same attributes, such as comparisons, rules, or definitions side by side.
- **H3 subheadings** that name the idea, so a section can be scanned by headings alone. Split any section with more than about 4 blocks.
- **Bold** each key term on first use. Use `==highlight==` for the one or two central claims in a section, no more.
- **Obsidian callouts** to set content apart: `[!important]` for core definitions or claims, `[!example]` for extended examples, `[!info]` for context or setup, `[!warning]` for source gaps. Use them where they help, not in every section.
- Put uncertain or unrecoverable details in short parentheticals, not long hedged sentences.

Vary the shapes to match the content. Do not force every section into the same template, and do not add structure that carries no information.

### 4. Run a two-pass completeness audit
**Pass A: Coverage accounting.** Every canonical instructional unit must map to ≥1 note section/paragraph and have status `covered`, `uncertain`, or `superseded`; none may remain `pending`. Each status except `superseded` requires `notes_section_id`. Record deliberate noninstructional exclusions. Use `python scripts/audit_coverage.py units.json --coverage coverage.json` for mechanical checks if files exist.

**Pass B: Semantic fidelity.** Reread the original source **in order**, paired with the notes, window by window. For each unit inspect: (i) is the whole idea represented, (ii) is its meaning/qualification preserved, (iii) did an unsupported claim appear, (iv) is its chronology correct? Explicitly check numbers, equations, negation, exceptions, conditional statements, corrections, and examples. Fix notes and ledger, then repeat. A script cannot perform this semantic check.

**Do not declare complete when source gaps remain** or semantic review has not occurred. Report `verified`, `partially_verified`, or `unverified` accurately.

### 5. Prepare the handoff, without performing later skills
Create `handoff.json` conforming to `references/output-contract.md` with section IDs, time ranges, source units, content excerpts, and candidate visual needs. This enables a later slide matcher to look at *only* relevant sections and original transcript intervals. Do not launch video inspection by default.

### 6. Strip provenance comments from the delivered note
After the audit and handoff are complete, remove every `<!-- section: ... -->` comment from the final notes, including any copy written to a vault. Confirm that `handoff.json` still holds the section-to-unit mappings first. Then confirm with a search that no `<!-- section:` lines remain.

## Completion criteria
- All input segments/windows processed exactly once as owner, with context overlap handled.
- Every substantive unit assigned a disposition; unresolved items explicitly surfaced.
- Notes are chronologically faithful, detailed, and readable standalone.
- Notes follow "Formatting for easy reading": no wall-of-text paragraphs.
- No passive lecturer/slide-reporting language in instructional prose.
- Evidence mappings and any visual candidates are exported.
- The delivered notes contain no `<!-- section: ... -->` provenance comments.
- Coverage reported honestly; automated checks are **necessary but insufficient** to prove completeness.

## Example invocation
"Use detailed-notes on this timestamped lecture transcript. Preserve each mechanism, example, exception, and derivation in order. Produce detailed standalone teaching notes, a coverage ledger, and visual handoff; don't add takeaways or flashcards."
