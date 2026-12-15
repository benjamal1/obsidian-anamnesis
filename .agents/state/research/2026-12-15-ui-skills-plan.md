# UI skills plan for Co-reader (2026-12-15)

His ink: "Need UI skills planned too + use ~/adhd-design".

## Decision

1. Install `~/Downloads/adhd-design/` as a skill as it is, in this repo at `.agents/skills/adhd-design/`, next to `obsidian-plugin-ux`. No new skill.
2. Three skills cover the UI: `obsidian-plugin-ux` (how Obsidian works), `adhd-design` (how much load each surface puts on him), and the pstack Prototype playbook with `principle-exhaust-the-design-space` (choosing between layouts).
3. When they conflict, Obsidian wins on look and mechanics: use Obsidian CSS variables (P8), not adhd-design's colors. adhd-design wins on how much the reader sees at once.

## What adhd-design is

- A complete agent skill: `SKILL.md` plus 4 references (W3C COGA patterns, WCAG 2.2 map, audit checklist, CSS tokens) and 3 examples (form, dashboard with Focus Mode and Undo toast, audit report).
- Two modes: Mode A designs UI, Mode B audits UI and sorts findings into P0, P1, P2.
- Source: Safari download on Dec 9. No author, license or repo is inside. It is not the public `adhd-design-expert` skill ([curiositech](https://github.com/curiositech/some_claude_skills/blob/main/.claude/skills/adhd-design-expert/SKILL.md)), which has a different structure.
- It is written for web apps (React, Tailwind, login, checkout). The login, password, form-autofill and color-token parts do not apply to an Obsidian plugin.

Why this location: the coding agent needs it while building, and the plugin does not run it. `.agents/skills/` in the repo is where the pstack run already finds `obsidian-plugin-ux`. The pipeline skills shipped with the plugin (4.5) are a separate set.

## Six adhd-design rules that constrain the surfaces

- R1 "Establish one unmistakable primary action (CTA) per view."
- R2 "Pair destructive actions with either a clear confirmation step or a generous Undo toast (5-8 seconds minimum)."
- R3 "Eliminate mid-task interruptions (timed pop-ups, newsletter modals, unsolicited chat widgets)."
- R4 "Use progressive disclosure: limit forms to 3-5 fields per step with a visible progress indicator"
- R5 "Do not over-gamify: Loud confetti bursts, punitive streak-loss warnings, or pulsing badges add sensory noise and trigger rejection sensitivity."
- R6 "Avoid jarring auto-focus: Do not unexpectedly jump keyboard focus across the page while the user is scanning or typing."

## Surfaces, skills and rules

1. **Kind label entry and confirm.** Built-in Suggester while typing `%%`, and an inline confirm when the agent guessed the kind. Skills: obsidian-plugin-ux P7, P9 (Enter accepts, Esc rejects, no modal). R1: accept is the one default. R6: the confirm never moves his cursor.
2. **Plugin panel for answers and the MCQ ask-back.** An `ItemView`. This is new, so it gets a prototype. R3: the panel fills in quietly and never pops open by itself. R4: one question at a time, at most 4 options, the "why" line folded until he opens it. R5: a wrong pick shows why each wrong option fails, in plain text with no red X.
3. **Connections options.** Panel list: relation kind plus a one-line reason. P7: propose, then he picks. R4: show 3, "More" reveals the rest. R1: "Link" is the primary action and "Skip" is quieter.
4. **Recall misses list (confirm or skip).** Panel, one idea at a time with "2 of 5". Prototype. R2: Confirm adds a link and pushes a card, so it gets an 8 s Undo that removes the link and deletes the unstudied card. P4 says Cmd+Z only covers the text.
5. **One-line source status.** Grade, 30-day retention, ideas left. Shown in the status bar or a line above the note (the prototype decides). R5: no badge counts or red. R3: silent when Anki is closed.
6. **Stats view.** Opens only on a command, after 10 or more reviews. R5: no streaks. `ui-ux-pro-max` is used only for its chart-type guidance, and none of its palettes or styles.
7. **Settings, including depth per source.** The settings tab holds the default depth, deck, omp path, and a Test button for AnkiConnect (P11). Depth for one source is a frontmatter property plus a panel toggle, so he sets it while reading. R4: rare fields go under one collapsed group.
8. **Agent cursor and progress.** Status bar item with Cancel (P5), and a cursor decoration where the agent writes. R3: one notice per batch ("Pushed 6 cards", with an 8 s Undo), not a notice per card. No looping animation, and `prefers-reduced-motion` turns the motion off.

## When each skill runs in the pstack run

Steps are from `figure-it-out` and the `poteto-mode` playbooks in `~/agent-config-v2/harnesses/pstack/skills/`.

1. **Phase A, frame.** `principle-experience-first` sets scope: fewer surfaces, polished. Done is written as what he can see in the test vault.
2. **Phase B, design (before code).**
   - `obsidian-plugin-ux` "Steps: build" 1 and 2: every action gets a command, a name and an icon, plus a "shown only when" rule.
   - adhd-design Mode A step 1: name the one primary action of each surface.
   - Prototype playbook (steps 1 to 6) with `principle-exhaust-the-design-space` for surfaces 2, 4 and 5 only: 2 or 3 throwaway variants behind one switcher, screenshotted. Surfaces 1, 3, 6, 7 and 8 have Obsidian precedent and skip it.
   - Each pick is logged as a `show-me-your-work` row.
3. **Phase C, build.** `obsidian-plugin-ux` build steps 3 to 5 (one transaction, refusals, progress and Cancel, settings). Feature playbook step 4 hands each surface to a subagent along with its rules.
4. **Phase C and E, review (after code).**
   - `obsidian-plugin-ux` "Steps: review", run against its 15-item checklist.
   - adhd-design Mode B on the code (grep checks) and on screenshots from the test vault. No P0 or P1 may remain open.
   - Recurring findings become checks (`principle-encode-lessons-in-structure`).

## Skills checked and not used

- `make-bot-ui` (pstack): builds pages that wake a Grok bot over a webhook. Not this.
- `design-variations` and matt-pocock `prototype`: they do the same job as the pstack Prototype playbook. Keeping one system.
- addy `frontend-ui-engineering`, `accessibility-engineering`: addy was dropped (`2026-12-15-harness-for-autonomy.md`). Its axe-core checks target web pages.
- `i-have-adhd`: it shapes chat replies, not UI.

## Note on the checklist (AE-T27)

The Dec 2 spec cites "the 23-item checklist". The 23 items are C1 to C23 in `2026-12-01-obsidian-plugin-ux-principles.md`. Many of them concern highlight colors, which are gone now that everything is a link. The skill's own checklist (`.agents/skills/obsidian-plugin-ux/SKILL.md`, 15 items) is the current one, and the review step uses it.
