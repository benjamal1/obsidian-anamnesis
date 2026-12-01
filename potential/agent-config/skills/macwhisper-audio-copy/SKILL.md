---
name: macwhisper-audio-copy
description: "Copy the unique combined MacWhisper audio for an existing transcript note into Obsidian’s Memos folder and set the note’s `source` link. Use when asked to attach or restore a combined audio memo by transcript filename."
disable-model-invocation: true
---

# Copy MacWhisper combined audio

1. Take the existing transcript note path (absolute or vault-relative; `.md` may be omitted). Use only its basename as the MacWhisper lookup key; the full path identifies which note receives the link. Never read the note body.
2. Read `$PI_CODING_AGENT_DIR/macwhisper-note-properties.local.json` for the read-only database path, vault name/root, and Obsidian CLI. The audio directory is `ExternalMedia/` beside the configured database. The destination folder is `03 RESOURCES/AutoNotes/01-Memos/`.
3. Run the script's isolated check, then preview the exact match:
   ```sh
   python3 scripts/copy_macwhisper_audio.py --self-test
   python3 scripts/copy_macwhisper_audio.py --dry-run "03 RESOURCES/AutoNotes/00-Inbox/macwhisper-export/070126-silab-cv-meeting"
   ```
   The script matches an active session by exact normalized title/filename fields, requires one match, and requires exactly one `mergedMultitrack` M4A linked to a session marked as merged. It never chooses a component track. Review the reported source, note, and destination before the actual run; if any match is missing or ambiguous, stop.
4. Run the same command without `--dry-run`. The script checks the note's `source` property through Obsidian CLI before writing. It copies the merged M4A to `<basename>.m4a` without overwriting; an existing identical file is an idempotent no-op, while a different file or conflicting nonblank `source` property stops the run. It verifies the source/destination SHA-256, sets `source` to the scalar wikilink `[[<basename>.m4a]]` using `property:set`, and reads the property back through the CLI.
5. Report the matched session ID, source and destination paths, hashes, and property read-back. The original MacWhisper file remains in place; this workflow copies, not moves or deletes it.

The script uses only Python's standard library and never reads transcript text or modifies MacWhisper's database or media. Its `--self-test` uses only a temporary SQLite database and temporary audio file.
