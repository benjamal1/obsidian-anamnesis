# Session: 2026-12-08 - EDUC 1485 presentation deck and script

Work happened on 2026-12-03, and this diary records it.

## What was done

- **Design-spec draft:** wrote answers to every assignment question in `presentation/design-spec-draft.md`. Benjamin approved edits P-1 and S-1 to S-5, which add the design goal and "ask while reading".
- **Memory argument:** wrote `presentation/memory-argument.md`. It links the design to active recall, active reading, Norman and ICAP, and answers six objections. Pan et al. (2023) is the strongest counter-evidence, checked on PsycNet.
- **Slide deck:** built `presentation/co-reader-deck.html`.
  - It started at 26 slides. Benjamin's comments cut it to 15.
  - Every slide has superscript citations with footnotes. Only research and course readings are cited.
  - The research section is now one evidence slide.
  - ICAP sits on the Norman slide, and the new task is labeled "interactive".
- **Script:** built `presentation/script.html`. It has the spoken text for each slide with timings, ICAP background, and an "If asked" section. Slides fold away. A sticky timer shows which slide you should be on. The `?present` mode hides the comments panel.
- **Exports:**
  - `~/Downloads/co-reader-presentation.html`: one file with the video built in and no review tools.
  - `~/Downloads/co-reader-slides.pdf`.
  - Script HTML and PDF sent to the iPad by AirDrop, because Taildrop returned a 502 error.
- **show-me skill:** comments now attach to the slide they were made on, and a new Edit mode saves text edits in the browser. Committed as `fa59e0e` in agent-config.
- **Co-reader spec:** OQ-7 is resolved. Questions get answered in both source notes and atomic notes, and the design will differ by source type.
- **Commits and logs:**
  - `1801c56` on feat/annotation-plugin.
  - Vault session log and TaskManager entry ("EDUC1485 final project report").

## Files changed

- **Created:** `presentation/co-reader-deck.html`, `presentation/script.html`, `presentation/design-spec-draft.md`, `presentation/memory-argument.md`, `presentation/comments.js`, `presentation/assets/walkthrough.mp4`
- **Modified:** `~/agent-config/skills/show-me/comments.js`, `~/agent-config/skills/show-me/SKILL.md`, `.agents/state/specs/2026-12-02-spec-live-coreader.md` (uncommitted)
- **Outside the repo:** `~/Downloads/co-reader-presentation.html`, `~/Downloads/co-reader-slides.pdf`, `~/Downloads/co-reader-ipad/`, and in the vault `120326-aieduc-finalproj-presentation-deck-script.md` and `TaskManager.md`

## What remains

- **Benjamin:** fill the `[YOU]` gaps in `design-spec-draft.md`.
- **Agent:** turn the draft into the 3–5 page prose report with citations.
- **Benjamin:** do one timed practice run.
- **Reflection:** due before winter break.
- **Uncommitted:** `prototype/`, `FEYNMAN/` and `.agents/state/specs/` from earlier sessions, plus `presentation/.comments/`.
- **agent-config branch:** 30 commits ahead and 6 behind origin. It needs a rebase before it can be pushed.

## Open questions

- The `[YOU]` items in the spec draft:
  - anything else you cut on purpose
  - the time estimate for going further
  - which AI surprises the report should feature
- Commit or drop the earlier-session folders (`prototype/`, `FEYNMAN/`, specs)?

## Key decisions

- **Main class concept: Norman's cognitive artifacts.** Benjamin chose it. ICAP explains which task the learner keeps.
- **Thesis:** friction stays in active reading and active recall. It leaves the typing and organizing of artifacts.
- **Friction is the means, not the goal.** The goal is active, meaningful engagement.
- **Cite only research and course readings.** YouTube videos and Benjamin's memo are not cited.
- **"Interactive" is used on purpose** for the reply-and-edit loop with the agent. This extends Chi & Wylie, and the script's "If asked" section defends it.
- **A short deck (5–10 minutes).** Assignment answers cut from the slides moved to the script's "If asked" section and the written spec.

## Harness candidates

There are no earlier diaries in `.agents/state/sessions/`, so these come only from this session.

- **Edits anchored to lines not yet read.** This happened 4 times: a multi-range CUT or PUT failed or landed wrong, and one broke a chart axis.
  - Proposed rule: "Before a multi-range `edit`, read every target range in the same turn. Never anchor on grep hits alone."
- **The show-me comment monitor was not running.** Benjamin pressed Respond and nothing happened. Separately, the monitor's one-hour limit ran out twice.
  - Proposed rule in show-me: "Arm the request monitor in the same turn that adds `comments.js` to a page."
  - Proposed hook: restart the watcher when it times out while a page's `.closed.json` is missing.
- **A slide claim went beyond its source.** This happened twice: ICAP's "interactive" overclaim, and Minear's 7%→97% result implied to be ADHD-specific.
  - Proposed rule: "Before putting a statistic or framework label on a slide, check its population and definition in the source note."
