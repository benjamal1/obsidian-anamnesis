# Publish draft CSV and SQLite; review before manual import

Read before *any* card artifacts are written. The local companion is `../scripts/cloze_store.py` relative to this reference file; invoke it as `python3 <skill-dir>/scripts/cloze_store.py`. It uses the Python standard library. It produces **drafts**, not an Anki import or review statistics.

## Prepare one source batch

1. The user must have selected or clearly specified scope. Read the full source and complete the section/concept ledger from [scope-and-routing.md](scope-and-routing.md). Each substantive concept needs a card ID, teaching/practice/visual/reference route, exclusion reason, or explicit gap. For a list or folder of sources, process *each* eligible source as a separate batch/CSV, sequentially.
2. Query existing draft context and read the folder's `Anki.md` before drafting: `python3 <skill-dir>/scripts/cloze_store.py context --output-dir <existing-folder>`. For an existing batch, compare cards with the *full source*; never substitute a database-only export for source review, except when explicitly asked to restore a lost CSV without changing card content.
3. Write a complete JSON manifest **in scratch storage outside the vault**, with this shape (one source per batch):

```json
{
  "batch_id": "stable-lowercase-slug",
  "title": "Human-readable topic",
  "sources": ["exact source path or URL"],
  "cards": [
    {
      "id": "stable-semantic-objective-id",
      "concept": "named concept",
      "priority": "Core",
      "source": "source path and heading/page",
      "text": "Under [condition], {{c1::result}} occurs.",
      "extra": "Optional brief support.",
      "tags": ["topic_slug"]
    }
  ]
}
```

`id` is a stable semantic objective, not a position or hash. On revisions keep `batch_id` and IDs for unchanged objectives, and add new IDs for new objectives; include the **entire current batch** in the manifest. Preserve sources and tags. For atomic sources, add `"anki_id": "<fixed-note-slug>.<prompt-slug>"` on **every** card in the batch; otherwise set it on **none**. Reuse IDs already in the atomic note's `anki-ids` for the same objectives; when no IDs exist, fix the note slug from its title the first time and never change it afterward. Do not add an invented Anki-generated ID. Escape literal LaTeX backslashes in JSON (e.g. `\\approx`); the companion rejects controls, malformed clozes, duplicate card texts, and mixed GUID/no-GUID batches.

4. For the vault's existing output folder, keep its `Anki.md` frontmatter unchanged; add concise source-grounded concept/prerequisite/relationship bullets under `## Concept map` and unresolved, source-located items under `## Gaps and uncertainties` after successful publication. Preserve existing content; do not claim draft cards update the workspace's learner-evidence map. If `Anki.md` does not exist, first check the selected vault's approved base template/frontmatter. The local companion **requires** an approved `--template <path>` when it would create a new `Anki.md`; it refuses to guess a schema. Resolve the template choice before publishing.

## Publish only after validation

```sh
python3 <skill-dir>/scripts/cloze_store.py publish --input <scratch-manifest.json> --output-dir <existing-folder> [--template <path>]
```

The helper emits `<batch_id>.csv` and updates `anki-cards.sqlite3`; it creates/appends the folder-level `Anki.md` if needed. For an existing batch it reuses the recorded CSV filename. If the CSV was deleted, retrieve the filename from SQLite's `batches` row, then pass `--csv-name <that-existing-filename.csv>` to repair the path; never silently create another CSV. No direct SQL writes or handmade CSV substitute for the companion. A companion error is blocking: correct the manifest and retry, never claim delivery on failure.

After publication, check each requested batch: CSV exists; Anki directive headers declare built-in Cloze, Text/Extra/Tags (plus GUID when atomic IDs are present); number of data rows equals the manifest; text/Extra has no corrupted math or control characters; SQLite reflects the draft; and the concept map accurately distinguishes source facts and external teaching context. If authorized to edit atomic sources, *then* write only `anki-ids` in their frontmatter, preserving all other fields and bodies. Report previously listed IDs that are no longer carded; **never delete Anki notes**. If atomic-note writeback wasn't approved, do not edit the note; say that ID tracking is pending. The helper's index/CSV/SQLite publication and source-note writeback are separate operations, so report any incomplete step explicitly.

A batch is **BLOCKED**, not complete, if selected targets lack cards or explicit gaps, substantive items lack routes/exclusions, a Core concept lacks a grounded purpose/mechanism/consequence path, or an expected artifact fails validation. Never create an empty batch or claim that a CSV was imported.

## Review, approve, and import are different actions

- Invite questions about draft cards. For a confusing card, explain in plain language using a concrete example, check the original source, then revise or supplement the **full manifest** with the same `batch_id` and unchanged IDs for unchanged objectives. Rerun `publish` so CSV and SQLite agree. Do not edit the CSV by hand. Removed cards are marked `removed` in SQLite; don't imply they were deleted from Anki. A revised approved card returns to draft.
- **Only after explicit approval of this batch**, run `python3 <skill-dir>/scripts/cloze_store.py approve --batch-id <batch_id> --output-dir <existing-folder>`. This marks drafts approved in SQLite, not imported into Anki; do not treat a card-generation request as approval.
- Manual import later uses Anki's built-in Cloze note type. The CSV directives map Text, Extra, Tags, and for atomic sources GUID as column four (`#guid column:4`). Without `anki_id`, changed Text is **not** a reliable in-place update after an import. With `anki_id`, the CSV requests GUID matching, but an actual schedule-preserving re-import is **unverified**. Do not promise it until a real import test confirms it; do not import automatically.

Report exact counts, CSV and ledger paths, changes from prior drafts, approved-versus-draft state, omissions/routes and reasons, unresolved questions, and that manual import remains a separate user action.
