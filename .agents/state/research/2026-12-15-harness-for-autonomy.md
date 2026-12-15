# Harness for autonomy: pstack replaces addy (2026-12-15)

## His ink

> "asking Benjamin what only he knows" "is not a requirement. Also this isn't that relevant anymore. We are collaborating here -> once I'm done I want the agent to implement autonomously." "why not pstack?"

This replaces [2026-12-15-edge-case-skill-pick.md](2026-12-15-edge-case-skill-pick.md). That pick was right for the old need (interview Benjamin). The need changed, so the pick changes.

## Decision

Use **pstack** and these existing skills. No new skill.

| Step | pstack skill |
|---|---|
| Find edge cases in the spec | `interrogate` |
| Kick off and route the run | `poteto-mode` (Autonomous run playbook) |
| Design and run the work | `figure-it-out` |
| Rules the run follows | `principle-never-block-on-the-human`, `principle-prove-it-works` |
| Trail he reviews later | `show-me-your-work` |

Drop addy `interview-me`. Drop addy as a whole.

## Scored against his five criteria

| Criterion | pstack | addy |
|---|---|---|
| 1. Finds spec gaps alone | `interrogate`: several models try to break it; "for a design or plan, run a prototype or probe the current tree" | `doubt-driven-development`: fresh reviewer lists "Edge cases not handled" |
| 2. Implements after approval without asking | Autonomous run: "Do not park reversible work for the human." Stops only for irreversible acts | Fails. `spec-driven-development` puts "Human reviews" after Plan, Tasks and Implement, and says "STOP YOUR TURN IMMEDIATELY" |
| 3. Trail after stepping away | `show-me-your-work`: one TSV row per decision (what, why, evidence, result), audited against the transcript, then a second model writes an "Attention" list | Fails. No skill in addy keeps a decision log |
| 4. One system, no new skill | Yes | Yes |
| 5. Edge cases carry recommendations | Partly. The agent writes a recommendation under each proven finding. Mid-run, each row's "decision" plus "why" is the recommendation it acted on | Yes in `interview-me`, which no longer fits |

pstack wins 4.5 to 2. `figure-it-out` names his exact case: "work a human reviews after stepping away."

## Costs to accept

1. `interrogate` keeps only findings it proved with a run. Guesses get dropped, and the drop count shows under "Dropped". For an Obsidian and Anki plugin that is a feature: an edge case comes with a repro in a scratch vault.
2. `interrogate` does not write fixes. Benjamin's agent adds one recommendation line under each finding.
3. pstack was written for Cursor. A [Claude Code adapter](https://github.com/cursor/plugins/tree/main/harness/pstack) maps the names. Commands are `/pstack:...`. Cursor-only steps are skipped with a one-line note. Whether omp maps them the same way is untested [INFERENCE].
4. The model panel (Fable, Opus, Gemini) falls back to at least two runners if a model is missing. Codex is installed for the second-vendor trail review.

## The session

1. **Prove the spec's edge cases (still collaborating).** `/interrogate` on the spec file, with `project-goal.md` as the intent. Adversaries probe a scratch vault and an Anki test profile. The agent adds each proven finding to the spec's Edge cases with one recommendation. He rules, then approves.
2. **Hand off.** One message: `/poteto-mode spec approved: <path>. Implement it. Done means <the spec's success criteria>. Keep a decision log and commit it. Don't ask before committing. Irreversible, stop and ask: writing to my real Anki collection, changing any card I already started.`
3. **Autonomous run.** poteto-mode sends it to `figure-it-out`. Frame: done as a checkable test. Design: small units, checks built first. Loop: one change, check the real result, keep or revert. New edge cases get decided, not asked, and logged with result `open`.
4. **Hand back.** `show-me-your-work` checks the log against the transcript. A second model scans it and adds "Attention." The reply lists what passed, what failed, and what is open.
5. **Review.** He reads the reply first, then `column -s$'\t' -t .audit/<slug>.tsv`. He follows the evidence links on `open` rows only.

## Sources

- `~/agent-config-v2/harnesses/pstack/skills/{interrogate,figure-it-out,show-me-your-work,blast-radius,principle-never-block-on-the-human,principle-prove-it-works}/SKILL.md`
- `~/agent-config-v2/harnesses/pstack/skills/poteto-mode/playbooks/{autonomous-run,multi-phase-plan,feature}.md`
- `~/agent-config-v2/harnesses/pstack/docs/guide/07-overnight.md`, `docs/harness/claude-code.md`
- `~/agent-config-v2/harnesses/addy-osmani/skills/{spec-driven-development,doubt-driven-development,planning-and-task-breakdown,incremental-implementation}/SKILL.md`
- `blast-radius` was read and left out: it reviews a code diff, not a spec.
