# EDUC 1485 Final Project: Design Spec draft (rough bullets)

Status: draft for discussion. `[YOU]` = needs Benjamin's answer or wording. `[CHECK]` = verify before citing (source notes are agent-written, status needs-review).

Working title: **Co-reader: an AI that reads beside you, not for you**

---

## 1. The Problem

### What learning problem?
- Reading and note-taking are passive by default. You read, maybe highlight, take notes, and never review them.
- Benjamin's own case (Nov 17 memo): "If I focus on taking notes, I cannot also engage with the material meaningfully." Notes pile up in the Obsidian vault and are never reviewed, so they are not remembered.
- The gap is between **reading** and **retrieval**. Anki works once cards exist, but making good cards takes too long to stay consistent.
- So the problem: reading rarely becomes meaningful, active engagement. The work that would make it active (asking questions, connecting ideas, building cards) costs too much setup. Setup is where learners with ADHD, and many others, quit.

### Why does it persist? What has been tried?
- **Highlighting / rereading:** low utility on its own (Dunlosky et al., 2013). Rereading highlights adds nothing (Ponce, Mayer & Mendez, 2022, g = -0.06).
- **Hand-made flashcards:** they work, and making them teaches. But the effort is high and consistency fails (memo section 3).
- **AI-made flashcards / AI summaries:** fast, but the agent decides what matters. Result: bad cards you fix by hand, or long back-and-forth. Either way you could have made them yourself (memo section 3). Also the illusion of competence: output looks like understanding without any thinking (Balmer; Kalaitzidis, "epistemic laundering").
- **Spaced review of notes** (Obsidian Recall, random note): still rereading, still passive (memo section 8).
- Root cause: each fix removes the wrong friction. Tools either keep the setup cost (manual cards) or remove the learning effort too (AI does everything). Copper: ==ADHD friction is the cost of **starting**. Desirable difficulty is effort **inside** the task. These are different things, and tools treat them as one.==
- Learners can't see where the line is (Belsky). Preference is not evidence: students like what teaches them least (Genio; Stern & Halamish, 2023).

### Consequences
- **Learner:** material is "learned" for the exam and then lost. Benjamin: "I cannot explain most of what I learned only in classroom lectures." Time spent on notes that are never used. For ADHD learners, repeated failure to start feels like a motivation problem when it is a friction problem (Copper; Barkley, "a disorder of doing what you know").
- **Educator:** students who appear to engage (notes, highlights, AI summaries) but can't transfer. AI output hides this: better scores with AI, worse unaided (SciencePetr, the Turkey study `[CHECK]`).
- **Institution:** proxies (exams, completion) stand in for learning (memo section 4). Investment in AI tools that raise in-tool performance but not ability. Norman (1991): an artifact can raise system performance without raising the person's ability.

---

## 2. The Solution

### Design goal
- The goal is a designed experience: the reader engages with the material actively and meaningfully, first while reading and later in recall.
- Friction is my design tool, not the goal. I remove it where it blocks engagement: typing, filing, formatting, and leaving the document to look something up. I keep it where engagement happens: deciding what matters, asking, and recalling.
- Meaningful engagement can't be standardized (memo, section 5). So the tool follows the reader's own marks and questions, not a fixed script.

### Two sentences
- Co-reader is an Obsidian plugin that turns reading into a conversation with the text. You annotate and ask questions inside the document, and an AI agent answers them in place and turns your annotations into atomic notes and Anki cards.

* You decide what matters and you do the remembering; the agent does the setup, shows its cursor while it works, and changes nothing without your Confirm.

### Two parts of the experience
1. **Ask while reading.**
   - You type `%% question %%` at the point where you get confused. An answer appears below it within seconds.
   - The answer draws on the source paragraph, follows the Feynman technique, and ends with "check yourself" questions.
   - Works in source notes and atomic notes. The design differs by source type (details later).
   - **ICAP (Chi & Wylie, 2014):** asking a question and getting a reply is the *interactive* mode, the highest level in that framework.
   - **The question comes first:** this matches "time for telling" (*How People Learn*, p. 58) and Estling's "think first, then scaffold." The question is your own thinking.
   - **Point of performance (Barkley):** the confusion gets resolved in the document, instead of sending you off to search.
   - **Immediate retrieval:** the check-yourself questions test you right away.
2. **Keep what matters.** Annotations become atomic notes, then cards: the reader marks, the agent names, drafts and formats, and nothing changes without Confirm.

### Why AI? What can't a simpler tool do?
- A template or hotkey can create an empty note. It can't:
  - read the sentence around your link and judge what **kind** of idea it is (definition, claim, procedure...) and name it to your vault's rules;
  - find that "pinhole camera" already exists as `PinholeCameras`;
  - draft a definition grounded in the exact source sentence, with the quote attached;
  - answer "why is bending power measured as a distance?" in plain language, in place, in the note.
- These need language understanding of **your** text in context. That is the part AI is good at.
- It answers a specific question about this paragraph, at my level, in seconds. A search engine or a textbook can't do that without making me leave the document.
- What AI does **not** do: choose what matters, or do the recall. Those stay with the learner on purpose (Norman: design changes the task; we choose which task the person keeps).

### Core interaction (the walkthrough video, 14 steps)
1. Read the source note (FPCV03, image formation). Select "focal length", type `[[`.
2. Move off the line. The agent's orange cursor goes to the link. A checklist ticks: existing note? none / kind: definition / name: `FocalLength-Lens`.
3. Suggestion box: Confirm, Deny, or Discuss. Esc parks it in the side panel for later. Confirm: the agent types the new target; your words stay as display text.
4. Click the link. The new atomic note starts with a definition taken from the reading, plus the quoted source sentence.
5. Ask a question in a comment: `%% Why is bending power measured as a distance? %%`. The agent answers below it, Feynman-style: one sentence, gist, analogy with where it breaks, "check yourself" questions.
6. Highlight the facts you want to keep. Click "Create Anki cards". Fact highlights become cloze cards; check-yourself questions become basic cards. They appear in Anki.
7. Return to the source and keep reading.
- Video: `dev/prototypes/live-coreader/walkthrough.mp4` (106 s). Built plugin today: right-click a highlight to make an empty link, small agent renames it.

### What I left out, and why
- **Agent auto-annotation / "you missed X" suggestions:** choosing what matters is the learning step (memo; Estling "think first, then scaffold"). Agent picks would anchor my judgment.
- **Quiz / tutor agent** (the Nov 17 idea): Anki already does retrieval well; don't rebuild it.
- **General Agentation-style commenting:** at least five Obsidian plugins already do it. The new part is reacting to edits by rule.
- **Auto-edits without consent:** the agent never edits my line, every edit is one undo step, Confirm required.
- **Explanations nobody asked for:** the agent doesn't pre-explain or summarize. It only answers what you ask, so you keep generating the questions.
- **Mobile, Dock icon:** technical limits (omp and AnkiConnect need desktop).
- `[YOU]` anything else you consciously cut?

---

## 3. The Design Process

### Original concept and how it changed
```
Nov 17 memo        Quiz agent: asks me questions about a note, varies them, tracks stats
Nov 28 brainstorm  Pipeline: source -> my annotations -> atomic notes -> Anki
Dec 1              Skills + right-click plugin (highlight -> empty link -> agent rename)
Dec 2              Live co-reader: agent watches edits, floating suggestion box, visible cursor
```
- Driver 1: the tutor idea assumed the problem was review. Writing it out showed the problem was the setup before review.
- Driver 2: right-click is still a command, and every command is a start-up cost (Barkley: help at the point of performance). So the agent moved from "call it" to "it notices".
- Driver 3: auto-rename became suggest-and-confirm, because I want my words to stay mine.
- Driver 4: rename needed classification first (is it an existing note? what kind?).

### Where the AI surprised me, and what I changed
- **It applied the research too literally.** It argued highlighting is low-value (Dunlosky). I pushed back: the highlight is not for rereading, it's the first step toward a card. Ponce et al. (2022) actually backs this: highlighting plus a second activity g = 0.82. Lesson: the AI cites evidence well but misreads the purpose of my system.
- **It copied my annotation key instead of researching one.** I had to ask again; then it surveyed keys (Adler, AVID, UNC) and we settled Key A (claim, fact, empty link, footnote). Lesson: check whether "research" was actually done.
- **It made things I didn't ask for in the wrong place** (an Obsidian canvas instead of a Tern whiteboard). Lesson: name the destination.
- **It pushed back usefully:** advised not to build general Agentation because five plugins exist. That reframed the project to edits, not comments.
- **The prototype video exceeded expectations** ("absolutely incredible"), which shifted the deliverable toward a polished demo + spec over a half-working tool.
- **It overstated my own memo:** first summary made the 75-second quiz sketch sound like my plan. Detailed notes showed 16 of 17 minutes were motivation.
- `[YOU]` pick the 2-3 strongest for the slides.

### Assumption I no longer hold (pick one) `[YOU]`
- **A (recommended):** "AI can't make good cards, so I have to make them myself." Now: AI can make acceptable cards when **my annotations** decide what matters. The judgment was the hard part, not the typing.
- B: "The tool is something I call." Now: the right help happens at the moment of the edit, without a command.
- C: "Highlighting is passive." Now: highlighting is passive only when it is the end product.

---

## 4. Viability

### Would it work at scale?
- **Technically, partly.** Each action is one small model call on one paragraph. Cost is low per note.
- **Limits:** desktop Obsidian + omp CLI + Anki running + an API account. That is a power-user stack.
- **The harder scale problem is pedagogical:** my naming rules, fileClass types, and annotation key are tuned to me. Another learner needs their own rules. The rules engine is configurable by design, but someone has to set it up.
- A classroom version would need: hosted model, simpler install, teacher-set rules.

### Who might be harmed or left out?
- Learners without Obsidian/Anki literacy, paid AI access, or a desktop.
- Learners who haven't built the skill of choosing what matters: the tool assumes that skill. For novices, the agent's definitions may replace thinking instead of supporting it (illusion of competence; Balmer, Kalaitzidis).
- Privacy: note text goes to a model provider.
- Over-reliance: Vygotsky / Brown, Collins & Duguid say scaffolds should fade. This one has no fade yet.
- Distraction: a live agent could interrupt reading; that's why there is one box at a time and Esc to park.

### What does the design assume about learning, and what if it's wrong?
- **Assumption 1:** choosing what to link is the learning-critical judgment, and formatting the note is not. If wrong (writing the note yourself is where encoding happens; generation effect, Fiorella & Mayer 2016), the agent-written definition removes real learning. Mitigation: definition is quoted from source and flagged needs-review; a next version could ask for my one-line gist first (roles analysis recommended this).
- **Assumption 2:** retrieval in Anki does the rest. Minear et al. (2023): retrieval helps ADHD students as much as controls, but doesn't close the encoding gap. Cards alone may not be enough; the comment-question loop (self-explanation, Bisra et al. 2018) is meant to cover encoding.
- **Assumption 3:** removing setup friction doesn't remove learning friction. If wrong, the tool feels great and teaches less (Genio; Stern & Halamish).
- How we'd know: test unaided recall/explanation days later, not in-session feel (SciencePetr).

### What would a next version address?
- Real evaluation: me vs. my old workflow, delayed recall and "explain it" test.
- Scaffold fading: track which steps I now do alone and turn agent help down.
- Gist-first notes: I write one sentence, agent expands.
- Naming rules for the six remaining note kinds.
- Rules for claim highlights and footnotes.
- Connection suggestions between notes (upstream obsidian-vault-agent strength).

### If it works, what changes?
- **Learner:** reading becomes the start of retrieval, not a dead end. Effort moves from setup to thinking and recall.
- **Educator:** a model for AI that keeps the cognitive work with the student: AI on setup, human on judgment and recall. Visible annotations could show teachers what students judged important.
- **Field:** a concrete design rule: **sort friction before removing it** (Shaffer; Copper; Belsky). Evidence that AI's role can be set by where friction sits, not by what AI can do.

### What would I need to go further?
- Time: the live plugin is Rule 1 of 4 working. `[YOU]` estimate.
- A collaborator in learning sciences to design the evaluation.
- Other learners (ADHD and not) to test whether my rules transfer.
- A faster/cheaper model for the sub-second suggestion box.
- Teacher input on classroom use.

---

## Sources (APA-ish, verify before final)
Course readings
- Norman, D. A. (1991). Cognitive artifacts.
- Vygotsky, L. S. Tool and symbol in child development.
- Brown, J. S., Collins, A., & Duguid, P. (1989). Situated cognition and the culture of learning.
- Kalaitzidis, T. J. Epistemic laundering: Generative AI and the naturalization of misrecognition.
- Bransford, J. D., Brown, A. L., & Cocking, R. R. (2000). How people learn. `[CHECK]` edition

Research
- Dunlosky, J., et al. (2013). Improving students' learning with effective learning techniques. doi:10.1177/1529100612453266
- Ponce, H. R., Mayer, R. E., & Mendez, E. E. (2022). Effects of learner-generated highlighting... `[CHECK]` title
- Chi, M. T. H., & Wylie, R. (2014). The ICAP framework.
- Fiorella, L., & Mayer, R. E. (2016). Eight ways to promote generative learning.
- Bisra, K., et al. (2018). Inducing self-explanation: A meta-analysis.
- Stern, P., & Halamish, V. (2023). Free recall in ADHD. PMC10715433
- Minear, M. E., et al. (2023). Retrieval practice and ADHD. PMC10397724

Practitioner / media
- Barkley, R. ADHD as a performance disorder. Copper. Your ADHD motivation isn't the problem, friction is. Belsky, L. What should students still struggle through? Estling, R. AI is not going to fix your ADHD. Balmer, K. AI is killing your brain. Shaffer, D. K. Rethinking how we learn. Genio. Why does learning need friction? Maurer & Wouters. Designing friction.
