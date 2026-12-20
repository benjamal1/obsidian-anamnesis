---
fileClass:
  - note
  - youtube
  - class
title: pinhole-and-perspective-projection
date: 2026-11-28
note-author:
  - agent
source:
  - https://www.youtube.com/watch?v=_EhY31MSbNM
status:
  - needs-anki
tags:
  - image-processing
  - computer-vision
channel: First Principles of Computer Vision
release-date:
date-watched:
media-status: to-watch
course: ImageProcessingCV
term: Fall 2026
---
# Pinhole and Perspective Projection

[Watch on YouTube](https://www.youtube.com/watch?v=_EhY31MSbNM)

First, let us discuss the pinhole camera and the equations of perspective projection.

![[FPCV-1-1-slide004.png|wrap-left|450]]Here is a 3D scene with a house on the right and a 2D screen on the left. Is an image of the house being formed on the screen? If we consider any point on the screen, it does indeed receive light from many points on the house. So, in a sense, we may say that an image of the house is being formed on the screen. However, since each point on the screen receives light from many points on the house, the end result is a muddled or blurred image and not a clear one.


In order to create a clear, crisp image, we can place  a [[pinhole]]—an opaque sheet with a tiny hole in it—between the scene and the image plane. We see that [[PinholePurpose-ImageFormation|each point in the scene now projects onto a single point in the image]]. For instance, there is a single ray that travels from $P_o$ on the house to $P_i$ on the image plane. In order to understand the relationship between $P_o$ and $P_i$, we erect a 3D coordinate frame and place it at the pinhole, with the z-axis ($\hat{z}$) pointing along the optical axis towards the image plane. The optical axis is perpendicular to the image plane and is shown here as a dotted line. The distance between the pinhole and the image plane is called the [[effective focal length]], $f$.
![[FPCV-1-1-slide005.png|center|480]]
We can express the point $P_o$ as the vector $\bar{\mathbf{r}}_o$ with coordinates $x_o$, $y_o$, and $z_o$. Its image can be denoted by the vector $\bar{\mathbf{r}}_i$, which has coordinates $x_i$, $y_i$, and $z_i$, where $z_i$ equals $f$ irrespective of the location of $P_o$ in the scene. Using similar triangles, we can write that the vector $\bar{\mathbf{r}}_i$ divided by $f$ is equal to the vector $\bar{\mathbf{r}}_o$ divided by $z_o$. Note that $z_o$ is the depth of the point $P_o$ in 3D space. Since $\bar{\mathbf{r}}_i$ and $\bar{\mathbf{r}}_o$ are vectors, we can break them down into their components. As a result, we have $x_i$ divided by $f$ is equal to $x_o$ divided by $z_o$, and $y_i$ divided by $f$ is equal to $y_o$ divided by $z_o$. These are the equations of perspective projection. They are very simple equations, but nevertheless they produce several non-intuitive effects in images.

$$
\frac{\bar{\mathbf{r}}_i}{f} = \frac{\bar{\mathbf{r}}_o}{z_o} \quad\Rightarrow\quad \frac{x_i}{f} = \frac{x_o}{z_o}, \quad \frac{y_i}{f} = \frac{y_o}{z_o}
$$

The idea of the pinhole camera dates back to 500 BC when Chinese philosophers were writing about the concept. Around 1000 AD, the Arab physicist Ibn Al-Haytham (known as Alhazen in the West) gave a detailed description of the pinhole camera in Kitab al-Manazir (Book of Optics), one of the first optics books. In the 16th century, the concept came to the West and became popular among artists. It was used by artists as a tool for rendering accurate depictions of 3D scenes. The sketch shown here is by the Dutch mathematician Gemma Frisius. The pinhole in one wall projects an image of the scene onto the second wall, enabling an artist to walk up to the wall and sketch a geometrically accurate representation of the scene. In the West, the pinhole camera was called camera obscura, which in Latin means "dark chamber."

![[FPCV-1-1-slide006.png|450]]

As with many scientific advancements, nature predates us in the creation of pinhole cameras. Shown here is a shelled sea creature called Nautilus pompilius. Its eye does not have a lens – it uses a large pinhole to create an image.

![[FPCV-1-1-slide007.png|450]]

Now, let us discuss the perspective projection of a line in 3D space on to the image plane. We know that a line in 3D and the pinhole (a point) define a plane. All the rays of light that emanate from the line and pass through the pinhole also lie on that same plane. Thus, the image of the 3D line lies on the intersection of this plane and the image plane. In other words, the image of a line in the 3D scene has to be a line on the 2D image plane. That is why, as you may have noticed, straight lines in scenes map to straight lines in photographs.

![[FPCV-1-1-slide008.png|450]]

Next, let us look at image magnification. Consider the segment from $A_o$ to $B_o$ in the scene given by the vector $\bar{\mathbf{d}}_o$. $A_o$ has coordinates $x_o$, $y_o$, and $z_o$, while $B_o$ has the same coordinates displaced by $\delta x_o$ and $\delta y_o$. This segment lies on a plane in the scene which is parallel to the image plane. Its image is the vector $\bar{\mathbf{d}}_i$. The ratio of the magnitude of $\bar{\mathbf{d}}_i$ to that of $\bar{\mathbf{d}}_o$ is called the magnification. This can be written in terms of the displacements in the scene and the image [1].

$$
|m| = \frac{\|\bar{\mathbf{d}}_i\|}{\|\bar{\mathbf{d}}_o\|} = \frac{\sqrt{\delta x_i^2 + \delta y_i^2}}{\sqrt{\delta x_o^2 + \delta y_o^2}}
$$

![[FPCV-1-1-slide009.png|450]]

We can substitute for the displacements using the equations of perspective projection that were discussed earlier. By applying perspective projection to the scene points $A_o$ and $B_o$, we get the four equations given by (A) and (B).

$$
\text{(A)}\quad \frac{x_i}{f} = \frac{x_o}{z_o}, \quad \frac{y_i}{f} = \frac{y_o}{z_o} \qquad\qquad \text{(B)}\quad \frac{x_i + \delta x_i}{f} = \frac{x_o + \delta x_o}{z_o}, \quad \frac{y_i + \delta y_i}{f} = \frac{y_o + \delta y_o}{z_o}
$$

![[FPCV-1-1-slide010.png|450]]

Using these four equations, we end up with two expressions for the relationship between displacements in the image and displacements in the scene [1]. By substituting these expressions in the equation for magnification, we end up with a simple expression which reveals that the magnification $m$ is simply the effective focal length divided by $z_o$ – the distance (or "depth") of the scene plane on which the segment $\bar{\mathbf{d}}_o$ lies from the pinhole. In other words, an object's magnification is inversely proportional to its distance from the camera. The sign of $m$ will be positive if the image is upright and negative if the image is inverted. In the case of a pinhole camera, the image will be inverted, and hence $m$ will be negative.

$$
\frac{\delta x_i}{f} = \frac{\delta x_o}{z_o}, \quad \frac{\delta y_i}{f} = \frac{\delta y_o}{z_o} \qquad\Rightarrow\qquad m = \frac{f}{z_o}
$$

![[FPCV-1-1-slide011.png|450]]

Now, let us take a look at some manifestations of image magnification. On the left is a pair of train tracks. Although the tracks are parallel in the scene, in the image they appear to meet as the distance between the tracks and the camera increases. This is a result of the inverse relationship between magnification and depth. Photographers often make use of this property. In the photo on the right, the man and woman are roughly the same height, yet the man looks small enough to be standing on the woman's palm.

![[FPCV-1-1-slide012.png|450]]

We can now make a couple of observations related to image magnification. First, if the size of an object is small compared to its distance from the camera, then we can assume that the entire object is subjected to the same magnification. Conversely, when the size of an object is significant compared to its distance from the camera, different parts of the object will be subjected to different magnifications. In the case of selfies, where the size of a person's head is significant compared to the distance of their head from the camera, the nose is more magnified than other parts of the head as it is closest to the camera. As a result, noses tend to appear disproportionately large in selfies!

Finally, if the image magnification of a linear segment in the scene is $m$, we know that the magnification of an area in the scene would be $m^2$ as an area is, by definition, the product of two linear dimensions.

$$
\frac{\text{Area}_i}{\text{Area}_o} = m^2
$$

![[FPCV-1-1-slide013.png|450]]

There is an interesting phenomenon produced by perspective projection called the vanishing point. In this photo, the tunnel is straight, and therefore the white lane lines and the lines on the side walls are all parallel to each other in the 3D scene. Yet, in the image they all seem to be emerging from a single point. We call this point the vanishing point. It is a point in the image where a set of any number of parallel lines in 3D appear to disappear.

![[FPCV-1-1-slide014.png|450]]

The exact location of the vanishing point in the image depends on the orientation of the parallel lines in 3D. Let us now look at how we might find the location of the vanishing point given a set of parallel lines.

![[FPCV-1-1-slide015.png|450]]

Consider the two parallel tracks shown here. Since they are parallel, they will produce a single vanishing point in the image. To visualize where this point would appear in the image, consider a line that is both parallel to the tracks and passes through the pinhole. We know that this line also will share the same vanishing point as the two tracks. Therefore, the point where this line pierces the image is the location of the vanishing point.

![[FPCV-1-1-slide016.png|450]]

In order to find the coordinates of this point, let us define the direction of the parallel lines using the vector $\langle l_x, l_y, l_z \rangle$. Note that the origin of our coordinate frame lies at the pinhole. Therefore, the vector $\langle l_x, l_y, l_z \rangle$ corresponds to a point $P$ that lies on the line that is parallel to the tracks and passes through the pinhole. We simply project the point $P$ onto the image using our perspective projection equations. The resulting image point $(x_{vp}, y_{vp})$ is the vanishing point for the tracks.

$$
(x_{vp}, y_{vp}) = \left( f\frac{l_x}{l_z},\; f\frac{l_y}{l_z} \right)
$$

![[FPCV-1-1-slide017.png|450]]

Artists have used the vanishing point to accentuate the most important subject or activity in their works. For example, consider The Music Lesson by the Dutch artist Johannes Vermeer. There are many sets of parallel lines in this painting, and overlaid on the painting are the lines that belong to one of these sets. Note that the vanishing point corresponding to this set of lines is located at the elbow of the piano player. The viewer's eye is naturally drawn to that region of the painting, emphasizing its centrality.

![[FPCV-1-1-slide018.png|450]]

Here is another interesting effect related to perspective projection called false perspective. This is a gallery in Rome created by Francesco Borromini called Galleria Spada. Standing at the end of the hallway, one gets the impression that the sculpture at the far end is roughly 150 feet away. In reality, it is only 30 feet away from the viewer! This illusion is created by the tapered archway, in which the pillars become smaller with distance from the observer.

![[FPCV-1-1-slide019.png|450]]

Returning to the pinhole camera, let us discuss the optimal size of the pinhole. At first, it would seem that the pinhole should be as tiny as possible, since then each ray that passes through it will be thin and well defined. Well, there is a bit more to the story. Shown here are images captured using different sizes of pinholes, the largest on the left and the smallest on the right. Note that the ideal size of the pinhole actually lies somewhere in the middle. When the pinhole is too large, it lets through a bundle of rays of light from each point in the scene, which results in a disk in the image over which light is distributed. As a result, the image is blurred. As we would expect, as the pinhole size is reduced, the image sharpens. However, after a point, further reduction of the pinhole diameter causes the image to get blurry again. This is due to an effect in wave optics called diffraction. When light passes through an opening, the light waves are bent at the periphery of the opening. As the opening becomes smaller, the effect of the bending becomes more pronounced. In order to avoid this effect, the diameter of the pinhole should be roughly two times the square root of the product of the effective focal length and the wavelength of light [1]. In the case of visible light images, the wavelength would lie between 400 nanometers and 700 nanometers. Choosing the average, 550 nanometers, we can plug that in along with our focal length to find the optimal pinhole size.

$$
d \approx 2\sqrt{f\lambda}
$$

![[FPCV-1-1-slide020.png|450]]

Using the optimal pinhole size, we can produce stunning images, such as this one of the Flatiron Building in New York City. The photographer used an effective focal length of 73 millimeters and a pinhole of 0.2 millimeters. Notice that the image is well-focused for the entire three-dimensional scene. This is what we sometimes refer to as an "all-focused" image. However, the downside here is that since pinholes capture very little light, the exposure times tend to be very long. In this case, the exposure time was 12 seconds, which is unacceptable for virtually any application of computer vision. That is where lenses come into play.

![[FPCV-1-1-slide021.png|450]]
