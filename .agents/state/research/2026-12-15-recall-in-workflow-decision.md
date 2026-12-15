# Recall in the workflow: decision

His ask: "It has to fit into the workflow: read -> annotate -> anki." Sources: `2026-12-15-recall-after-reading-method.md`, `docs/research/memory-argument.md`.

## Decision

Recall sits between annotate and Anki. One recall of the whole source, the next day. Free recall first, then cued from his own `[[term]]` links. The agent checks against a hidden idea-unit list. He sees misses only, at the end. Then the cards go to Anki.

New chain: read -> annotate -> agent makes notes -> next-day recall (about 8 min) -> agent pushes cards -> Anki.

## Why

1. **Next day, not right after.** A free-recall test two days after reading helped the final test. The same test right after reading did not ([Glover 1989](https://gwern.net/doc/psychology/spaced-repetition/1989-glover.pdf), Exp. 2). The long-term gain came from a delayed first test ([Karpicke and Roediger 2007](https://learninglab.psych.purdue.edu/downloads/2007/2007_Karpicke_Roediger_JEPLMC.pdf)).
2. **Whole source, not per section.** Section recall scored higher in practice (0.81 vs 0.54) but lost two days later (0.37 vs 0.45), in ADHD students too ([Stern and Halamish 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10715433)).
3. **Free first, then cued.** Free-recall practice won on every final test type: 10.75 idea units vs 8.44 for cued (Glover, Exp. 4). Cued recall kept the marked facts better ([Endres et al. 2020](https://link.springer.com/article/10.1007/s11251-020-09526-1)). Free goes first so cues do not give away answers.
4. **Misses only, at the end.** The right answer after an error raised one-week retention by 494%. After a correct answer it did almost nothing ([Pashler et al. 2005](https://wixtedlab.ucsd.edu/publications/wixted/Pashler_et_al._(2005).pdf)). End feedback beat item-by-item: 0.56 vs 0.45 ([Butler and Roediger 2008](http://psychnet.wustl.edu/memory/wp-content/uploads/2018/04/Butler-Roediger-2008_MemCog.pdf)).
5. **The prompt lives in Anki.** 22% of ADHD students never self-tested, vs 0% of controls (Minear 2023, memory argument). Each extra step lowers the chance of starting (Copper). He already opens Anki daily.

## How it works

- **Start.** At "done annotating", the agent pushes one recall card, due tomorrow (AnkiConnect `setDueDate`, to verify). Front: "Close the source. What do you remember from <Source>?" It links to a blank recall note. Term cards are drafted but held; the recall stands in for their first review [inference]. The recall card is deleted after use.
- **Never blocks Anki.** No recall within 3 days: held cards push anyway.
- **Hidden list.** Built at "done annotating", before he recalls. Each unit is one idea plus its source sentence, tagged `linked` (his `[[term]]%%kind%%`) or `unlinked` (a main claim he did not mark). Checking against idea units cut overconfidence ([Dunlosky et al. 2011](https://doi.org/10.1080/17470218.2010.502239)).
- **Check.** The agent marks each unit recalled, missed or wrong. His own words count. He can tap "I had that" to overrule. The call is his.
- **Feedback.** One count ("8 of 12"), then each miss and wrong idea with the right idea, the source sentence and a jump link. A look-back option raised willingness to self-test from 18% to 42% ([Karpicke, Butler and Roediger 2009](https://learninglab.psych.purdue.edu/downloads/2009/2009_Karpicke_Butler_Roediger.pdf)).

| Result | What happens |
|---|---|
| Recalled link | Card pushed. His recall wording goes on the back, beside the source sentence. Self-made cards beat premade, d = 0.45 (Pan 2023). |
| Missed link | Card pushed as drafted. |
| Wrong idea | Card states the wrong idea, then corrects it. Refutation texts: g = 0.41 (answer-skills note). |
| Missed unlinked idea | Suggested link. One tap to confirm, then note and card. Not confirmed: dropped. Selecting stays his. |

A card he has started learning is never changed.

## Depth per source

Same three levels as for questions (`2026-12-15-answer-skills-and-ask-back.md`). Default: 2.

| Level | Recall | Hidden list | Time |
|---|---|---|---|
| 1 Explain | Cued only: his link terms, one line each | Linked units | ~3 min |
| 2 Guess first | Free 3 min, then cued for links he did not mention | Plus 3 to 5 main unlinked claims | ~8 min |
| 3 You first | Free, cued, then "how does X connect to Y?" for two of his links | All main claims | ~12 min |

Lectures and videos: also pause and recall at segment ends. That cut mind-wandering from 41% to 19% ([Szpunar et al. 2013](https://pmc.ncbi.nlm.nih.gov/articles/PMC3631699)).

## Walk-through (article, depth 2)

1. Monday. He reads, marks 8 `[[term]]%%kind%%` links, taps Done. The agent makes the notes, builds a 12-unit list (8 linked, 4 unlinked), holds 8 cards, and pushes a recall card for Tuesday.
2. Tuesday, in Anki. He taps the recall card's link. A blank note opens. The source stays closed.
3. He writes for 3 minutes, in bullets, in his own words. Taps Next.
4. The 3 links he did not mention appear as plain text (no hover preview). He writes one line each. Taps Done.
5. The agent shows "8 of 12": 1 link wrong, 1 link missed, 2 unlinked ideas missed, each with the right idea and a jump link. He taps "I had that" on the missed link.
6. He confirms 1 of the 2 unlinked ideas as a new link. The agent makes its note.
7. The agent pushes 9 cards and saves the recall note under the source.

Not found: timing data for checking and fixing misses. Test it on his first five sources.
