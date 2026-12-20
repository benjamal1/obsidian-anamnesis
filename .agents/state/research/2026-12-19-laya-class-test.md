# Can Laya pick a note's role and family class? (2026-12-19)

## Question

Can the local Laya decision model (laya-mlx 0.6.0, checkpoint `aac6fef/laya-mlx`, MLX on an M2 Pro) pick a new note's role class and family class from its text, fast enough for Fill properties?

## Method

- Read-only run over `~/BJsObsidianVault`. Nothing was written.
- Ground truth: notes whose existing labels are `note`, `reading`, or `transcript` with a known subtype (453 notes). Each label was mapped to the approved model. A note kind such as atomic is the role class. A source kind such as class or paper is the family class.
- Sample: up to 12 notes per label pair, 170 notes in all. Family accuracy covers only the 102 notes whose label names a family class.
- Input: the file name and the first 1,500 characters of the body, with the frontmatter removed.
- Version A asks one role choice (10 options) and one family choice (9 options plus `none`).
- Version B splits the judgment into three questions: source, transcript, or own writing; the kind of note if it is your own writing; a yes/no for "about one specific item"; and a family choice with no `none`.
- Scripts: `/tmp/laya-class-test/run.py` and `run_b.py` (scratch).

## Results

| Version | Role correct | Family correct |
|---|---|---|
| A | 25% | 3% (picked `none` for 99 of 102) |
| B | 28% | 40% |

Random guessing scores 10% on role and about 11% on family.

- Speed: median 207 ms for one note (max 331 ms). About 5 notes per second in batches of 16.
- Version A: confidence does not separate right from wrong answers. At confidence ≥0.9, role was 71% correct but covered only 10% of notes.
- Version B: Laya calls 80 of 119 own-writing notes a "source". It labels most notes `synthesis`. It confuses class and meeting with seminar, and paper with article.

## Runtime findings

- `predict_batch` on 170 texts got the process killed (exit 137). The MLX GPU cache grows until macOS kills the process. `mx.set_cache_limit(0)` plus `mx.clear_cache()` after each call held active memory at about 850 MB, with a peak of 1.6 GB.
- The checkpoint warns that confidence is uncalibrated for choice questions with 11 or more options.

## Conclusion

Zero-shot Laya is not accurate enough to pick classes. It is fast enough. The test cannot yet tell how much of the error comes from noisy labels in the real vault. An LLM run on the same 170 notes would show how good the best result can be. Fine-tuning Laya on the labeled notes is the route that keeps its speed (see `references/laya-fine-tuning.md` in the system-one skill).
