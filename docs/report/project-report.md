# Anamnesis: project report

Benjamin Jamal · EDUC 1485 · Final project

## Learning problem

The intended learner is someone that wants to do a better job remembering what they read.

The idea came from my personal experience: I have ADHD, and often I read, highlight, or take notes, but I never review them, and when the moment comes to apply something I know I have read about, I often don’t remember or can’t explain a concept well. As a premed, I have used Anki (Anki, n.d.), a flashcard app that enforces active recall and spaced repetition, for years. Anki works once cards exist, but making good cards takes too much time for me to stay consistent, or for it to be worth it without high stakes like an exam.

The research says this is a problem of starting, not of knowing what works. Retrieval practice and spacing are high-utility techniques (Dunlosky et al., 2013). They work as well for students with ADHD (Minear et al., 2023), but in that study 22% of ADHD students reported not testing themselves, while every control student did. One leading ADHD researcher calls ADHD “a disorder of doing what you know” (Barkley, 2025).

Starting friction is the number of steps before work begins (Copper, 2026). Desirable difficulty is effort inside the task, and it is where learning happens. My design goal became to sort friction before using AI to remove the friction that didn’t contribute to learning. I decided that friction belongs in active reading, deciding what’s important as you read, and also to active recall, and moved out of typing and organizing cognitive artifacts. What is still left up to the user is also their level of understanding before they get to the recall stage, and how they use Anki for the active recall.

Norman (1991) gave me the frame for that sorting. He argues that a cognitive artifact does not make a person more capable. It changes the task the person performs. Without Anamnesis, my task after reading is building cards, and I skip it. With it, my task becomes recall, because the cards are built from what I already marked.

## Design choices

I built Anamnesis, an Obsidian plugin. Obsidian is a free note-taking app that stores notes on the user’s own computer as plain Markdown files and lets them link notes to each other (Obsidian, n.d.).

A reading goes through six steps.

1.  I open a source. The plugin fills its properties, and I correct anything wrong. Properties help with sorting notes so they are easy to find later, and connections between notes can be more easily found.
2.  I read and mark. `[[term``]]^``{claim}` links a term and labels its kind. Each link creates an Atomic note that stays empty until I open it and choose **Fill with agent**, **Discuss first**, or write it myself. Formula and diagram notes are the exception: the agent writes their context at once, and I edit it.
3.  A passage marked `^{question}` opens a chat. The tutor explains first, and I can push with `/example`, `/simpler`, `/``feynman` and `/check-understanding`. `/``save` turns the exchange into an Atomic note.
4.  At **Finish reading**, the agent drafts cards only from Atomic notes I have written in. Every card is kept by default, and I skip what I don’t want.
5.  Cards go to two Anki presets. Memorize targets 0.90 retention and Revisit 0.75, with one Revisit card per reading that brings the source back.
6.  I review in Anki.

I started on Nov 17 with a quiz agent, which I dropped because Anki already does retrieval. A right-click plugin came next, but every command was a start-up cost, the friction I meant to remove.

I also rejected:

- agent annotation of the source, because choosing what matters is the learning

- a takeaway session with an agent after reading, because it meant choosing twice (once when highlighting then a second time with the agent)

- pre-filled Atomic notes, because “filled notes nobody reads pile up”

- a connections feature to help you find connections to other notes. This exists in other plugins and also thinking of how the note you’re on connects to other notes is difficulty that shouldn’t be outsourced.

## AI integration

On the first day, I set the split by asking: “What am I good at doing? And what is AI good at doing?” AI enters the app at four points: filling a source’s properties, naming and filling Atomic notes, the tutor chat, and drafting cards. Some work stays with the user by design:

- choosing what to mark
- asking the questions
- writing or approving each note
- doing the recall

Two sources settled where that line falls. Matuschak (n.d.) treats card making as two separate problems, choosing what to remember and writing a prompt for it. A model can write prompts, but it cannot know a reader’s interests, prior knowledge or goals, so choosing stays with the reader. The Memory Machines study (Kirkby & Matuschak, 2026) put numbers on this. Its 42 experienced readers agreed on what to keep only 39% of the time, and filtering by a reader’s own highlights halved the unwanted prompts. So in Anamnesis the user’s marks and the Atomic notes they write in are the selection, and the agent writes cards only from those. An empty note never becomes a card.

The same study shaped the writing half. Its models rarely picked the wrong target, but they often wrote cards that drifted from what the reader meant, and its judges caught missing context far better than drift. So in Anamnesis the agent writes, a judge checks each card for context, and the user’s skip is the check on drift.

## Constraints and tradeoffs

The largest thing I knowingly gave up is part of the generation effect. Pan et al. (2023) found that self-made flashcards beat premade ones (d = 0.45 for memory). From the user’s side, cards the agent drafts are premade cards. Two things limit the loss. In Pan’s study even copy-and-paste cards did better, which suggests choosing the material carries much of the benefit, and the user still chooses in my system. Also, since Atomic notes also start empty, the user still has a chance to think about what they find important or what they are asking before anything gets drafted. I have not tested this on delayed recall.

I also gave up scaffold fading. Brown, Collins and Duguid (1989) describe learning a skill through “modeling, coaching, and fading.” An expert shows the work, coaches the learner through it, then steps back until the learner can do it alone. Anamnesis never steps back. The agent drafts the cards after every reading, so the user never practices writing a good card. That fits me, because I have made Anki cards for years and my problem is time, not skill. It would not fit a beginner. A student who has never learned to write cards, or to judge what matters, could get a tidy deck, memorize it, and never learn either skill, nor select what is truly important to their learning.

Anamnesis is also built for someone who already uses Obsidian and Anki, or is willing to go through the (pretty heavy) friction of learning the systems. That setup is a real barrier for anyone else.

Several things AI made easier make me suspicious.

The tutor is fluent. Epistemic Laundering (Kalaitzidis, n.d.) describes generative AI performing “the gestures of understanding,” and a smooth explanation can feel like learning when it is not. The quote check helps, but only unaided recall in Anki tells the user whether they are learning.

The card judge catches cards that lack context, but not cards that drift from what I meant. A user’s skip is the only check on drift.

Building was easy enough to outrun testing with a learner. In the final build, one agent logged three units as verified two to three minutes apart. A live check later found bugs in all three.

Another large issue for me was communication of my intent when it came to UI. My largest challenges were with the design experience, because I lacked experience to describe what I wanted to my agents without a lot of trial and error, and my agents lacked all context related to a user’s experience while learning and using the app.

Last, Biesta (2007) argues that “what counts as ‘effective’ crucially depends on judgments about what is educationally desirable.” My live checks prove that the app runs: all 20 steps pass, and no Anki card outside the app’s tag changed. They do not yet prove that I learn more. On Dec 15 my agents’ checks missed how the app looked. The AI admitted that build “passed every check and still looks bare,” and it looked nothing like my prototype video. This shows the gap in context that I repeatedly struggled to bridge (and of course never fully could).

## AI Methods Note

- **Claude (Opus 5.5) through omp.** My main collaborator. It ran research subagents, which produced the inventories, source notes and Anki research. It drafted specs with me on a CoInk whiteboard, with comments through Plannotator, and kept the process log. It also built and tested the plugin, under the pstack skill set.
- **Writing.** AI wrote process logs after every step of our process as I instructed it to. It also helped with this draft in synthesizing my logs, specs, research notes, build record and omp chat transcripts, and checked each quote against its source. I had it draft a report, which was very useful for the citations that guided my build process and for the overall shape. The parts of the report drafted where I had specifically explained my intent, reasoning, and/or experience in a previous chat or planning document were pretty good, but every part where the model encountered nuance or chose to infer why I did something I fully rewrote.
- **Collaboration:** I built a system that aimed to make this process more collaborative, a “whiteboard” where I could spatially organize my thoughts and design process. Then I could have my agent do research for me, push back on ideas, and suggest next steps, without losing my train of thought or my original intent, which I feel is a large risk for me in linear LLM chat interfaces.
- **What stayed with me.** I made the design decisions (UX not necessarily UI). I mapped the entire user flow by hand for the AI to build around.

## References

Anki. (n.d.). *Anki* \[Computer software\]. https://apps.ankiweb.net

Barkley, R. A. (2025, February 13). *ADHD as a performance disorder* \[Video\]. Myndlift Neurofeedback. YouTube. https://www.youtube.com/watch?v=J4umJwx_xLI

Biesta, G. (2007). Why “what works” won’t work: Evidence-based practice and the democratic deficit in educational research. *Educational Theory, 57*(1), 1–22. https://doi.org/10.1111/j.1741-5446.2006.00241.x

Brown, J. S., Collins, A., & Duguid, P. (1989). Situated cognition and the culture of learning. *Educational Researcher, 18*(1), 32–42. https://doi.org/10.3102/0013189X018001032

Copper, J. (2026, February 15). *Your ADHD motivation isn’t the problem: Friction is* \[Video\]. AttentionTalkVideo. YouTube. https://www.youtube.com/watch?v=SZKi3cIwsfg

Dunlosky, J., Rawson, K. A., Marsh, E. J., Nathan, M. J., & Willingham, D. T. (2013). Improving students’ learning with effective learning techniques: Promising directions from cognitive and educational psychology. *Psychological Science in the Public Interest, 14*(1), 4–58. https://doi.org/10.1177/1529100612453266

Kalaitzidis, T. J. (n.d.). *Epistemic laundering: Generative AI and the naturalization of misrecognition* \[Unpublished manuscript\]. Brown University.

Kirkby, O., & Matuschak, A. (2026, April 21). *Memory Machines: Can LLMs create lasting flashcards from readers’ highlights?* Memory Machines. https://memory-machines.com/report

Matuschak, A. (n.d.). *In prompt generation, choosing reinforcement targets and writing prompts for those targets are two separate problems*. Andy Matuschak’s notes. https://notes.andymatuschak.org/zPZqDQquq8TAxRVqCQTkxkq

Minear, M. E., Coane, J. H., Cooney, L. H., Boland, S. C., & Serrano, J. W. (2023). Is practice good enough? Retrieval benefits students with ADHD but does not compensate for poor encoding in unmedicated students. *Frontiers in Psychology, 14*, 1186566. https://doi.org/10.3389/fpsyg.2023.1186566

Norman, D. A. (1991). Cognitive artifacts. In J. M. Carroll (Ed.), *Designing interaction: Psychology at the human-computer interface* (pp. 17–38). Cambridge University Press.

Obsidian. (n.d.). *Obsidian* \[Computer software\]. https://obsidian.md

Pan, S. C., Zung, I., Imundo, M. N., Zhang, X., & Qiu, Y. (2023). User-generated digital flashcards yield better learning than premade flashcards. *Journal of Applied Research in Memory and Cognition, 12*(4), 574–588. https://doi.org/10.1037/mac0000083
