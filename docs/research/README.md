# Research for the EDUC 1485 final project

This folder indexes the research behind the project and sums up what it found. It holds two docs: the memory argument and the Nov 17 voice memo note. The other 16 research docs were written by agents on Dec 1 and stay in [`.agents/state/research/`](../../.agents/state/research/). The links below point to them there. Later decisions are recorded in [`PROCESS-LOG.md`](../PROCESS-LOG.md), [`GLOSSARY.md`](../../GLOSSARY.md) and the [co-reader spec](../../.agents/state/specs/2026-12-02-spec-live-coreader.md). Some facts below were later superseded, and each section says which ones.

## Synthesis

### Evidence on annotation and active reading

Marking text alone does little. Dunlosky et al. rate highlighting as low utility ([active reading](../../.agents/state/research/2026-12-01-active-reading-annotation.md)). Ponce, Mayer and Mendez (2022) report learner-made highlighting at memory g = 0.36, with training at g = 1.02, and with a second activity at g = 0.82. They report rereading your own highlights at g = -0.06. Heterogeneity is high, and the trained and paired subgroups rest on only a few studies. Self-explanation prompts reach g = 0.55 (Bisra et al. 2018). For ADHD, added working-memory load cut reading comprehension more in children with ADHD (d = -0.67) than in children without it (d = -0.18) (Kofler et al. 2019). The doc's own conclusion is that the key should be small and cheap to apply, and it marks that conclusion as inferred, because the studies are on children. On Dec 1 the AI cited g = -0.06 for rereading highlights, then dropped that claim after Benjamin's correction (PROCESS-LOG, Dec 1 06:14). The figure is in the source table, and [`memory-argument.md`](memory-argument.md) still cites it. Benjamin should check it against Ponce et al. before he cites it (inferred).

### Annotation key

The [keys survey](../../.agents/state/research/2026-12-01-annotation-keys-survey.md) covered 21 published systems. The same 8 to 10 categories recur, but the colors do not agree across systems. Almost no system gives evidence for its scheme. Medical students report that they drop systems with 5 or 6 colors after a few months. The survey offered Keys A, B and C and recommended Key B, which has six marks. Benjamin chose Key A instead (PROCESS-LOG, Dec 1 06:40). Key A is a yellow claim highlight, a blue fact highlight, an empty link, and a reader footnote ([GLOSSARY](../../GLOSSARY.md)). The fact highlight follows his correction that support can be "just like a fact. Or something to remember". The survey's own advice for a first document matches Key A.

### Atomic notes and renaming

A vault scan counted 4,620 wikilinks and 342 unique empty link targets ([rename patterns](../../.agents/state/research/2026-12-01-rename-and-atomic-patterns.md)). It found 23 candidate hand-renamed links. The process log rounds this to "about 12" renamed by Benjamin, so the two counts differ. The rename rule keeps his words as display text and gives the target a concept name, for example `[[PinholeCamera|pinhole camera]]` (PROCESS-LOG, Dec 1 05:57). The [fileClass audit](../../.agents/state/research/2026-12-01-atomic-fileclass-audit.md) found that the `atomic` class has eight kinds, but 89 of 103 atomic notes have no `kind`. It also found no field for card IDs. The co-reader spec now classifies a link by kind before it renames it. It has naming rules only for definition and claim (spec OQ-4).

### Anki, cards, and what already exists

The [inventories](../../.agents/state/research/2026-12-01-component-inventory.md) found 134 items. Main finding: the vault already had `atomic-notes` and `anki` skills that had not been tested, and upstream has no Anki step (PROCESS-LOG, Dec 1 05:21). The [upstream comparison](../../.agents/state/research/2026-12-01-upstream-vs-own-skills.md) found two different `atomic-notes` skills that disagree on what an atomic note is for. The current `anki` skill drafts cards to CSV and says never import ([annotation, atomic, Anki inventory](../../.agents/state/research/2026-12-01-inventory-annotation-atomic-anki.md)). The spec proposes pushing cards through AnkiConnect instead, which is still open (OQ-9).

### Plugin, packaging, and UX

The [feasibility check](../../.agents/state/research/2026-12-01-obsidian-rightclick-feasibility.md) found the right-click flow feasible. A live `omp -p` call from inside Obsidian returned in 884 ms with no API keys. The [packaging note](../../.agents/state/research/2026-12-01-omp-tui-and-packaging.md) advised skills and slash commands first, and an Obsidian plugin only later. Benjamin built the plugin anyway, and the omp TUI was never built (PROCESS-LOG, Dec 1 05:38). The [UX principles](../../.agents/state/research/2026-12-01-obsidian-plugin-ux-principles.md) found that Obsidian 1.14 has built-in highlight colors. They also found bugs in the plugin code. They became the `obsidian-plugin-ux` skill. On Dec 2 the right-click design gave way to the live co-reader, which turns the rename into an automatic rule with a Suggestion box (PROCESS-LOG, Dec 2 15:38 and 15:42).

### Human and AI roles

The [roles analysis](../../.agents/state/research/2026-12-01-human-vs-ai-roles.md) says Benjamin is good at deciding what matters and weak at starting and setup. The agent is good at setup, conversion and formatting. It is bad at the thinking that builds memory. Its working rule comes from the [Nov 17 memo](111726-thoughts-educ1485finalproject.md): "Friction must be removed from setting up active recall, so the friction can go into the active recall itself." The spec cites this analysis (H1, H2, A12, F1, C2) for its problem statement. [`memory-argument.md`](memory-argument.md) frames the co-reader as a cognitive artifact (Norman, 1991). It names the main risk: self-made flashcards beat premade ones, d = 0.45 for memory (Pan et al. 2023). Its defense that choosing carries most of that benefit is marked as an inference, because Pan did not test it. The memo said AI cannot make good cards. The design spec draft says Benjamin now contradicts that claim (PROCESS-LOG, Dec 3 13:02).

## Index

| Doc | Question it answers | One-line answer | Status |
|---|---|---|---|
| [active-reading-annotation](../../.agents/state/research/2026-12-01-active-reading-annotation.md) | What does the evidence say about marking text, and for ADHD? | Marking helps when it feeds a second act; keep the key small. | current (its key superseded by Key A) |
| [annotation-keys-survey](../../.agents/state/research/2026-12-01-annotation-keys-survey.md) | What keys do people publish? | Shared categories, no shared colors; recommended Key B. | superseded (Key A chosen) |
| [human-vs-ai-roles](../../.agents/state/research/2026-12-01-human-vs-ai-roles.md) | Who should do each stage? | Human judges and recalls; agent sets up and formats. | current |
| [rename-and-atomic-patterns](../../.agents/state/research/2026-12-01-rename-and-atomic-patterns.md) | How does Benjamin rename links? | Concept name as target, his words as display text. | current |
| [atomic-fileclass-audit](../../.agents/state/research/2026-12-01-atomic-fileclass-audit.md) | Is the `atomic` fileClass ready? | Mostly; no card IDs, and most notes lack `kind`. | reference |
| [upstream-vs-own-skills](../../.agents/state/research/2026-12-01-upstream-vs-own-skills.md) | Which upstream skills to adopt or adapt? | Two clashing atomic skills; upstream has no card logic. | reference |
| [component-inventory](../../.agents/state/research/2026-12-01-component-inventory.md) | What exists for each pipeline stage? | Merged index of five slice inventories. | reference |
| [inventory-annotation-atomic-anki](../../.agents/state/research/2026-12-01-inventory-annotation-atomic-anki.md) | What annotation, atomic and Anki parts exist? | Anki and atomic skills exist but are not piloted. | reference |
| [inventory-capture-and-notes](../../.agents/state/research/2026-12-01-inventory-capture-and-notes.md) | What capture and note tools exist? | Inventory table. | reference |
| [inventory-obsidian-vault-agent](../../.agents/state/research/2026-12-01-inventory-obsidian-vault-agent.md) | What does upstream contain? | Inventory table. | reference |
| [inventory-skills-and-tooling](../../.agents/state/research/2026-12-01-inventory-skills-and-tooling.md) | What skills and tools exist? | Inventory table; copied to `potential/`. | reference |
| [inventory-vault-organization](../../.agents/state/research/2026-12-01-inventory-vault-organization.md) | What organizes the vault? | Inventory table. | reference |
| [agent-runner-note-skill](../../.agents/state/research/2026-12-01-agent-runner-note-skill.md) | What did the agent runner build? | One `note-writer` job; no atomic or Anki logic. | reference |
| [obsidian-rightclick-feasibility](../../.agents/state/research/2026-12-01-obsidian-rightclick-feasibility.md) | Can right-click make a link and a note? | Yes; omp call answered in 884 ms. | superseded (co-reader) |
| [omp-tui-and-packaging](../../.agents/state/research/2026-12-01-omp-tui-and-packaging.md) | TUI, skills, or plugin? | Skills first, plugin later. | superseded (plugin built, TUI dropped) |
| [obsidian-plugin-ux-principles](../../.agents/state/research/2026-12-01-obsidian-plugin-ux-principles.md) | How should the plugin feel? | Follow Obsidian rules; fixes listed. | current (as a skill) |
| [memory-argument](memory-argument.md) | Where should friction go? | In reading and recall, not in the clerical work between. | current |
| [111726-thoughts](111726-thoughts-educ1485finalproject.md) | What was the first idea? | A quiz agent; move friction into recall. | reference |

## Gaps

- No study tests learner-made, multi-color annotation against plain highlighting. Cues may help only when they are present at test, and cards have no colors.
- No study tests agent-drafted cards from learner highlights against self-made cards (the Pan gap).
- How long the wait for a suggestion may be before it feels broken (OQ-3).
- Naming rules for six of the eight atomic-note kinds (OQ-4).
- Whether pushing straight to Anki is acceptable (OQ-9), and the deck policy (OQ-10).
- Whether the tool improves unaided recall, the measure that [`memory-argument.md`](memory-argument.md) proposes. Nothing has measured it yet.
- The agent roster from Dec 1 was never settled (PROCESS-LOG, open threads).
