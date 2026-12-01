---
title: gaussian-lens-law
date: 2026-12-01
type: note
note-author:
  - agent
subtype: atomic
source:
  - "[[FPCV03-ImageFormationLenses]]"
status:
  - needs-review
tags:
  - anki
  - image-processing
kind: formula
fileClass:
  - global
  - note
  - atomic
---
# Gaussian lens law

$$\frac{1}{i} + \frac{1}{o} = \frac{1}{f}$$

For a thin lens with focal length $f$, a scene point at distance $o$ in front of the lens is focused at distance $i$ behind it. Given any two of $o$, $i$, $f$ you can find the third. As $o$ gets very large, $i$ approaches $f$. It assumes the point sits at a single distance from the lens, so all points at distance $o$ (a plane) focus at the same $i$.

Worked check: $f = 50$ mm and $o = 300$ mm gives $i = 60$ mm.

Related: [[PlaneFocus-Lens]], [[FocalLength-Measurement]], [[Magnification-Lens]], [[Lens-Refocusing]]

Source: [[FPCV03-ImageFormationLenses]]
