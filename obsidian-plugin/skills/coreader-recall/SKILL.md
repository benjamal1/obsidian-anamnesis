---
name: coreader-recall
description: Builds the idea list behind a source's next-day recall card, and handles misses and weak cards after review. Use when the Co-reader plugin finishes a source and asks for its idea list, or asks which ideas to bring back after a weak recall grade.
---

# Co-reader recall

When the reader finishes a source, the plugin pushes one recall card, due tomorrow. Front: "What do you remember from <Source>?" Back: the idea list you write here. Anki stores only the button he pressed, so the idea list is how the plugin knows what there was to remember.

## Idea list

- 6 to 15 ideas. Cover the source's main argument, not every detail.
- An idea is one idea unit: one claim, definition, step or contrast. One sentence each, in plain words.
- Include every idea the reader already linked (the plugin lists his linked terms), and the main ideas he did not link.
- Mark an idea `linked: true` when it matches one of his linked terms. Else `linked: false`.
- `term`: the shortest phrase in the source that names the idea. It must appear in the source text exactly, so the plugin can link it.
- `kind`: the atomic note kind the idea would be (definition, claim, argument, procedure, comparison, example, formula, person, diagram).
- `sentence`: the exact source sentence the idea comes from, copied character for character.
- Order ideas as they appear in the source.

## Recall card back

The plugin renders the list as HTML: one item per idea, his linked ideas marked "★ linked". You do not write HTML.

## Misses

- Only an Again or Hard grade on the recall card opens the misses list. Good or Easy: nothing to do.
- The misses list shows only unlinked ideas. The reader confirms or skips each one. A confirmed idea becomes a `[[term]]%%kind%%` mark in the source and goes through the normal pipeline.
- If every idea is linked, the list is empty and the panel says "Nothing left to check."

## Weak cards and new angles

- A card is weak when it has 2 or more lapses, or its last review was Again.
- The plugin offers one new card from a lens the note does not have yet, in this order: contrast, new case, cause, significance.
- No new card when the note already has its kind's maximum plus one.
- Never edit, reword or delete old cards. A card the reader has started keeps its history.
