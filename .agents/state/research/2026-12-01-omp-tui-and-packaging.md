# omp TUI and packaging options (2026-12-01)

Question from Benjamin: can the note pipeline (source, annotate, atomic notes, Anki) get an easy interface built on omp, so users need nothing external and every model login comes from omp? And should the project be an Obsidian plugin or a set of skills?

Short answer: ship skills plus slash commands as one plugin repo for Dec 3. Add a small omp extension later. Build an Obsidian plugin only after that, and only if people other than Benjamin want it. Reasons are in section 5.

## How to read this note

- `omp://<file>` means the doc bundled with omp, read with the `read` tool. Paths are exact.
- Local omp is v19.4.0 (`omp --version`). npm shows `@oh-my-pi/pi-coding-agent` and `@oh-my-pi/pi-tui` both at 19.4.0, requiring Bun 1.4.4 or newer (`npm view`). Local Bun is 1.4.4.
- "(inferred)" means I reasoned from the docs and did not run it. I changed nothing in `~/.omp`, the vault, or `agent-config`. Upstream was cloned to `/tmp/ova` for reading only.
- Effort numbers are uncalibrated: `estimate-log.sh stats` reports 0 samples.

## 1. What omp offers (with doc paths)

| Capability | What the doc says | Doc path |
| --- | --- | --- |
| Skills | `<root>/skills/<name>/SKILL.md`, one level deep. `name` defaults to the folder; `description` drives matching. Extra frontmatter keys are kept as metadata. `/skill:<name> [args]` runs one in the TUI. `omp "/skill:x args"` and `omp -p "/skill:x args"` run one from the shell. Skill invocation appends `[Skill directory: <baseDir>]` so the model can resolve relative script paths. | `omp://skills.md` |
| Where skills load from | Providers by priority: native `.omp` (100), skillshare (95), omp-plugins (90), claude (80), agent-plugins (75), then claude-plugins, agents (`.agents/skills`), codex (70, in that order). On a name clash the higher provider keeps the bare name and the other gets `<namespace>/<name>`. | `omp://skills.md` (Built-in skill providers, Collision handling) |
| `/skill:` commands on | `skills.enableSkillCommands` returns `true` on this machine (`omp config get skills.enableSkillCommands`). | local CLI |
| File slash commands | Markdown files in `.omp/commands/*.md` or a plugin's `commands/*.md`. Support `$1`, `$@`, `$ARGUMENTS`, frontmatter `description`, `argument-hint`. Plugin commands are named `<plugin>:<command>`. | `omp://slash-command-internals.md` sections 2, 3, 6 |
| TypeScript custom commands and extension commands | Extension `pi.registerCommand(name, { handler })` runs code, not a prompt. Handler gets `ctx.ui`, `ctx.cwd`, session controls. | `omp://extensions.md`, `omp://skills/authoring-extensions.md` |
| Extensions | One TS module with a default factory. Registers LLM tools, slash commands, shortcuts, event handlers, renderers, providers. Imports `@oh-my-pi/pi-coding-agent` from the host copy inside the omp binary, so no `bun install` is needed for the host API. | `omp://extensions.md`, `omp://extension-loading.md` |
| Custom tools | Model-callable functions as TS modules in `.omp/tools` or a plugin `tools/` dir, or registered from an extension. | `omp://custom-tools.md` |
| Extension UI | Dialogs: `ctx.ui.select`, `confirm`, `input`, `editor`, `notify`, `setStatus`, `setWidget` (above or below the composer). Custom views: `ctx.ui.custom(factory)` with pi-tui nodes (`picker`, `list`, `md`, `editor`, ...), inline, overlay, or fullscreen. | `omp://tui.md`, `omp://extensions.md` (line ~1073) |
| `ask` tool (no code) | The model can open an HTML form: radios, checkboxes, selects, text. A `<booldeck>` is a swipe deck of yes/no cards. In RPC hosts, the form arrives as one `form` request. | `omp://tools/ask.md` |
| Subagents | `task` tool spawns agents. Agents live in `~/.omp/agent/agents/*.md`, `.omp/agents/*.md`, or a plugin's `agents/`. Claude-dialect plugin agents get their `tools` list translated to omp built-ins and their `model` discarded. | `omp://tools/task.md`, `omp://task-agent-discovery.md` (line 178) |
| Marketplace plugins | A plugin is a folder with skills, commands, agents, hooks, tools, MCP config, and optional `package.json` `omp.extensions`. Catalog is `.omp-plugin/marketplace.json` or Claude's `.claude-plugin/marketplace.json`. Install: `/marketplace add owner/repo`, then `/marketplace install name@marketplace`, optional `--scope project`. Same operations as `omp plugin ...` in a shell. | `omp://marketplace.md`, `omp://skills/authoring-marketplaces.md` |
| After install | `/reload-plugins` refreshes skills, commands, agents, MCP. A restart is needed for new tools, hooks, or extension modules. | `omp://marketplace.md` (CLI equivalents paragraph) |
| Skill registry | `omp skill install/search/publish` against skills.omp.sh. | local `omp skill --help`, `omp://skills.md` (skillshare provider) |
| SDK | `createAgentSession()` in a Bun process. Defaults discover auth, models, skills, extensions, settings from `~/.omp/agent`. Supports inline `extensions` and `customTools`. Requires Bun 1.4.4+. | `omp://sdk.md` |
| RPC | `omp --mode rpc` speaks JSON lines on stdio. Commands: `prompt`, `steer`, `abort`, `get_state`, `set_model`, `get_available_commands`, `set_host_tools`, `login`, `get_login_providers`. Clients: TypeScript `RpcClient`, Python `omp-rpc`, Rust, Go. `--mode rpc-ui` adds extension UI events. | `omp://rpc.md` (Startup, Command Schema, Login, Client libraries) |
| RPC limits | `ctx.ui.custom()` is not mounted in RPC. Login prompts marked `secret: true` are rejected and the user is sent to the terminal. | `omp://tui.md` (runtime table), `omp://rpc.md` (Login) |
| Other headless modes | `-p`/`--print`, `--mode json` (event stream), `--mode acp`. | `omp://cli-reference.md` (Output modes) |
| Standalone TUI library | `@oh-my-pi/pi-tui` has signals, JSX, `createSurface`, `startHost`. | `omp://tui.md` (Component model) |
| Auth | See section 2. | `omp://providers.md` |

## 2. How auth works, and what "all logins from omp" means

- First launch opens a setup wizard with a Sign in tab. `/login` reopens it. `omp login [provider]` does the same from a shell. (`omp://providers.md` Credentials; `https://omp.sh/docs/quickstart` step 3.)
- Credentials live in `~/.omp/agent/agent.db`. They can be AES-256-GCM encrypted with a key in the macOS Keychain. (`omp://providers.md` Credential storage.)
- Lookup order: runtime override, `models.yml` key, stored OAuth, login-saved key, env var, other stored key. (`omp://providers.md`, `omp://sdk.md` Auth priority.)
- Anything that starts omp with the same agent dir reuses those logins: the TUI, `omp -p`, `omp --mode rpc`, and `createAgentSession()` (SDK defaults to `discoverAuthStorage(agentDir, ...)`). So options A, B, C and D all inherit omp auth, provided they run omp and do not bring their own keys. (`omp://sdk.md` "What createAgentSession() discovers by default".)
- Things that change the agent dir: `--profile <name>`, `PI_CODING_AGENT_DIR` (default profile only), XDG roots. A TUI that launches omp under a different profile would not see the login. (`omp://settings.md` "Where settings live".)
- A shared login for a class or team exists: `omp auth-broker serve` plus `omp auth-gateway serve`. It is operator-run infrastructure, so it is out of scope for Dec 3. (`omp://auth-broker-gateway.md`.)
- `omp://secrets.md` is about redacting secrets in prompts, not about logins. Do not cite it for auth.

"Users need nothing external" has a floor in every option: omp itself must be installed (`curl -fsSL https://omp.sh/install | sh`, `https://omp.sh/docs/quickstart`). The SDK route also needs Bun (`omp://sdk.md`). The RPC route needs only the omp binary plus any client language.

## 3. Options

### A. Plain skills and slash commands, run in omp's own TUI

What the user installs: omp, then `/marketplace add <our repo>` and `/marketplace install <plugin>@<marketplace>`. Or, with no plugin, copy the skills into the vault's `.agents/skills` (the vault already keeps skills there, see `.agents/state/research/2026-12-01-inventory-skills-and-tooling.md`, "How skills get installed").

Auth: omp's own. Nothing to build.

Interface: omp's composer. Commands such as `/aieduc:source`, `/aieduc:atomize`, `/aieduc:cards` are `commands/*.md` files that tell the model which skill to run. Approval steps use the `ask` tool, for example a `<booldeck>` where each card is "keep this atomic note?" or "keep this Anki card?" (`omp://tools/ask.md`). That gives a swipe-through review UI without writing code. The skill text must say "use your interactive question tool" so it also works in Claude Code (inferred).

Reuses: everything. Existing skills, `cloze_store.py`, vault standards.

Effort for Dec 3 (uncalibrated): agent 1-3 h to assemble the repo and rewrite 4-6 skills and 3-4 commands; Benjamin 30-60 min to do one end-to-end pass in omp. High end is set by whether the marketplace install of a local repo behaves as documented (spike it first, about 15 min). Later: near zero extra to keep current.

Risks:
- Name clash. A plugin skill named `atomic-notes` or `anki` would take the bare name from the vault's same-named skill, because claude-plugins load before agents at priority 70 (`omp://skills.md` provider order and collision rules; inferred for this exact case). Use distinct names or replace on purpose.
- Skill-based UX is prose. The model can skip a step. Deterministic checks belong in scripts (see section 5).

### B. An omp extension (inside the same plugin)

What the user installs: the same plugin. A `package.json` with `"omp": { "extensions": ["./src/main.ts"] }` makes the marketplace install load the module. A restart is needed after install. (`omp://marketplace.md`, `omp://skills/authoring-extensions.md` package.json manifest.)

Auth: omp's own.

What it adds over A:
- A `/pipeline` command with `ctx.ui.select` to pick a stage, or a `ctx.ui.custom` picker listing sources by status. (`omp://tui.md` realistic example.)
- A status widget or status-line item, for example "7 annotated sources, 12 atomic notes waiting for cards". (`ctx.ui.setStatus`, `setWidget`.)
- Deterministic tools the model calls: atomic-note lint, cloze validate and publish, list notes by `processing_status`. Tools are registered with `pi.registerTool`. (`omp://skills/authoring-extensions.md`.)
- Guards that upstream does with shell hooks: block writes under `templates/`, block `.obsidian`, warn on bad frontmatter, using `pi.on("tool_call", ...)` returning `{ block: true }`. (`omp://skills/authoring-extensions.md`, `omp://hooks.md`.)

Reuses: A, plus the TS API.

Effort for Dec 3 (uncalibrated): agent 2-4 h on top of A; Benjamin about 30 min to test. Unknown that sets the high end: the TUI import name. `omp://tui.md` and the example use `@oh-my-pi/pi-tui`, but `omp://extensions.md` line 38 says that package is "gone" and its "Migrating from pi-tui" section names the same package on both sides. Spike with the hello example (`omp://skills/examples/hello-extension/README.md`) before promising UI.

Risks: extension code only runs in omp, not Claude Code. Keep the logic in plain scripts and make the extension a thin wrapper, so nothing is lost when the harness changes.

### C. A small custom TUI that drives omp through the SDK or RPC

What the user installs: omp, plus our program. With the SDK, also Bun (`omp://sdk.md`). With RPC, the program can be any language and only needs the omp binary, since it spawns `omp --mode rpc` (`omp://rpc.md` Startup). Python `omp-rpc` is documented but npm has no `omp-rpc`, and I could not check PyPI (`pip` is not installed here), so its install path is unknown.

Auth: omp's own. SDK uses `discoverAuthStorage`; an RPC child reads the same agent dir. RPC also has `get_login_providers` and `login`, but secret prompts are rejected, so key-paste logins still need the terminal (`omp://rpc.md` Login).

Interface: ours, from scratch. `@oh-my-pi/pi-tui` is on npm and has a standalone host (`omp://tui.md`, `startHost`, `createSurface`). For RPC hosts, `ask` forms arrive as a `form` request that the host must render (`omp://tools/ask.md`, step 6). `ctx.ui.custom` is not available over RPC (`omp://tui.md`).

Reuses: omp's models, tools, skills, subagents, sessions. Our host can add host-owned tools through `set_host_tools` (`omp://rpc.md` State).

Effort for Dec 3 (uncalibrated): not recommended. Agent 1-2 days for a rough screen flow plus event streaming, session handling, and error states, before any design polish. Unknown: how to ship it as one installable file. `bun build --compile` with omp's native addon is untested, and omp's own docs say the SDK needs Bun at runtime (`omp://sdk.md`).

Why consider it later: it is the cleanest way to get a "pipeline dashboard" that is not a chat. Why not now: A and B already deliver most of it inside a UI that is maintained for us.

### D. An Obsidian community plugin

What the user installs: Obsidian community plugin (Settings, Community plugins, Browse), plus omp on the same machine. Before listing, users can beta-install through BRAT (`https://docs.obsidian.md/Plugins/Releasing/Beta-testing+plugins`).

Auth: omp's own, only if the plugin spawns omp (RPC, or `omp -p`). A plugin that calls provider APIs directly would need its own keys, which breaks the "logins from omp" goal.

Constraints from Obsidian's docs:
- Node and Electron APIs are not available on mobile, so a plugin that spawns omp must be desktop-only (`https://docs.obsidian.md/Plugins/Releasing/Plugin+guidelines`, Mobile; `.../submission-requirements-for-plugins`, "Node.js and Electron APIs are only allowed on desktop").
- Plugins in the directory must not "install or update themselves or their dependencies". The plugin cannot install omp for the user. It must disclose network use and access to files outside the vault, and include a LICENSE (`https://docs.obsidian.md/community-directory/developer-policies`). omp reads `~/.omp`, so that disclosure applies.
- Directory review time: not stated in the pages I read. Unknown.

Precedent: Claudian (MIT, about 16k stars) embeds coding-agent CLIs in Obsidian, desktop only, with adapters for Claude Code, Codex, OpenCode, Pi and others (`https://github.com/YishenTu/claudian`). Its list names Pi (earendil-works/pi), not omp. Whether its Pi RPC adapter works against `omp --mode rpc` is unknown.

What a plugin could do that A to C cannot: use Obsidian's own link graph and editor (resolved links, backlinks, selection, `processFrontMatter`) to power link suggestions and in-note annotation UI. The route is `set_host_tools`, which lets the host define tools the agent can call (`omp://rpc.md`; TS client `setCustomTools()`). Obsidian's guidelines also prefer `Vault.process` and `processFrontMatter` for edits (plugin guidelines, Vault).

Effort for Dec 3 (uncalibrated): not feasible with quality. Agent 3-7 days (inferred) for a chat view, process management, streaming render, settings, release, and review. Later: worth it only if users other than Benjamin need a button inside Obsidian.

Variant D-lite: an Obsidian command or hotkey that shells out to `omp -p "/skill:<name> <note path>"` (`omp://skills.md`, `omp://cli-reference.md` print mode). I did not verify any shell-command plugin, so the install path is unknown.

## 4. Comparison

| | A. Skills + commands | B. + omp extension | C. Custom TUI (SDK or RPC) | D. Obsidian plugin |
| --- | --- | --- | --- | --- |
| User installs | omp, one `/marketplace install` | same | omp, Bun (SDK) or any client (RPC), our app | omp, Obsidian plugin |
| Auth | omp login | omp login | omp login (key paste still in terminal) | omp login if it spawns omp |
| New code | none, only Markdown | one TS file plus scripts | a full app | a full plugin |
| Interface | omp composer, `ask` forms | plus pickers, status, tools | ours | Obsidian views |
| Runs in Claude Code too | yes (inferred) | skills yes, extension no | no | no |
| Dec 3 agent effort | 1-3 h | +2-4 h | 1-2 days | 3-7 days |
| Main unknown | local marketplace install | TUI import name | single-file shipping | review time, omp via Claudian |
| Fit for Dec 3 | best | optional | no | no |

## 5. How upstream ships, and whether its SKILL.md files run in omp unchanged

Upstream is a Claude Code plugin, not an Obsidian plugin. Install: `claude plugin marketplace add tuan3w/obsidian-vault-agent`, then `claude plugin install obsidian-vault-agent --scope project` (`https://raw.githubusercontent.com/tuan3w/obsidian-vault-agent/main/README.md`). It ships `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json` (one plugin, `source: "./"`), 13 skills, 4 agents, and `hooks/hooks.json`. It also recommends Claudian to run Claude Code inside Obsidian.

omp reads the same catalog path as a fallback and says the Claude format is compatible (`omp://marketplace.md` Concepts and Marketplace sources). So `/marketplace add tuan3w/obsidian-vault-agent` should install it (inferred; not run, to avoid changing `~/.omp`).

Checks on upstream files (cloned at `/tmp/ova`):

| Upstream piece | Runs unchanged in omp? | Why |
| --- | --- | --- |
| `SKILL.md` layout and `name`/`description` | Yes | Same `skills/<name>/SKILL.md` layout (`omp://skills.md`). |
| `allowed-tools`, `argument-hint` frontmatter | Loaded, not enforced (inferred) | Docs list these as unknown metadata keys kept as-is; no doc mentions enforcement. |
| Tool names in the body (`Grep(...)`, `Agent(subagent_type="general-purpose", ...)`, `TodoWrite`, `WebFetch`) | Model must translate (inferred) | omp's tools are `grep`, `task`, `todo`, `web_search` (`omp://tools/task.md`). Skill bodies are prose, so the model maps them, but results will vary. |
| `mcp__obsidian-vault__*` tools in `/process`, `/recall`, `/synthesize` | Falls back to file tools | `/process` Stage 1 gives a `Read(...)` fallback if MCP is unavailable (upstream `skills/process/SKILL.md`). omp can load MCP servers too (`omp://mcp-config.md`) but upstream's server config is written by `/init`. |
| `${CLAUDE_SKILL_DIR}` and `${CLAUDE_PLUGIN_ROOT}` in `/youtube`, `/lecture`, `/course`, `/paper-discover`, `/vault-graph` | Likely broken | These are Claude Code variables. No omp doc mentions them (searched `omp://`). omp instead appends `[Skill directory: ...]` to the prompt (`omp://skills.md`). Fix by editing those lines to use the skill directory. `/process`, `/recall`, `/synthesize` do not use them. |
| `agents/*.md` (vault-writer etc.) | Yes, translated | `tools:` mapped, `model:` dropped for Claude-dialect plugin agents (`omp://task-agent-discovery.md` line 178). |
| Skill-nested agents (`skills/course/agents/*.md`) | Only by hand | Skills paste the agent file's text into an `Agent(...)` prompt. omp scans `agents/` at plugin root, not inside skills. Works if the model reads the file (inferred). |
| `hooks/hooks.json` (shell hooks, `$CLAUDE_PROJECT_DIR`) | No (inferred) | omp hooks are TS modules in `hooks/pre|post/` (`omp://hooks.md`). No doc says omp reads Claude's JSON hook format. Port the four guards to a small extension (option B). |
| `/init` scaffold (`.mcp.json`, `.claude/settings.json`) | No, and not needed | Benjamin's vault already has its own standards (`bj-vault-standards`). |

Verdict: `/process`, `/recall`, `/synthesize` are the pieces closest to unchanged, since they are prose with an MCP fallback. Everything with scripts or hooks needs small edits. Because the pipeline's weak spots (annotation format, atomic-to-card rules, Anki export) are absent upstream (`2026-12-01-inventory-obsidian-vault-agent.md`, UP-26 and UP-27), our own skills carry most of the project either way.

## 6. Obsidian plugin or skills?

Skills, with thin commands on top. A plugin is an optional shell, not the foundation.

1. The pedagogy lives in the instructions: what makes an atomic note, how to split it, what a good card is. Skill files are plain Markdown a class can read and grade. A plugin hides that in TypeScript.
2. The same skill files already reach several agents: omp and Codex and Pi read `.agents/skills` directly, and Claude Code gets it through a symlink (`2026-12-01-inventory-skills-and-tooling.md`, "How skills get installed"; `omp://skills.md`). A plugin repo with `.claude-plugin/marketplace.json` also installs in both omp and Claude Code (`omp://marketplace.md`). An Obsidian plugin runs in one place.
3. The upstream project the course is adapting is itself skills plus agents, not a plugin (section 5).
4. An Obsidian plugin that reuses omp logins has to spawn omp as a child process. That makes it desktop-only and adds directory-review rules (section 3D). One that does not spawn omp needs its own keys, which defeats "logins come from omp".
5. Obsidian's strength is the link graph and editor. Use it later, through D, for link suggestions. Do not build the pipeline's brain there first.

## 7. Recommendation

For Dec 3: **Option A.** One Git repo that is both an omp marketplace and a Claude Code marketplace (`.claude-plugin/marketplace.json`, which omp reads too). Contents: 4-6 skills (source, annotate, atomic split, cards, recall, link suggestions), 3-4 `commands/*.md` entry points, any agents, and the existing Python scripts for deterministic checks. Use `ask` forms and a `<booldeck>` for the approve-or-skip steps. Name skills so they do not shadow the vault's `anki`, `atomic-notes`, `bj-vault-standards`. Demo it in omp's own TUI. Reasons: lowest effort, uses omp login and omp's maintained UI, no new runtime for the class to install, and the same repo also installs in Claude Code.

Do first, as a 15-minute spike: install a throwaway local marketplace with one skill and one command via `/marketplace add ./path` and confirm the command shows as `/<plugin>:<command>`. If that fails, the fallback is copying files into the vault's `.agents/skills` and `.omp/commands`.

For later: **A, then B, then D if there is demand.**
1. B first: move guards and deterministic checks into one extension (lint, status widget, `/pipeline` picker). Keep the logic in scripts the extension calls.
2. D second, as an RPC client with `set_host_tools` exposing Obsidian's link graph, which is the one thing nothing else gives. Check first whether Claudian can already drive omp, to avoid a duplicate (`https://docs.obsidian.md/community-directory/developer-policies`, Forks and duplication guidance).
3. C only if a standalone, non-Obsidian dashboard is wanted.

## 8. Unknowns

- Whether `/marketplace add` of this repo or of upstream works exactly as documented. Not run.
- Whether `omp --mode rpc` expands `/skill:<name>` the way the TUI and `omp "/skill:x"` do. `omp://skills.md` states it only for interactive mode and CLI prompts.
- Whether omp ever sets `CLAUDE_SKILL_DIR` or `CLAUDE_PLUGIN_ROOT`. Docs are silent.
- Whether omp reads Claude's `hooks/hooks.json`.
- Which TUI package name extensions should import (doc conflict, section 3B).
- Whether `omp-rpc` is published on PyPI, and whether a single-file build of an SDK app works with omp's native addon.
- Whether Claudian's Pi adapter works with `omp --mode rpc`.
- Obsidian community directory review time.
- Which providers Benjamin's classmates have logged in. Auth reuse only helps if they have one.
