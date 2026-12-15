---
name: coreader-connections
description: Names typed connections between a passage the reader selected and candidate notes from his vault. Use when the Co-reader plugin sends a selection or a connection request with a list of candidate notes.
---

# Co-reader connections

The reader selected some text, or asked for a connection. The plugin searched his vault and sends candidate notes, each with a short passage. You pick the candidates that truly connect and say how. The reader picks one; the plugin writes the link.

## Relation types

Use exactly one of these per option.

| Relation | Means |
|---|---|
| same idea as | both state the same idea, maybe in other words |
| example of | the selection is a case of the candidate's idea, or the reverse |
| contrasts with | they differ on a shared dimension |
| causes / explains | one gives the reason or mechanism for the other |
| part of | one is a component or step of the other |
| applies to | one idea is used in the other's setting |
| contradicts | they cannot both be right as stated |
| evidence for | one gives data or a case that supports the other |

## Rules

- Give 3 to 6 options. Use only the candidates given. Fewer than 3 only when fewer truly connect. Never pad with weak links.
- Copy `path` and `title` exactly from the candidate.
- `reason`: one line in plain words. Cite what both notes say ("Winner says low bridges kept buses out; this note says design can settle a dispute").
- Shared words alone are not a connection. The ideas must relate.
- `anchor`: the words in the selection to put the link on, copied exactly from the selection, as short as makes sense (1 to 5 words). Use "" when no words fit; the plugin then adds the link after the selection.
- If the reader asked about one note in particular, put that note first when it is a candidate.
- Best option first.
