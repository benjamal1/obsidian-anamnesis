# Which model picks a note's classes fastest, at what accuracy? (2026-12-19)

## Question

Fill properties needs one role class and the family classes for a new note. Which model does this fastest, and how small a model is enough?

## Method

- The same 170 real-vault notes as `2026-12-19-laya-class-test.md`: up to 12 per label pair, and 102 of them have a family label. The runs were read-only.
- Input: the file name plus the first 1,500 characters of the body, with the frontmatter removed. A second run used 500 characters.
- Cloud models ran through omp's built-in eval tools:
  - `completion(model=…, system=…, schema=…)` returns JSON limited to the allowed classes.
  - `judge_batch` and `judge` ask two typed choice questions. Without TypeSafe credentials, `judge` runs on Opus 5.5.
- Local: Laya (laya-mlx 0.6.0, split questions, from the earlier run) and LFM2 1.2B q4 served by llama.cpp with a JSON schema.
- Latency: the median of 12 single calls, one after another. That is what a person waits for after pressing the command.
- "Both right": the role class is right, and so is the family class when the label names one.
- Expected seconds per note = latency + (1 − both right) × 10 s. The 10 s is an assumed time for the reader to fix a wrong class in Properties.

## Results

| Model | Role | Family | Both right | Median latency | Expected s/note | Cost / 1,000 notes |
|---|---|---|---|---|---|---|
| Laya, local | 28% | 40% | 12% | 0.21 s | 9.0 | free |
| LFM2 1.2B, local | 33% | 10% | 7% | 0.49 s | 9.8 | free |
| Haiku 5.5 | 57% | 78% | 51% | 0.47 s | 5.4 | not reported |
| GPT-6 Luna | 72% | 79% | 66% | 1.84 s | 5.3 | not reported |
| GPT-6.1 Terra | 78% | 75% | 70% | 1.14 s | 4.1 | not reported |
| Sonnet 5.5 | 81% | 79% | 75% | 1.30 s | 3.8 | not reported |
| Opus 5.5, `completion` | 85% | 85% | 79% | 0.88 s | 2.9 | not reported |
| Opus 5.5, `judge` (typed) | 82% | 84% | 76% | 0.52 s | 2.9 | $5.13 |
| Opus 5.5, `judge`, 500 chars | 82% | 83% | 75% | 0.54 s | 3.0 | $1.85 |

- Cutting the input to 500 characters cost 1 point or less of accuracy, did not change latency, and cut the `judge` cost by 64%.
- `judge` reported confidence 1.0 on every note, so confidence cannot route the unsure notes elsewhere.
- Small models fail on the role class. Haiku confuses note kinds. LFM2 answers `note` for 131 of 170 notes. Family is easier, and Haiku gets 78%.
- The strongest model's remaining errors are mostly reasonable disagreements: reading or note, working or thoughts, paper or article. The labels look good enough to evaluate against.

## Decision (2026-12-19)

Benjamin approved omp's `judge` with the first 500 characters as the decision model for picking classes. Rules still run first. The model stays a setting, so Laya or another model can replace it. Distilling Laya on `judge` labels is not started.

## Conclusion

- Today's fastest usable choice is omp's `judge` on Opus with 500 characters: 0.5 s, 75% fully right, about $1.85 per 1,000 notes.
- No small or local model tested reaches a usable accuracy without training.
- The way to sub-second, local, free sorting is distillation. Label the vault's notes with the strong model (about $3 for about 1,600 notes at 500 characters [INFERENCE from this run's cost]), then fine-tune Laya on those labels and test it on held-out notes.
- Every route should keep rules first, such as URL domains and the note a new note came from, so they decide the classes before any model runs.
