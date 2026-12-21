# Anamnesis: Active Learning Agent

Problem: Reading and note-taking are passive by default. You highlight, take notes and never review them, so you forget what you read. Anki works once the cards exist, but good cards take so long to make that often it isn't worth it

What this is: An Obsidian plugin that makes reading active, first while you read and later when you recall. It removes friction from the work that blocks engagement: typing, filing, naming, formatting, looking things up, and making Anki Cards. It keeps friction where engagement happens: deciding what matters, asking questions, and recalling.


## Background
This is a project done for my EDUC1485 (AI & Education: Critical and Applied Perspectives) final project. It is built off of some projects I had started trying to improve my notes organization and automate making anki cards, and is backed by concepts discussed in class relating to cognitive artifacts, friction, retrieval practice, and what AI should and shouldn't do for a learner. Details and research are available in docs/.

**Anamnesis** refers to Plato's idea, in the *Meno*, that learning is recollection. 

The plugin aims to implement this idea in a modern sense through Anki: you learn something when you pull it back out of memory, not when you read it or file it. Each time you recall a fact, you remember it better next time. Plato's recollection meant recovering knowledge the soul already had. Here, you recover what you decided was meaningful to remember while you read.

So the plugin protects two moments. While you read/take notes/review notes, you decide what matters, and you mark it and question it. Later, in Anki, you recall it. Everything in between is setup work: naming links, writing atomic notes, formatting cards. That work does not help you learn, and it is the step where I usually stop.

An AI agent does the setup work. It works beside you in the note while you read. When you mark a term, it names the link and creates an empty Atomic note for you to fill, discuss, or write yourself. When you mark a question, it opens a chat that answers it. When you finish, it drafts Anki cards from the Atomic notes you wrote in.

## Demo

A 2-minute walkthrough of one reading, recorded in the real plugin with real agent calls.

https://github.com/user-attachments/assets/3f4ab18b-de59-44cc-9d35-852b4d80fb7a

## Requirements

- Obsidian 1.14 or later, desktop only. The **Log in** button opens Terminal, so it works only on macOS. On Windows or Linux, sign in with `omp` in a terminal, or paste an API key.
- [Fileclass](https://community.obsidian.md/plugins/fileclass), the community plugin that gives notes their classes. Anamnesis reads those classes to fill properties and to pick an Atomic note's kind.
- [omp](https://omp.sh/docs/install), the coding agent that runs the AI steps. Install it, then sign in to Anthropic once, or paste an Anthropic API key in the plugin's settings.
- [Anki](https://apps.ankiweb.net) with the [AnkiConnect](https://ankiweb.net/shared/info/2055492159) add-on, open while you sync cards. If Anki is closed, cards wait and sync later.

## Install

The easiest start is the starter vault.

1. Download `anamnesis-starter-vault-0.3.0.zip` from the [latest release](https://github.com/benjamal1/obsidian-anamnesis/releases/latest) and unzip it. It comes with Anamnesis, Fileclass and [Image Kit](https://github.com/haivri/obsidian-image-kit) installed, the Fileclass classes, and a sample lecture note.
2. In Obsidian, choose **Open folder as vault** and pick the unzipped folder. Turn on community plugins when asked.
3. Open **Settings > Anamnesis** and click **Log in** under omp authentication, or paste an Anthropic API key. Use the **Test** buttons to check omp, Anki and Fileclass.
4. Open **Start here** in the vault.

To add it to a vault you already use:

1. Install and enable Fileclass from Community plugins.
2. Copy the starter vault's `Templates/` folder into your vault. It holds the Fileclass classes Anamnesis expects.
3. Install and enable [BRAT](https://community.obsidian.md/plugins/obsidian42-brat) from Community plugins. Run **BRAT: Add a beta plugin for testing**, paste `benjamal1/obsidian-anamnesis`, and choose **Add plugin**. BRAT installs Anamnesis, enables it, and updates it when a new release comes out.

Without BRAT, download `main.js`, `manifest.json` and `styles.css` from the release into `<your vault>/.obsidian/plugins/anamnesis/`, then enable **Anamnesis** under Community plugins.

## How a reading works

1. Open a source and run **Fill properties**. Rules and a model fill the note's properties, and you fix anything wrong.
2. Read and mark. `[[term]]^{claim}` links a term and labels its kind. Each link creates an empty Atomic note. Open it and choose **Fill with agent**, **Discuss first**, or write it yourself.
3. Mark a passage `^{question}` to open a chat. The tutor explains first. Push with `/example`, `/simpler`, `/feynman` or `/check-understanding`, and `/save` turns the chat into an Atomic note.
4. Run **Finish reading**. The agent drafts cards only from Atomic notes you wrote in. Every card is kept unless you skip it.
5. Cards go to two Anki presets: Memorize (0.90 retention) and Revisit (0.75), with one Revisit card per reading that brings the source back.
6. Review in Anki. Cards you keep missing come back in the panel with a new angle.

## Current state

Version 0.3.0 works end to end, but only one person has used it: me, on one Mac.

What is tested:

- The whole reading flow, from Fill properties to reviewing in Anki, passes a 20-step live check. The check runs in a real Obsidian against my real Anki and only touches cards the plugin made.
- Atomic note titles follow their pattern for every kind on real sources, 17 of 17.
- The starter vault opens in a fresh Obsidian, loads its plugins and fills properties on the sample note.
- 284 unit tests pass.

Limitations:

- It has not been tested with learners. There is no evidence yet that it improves delayed recall compared with making cards by hand.
- Setup is heavy: Obsidian, Fileclass classes, omp with an Anthropic account, and Anki with AnkiConnect.
- The **Log in** button works only on macOS. Windows and Linux are untested.
- It never fades. The agent drafts the cards after every reading, so it suits people who already know how to write good cards, and does not teach the skill to beginners.
- Known bugs:
  - Turning the plugin off and on while it is still loading breaks it until Obsidian restarts.
  - The plugin's omp and your own omp may share one Anthropic login, so signing in to one can sign out the other.
  - Some titles pass their pattern but read badly, such as "Blur Circle?".
- It is not in Obsidian's community plugin directory, so it installs through BRAT, the starter vault, or by hand.

## What's in this repo

Use:

| Path | What |
|---|---|
| `obsidian-plugin/` | The plugin source, its bundled skills (`skills/`), and its test harness (`scripts/`). Build steps are in its README. |
| `dev/aieduc-testvault/` | The vault the live check runs in. The starter vault in each release is built from its `Templates/` and settings. |

Design and build process:

| Path | What |
|---|---|
| `docs/PROCESS-LOG.md` | Dated record of how I built this with AI: prompts, decisions, reversals and dead ends. |
| `docs/report/` | Project report |
| `docs/presentation/` | Slide deck, script and walkthrough video |
| `docs/demo/` | The 0.3.0 demo video. `dev/demo/record-release.ts` records it. |
| `docs/diagrams/fileclass-maps.html` | The user flow and data model spec for Fill properties |
| `docs/research/` | My early thinking and the memory argument |
| `docs/assignment/` | The class assignment this answers |
| `.agents/state/specs/` | Project goal, specs, journey map, user workflow and build briefs |
| `.agents/state/research/` | Agent research behind each decision |
| `.agents/state/build/decisions.tsv` | Every judgment call in the final build, with its reason |
| `.agents/state/plans/` | The Fileclass migration plan |
| `dev/prototypes/live-anamnesis/` | The clickable prototype the walkthrough video was recorded from |
| `dev/demo/` | Demo video, and clips comparing UI options |
| `dev/examples/exemplar-1/` | A worked example of the expected Atomic notes |
| `GLOSSARY.md` | The project's terms |
| `AGENTS.md` | The rules the coding agents followed |

## License

MIT. See [LICENSE](LICENSE). The starter vault bundles Fileclass and Image Kit, each under its own MIT license.
