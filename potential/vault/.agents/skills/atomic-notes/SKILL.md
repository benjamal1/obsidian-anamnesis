---
name: atomic-notes
description: Extracts atomic notes (note · atomic) from a source note, transcript, reading or PDF, choosing ideas by the user's importance criteria. Use when the user says "atomize this", "process this note", "extract concepts", "what's important here", or "add this to my vault".
---

# Atomic notes

Turn one source into a few atomic notes. The user's answers and `importance-criteria.md` decide which ideas become notes. The user approves the plan before any write.

Notes are `type: note`, `subtype: atomic`, with a required `kind`: definition, claim, procedure, comparison, example, formula, diagram, or question. Creation and frontmatter follow `bj-vault-standards`. Body syntax follows `obsidian-markdown`. Math is LaTeX.

## Steps

1. **Read the source.** Ask which note, transcript, reading or PDF when unclear. Read it fully. Stop if it has no content yet.
2. **Mark the source.** When the source is `type: note` and its class has `status`, set `status` to `in-progress` with `processFrontMatter`. Skip this step for other types.
3. **Ask the three questions together.** Read `importance-criteria.md` first. Then send all three, and wait.
   - Q1. What is the single most important idea here? Answer from memory, without the source.
   - Q2. What does it connect to? Name a vault note, or a concept from another domain.
   - Q3. What surprised you or contradicted what you believed?

   When the user skips a question, continue and mark the affected candidates "lower confidence".
4. **Scan the vault.** For each candidate idea (aim for 5 to 12), search filenames, H1s and bodies with Grep across all folders. Look for the same idea under other wording. Cross-domain matches are the most valuable.
5. **Classify each candidate.**

   | Class | Meaning | Action |
   |---|---|---|
   | EXISTING | A note already holds it | Link it. Suggest an edit only when the source adds something. |
   | NEW | Passes the criteria | Propose an atomic note. |
   | PREREQUISITE | Fails the goal criteria but the user needs it to understand NEW notes | Propose it and tag it `prerequisite`. |
   | DEFER | Might matter later | Skip it. Keep it listed in the plan. |
   | SKIP | Tangential or not reusable | Skip it. Give the reason. |

6. **Present the plan.** Use one block per NEW or PREREQUISITE candidate. Ask for approval ("all", numbers, or changes). Over 15 candidates: list in priority order and ask the user to triage.

   ```
   ### 1. <normal-form title>
   - kind: claim
   - idea: one sentence, led by the insight
   - passes: <criteria names from importance-criteria.md>
   - why now: one sentence tied to the user's Q1-Q3 answers
   - links: [[existing note]], cross-domain angle
   - source edits: where the wikilink will go
   ```

   Also list EXISTING, DEFER and SKIP items in one line each.
7. **Create the approved notes.** Run `bj-vault-standards` for each. Use `createEntry` with `type: "note"` and `subtype: "atomic"`, then set `kind`, `source` (a wikilink to the source), `status`, and `tags`. Put notes in `00 INBOX/`. Run `fileclass.api.validate` on each.
8. **Update the source.** Add `[[Filename|Normal Title]]` wikilinks where each idea first appears. For a source of `type: note` that you marked in Step 2, set `status` to `done`. Report created notes, edited sources and one cross-domain link worth exploring.
9. **Offer a criteria update.** Show which candidates the user kept and dropped, each with the reason. On approval, append them to `importance-criteria.md` under "Kept" and "Skipped". Do not write without approval.

## Note body

- Lead with the insight, not context or a definition.
- Include one concrete example.
- Write in the user's framing from Q1 to Q3, not the source's wording. Do not copy source sentences.
- Link at least one other note.
- Cut 20% and check nothing is lost.
- Leave the H1 out of the body, because `createEntry` writes it.

## Rules

- Write nothing to the vault before the plan is approved.
- Create no note for an idea that has an EXISTING match, unless the user asks.
- Never drop a PREREQUISITE only because it lacks goal relevance.
- Never invent numeric importance weights. Name the criteria each note passes.
