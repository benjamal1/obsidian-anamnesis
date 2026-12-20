# Build brief: Anamnesis, first full build and demo

**Date**: 2026-12-15
**Status**: Go given 2026-12-15. Rewrite the spec, then build straight through to the demo.
**Author**: Benjamin Jamal, AI-assisted
**Source of truth**: `.agents/state/specs/2026-12-15-project-goal.md` (features 4.0 to 4.5, with 4.3a and 4.4a)

## Intent

Build the whole workflow in the test vault, then record a demo video of it that Benjamin can comment on. The agent plays the reader in the demo. After Benjamin's feedback, he tests it himself.

Workflow to show end to end: open a Source note, properties filled (4.4a), mark links with kind labels (4.0), ask a question in the panel (4.3), get connection options (4.1), atomic notes written (4.2), cards pushed to Anki (4.4), next-day recall card and the misses list from Anki stats (4.3a).

## Order of work

1. Rewrite the spec from the project goal, the research and this brief, using the `specification-writing` skill. Save it as `.agents/state/specs/2026-12-15-spec-anamnesis.md`. No approval stop.
2. Build by orchestration: split the work into slices and run subagents on them.
3. Test: software tests (unit, integration and the rest that fit) and live testing in the test vault.
4. Live testing refines and completes the workflow map (`.agents/state/specs/2026-12-15-user-workflow.md`). Update it and the CoInk diagram when it changes.
5. Debug.
6. Demo.

## Important decisions

| Decision | Why |
|---|---|
| Build in `dev/aieduc-testvault/` only | Benjamin's real vault is not touched until he tests it himself |
| Push to Benjamin's real Anki, never touching cards already there | His call, 2026-12-15. New cards go into one fixed deck `Anamnesis` with one subdeck per class or topic (`Anamnesis::EDUC1485`). |
| The agent may delete cards it created (tagged `anamnesis`) that he has not studied | His call, 2026-12-15, for cleanup after tests and the demo |
| Remove `rating` from the fileClass definitions (test vault now, real vault when he tests). Fill `date-watched` and `release-date` when the source gives them. | His call, 2026-12-15 |
| `adhd-design` was built by Benjamin | Credit it as his |
| Pipeline skills ship inside the plugin (4.5): card skill, answer skill, vault-standards skill, recall skill | OQ-11 |
| pstack run: `interrogate` the spec, `poteto-mode` with done = Success criteria below, `figure-it-out` for the run, `show-me-your-work` for the decision log | Section 2b of the project goal |
| UI: `adhd-design`, `obsidian-plugin-ux`, pstack `principle-experience-first` and `principle-exhaust-the-design-space` | Section 3, UI work |

## Open to the agent

- Model choice per call, prompts, panel layout, file structure, the index for connections.
- Everything listed as "agent decides" on the board card "What's left".

## How ambiguity is handled

- **Log it.** Every judgment call gets a row in the `show-me-your-work` decision log: what, why, evidence, result.
- **Decide** when the choice is reversible and the evidence points one way.
- **Build 2 or 3 versions** when the choice is about what the reader sees or feels and the evidence does not settle it. Each version is a setting or a branch, shown side by side in the demo, so Benjamin picks.
- **Stop** only for something irreversible that this brief does not already allow, such as touching an existing Anki card or Benjamin's real vault.

## Demo video

- Real Obsidian with the test vault, driven by the agent acting as the reader. Obsidian is Electron, so it can be driven through its remote debugging port. The reader's marks are typed into the note at reading pace.
- Real calls to the agent and to his real Anki (`Anamnesis` deck only). No mocked output.
- One source note of one type for the main run (a course reading). Short clips of a second type (a lecture or video transcript) where behavior differs by source.
- Where there are 2 or 3 versions, each version gets its own clip.
- Output: `dev/demo/anamnesis-demo.mp4`, plus `dev/demo/index.html`, a review page with the video and one section per scene. The page loads `docs/presentation/comments.js` so Benjamin can pin comments to each scene.

## Edge cases

The agent finds them with `interrogate`, adds a recommendation to each, and logs them. Known ones to start from:

- A link whose target note already exists.
- A link with no kind label, where the agent's guess is wrong.
- A kind with no fileClass yet.
- A card already started in Anki when the source changes.
- Anki closed during a push or a stats read.
- A question in the panel while an earlier answer is still streaming.

## Testing

- Each Success criterion is checked in the test vault with a script or a run, not by reading code.
- The plugin's harness is in `obsidian-plugin/scripts/`.
- The `adhd-design` 15-item audit passes with no P0 or P1 findings.

## Success criteria

- [ ] Features 4.0 to 4.5, 4.3a and 4.4a run in the test vault against the `Anamnesis` deck in his Anki.
- [ ] The workflow map lists every action a reader can take, and live testing has confirmed or corrected each one.
- [ ] The demo video shows the full workflow in one run, plus clips for each set of versions.
- [ ] The review page loads and takes comments per scene.
- [ ] The decision log lists every judgment call, and every set of versions with what differs.
- [ ] Nothing was written to Benjamin's real vault, and no Anki card outside the `anamnesis` tag was changed.

## References

- `.agents/state/specs/2026-12-15-project-goal.md`
- `.agents/state/research/2026-12-15-*.md`
- `obsidian-plugin/` (existing plugin and harness)
- `dev/prototypes/live-anamnesis/` (the Dec 2 prototype and its `record.ts`)
