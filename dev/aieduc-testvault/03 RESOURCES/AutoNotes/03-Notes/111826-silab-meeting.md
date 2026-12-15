---
memo-id: 6529b993-324c-4ee8-ab23-27b77a4ef8c8
title: 111826-silab-meeting
date: 2026-11-18
note-author:
  - autonotes
type: note
subtype: meeting
source:
  - "[[111826-silab-meeting.m4a]]"
  - "[[111826-silab-meeting.json]]"
status:
  - needs-review
tags:
  - si-lab
fileClass:
  - global
  - note
  - meeting
  - autonotes
autonotes-state:
  - ingested
  - transcribed
  - note-written
action-required: []
context: SI Lab meeting
meeting-format:
speakers:
  - Benjamin Jamal
---
# SI Lab Meeting: Research Day Submissions, Surgeon-AI Teams, and Studying De-skilling

**Source span:** 00:00 to 01:04:27 (no long inaudible stretches; several garbled lines noted under Open questions)

## TLDR

**Summary:** Jason, a former lab fellow now a surgeon at Stanford, proposed studying how intraoperative AI tools affect surgeon judgment and trainee skill. The group agreed this needs a simulated setting for now, and the PI argued it must separate assistance tools for experts from training tools for novices. He suggested a surgical prediction task with an AI wash-in, wash-out design as the most practical first study.

**What this was:**
- A lab meeting over video call. First, each member picked an abstract for Harvard Surgical Research Day and the PI gave lab updates (00:00 to 07:53). Next, Jason presented early project ideas on surgeon-AI teams and de-skilling (10:41 to 26:14). The rest was open discussion of study designs (26:14 to 01:04:27).

**Main ideas:**
1. **AI plus clinician is not automatically better:** In vignette studies, LLMs alone beat physicians, and physicians using LLMs. The expected synergy did not appear, and nobody has tested this in surgery.
2. **De-skilling, never-skilling, mis-skilling:** De-skilling is losing a skill you had after relying on a tool. Never-skilling is failing to build the skill at all. Mis-skilling is learning it wrong. Example: gastroenterologists' unaided adenoma detection dropped after a few months of using GI Genius.
3. **Assistance is not training:** The PI's core point. A tool that helps an expert and a tool that teaches a novice are different products and need different studies. Mixing them up is why he objects to the Filippo study.
4. **Simulation is required for now:** No FDA-cleared real-time AI tool exists in surgery, so any study has to use text vignettes, video, virtual patients, or robotic console simulation.
5. **Experts' de-skilling is hard to detect:** Attending skills are robust, so the signal is slow. One Michigan database finding showed lap skill loss after a switch to robotics, but it took years to show.
6. **AI differs from other technology by cognitive offload:** Taking away a tool such as a GlideScope is old work. A study has to target what is new about AI, which the PI called cognitive offload.

## Notes

### 1. Harvard Surgical Research Day submissions (00:00 to 06:39)

The PI (Speaker 1) went around asking what each person would submit. ==It appeared to be one abstract per person==, per Sophia.

| Person | Planned submission |
|---|---|
| Sophia (Speaker 2) | An abstract on characteristics of surgical intuition (the transcript reads "restaurant abstract ... drag any intuition"; meaning inferred) |
| Guillaume (Speaker 3) | The multi-view rig paper just sent to CVPR (transcript: "C PR"; inferred), rather than the ASA proposal, since Michael will likely send ergonomics work that overlaps with the ASA proposal |
| Michael | The pose work (the PI: "Michael, you're gonna send the posed stuff") |
| Benjamin | Either the lighting correction work or a gaze-metrics idea |
| Alex (Speaker 4) | The same ASA abstract, because the deadline is tight and everyone has already reviewed it |

#### 1.1 Guillaume's multi-view rig paper

The PI admitted he had not read it yet and asked what it showed. Guillaume said:
- Existing hand detection models struggle with gloved hands mainly at *finding* the hand, not at getting its pose right. There is still a consistent performance drop from bare to gloved hands.
- They fine-tuned a model that recovers the lost detections and improves performance on gloved surgical tasks.
- Using that hand detection, they placed 3D-reconstructed instrument meshes back into the video when instruments touch the hand, better than off-the-shelf models such as FoundationPose.
- They showed one example of 4D reconstruction (Gaussian splatting; transcript says "Gaussian splitting").
- EMG (muscle electrical signal) data is integrated into the rig but was not analyzed. The plan for the next month is to collect more videos with EMG. He has sent some to "Edom" (spelling uncertain).

The PI asked to set up a meeting with Edom, partly because of a new company he had just sent Guillaume. He also has a surgical resident on research time who agreed to annotate data for the EMG project.

#### 1.2 Benjamin

The PI asked whether Benjamin had started talking to a person at Google about the image correction work. Benjamin said no and had not seen anything. The PI said Benjamin was CC'd on a couple of emails.

Benjamin offered two options:
- Something from the lighting correction work (see [[Automated Lighting Correction]]).
- A gaze-metrics idea from an earlier literature search: using eye-tracking "gaze signatures" to teach residents what to look at during a case. He would talk to Guillaume once it is written up.

The PI called it "fantastic." He did not pick one of the two.

> [!warning]
> The transcript writes "gays metrics" and "gay signatures." Benjamin meant gaze metrics and gaze signatures.

### 2. PI updates (06:40 to 07:53)

- The HCA collaboration is in the final stages of approval.
- ==The lab passed the first stage of an autonomous surgery competition ("gate"; exact program not named) and will compete in January.==

### 3. Data collection and data sharing with Stanford (07:56 to 10:41)

Jason (Speaker 5) asked how the hand-tracking video was collected. The PI said it is a multi-view benchmark setup in a lab, not the OR, using SinVivo cameras (transcript: "Sin Vivo"/"Cin vivo"). Jason has SinVivo cameras on order at Stanford and wants to share video.

==The PI said the real need is a data use agreement (DUA) so the two sites can share data.== He had asked Alan Brown to start it, but that did not happen. Steps the PI described:
- Write an IRB that supports the data collection.
- Make sure that IRB allows two-way data movement, so video can go in both directions.
- Jason's existing IRB for the SinVivo headsets does not cover data sharing, but it can be amended. Its PI may be someone in HPP (garbled), and Lisa Nolton (spelling uncertain) was also named.

They agreed to discuss it separately.

### 4. Jason's presentation: surgeon-AI teams and de-skilling (10:41 to 26:14)

Jason said the ideas relate to Sophia's intuition work.

> [!important] Overarching question
> Once intraoperative tools that give decision support, guidance, or navigation are widely deployed, how do they affect surgeon judgment in real time and trainee skill development?

He argued wide deployment is coming, because robotics vendors are building in-console decision support tools.

#### 4.1 Evidence from non-procedural medicine

- A Stanford and BIDMC collaboration with Adam Rodman (see [[07-01-26 SIBMI Seminar Adam Rodman]]) studied how LLMs affect clinician decisions.
- Physicians with LLM access did somewhat well on complex diagnostic vignettes. ==The LLM alone was much more accurate than physicians, alone or with the LLM.==
- A structured collaboration protocol between clinicians and LLMs helped somewhat, but the LLM alone still did better. The same held for choosing management strategies.
- Caveat: all of these used vignettes and simulation, not real patients.

#### 4.2 De-skilling, never-skilling, mis-skilling

> [!important] Definitions (as used in the meeting)
> - **De-skilling:** losing a skill you had because a tool did it for you.
> - **Never-skilling:** never developing the skill because the tool was always there.
> - **Mis-skilling:** learning the skill incorrectly from the tool.

> [!example] Education study
> Jason recalled a news report from a week or two earlier: students tutored by AI did well while they had AI, but did worse than never-tutored students on an exam without it.

> [!example] Lancet Gastroenterology study
> Gastroenterologists had a 28% baseline adenoma detection rate in screening colonoscopy. They then used GI Genius (a Medtronic computer vision tool that flags adenomas in real time) for a few months. After it was removed, their unaided detection rate fell below baseline. Jason called it the first de-skilling signal in a procedure.

Nothing yet shows whether these effects carry into the OR.

#### 4.3 Two research questions

1. How do surgeon-AI teams perform, and which levers (collaboration protocols, other variables) change that performance? Prior evidence suggests the ideal team will not appear on its own.
2. Are de-skilling, never-skilling, and mis-skilling real risks for trainees once these tools reach the OR?

#### 4.4 The Filippo Filicori study

A small study from Filippo Filicori's lab (surgical AI researcher at Northwell, New York):
- Trainees watched a laparoscopic cholecystectomy video (transcript: "microscopic colosystectomy") and marked where they would make the first peritoneal incision.
- They then saw "AI" advice: two green lines bounding the safe zone.
- Researchers measured how the trainees changed their choice and scored it against attendings.
- About 10 cases per participant (Jason first said 20, then corrected to 10).
- Participants were fourth-year medical students and junior residents. There were no attendings. Jason corrected himself when he called them "surgeons."
- The "model" was fake: human annotations shown as AI output ("mechanical Turk").
- Weak signal: when the advice was unsafe, trainees over-relied on it and cut where told, even close to the duodenum or the CBD.

The PI said he would "tear it into so many bits" and stressed the point: there are no FDA-approved real-time AI procedural tools in surgery, only outside surgery. He suggested attendings would resist being misled on a simple gallbladder case.

Jason listed levers a simulation could test, none of them tested in that study:
- How the advice is presented visually.
- Always-on versus on-demand.
- "Proceed" advice versus warnings only.

#### 4.5 Simulation options

Jason argued that marking a still frame is not a good stand-in for real decisions, and a better simulator is the first step. Options, from least to most realistic:

| Approach | Notes |
|---|---|
| Text-based reasoning | Used in the published vignette studies |
| Video | Like the Filicori study |
| Virtual environments and patients | Like some surgical education platforms |
| Robotic console simulation | Measures decisions through actions on an existing robot platform |

He asked whether there is any real-world or natural-experiment way to study this instead.

### 5. Discussion: how to study it (26:14 to 01:04:27)

#### 5.1 Guillaume: dual-console design

Guillaume proposed using two-console robotic rooms. The trainee watches the attending operate and marks where they would cut next in real time. Nothing changes for the patient. Compare the trainee's marks to what the attending did, with and without an AI aid (such as anatomy detection or segmentation).

The PI liked it but said it measures performance, not de-skilling. Guillaume extended it to a crossover: one group gets AI first and loses it halfway through the case, the other the reverse. Or two weeks with, two weeks without. Jason later said he liked using the dual console because it gives built-in expert oversight.

#### 5.2 Speaker 6: FAA-style fidelity grading

Speaker 6 (addressed as "Will"; inferred) borrowed from aviation. The FAA has a protocol for building simulators:
- Set ground truth from real-world data.
- Grade each element by fidelity. In surgery, organ and vessel identification would be high fidelity, because anatomy is consistent and it is foundational resident knowledge. Anatomical variants, bleeding, or prior tissue damage would be grade B or C.
- Higher-fidelity elements can be used more widely in the simulator. Validate against real video graded the same way.

#### 5.3 PI: existing simulators, and assistance versus training

The PI said the easiest route is existing (he called them poor) simulators, such as a gallbladder simulator. Inject suggestions for an early trainee, then remove them and compare against people who never had help. He warned that this overlaps with older training work: simulators recommended steps before anyone called them AI. He also thinks "where to dissect" is an unlikely real AI use case, which is why he found the Filicori study contrived.

> [!important] Core claim (PI)
> Training someone who cannot do a task is completely different from assisting someone who can. AI tools built for training should not look like, or even be called the same thing as, tools built for assistance.

He has given this feedback to robotics companies. He said the Lancet Gastroenterology paper was about *experts receiving assistance*, so it should not be cited as universal. He has not seen another paper show the same, though he believes it is possible.

> [!example] Stoyanov group papers
> Danail Stoyanov's group, with Hani Marcus, wrote two papers on AI assistance in ENT surgery (transcript: "ENT so surgery"; may be endoscopic sinus surgery, unresolved). One found it worked and one found it did not. A third paper explained why: the users were different.

#### 5.4 Jason: rollout will blur the line

Jason agreed they are two questions needing two studies and ideally two products. But he worries tools will roll out in one form for everyone. Example: OpenEvidence was built for clinicians who already have a knowledge base, yet interns use it for everything.

The PI's reply:
- ==The FDA will not approve an AI tool for unsupervised use by trainees, because the expert carries the liability, not the resident.==
- He agreed OpenEvidence is a good example because it is used without oversight. He is "100% convinced" his residents are weaker at looking up evidence because of it, and they cite low-quality sources such as World Journal of Emergency Surgery. He granted the counterargument that residents were already clicking the top Google result.
- A realistic study would need expert oversight unless it is about training.

#### 5.5 Speaker 6: focus on de-skilling first?

Speaker 6 asked whether to prioritize de-skilling. Attendings, the approved users, can only lose skill. Never-skilling and mis-skilling hit trainees, who cannot use approved tools anyway. The FDA would want proof that baseline skill holds with assistance.

> [!warning]
> The transcript labels part of this turn (44:52 to 45:11) as Speaker 1, but it continues Speaker 6's argument. Likely a speaker-label error (inferred).

Jason said realistically an attending will supervise a trainee-plus-AI team, at least in academic settings. He agreed de-skilling matters more. The problem is detection:

> [!example] Michigan bariatric data
> During fellowship, Jason used the Michigan database to find de-skilling in laparoscopy among bariatric surgeons who switched to mostly robotic practice. The signal was real but took several years to show.

==A few bad AI suggestions in an afternoon simulation will not de-skill an attending.==

#### 5.6 PI: high-fidelity simulation, easier tasks, and cognitive offload

- It is easy to recruit about 19 medical students and residents and hard to recruit experts.
- The PI can skip operating for a month and notice no change in his skill. There may be one he cannot see, so detecting it would need long-term tracking.
- Alternative: a lower-grade procedure, such as ultrasound-guided central line placement. Anesthesiologists all use GlideScope (video laryngoscope), and there is work on what happens when it is taken away.
- Easier once a surgical equivalent of GI Genius exists. He expects Intuitive to release such tools soon.
- For now: a virtual laparoscopy task with injected information for untrained people, or simple tasks people are already expert at.

Jason asked about ICG (indocyanine green fluorescence, used in the OR for decision support) as a tool to take away. The PI said it must be an AI tool. Technology-removal studies (PACS versus no PACS, GlideScope versus no GlideScope) already exist.

> [!important]
> ==The interesting question is what separates an AI tool from any other added technology. The PI's answer was cognitive offload. Define that difference first, then study it.==

#### 5.7 Guillaume: surgeons reading their own scans

Guillaume suggested an AI tool that labels imaging for surgeons. Then remove it and measure their own scan reading. The PI found it interesting but asked whether scan reading counts as a surgical skill. Surgeons are expert CT readers but do not describe themselves that way.

> [!important] Three surgeon skill sets (PI)
> 1. Clinical knowledge and judgment
> 2. Technical expertise
> 3. Empathy with the patient
>
> Technical skill is what separates surgeons from internists. A true surgical test would be a physical, technical task.

Jason noted the closest literature is radiologists reading chest X-rays with AI.

#### 5.8 PI's recommended direction: prediction task with wash-in, wash-out

> [!example] Proposed design
> Use the clinical prediction work Jason did in the lab. Measure a resident's baseline at predicting outcomes (such as need for a higher level of care or adverse events). Give AI feedback in real time (wash-in). Then remove it (wash-out) and test whether they are still as good.

The PI said it is low risk, meaningful, surgical, cognitive, and has all the features of AI assistance, without needing a console. He thinks Guillaume's console idea is good but hard to build quickly. Jason agreed that predicting what happens after surgery is a uniquely surgical task. The PI said it is less provocative than Filippo's study. He then left for dinner and noted Jason was a lab fellow now building a research practice as a Stanford surgeon.

#### 5.9 Later ideas

- **Guillaume, abdominal entry:** An AI suggests where to place the incision or ports. The trainee marks the patient, then the attending places the actual ports. Compare with and without assistance. The AI could remind them of landmarks or the pathology.
- **Jason's response:** The scenario must involve a consequential decision. In the Filicori study a trainee could cut far away near the fundus, be "safe," make no progress, and suffer no consequence. Better: forcing a decision to cut an ambiguous structure without the critical view of safety, which cannot be undone.
- **Speaker 6, bowel simulator:** A three-paper University of Louisville series used a 3D-printed bowel to train about 20 residents and 20 attendings in laparoscopic bowel running. They measured confidence before and after and pressure-tested anastomoses with saline. He proposed a bowel or anastomosis simulator (the da Vinci may already have one), training for a month, then checking real-case performance.
- **Jason:** He would check the scenarios on Intuitive's SimNow platform. Studies show SimNow improves perceived and real technical skill.

Sophia said she had no good answer yet but would think about it and invited Jason back. Jason wants to keep the lab involved and make it more than a single-site project.

## Main takeaways

- **Benjamin's to-do:** Choose between lighting correction and gaze metrics for Research Day, and check the CC'd emails about the Google contact on image correction.
- **Name the user before designing an AI study:** State whether the tool assists experts or trains novices. Citing evidence from one group for the other is the PI's main criticism.
- **Isolate what makes it AI:** A take-away design must test cognitive offload, or it repeats old GlideScope or PACS studies.
- **Pick consequential, measurable tasks:** Good scenarios force a decision that cannot be undone and have a clear baseline, like outcome prediction or cutting without the critical view of safety.
- **Feasibility drives design:** Trainees are easy to recruit and experts are not, and expert de-skilling takes years to appear. Start with a low-risk wash-in, wash-out task.
- **Data sharing needs paperwork early:** Cross-site video sharing with Stanford needs a DUA and IRB amendments, which take a long time.

## For reference

**Materials:**
- Guillaume's multi-view rig paper (sent to CVPR, inferred): gloved hand detection, instrument pose, 4D reconstruction.
- Jason's slide deck on surgeon-AI teams and de-skilling (shared on screen, not in vault).

**Other sources mentioned:**
- **Harvard Surgical Research Day:** the meeting where lab members will submit abstracts.
- **ASA abstract/proposal:** the abstract Alex and possibly Guillaume submitted to ASA. Reused for Research Day.
- **CVPR:** venue for the multi-view rig paper (transcript: "C PR"; inferred).
- **FoundationPose:** off-the-shelf object pose model the rig work outperformed.
- **Gaussian splatting:** 4D reconstruction method shown in the rig paper.
- **SinVivo:** camera and headset system used for multi-view capture at both sites (spelling inferred).
- **HCA collaboration:** lab collaboration nearing approval.
- **Autonomous surgery competition:** the lab passed the first stage. Next round in January.
- **Alan Brown, Lisa Nolton, Edom, Michael:** people named for the DUA, IRB, EMG analysis, and ergonomics/pose work.
- **Adam Rodman / Stanford-BIDMC LLM studies:** evidence that LLM plus clinician does not beat LLM alone ([[07-01-26 SIBMI Seminar Adam Rodman]]).
- **AI tutoring education study:** news report on students doing worse without AI after AI tutoring.
- **Lancet Gastroenterology GI Genius study:** de-skilling in colonoscopy adenoma detection.
- **GI Genius (Medtronic):** real-time adenoma detection tool.
- **Filippo Filicori (Northwell):** simulated AI advice for cholecystectomy incision. The PI also called it "the IPAL paper" (unclear).
- **Danail Stoyanov and Hani Marcus papers:** conflicting AI-assistance results explained by different users.
- **OpenEvidence:** clinical AI lookup tool used by interns without oversight.
- **World Journal of Emergency Surgery:** example of a low-quality source residents cite.
- **FAA simulator protocol:** model for grading simulator fidelity.
- **Michigan database (bariatric):** source of Jason's slow lap de-skilling signal.
- **GlideScope, PACS, ICG, ultrasound-guided central lines:** non-AI technology examples.
- **Chest X-ray AI literature:** closest analog for scan-reading studies.
- **University of Louisville bowel simulator series:** 3D-printed bowel training studies.
- **da Vinci / Intuitive SimNow:** robotic training simulators.
- **Critical view of safety:** cholecystectomy standard used as an example of a consequential decision.
- **Eye-tracking background:** related vault note [[07-08-26 Seminar Eye tracking in simulation research]].

## Open questions and source gaps

- **Speakers:** Speaker 1 is the PI and lab head (called "Dr. Brad," "Dr. Breck," "Dr. Bern" by ASR; name not resolved). Speaker 3 is Guillaume (called "Yeom" once by Jason; corrected here). Speaker 5 is Jason, Speaker 2 Sophia, Speaker 4 Alex. Speaker 6 is likely Will, inferred from the PI's "picking up on what you said will." Some lines are misattributed: 06:19 to 06:23 (Alex's reply labeled Speaker 1) and 44:52 to 45:11 (Speaker 6 labeled Speaker 1).
- **Sophia's abstract:** "restaurant abstract about the characteristics, drag any intuition" is garbled. Likely about characteristics of surgical intuition.
- **Google contact:** who the person at Google is and what Benjamin was CC'd on are not stated.
- **Autonomous surgery competition:** program name not stated ("gate").
- **"IPAL paper":** unclear reference, probably the Filicori study.
- **Stoyanov papers:** the specialty ("ENT so surgery") and the paper titles are unclear.
- **Uncertain names:** Edom, Alan Brown, Lisa Nolton, and the HPP investigator.
- **Pauses:** short gaps at 42:28 to 42:38, 43:18 to 43:30, and 46:22 to 46:31 with no transcript. Content possibly missed.
- **Slides:** Jason referred to slides ("I'll skip over this") that are not in the vault.
