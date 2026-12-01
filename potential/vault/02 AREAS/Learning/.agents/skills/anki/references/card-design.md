# Draft and audit atomic Cloze cards

Read after scope is selected, before producing a manifest. The source of truth for the user's desired performance is `MISSION.md` where present; don't automatically card everything that appears in a lecture. Every routine generated note uses Anki's **built-in Cloze** type; a CSV row is one note.

## One target per card

- `Text` has a self-contained, unambiguous prompt and usually **one `{{c1::...}}`** hiding a short term, symbol, direction, condition, contrast, or causal link. Avoid multiple numbered clozes even though the companion accepts them. Do not write long backs, list recalls, or several independent answers in one note. Visible text carries enough concept context for a random review order without revealing the answer. `Extra` may hold a brief caveat, source link, or `Must mention: A, B`; never rely on it to supply the answer.
- For a brief why, contrast, or new-case prediction, use a real question followed by one short deletion, e.g. `Why does X raise Y? {{c1::Because A changes B.}}` and, if needed, `Must mention: A, B` in Extra. Match targets to the goal: recall, explain, apply, or analyze. When an idea is worth retaining, a small cluster from different angles/cases can aid transfer, but do not add redundant cards to hit a count.
- Review each card alone: does it orient the learner to what the named thing does and why this fact matters? A drug's plant origin, side effect, or target alone is not a purpose → mechanism → consequence chain. Include only the minimum relevant orienting context, and keep a larger worked explanation in a teaching note. Check the cluster's bridge as well as each card's answerability; remove accidental cues, ambiguities, and unsupported claims.
- Preserve source qualifiers, uncertainty, assumptions, and distinctions between known mechanism and speculation. Every selected retrieval objective maps to a source passage or verified, explicitly labeled external context. When uncertain, defer rather than invent.

## Different targets, different destinations

- **Formula:** card objective-relevant equation recall, variable meaning, qualitative direction, assumption, or interpretation separately. Send substitution, unit handling, and multi-step calculation to a separate practice set unless explicitly requested. Keep math in `$...$` or `$$...$$`; the companion supports only simple cloze targets without nested `{}`, so leave complex LaTeX visible and hide a short label or symbol.
- **Diagram/pathway/spatial structure:** output `Image Occlusion recommended: <source note / slide / figure> — occlude <specific labels or regions>`. Do not create Image Occlusion cards, crop/select assets, or attach images. The learner handles image selection and embedding.
- **Atomic-note source:** use its `subtype: atomic` as a preferred building block, not permission to card every fact. Suggested starting mix, adjusted for relevance: definition 1–3, mechanism/claim 2–4, procedure one per decision point, comparison 2, example 0–1, formula 1–3, diagram 0 (visual recommendation). The user may want fewer or none.

## Links and quality gate

When useful, put a clickable HTML anchor in `Extra` using `obsidian://open?vault=<encoded vault name>&file=<encoded vault-relative note path>`; percent-encode parameter values, HTML-escape `&` as `&amp;`, and resolve paths from the actual vault root, never cwd. Do not use `file://` links. Verify the encoded name and path. A link to a full explanation is support, not a substitute for a self-contained prompt.

Before publishing, ask: (1) Is every prompt independently gradeable in seconds? (2) Is the answer a single target? (3) Are needed prerequisites and limitations visible? (4) Does the Core cluster have purpose, mechanism, and consequence, rather than disconnected factoids? (5) Are non-card application goals routed to practice? (6) Are selected and excluded targets accounted for in the ledger? Reject or defer cards that fail.
