---
name: seminar-transcript-notes
description: "Turn seminar, talk, guest lecture, journal club, or presentation transcripts into structured seminar notes for the user's Obsidian vault. Use when a transcript is clearly a seminar or talk rather than a lab meeting or course lecture."
disable-model-invocation: false
---

# Seminar Transcript Notes

Use this skill when the transcript is a seminar, invited talk, presentation, guest speaker event, journal club, or similar one-way presentation with light Q&A.

## First Step

Read:

- [references/seminar-notes-prompt.md](references/seminar-notes-prompt.md)
- `/Users/benjaminjamal/.codex/skills/meeting-transcript-pipeline/references/note_formats.md`

## Placement

Default destination:

- `/Users/benjaminjamal/Library/Mobile Documents/iCloud~md~obsidian/Documents/BJ's Vault/Meetings`

This matches the user's current vault convention for seminar-like notes unless the user later defines a dedicated seminar folder.

## Routing Rules

- If the transcript is mostly discussion with assignments and decisions, use the meeting skill instead.
- If the transcript is a course lecture, use the class prompt in the meeting-transcript-pipeline skill instead.
- If the transcript is a personal memo, to-do capture, or instructions dump, use the `other-transcript-triage` skill instead.

## Writing Rules

- Emphasize the speaker's main ideas, methods, claims, examples, and takeaways.
- Preserve useful Q&A when it adds substance.
- Use a teaching-oriented structure similar to high-quality seminar notes already in the vault.
- Do not force meeting-style action items unless the transcript actually contains them.
- Never paste the raw seminar transcript into the vault note; keep raw transcript content in the transcript folder only.
