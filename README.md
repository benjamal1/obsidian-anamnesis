# Anamnesis: Active Learning Agent

## Background
Anamnesis refers to Plato's idea, in the *Meno*, that learning is recollection.

Problem: Reading and note-taking are passive by default. You highlight, take notes and never review them, so you forget what you read. Anki works once the cards exist, but good cards take so long to make that often it isn't worth it

What this is: An Obsidian plugin that makes reading active, first while you read and later when you recall. It removes friction from the work that blocks engagement: typing, filing, naming, formatting, looking things up, and making Anki Cards. It keeps friction where engagement happens: deciding what matters, asking questions, and recalling.

This is a project done for my EDUC1485 (AI & Education: Critical and Applied Perspectives) final project. It is built off of some projects I had started trying to improve my notes organization and automate making anki cards, and is backed by concepts discussed in class relating to ... . Details and research are available in docs/.

## Requirements
<!-- Will fill in later -->


| Folder | What | Kind |
|---|---|---|
| `obsidian-plugin/` | The `aieduc-annotate` plugin. `scripts/` holds its test harness. | Prod |
| `dev/aieduc-testvault/` | Committed test vault with only the project's plugins | Dev |
| `dev/prototypes/` | Feature prototypes, for example `live-coreader/` | Dev |
| `dev/examples/` | Worked examples of the expected output | Dev |
| `docs/` | Class work: `assignment/`, `presentation/`, `report/`, `research/`, and `PROCESS-LOG.md` | Docs |
| `.agents/skills/` | Project-only skills the coding agent loads here. `adhd-design` was built by Benjamin Jamal and is installed as is. | Agent |
| `.agents/state/` | Agent research, specs and session diaries | Agent |
