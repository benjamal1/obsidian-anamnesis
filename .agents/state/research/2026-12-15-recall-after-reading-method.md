# Recall after reading: tested methods and how they fit Anamnesis

Builds on `2026-12-15-remember-without-annotations.md` and `docs/research/memory-argument.md` ("prior note" below).

## 1. When the prompt appears

| Timing | Evidence |
|---|---|
| End of each section | More recalled during practice (0.81 vs 0.54), but less two days later (0.37 vs 0.45). Same in ADHD students. [Stern and Halamish 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10715433) |
| End of whole source | Won the two-day test in the study above. |
| End of each video segment | Mind-wandering 19% vs 41%. Final test 90% vs 68%. [Szpunar et al. 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3631699) |
| Two days later | A free-recall test two days after reading helped the final test. The same test given right after reading did not. [Glover 1989](https://gwern.net/doc/psychology/spaced-repetition/1989-glover.pdf), Exp. 2 |
| Delayed first test, in general | The long-term gain came from putting the first test after a delay. [Karpicke and Roediger 2007](https://learninglab.psych.purdue.edu/downloads/2007/2007_Karpicke_Roediger_JEPLMC.pdf), Exp. 3 |

The limit: a failed recall strengthens nothing. Spitzer's sixth graders lost ground with longer delays because they retrieved less ([review](https://pmc.ncbi.nlm.nih.gov/articles/PMC10229024)). Feedback covers failed items (section 3).

## 2. What the reader does

| Task | What it trains | Evidence |
|---|---|---|
| Free recall: "write what you remember" | Broad coverage | Free-recall practice beat cued recall and recognition on all three final test types. Idea units on a free-recall final: 10.75 vs 8.44 vs 7.20, control 3.71. Glover 1989, Exp. 4 |
| Cued recall from own `[[term]]` links | The marked items | Short-answer practice kept the targeted facts better. Free recall kept more of the rest. Short answer improved self-judgment. Free recall raised self-efficacy and interest. [Endres et al. 2020](https://link.springer.com/article/10.1007/s11251-020-09526-1), n = 54 |
| Explain from memory | Understanding | No separate trial found here. RemNote ships it as "Feynman mode" (section 5). |
| Answer generated questions | Targeted facts | g = 0.51 vs restudy (prior note, Adesope 2017) |

## 3. How the agent checks recall without doing it

- **Idea-unit checklist.** Students overrate their own recall. They even give credit to wrong answers. Checking the answer against each idea unit in the correct answer cut that overconfidence. Idea units the students wrote themselves also worked. [Dunlosky et al. 2011](https://doi.org/10.1080/17470218.2010.502239). For Anamnesis, the agent can list the idea units (from the source and the reader's `[[term]]` links) before the reader recalls. It shows them only after the reader finishes.
- **Give the right answer after a miss.** Showing the correct answer after an error raised one-week retention by 494%. Feedback after a correct answer did almost nothing. [Pashler et al. 2005](https://wixtedlab.ucsd.edu/publications/wixted/Pashler_et_al._(2005).pdf), n = 258. Exception: it helped low-confidence correct answers ([Butler, Karpicke and Roediger 2008](https://doi.org/10.1037/0278-7393.34.4.918)).
- **Feedback at the end beats feedback item by item.** Multiple-choice practice on passages. Correct one week later: 0.56 with feedback at the end of the test, 0.45 with feedback after each item. No feedback left students overconfident. [Butler and Roediger 2008](http://psychnet.wustl.edu/memory/wp-content/uploads/2018/04/Butler-Roediger-2008_MemCog.pdf)
- **A look-back option makes students more willing to start.** In a survey, 18% said they would test themselves after reading a chapter. When they could reread after the test, 42% said they would. [Karpicke, Butler and Roediger 2009](https://learninglab.psych.purdue.edu/downloads/2009/2009_Karpicke_Butler_Roediger.pdf)

## 4. Results into notes and Anki

| Recall result | Evidence on what it needs |
|---|---|
| Missed idea unit | Gains most from getting the answer (Pashler). Candidate card. |
| Recalled in reader's own words | Final recall 0.07 for items never retrieved, 0.97 after four retrievals (Minear, prior note). Self-made cards beat premade at 48 hours (Pan 2023, prior note). |
| Wrong idea (commission error) | The error type students most often miss (Dunlosky 2011) |

## 5. Tools that already do this

| Tool | What it actually does |
|---|---|
| RemNote ([Remy](https://help.remnote.com/en/articles/15724936-tutoring-sessions-with-remy), [Feynman mode](https://help.remnote.com/en/articles/18732700-feynman-mode)) | Splits a source into sections. Asks quiz questions after each idea. Reader explains a section aloud or in text. Remy writes an outline in the reader's words, then on "Check" marks errors, gives the correct idea with page number, and asks follow-ups. Shows "You explained 5 of 6 key points." About 143 AI credits per section. Remy writes the cards himself. |
| NotebookLM, now Gemini Notebook ([help](https://support.google.com/gemininotebook/answer/16958963)) | Makes flashcards and quizzes from sources. Reader marks "Got it" or "Missed it". "Only cards you missed" retry. Explain button. CSV export. No schedule described. |
| Quizlet Learn ([help](https://help.quizlet.com/hc/en-us/articles/360030986971-Studying-with-Learn), [page](https://quizlet.com/features/learn)) | Turns a card set into multiple-choice, true/false and written questions. Questions get harder as you answer right. Reader can retype missed answers. |
| Readwise ([docs](https://docs.readwise.io/highlights/docs/faqs/reviewing-highlights)) | Daily Review shows old highlights again. That is rereading, not recall. "Mastery" turns a highlight into a Q&A or cloze card. Half-life 7, 14 or 28 days. A card comes back when predicted recall falls to 50%. |
| Khanmigo ([NBER w35620](https://www.nber.org/papers/w35620), [report](https://hechingerreport.org/proof-points-khanmigo-math-ai-tutor/)) | A tutor that withholds answers. In 18 schools over 2 years, students dropped it when it refused to answer. No gain beyond Khan Academy alone. It now opens by itself after a wrong answer, instead of sitting in a separate tab. |

None of these compares recall to the reader's own marks. RemNote compares recall to key points it picked itself.

## 6. Time cost

Free recall: 7 min after a 7 min read ([Roediger and Karpicke 2006](https://learninglab.psych.purdue.edu/downloads/2006/2006_Roediger_Karpicke_PsychSci.pdf)). 3R: 13.5 min vs 17.5 for notes (prior note). Checking and fixing misses: no timing data found.

## 7. By source type and depth

| Source | Fact that bears on it |
|---|---|
| Lecture, YouTube | Segment recall cut mind-wandering (Szpunar). |
| Paper, article | Whole-text recall won at two days (Stern and Halamish). |
| Book chapter | Delayed first test helped (Glover, Karpicke and Roediger). Next-session recall of the last chapter fits that timing [inference]. |
| Meeting notes | No study found. |

| Depth | Matching evidence |
|---|---|
| Low: keep the marked terms | Cued short answer: keeps targeted facts, better self-judgment (Endres). |
| High: understand the whole | Free recall or explain: broader recall, more interest (Endres, Glover). |

## 8. ADHD and start-up cost

- Retrieval practice helps ADHD students as much as others ([Knouse et al. 2016](https://doi.org/10.1177/2167702614565175); Knouse 2020; Minear 2023).
- No study measured the start-up cost of a recall prompt in ADHD. Related facts: only 18% say they would self-test without a look-back option (Karpicke 2009). Khanmigo use fell when it refused answers; the tested version sat in a separate tab. Copper: each extra step lowers the chance of starting (prior note).
