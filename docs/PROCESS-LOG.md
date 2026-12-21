# Process log: EDUC 1485 final project

This is my working record of how I built the project with AI. It is not for submission. It feeds the final reflection and the report's AI Methods Note.

The log is one timeline. Entries from parallel sessions are merged by timestamp. Times are local (Eastern). Each entry has a thread tag, what happened, what I decided, what the AI did, and the prompt that steered the work. Prompts are quoted as I typed or dictated them. A prompt that ends in "…" was cut short in the session archive.

Sources: omp session transcripts in this repo and in the vault, the Nov 17 voice memo note, git history, and the CoInk board.

## Threads

| Tag | What it covers |
|---|---|
| ideation | Where the idea came from and how it changed |
| sources | Source notes and readings collected in the vault |
| research | Inventories, surveys and evidence the AI gathered |
| annotation-key | The marks I make while reading (see `GLOSSARY.md`) |
| plugin | The right-click Obsidian plugin in `obsidian-plugin/` |
| skills | Agent skills: which to adopt, port or write |
| atomic-notes | How links become atomic notes |
| co-reader-spec | The live co-reader prototype and spec |
| presentation | The class presentation: spec draft, deck, script |
| assignment | Canvas requirements and deliverables |
| task-board | Where tasks live (TODO.md, then CoInk) |
| tooling | Tools around the work: Tern, show-me, export, devices |
| repo-layout | How the repo is organized: folders, test vault, which skills stay |

## How the idea changed

```mermaid
flowchart LR
  A["Nov 17: quiz agent<br/>(voice memo)"] --> B["Nov 28: 13 source notes<br/>on friction and ADHD"]
  B --> C["Dec 1: source → annotations<br/>→ atomic notes → Anki"]
  C --> D["Dec 1: right-click plugin"]
  D --> E["Dec 2: live co-reader<br/>(prototype + spec)"]
  E --> F["Dec 3: deck and script,<br/>presented in class"]
  F --> G["Dec 14: report, reflection,<br/>artifact due Dec 15"]
```

## Timeline

### 2026-11-17

#### [ideation] Voice memo: the first idea

- I recorded a 17-minute voice memo on the day the project was introduced. The autonotes pipeline turned it into `111726-thoughts-educ1485finalproject` in the vault.
- Most of the memo is background: my ADHD, Anki, and weak AI-made cards. The idea itself takes the last 75 seconds. It is an agent that quizzes me on a note I read, rotates its question types, and tracks stats.
- Key lines from the note:
  - "Friction has to be removed from setting up active recall, so the friction can go into the active recall itself."
  - "Even with recursive feedback, agents struggle to judge what is important and make good cards."
  - "Rereading notes is better than before, but it is still not active engagement."

### 2026-11-28 (vault sessions)

#### 16:08 [tooling] Fileclass map before the project

- I wanted my vault organized before I started the project. I asked for a drawable whiteboard in `/show-me` and a diagram of my fileclass system.
- AI: built `fileclass-map.html` with a whiteboard section.
- Me: renamed "Occasions" to "Event". At 17:33 I told it to "stop asking me mulitple choice questions".
- At 20:49 the AI planned 4 prototypes. I rejected the plan: "The order of those prototypes is not good, and the fact that there's only four … makes no sense". It rewrote the plan as 14 prototypes, one per decision.
- Prompt: "i want you to use /show-me but edit it so there is a whiteboard i can draw on. i am starting a project for a class but need to organize my obsidian vualt. using this skill create a diagram of my fileclass system … then i will draw my own for the edits we need to make based on my experience."

#### 18:18 [sources] TL;DRs of six videos

- AI: wrote TL;DRs of 6 YouTube videos on friction and AI in learning (Genio, Veritasium, Zechner and others) from their captions.
- At 18:20 I pasted a list of ADHD and AI sources. The AI searched the web and summarized all seven.
- Prompt: "do the same for these: Creators and discussions worth exploring …"

#### 18:24 [sources] One vault note per source

- AI: ran parallel agents and wrote 13 source notes with transcripts in `02 AREAS/Class/EDUC1485/FinalProject/Sources/`. All 13 passed the vault validator.
- At 18:50 I asked for a `designed-experience` tag. I approved the list without the borderline notes, and the tag went on 39 notes.
- Prompt: "ok now in my vault i want a note for each of these sources. deploy agents in parallel. add the topics in the tags and also add a a tag in each one called project/ai-educ-finalproj. use this format: …"

#### 18:55 [sources] Class readings out of BookOrbit

- AI: copied 18 class readings with 157 highlights into the vault and wrote a reusable script.
- Me: corrected the highlight format. Highlights go inline, and my notes on them become footnotes.
- Prompt: "For my highlights I don't want an extra highlight section. I want the highlights to be directly embedded in the readings as they are in book orbit. If I have notes within the highlights, make them footnotes"

#### 19:35 [research] Reading system research

- I asked how to make the vault central to how I read. The AI recommended BookOrbit as the sync hub and wrote a draft reading-system spec.
- Me: pushed back on its questions.
- Prompt: "You are asking too many questions. The last question was not that good an answer. … This spec is just for me to have something to be able to revisit and refine. It's a draft spec"

### 2026-12-01

#### 05:01 [ideation] Project kickoff in this repo

- AI: searched past sessions and the vault. It found the Nov 17 memo, a Nov 28 brainstorm and the 13 source notes. It flagged that the artifact, design spec and presentation were due Dec 3.
- AI: turned the memo into notes in `notes/111726-thoughts-educ1485finalproject/`. Its first summary overstated the quiz-agent sketch as the plan. It then corrected itself.
- Prompt: "I'm starting a project here for my AI and education final project. Review my session transcripts. quickly to see if I have talked about it in any other session. but then also check my obsidian vault because I'm pretty sure I have some transcripts and auto notes where I brainstorm what I want to do…"

#### 05:21 [ideation] [research] The pipeline

- Me: defined the pipeline. Source, then my annotations, then atomic notes from the annotations, then Anki cards. It adapts [tuan3w/obsidian-vault-agent](https://github.com/tuan3w/obsidian-vault-agent).
- AI: four cheap subagents searched old sessions and files and found 134 items. It wrote four inventories in `.agents/state/research/`. Main finding: the vault already had untested `atomic-notes` and `anki` skills, and upstream has no Anki step.
- Prompt: "The first note is mostly background motivation and the second is the updated ideas. My goal is to be able to go from source material, then to annotate it. Then based on the annotations to create atomic notes based on my annotations. And then those can be created into Anki cards. … it will sort of be an adaptation of this repo. https://github.com/tuan3w/obsidian-vault-agent… Also deploy cheap subagents to search my old transcripts…"

#### 05:38 [skills] [tooling] Port existing skills, TUI idea

- Me: told the AI to copy everything in the skills inventory into `potential/`. I floated an omp-based TUI so anyone could use the tool.
- AI: copied 28 items into `potential/` with a README. It wrote research on the TUI and on roles for human and AI. It set up `TODO.md` as a Tern board. The TUI stayed an open question and was never built.
- Prompt: "…I think having agent runner interface, like a TUI interface would be cool because it would make it easy for anyone to use. We can make it based in OMP. So that you don't need anything. external and then like all the logins and everything would come from OMP. But figure out how to do that. What dev skills do you want to install?…"

#### 05:43 [skills] [annotation-key] Domain modeling every session

- Me: required Matt Pocock's `domain-modeling` skill in every session, because the project defines an annotation system.
- AI: installed it here and in agent-config, wrote `AGENTS.md`, and started `GLOSSARY.md`.
- Prompt: "https://github.com/mattpocock/skills/tree/main/skills/engineering/domain-modeling This is an important skill to install locally. If it's not in the agen config also, install it there. Um but in this config it should always be used for when we're working. Because we definitely need to define terms. And we're gonna define an annotation system and key and everything"

#### 05:49 [plugin] Right-click plugin: feasibility

- Me: proposed right-clicking a highlight to turn it into a link and an atomic note, with an automatic agent call.
- AI: checked that Obsidian's `editor-menu` event and `replaceSelection()` support both halves. It ran `omp -p` from inside Obsidian with no API keys, and it answered in 0.9 s. The first try hung until it closed stdin.
- Prompt: "But if we can find enough documentation on creating extensions, it would be nice. If you could right-click a highlight and then automatically turn it into a hyperlink. right clicker hyperlink and turn it into an atomic note. with an agent call that happens automatically. Let's check the feasibility of this…"

#### 05:57 [plugin] [annotation-key] First build

- Me: said to start with highlights, empty links and renames, and to learn from how I rename empty links.
- AI: built `obsidian-plugin/` (commit `b9be96a`). "Rename link" uses Haiku, for example `[[pinhole camera]]` becomes `[[PinholeCamera|pinhole camera]]`. It proposed an annotation key and argued that highlighting alone has low value (rereading highlights g = -0.06, self-explanation g = 0.55).
- Prompt: "Well we will make those design choices later, but let's start creating this extension and just start with highlights and atomic notes or and hyperlinks and then the hyperlinks will be empty and I want you to look at how I create empty hyperlinks and rename them. … let's determine what annotations we can allow an agent to make like highlighting dates, highlighting names… reading is kind of passiv…"

#### 06:14 [plugin] [annotation-key] My corrections

- Me: right-click inside a highlight linked only one word, so the AI had to test clicks itself. Its key "kinda just copied" mine without research. A support highlight should mean a fact or "something to remember". My own thoughts go in footnotes, not comments.
- AI: fixed the right-click and wrote `obsidian-plugin/scripts/click-test.ts`, which sends real clicks. It passed 4/4 on 3 runs, with one unexplained flaky failure. It surveyed 21 published annotation systems and offered Keys A, B and C. It recommended B. It dropped its claim about rereading highlights. It derived 14 UX principles from Obsidian docs and 15 plugins.
- Prompt: "You have to figure out how to test the clicks so you can see if they work because When I click inside a highlight it It only clicks the one word. … Your annotation key, you kinda just copied what I had. You didn't actually search for an annotation key, did you? I agree with claim. For support, I think maybe just like it doesn't have to be a support for the claim, it can just be like a fact. Or something to remember. … my personal thoughts would be footnotes. we should use footnotes more…"

#### 06:40 [annotation-key] [atomic-notes] Key A and one exemplar

- Me: chose Key A over the AI's pick, Key B. I asked for one worked example to set the standard for what I take from a reading against what the AI takes.
- AI: recorded Key A in `GLOSSARY.md`: yellow claim, blue fact, empty link, footnote for my thoughts. It wrote the `obsidian-plugin-ux` skill. A vault scan found 4,620 wikilinks, about 12 of them renamed by me. The exemplar in `examples/exemplar-1/` (FPCV03 lenses) has 13 atomic notes and 24 draft cards. It also flagged a math error in the source.
- Prompt: "lets do A. Create a skill from the plugin UX research. Can you search my vault for more empty hyperlinks? I feel like there's more I renamed because sometimes I want it to be in context. … maybe you do one of them and I review it. Because once we have that standard, then I would want to emulate the same thing. differences like what do I want to take from the reading versus what did you take from the reading. But the system itself is the same, right?"

#### 14:19 [skills] Pause the plugin, define the agents

- Me: paused plugin work to define the agents first.
- AI: proposed rename, atomic-note and card agents in scope. Auto-annotation was out. Link suggestion and quizzing were left for later.
- Prompt: "lets leave the extension work tree alone for now and figure out the agents. then we can plug them all in to the ui"

#### 14:50 [skills] [research] Map of upstream agents

- Me: wanted more of the upstream skills and a map of each agent's place in the workflow.
- AI: mapped 13 skills and 20 agents from upstream and drew an Obsidian canvas with 64 boxes.
- At 14:55 I rejected the canvas and asked for it in Tern. The AI deleted it and wrote a Tern plugin in `tern/aieduc-map/` that draws 92 shapes. It confirmed the shapes through Tern's state but never saw them rendered.
- Prompts: "that is an alright starting roster but we need more of the skills from the repo. create a canvas where you map each agent that exists in the repo and where they go in the workflow of the repo: …" and "i wanted a canvas in tern. delete the claude canvas that doesn't look good"

#### 17:23 [tooling] Side session: two shared tools

- This session planned two skills for `~/agent-config` (visual explanation and UI design). It changed nothing in this repo.
- Me: corrected the AI three times. The jobs run in parallel. Visuals go where I want them. Build on my requirements, not on failures.
- Prompt: "oh my why is that relevant. build based on my requirements not based on failures."

### 2026-12-02

#### 12:54 [skills] Finding my first-principles skill

- AI: first pointed at the `feynman` skills in agent-config. That was a dead end.
- Me: asked for a deeper search. The AI found my own unfinished `first-principles` skill in the vault. On Dec 8 it went into `potential/` as SK-29.
- Prompt: "no do a deeper search it was a work in progress so it may be in my vault or something or u may have to check old transcripts."

#### 15:38 [ideation] New direction: an agent that watches me edit

- Me: proposed an [Agentation](https://www.agentation.com)-style system for Obsidian.
- AI: advised against a general version because at least five Obsidian plugins already do it.
- Me: redefined it. The agent watches my edits live and responds by rules I write. It must be "extremely interactive".
- AI: reframed it as an edit-reactive rules engine on Obsidian's `editor-change` event. The right-click rename would become an automatic rule.
- Prompt: "But the difference I want is I don't want to click an element and write a comment. I want to make edits and it's like observing my edits as I make them and editing them as I make them. … a key requirement for this is for it to be extremely interactive. It's not like I leave comments and then later I go to an agent and I tell it to go look at those comments. …"

#### 15:42 [co-reader-spec] Floating questions and suggested renames

- Me: asked for a floating window, like Tern's, when the agent has a question. Escape sends it to a side panel. At 15:43 I chose suggested renames with Confirm, Deny or Discuss, instead of automatic renames.
- AI: designed a CodeMirror popover and a side panel. The agent never edits the line I am on, and Cmd+Z undoes every agent edit.
- Prompt: "For the rename, I'd rather it suggest a rename and I can confirm, deny, or decide in chat. And decide and chat goes to the same like site panel place where the question waits. If I escape a floating link"

#### 15:53 [co-reader-spec] [atomic-notes] Classify before renaming

- Me: added two checks before a rename. Does the link point to an existing note? What kind of atomic note is it? The rename rule depends on the kind.
- AI: matched by filename, alias and near match, and always offered "link to existing" and "make new". It used the 8 kinds in the `atomic` fileClass.
- Prompt: "redo that mermaid without crossing lines but i agree. also before renaming it needs to classify the hyperlink. first, is it referencing an already existing note? second, what type of atomic note is it? the renaming will differ per potential atomic note type."

#### 17:01 [co-reader-spec] [presentation] Prototype and video

- Me: asked for a polished prototype outside Obsidian, with a visible agent cursor and a video walkthrough.
- AI: built `prototype/live-coreader/index.html` and a 90 s video in 12 steps. It wrote a prototype spec and a FEYNMAN explainer.
- At 17:55 I asked for new atomic notes to start with a definition from the source sentence, and for questions in `%% … %%` comments that the agent answers. The AI re-rendered the video at 106 s.
- Prompt: "Right now I want you to spec out a prototype and it doesn't have to use obsidian actually, but I want a really nice user interface where Where the agent kind of controls a cursor … maybe the blinking agent cursor. I think just like adds a little bit of excitement … create a prototype of how this would look and create like a video walkthrough kind…"

#### 19:14 [co-reader-spec] The co-reader is the artifact

- Me: made the co-reader the Dec 3 artifact. Priorities: full spec, baseline skills, polished UI, and "good" function.
- At 19:17 I corrected the AI. It lacked the information for a full spec, so it should write one with clear open questions.
- AI: wrote `.agents/state/specs/2026-12-02-spec-live-coreader.md`: four rules, four skills with JSON in and out, 16 checks, and open questions OQ-1 to OQ-12.
- Prompts: "q1 yes as far as we can get. the important part will be the full spec and the baseline of the skills, polished ui and "good" function we have more time to refine" and "You do not have enough info to write the full spec yet. You can write it though, continue but leave the open questions clear that I will answer"

### 2026-12-03

#### 13:02 [assignment] Design spec draft

- AI: read the six earlier project sessions and wrote `presentation/design-spec-draft.md` with `[YOU]` gaps for me. It named my strongest story: I now contradict my Nov 17 claim that AI cannot make good cards.
- Prompt: "I need you to read all my transcripts from this project. the past couple days mostly. i need to make my presentation for this class. here are the requirements: … Lets discuss and write out answers (can be in rough bullet point form) then we can make an html slideshow"

#### 13:05 [co-reader-spec] The cursor

- The AI said no cursor needs screen recording, because the agent edits text through the editor API.
- At 13:14 I chose a vim-style cursor that moves only by vim commands and drifts while I read. At 13:32 I reversed this, because the drift was distracting. Now it rests at the start of a paragraph and moves only when it scrolls out of view.
- Prompt: "the agent moving around is actually a little distracting. only have it move when the user scrolls and its no longer in view. otherwise have it stay at the beggining of each paragraph"

#### 13:09 [research] Memory argument

- AI: wrote `presentation/memory-argument.md` with six objections and a defense for each. It pushed back on my phrase "move friction out of active reading", because choosing what to highlight is the effortful part.
- At 13:18 I corrected myself. Friction stays in active reading and active recall. It leaves only the typing and organizing of artifacts. Norman's cognitive artifacts is the main class concept.
- Prompt: "Yes cognitive artifacts is the main class concept i think. and i misspoke. friction is concentrated in active reading, deciding whats important as you read, and also to active recall, and moved out of typing and organizing cognitive artifacts. What is still left up to the user is also their level of understanding before they get to the anki stage, and how they use anki …"

#### 13:39 [assignment] Friction is a means

- Me: reframed friction as the means to a designed experience, not the goal. Typed questions with quick answers are part of the solution.
- AI: proposed numbered edits P-1 and S-1 to S-5. I approved all of them.
- Prompt: "friction is just the way by which I as the developer am creating a designed experience with the goal of having the user be able to more meaningfully and actively engage with their material. so what we have is one thing, but also the ability to type questions in the doc and have them answered quickly is part of it."

#### 13:49 [presentation] Deck review by slide comments

- AI: built `presentation/co-reader-deck.html` and added per-slide comments and text edits to the `show-me` skill.
- The comment monitor was not running when I first pressed Respond. After that, the AI resolved each comment. It added a slide on Obsidian and Anki, split the problem into two cards, and moved to superscript citations. Only research and course readings stayed as sources.
- Prompt: "why is this agent not responding. i told it to respond to my comment on the slide. make sure the monitor is active"

#### 14:05 [presentation] Evidence order and cuts

- Me: caught a stat used too early. The Minear 22% figure leaned on "retrieval helps" before the deck showed it. I also asked for "g" to be defined. The session lessons later record a stat error from this slide.
- At 14:09 I asked what ICAP is. The AI explained Chi and Wylie (2014), and ICAP went on the Norman slide.
- Me: cut hard. The deck went from 26 slides to 15 and from 17 sources to 9.
- Prompt: "I feel like there is a better reference than "22% of ADHD students never test themselves, though retrieval helps them as much as anyone (Minear)." bc we never established that retrieval helps anyone in this presentation. or maybe we just need to change the order of this evidence. and we need to say what g means."

#### 14:22 [presentation] [tooling] Script and export

- AI: wrote `presentation/script.html` with ICAP background, fold-away slides and a pace timer for my iPad.
- The AI first exported a PDF. I wanted the HTML page without the comments tab.
- Taildrop to the iPad failed with a 502, so I used AirDrop. The iPad still did not connect over Tailscale.
- Prompt: "I wanted the html page. but remove the comments tab I want it ready for a presentation"

#### 18:40 [presentation] Commit

- Commit `1801c56` added the deck, the script and the spec draft. I later presented the deck in class.

### 2026-12-08

#### 10:24 [task-board] Session close

- AI: wrote the session diary `.agents/state/sessions/2026-12-08-presentation-deck-script.md` and a vault session log.
- Open after this: fill the `[YOU]` gaps in the spec draft, and turn it into the report.

### 2026-12-14

#### 22:01 [task-board] CoInk replaces TODO.md

- AI: built a seven-column sticky board on the CoInk board "EDUC Proj", edited `AGENTS.md`, and deleted `TODO.md`.
- At 22:08 the AI read Canvas in my own Safari window. I told it to stop, and it moved to the new window. It wrote the `assignment/` files.
- At 22:23 I corrected it. It missed my pin that says everything is due Dec 15. It redid the plan with every deliverable due Dec 15.
- Prompts: "i want to start using coink for this project. replace the task board. edit the agents.md. give a rundown of where we are and your understanding of our plans, then i will edit the coink whiteboard." and "Everything is due the 15th my comment literally said that"

#### 22:45 [task-board] Where each session stopped

- The AI first summarized all 35 open sessions. I narrowed it: "Only for the education project". It flagged that the agent roster from Dec 1 was never settled.

#### 23:00 [task-board] This log

- I pinned a request on the board for this process log, built from session transcripts and merged by timestamp.
- AI: asked me five scope questions first. Then it read 10 sessions across the repo and the vault with four parallel subagents, wrote this file, and added an `AGENTS.md` rule to keep it current.

#### 23:27 [repo-layout] Organize repo, first pass

- AI: committed the prototype, the specs and the session diary (`ec46de3`) and gitignored the 37 MB of video stills. It deleted `FEYNMAN/` and the deck's comment files. Then it sent a layout form. I cancelled it.
- Prompt: "ok now i want to work on the organize repo section of the board"

### 2026-12-15

#### 00:25 [repo-layout] [tooling] Wrong skill for the job

- AI: recommended `grill-with-docs` from the Matt Pocock harness.
- Me: corrected it. Grilling assumes I already know the answer, and I don't know what good repo organization looks like.
- AI: switched to `how` (pstack) to explain where each folder belongs, then `decision-brief`.
- Prompt: "IDK what good codebase architecture or organization is. grill me should not be the main skill for this"

#### 00:33 [repo-layout] Placement explanation

- AI: a read-only subagent mapped every folder, everything that points at it, and a target layout. It found that the test vault was broken: the reset script still used the old `YoutubeCourses/` path after I reorganized my vault. The AI recommended doing only the test vault today and the folder moves after I submit.
- Prompt: "where should each folder in this repo live? Separate prod (plugin, agents/skills) from dev (prototypes, test vault, examples) and class deliverables"

#### 04:04 [repo-layout] Answers in ink on the board

- I answered on the CoInk frame with a pencil. The AI could see my ink but not the transcript under it, so it confirmed its reading of each note before acting.
- Me: do everything now ("Just fix the link, should not take more time"). Rename `class/` to `docs/`. Remove skills that repeat the global harness. Delete the Tern agent map. Move the process log to `docs/`. Do not move anything out of `.agents/`.
- AI: moved folders with `git mv` into `dev/` and `docs/`, wrote a root `README.md` map, fixed every path reference, and kept 3 of 11 skills. It built `dev/aieduc-testvault/` with 3 of my 53 plugins: `aieduc-annotate`, `fileclass` and `image-kit`. The reset script now restores the committed vault instead of copying my live vault.
- Dead end: the AI ran the new reset before it committed the vault, and `git restore` deleted the uncommitted copy. It rebuilt the vault from my real vault, committed it, and then tested the reset again. The vault README now warns about this.
- Prompt: "look at my annotations that respond to this"

#### 04:18 [repo-layout] Second round of ink

- Me: answered on the frame again. I opened the test vault in Obsidian. I decided OQ-11: pipeline skills ship packaged with the plugin, with initial recommended settings. Templater "doesn't matter". I asked for more notes from my vault "for diversity of content" and told the AI to delete the Tern leftover ("Do it"). In green ink, I noted that I will explain the repo layout and why in the report or the reflection.
- AI: added four notes of different kinds to the test vault: a highlighted class reading (Winner 1980), an essay (Berry), a paper with figures (Epistemic Laundering) and an autonotes lecture note. It recorded OQ-11 in the spec and deleted Tern's `aieduc-map.path`.
- Prompt: "check board"

#### 04:40 [repo-layout] Trim the test vault

- Me: wrote "get rid of this" next to the autonotes lecture note. I also checked off "Draft report" and "Organize repo" on the board.
- AI: could not see which line my arrow pointed at, so it asked. Then it removed the note from the test vault.
- Prompt: "response needed"

#### 05:05 [repo-layout] [sources] More kinds of notes in the test vault

- Me: asked for an autonotes SIBMI lecture (Andrew Beam), one Coulombe Lab meeting, one Surgical Informatics Lab meeting, and a full scientific paper from arXiv. I also asked whether the arXiv HTML converts easily to Markdown.
- AI: copied the Nov 18 meeting notes from both labs. It found that every July SIBMI note in my vault is blank (the transcripts exist, but the pipeline never wrote the notes). I chose to have the `detailed-notes` skill write the Beam note into the test vault only. The first subagent refused the medical transcript, and a second model wrote it: 78 units, partially verified because of ASR errors and no slides.
- AI: converted the arXiv paper (EgoXperience, 2610.26625). Plain pandoc lost every table and figure caption and wrapped the equations in code blocks, because arXiv's LaTeXML builds tables from `<span>` elements. A small script fixed that, and the AI checked the result in Obsidian with screenshots.
- Prompt: "also add a note from autonotes from one of my lectures this summer from sibmi. do the andrew beam one. and add 2 notes from meetings, one from the coulombe lab and one from the surgical informatics lab. and make sure there is one that is a scientific paper. lets do this one: https://arxiv.org/html/2610.26625v1. does the html make it easy to convert into a markdown file?"

#### 05:20 [repo-layout] A PDF for later

- Me: asked for one PDF in the test vault, "just in case i decide to build a feature for processing pdf annotations". It should be my most recent download.
- AI: copied the Roddan 2024 hyperspectral paper (10 pages) into the test vault. It found only link annotations in it, no highlights or comments.
- Prompt: "add one pdf too just in case i decide to build a feature for processing pdf annotations: it should be the most recent download"

#### 04:50 [co-reader-spec] Project goal before feature specs

- Me: on the board I wrote the next steps in ink. "Finalize Project Goal": open ideas can stay open, and the spec should leave the agent room to work, with a subsection for each feature. Then "Work on Specs": I want to change how I write specs, so they are less constrained and planned differently.
- AI: read the ink, the design spec draft, the roles research and the Dec 2 co-reader spec. It drafted `.agents/state/specs/2026-12-15-project-goal.md`. The draft keeps two pairs of roles apart: the reader and the co-reader agent in the tool, and me and the coding agent in building it. It also sets a lighter shape for feature specs, lists the features, and ends with four open questions for me. It put a sticky on the board next to my ink.
- Prompt: "go to my open coink board, we are on the finalize project goal step. the goal of this doc will be to completely outline my intent + what your jobs are + what my jobs are + where we collaborate. before we make specs for each feature in a similar manner"

#### 05:30 [co-reader-spec] Comments on the project goal

- Me: I edited the intent myself and left 15 comments in the doc. The agent's rules were too strong: "Nothing changes without Confirm" was too concrete, and the agent may propose highlights when a reader does not want to annotate. I removed options and recommendations from open questions: "The agent should provide the information Benjamin needs to make a decision." Cards go straight to Anki with no confirm step. The annotation system becomes the first feature. I questioned feature 4.1 because it seemed to repeat suggested connections. I asked for different answer skills per question type, and for the agent to ask back. I set the live scope to everything up to 4.5, and I agreed that "Rule" stays the word for agent behavior.
- AI: applied the clear edits in the doc and left a reply under each of my comments. It recorded OQ-9 and the new live scope in the Dec 2 spec, and added **Rule** to `GLOSSARY.md`. Four parallel subagents wrote research files on edge-case elicitation and spec sections, note connections (with timings measured on my Mac), question types and asking back, and the annotation system. The AI then posted six fact-only cards (AE-D1 to AE-D6) on the board. AE-D1 flags that 4.0 and 4.1 are not designed yet, and the deadline is tonight.
- The research found a conflict in the repo: the design spec draft calls ask-and-answer "interactive" in ICAP terms, and the memory argument calls it "constructive".
- Prompt: "left a bunch of comments in the doc. respond to them. if they require discussion use coink. if there is clear research to be done do that before posting to coink"

#### 07:35 [co-reader-spec] Answers in ink on the cards

- Me: answered on the cards in ink. AE-D1: "Did I state that? We are building the whole thing." The scope is 4.0 to 4.5, not tied to the deadline. The AI had read my "everything up until 4.5" as "live today". AE-D2: the main mark is a link followed by a label comment, `[[term]]%%definition%%`. The agent may infer the kind, and then I must confirm. Each kind gets its own title format. AE-D3: agent highlighting is out of scope, maybe highlights in general. Checking the last-edit time before a re-push is "great". I asked the AI a question back: how do you remember what you read without direct annotations, and how does that differ by source type? AE-D5: maybe a skill similar to feynman, where I explain and the LLM refines. Maybe the reader sets a depth per source, which decides whether the agent answers or asks back.
- Me, on process: "why are you making me go read another doc? That defeats the purpose of this whiteboard. Add at least the relevant details & if I want more context I can read the doc." The cards had facts, but they pointed to research files.
- AI: applied the settled decisions in the doc and removed the closed comments. It kept the open comments, rewrote the open questions as information only, added **Kind label** to `GLOSSARY.md`, and added the board rule to the doc's collaboration section.
- Prompt: "i responded on the coink. read those. i agree with most of what is in the spec. make the edits for the completed ones and remove the comments. leave the ones we're still discussing open"

#### 07:50 [task-board] Open questions go on the board, not in chat

- Me: corrected the AI a second time on how to use the board: "STOP GIVING ME A LIST OF OPEN QUESTIONS. use the whiteboard for the purpose i created it for. move shit around if you need space andor draw arrows". Its last two replies had ended with lists of open items and unclear ink.
- AI: moved the second row of cards and my ink on them 440 units down. It added a grey status card under each discussion card, with what is settled and what is still open, and drew an arrow to each card. It put highlight boxes on the four pieces of my ink it could not read for sure. A subagent researched my AE-D3 question (how to remember without annotating, by source type), and the answer went on a purple card next to AE-D3 with the numbers on the card.
- Prompt: "STOP GIVING ME A LIST OF OPEN QUESTIONS. use the whiteboard for the purpose i created it for. move shit around if you need space andor draw arrows"

#### 08:20 [co-reader-spec] Third round of ink

- Me: answered on the board again.
  - AE-D4: I agreed to replace 4.1 with connections ("select text or ask in chat"). A local index is fine "as long as it's effective".
  - AE-D2: "Question should not be a kind." I asked whether argument and main idea should be highlights, and told the AI to "Do research to figure out a good system".
  - AE-D3: "why should a re-push not only push new stuff?"
  - AE-D3 answer card: "these suggestions must fit into the workflow we are building", so "we should just probably do recall after reading". Then: "how? do research for a good method".
  - AE-D5: yes to a depth per source. I wrote "Do research!" on the two open items, confirmed "compare to write-like-agni skill", and wrote "MCQ + optionally the user gives reason for their choice".
  - AE-D6: "Idk what you mean by this" on the edge-case method. Also: "edge cases can have recommendations".
- AI: three subagents researched the annotation system, recall after reading, and answer skills with ask back. Each answer went on a pink card next to my ink, with the numbers on the card. The AI explained the edge-case method in plain words and answered the re-push question with facts on a card. It marked AE-D4 settled and removed its highlight boxes on ink I had confirmed. In the doc, 4.1 became "Connections between notes", and edge cases now allow a recommendation.
- Prompt: "left comments"

#### 08:50 [co-reader-spec] I hand three decisions to the AI

- Me: on the recall card: "It has to fit into the workflow: read -> annotate -> anki. You should figure out how." On answer skills: "If something is simpler with no detriment to the learning, pick that. When I say 'learning' make sure that aligns w/ my class notes." On edge cases: use skills in my harnesses, "pick the best set from one system or find a new one online. I don't want a new skill." On re-push: "this makes sense", and "if I have already started learning a card, don't change it". I circled something on the annotation system card.
- AI: three subagents made the calls. Recall: read, annotate, next-day recall, then Anki, free recall before cued recall, and misses shown at the end. Answers: one skill, two depth levels (Explain and Guess first), multiple choice with an optional "why". The AI defined learning from my class notes as what I can recall, explain and apply without the tool. Edge cases: three addy skills, `spec-driven-development`, `doubt-driven-development` and `interview-me`. It posted each decision on a pink card and recorded them in the doc. It asked on the board whether my circle means system B.
- The recall agent first proposed three depth levels, while the answer agent had cut one. The AI made recall use the same two levels.
- Prompt: "responded"

#### 09:10 [co-reader-spec] Recall belongs in Anki

- Me: on the recall decision: "Why would I recall outside of Anki when Anki is literally for that???" On the edge-case pick: "why not pstack?" On the answer design: "this should be in the extension interface", because "temporary writing shouldn't make notes more messy". I drew an arrow from my circle on system B to the line about the cost of marks for ADHD readers.
- AI: agreed and revised recall. Each source now gets one recall card in Anki, with the agent's idea list on the back. I check myself against it. The blank note, the held cards and the 3-day fallback are gone. The AI read all 60 pstack skills: pstack has no spec skill and no skill that interviews me, so it kept addy. It recorded that the ask-back happens in the plugin panel. It asked on the board whether the circle means "not B".
- Reversal: the AI's first recall design added a step outside the app I already use for recall.
- Prompt: "check ink"

#### 09:30 [co-reader-spec] System C, Anki stats, and autonomy

- Me: "since you cant read i clearly chose C." On recall: "The agent can easily see Anki stats. I'm sure you can figure that out", card stats and overall, so research it and add it to the plan. On the harness card: interviewing me "is not a requirement. Also this isn't that relevant anymore. We are collaborating here", and "once I'm done I want the agent to implement autonomously."
- AI: recorded system C. Everything is a link, claim and argument are kind labels, and there are no highlights. It removed the three highlight terms from `GLOSSARY.md` and updated the Annotation key. A subagent checked the AnkiConnect API. Anki stores only the button pressed, so a weak recall grade opens a list of unlinked ideas for me to confirm, and cards are tagged by source and kind for stats. A second subagent re-picked the harness under the new criteria: pstack (`interrogate`, `poteto-mode`, `figure-it-out`, `show-me-your-work`) instead of addy, because addy stops for review at each phase.
- Correction: the AI misread my C as a circle on B twice, and asked about it on the board both times.
- Prompt: "since you cant read i clearly chose C. everything else i left comments for"

#### 09:50 [co-reader-spec] Cards, fileClasses and UI join the plan

- Me: "You need a plan/skill for making good anki cards. I have done a lot of research on this, I think it's in my vault, search my mac. Refinement may be needed." I asked "what does this mean?" about the per-source stats line. "Need UI skills planned too + use ~/adhd-design". In chat: "automatic property filling with fileclasses needs to be a part of this. i think you can figure that out from my system and the rest of the requirements? ask questions if needed".
- AI: explained the stats line in plain words on the board. Three subagents worked in parallel. The first found my card rules and push scripts and planned one packaged card skill, with the push script blocking bad cards in code because there is no confirm step. The second mapped my Fileclass setup and set fill rules: plugin code fills exact fields, the agent guesses and I confirm, and I set depth and new kinds. The third found `adhd-design` in `~/Downloads` (not `~/`) and paired it with `obsidian-plugin-ux` and two pstack principles. The AI posted each result as a card with its questions for me, and added 4.4a and the UI rules to the doc.
- Prompt: "left coomments. also automatic property filling with fileclasses needs to be a part of this. i think you can figure that out from my system and the rest of the requirements? ask questions if needed"

#### 10:10 [co-reader-spec] What's left, and the build brief

- Me: answered on the fileClass card. Depth: "Neither, only in agent interface". A paper's type "depends if it's a note or the reading. Refer to my definitions in my vault", and "bj-vault-standards should be ported as vault standards". On card count: "I don't know if it should be 1 card per note, maybe 1 per topic? agent can manage". In chat I asked what still needs to be figured out, and said I want the agent to build soon and make a demo video I can comment on. It should log ambiguities, sometimes build several versions for me to pick from, and act as the reader in the demo.
- AI: recorded the answers in the doc. Depth lives in the panel, Anki stats stay in the interface, and `bj-vault-standards` gets ported. It posted a "What's left" card on the board: most items go to the build agent to decide and log, three wait until I test myself, and one needs me now (the go). It wrote `.agents/state/specs/2026-12-15-build-brief.md` with the demo plan. The build uses the test vault and a separate Anki profile, and the review page reuses the deck's comment tool.
- Prompt: "left some comments. what still needs to be figured out? after, i kind of just want the agent to build soon and make a demonstration vid of the full workflow that i can leave comments on. if there are ambiguities it should log them but also decide at times to make multiple versions or prototypes so i can pick. it can act like it is a user highllighting for the demo, then once i give that feedback i can test myself."

#### 10:40 [co-reader-spec] [tooling] Go: rewrite, build, test, demo

- Me: in ink: "I also need a full user workflow mapped out so I can edit. Have every action they can take / feature they can use." And: "Agent needs to rewrite the spec based on all this first", using `specification-writing`, "then build by orchestration, then test (software testing (unit, integration, etc.) + live testing), then debug, then demo". I said to use the test vault, but the agent "can write to my real anki as long as you don't touch cards already there". I also said "get rid of rating fully". In the question form, I answered: "I BUILT IT" (adhd-design). I asked for the workflow map as a Mermaid diagram on CoInk: "deploy an agent to that repo to add that feature if it is not yet possible. it has permission to build and deploy". I also said "rewrite and build straight", with live testing refining the map. New cards go into one fixed Co-reader deck with subdecks per class or topic. The agent may clean up its own unstudied cards.
- AI: asked eight remaining questions in one form. It updated the build brief and wrote the first user workflow map (22 actions, plus a Mermaid diagram). It then launched two agents. One adds Mermaid input to CoInk on a new branch, deploys it and draws the map on the board. The other rewrites the spec and builds the plugin with subagents. That agent then tests, debugs and records the demo.
- Prompt: "look at my comments. ask me any remaining questions"

#### 11:00 [tooling] CoInk draws Mermaid

- AI: a subagent added a `mermaid` input to CoInk's `create_diagram`, with subgraphs drawn as titled frames. It was built on its own branch, away from the `feat/coink-clear` work in progress. All checks passed. It snapshotted the database and deployed 9d0792d to the server, keeping the old binary for rollback. It opened PR #20 without merging. Then it drew the workflow map on the EDUC Proj board at y 8300 to 12600.
- Limit: board arrows are straight. Two long links in the map cross other boxes.

#### 12:05 [co-reader-build] First full build and demo

- AI: the build agent rewrote the spec, then split the build across four workers: core and search index, Anki, agent and skills, and panel UI. It integrated their work and made 14 commits on `feat/annotation-plugin`. All of 4.0 to 4.5, 4.3a and 4.4a now run in the test vault. Five skills ship inside the plugin. An Anki guard in code blocks any write without the `coreader` tag or outside the Co-reader deck, and any change to a card with reviews.
- Tests: 188 unit and integration tests pass. A separate Obsidian instance ran 19 live steps. Two adversary models tried to break the build: Opus proved 10 problems and GPT proved 49. The most serious were fixed, and the open ones are in the spec's edge-case table.
- It built four pairs of versions for me to pick from: where the status line goes, where the kind is confirmed, the Guess-first layout, and how missed ideas are shown.
- Demo: a 3:19 video with 12 scenes, plus 9 clips and a review page where I can pin comments. It used real agent calls and my real Anki.
- Dead end: the demo crashed my Anki once, because it left the Browse window open while notes arrived. Anki reopened with the collection intact, and the demo now avoids that window.
- Blocked: the repo has no git remote, so nothing was pushed.

#### 16:52 [repo-layout] [co-reader-spec] Test vault only

- Me: I asked why the agent could not use judgment as it does in `bj-vault-standards`. I said Fileclass order matters and asked to script it after we finalize the user flow. I approved the flat layout and settings change for the test vault only. I deferred the system docs and said to hold SDK work while I map out my work. The Pi login does not matter.
- AI: separated judgment about the note from schema validation. It moved the test fixtures into single-level folders, pointed Fileclass at `Templates/`, and updated the test harness for the new paths. It kept the in-progress notes outside the reset baseline. It did not edit my real vault or start the SDK migration.
- Feedback: "why would we not allow for llm judgement like i already do in bj-vault standards?"
- Feedback: "for my fileclasses, order matters so we need to script that into this once we finalize the user flow diagram"
- Feedback: "change the setting in the test vault"
- Feedback: "yes for the test repo only. editting this should be part of the documentation for this system. that is a task for much later"
- Feedback: "doesn't matter"
- Feedback: "Wait for my go ahead i want to map out my work first"

#### 17:25 [co-reader-spec] Review the Fileclass flow together

- Me: I asked to work through the Fileclass flow now.
- AI: put a revised flow beside the earlier draft on the EDUC Proj board. It separated the agent's judgment from class precedence and validation. It asked me to check how extra classes fit in the order and when to rebind an existing note. No plugin logic changed.
- Feedback: "lets do this now"

#### 17:25 [co-reader-spec] Map the work before wiring it up

- Me: My plan is to map the workflows first, then connect the UI and backend to the behavior we want. I asked if that would give agents more room to work.
- AI: suggested walking through a new reading and an existing note with properties I set myself. Once the map says what to preserve and when to ask, build agents can choose how to wire it up and verify it in the test vault.
- Prompt: "overally i think my plan is to building all the maps, then we can connect ui and back end to the desired behavior. and the agents can more freely work? what do you think?"

### 2026-12-19

#### 13:55 [plugin] [co-reader-spec] Match the template video, and plugin or app?

- Me: asked how to make the plugin look like the Dec 2 walkthrough video, and whether it should stay a plugin or become its own app.
- AI: compared stills from `dev/prototypes/live-coreader/walkthrough.mp4` with the Dec 15 demo stills. Most of the gap is styling the panel already allows: one orange color for agent things, a header with a status pill, styled action cards and a dark theme in the test vault. The one large piece is the agent cursor in the editor, which the plugin has never had. The only thing in the video a plugin cannot do is the Dock icon and badge. It recommended staying a plugin, because the reading, the links and the editor all live in Obsidian, and a separate app would have to rebuild them.
- Prompt: "I want to make the plugin look like the template video. how can we do that? and do you still think it should be a plugin or a separate app?"

#### 14:09 [co-reader-spec] Redraw the Fileclass maps outside CoInk

- Me: edited the setup flow on CoInk. The agent picks the type first. That Fileclass supplies the subtype choices. The agent picks a subtype by its definition.
- AI: installed Diagram Design and used it to draw the setup flow and the class stack on [one HTML page](diagrams/fileclass-maps.html). It kept the board unchanged and left the legacy migration and shared binding questions open. No plugin code changed.
- Prompt: "/tan i just made some edits in coink to the map for setting fileclasses. I want you to make that cleaner based on what i have and then I want to create a submap for the actual fileclasses. can you install this skill and use it instead of coink?: https://github.com/cathrynlavery/diagram-design."

#### 14:20 [co-reader-spec] Open the Fileclass maps for markup

- Me: asked to open the maps so I could annotate them and we could make edits together.
- AI: put the existing HTML maps on the EDUC Proj board as a review card with ink, pins, and text edits enabled. It left the maps and plugin source unchanged.
- Prompt: "open it using so i can annotate and we can make edits"

#### 14:23 [co-reader-spec] Switch to the standalone review page

- Me: corrected the AI. I wanted the old `show-me` workspace because CoInk file review was not ready.
- AI: removed its CoInk review card and opened a separate copy of the maps with comments and drawing. The checked-in maps stayed unchanged.
- Prompt: "close that shit i said use the old show-me skill. this part of coink is not debugged"

#### 14:24 [co-reader-spec] Open the submap from its parent node

- Me: clarified that links between sections did not make this one diagram. I wanted to click a node and open the diagram inside it.
- AI: made the binding node open the Fileclass stack and added a way back to that node. It updated the standalone review copy without replacing the ink or comment files.
- Prompt: "these diagrams also arent linked. linked as in you click the part of the diagram and it opens or zooms in to the sub daigram so that overall it is all in one diagram. this is currently a report of 2 diagrams"

#### 14:26 [co-reader-spec] Fileclass paths and corrections

- Me: "there are no issues that need to be flagged inline. filesclasses already enforces data structure and if the agent infers wrong the user corrects it"
- Me: "I need a full user flow diagram here of the file classes"
- AI: removed inline flags from the setup map. It replaced the linked class stack with a workflow for all five types, from subtype choices to binding and correction in Properties. No plugin code changed.

#### 14:40 [co-reader-spec] Rebuild the Fileclass map as the main spec

- Me: said the map was "quite literally terrible to read". I pointed to the type → subtype tree I had started on CoInk and wrote "Rest are irrelevant for now" beside log and action.
- Prompt: "I WANT THE FULL USER FLOW. . dont have intersecting lines. you need to show all the fucking options so that I can audit it properly. this will be the main spec"
- AI: rebuilt `fileclass-maps.html` with the diagram-design skill. The page has three parts. A setup flow shows every branch, including log or action notes and rebinding after you change the type or subtype in Properties. A tree lists every subtype of note, transcript, and reading, with the class it binds and its required fields. A table lists every field by class. Shared subtypes repeat under each type, so no lines cross. It used the larger type sizes and broke the skill's 9-node limit, because I asked for every option. It also surfaced three schema findings: youtube and podcast have no class of their own, `class` makes subtype free text, and the `meeting` summary names fields that don't exist.

#### 14:52 [co-reader-spec] New, empty notes only

- Me: "this diagram should assume only new, epmty notes. there is no need to plan for extra complexity of  a legacy type."
- AI: removed the legacy and existing-note branches from the spec. It also removed the log or action exit and the extras. The flow is now one straight path from creating the note to the correction loop. The agent infers the type from the title, since a new note has nothing else. That choice is open question 1.

#### 14:57 [co-reader-spec] Fill properties, one field one meaning

- Me: left six comments on the spec. The agent infers the type "from the title + content. if a note is empty the agent can still infer". "fill properties command must be run". The correction loop "is irrevlant for now. if the user changes anything that is on them". youtube and podcast bind media: "Yes obviously".
- Me: "STOP LOOKING AT THE SCHEMA SUMMARY. Matter of fact delete it. it is not updated. look only at the file classes themeselves. then fix this diagram"
- Me: "we need to sort this out so that two classes never define the same field in a conflicting manner. that is bad database management right?"
- AI: deleted the schema summary from the 21 test-vault Fileclass files. It rebuilt the flow as one path, starting when I run a new Fill properties command and ending when the agent stops after filling. It bound youtube and podcast to media, as the plugin already does. It replaced the field table with the four conflicting fields (type, subtype, source, status) and a fix for each. Two decisions stay with me: drop source from note, and rename status per type.

#### 15:10 [co-reader-spec] Two parts: user flow and data model

- Me: "1 no, the majority of notes have a source. 2 I dont think this is neccesary bc having differernt options already accomplishes this. this conflict is if 2 classes that can appear together in a note have the same properties. 3 maybe? what is the best way to model this data? The 2 main things we have to get sorted out are user flow and data modeling."
- Me: corrected the AI's idea of a conflict. Only classes that can stack in one note can conflict, so `status` on each type is fine.
- AI: split the spec into Part 1 (user flow) and Part 2 (data model). It proposed three rules. The Fileclass files are the only source of truth. No two classes that stack in one note define the same field. A field lives at the highest layer that needs it. It drew the model as a layer stack (global, type class, subtype class) that shows who owns each field. Under the corrected rule, three fields conflict: `type`, `subtype`, and `source`. It kept `source` on note. It changed no Fileclass fields and is waiting for my go-ahead.

#### 15:25 [co-reader-spec] Check the spec against the Fileclass docs

- Me: "I want you to refer to fileclass documentation https://mdelobelle.github.io/fileclass/ for all these sugggestions. add that to the AGENTS.md. Also add guidance for when to use diagram design. and if you have other edits you think are needed let me know too."
- AI: read the Schema layer, Modeling, Fields, CLI & API, and Settings pages. The docs corrected one claim. When two bound classes declare one key, the last class wins with its own options. So the subtype pins do narrow the dropdown. The AI had said they did nothing. The docs also added suggestions: bind without `global`, since the test vault already sets it as the Global fileClass; write values through the Fileclass API; stop keeping field lists in plugin code, which had already drifted. It added a Fileclass section and a diagrams section to `AGENTS.md`. It recorded five settled terms in `GLOSSARY.md`: Fill properties, Class stack, Type class, Subtype class, Field conflict.

#### 15:32 [co-reader-spec] Apply the Fileclass fixes to the test vault

- Me: answered the open questions. "1 yes 2 no 3 yes 4 not yet"
- AI: removed `type` from the note, transcript, and reading classes, and `subtype` from the 9 subtype classes. It turned reading's `source` into a list. I said no to losing the requirement on paper, book, and atomic, so those classes keep `source`, but only to require it. That is the one exception to the field conflict rule. The subtype class always binds last, so the required version wins. Fill properties and new atomic notes no longer write `global` into the class list. `entry.js` in the real vault is unchanged.
- Correction: a recall test still set the course with a folder. The AI's Dec 15 change to the course rule broke it, and the AI had said no test depended on folders. The test now sets `course`.

#### 15:42 [co-reader-spec] A subtype class means the same under every type

- Me (Plannotator, 3 notes): remove the log and action box. Move authors up to the reading class, with webpage having it but not required. Then the main point: "class has the same new properties whether it's a it's a note, a transcript, or a reading. So I think that should be a separate file class and maybe we shouldn't do type and subtype ... maybe this diagram just doesn't show it well ... But I don't know the proper way to model the state, and that's why I've been struggling with my organization"
- AI: the Fileclass docs confirm that one note can carry several classes. The data already works that way: `class` is one file and adds course and term to any type. The tree hid that by drawing `class` once under each type. The AI replaced the tree with a table that lists each subtype class once, with the types it joins. That also dropped the log and action box. It added rule 4 to the data model: the type class says what the note is to you, and the subtype class says what the material is. It kept the `type` and `subtype` properties.
- Conflict: moving authors to reading would strip it from notes about a paper or book. That cuts against my note that a subtype class applies the same everywhere. The AI sent the choice to my Inbox and recommended a shared parent class that paper, book, article, and webpage extend.

#### 15:50 [co-reader-spec] Propose a new model, not just a new picture

- Me: "' but it would mean migrating your real vault.' that is not an issue. I want the best organization possible. that is why i have a test vault. you didn't suggest what to do differently"
- AI: had kept `type` and `subtype` to avoid migrating the real vault, and had only redrawn the diagram. Now it proposed a new model based on the Fileclass modeling guide ("a row is a note"). `subtype` holds two different things today: what the material is and what kind of writing the note is. The AI proposed three properties instead: `type` (source or note), `form` (on source notes), and `genre` (on your notes). It also proposed links instead of copied fields, with `source` pointing at the source note and `course` pointing at a course note. No files changed yet.

#### 15:58 [co-reader-spec] The object is a Base, not a note

- Me: rejected the words form and genre and asked to keep `source` on every note. "stop giving me suggestions based on individual properties. the sugestion should be based on how we organize fileclasses." Also: "if i have a class note but no transcript i should not need a note that connects the two ... we have the class and we can easily make a base, which would be this quote unquote note. For that source."
- AI: dropped the source-note hub. It reorganized the proposal around two families of fileclasses. Exactly one class says what the note is. Zero or more classes say what it belongs to. A Base view grouped by a shared value is the object, so no hub note is needed. The Fileclass docs back this: a note can carry several classes, and Bases can group by a property. No files changed yet.

#### 16:00 [co-reader-spec] Map the two class families

- Me: "give me a map for this so i can see the new flow and if i agree"
- AI: built `docs/diagrams/fileclass-model-proposal.html` with the diagram-design skill. It shows the Fill properties flow with every branch, a map of the classes in two families with the parents `work` and `talk`, and a table of five notes seen from two Bases. It opened the page in the show-me workspace for markup. The main spec is unchanged until I approve.

#### 16:09 [co-reader-spec] Families become parent classes

- Me (show-me comments): "tiktok is also an option for media too no? why have you not caught this?" "work is too ambiguous of a name" "I dont want a million bases so these should just be conceptual/latent unless I make a base for it" "remove raw and output. the rest should be their own classes. also class should have a parent as well ... like for me 'lab' would be one, maybe project. ... the schema should be robust. and meeting should also add meeting-type" "I like those two families, should they be parent classes?"
- AI: owned the tiktok miss, since the media class already listed it. It renamed `work` to `publication` and made groups latent, so a Base exists only if I make one. The other note kinds became classes that extend `note`, and raw and output went away. It added a parent for class, lab, and project, and `meeting-type`. It made each family a parent class, so Fill properties can read the choices from Fileclass and a new class becomes a choice once it extends its parent.

#### 16:20 [co-reader-spec] Name the parents role, family, and group

- Me: "role and group are good to start with. affiliation is okay but sounds to formal. what about role and family then affiliation is group?" For meeting-type: "leave freeform entry for now"
- AI: renamed the parents `role`, `family`, and `group`, and made `meeting-type` free text. Since `group` is now a class name, it called notes that share a class and value a "collection" and asked if that word works.

#### 16:28 [co-reader-spec] Approve role and family; switch to CoInk

- Me: "approve", and "yes" to "collection". On the flow: "these side parts of the diagram add unneeded complexity. the agent should just file the file classes then property as efficiently as possible". Then: "also now add this to the main user flow diagram we were working on." Mid-work: "i updated coink, from now on use that for our collaboration".
- AI: rebuilt the main spec, `fileclass-maps.html`, around the approved model and removed the proposal page. The flow is now one straight line: pick the classes, write the list, fill the facts, fill the rest. The spec adds a migration table from today's type and subtype to the new class lists. The AI also caught its own mistake: merging `media-status` into `status` would have lost whether I watched a video, so `media` keeps it. It recorded Role class, Family class, Material, Group, and Collection in the glossary. It also switched the review rule in `AGENTS.md` from show-me to CoInk file cards, and put the spec on the EDUC Proj board. The Inbox rule update failed on a tool error.

#### 16:34 [co-reader-spec] Plugin first, then one agent call

- Me: "why does the plugin do this? why not the agent directly? doesn't this just add latency? collections dont need to be part of the spec"
- AI: the plugin's steps take milliseconds and need no model. An agent writing them would add tokens and risk errors, and it would skip Fileclass's value checks. I was right that the order added latency, though: title, date, and note-author don't depend on the classes. The flow now fills them at once, before the agent answers. The agent then returns the classes and values in one call, and the plugin writes them through Fileclass. Collections are out of the spec. The glossary keeps the term.

#### 16:45 [co-reader-spec] Test Laya on the real vault

- Me: asked whether a decision model would sort faster than an LLM. Then: "yes. also make the model switchable in case someone doesnt have a mac, but lets use laya for now"
- AI: ran a read-only test on 170 labeled real-vault notes. Out of the box, Laya picked the right role class 25% of the time and the right family class 3% of the time. It answered "none" for almost every family question. Rewriting it as split questions, which the system-one skill recommends, raised the scores to 28% and 40%. It takes about 200 ms per note. The first runs were killed because the MLX GPU cache grew until macOS stopped the process; limiting that cache fixed it. The spec now says rules pick the classes first, then a decision model chosen in settings: Laya on a Mac or an LLM anywhere. An LLM fills the other fields. Results are in `.agents/state/research/2026-12-19-laya-class-test.md`.

#### 17:07 [co-reader-spec] Split out the plan; add the whole-app flow

- Me: wrote two notes on the spec card in CoInk. The first marked "What changes from today" and "Migration": "These are relevant to planning/implementation but should not be in this spec. Create separate doc?" The second: "Now let's work on the user flow for the entire app, the draft is in the board, edit it based on what changed. Then add to this doc." On the board draft I crossed out the steps for confirming guesses and setting depth. I circled the two link steps: "These should be the same I think".
- AI: moved both sections and the real-vault question to `.agents/state/plans/2026-12-19-fileclass-migration-plan.md`. It redrew the draft as six diagrams in the spec: the whole app, Fill properties, links, questions, connections and footnotes, and finish, Anki, and back in Obsidian. It applied my marks: no confirm step, one link start that branches on the kind label, and depth set by the note's class. It added two open questions: keep depth automatic, and let new Atomic notes copy their family classes from the source note. It added Depth to the glossary.
- Prompt: "look at my notes on this doc. this doc will become the main spec so lets keep working"

#### 17:25 [co-reader-spec] Compare small models with omp's eval tools

- Me: "doesn't omp have some agent eval tools built in? lets do that and also compare small models. the goal is to see how fast we can get this with minimal "int" or maybe a better metric."
- AI: ran omp's `judge` and `completion` tools, plus a local LFM2 1.2B model, on the same 170 notes. It scored each one by expected seconds per note: the wait, plus 10 s to fix each wrong class. Small and local models failed on the role class. Haiku got both classes right on 51% of notes, and LFM2 on 7%. omp's `judge` got 75% right in about 0.5 s, and 500 characters of input worked as well as 1,500. Results are in `.agents/state/research/2026-12-19-small-model-class-eval.md`.

#### 17:33 [co-reader-spec] The flow was built from an old spec

- Me: "this user flow diagram does not consider the changes I wanted like not using [[word]]%%kind%%. that makes me think it is not fully up to date"
- AI: found the cause. It had redrawn the flow from the 10:11 Dec 15 workflow spec, not the settled journey map from 20:50 that evening. It redrew 1a and 1c to 1f from the journey map. Marking now has a kind picker and a clean marker, with no `%%` syntax. The Atomic note is written at once, but its cards wait for the wrap-up. Pausing to understand now starts with a `/` command and gives the explanation first, then an optional check bubble. Wrap-up now has the agent suggest takeaways, and I decide what matters before notes and cards sync. It removed the Depth term it had added an hour earlier. It reworded Kind label so the term holds no syntax. It marked the old workflow spec as superseded. Two points the journey map leaves open went to the spec's open questions: how the kind picker opens, and whether the Dec 15 recall loop stays.

#### 17:34 [co-reader-spec] Decision: omp's judge picks the classes

- Me: "agreed lets use judge mark that decision"
- AI: recorded the decision in the spec and the research note. Rules pick classes first, then `judge` reads the first 500 characters. The model stays a setting, which replaces "use Laya for now". It removed the Laya question from the spec's open questions. Distilling Laya on `judge` labels is not started.

#### 19:08 [co-reader-spec] Ink on 1c and 1d: superscript kinds, empty notes, chat windows

- Me: inked the spec card. In 1c: show every link to an Atomic note as `[[term]]^{kind}` with a tiny superscript, `[[term]]^{null}` before a kind is picked, and the shortcut is highlight then hotkey. Marking and naming are separate, and naming rules still need defining. The Atomic note starts empty; I open it and choose /fill, /discuss, or write it myself. I crossed out the 8 s undo. In 1d: "don't like / command bc it is hard to connect w/ selection". A highlight marks `^{question}` and "always opens chat in popup window". Windows stay open while the tab is open; /save makes an Atomic note (kind question if none fits); unsaved sessions close with the tab. "Requests should be able to run in parallel given device resources aren't overused."
- AI: mapped the ink onto the rendered card to see what each mark pointed at, then redrew 1c and 1d and switched 1e to a highlight and hotkey. It folded the check-bubble branches into the chat and added four open questions. It added **Question highlight** and **Chat session** to the glossary.
- Prompt: "check my notes in the document"

#### 20:30 [co-reader-spec] Plannotator notes: typed markers, teaching commands, ink cleanup

- Me: left nine notes on the last reply in Plannotator. Kind and question markers can be typed like Markdown. `[[term]]^` opens the kind picker, but a plain `[[term]]` does not. Atomic notes stay empty until opened, because filled notes nobody reads pile up. One resource cap for the whole app sets how many chats run. A chat can end without closing the tab. Connections are out of scope for now. The check bubble becomes teaching commands, one of them `/check-understanding`. Delete my ink once it is answered.
- Me: asked whether the agent should remember how I ask and learn.
- AI: redrew 1c with three ways to write a link (plain, `^` or hotkey, typed `^{kind}`). It redrew 1d with typed `^{question}`, the app-wide cap, teaching commands inside the chat, and an exit branch. It cut 1e down to one line saying connections are out of scope. It answered the memory question: yes, if the memory is the vault plus one profile note I can read and edit, and no if it is a hidden store. It deleted the 809 answered ink strokes from the spec card and changed the AGENTS.md ink rule to match.
- Prompt: "remove old ink once it is responded to"

#### 20:45 [co-reader-spec] Teaching commands settled; memory goes to omp, not the vault

- Me: agreed to `/example`, `/simpler`, `/analogy` and `/why`, and asked for one command based on the write-like-agni or Feynman skill, whichever is better. I rejected memory in vault notes: "i dont want it in the notes, bc that makes my vault messier."
- AI: chose `/feynman`. The Feynman skill guards accuracy, marks where each analogy breaks, and ends with a check question. Write-like-agni is a style for long tutorials with figures and references, which is the wrong shape for a chat reply. For memory it proposed omp's built-in long-term memory, which stores facts outside the vault. The plugin runs omp with `--no-tools`, which turns memory off, so only chat sessions would turn it on.
- Prompt: "since omp may be the backend would one of its memory systems be helpful?"

#### 20:58 [co-reader-spec] Correction: Co-reader has its own omp; memory is Mnemopi with defaults

- Me: corrected the AI. "this app has its own internal omp instance, fully separate from anythign the user has on their computer." I rejected a custom memory: "It should work as a memory system works. I dont want to build custom memory. we just have to decide which system omp has to use." Deleting memories is out of scope. Missed `/check-understanding` questions go into notes so they get cards, and the skill can suggest that. Memory is for what I have learned and the notes I made with the agent. I also noted that the Feynman skill saves a file.
- AI: read omp's memory docs. Of the five backends it chose Mnemopi with its defaults, one memory per vault, kept in Co-reader's own omp folder (`PI_CODING_AGENT_DIR`). The `local` backend waits 12 hours before it reads a session, Hindsight needs a server, and Sharpshooter stores project decisions. It recorded that `/feynman` ships as a Co-reader skill that answers in the chat and writes no file.
- Prompt: "we just have to decide which system omp has to use"

#### 21:05 [co-reader-spec] Skills stay inside the app

- Me: approved moving Co-reader's skills out of the vault. Prompt: "yes change this too"
- AI: found that the plugin already reads its skills from inside its own bundle. The "Install packaged skills" command only copied them into the vault's `.agents/skills`. It removed that command and its test checks, deleted the copies in the test vault, and rebuilt the plugin.

#### 21:05 [co-reader-spec] Anki research started

- Me: asked for detailed notes on Andy Matuschak's spaced repetition notes, a review of the project's earlier Anki research, and a look at existing tools, before writing the Anki part of the spec. I want cards split by purpose: memorize, revisit, and synthesize. I said the wrap-up looks like too much work.
- AI: started four research agents: two on Matuschak's notes, one on existing tools, and one on the project's earlier research. They read the hub, all 35 notes it links to, the prompt and synthesis clusters one hop further, and his essay "How to write good prompts". They checked Gemini's FSRS advice against Anki's docs, and two of its claims failed. The AI saved the four reports and wrote one summary with suggestions, `.agents/state/research/2026-12-19-anki-notes-and-suggestions.md`, and put it on the board. The main finding: no tool picks which notes deserve cards. Memory Machines (Kirkby and Matuschak, 2026) found that a reader's own highlights are the best signal, so the AI suggested dropping the takeaway step and letting the marks choose.

#### 22:10 [co-reader-spec] Anki proposal: review round

- Me: I reviewed the Anki research note in Plannotator and left 24 comments. I asked the AI to "default to disagreeing with me until a suggestion holds merit. i do not want to build complexity that doesn't add significant value". I ruled that empty notes never make cards, that cards are checked before I see them, that there is no limit on cards per note, and that everything stays Cloze. I asked for a thoughts kind, Feynman angles for concepts, more angles on claims, and a check on all the built Anki code.
- AI: reread the Memory Machines report and corrected two of its own claims. The 56% to 78% judge gain needed rated prompts for the same passage, which Co-reader will not have. The "interests mapped in advance" were mapped by the researchers, so the report gives no evidence for an agent summary of my takeaways. It pushed back on the omp advisor and kept one judge pass. It merged Revisit and Synthesize, dropped the intake limit, Dynamic Cards, and the per-kind card limits, and listed what the built code does. Today the plugin pushes cards the moment a note is created, with no review. It flagged that "thoughts" is also a note class name.
- Feedback: "this is not at all a true statement. the whole point is the user is involved in writing the cards, so this blocks making anki cards from notes that have not been reviewed and personally revised by the reader. empty notes should not be card input"
- Feedback: "there should NEVER be limits on cards per note/idea."

#### 22:25 [co-reader-spec] feynman-technique replaces feynman; thoughts class in use

- Me: "stop using the feynman skill. use feynman-technique. is it not more complete??" I agreed to the thoughts kind, said a thoughts card "needs reaction + context", kept the next-day recall card, and asked what decision 4 meant and where `importance-criteria.md` lives.
- AI: agreed. `feynman-technique` adds mechanism before the name, the "bird" test, a ladder of levels, and a coach mode. It is MIT, so Co-reader can bundle it. The AI switched `/feynman` and the definition card angles to it. Before retiring the `thoughts` note class, it checked the vault: 16 notes use it, 14 of them AutoNotes brain dumps. It held the change and recommended renaming the note class to `braindump`.

#### 22:32 [co-reader-spec] Anki decisions closed

- Me: agreed to rename the `thoughts` note class to `braindump` and to bundle `feynman-technique`. I said "simply failing a card twice is not good criteria" and asked for 2 lapses, a leech tag, or both. I said `importance-criteria.md` "is irrelevant".
- AI: set the weak-card rule to 2 lapses, once per card, and dropped the old "last review was Again" trigger. It answered that a leech rule adds nothing: Anki's leech is 8 lapses by default, so every leech already has 2. It changed `stats.ts`, its test, and the card skill, and added "Weak card" to the glossary. It renamed the class in the spec map and the migration plan, and closed every decision in the research note.

#### 23:00 [co-reader-spec] Subagent names and Atomic note titles

- Me: said renaming the subagents `anamnesis-*` was "stupid" and asked for names based on what each does. Then I answered the naming question: "I just want all the titles to have relevant context so I know what they are about/their significance from them." I pointed to three of my notes and asked for instructions in my style that cover every kind, plus a test run.
- AI: proposed role names: `tutor`, `librarian`, `card-writer`, `connection-finder`, with recall waiting on the Anki spec. It read the names I had written into HTML comments after links (`RequirementsforRobustPromptEngineering`, `[PaperName]Contributions`) and drafted `naming.md`. Every title must stand alone, with context added only when needed. It ran Haiku twice on 10 marks in Winner 1980. The second run fixed the long names and the sentence-style claims. The comparison and the article rule still failed.
- Correction: my first rename idea only swapped the prefix. Names should describe the job.

#### 23:30 [co-reader-spec] Formulas and diagrams test

- Me: "do the 3rd image processing note so we can figure out how to address forumalas and diagrams"
- AI: marked 12 things in FPCV03 and had Haiku name them. Formula marks sit on the prose that names the formula. A link cannot wrap a `$$` block or an image. Text alone misnamed one slide: it called the magnification slide `TwoLensSystemDiagram`. With the image attached through omp's `@image` argument, the names came out right in about 4 seconds. The AI proposed that formula and diagram notes start with their `$$` block or image, and that every other note stays empty.

#### 23:50 [co-reader-spec] Formula and diagram notes get written at once

- Me: agreed with the four points, "but then the agent imediately has to write the context that I can then edit. also the properties must be filled properly". Field suffix only on generic terms: yes. I asked what "code builds the filename from the title" meant.
- AI: added formula and diagram rules to the vault-standards skill. The abstract comes first, then the `$$` block or the image, then one line per symbol or label. Haiku drafted the 7 notes in 3 to 6 seconds each, reading diagram labels from the slide. The AI refilled all 22 test notes with the plugin's own front matter builder. It showed a filename function on the 22 titles: 6 differ from what the model wrote, and one model filename did not match its own title.
- AI fix: its own script first quoted a formula line as a diagram's source sentence. It fixed the lookup and redrafted the 3 diagrams.

#### 00:05 [co-reader-spec] Teaching skill writes the context; code lays out the note

- Me: on the formula and diagram rules living in vault-standards: "why would it be a part of this skill. should it not just call one of the teaching skills". I approved the work's short title as context, and claims as short statements.
- AI: moved the explanation rules into the answer skill, which explains passages today. Vault-standards keeps only the note's shape. With the answer skill writing, the explanations improved, but the model copied the shape's heading into the note and broke the `$$` block. The AI switched to structured fields: the model writes the summary, the symbol lines, a quote and a limit. Code copies the formula or image exactly, checks the quote against the source, and assembles the note. Notes took 1.5 to 4 seconds. The quote check caught one quote that was not in the source.

#### 23:44 [co-reader-spec] Titles in code, subagents renamed

- Me: said yes to code building the filename and yes to the subagent names. I asked: "are we almost ready to build the whole thing yet?"
- AI: renamed the skills to `tutor`, `librarian`, `card-writer` and `connection-finder`. `coreader-recall` waits on the Anki spec. It folded the naming rules into the librarian, and the model now returns only a title; `filenameFromTitle()` builds the filename and replaces `dropSmallWords()`. Formula notes are written at once: the tutor writes the words, and code copies the `$$` block and checks the quote. 263 tests pass. Renaming the 22 test notes showed Haiku still breaks rare patterns and changes names from run to run. The AI proposed the same fix again: the model fills in the parts of a title and code assembles it.

#### 23:56 [co-reader-spec] Anki written into the spec; no Co-reader; handoff to agy

- AI: said four items were left before a build plan, and that it would write that plan itself.
- Me: corrected three of the four in Plannotator. On the Anki section: "do it i made all the decisions already". On memory: "we already decided mnemopi". On the name: "no coreader anywhere anymore". On the build plan: "no we will handoff to agy with pstack as the harness."
- AI: the spec already said Mnemopi, so that item was a mistake. It renamed Co-reader to Anamnesis in the code, skills, CSS, Anki deck root and tags, docs, research and specs. The process log, the build logs and one session log keep the old name as history. It folded the recall skill into `card-writer`, because the recall card is now each reading's Revisit card. It wrote spec section 1f from the closed decisions: a flow with every branch, a Memorize and Revisit table, and a kind table. Then it wrote `.agents/state/specs/2026-12-20-build-brief.md` for agy. The brief lists what the code does today against the spec. One gap was a surprise: the code still parses the old `%%kind%%` marker, so `^{kind}` exists only in the spec.

### 2026-12-20

#### 00:51 [tooling] A watcher for the agy build session

- Me: "can you start a watcher for the agy session that i have working right now? once it starts working i think it will run out of tokens. once it does i want the notifier to catch that and continue work using and whatever other skills the orchestrator agent should be given to finish the task."
- AI: found the live agy process and its conversation database, and saw that agy runs on Gemini 4 Neon with 62% of its five-hour quota left. It wrote a watcher that reads agy's steps every 20 seconds and checks `agy -p /usage` every 2 minutes. A quota error or 0% left starts the takeover. No earlier session had ever hit a quota, so the exact error text was unknown, and the usage check is the backup.

#### 00:55 [tooling] pstack principles become how the app is built

- Me: "you should name pstack principles and use them. that should be the main way in which this app is built."
- AI: read the principle skills before using them. It turned the takeover into a script that writes the brief from the state at that moment (Build the Lever), safe to rerun (Make Operations Idempotent), with each principle mapped to the work it governs. It added a "pstack principles" section to `AGENTS.md` so every agent in the repo reads the rule, agy included. Saving the rule to the Plannotator Inbox failed on a tool bug, which it reported.

#### 01:28 [plugin] Agy stalls; the AI takes over

- Agy never ran out of tokens. At 01:13 its own end-to-end check failed at step 1b, and it went idle waiting on a result it never saw. Gemini still had 35% left. The watcher reported 15 minutes with no new step.
- AI: took over without asking, and said so in the Inbox, because the stop it had been told to wait for was not coming. It reran the check and got the same failure. Fill properties had in fact written the authors to the file within 10 seconds, but Obsidian's metadata cache never indexed new notes. That was true with the plugin switched off too. The test Obsidian had been running for 1h43m on the old `/tmp/ob-coreader` profile. Restarting it fixed indexing (103 ms) and step 1b passed.
- AI: committed agy's Fill fix, then handed steps 1c to 1f to one subagent with its own checkout and its own Obsidian on port 9334, so no two agents shared files or a test app.
- Dead end: agy logged units 3, 4 and 5 as VERIFIED 2 to 3 minutes apart. The live check later found bugs in all three.

#### 02:13 [plugin] Agy wakes itself; the AI pauses it

- Agy woke up exactly one hour after its failed check finished, when the result was finally delivered to it. It started redoing the same cache debugging in the main checkout.
- AI: first decided agy should keep the work and told the subagent to stop. The stop message never arrived, because writing to an agent from the shell does not deliver it. By then the subagent was well past 1c, so the AI reversed itself. It paused agy's process with `SIGSTOP`, which keeps the session, and logged the call. Agy's small uncommitted timeout change was saved to a patch rather than merged.

#### 02:32 [plugin] Live check passes 1a to 1f; PR #4

- AI (subagent): fixed 9 plugin bugs the live check found. One example: the plugin asked Fileclass for allowed kinds before the note existed, so no Atomic note was ever made, which was the 1c failure. It also fixed 6 places where the check itself was wrong, for example a wrong tag and test text too thin to earn any cards. Run 11 passed every step of 1a to 1f, and no Anki note or card outside the `anamnesis` tag changed (17206 notes, 18285 cards compared).
- AI: landed the 14 commits, reran check, tests (276 pass) and build on the main checkout, pushed `feat/anamnesis-full-build`, and opened [PR #4](https://github.com/benjamal1/obsidian-anamnesis/pull/4).

#### 15:02 [tooling] The frozen agy session

- Me: "Check the session, I think it's been frozen. And it says it's been running a task for 15 hours". Then: "Why did you kill it?"
- AI: it had paused agy, not killed it, and agy had stayed frozen for 12 hours. The "15 hours" was the age of the process. The task shown as running was a check that had finished long before, but agy was frozen before it could record the result.
- AI: owned two mistakes. I had asked for a takeover when agy ran out of tokens, but agy had only stalled, and the AI took over without asking. It also mentioned the pause only in the Inbox and one line of a reply.

#### 15:05 [plugin] Five gaps closed

- Me: asked "Okay, so did you finish all the work?" The AI said mostly, and listed 5 gaps against the brief. Me: "do 1-5".
- AI: one subagent worked on all 5 in order, because only one test run can touch Anki at a time. It added live checks for the settings Test buttons, memory across chats, cards waiting while Anki is unreachable (a dead port in a new setting, so Anki stayed open), the misses list and the new-angle card. Fill properties now writes known facts before the class pick. Titles now reject "How to + -ing", a repeated subject and more than 8 words. The new checks fail on the old build. It deleted `live-test.ts`, which `verify-e2e` covers. Test runs now delete the empty decks they make. All 21 live steps pass, and 281 unit tests pass.
- Found along the way: the app's omp had lost its login. Both omp copies seem to share one refresh token. The subagent restored the login and did not fix the cause.
- AI fix: the changes arrived as flat edits, not commits. The AI checked that they matched the 9 commits line for line, then landed the commits instead, so each fix stays separate in PR #4.

#### 16:29 [assignment] Report, not reflection

- Me: "ok now how close is it to be ready to release then write my reflection for my assignment and submit it?"
- AI: started reading for the reflection. Me: "I did not ask you to write the reflection. The report for this project has different requirements. you can draft that if you base it on EVERYTHING we did."
- AI: drafted `docs/report/project-report.md` from the process log, specs, research notes and build record, with the four required sections and an AI Methods Note.

#### 16:35 [assignment] Chat history: asked, not requested

- Me: "did you use all of my omp chat history as source material as well? that is the richest material"
- AI: read that as a request and started four agents on 39 sessions. Me: "No, let me review what you wrote without the omp sessions first, the process logs may be enough i did not ask you to use the omp material. i just asked if you did". The AI stopped them.

#### 16:39 [assignment] Errors I had to catch

- Me: "did you actually check pr 4?? and if you found errors, fix them. why would you give me output that clearly has errors in it."
- AI: had not checked PR #4. I had merged it at 16:29. It had also handed over a draft with two errors it already knew about. It checked every cited fact against its source and fixed 9, among them the 22% self-testing figure, the Brown, Collins and Duguid quote ("modeling, coaching, and fading"), and the Memory Machines claim (readers agreed only 39% of the time).
- AI: judged the chat agents' findings. The log already held most of them, and 4 quotes were worth adding. I said yes. Each quote was matched word for word against the transcripts first.

#### 16:57 [assignment] References

- Me: "There needs to be a references section for what you cited"
- AI: built 11 APA entries from my vault's reading notes, the sources' own pages, and resolved DOIs. Every in-text citation has one entry.

#### 18:21 [assignment] My rewrite of the report

- Me: rewrote large parts of the report and left 6 comments: cite Anki, do not name Barkley as if readers know him, a paragraph that "is just a list", replace the last three AI integration paragraphs with how Matuschak and Memory Machines set the split, and a scaffold-fading paragraph that "is not at all clear". Then "fix all typos".
- AI: handled each comment, fixed the typos, and removed the Chi and Wylie reference after I cut ICAP. The body ran to 1,450 words, over the 1,200 limit.
- Me, in the AI Methods Note: the drafts were good where I had already explained my intent, "but every part where the model encountered nuance or chose to infer why I did something I fully rewrote."

#### 18:47 [assignment] Word export

- AI: exported the report to Word with pandoc. I kept editing in Word from there.
- Me: "add once sentence explaining what obsidian is and cite it where i put obsidian is..." The AI found my placeholder in the Word file, not the Markdown, and added the sentence and an Obsidian reference. I renamed the Anki reference, and the AI matched the in-text citation to it.

#### 18:55 [repo-layout] Making the repo public

- Me: "now help me package this plugin so i can install and test, then submit the github repo. the readme needs updating. also i want the repo to be clean so that everything there in the first release is what is relevant for use then also what are the relevant components of my design/build process"
- Me: chose a public repo, id `anamnesis`, version 0.3.0, and which process files to cut.
- AI correction: its first list of texts unsafe to publish missed FPCV, Berry and EgoXperience. Me: "I don't want replacement texts. FPCVO3 is a note that is available online. So is Barry's essay. So is the experience, the ego experience paper." The final cuts were Winner 1980 and its 15 Atomic notes, `Meetings/`, and Epistemic Laundering.
- AI: showed from GitHub's docs that a history rewrite still leaves old commits readable through PRs #1 to #4, and recommended a new repo. I chose the rewrite.
- Me: "honestly, should we just keep the test vault gitignored??" The AI agreed, keeping the Fileclass classes. Me: "nah lets keep it with the cuts as i confirmed before", then "we should have a starter vault in the release for sure still".
- AI: kept `.agents/skills/` on disk but gitignored, because AGENTS.md needs `domain-modeling` and the global harness lacks it.

#### 19:39 [plugin] Packaging 0.3.0

- AI (subagent): moved the tests onto committed sources, made the plugin find omp where the omp.sh installer puts it, and wrote `scripts/package-release.ts`. The script builds the three plugin files and a starter vault with Fileclass, Image Kit (both MIT), the classes, a sample lecture and a Start here note. It also fixed a harness bug: reloading the plugin while it was still loading broke it until Obsidian restarted.
- Checks: 284 tests pass, the full live check and the 17 title checks pass on the renamed plugin, and the starter vault loads and fills properties in a fresh Obsidian.
- AI: landed the commits and opened [PR #5](https://github.com/benjamal1/obsidian-anamnesis/pull/5).

#### 20:12 [repo-layout] README, merge and the demo video

- Me: asked for a "current state" section, "how functional is it now and what are its limitations next steps for development", then "remove the nexts steps section then push and merge".
- AI: PR #5 had already been merged before its last three README commits, so those went through PR #6. I had edited the Demo section on GitHub, and the AI kept my line when resolving the conflict.
- Me: "the demo viid doesnt work fix it". GitHub plays only uploaded attachments, not `.mp4` files in the repo. The AI uploaded the video through GitHub in the Tern browser after I signed in. The first upload failed, and a retry with network logging worked. A signed-out request for the README's video returns the full MP4.

#### 20:30 [repo-layout] Public release 0.3.0

- Me: "the report is final (the docx)", agreed to an MIT license, and said "go ahead" on the history rewrite.
- AI: added the report and LICENSE (PR #7). It rewrote the history with `git filter-repo` to remove Winner 1980, the three meeting notes and Epistemic Laundering at every path they ever had, force-pushed, and checked a fresh clone: none of the 14 paths remain in 105 commits. A full backup of the old history is at `~/Projects/00-class/aieduc-finalproj-archive.git`. PRs #1 to #7 still show old commits, as GitHub's docs warned.
- AI: made the repo public and published [release 0.3.0](https://github.com/benjamal1/obsidian-anamnesis/releases/tag/0.3.0) with the three plugin files and the starter vault. The downloaded assets match the built files byte for byte.

## Open threads
- Agy is paused (`kill -STOP 40891`). Resume it with `kill -CONT 40891`, or end that session now that the build has moved on.
- The report body is about 1,450 words, over the 1,200 limit.
- Toggling the plugin off and on while it loads breaks it until Obsidian restarts. Only the harness is fixed.
- The app's omp and the host omp may share one OAuth refresh token, so one can log the other out.
- A "RangeError: Position … out of range" from mark tracking shows in the console. No step fails on it.
- Some titles still read weakly but pass, such as "Blur Circle?".
- Old cards in Anki: cards pushed before the rename keep the `coreader` tag and the `Co-reader` deck. The guard no longer treats them as the app's cards. Move them or delete them?
- Formulas and diagrams: mark placement, the artifact copied into the note, images sent to the model, and the image-after-its-paragraph convention.
- Distill Laya on `judge` labels (about $3 to label the vault) for local, sub-second sorting? Not started.
- When test-vault Fileclass changes go back to the real vault. Removing "Refresh schema" from `entry.js` waits until then. Tracked in `.agents/state/plans/2026-12-19-fileclass-migration-plan.md`.
- Which parts of the template video's look to build, and whether the panel goes back to the video's rule toggles or keeps the Dec 15 layout.
- Walk through the Fileclass map together. Agree on what the agent can decide and what to preserve before scripting the order. SDK work waits for my go-ahead.
- Document how to change the vault layout and Fileclass setting later.
- Artifact and final reflection, both due Dec 15.
- The agent roster from Dec 1 was never settled.
- Explain the repo layout, and why, in the report or the reflection.
- Open questions 1 to 3 in `.agents/state/specs/2026-12-15-project-goal.md`, section 5.
- Board cards still open: see the grey status cards under AE-D2 to AE-D6 on the board.
- ICAP label for ask-and-answer: interactive or constructive.
