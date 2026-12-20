---
fileClass:
  - "note"
  - "atomic"
  - "Anki"
title: "lens-defocus-diagram"
date: "2026-12-19"
type: "note"
subtype: "atomic"
kind: "diagram"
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
# Lens Defocus Diagram

> [!abstract] Diagram
> When a point is closer to the lens than the focused point, its light does not land on one point of the image plane. It spreads over a disk called the blur circle. The blur circle's diameter grows with the aperture size, so it is inversely proportional to the f-number.

![[FPCV-1-1-slide031.png|450]]

- $b$: the diameter of the blur circle
- $D$: the diameter of the aperture
- $i$: the distance from the lens to the image plane (the focused image distance)
- $i'$: the distance from the lens to the image of the out-of-focus point
- $o$: the position of the focused object (the plane of focus)
- $o'$: the distance from the lens to the out-of-focus point
- $f$: the focal length of the lens
- $N$: the f-number of the lens, where $D = f/N$

> [!quote] Source
> In this diagram, consider the point at a distance $o'$ from the lens. Since it is closer to the lens than the focused point $o$, its image will be formed behind the image plane. In other words, the light that the lens receives from this point will not correspond to a single point on the image plane, but instead it will be distributed over a circular disk, which is referred to as the "blur circle."
> [[FPCV03-ImageFormationLenses#Image Formation Using Lenses]]

## Boundaries
This holds for points outside the plane of focus; the blur circle is zero for the point that is exactly in focus.
