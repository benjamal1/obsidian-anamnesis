---
name: macwhisper-transcript-properties
description: "Match a MacWhisper transcript to its database session, extract available metadata and speaker statistics, and optionally populate only the matching Obsidian properties."
disable-model-invocation: true
---

# MacWhisper transcript metadata

**Internal skill — configured for Benjamin’s local MacWhisper database and Obsidian vault.**

## Run

1. **Load config.** Read `$PI_CODING_AGENT_DIR/macwhisper-note-properties.local.json` for the database, vault, Obsidian CLI, title-prefix rules, and timestamp units. If missing or incomplete, ask for the values; offer to write this private config. Config supplies local values but cannot relax the matching or no-overwrite rules.

2. **Choose the target.** For an existing note, use its vault-relative `.md` path; read only its Obsidian properties with `properties path=... format=json`, never its body. For a direct database check with no note, pass the exact title or filename stem to the bundled script with `--title`. The script is read-only in both modes; title-only mode does not inspect or change Obsidian properties.

3. **Extract.** Run `scripts/extract_metadata.py` with the note path or `--title`. It reads active MacWhisper session rows only (`dateDeleted IS NULL`); do not add deleted-record recovery. Matching prefers an explicit session ID property, otherwise exact normalized title across `userChosenTitle`, `aiTitle`, `originalFilename`, and linked library-record titles. Apply configured prefix rules. If duplicate exact matches remain, use a date only when it selects exactly one; otherwise stop. Never fuzzy-match or choose by list order.

   Use the returned `field_sources` for every value. The extractor resolves known alternate sources (notably linked meeting/system-audio duration) and returns null when no source contains a value. For diarization, it reports the raw session ID, resolved checkpoint, and model-notice source; it fills the property only when one checkpoint resolves uniquely. Null means missing; do not infer it from unrelated dates or another session. Confirm the returned record ID/title and warnings. It does not emit transcript text.

4. **Update only when asked.** Fill only requested, blank properties using Obsidian CLI `property:set` with the documented types. Preserve matching values. If a nonblank value conflicts, stop and ask before overwriting. Never change unrelated properties or MacWhisper data.

5. **Verify.** Read updated properties back through Obsidian CLI; check values and types. Do not read the note body.

## Property mapping

| Obsidian property (type) | Source / calculation |
|---|---|
| `transcription-model` (text) | `session.modelIdentifer` exactly as stored |
| `engine` (text) | `session.modelEngine` |
| `duration` (text) | `session.playbackDuration`, falling back to linked meeting/system-audio `duration`; formatted `MM:SS` or `HH:MM:SS` |
| `diarization-model` (text) | Resolve the exact checkpoint from local model metadata linked by `session.speakerRecognitionModel`; preserve the raw ID in JSON provenance. Leave the property blank if the checkpoint cannot be uniquely resolved. |
| `speaker-count` (number) | Distinct linked speaker IDs, falling back to transcript-line speaker IDs |
| `speakers` (list) | Linked speaker names in first-utterance order |
| `speaker-stats` (list) | One entry per speaker in `<speaker>-.45-100` form: `.45` is 45% of attributed speaking time; `100` is WPM. Keep share to three fractional digits and WPM to one decimal when needed, trimming trailing zeros. No word counts or seconds. |
| `transcribe-time` (text) | `session.timeTakenToTranscribe`, formatted `MM:SS` or `HH:MM:SS` |
| `transcribe-speed-xrealtime` (number) | Effective recording duration divided by `timeTakenToTranscribe`, rounded to two decimals |

`field_sources` records the source and whether a value was present. Speaker words/times come from `transcriptline.wordsJson`; names come from session-speaker links, with transcript-line IDs as fallback. Word timestamps are milliseconds; recording and transcription durations are seconds. Validate timestamp scale against recording duration and union overlapping intervals within each speaker. If word timing is incomplete, segment-based timing is marked as an estimate; if no usable timing exists, leave speaking time/WPM blank.

`speaking_time_percent` is the speaker’s speaking time divided by the sum of speaker-attributed speaking times; simultaneous speakers can overlap. The JSON retains timing basis for audit, but the `speaker-stats` property contains only time-share fraction and WPM.

## Boundaries

Do not read or print transcript bodies. Do not export or transcribe audio, create notes, insert templates, move files, or update/delete MacWhisper records. The extractor’s `--self-test` runs without accessing user data.
