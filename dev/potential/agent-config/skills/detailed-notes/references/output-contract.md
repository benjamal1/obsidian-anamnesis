# Output contract (version 1)

## units.json
Array of objects with these fields:

```json
{"id":"u000001","source_segment_ids":["s000001"],"start_ms":12000,"end_ms":19400,"kind":"mechanism","content":"GTP-binding recruits coat components","notes_section_id":"sec_001","status":"covered","flags":[]}
```

Timestamps are integer milliseconds from recording start or `null` if unavailable. Allowed statuses: `pending`, `covered`, `uncertain`, `superseded`, `excluded`. `excluded` is only for recognized noninstructional material with a reason in `flags`. Units must be in source order; a content-bearing unit should not be excluded for brevity.

## coverage.json
```json
{
  "schema_version": 1,
  "source_name": "lecture.vtt",
  "input_segments": 120,
  "processed_segments": 120,
  "audit_status": "partially_verified",
  "semantic_audit_completed": false,
  "excluded_ranges": [{"start_ms":0,"end_ms":3000,"reason":"intro music"}],
  "unresolved": ["formula at 00:12:33 uncertain"]
}
```

## handoff.json
```json
{
  "schema_version": 1,
  "source_name": "lecture.vtt",
  "sections": [
    {
      "id": "sec_001",
      "heading": "Coat recruitment",
      "source_unit_ids": ["u000001"],
      "start_ms": 12000,
      "end_ms": 19400,
      "notes_excerpt": "GTP-bound Sar1 initiates coat recruitment...",
      "visual_candidates": [
        {"reason":"multistep_spatial_process","priority":"medium","source_unit_ids":["u000001"]}
      ]
    }
  ]
}
```

Don't invent slide IDs, video frame IDs, or observed visuals in handoff. Keep candidate descriptions grounded in the transcript/notes. Other skills may append these later.

## notes.md
Scannable Markdown beginning with title/source metadata, sequential titled sections laid out per SKILL.md "Formatting for easy reading" (short paragraphs, bullets, numbered steps, tables, callouts, equations as needed), and (when relevant) "Open questions". Section IDs may be stored as HTML comments before headings, e.g. `<!-- section: sec_001; units: u000001-u000005; time_ms: 12000-19400 -->`. These are for drafting and auditing only. The delivered `notes.md` must not contain them; `handoff.json` keeps the mappings.
