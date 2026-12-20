---
fileClass:
  - "note"
  - "atomic"
  - "Anki"
title: "blur-circle-diameter-formula-image-formation"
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
# Blur Circle Diameter Formula - Image Formation

> [!abstract] Formula
> This formula gives the diameter of the blur circle for a scene point that is not at the plane of focus. It shows that the blur grows with the distance of the point from the plane of focus, scaled by the lens's focal length and f-number. It applies when you want to see how moving an object away from the plane of focus changes its blur.

$$
i = \frac{of}{o-f}, \qquad i' = \frac{o'f}{o'-f}, \qquad i' - i = \frac{f}{(o'-f)} \cdot \frac{f}{(o-f)} \cdot (o - o')
$$

$$
b = Df\left|\frac{(o-o')}{o'(o-f)}\right| = \frac{f^2}{N}\left|\frac{(o-o')}{o'(o-f)}\right|
$$

- $b$: the diameter of the blur circle
- $D$: the diameter of the lens aperture
- $f$: the focal length of the lens
- $N$: the f-number of the lens
- $o$: the distance of the object (scene point) from the lens
- $o'$: the distance of the plane of focus from the lens
- $i$: the image distance for the point at $o$
- $i'$: the image distance for the point at $o'$

> [!quote] Source
> The diameter of the blur circle is proportional to $f$ squared divided by $N$, where $f$ is the focal length and $N$ is the f-number of the lens. On the right side, the expression $(o - o')$ denotes the distance of the scene point from the plane of focus.
> [[FPCV03-ImageFormationLenses#Image Formation Using Lenses]]

## Boundaries
The passage gives this expression for the blur circle diameter; the approximation behind it (the thin-lens and small-blur case) is not stated in the passage.
