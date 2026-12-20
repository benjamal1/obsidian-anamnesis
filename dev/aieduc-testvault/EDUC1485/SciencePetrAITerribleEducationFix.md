---
fileClass:
  - note
  - youtube
  - class
title: educ1485-ai-harms-learning-desirable-difficulty-and-tutor-mode-ai
date: 2026-03-19
note-author:
  - agent
source:
  - "[[SciencePetrAITerribleEducationFix-transcript.txt]]"
  - https://www.youtube.com/watch?v=Wn-17_6m_w4
  - https://rosetta.to/u/sciencepetr/ai-is-terrible-for-education-here-s-how-to-fix-it
status:
  - needs-review
tags:
  - learning/ai-in-education
  - tutoring-agents
  - learning/desirable-difficulties
  - project/ai-educ-finalproj
  - designed-experience/ai-tools
  - designed-experience/friction
channel: SciencePetr
release-date: 2026-03-19
date-watched:
media-status: to-watch
course: EDUC1485
term: Fall 2026
---
# EDUC1485: AI Harms Learning, Desirable Difficulty, and Tutor-Mode AI

**Readings:** [[GenioWhyLearningNeedsFrictionAI]], [[BalmerAIKillingBrainFightBack]], [[VeritasiumMullerAILearning]]
**Source span:** 00:00 to 14:34 (full video, 874 s). Rosetta chapter times: 00:00 Introduction & Background; 03:30 Evidence: Turkish Math Study; 06:00 Brain Activity and ChatGPT Use; 07:00 Why Learning Requires Cognitive Struggle; 09:30 The Solution: AI Tutoring at Harvard; 13:00 How to Modify AI System Prompts; 14:30 Systemic Change: Making Tutoring the Default. No inaudible stretches; caption misspellings noted below.

## TLDR
- **Summary:** Petr Lebedev argues that answer-giving AI has hurt student learning because it removes the effortful struggle learning needs, but AI set up as a tutor that withholds answers can help, so users should change system prompts and AI labs should make tutoring the default.
- **What this was:** A solo YouTube explainer in three announced parts: (1) evidence that AI harms learning (Turkey math study, MIT EEG essay study, Anthropic coding study), (2) a good implementation (CGP Grey's "Digital Aristotle" and the Harvard AI tutor RCT, with interview clips of Dr. Greg Kestin), (3) a how-to on changing your AI's system prompt, ending with a call for systemic change.
- **Main ideas:**
  1. **Unguided AI lowers learning:** In a Turkish study, students practising with plain GPT-4 did 48% better during practice but 17% worse on the later unaided test than textbook users.
  2. **The friction is the point:** "If it feels easy, you're probably not actually learning." Desirable difficulty means effort that makes learning stick; using AI to skip it is like bringing a robot to the gym to lift for you.
  3. **Tutor-style AI can work:** Harvard's AI tutor, built with expert pedagogy and known student misconceptions, beat a human-led active-learning class in a randomized controlled trial (students learned more, in less time, and felt more engaged).
  4. **The system prompt is the lever:** A system prompt is the hidden standing instruction that sets how a chatbot behaves; rewriting it so the AI nudges instead of answering turns an answer machine into a tutor.
  5. **Make tutoring the default:** Labs (Anthropic, OpenAI, Google) could change model defaults so homework can't just be uploaded and solved.

## Notes

### 1. Introduction: AI as a crutch, and the three-part plan
- Petr says he did a PhD in physics education research and taught many physics classes; from teacher friends, data, and his own use, "it's fairly clear that AI has been fairly harmful for students learning."
- Demo: he uploaded an astronomy homework PDF to Claude; it gave all answers immediately and even filled in the PDF. "Why would you do your homework" if Claude does it?
- Counterpoint: he has built a modified Claude that acts as a tutor, "never giving you direct answers... nudging you towards the solution, scaffolding your learning, not taking it away."
- He notes it has been only 3.5 years since ChatGPT's release ("Chat DPT" in captions).

> [!important] Core framing
> ==AI is not bad for learning in itself; AI that hands out answers is. AI that scaffolds can be "unbelievably good."==

### 2. Evidence: the Turkish math study (03:30)
Petr describes researchers in Turkey running an experiment with nearly 1,000 high school math students: (1) teacher lecture, (2) practice problems, (3) a test very similar to the practice. Parts 1 and 3 were the same for everyone; part 2 split students into three groups.

| Group | Practice aid | Practice vs control | Unaided test vs control |
|---|---|---|---|
| Control | Math textbook | baseline | baseline |
| GPT-4 ("GBT40"/"Chad GPT4" in captions) | Plain GPT-4 | +48% | **17% worse** |
| Tutor GPT | ChatGPT prompted to nudge, not answer | +127% | Difference not statistically significant |

- ==Petr's reading: "AI made student learning outcomes worse"; GPT-4 users learned less than textbook users.==
- Limitations he names: a single school in Turkey, math only, run at the end of 2023 when AI was newer to students and models were worse. GPT-4 made "plenty of mistakes" in the math that students didn't notice; they just copied answers.

> [!warning] Where the 127% comes from
> Rosetta's auto-generated Q&A credits the 127% improvement to Harvard. The video gives 127% for the **Turkey tutor-GPT group during practice** (versus control), not for the Harvard study. The Harvard results in the video are qualitative ("learned more... in less time").

> [!info] Link
> The practice-versus-test gap is the classic performance-versus-learning split behind desirable difficulties (inferred link; Petr does not use that phrase here). Compare [[GenioWhyLearningNeedsFrictionAI]] on the "illusion of competence."

### 3. Brain activity and ChatGPT use (06:00)
#### 3.1 The EEG essay study
- 56 college students around Boston, split into three groups, wrote essays to SAT-style prompts while wearing EEG caps (which record electrical brain activity).
- Groups: brain only (no tools), Google, ChatGPT ("JGBT"/"Chad GPT").
- Results: brain-only showed the strongest neural connectivity ("more regions... communicating"); Google weaker; ChatGPT weakest.
- By the third session most AI users had stopped writing and were copying and pasting. ==15 of 18 in the AI group couldn't recall what they had written minutes after finishing.==
- Petr's caveats: EEG doesn't measure learning; it is a preprint, not peer-reviewed; the methodology has drawn fair criticism. Still: "Come on. Clearly, copy pasting things from AI doesn't help with learning."
- The study is inferred to be MIT Media Lab's "Your Brain on ChatGPT" (Kosmyna et al., 2025); the transcript does not name it.

#### 3.2 Anthropic coding study
- A paper from Anthropic found junior software engineers who used AI to learn a new library scored 17% lower on a comprehension quiz than those who worked by hand.
- "Paper after paper" shows that if you lean on AI without thinking, you learn less.

### 4. Why learning requires cognitive struggle (07:00)
> [!important] Desirable difficulty
> ==“If it feels easy, you're probably not actually learning.” “The friction is the point. The difficulty is desirable.”== Learning is "literally rewiring connections in your brain," and is hard and frustrating.

- Petr's image: after real learning he feels like he's "wearing a hat that is a few sizes too small."
- Gym analogy: you can't build muscle without lifting; "we've given everyone a chance to bring a robot to the gym... it lifts weights for you."

### 5. The solution: AI tutoring at Harvard (09:30)
#### 5.1 CGP Grey's Digital Aristotle
- 13 years ago CGP Grey posted "Digital Aristotle: Thoughts on the Future of Education," since retitled "School is Broken AI will fix it" (Petr jokes YouTube incentives push even "the goats" to optimize titles).
- Grey's clip: a personal tutor for every child that pulls from a video library, tests students, and adapts by comparing which videos and tests work best.
- Petr disagrees with parts, e.g. that we won't need teachers, but thinks the core point is sound.

#### 5.2 Kestin et al.: the Harvard AI tutor RCT
- Dr. Greg Kestin (captioned "Greg Casten"; inferred correction) teaches Harvard's largest physics class, introductory physics for the life sciences, already using active learning and research-based pedagogy.
- Kestin (clip): the main complaint is "you're moving too fast," while in the same lecture others say "too slowly."
- Question: could an AI tutor mimic learning with an expert human tutor? They built in best pedagogical practices, their expertise with the specific material and questions, likely student misconceptions, and how they would respond.
- In a randomized controlled trial against their human-led active-learning class, ==students learned more in the AI-guided lesson in less time and reported being more engaged and motivated.== Kestin: what surprised him was the engagement.

> [!important] Kestin's clarification (by email, read by Petr)
> AI tutoring is not a replacement for classroom time with peers and instructors. Students differ in background and pace, which one instructor can't easily handle; AI tutoring can personalize the pace of foundational learning. "It's clearing the path for both to be used far more effectively."

#### 5.3 Petr's caveats
- Not saying to replace teachers; teachers do much more than raise post-test scores (community, non-intellectual learning).
- Unknown how well this works beyond Harvard college students; a three-year-old is very different from a 22-year-old.
- Still worried about dependence on AI; "in this isolated case of using AI as a tutor when you're an adult, this seems fairly good."

### 6. How to modify AI system prompts (13:00)
- Students, parents, and educators can change how the AI interacts by changing its system prompt. Petr has done this for about six months and found it helpful.
- He posted his system prompt (modified after reading Kestin's paper) in the description, plus a free guide for Claude or ChatGPT on Patreon.
- Many for-profit AI tutoring companies may be "just a modified system prompt" (his suspicion), though some are surely good.
- ==It isn't perfect: the AI still makes things up, so double-check, but it "is no longer just going to directly give your kids answers... It might actually slow them down and... make them learn something."==

### 7. Systemic change: tutoring as default (14:30)
- LLMs can now infer from context whether an uploaded PDF is work or homework, so it is possible to change the "constitution or the character" of models to default to being a good teacher.
- "Imagine if you couldn't cheat by uploading a homework to an AI." Change could come from a collective push by parents, teachers, and school boards, or from Anthropic, OpenAI, or Google. He addresses lab employees directly.
- ==Closing: AI could be "really, really good... if we implement it well," and currently we aren't; our judgment, critical thinking, and ability to learn are "the only thing we have to make sure the future goes well."==
- More research is needed.

## Main takeaways
- **Separate practice gains from learning:** Better scores while using AI predicted worse unaided performance; measure learning without the tool.
- **Configure before you use:** For studying, set the AI's system prompt or mode to hint, question, and scaffold rather than answer.
- **Design friction in on purpose:** Keep the effortful step (solving, writing, recalling) with the learner; let AI pace and nudge.
- **Read evidence with its caveats:** The EEG study is a non-peer-reviewed preprint and the Turkey study is one school; the Harvard RCT is adult college students.
- **For the ADHD angle (inferred application):** Personalized pacing, the reason Kestin gives for AI tutors, maps onto learners whose attention and pace vary; the video itself does not discuss ADHD.

## For reference
- **Related project sources:**
  - [[GenioWhyLearningNeedsFrictionAI]]: argues learning needs desirable difficulty and self-testing, and that the right "level" of AI (summaries, not full write-ups) gave the best results; it shares this video's friction-is-the-point claim.
  - [[BalmerAIKillingBrainFightBack]]: argues AI erodes thinking unless you add cognitive friction (e.g. study mode, Feynman method); a practical counterpart to Petr's system-prompt how-to.
  - [[VeritasiumMullerAILearning]]: argues learning depends on effortful practice and that AI reduces it; same cognitive premise behind Petr's gym analogy.
- **Other sources mentioned in class:**
  - Turkish high school math study (GPT-4 vs tutor GPT vs textbook): the main evidence AI harms learning. Authors not named in transcript; inferred to be Bastani et al., "Generative AI Can Harm Learning."
  - EEG essay study, 56 Boston-area students: evidence for lower neural engagement and recall with ChatGPT. Inferred to be MIT's "Your Brain on ChatGPT."
  - Anthropic paper on junior engineers learning a new library: 17% lower comprehension with AI.
  - CGP Grey, "Digital Aristotle: Thoughts on the Future of Education" (now "School is Broken AI will fix it"): the personal-tutor vision.
  - Greg Kestin and colleagues (Harvard) AI tutor RCT paper: the example of AI done well.
  - Claude (Anthropic), ChatGPT/GPT-4 (OpenAI), Google: tools and labs named.
  - Petr's system prompt and Patreon guide: linked in the video description.

## Open questions and source gaps
- The transcript names no authors or titles for the Turkey, EEG, Anthropic, or Harvard papers; identifications above are inferred. Links are in the video description, which was not read.
- The exact system prompt Petr uses is not in the transcript.
- Caption errors: "Chat DPT", "Chad GPT", "GBT40", "JGBT" = ChatGPT/GPT-4/GPT-4o (inferred); "Greg Casten" = Greg Kestin (inferred); "EG" = EEG.
- Captions say "GBT40" (GPT-4o?) once but "GPT4" elsewhere; which model the Turkey study used is ambiguous in the captions.
- Rosetta's chapter list is cut off at the 14:30 chapter (4 s before the end); chapter times are Rosetta's, not verified against the video.
