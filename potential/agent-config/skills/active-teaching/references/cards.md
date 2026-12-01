# Anki Cards

Runs at step 3 of the lesson cycle, after the learner has read the lesson and asked their questions. Make Cloze cards from **this lesson's atomic notes** and the **clarifications added to the lesson** in step 2, then push them straight into Anki with `scripts/anki_push.py`. No CSV, no approval step: the learner studies the cards right away and fixes or deletes bad ones in Anki.

Card rules come from the learner's research notes `03-How to Build Anki Cards That Teach.md` and `08-Writing Anki Cards for Understanding.md`.

## What a card asks

- **One target per card:** one `{{c1::...}}` hiding a word, phrase, symbol, direction, condition, or one short causal link. The answer should take seconds to recall and grade. No lists, no multi-step chains, no long backs.
- **Match the card shape to the level:**
  - Remember: sentence Cloze (`The term for X is {{c1::Y}}.`).
  - Understand: a why or contrast question about one causal link, e.g. `Why does X cause Y? {{c1::1–2 sentence answer}}`.
  - Apply: a new scenario where the learner predicts the result or chooses a method.
  - Analyze: a stated misconception where the learner says what's wrong.
  - Evaluate and Create don't become cards; they stay in the mastery ladder.
- **For understanding targets, put a real question before the deletion.** Sentence-completion cards are easy to answer by recognizing the sentence's shape.
- **Cover core ideas from 2–3 angles** (cause/effect, contrast with the nearest neighbor, a new case) rather than one card per idea.
- **Use new cases on application cards,** never the lesson's own example.
- **No yes/no prompts.** Keep prompts short.
- **Calculations, derivations and code-writing are not cards.** They belong in the ladder.

## How many

Over-carding is the most common failure, so stay at the low end. Per atomic note:

| Kind | Cards |
|---|---|
| Definition | 1–3 |
| Mechanism | 2–4 (one per causal link, plus one prediction) |
| Procedure | 1 per decision point |
| Comparison | 2 |
| Example | 0–1 |

Each clarification added in step 2 gets 1–2 cards on the idea it clarified, from a different angle than the learner's question. Diagrams get no card; mention `Image Occlusion recommended: <slide> — occlude <labels>` to the learner instead.

## Extra field

- Question cards get `Must mention: A, B`; grade Again if a required element is missing.
- Add one `Common error: …` line when a wrong answer is tempting.
- Optionally a link to the atomic note: `<a href="obsidian://open?vault=<encoded vault name>&amp;file=<encoded vault-relative path>">note</a>`.
- Never put the answer or a long explanation in Extra.

## Anki formatting (cards are HTML, not Obsidian Markdown)

- **Math:** `\(...\)` inline and `\[...\]` display; Anki's MathJax does not render `$...$`. Escape backslashes in JSON (`\\(`).
- **No braces inside a deletion** (rules out `\frac{}{}` and `int x{5}`); leave those visible and hide a short label.
- **No `::` inside a deletion:** `{{c1::std::vector}}` becomes answer `std` with hint `vector`. Write `std::{{c1::vector}}`.
- **Escape `<`, `>`, `&`** as `&lt;`, `&gt;`, `&amp;`, or `std::vector<int>` loses `<int>`. Use `<code>…</code>` for inline code.

## Quality gate

Check every card before pushing; fix or drop any that fails:
1. Answerable alone, in random order, without the lesson or a sibling card?
2. Exactly one target, gradeable in seconds?
3. Unambiguous, with no wording or formatting that gives the answer away?
4. Supported by the lesson, with its qualifiers kept? Never invent a mechanism.
5. Tests retrieval, not recognition of a familiar sentence?

## Push

1. Write the manifest to a scratch file outside the vault:

```json
{
  "deck": "<Topic Name>",
  "cards": [
    {
      "id": "<atomic-note-slug>.<prompt-slug>",
      "text": "Why does the linker, not the compiler, report a missing definition? {{c1::The compiler sees one file at a time; only the linker sees all of them.}}",
      "extra": "Must mention: one file at a time",
      "tags": ["<topic_slug>", "lesson-01"],
      "source": "<absolute path to the atomic note>"
    }
  ]
}
```

   `id` is `<atomic-note-slug>.<prompt-slug>`: the atomic note's file name plus a short slug for what the card asks. Keep the same id when rewording a card, so Anki updates it instead of adding a duplicate. Clarification cards use the slug of the atomic note closest to the idea, or `lesson-NN` if none fits, with `source` omitted.

2. Validate, then push:

```sh
python3 <skill-dir>/scripts/anki_push.py validate --manifest <file>
python3 <skill-dir>/scripts/anki_push.py push --manifest <file>
```

   Exit code 2 means Anki is closed: ask the learner to open Anki and say when it's open, then push again. Any other error: fix the manifest and rerun. The script writes each pushed id into its atomic note's `anki-ids` frontmatter.

3. Tell the learner in one short block: cards added / updated, the deck name, and any Image Occlusion suggestions. Never claim cards are in Anki unless the script reported them added or updated.
