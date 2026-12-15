# Edge-case method: which skills to use (2026-12-15)

## His ink

> "Use skills in my harness(es)! Pick the best set from one system or find a new one online. I don't want a new skill."

The findings agree with "use skills in my harnesses". No online search was needed.

## Decision

Use the **addy** harness (Addy Osmani agent-skills) and three of its skills:

1. `spec-driven-development`
2. `doubt-driven-development`
3. `interview-me`

All three are installed in `~/agent-config-v2/harnesses/addy-osmani/skills/`. None needs editing.

Correction to `2026-12-15-agent-unknowns-and-spec-sections.md`: it said `interview-me` and `grill-with-docs` were only in a backup. Both are installed in the v2 harnesses.

## Why addy

| His need (project-goal spec, section 2b) | Addy skill that does it | Matt's closest |
|---|---|---|
| Agent proposes edge cases | `doubt-driven-development`: a fresh-context reviewer is told to find "Edge cases not handled" and "Unstated assumptions" | None. `grilling` walks decisions, not failure cases |
| Agent recognizes what it does not know | `interview-me`: "CONFIDENCE: ~30% - missing: ..." names the gaps before any question | `grilling`: "nothing left silently assumed", but no explicit gap line |
| Brainstorm cases only Benjamin knows | `interview-me`: one question at a time, stops only when the agent "can predict the user's reaction to the next three questions" | `grilling`: batches the whole frontier per round |
| Edge cases may carry a recommendation | `interview-me`: each question has a GUESS | `grilling`: each question has a recommended answer |
| Open questions give info only | `spec-driven-development`: "Open Questions: anything unresolved that needs human input". No option or recommendation slot | `to-questionnaire`: info only, but written for a third person |
| Keep his own spec format | `spec-driven-development`: "keep that system's artifact format" | `to-spec`: fixed template, publishes to an issue tracker |

Reasons in short:

1. Addy covers 5 of 5 needs. Matt covers 3 of 5 (no edge-case finder, no gap line).
2. The fresh-context reviewer is the best answer found to "how the agent recognizes what it does not know". It gets the draft and the contract, not the author's reasoning. So it does not share the author's blind spots.
3. One question at a time costs less attention than a batch of 5 to 8. This suits ADHD reading.
4. Personal `spec` already copies Addy's shape (Open Questions, Out of Scope, one question at a time). Addy adds the two missing pieces.

## How a spec session uses them

Run `/harness addy` first.

1. **Draft.** `/skill:spec-driven-development <feature>`. The agent writes the spec in his template (`project-goal.md` section 3). It opens with "ASSUMPTIONS I'M MAKING" for him to correct. It lists first edge cases, each with a recommendation where it has one.
2. **Doubt.** `/skill:doubt-driven-development` on the draft. A fresh subagent gets the draft spec (artifact) and `project-goal.md` (contract). It returns unhandled edge cases and unstated assumptions. The agent adds each to Edge cases, with a recommendation where it has one. Skip the cross-model offer unless he wants it.
3. **Interview.** `/skill:interview-me`, aimed at context only Benjamin has: his reading habits, his Anki state, his vault. The agent writes its confidence and what is missing. Then it asks one question at a time, each with a GUESS. Each answer becomes an edge case he rules on.
4. **Close.** Anything still unresolved goes to Open questions as information only: no options, no guess. The agent stops for his approval, as `spec-driven-development` requires.

## Two rules to state at the start of the session

These keep his earlier rules without writing a new skill:

- GUESS lines are for edge cases only. Open questions carry information only.
- `interview-me` treats "whatever you think" as not yes. His spec lets him hand an open question back to the agent. That hand-back counts as an answer.

## Runner-up

**matt**: `grilling`, then `to-questionnaire`. Pick it if he prefers fast rounds where "yes" accepts every recommendation. It lacks a step that hunts for edge cases.

## Sources

- https://github.com/addyosmani/agent-skills/blob/main/skills/spec-driven-development/SKILL.md
- https://github.com/addyosmani/agent-skills/blob/main/skills/doubt-driven-development/SKILL.md
- https://github.com/addyosmani/agent-skills/blob/main/skills/interview-me/SKILL.md
- https://github.com/mattpocock/skills/blob/main/skills/productivity/grilling/SKILL.md
- `~/agent-config/skills/skill-guide/index.md` (all four harnesses)
- `.agents/state/specs/2026-12-15-project-goal.md` sections 2b and 3
