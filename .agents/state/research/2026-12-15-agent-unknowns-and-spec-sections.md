# Agent unknowns and missing spec sections (2026-12-15)

## Question

### Q1. Edge cases and what the agent does not know

> "Should be more like the agent proposes them + helps Benjamin brainstorm more edge cases that rely on context the agent doesn't have. How we allow an agent to recognize what they don't know we will have to see. If there are no existing solutions/skills then will revert to what was already written"

### Q2. Spec template

> "Spec also needs edge cases + testing, and do more research for if i am missing anything"

## Short answer

- Q1: No single ready-made skill does both halves (agent proposes, then helps you find cases only you know) without also pushing a recommendation. Working parts exist and can be combined.
- Q1: Closest fit for "recognize what it doesn't know": GitHub Spec Kit's `/speckit.clarify`, which marks each spec category Clear, Partial or Missing.
- Q1: For the human side, Example Mapping "red cards" and Klein's premortem are built to pull out context only one person has.
- Q1: Research (GATE, ICLR 2025) found that an LM proposing edge cases for a user to react to surfaced "novel considerations not initially anticipated by users".
- Q2: Your template lacks about eight sections other templates use. Edge cases and testing are two. Out of scope, assumptions, appetite and rabbit holes are the others most tied to giving the agent room.

## Findings

### Q1. Existing methods

| Method | What it does | Fits your comment? | Where |
|---|---|---|---|
| Spec Kit `/speckit.clarify` | Scans spec against ~10 categories (one is "Edge Cases & Failure Handling"), asks up to 5 questions one at a time, logs `Q → A` | Strong on "recognize what it doesn't know". Each question carries a **Recommended** option | [clarify.md](https://github.com/github/spec-kit/blob/main/templates/commands/clarify.md) |
| Spec Kit `[NEEDS CLARIFICATION]` + Assumptions | Agent marks each gap inline and lists the defaults it guessed | Makes unknowns visible in the spec itself | [spec-template.md](https://github.com/github/spec-kit/blob/main/templates/spec-template.md) |
| `grilling` / `grill-me` (Matt Pocock) | Design tree. Agent looks up facts itself, puts decisions to the user. Says "I don't know" is a real answer and some questions are "ungrillable" until you see a prototype | Good split of facts vs decisions. Attaches a recommended answer. Archived locally | `~/agent-config/skills-archive/planning/grilling/SKILL.md`; [docs](https://github.com/mattpocock/skills/blob/main/docs/productivity/grill-me.md) |
| `interview-me` (Addy Osmani) | Hypothesis plus a confidence number and what is missing, then one question at a time with a guess | Confidence line is an explicit "what I don't know" signal. Guess = recommendation | Only in backup `~/.claude/skills.bak.20261104-163214/` (same for `grill-with-docs`) |
| `decision-brief` (local, active) | One decision, 2 to 3 options, recommendation first | Conflicts with your "no options or recommendation" comment | `~/agent-config/skills/decision-brief/SKILL.md` |
| Example Mapping | Rules, examples, and red cards for "questions nobody in the room can answer". Turns unknown unknowns into known unknowns | Fits the human-context half. Works on a CoInk board | [Wynne 2015](https://cucumber.io/blog/bdd/example-mapping-introduction) |
| Premortem | Imagine the project failed; each person writes why | Pulls failure cases from your reading habits, which the agent cannot see | [Klein, HBR 2007](https://hbr.org/2007/09/performing-a-project-premortem) |
| Anthropic guidance | "Interview me until you could write the spec." Write down only what Claude "can't find by reading the repo" | Names the category of context to elicit from you | [Claude Code best practices](https://code.claude.com/docs/en/best-practices) |

Nothing in `.agents/skills/` or `dev/potential/` covers elicitation (`dev/potential/README.md`). Research on training models to ask better clarifying questions exists ([Zhang et al. 2024](https://arxiv.org/abs/2410.13788)), but it changes training, not prompts.

### Q2. Spec sections compared

| Section | In his template? | What it adds | Source |
|---|---|---|---|
| Edge cases | No | Boundary and failure cases, written as questions | Spec Kit; Kiro; `specification-writing` |
| Testing / verification | No | Each criterion names its check: test, command, or manual steps | `spec` skill (`~/agent-config/skills/spec/SKILL.md`); Osmani; Kiro design |
| Acceptance criteria | Partly ("Done") | Given/When/Then or EARS "WHEN… THE SYSTEM SHALL…" makes Done testable | Spec Kit; [Kiro](https://kiro.dev/docs/specs/feature-specs/requirements-first) |
| User scenarios, prioritized | No | P1/P2/P3 journeys, each testable alone | Spec Kit |
| Out of scope / No-gos | No | What is not built, with reason | `spec` skill; [Shape Up](https://basecamp.com/shapeup/1.5-chapter-06) |
| Assumptions | No | Defaults the agent chose where you were silent | Spec Kit |
| Appetite | No | Time you will spend; shapes the solution | Shape Up |
| Rabbit holes | No | Known risks to avoid | Shape Up |
| Boundaries: Always / Ask first / Never | Partly ("Fixed") | Three tiers instead of one | [Osmani](https://addyosmani.com/blog/good-spec) |
| Key entities | No | Source note, Atomic note, card, and how they relate | Spec Kit |
| Non-functional | No | Latency, privacy of vault data | `spec` skill |
| Research findings / design decisions | Partly (added later) | Decision, choice, rationale table | `specification-writing` |
| Clarifications log | No | Dated Q → A record | Spec Kit clarify |
| Implementation plan / tasks | No | Usually a separate file | Kiro tasks.md; `plan` skill |

## What this means for the spec

- Q1: Spec Kit's category scan and Example Mapping's red cards cover different halves. One finds gaps in the spec; the other collects questions only you can answer.
- Q1: Every ready-made interview skill found attaches a recommendation or guess. Using one as is would bring back what you removed from open questions.
- Q1: `grill-with-docs` and `interview-me` are named in `~/agent-config/AGENTS.md` but not installed.
- Q2: Sections that widen the agent's room: Out of scope, Assumptions, Appetite, Rabbit holes, and the three-tier Boundaries. They mark where the agent may decide.
- Q2: Sections that narrow it: Implementation plan and tech stack. `specification-writing` warns a spec "too prescriptive" makes the agent "blindly follow it".
- Q2: Testing can live per criterion (`spec` skill) or as its own section (Kiro). Your "Done" is written for what you see in the test vault, so it may stay manual unless paired with a check.

## Sources

- https://github.com/github/spec-kit/blob/main/templates/spec-template.md
- https://github.com/github/spec-kit/blob/main/templates/commands/clarify.md
- https://kiro.dev/docs/specs/feature-specs/requirements-first
- https://addyosmani.com/blog/good-spec
- https://basecamp.com/shapeup/1.5-chapter-06
- https://code.claude.com/docs/en/best-practices
- https://github.com/mattpocock/skills/blob/main/docs/productivity/grill-me.md
- https://cucumber.io/blog/bdd/example-mapping-introduction
- https://hbr.org/2007/09/performing-a-project-premortem
- https://arxiv.org/abs/2310.11589 (GATE, Li, Tamkin, Goodman, Andreas)
- https://arxiv.org/abs/2410.13788
