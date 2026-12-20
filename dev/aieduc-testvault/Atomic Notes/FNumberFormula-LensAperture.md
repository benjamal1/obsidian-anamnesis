---
fileClass:
  - "note"
  - "atomic"
  - "Anki"
title: "f-number-formula-lens-aperture"
date: "2026-12-19"
type: "note"
subtype: "atomic"
kind: "formula"
source:
  - "[[FPCV03-ImageFormationLenses#Image Formation Using Lenses]]"
status:
  - "needs-review"
note-author:
  - "agent"
tags:
  - "image-processing"
  - "computer-vision"
anki-status:
  - "needs-anki"
---
# F-Number Formula - Lens Aperture

> [!abstract] Formula
> The f-number N is the ratio of the lens focal length f to the aperture diameter D, so the aperture diameter is D = f / N. A larger f-number means a smaller aperture opening. Note: the passage's example is inconsistent. With f = 15 mm and N = 1.8, D = 15 / 1.8 ≈ 8.3 mm, not 27.8 mm.

$$
D = \frac{f}{N}, \qquad N = \frac{f}{D}
$$

- $D$: the diameter of the aperture
- $f$: the focal length of the lens
- $N$: the f-number of the lens

> [!quote] Source
> The ratio of the focal length to the diameter of the aperture is called the f-number. Thus, the diameter of the aperture can be defined as $f$ divided by $N$, where $f$ is the focal length and $N$ is the f-number of the lens.
> [[FPCV03-ImageFormationLenses#Image Formation Using Lenses]]

## Boundaries
The passage's worked example (15 mm, f-number 1.8, diameter 27.8 mm) does not match the formula. Check the arithmetic against D = f / N, which gives about 8.3 mm.
