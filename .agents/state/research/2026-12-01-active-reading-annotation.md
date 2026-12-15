# Active-reading annotation: evidence and a key for Benjamin (2026-12-01)

Question: what do we know about marking text while reading (especially for readers with ADHD), and what small key of marks should Benjamin use in Obsidian?

How to read this: "Implies" is my reading of the evidence and is marked "(inferred)" when the source does not say it. Effect sizes are as reported by the authors. "Snippet" means I saw only a search-result excerpt or abstract, not the full text. Vault paths start with `~/BJsObsidianVault/`.

## Short answer

1. Marking alone (highlighting, underlining) does little. Dunlosky et al. rate it low utility. It helps more when it is trained, when it is paired with another activity (notes, a graphic organizer), or when the text is hard and the reader already knows some of the topic. Re-reading your own highlights did not help in the one meta-analysis that tested it.
2. The marks that carry value are the ones that make the reader decide what a passage is doing (a claim, support for a claim, a question) and say something in their own words. That is "constructive" work (ICAP) and "organizing/integrating" work (Mayer). Self-explanation has a medium effect (g = 0.55).
3. For ADHD, the strongest direct evidence is about working memory: extra working-memory load hurts reading comprehension more for children with ADHD. So the key should be small, fixed and cheap to apply, and the marks should move thinking out of the head and onto the page (inferred; the studies are on children).
4. A color key probably helps for finding things on the page, but I found no experiment testing learner-made, multi-color text annotation against plain highlighting. One study warns that cues help only when they are also present at test (the cards will have no colors).
5. Recommendation: 6 marks. Four stay human (claim, support, term link, question or own-words note). Only one kind of mark is safe for an agent (facts: names, dates, places, numbers), and it should be added after Benjamin's pass, not before.

## What Benjamin already has (task 3)

Plugin list is `dev/potential/vault/obsidian-plugins.md` (folders in `~/BJsObsidianVault/.obsidian/plugins/`). Enabled plugins come from `~/BJsObsidianVault/.obsidian/community-plugins.json`.

| Finding | Detail | Source |
| --- | --- | --- |
| No dedicated highlighter plugin | No Highlightr, Colored Highlights or similar in the folder list. | `dev/potential/vault/obsidian-plugins.md` |
| Fast Text Color is installed and enabled | Syntax `~={id} text=~`. It colors the **text** (foreground), not a highlight background, per its README. The vault's colors map to Obsidian CSS variables (`--color-red`, `--color-yellow`, `--color-pink` and so on). Keybinds: R, O, Y, G, C, B, P (pink and purple both use P). | [README](https://github.com/Superschnizel/obsidian-fast-text-color); `.obsidian/plugins/fast-text-color/data.json` |
| He already had a color key | `==Highlight==` = takeaways; yellow = stands out / less important; red = names; orange = titles; green = things to reference back (specifics, examples, things to implement); blue = year or number; pink = term defined. Filed under `archive/`, with a "Triage Status" 1 to 4 scale. | `01 PROJECTS/vault-standardization/archive/My Annotation System.md` |
| The key is applied in agent-written summaries | `~={red}`, `~={blue}`, `~={pink}` and `==...==` appear in EDUC 1485 reading summaries. Who applied them is not recorded (inferred: an agent, since the summaries are written prose). | `02 AREAS/Class/EDUC1485/ReadingsSummaries/092426-cognitioninpractice-situatedcognition.md` |
| Obsidian now has native highlight colors | `==🔴text==`, 🟠, 🟡, 🟢, 🔵, 🟣. Typing `==` suggests colors. There is no pink. | [Obsidian syntax help](https://obsidian.md/help/syntax), [changelog](https://obsidian.md/changelog/) |
| Installed Obsidian | 1.14.4 (`/Applications/Obsidian.app` Info.plist). I could not tell which release added colors. Check by typing `==` in a note. | local |
| Other relevant installed plugins | `text-snippets-obsidian` (enabled, can expand short codes into marks), `templater-obsidian` (enabled), `book-reader` (enabled), `ink` (installed, not enabled). | `community-plugins.json`, plugin list |

Two consequences:

- His old key is mostly **lexical**: names, titles, numbers, terms. That is cheap to apply but needs little understanding. The new idea (claims, support) is **relational**, which is where the evidence points.
- Pink and yellow already mean other things in his old notes. Reusing them for claim and support will clash with notes already marked. Native colors have no pink. His old **green** ("specifics, examples") already means roughly "support", so green is the natural fit (inferred).

## Evidence (task 1)

### Highlighting and underlining

| Claim | Source | Implies for the key |
| --- | --- | --- |
| Rated low utility. "Most studies have shown no benefit of highlighting (as it is typically used) over and above the benefit of simply reading." It "may help when students have the knowledge needed to highlight more effectively, or when texts are difficult, but it may actually hurt performance on higher-level tasks that require inference making." Undergraduates tend to overmark. | [Dunlosky et al. 2013](https://doi.org/10.1177/1529100612453266), section 4 (read in the PDF) | Cap how much he marks. Marking is a start, not the learning step. |
| Meta-analysis, 36 studies. Learner-made highlighting: memory g = 0.36, comprehension g = 0.20 (not significant). College students g = 0.39, school students 0.24 (not significant). With training in how to highlight g = 1.02. With a second activity (note-taking or graphic organizer) g = 0.82. Re-reading what you highlighted g = -0.06. Heterogeneity is high (I² 79% for memory; prediction interval -0.63 to 1.35), and the trained and paired subgroups rest on only a few studies. | [Ponce, Mayer and Mendez 2022](https://link.springer.com/article/10.1007/s10648-021-09654-1) | Pair every mark with a second act (an own-words note, a link, a card). Do not rely on re-reading highlights. Train the key on a couple of notes first. |
| Highlights supplied by someone else: memory and comprehension both g = 0.44. | same | Supplied marks help understanding of the page. But they take the "deciding" away (see the passivity section). |
| Digital reading, N = 170: no main effect of learner-made or supplied highlighting on any outcome. Supplied highlights helped literal comprehension only for readers who resist automatic thinking (high cognitive reflection). The quality of what students chose to highlight predicted literal comprehension and transfer. | [Mason et al. 2024](https://onlinelibrary.wiley.com/doi/10.1111/jcal.12903) (abstract, PDF at [unipd](https://research.unipd.it/retrieve/68cd125f-7bcc-47d7-a587-9d7d00f8f261/Mason_etal_JCAL_2023_highlighting_highlighted.pdf)) | What is marked matters more than that something is marked. A key that steers him to claims and support aims at quality. |

### Self-explanation, elaborative interrogation, generative learning

| Claim | Source | Implies |
| --- | --- | --- |
| Self-explanation: moderate utility, works across materials, tasks and ages. Time cost is not trivial. Effects may grow if students are taught how. Elaborative interrogation ("why would this be true?"): moderate utility, strongest on short factual material, may be limited for people with little prior knowledge of the topic. | [Dunlosky et al. 2013](https://doi.org/10.1177/1529100612453266), sections 1.5 and 2.5 | A "why?" or "in my words" mark is worth its cost. Use it sparingly, on the claims that matter. |
| Meta-analysis, 69 effect sizes from 64 reports: self-explanation prompts g = 0.55 overall. | [Bisra et al. 2018](https://link.springer.com/article/10.1007/s10648-018-9434-x) | Same. This is the best-supported "thinking mark". |
| Eight generative strategies: summarizing, mapping, drawing, imagining, self-testing, self-explaining, teaching, enacting. Generative learning means mentally reorganizing and linking new material to prior knowledge (select, organize, integrate). | [Fiorella and Mayer 2016](https://link.springer.com/article/10.1007/s10648-015-9348-9) ([ERIC abstract](https://eric.ed.gov/?id=EJ1120458)) | Claim/support marking is "organizing". Wikilinks and own-words notes are "integrating". |
| ICAP: passive < active < constructive < interactive. Marking or underlining counts as "active" (manipulating), while writing your own explanation, question or summary is "constructive". The big jump is said to be active to constructive (snippet of a summary document). A 2026 study concludes the empirical base "may not yet be sufficiently robust" (conclusion line only). | [Chi and Wylie 2014, abstract](https://eric.ed.gov/?id=EJ1044018); [Chi and Boucher summary](https://www.stonybrook.edu/celt/design-and-teach/active-learning/itow-applying-the-icap-framework-to-improve-classroom-learning-chi-boucher-accessible.pdf); [2026 study](https://www.sciencedirect.com/science/article/pii/S0959475226001672) | Treat colored highlights as the "active" tier. Put the thinking marks (own words, question) in the "constructive" tier. |
| Practice testing and distributed practice are the only two techniques rated high utility. | [Dunlosky et al. 2013, PubMed](https://pubmed.ncbi.nlm.nih.gov/26173288) | The reading marks are inputs. The learning step is the atomic note and the card. |

### Marginal notes, comment categories, close-reading keys

| Claim | Source | Implies |
| --- | --- | --- |
| A widely used school key separates two layers: marks for surface meaning (who, when, where, vocabulary, important information, with symbols such as circles, squares, underlines) and margin notes for deep meaning (summarize, predict, opinion, connection, question, author's craft, reflection, patterns). Classes "typically generate six or seven" response categories. Practitioner article, no outcome data in the part I read. | [Porter-O'Donnell 2004](https://eric.ed.gov/?id=EJ716821); [PDF](https://www.collegewood.org/ourpages/auto/2014/8/17/63598523/Beyond%20the%20Yellow%20Highlighter.pdf) | Supports (a) a 6-mark cap, (b) splitting cheap symbol marks (agent-safe) from margin thinking (human only). |
| Taking notes while reading is linked to better learning in Kiewra's work. Notes serve two roles: external storage and encoding. Secondary description only. | [arXiv 2509.09840](https://arxiv.org/html/2509.09840v3) (cites Kiewra 1989) | Margin notes are also "externalized working memory". |
| Toulmin parts (claim, datum, warrant, backing, rebuttal) can be taught. In a 53-student study, training in the Toulmin parts did not help everyone, but helped most with complex arguments and with finding warrants; high achievers gained most. Untrained students find warrants and the relations between parts hardest. | [von der Mühlen et al. 2019](https://link.springer.com/article/10.1007/s11251-018-9471-3) | Claim and support are the easy parts. The value is in the link between them: why does this support that? Ask for it as a short own-words note (inferred). Fits argumentative sources. Many of his sources are lecture or video summaries, so a claim/support key will fit only part of them (inferred). |

### SQ3R and PQ4R

| Claim | Source | Implies |
| --- | --- | --- |
| SOAR (select, organize, associate, regulate) beat SQ3R in a study of 138 college students: 20% more relationships, 14% more facts, 13% more concepts. The authors developed SOAR, so author allegiance is possible. A separate dissertation from the same lab found no mean differences among SOAR, SQ3R and students' own methods. | [Jairam et al. 2014](https://kiewra.unl.edu/sites/unl.edu.cehs.kiewra/files/media/file/SOAR%20Vs.%20SQ3R%20copy%202.pdf); [Kasson dissertation abstract](https://digitalcommons.unl.edu/cehsdiss/165) | The evidence for SQ3R and PQ4R as whole routines is thin and mixed. I found no primary PQ4R test. Borrow the parts that match the evidence: a question before or while reading, own-words recall after each section. Do not adopt the routine. |

### Color coding

| Claim | Source | Implies |
| --- | --- | --- |
| Color coding in multimedia lessons (52 people, eye tracking) raised retention and transfer, because it made matching text to picture faster and drew attention to salient items. | [Ozcelik et al. 2009](https://eric.ed.gov/?id=EJ842989) | Color helps **finding** and **attention**. This is design color on a diagram, not learner-made text annotation. |
| Signaling (cues that show structure) meta-analysis, 103 studies: retention g = 0.53, transfer g = 0.33, with lower reported cognitive load. | [Schneider et al. 2018](https://www.learntechlib.org/p/204443/) (abstract) | Supports a consistent visual cue system. Again designer-made cues. |
| Guidance reversal: learners who studied with color cues and were tested **without** them did worst, worse than learners who never had cues. Cues helped most when present at both study and test. Author suggests fading the cues. 82 participants, one task (a made-up bone model). | [Skulmowski 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC8576459/) | Anki cards will have no colors. Do not let color stand in for his own thinking. Plan to fade the colors (inferred). |
| The same paper reports older findings that color coding has no significant effect on text comprehension (Reinwein and Huberdeau meta-analysis, secondhand) and can be distracting in search tasks (Christ 1975). | [Skulmowski 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC8576459/) | Do not expect color alone to improve understanding. |
| Gap: I found **no peer-reviewed experiment** comparing a learner-made multi-color text-annotation key with single-color or plain highlighting. Blog claims like "25 to 30% better recall" and "more than 6 colors overloads you" have no primary source I could check. I ignored them. | search results, not citable | Keep the key small as a precaution (the 6-category figure comes from Porter-O'Donnell, not from a color study). |

### Digital versus paper

| Claim | Source | Implies |
| --- | --- | --- |
| Meta-analysis, 54 studies, 171,055 participants: paper beats screen for comprehension, g = -0.21. The gap is bigger under time pressure, for informational texts, and has grown over the years. It is not found for narrative-only texts. | [Delgado et al. 2018](https://doi.org/10.1016/j.edurev.2018.09.003) ([PDF](https://www.uv.es/lasalgon/papers/Delgado%202018%20dont%20throw%20away%20your%20printed%20books.pdf)) | Reading in Obsidian is fine for self-paced reading. Do not read under a clock. This is about reading, not annotation specifically. |

### ADHD

| Claim | Source | Implies |
| --- | --- | --- |
| Children with ADHD (N = 78): adding working-memory demands cut reading comprehension more (d = -0.67) than for children without ADHD (d = -0.18). ADHD readers were already lower before the added load (comprehension d = 1.02). Training working memory does not seem to improve reading. | [Kofler et al. 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC6301149/) | Extra load hurts. Keep the key short and automatic. Put things on the page instead of holding them in memory. Children, not adults (inferred transfer). |
| College students high in ADHD-inattention symptoms reported more mind wandering in daily life, in a sustained-attention task and in a reading task (snippet of the paper's results). | [Jonkman et al. 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5524389/) | A mark every section or so is a cheap "come back to the text" prompt (inferred). |
| Reading interventions for at-risk readers with ADHD, 18 studies: overall g = 0.96, with decoding work beating comprehension work. | [Chan et al. 2023](https://doi.org/10.1177/10870547221130111) ([ASHA summary](https://apps.asha.org/EvidenceMaps/Articles/ArticleSummary/77429b22-54ce-ed11-8145-005056834e2b)) | Mostly about children's decoding, so little here about adult annotation. I found **no study of an annotation key with ADHD readers**. |
| Easier practice, worse retention: section recall 0.81 in practice but 0.37 at two days, versus whole text 0.54 then 0.45. Held for ADHD participants too. | `02 AREAS/Class/EDUC1485/FinalProject/Sources/SternHalamish2023FreeRecallADHD.md`, from [PMC10715433](https://pmc.ncbi.nlm.nih.gov/articles/PMC10715433/) (from the earlier human-vs-AI roles note) | Chunking helps in the moment but can fool you. One own-words note per section is useful, but should be hard enough to cost a little. |
| Retrieval practice helps ADHD students as much as controls, but unmedicated ADHD students still encode less deeply. | `.../Sources/Minear2023RetrievalPracticeADHD.md`, from [PMC10397724](https://pmc.ncbi.nlm.nih.gov/articles/PMC10397724/) | Add an encoding step that links ideas (his wikilinks), not only testing. |
| Chunking, graphic organizers, prior-knowledge activation and self-questioning are commonly recommended for ADHD readers. | [student paper, UNI ScholarWorks](https://scholarworks.uni.edu/cgi/viewcontent.cgi?article=2382&context=grp) (secondary, weak) | Plausible, not strongly tested. I treat it as a design hint only. |

## Design: a key of six marks (task 2)

Design rules taken from the evidence above:

- At most 6 marks (Porter-O'Donnell's classes land on 6 or 7; working-memory load argues for fewer).
- Each mark makes him decide what a passage **does**, not only that it matters.
- At most about one claim per section (Dunlosky: overmarking; his own `###`-section habit in REV-16 of `2026-12-01-inventory-annotation-atomic-anki.md`).
- Every mark must be plain text that survives export and that an agent can find with a pattern.

| # | Mark | Meaning | Obsidian form | Pattern for the agent | Who |
| --- | --- | --- | --- | --- | --- |
| 1 | Claim | A statement the author asks me to accept (an assertion, a definition-as-claim, a conclusion). | `==🟡 text==` | `==🟡` | Human |
| 2 | Support | Evidence, reason or example for a claim. | `==🟢 text==` | `==🟢` | Human |
| 3 | Term | A word or phrase I want as its own note. | `[[phrase]]`, later renamed `[[ConceptName\|phrase]]` | `\[\[` | Human |
| 4 | Question | I do not get it, or I doubt it, or I ask why. | `%% ? text %%` | `%%\s*\?` | Human |
| 5 | In my words | One line, in my own words, after a section: the point, or why this support fits that claim. | `%% = text %%` | `%%\s*=` | Human |
| 6 | Fact | Name, date, place, number. Orientation only. | `==🔵 text==` | `==🔵` | Agent (after his pass) |

Why these Obsidian forms (alternatives, with reasons):

| Form | Verdict |
| --- | --- |
| Native emoji highlight `==🟡 ==` | Best. Built in, one step (typing `==` offers the colors), no plugin, plain text, and the emoji stays visible if colors are off or if he is color-blind. Check it works in 1.14.4. |
| Fast Text Color `~={yellow} ... =~` | Works and is already used in old notes, but it colors text, not background, and needs a plugin for agents to understand. Keep for old notes. |
| Pink | Not native. Would need Fast Text Color (text only) or a CSS snippet. I suggest green for support instead. |
| Callouts `> [!question]` | Block level and heavy for in-line reading. Use only for an optional end-of-section gist (inferred). |
| Inline tags `#claim` | Adds noise to the tag pane (enabled in his vault) and clutters sentences. Not needed since colors already tag. |
| Footnotes `[^1]` | Good for long own-words notes, but they break reading flow and are numbered. Use for a long reply only. |
| `%% comment %%` | Cheap, hidden in reading view, plain text. Already his "note to agent" habit, so the prefixes `?` and `=` are needed to tell his own thinking from requests (see open question 3). Source: [Obsidian syntax](https://obsidian.md/help/syntax#Comments). |
| Wikilink | Already the handoff to atomic notes. Marks 1 and 2 give the sentence context the agent needs to name the note (inferred; a link inside a highlight should work, test it). |

Speed: use `text-snippets-obsidian` (already enabled) or Obsidian's `==` suggestion to apply marks in one step. Starting a mark has to cost almost nothing (his own rule in the Memo: remove start-up friction, keep learning friction; see `.agents/state/research/2026-12-01-human-vs-ai-roles.md`).

A reading pass, in order (inferred from the evidence, not a tested routine):

1. Skim the headings. Write one `%% ? %%` question if one comes to mind (question before reading).
2. Read one `###` section. Mark at most one claim and its support. Link terms.
3. Stop at the end of the section and write one `%% = %%` line in your own words. This is the constructive step.
4. After the whole note, set `anki-status` as usual. The agent then starts from the marks.

### Which marks stay human, which an agent may add

| Mark or job | Human or agent | Why (evidence) |
| --- | --- | --- |
| Claim, Support | Human only | Deciding what is a claim and how it is supported is the organizing step; people are weakest at the links (von der Mühlen 2019). Quality of what is highlighted predicts comprehension (Mason 2024). |
| Term wikilink | Human only | It is his signal of what matters and is the handoff (Brainstorm, per the human-vs-AI roles note H8). Agent candidates would anchor his view (see below). |
| Question | Human only | Elaborative interrogation and self-explanation need his own gap (Dunlosky 2013; Bisra 2018). |
| In my words | Human only | The constructive step (Chi and Wylie 2014). An agent-written one is exactly the "illusion of competence" the project warns about (human-vs-AI roles note A3). |
| Fact (names, dates, places, numbers) | Agent may add, after his pass | Needs no judgment of importance, so little thinking is lost. It frees him from a low-value chore, and supplied cues cut selecting effort (Ponce 2022, instructor-provided g = 0.44). |
| Defined-term suggestions | Agent may **list**, not mark, after his pass | A list of "terms you did not link" is a diff, not a mark in the text. It can test his coverage without telling him what to think before he thinks. Optional (open question 4). |
| Checking marks match the key (wrong color, missing close `==`) | Agent | Pure format work, no judgment. |

### The passivity risk

Pre-marking by an agent can make Benjamin a reader of the agent's view of the text. The evidence is mixed, so treat it as a real risk, not a proven one:

- Ponce and colleagues state the worry directly: supplied highlights may remove the learner's own selecting. Their data say supplied highlights still help (g = 0.44), but the studies mostly had experts mark the text. An agent's judgment of "important" is not an expert's judgment of the learning goal (inferred).
- Mason 2024: supplied highlights helped only readers who resist automatic thinking. Readers low on that measure got no benefit (inferred: the cue is accepted, not used).
- Color attracts attention to the marked items (Ozcelik 2009). If an agent marks dates and numbers before he reads, his eye goes to dates and numbers, not to claims (inferred).
- AI that lowers effort can lower quality: students using ChatGPT showed less cognitive load but weaker reasoning ([Stadler et al. 2024](https://doi.org/10.1016/j.chb.2024.108386), abstract); an unguarded GPT-4 tutor raised practice scores but cut unaided scores 17% ([Bastani et al. 2025](https://www.pnas.org/doi/10.1073/pnas.2422633122), via search summary of the PNAS paper). Both are not about annotation, but they show the same pattern.
- The project's own earlier note already reached this: offer candidates only after his pass, as a diff (`2026-12-01-human-vs-ai-roles.md`, stage 2 risk).

Guards:

1. The agent never touches marks 1 to 5.
2. The only mark the agent writes is the blue Fact mark, only after Benjamin's own pass, in a color he never uses himself.
3. Fade: after he has used the key on several notes, drop the colors and check whether he still finds claims (guidance reversal; Skulmowski 2022).
4. Judge by tests without the tool, not by how reading felt (earlier note, F8 and F9).

## Open questions (max 5)

1. Is he willing to retire the old key (pink = term defined, yellow = stands out) and use native `==🟡==` and `==🟢==`, and keep old notes as they are? Or must pink stay (which means Fast Text Color text color or a CSS snippet)?
2. How much of his reading is argumentative (claims and support) versus definitional or procedural (lecture and video summaries)? If most is the second kind, marks 1 and 2 may need a "definition" or "step" mark instead.
3. His `%%` comments are currently notes to the agent. Should `%% ? %%` and `%% = %%` be his private thinking and `%% @agent %%` the request, so the agent knows which to answer and which to leave alone?
4. When should facts be marked: after his pass (my recommendation), before it (less setup, more passivity risk), or not inline at all, only as a list at the end?
5. How will we know the key helped? A test: after reading with the key, recall the main claims and their support from memory, with no colors visible, and compare to a note read without the key. Is he willing to run that on a couple of notes?

## Sources not found or only partly verified

- No study of a learner-made color key for text, and no study of an annotation key with ADHD readers. Both are gaps, not negative findings.
- No primary PQ4R test found.
- Several web-search answers were machine summaries. I kept only claims I could confirm in an abstract or PDF I fetched, and marked the rest as "snippet" or "secondhand".
- I did not render Fast Text Color to check that it colors text only; that comes from its README and its generated CSS (`color:` rules, no background rule for text).
