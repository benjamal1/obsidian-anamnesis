---
name: anki
description: Draft source-grounded atomic Anki Cloze cards from approved atomic notes or other supplied sources, with explicit scope, routed practice/visual recommendations, reviewable CSV and SQLite drafts, and manual import. Use when the user explicitly asks to make, revise, review, or approve Anki cards in a Learning workspace. Do not run just because a lesson was written; teach offers this skill only after the atomic-note handoff and a separate card request.
argument-hint: "Which approved atomic notes or other source(s) should become cards?"
---

# Anki — draft, review, then manual import

This is the Learning-area skill version of the existing `auto-anki-cards` agent. Its deterministic companion is `scripts/cloze_store.py` **relative to this skill directory**. Work on a source or an approved set of atomic notes only after the user explicitly requests cards. Do not treat a completed lesson, prior exposure, or a draft CSV as proof of learning or authorization to import.

## Read the right module at the right phase

1. **Select scope:** read [scope-and-routing.md](references/scope-and-routing.md) before drafting. Resolve an *existing* output folder, read the workspace mission/map where present plus each requested source and existing drafts, choose whether cards serve the target performance, propose a goal-appropriate scope, and route all substantive content. Ask about goal or coverage depth only when the request and mission leave a consequential choice unresolved; do not publish while scope is unresolved.
2. **Write cards:** read [card-design.md](references/card-design.md). Draft only selected `retrieve/card` targets as self-contained atomic Cloze notes. Keep substantial explanations in teaching notes, multi-step applications in practice, and spatial labels as Image Occlusion **recommendations** (not generated images or cards).
3. **Publish and review:** read [publishing-and-review.md](references/publishing-and-review.md) before writing any artifacts. Use only the copied companion for CSV/SQLite drafts; validate source coverage and output. A draft is not approved; approval is not an Anki import. Never import, mark imported, or promise schedule-preserving re-import.

## Boundaries and handoff

- The `teach` skill writes lessons and practice, then offers `atomic-notes`. The `atomic-notes` skill shows its plan and waits for approval before writing. After approved atomic notes exist **and the user separately requests cards**, invoke this `anki` skill on their full paths. Do not card a lesson directly as an automatic next step. For a direct card request from another source, this skill also accepts readable vault notes, documents, or supplied text; follow the same scope and publication gates.
- Source documents are read-only **except** `anki-ids` frontmatter on approved atomic-note sources, and only after successful publication and explicit approval for that source edit. If approval covers cards but not source writeback, publish drafts without editing source notes and report that stable atomic-note ID writeback is pending. Never alter source bodies or silently migrate frontmatter.
- If the goal is interest-led, cards are optional and the default is none unless the user wants them. If scope evidence is uncertain, mark it; source material is not automatically exam scope.
- Work out of a verified existing output directory. A supplied output folder wins if it exists; otherwise, for a supplied vault root or absolute vault source path, use `<vault>/03 RESOURCES/Anki` **only if it exists**. Never assume the agent's current directory is a card-output folder, create one silently, or fall back to `/tmp`. If no location qualifies, ask for an existing output-folder path. Scratch manifests and checklists go **outside the vault**; the only artifacts inside the chosen output folder are companion-generated CSV/SQLite and its single `Anki.md` index.
- For each batch, report selected scope, card count, what went to notes/practice/visuals/reference or was excluded and why, source uncertainties, verified artifact paths, and whether the batch remains draft or was explicitly approved. Report failed gates as **blocked**, not done.

## Safety and accuracy

Read the full source, not search summaries. Check added technical claims against trustworthy primary sources, and separate external teaching context from claims and assessment scope in the supplied source. Never invent a mechanism, an Anki import, a due date, a review statistic, or evidence of mastery. Review individual cards *and* the purpose → prerequisite → mechanism → consequence path of each selected core concept. A card must stand alone when review order is arbitrary.

The local companion is a **copy** of `/Users/benjaminjamal/bj-piagent/.config/agents/scripts/cloze_store.py`; it uses Python's standard library. If that global agent changes, reconcile intentionally rather than assuming this copy updates automatically. This skill's modular instructions, not the agent's frontmatter or tool restrictions, govern this local workflow.
