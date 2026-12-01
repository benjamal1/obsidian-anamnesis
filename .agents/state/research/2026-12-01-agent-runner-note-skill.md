# What was built in the agent runner: the note-writer job

Date: 2026-12-01. Scope: find the session where Benjamin built a note-taking skill or job in his agent runner, and report what it does and what can be reused.

## Short answer

- **Found.** The work is in `~/Projects/bj-agent-runner` (formerly `~/Projects/agent-runner`, renamed in commit `bd3abfa`, 2026-11-30). The main build session is `~/.claude/projects/-Users-benjaminjamal-Projects-agent-runner/8879d421-a958-4968-87e3-21a96f2b23c1.jsonl`, active 2026-11-09 to 2026-11-22.
- **What it is.** A small TypeScript (Bun + Zod) CLI, `agent <job> <input>`, that runs a Claude Code skill headless inside an OS sandbox, then checks on disk that the run wrote its output. The first job, `note-writer`, calls the `/detailed-notes` skill on a file or YouTube link and writes one note into the vault's `00 INBOX`.
- **Not "adaptable" in the sense the final project needs.** The word "adaptable" does not appear in the runner's files or in any transcript. The closest idea is Benjamin's design brief (mix and match harnesses, skills, and run settings), which he asked for on 2026-11-09. The runner has one harness (Claude), one job, and no atomic-note or Anki logic. It produces one detailed note per source.

## Where it lives and what exists

| Item | Path | Notes |
|---|---|---|
| Runner repo | `~/Projects/bj-agent-runner/` | Git log: 10 commits, 2026-11-09 to 2026-11-30 (`git log`). |
| README | `~/Projects/bj-agent-runner/README.md` | 3 lines: "a folder where I put autonomous agents and skills..." This is a general vision, not a how-to. |
| Note-writer job | `~/Projects/bj-agent-runner/jobs/note-writer.ts` | 17 lines. |
| Resolver | `~/Projects/bj-agent-runner/src/resolve.ts` | Loads jobs, parses inputs, finds skills, builds the prompt. 121 lines. |
| Tests | `~/Projects/bj-agent-runner/test/runner.test.ts` | 240 lines. Covers flags, input parsing, job loading, resolve, Claude args, result mapping, finalize, write verification, sandbox config, notifications. |
| Design audit (2026-11-09) | `~/Projects/bj-agent-runner/.agents/state/research/2026-11-09-agent-runner-design.md` | Benjamin's design brief plus the audit of his three harnesses (Claude Code, Codex, pi). |
| Best-practice audit (2026-11-30) | `~/Projects/bj-agent-runner/.agents/state/research/2026-11-30-research-best-practice-audit.md` | Rates the runner against current practice. Reports `bun run verify` passed (28 tests, 0 failures) on that date. I did not run it. |
| Run folders | `~/Projects/bj-agent-runner/runs/` | About 12 `*_note-writer_*` folders, dated 2026-11-09 to 2026-11-22. Each has `resolved.json`, `events.jsonl`, `result.json`, and a `workspace/` with draft notes. |
| `~/agents/` | `~/agents/README.md` | 3 lines, same text as the runner README. It is an empty placeholder folder for future agents and skills. |
| `~/Projects/agent-runner` | Does not exist | Renamed to `bj-agent-runner`. |
| `~/Projects/tutor-mcp-educclass/` | `analysis/`, `tutor-mcp/`, `agent-runs/` | Not the runner. It is an earlier class project (EDUC class, Nov 2026): a Go MCP server ("Tutor MCP") that gives an AI tutor a learning engine (learner model, FSRS spacing, prerequisite graph, mastery learning). Its experiment report is `analysis/experiment-report-v2.md`, dated 2026-11-12, using simulated learners. Not related to the note-writer. |

## What the note-writer does

From `jobs/note-writer.ts`:

```ts
export const job = defineJob({
  skill: 'detailed-notes',
  inputs: ['source'],
  cwd: '~/BJsObsidianVault',
  writes: '~/BJsObsidianVault/00 INBOX',
  sandbox: false, // the Obsidian CLI cannot run inside the sandbox
  prompt: ({ source }) => `${source}
...approves one new note in the inbox, and retagging of other notes as the vault's topic-tag rules require...
For a YouTube source, fill channel and release-date from the video's metadata (uvx yt-dlp --print '%(channel)s|%(upload_date>%Y-%m-%d)s')`,
});
```

Steps for one run:

1. `agent note-writer <source>` loads `jobs/note-writer.ts` and maps the one bare argument to `source` (`src/resolve.ts`, `parseInputArgs`).
2. The runner sets the agent's working directory to the vault (`cwd`), and adds the vault as the write folder.
3. The Claude Code CLI runs headless with `/detailed-notes` plus the prompt. The skill comes from `~/.agents/skills/detailed-notes` (`src/resolve.ts:11`), linked into the run folder.
4. The agent writes one note into `00 INBOX` and, for a YouTube link, fills channel and release date.
5. The runner checks the disk: a non-empty file in `00 INBOX` must have changed since the run started (`src/verify.ts`). The model's own claim is not trusted.

Benjamin's stated intent and decisions (user messages in the main session file, with dates):

| Date (UTC) | What he said | What changed |
|---|---|---|
| 2026-11-09 15:55 | Design a modular, script-driven runner: mix and match harnesses (Claude Code, Codex, pi), skills, and run settings. Skills stay unchanged SKILL.md folders. Zod, Bun, fail loudly, explicit permissions. Design only. | Design audit (see the 2026-11-09 design file). |
| 2026-11-09 18:09 | "yes we can write a note-writer as the test. it will call /detailed-notes, have the destination be my obsidian vault, and it can take both filepaths and links as inputs." | First job. |
| 2026-11-09 19:13 | "why would the runner and not the agent write to the vault? all this tool is supposed to do is call the agent. keep shit simple for now." | The agent writes the file itself. No runner-side delivery. |
| 2026-11-09 19:14 | "there is an inbox in my vault." | Target set to `00 INBOX`. |
| 2026-11-09 19:28 | "note writer is literally just the first example of this. yes go ahead." | Build the runner generically, with note-writer as the first job. |
| 2026-11-09 19:38 | Sandbox should work for all harnesses, not Claude's built-in one. Look at "sandcastle" to avoid designing from scratch. | Added the srt OS sandbox (commit `2a6ae00`). |
| 2026-11-09 19:43 | Needs confirmation that runs succeeded. | Added `verifyWrites` and `producedFile` checks (commit `db620f9`). |
| 2026-11-09 19:52 to 19:55 | Asked why agents did not follow the vault's AGENTS.md. Told to run it in the vault. | Runs use the vault as cwd. |
| 2026-11-09 19:56 to 20:00 | "now how would i make a job for myself? this code seems complicated which literally was the opposite of the point." Job files should show only the job's specific settings, "clean and simple." | Job file cut to skill, inputs, cwd, writes, sandbox, prompt (commit `0a140b7`). |
| 2026-11-09 21:35 to 21:46 | Wants the agent to use the Obsidian CLI. "the sandbox can be kept for other actions." | Per-job `sandbox: false` for note-writer (commit `e85c1d6`). |
| 2026-11-09 21:53 to 21:55 | Subject, channel, and release date were blank. "subject should be an edit to bj-vault-standards, not this skill." | Channel and release date prompt added (commit `14b4cc2`). |
| 2026-11-18 18:32 to 19:19 | Topic tags should follow a hierarchy, borrowed from his MCAT Anki deck. Start from the bottom: the agent picks a topic, finds the most similar existing topic, and merges if they are close. Limit tag depth. | Retagging approved in the prompt (commit `adee635`). |
| 2026-11-18 21:13 | Use the tags to add fileclasses to notes that lack a class first, so data is not lost, then subject mapping and cleanup. | Pending in the session at the time of the last message. |

Session file dates: the main session `8879d421-...jsonl` was last modified 2026-11-19 18:11 (per `ls`). The summary inside it (2026-11-10 16:06) records the design decisions above.

## How it is "adaptable" (what exists)

| Axis | Mechanism | Where |
|---|---|---|
| Inputs | Job lists input names. One input takes a bare value; several take `--name value`. Existing file paths become absolute. Missing or unknown inputs fail with usage. | `src/resolve.ts` (`parseInputArgs`, `readInputs`) |
| Job config | Job file (`jobs/<name>.ts`) with `defineJob`. Fields: `skill`, `inputs`, `prompt(inputs)`, `cwd`, `writes`, `network`, `sandbox`, `harness`, `model`, `maxTurns`, `budgetUsd`, `timeoutMinutes`. Zod rejects unknown keys. | `src/job.ts` |
| Defaults | sandbox on, harness `claude`, model `claude-sonnet-5-5`, 100 turns, $5, 30 minutes. | `src/job.ts:30-38` |
| Skill selection | `skill` names a folder under `~/.agents/skills` with a `SKILL.md`. The run folder gets a symlink, so the skill loads without touching the vault. | `src/resolve.ts:11,80-86`; `adapters/claude.ts` (`linkSkill`) |
| Harness | Only `claude` exists. `adapters/registry.ts` maps the name to an adapter. A second harness needs a new adapter file. | `adapters/registry.ts`; `src/types.ts` (`HarnessAdapter`) |
| Runner notes | Added to every prompt: unattended mode, scratch dir, write folder. | `src/resolve.ts` (`runnerNotes`) |

Limits of the adaptability: the prompt is code, not data. Changing the note style means editing `detailed-notes` (a separate skill), and nothing picks a skill or a prompt from the input. There is no topic-routing, atomic-note, or Anki step.

## Runner architecture

| Layer | File | What it does |
|---|---|---|
| CLI | `agent.ts` | Parses `agent <job> <input> [--bg]`. `--bg` relaunches detached and sends a macOS notification at the end. Exit codes map to statuses. |
| Job loader and resolver | `src/resolve.ts`, `src/job.ts` | Loads the job, validates it with Zod, applies defaults, builds the prompt. |
| Store | `src/store.ts` | Run folder `runs/<timestamp>_<job>_<id>/` with `resolved.json`, `events.jsonl`, `result.json`, `stderr.log`, `workspace/` (scratch). |
| Adapter | `adapters/claude.ts` | Runs `claude -p --output-format stream-json --setting-sources project --strict-mcp-config --permission-mode bypassPermissions`. Sets `--add-dir` for the write folder and skill link. Parses the final `result` event, including `permission_denials`. Checks `claude --version` and `claude auth status` first. |
| Sandbox | `src/sandbox.ts` | Uses `@anthropic-ai/sandbox-runtime` (srt). Writes allowed only to scratch, the write folder, `~/.cache`, and Claude's own state. Network allowlist: Anthropic domains plus the job's `network`. Records violations. Off per job with `sandbox: false`. |
| Verify and finalize | `src/run.ts`, `src/verify.ts` | A "success" becomes `denied` if the sandbox logged violations or tools were denied. It becomes `unverified` if no new non-empty file exists in `writes`. |
| Notify | `src/notify.ts` | macOS `osascript` or Linux `notify-send`. Errors ignored. |

Status and exit codes (`src/run.ts:9-16`): success 0, error 1, limit 1, denied 4, unverified 6, timeout 124. Config errors exit 2 and preflight errors exit 3 (`agent.ts`).

Sandbox caveat from the audit (`2026-11-30-research-best-practice-audit.md`): reads are not denied (`denyRead: []`), so the whole disk is readable. Tool permission is `bypassPermissions` with no tool list. Verification accepts any changed file, so a sync that touches the inbox counts as success.

## UI or TUI

None. It is a command-line tool with a desktop notification. There is no TUI, web view, or Obsidian plugin. Outputs are the run folder plus the note in the vault.

## Status

- Git: 10 commits on `main` (no remote). Last commit `bd3abfa`, 2026-11-30, "rename to bj-agent-runner and add README".
- The 2026-11-30 audit says typecheck and the 28 tests pass. I did not run them (task was read-only).
- Real runs exist: note-writer runs in `runs/` from 2026-11-09 to 2026-11-22, including a YouTube run (2026-11-18 19:40 task notification in the main session).
- Known gaps (from the audit and session): no idempotency, no spending cap across runs, no tool allowlist, the Obsidian CLI forces the sandbox off, approval exists only as prompt text.

## What could be reused in the final project

| Piece | Reuse | Why | Source |
|---|---|---|---|
| Job = skill + inputs + prompt + write target | Yes | Same shape as "source in, note out". Keep the job file small, as Benjamin asked. | `jobs/note-writer.ts`, `src/job.ts` |
| Bare-input parsing and absolute paths | Yes | Makes `agent <job> <file-or-URL>` work from any folder. | `src/resolve.ts` |
| Skill via symlink in a run folder | Yes | Lets a skill load without changing the vault's own config. | `adapters/claude.ts` (`linkSkill`) |
| Write verification on disk | Yes, tightened | Stops a run from claiming a note it never wrote. Tighten to match the exact new file name. | `src/verify.ts` |
| Run folder with `resolved.json` and `events.jsonl` | Yes | Gives a log for each run. | `src/store.ts`, `adapters/claude.ts` |
| Exit codes by status | Yes | Clear failure for scripts and cron. | `src/run.ts` |
| Desktop notice on `--bg` | Optional | Useful for long runs. | `agent.ts`, `src/notify.ts` |
| srt sandbox wrapper | Maybe | Only if the final project runs agents unattended. It conflicts with Obsidian CLI. | `src/sandbox.ts` |
| Atomic-note or Anki logic | No | Not present. The runner makes one note per source. | n/a |

The most useful piece for the final project is the pipeline shape: a source goes in, a skill runs, the disk is checked, and a status comes out. The atomic-note step (splitting one annotated source into one note per wikilink target, then into Anki cards) has to be built new. The topic-tag hierarchy discussion of 2026-11-18 (walk the tag tree from the bottom, merge close matches, cap depth) is the closest design thinking Benjamin has written down for splitting notes into a structure; it is in the same main session file.

## Sources

- `~/Projects/bj-agent-runner/README.md`
- `~/Projects/bj-agent-runner/jobs/note-writer.ts`
- `~/Projects/bj-agent-runner/src/resolve.ts`, `src/job.ts`, `src/run.ts`, `src/store.ts`, `src/sandbox.ts`, `src/verify.ts`, `src/notify.ts`, `src/types.ts`
- `~/Projects/bj-agent-runner/adapters/claude.ts`, `adapters/registry.ts`
- `~/Projects/bj-agent-runner/agent.ts`
- `~/Projects/bj-agent-runner/test/runner.test.ts`
- `~/Projects/bj-agent-runner/.agents/state/research/2026-11-09-agent-runner-design.md`
- `~/Projects/bj-agent-runner/.agents/state/research/2026-11-30-research-best-practice-audit.md`
- `~/Projects/bj-agent-runner/runs/*_note-writer_*/`
- Git history: `git log` in `~/Projects/bj-agent-runner`
- Claude transcript: `~/.claude/projects/-Users-benjaminjamal-Projects-agent-runner/8879d421-a958-4968-87e3-21a96f2b23c1.jsonl` (user messages, 2026-11-09 to 2026-11-18)
- Claude transcript summary inside the same file, dated 2026-11-10 16:06
- `~/agents/README.md`
- `~/Projects/tutor-mcp-educclass/analysis/experiment-report-v2.md` (other project)
- omp archive: session `01a22d50-7fb3-76c3-ab34-cfd94f6a1616` (`~/.omp/agent/sessions/-agents/2026-11-30T16-36-20-019Z_...jsonl`), "Review README and agent-runner overlap", 2026-11-30. Read only at a brief level (the first 3,000 characters), so I have not verified its conclusions.
- Search for "adaptable" across all Claude transcripts: the only hits are text quoted from another skill ("Search for adaptable implementations") in an unrelated Obsidian-vault session. Not Benjamin's note-taking work.
