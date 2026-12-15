---
title: image-formation-using-lenses
date: 2026-11-28
type: note
note-author:
  - agent
subtype: youtube
source:
  - https://www.youtube.com/watch?v=7LX-19v_9ns
status:
  - needs-anki
tags:
  - image-processing
  - computer-vision
channel: First Principles of Computer Vision
release-date:
date-watched:
media-status: to-watch
fileClass:
  - global
  - note
  - media
---
# Image Formation Using Lenses

[Watch on YouTube](https://www.youtube.com/watch?v=7LX-19v_9ns)

Let us take a look at how we can form an image using a lens. ==🟡The lens performs perspective projection just as the pinhole does==, but it is able to [[Lens-LightGathering|gather significantly more light]].

As seen here, all of the rays of light received by the lens from the point $P_o$ are refracted, or bent, to converge at the point $P_i$. That is, ==🔵$P_i$ is where $P_o$ is focused behind the lens==. The bending power of the lens is determined by its [[FocalLength-Lens|focal length]], $f$.

In the case of a pinhole camera, the only ray of light that would make it through the pinhole would be the bold line which passes through the center of the lens. Note that in the case of a lens, the perspective projection model remains the same, with the center of the lens playing the role of the pinhole.[^q-1] However, in contrast to the pinhole camera, the lens is able to gather a significantly greater amount of light.

![[FPCV-1-1-slide023.png|450]]

Let us determine the relationship between the position of $P_o$ in the scene and its image $P_i$. This is given by the [[GaussianLensLaw|Gaussian lens law]]. We denote the distance from $P_o$ to the lens as $o$, and the distance from the lens to $P_i$ as $i$. The Gaussian lens law states that 1 divided by $i$ plus 1 divided by $o$ is equal to 1 divided by $f$, where $f$ is the focal length of the lens. Note that any point on a plane that is at a distance $o$ from the lens will be focused on the image plane at a distance $i$ behind the lens. Therefore, ==🔵in any lens system there is a single plane in the scene that is perfectly focused on the image==. We refer to that as the [[PlaneFocus-Lens|plane of focus]]. As an example, if a lens has a focal length of 50 millimeters and there is an object at a distance of 300 millimeters from the lens, then the image of the object will be formed at a distance of 60 millimeters behind the lens.

$$
\frac{1}{i} + \frac{1}{o} = \frac{1}{f}
$$

![[FPCV-1-1-slide024.png|450]]

Given a lens, it is easy to find its focal length using the Gaussian Lens Law. If we use a point source in the scene that is really far from the lens ($o$ equal to infinity), then we see that ==🔵$f$ will be equal to $i$==. Thus, with a [[FocalLength-Measurement|distant light source]], such as a street lamp, we can measure the distance between where its image is formed (say, on a sheet of paper) and the lens — that is the focal length $f$.

The focal length $f$ of the lens is governed by [[FocalLength-Determinants|two main factors]]. The first is the refractive index of the material the lens is made of. Lenses are typically made of glass or plastic, and in both cases ==🔵the refractive index is significantly greater than that of air==. The second factor that impacts the focal length of a lens is its shape. One or both of the surfaces of the lens are curved, and the radii of curvature of these surfaces affects the focal length.

![[FPCV-1-1-slide025.png|450]]

Now let us examine the [[Magnification-Lens|magnification]] of a lens. Once again, the object distance is $o$ and the image distance is $i$. Assume the height of the object to be $h_o$ and the height of its image to be $h_i$. The ==🔵magnification is defined as the image height divided by the object height==. The two shaded triangles that share a vertex at the center of the lens are similar triangles [1]. Using these triangles, we can write that $h_i$ divided by $h_o$ is equal to $i$ divided by $o$.

$$
m = \frac{h_i}{h_o} = \frac{i}{o}
$$

![[FPCV-1-1-slide026.png|450]]

One can change the magnification of a lens camera by using multiple lenses. Consider this two-lens system, consisting of lenses $L_1$ and $L_2$, and an object at distance $o_1$ from $L_1$. The object is focused by lens $L_1$ to create an intermediate image between the two lenses. This intermediate image can be viewed as a new "object" that is then imaged by $L_2$ to obtain the final image. Thus, ==🟡the magnification of the complete system is the magnification due to lens $L_1$ multiplied by the magnification due to lens $L_2$==. That is, $i_1$ divided by $o_1$ multiplied by $i_2$ divided by $o_2$. Without changing the distance between the object and the image plane, the magnification of the entire system can be varied by shifting the positions of the two lenses. This process is referred to as "[[Lens-Zooming|zooming]]."[^q-2]

$$
m = \frac{i_1}{o_1} \cdot \frac{i_2}{o_2}
$$

![[FPCV-1-1-slide027.png|450]]

The [[Aperture-Lens|aperture]] of the lens is the clear area of the lens that gathers light from points in the scene. In most lenses, the aperture is more or less a circular disk which we can represent using its diameter $D$. The aperture is generally implemented using a ==🔵diaphragm==, which regulates the passage of light. At the bottom, we see different settings of the aperture, going from fully open to a small hole in which case the lens essentially functions like a pinhole camera.

![[FPCV-1-1-slide028.png|450]]

The ratio of the focal length to the diameter of the aperture is called the [[FNumber-Lens|f-number]]. Thus, the diameter of the aperture can be defined as $f$ divided by $N$, where $f$ is the focal length and $N$ is the f-number of the lens. For example, given a lens with a focal length of 15 millimeters and an f-number of 1.8, the diameter would be 27.8 millimeters. As shown at the bottom, ==🔵as the aperture of a lens goes from open to closed, the f-number increases while the diameter decreases==.

$$
D = \frac{f}{N}, \qquad N = \frac{f}{D}
$$

![[FPCV-1-1-slide029.png|450]]

Using lenses comes at a price — there is only one plane in the scene that is perfectly focused onto the image plane by a lens. Consider a point at object distance $o$ that is focused at distance $i$ behind the lens. Let us place our image plane (where we record the image) at the distance $i$ behind the lens such that it is parallel to the plane that the lens lies on. Then, only points on the plane that is at a distance $o$ in front of the lens and parallel to the lens plane will be focused on the image plane. As mentioned before, this plane in the scene is called the plane of focus. ==🟡Any object that lies outside of this plane will be out of focus in the image==.

![[FPCV-1-1-slide030.png|450]]

In this diagram, consider the point at a distance $o'$ from the lens. Since it is closer to the lens than the focused point $o$, its image will be formed behind the image plane. In other words, the light that the lens receives from this point will not correspond to a single point on the image plane, but instead it will be distributed over a circular disk, which is referred to as the "[[BlurCircle|blur circle]]." Let us use $b$ to represent the diameter of the blur circle. To find the relationship between $b$ and the object at position $o$, observe that the triangle with $b$ as its base and the larger triangle with $D$ as its base are similar triangles. Thus, $b$ divided by $D$ is equal to $|i' - i|$ divided by $i'$. We see that the blur circle diameter is proportional to the diameter of the aperture and therefore [[BlurCircle-ApertureSize|inversely proportional to the f-number of the lens]]. ==🟡The larger the lens aperture, the more blur that will occur for points that lie outside the plane of focus==.

$$
\frac{b}{D} = \frac{|i' - i|}{i'}, \qquad b = \frac{D}{i'}|i' - i|, \qquad b \propto D \propto \frac{1}{N}
$$

![[FPCV-1-1-slide031.png|450]]

Now, we will express the blur circle diameter in terms of object distance in order to see what happens when we move an object away from the plane of focus in the scene. We use the Gaussian lens law to write the equations for the focused and defocused points. From these two expressions, we can obtain an expression for $(i' - i)$, in terms of $(o - o')$, and then substitute in our expression for the blur circle [1]. The diameter of the blur circle is proportional to $f$ squared divided by $N$, where $f$ is the focal length and $N$ is the f-number of the lens.[^q-3] On the right side, the expression $(o - o')$ denotes the distance of the scene point from the plane of focus.

$$
i = \frac{of}{o-f}, \qquad i' = \frac{o'f}{o'-f}, \qquad i' - i = \frac{f}{(o'-f)} \cdot \frac{f}{(o-f)} \cdot (o - o')
$$

$$
b = Df\left|\frac{(o-o')}{o'(o-f)}\right| = \frac{f^2}{N}\left|\frac{(o-o')}{o'(o-f)}\right|
$$

![[FPCV-1-1-slide032.png|450]]

How do we focus an imaging system that is out of focus? In the top left corner is a defocused imaging system, in which the object is being imaged behind the image plane, creating a blur circle. To bring the object into focus, we can [[Lens-Refocusing|move the image plane away from the lens, move the lens itself, or move both the lens and the image plane]]. ==🟡In each case, we are changing the object distance and/or the image distance in the Gaussian lens equation to bring the object into focus==.

![[FPCV-1-1-slide033.png|450]]

[^q-1]: (agent placeholder) If the lens bends rays, why can the lens center stand in for the pinhole? Which ray is the one that does not bend?
[^q-2]: (agent placeholder) The object and the image plane stay put while the lenses move. Why does the magnification still change?
[^q-3]: (agent placeholder) In plain words, what does "b grows with f squared over N" say about a long lens at a wide aperture? Skipped the derivation on purpose.
