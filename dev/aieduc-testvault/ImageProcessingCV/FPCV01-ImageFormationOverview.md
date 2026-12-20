---
fileClass:
  - note
  - youtube
  - class
  - Anki
title: FPOCV01-image-formation-overview
date: 2026-11-28
note-author:
  - agent
source:
  - https://www.youtube.com/watch?v=_QjxbQKY4ds
status:
  - done
  - reviewed
tags:
  - image-processing
  - computer-vision
channel: First Principles of Computer Vision
release-date:
date-watched:
media-status: notes-only
anki-status:
  - needs-anki
  - annotations-inprogress
course: ImageProcessingCV
term: Fall 2026
---
# Image Formation Overview

[Watch on YouTube](https://www.youtube.com/watch?v=_QjxbQKY4ds)

![[FPCV-1-1-slide002.png|450]]

[[Image formation]] is the projection of a three-dimensional (3D) scene onto a two-dimensional (2D) plane. We seek to understand the ==geometric and photometric relation between the scene and its image==. Given a point in the scene, the [[geometric relation]] tells us where it ends up in the image. Given the brightness of a point in the scene, the [[photometric relation]] determines what its brightness will be in the image.

We will begin with the concept of a [[pinhole camera]]. This is the simplest type of camera imaginable, and it has a very long history. The pinhole camera performs what is called ==perspective projection==%%note for agent: this could be a hyperlink here, but I can tell that it will be a hyperlink in the pinhole camera note, so i dont need to create a hyperlink here in this note, yet.%% — this is one of the most important concepts in computer vision. We will derive the equations of perspective projection and discuss some of its visual manifestations. Then, we will show that, while the pinhole camera is great in terms of the clarity of images it produces, it simply does not gather enough light.

To address this [[LimitationofPinholeCameras|limitation]], we use lenses. We will discuss image formation using lenses in detail and describe various characteristics of a lens, including its focal length, defocus blur, f-number and depth of field. Next, we will describe various issues related to lenses. Even if a lens is perfectly manufactured, it can produce several undesirable effects in the image. We will talk about what these effects are and how we might be able to correct them.

Then, we will digress from perspective projection and look at the problem of imaging unusually large fields of view. A hemispherical field of view, for instance, cannot be captured using perspective projection. Instead, this can be done using a special type of lens called a fisheye lens, or by using a combination of mirrors and lenses. Finally, we will take a quick look at biological eyes. We will describe some fascinating designs that nature has come up with and then focus on the human eye and its remarkable characteristics.

Colored highlight test: we study ==🟡Remember this idea== today.
