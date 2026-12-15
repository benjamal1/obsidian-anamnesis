---
title: egoxperience
date: 2026-12-15
type: reading
note-author:
  - agent
subtype: paper
status: to-read
source:
  - https://arxiv.org/abs/2610.26625
authors:
  - Xinhao Ji
  - Ziwei Liu
published-on: 2026-10
fileClass:
  - global
  - reading
  - paper
tags: []
---
# EgoXperience: Learning World-Grounded Egocentric Representations from Human Experience

Full text converted from the [arXiv HTML](https://arxiv.org/html/2610.26625v1) with pandoc. Figures are in `RawFilesAttachments/EgoXperience/`. Tables are kept as HTML.

Xinhao Ji Hui En Pang Hao Li Kairui Hu Jiner Wang Mingze Sun Ziang Cao Yalun Dai Thang Luu Qin Ma Hongyi Chen Yukang Cao Fangzhou Hong Zhaoxi Chen Ziwei Liu ★ Ropedia Nanyang Technological University Tsinghua University Peking University

## Abstract

Reconstructing human activity from egocentric video requires more than recovering individual 3D components: the observer’s motion, surrounding geometry, and hand-object interactions must fit together in a consistent world. Achieving this coherence requires both joint reconstruction and aligned supervision, yet existing methods and datasets offer limited support for either. We present EgoXperience, a full-stack paradigm that addresses these needs through data collection, automatic annotation, unified modeling, and benchmarking. Central to EgoXperience is an automatic annotation engine, EgoX-Engine, that couples geometrically verified object tracking with SLAM-based world alignment, yielding consistent supervision for the camera, scene, hands, and objects. This yields EgoX-Data-6M, a 50-hour dataset of task-driven manipulation and locomotion within and across indoor and outdoor environments, with second-level task captions. We carefully select one hour across these activity categories as EgoX-Bench to evaluate joint reconstruction. To translate this supervision into reconstruction, we introduce EgoX, trained with EgoX-Data-6M and complementary annotations from additional public datasets. Given monocular egocentric video and first-frame object masks, our model achieves joint metric reconstruction of the camera, scene, hands, and objects in a shared world coordinate frame with a single forward pass. Extensive experiments demonstrate state-of-the-art performance across scene estimation and world-space hand-object pose recovery. Against the strongest evaluated baselines, EgoX reduces camera, hand, and depth errors by 68.9%, 65.6%, and 42.9%, and improves object pose scores by 28.0%.



Project Page: [ropedia.github.io/EgoXperience](https://ropedia.github.io/EgoXperience/) EgoXperience Code: [github.com/Ropedia/EgoXperience](https://github.com/Ropedia/EgoXperience)

Data & Models: [huggingface.co/collections/ropedia-ai/egoxperience](https://huggingface.co/collections/ropedia-ai/egoxperience)

![[EgoXperience-teaser.png]]

Figure 1 \| Overview of the EgoXperience Paradigm. Task-driven capture and EgoX-Engine produce EgoX-Data-6M, supporting joint reconstruction with EgoX.

## 1 Introduction

Egocentric video offers a natural perspective on how humans and embodied agents perceive and interact with the world, requiring only a wearable camera without external camera setups. By capturing the wearer’s movement and close-range interactions, it provides visual cues for recovering camera pose, scene depth, hands, and objects. However, existing methods \[[56](#bib.bib47), [57](#bib.bib48), [25](#bib.bib21), [40](#bib.bib34), [70](#bib.bib61)\] typically recover only a subset of these tightly coupled components. Combining outputs from different methods often requires reconciling inconsistent scales and coordinate frames, complicating their use in downstream embodied AI applications. This motivates a unified feed-forward framework that jointly recovers the camera, scene, hands, and objects within a single model.

Training such a unified model, however, requires large-scale egocentric data with joint annotations of the camera, scene, hands, and objects. Although egocentric video is easy to record, obtaining reliable joint annotations is considerably more difficult due to frequent hand-object occlusions, rapid head motion, and motion blur. Existing datasets \[[7](#bib.bib3), [3](#bib.bib1), [39](#bib.bib33), [12](#bib.bib8), [58](#bib.bib49)\] have made progress toward this goal, often using calibrated multi-camera or motion-capture systems to support reliable annotations. However, these systems require substantial setup and calibration, making collection difficult to scale across diverse real-world environments. Scaling jointly annotated egocentric data therefore calls for a collection and annotation pipeline that reduces reliance on such specialized infrastructure.

To address these challenges, we present EgoXperience, a full-stack paradigm for egocentric 3D reconstruction, encompassing data collection, annotation, modeling, and benchmarking. Central to its annotation pipeline is EgoX-Engine, which tracks target objects across video frames and uses pre-scanned object models and observed depth to estimate and verify their 3D poses. SLAM-estimated camera poses place these object trajectories in a shared world coordinate system alongside scene geometry and hand annotations, providing geometrically aligned supervision. Applying this engine to 50 hours of task-driven recordings spanning workspace manipulation, cross-room interactions, and outdoor loco-manipulation yields EgoX-Data-6M, further enriched with task captions at second-level temporal resolution. To complement this dataset, we harmonize additional public interaction datasets \[[3](#bib.bib1), [39](#bib.bib33), [30](#bib.bib25), [58](#bib.bib49), [23](#bib.bib19), [12](#bib.bib8)\] under a common training formulation, aligning their geometric conventions while retaining their partial annotations. We also establish EgoX-Bench from one hour of held-out recordings, enabling joint evaluation of camera, scene depth, hand, and object reconstruction across all capture settings.

To translate this joint supervision into joint reconstruction, we introduce EgoX. Given monocular egocentric video and first-frame object masks, EgoX jointly reconstructs the camera, scene depth, hands, and objects at metric scale in a shared world coordinate system, all in a single forward pass. During training, we supervise each component and additionally use the predicted camera poses to transform object and hand predictions into normalized world coordinates, where we supervise their positions and orientations. This ties camera, hand, and object estimation together, encouraging geometrically consistent reconstruction. Evaluated on four benchmarks, EgoX achieves state-of-the-art performance across scene estimation and world-space hand–object pose recovery. It ranks first in depth, hand, and object metrics across all four benchmarks and achieves the best camera accuracy on HOI4D. Relative to the strongest competing methods, EgoX reduces camera nATE by 68.9% on HOI4D, hand W-MPJPE and depth AbsRel by 65.6% and 42.9% on EgoX-Bench, respectively, and improves object AUC-S~50~ by 28.0% on HOT3D.

## 2 Related Work

### 2.1 Scene and entity reconstruction

DUSt3R \[[60](#bib.bib51)\] predicts pairwise pointmaps, while VGGT \[[56](#bib.bib47)\] jointly estimates cameras and scene geometry. CUT3R \[[59](#bib.bib50)\] introduces recurrent scene memory, and VGGT-$\Omega$ \[[57](#bib.bib48)\] reduces inter-frame attention through scene registers. Dynamic-scene methods recover moving geometry through world-space point tracking or temporally conditioned point prediction \[[69](#bib.bib60), [18](#bib.bib14), [55](#bib.bib45), [54](#bib.bib46), [67](#bib.bib58), [5](#bib.bib64)\]. Entity-aware models incorporate humans, instances, or hands into reconstruction: Human3R \[[14](#bib.bib10)\] jointly estimates human meshes, cameras, and scenes; HSImul3R \[[6](#bib.bib63)\] enables simulator-ready joint reconstruction of humans and scenes; IGGT \[[35](#bib.bib29)\] couples geometry with instance segmentation; and HGGT \[[37](#bib.bib31)\] estimates MANO parameters and cameras from uncalibrated views. EgoX extends this line of work to moving hands and manipulated objects, jointly reconstructing their motion, camera poses, and depth in a shared metric frame.

### 2.2 Hand-object reconstruction

HaMeR \[[44](#bib.bib37)\] and WiLoR \[[47](#bib.bib40)\] estimate MANO hand meshes from images. For world-space hand motion, HaWoR \[[68](#bib.bib59)\] combines hand reconstruction with SLAM and motion infilling, while Dyn-HaMR \[[66](#bib.bib57)\] uses camera tracking, motion priors, and test-time optimization. Hand3R \[[25](#bib.bib21)\], MINT \[[70](#bib.bib61)\], and ReViV \[[40](#bib.bib34)\] couple hand reconstruction with cameras or scene geometry; ReViV additionally predicts depth, body motion, and gaze. EgoX further incorporates manipulated-object motion into the same feed-forward reconstruction.

Keypoint Transformer \[[23](#bib.bib19)\] and HOPformer \[[4](#bib.bib2)\] estimate hand–object interactions without recovering a world-camera trajectory. HOLD \[[16](#bib.bib13)\] optimizes hand and object representations from video, while ForeHOI \[[13](#bib.bib9)\] completes object masks and shapes before geometric pose estimation. EgoGrasp \[[19](#bib.bib15)\] reconstructs hands and objects in separate stages, and WHOLE \[[63](#bib.bib54)\] requires object templates, a metric camera trajectory, and test-time guidance. Related object-pose systems use CAD models, reference images, or RGB-D observations \[[31](#bib.bib26), [62](#bib.bib53), [32](#bib.bib27)\]. In contrast, EgoX jointly estimates camera poses, depth, hand geometry, and rigid-object poses from RGB observations and optional first-frame object masks.

### 2.3 Egocentric datasets and supervision

HO-3D \[[22](#bib.bib18)\], DexYCB \[[12](#bib.bib8)\], H2O \[[30](#bib.bib25)\], H2O-3D \[[23](#bib.bib19)\], HOI4D \[[39](#bib.bib33)\], ARCTIC \[[17](#bib.bib12)\], HO-Cap \[[58](#bib.bib49)\], and HOT3D \[[3](#bib.bib1)\] provide hand-object annotations under different capture and geometric conventions. Recent datasets broaden scene coverage: SHOW3D \[[49](#bib.bib42)\] records indoor and outdoor interactions with a mobile ego–exo rig, Aria Digital Twin \[[43](#bib.bib36)\] provides scanned scenes and world-space trajectories, and HD-EPIC \[[45](#bib.bib38)\] captures unscripted activities with digital twins. Large corpora such as Ego4D \[[20](#bib.bib16)\], EPIC-KITCHENS \[[15](#bib.bib11)\], and EgoDex \[[24](#bib.bib20)\] provide broader human experience but more limited aligned geometric supervision. ACE-Data-0 \[[7](#bib.bib3)\] builds an ambient capture engine for calibrated and synchronized multimodal data collection in a controlled environment. EgoX-Data-6M complements these resources with aligned camera, depth, hand, and object annotations across workspace manipulation, cross-area interaction, and outdoor locomotion.

## 3 The EgoXperience Paradigm

Our EgoXperience unifies data capture, annotation and model learning for joint metric reconstruction of the camera, scene depth, hands, and objects from egocentric videos. As illustrated in Fig. EgoXperience, this paradigm comprises EgoX-Engine for data processing and annotation (Sec. [3.1](#S3.SS1 "3.1 EgoX-Engine ‣ 3 The EgoXperience Paradigm ‣ EgoXperience")), EgoX-Data-6M with 50 hours of task-driven recordings spanning manipulation and locomotion (Sec. [3.2](#S3.SS2 "3.2 EgoX-Data-6M ‣ 3 The EgoXperience Paradigm ‣ EgoXperience")), and EgoX for joint reconstruction from monocular video (Sec. [3.3](#S3.SS3 "3.3 EgoX ‣ 3 The EgoXperience Paradigm ‣ EgoXperience")).

<table>
<tr>
<td></td>
<td></td>
<td></td>
<td colspan="3">Capture setting</td>
<td colspan="6">Annotations</td>
</tr>
<tr>
<td>Dataset</td>
<td>Hours</td>
<td>Obj.</td>
<td>Single-area</td>
<td>Cross-area</td>
<td>Outdoor</td>
<td>3D Hand</td>
<td>6DoF</td>
<td>Mesh</td>
<td>Depth</td>
<td>Mask</td>
<td>Caption</td>
</tr>
<tr>
<td>H2O [ 30 ]</td>
<td>1.1</td>
<td>8</td>
<td>✓</td>
<td>✗</td>
<td>✗</td>
<td>✓</td>
<td>✓</td>
<td>✓</td>
<td>✓</td>
<td>✗</td>
<td>✗</td>
</tr>
<tr>
<td>HOI4D [ 39 ]</td>
<td>22</td>
<td>800</td>
<td>✓</td>
<td>✗</td>
<td>✗</td>
<td>✓</td>
<td>✓</td>
<td>✓</td>
<td>✓</td>
<td>✓</td>
<td>✗</td>
</tr>
<tr>
<td>ARCTIC [ 17 ]</td>
<td>2.2</td>
<td>11</td>
<td>✓</td>
<td>✗</td>
<td>✗</td>
<td>✓</td>
<td>✓</td>
<td>✓</td>
<td>✗</td>
<td>✗</td>
<td>✗</td>
</tr>
<tr>
<td>Ego-Exo4D [ 21 ]</td>
<td>221</td>
<td>0</td>
<td>✓</td>
<td>✗</td>
<td>✓</td>
<td>✓</td>
<td>✗</td>
<td>✗</td>
<td>✗</td>
<td>✗</td>
<td>✓</td>
</tr>
<tr>
<td>EgoDex [ 24 ]</td>
<td>829</td>
<td>0</td>
<td>✓</td>
<td>✗</td>
<td>✗</td>
<td>✓</td>
<td>✗</td>
<td>✗</td>
<td>✗</td>
<td>✗</td>
<td>✓</td>
</tr>
<tr>
<td>HOT3D [ 3 ]</td>
<td>13.9</td>
<td>33</td>
<td>✓</td>
<td>✗</td>
<td>✗</td>
<td>✓</td>
<td>✓</td>
<td>✓</td>
<td>✗</td>
<td>✓</td>
<td>✗</td>
</tr>
<tr>
<td>HO-Cap [ 58 ]</td>
<td>0.7</td>
<td>64</td>
<td>✓</td>
<td>✗</td>
<td>✗</td>
<td>✓</td>
<td>✓</td>
<td>✓</td>
<td>✓</td>
<td>✓</td>
<td>✗</td>
</tr>
<tr>
<td>EgoVerse [ 48 ]</td>
<td>1362</td>
<td>0</td>
<td>✓</td>
<td>✗</td>
<td>✗</td>
<td>✓</td>
<td>✗</td>
<td>✗</td>
<td>✗</td>
<td>✗</td>
<td>✓</td>
</tr>
<tr>
<td>SHOW3D [ 49 ]</td>
<td>20</td>
<td>21</td>
<td>✓</td>
<td>✓</td>
<td>✓</td>
<td>✓</td>
<td>✓</td>
<td>✓</td>
<td>✗</td>
<td>✗</td>
<td>✓</td>
</tr>
<tr>
<td>ACE-Data-0 [ 7 ]</td>
<td>150</td>
<td>50</td>
<td>✓</td>
<td>✓</td>
<td>✗</td>
<td>✓</td>
<td>✓</td>
<td>✓</td>
<td>✗</td>
<td>✓</td>
<td>✓</td>
</tr>
<tr>
<td>EgoX-Data-6M</td>
<td>50</td>
<td>101</td>
<td>✓</td>
<td>✓</td>
<td>✓</td>
<td>✓</td>
<td>✓</td>
<td>✓</td>
<td>✓</td>
<td>✓</td>
<td>✓</td>
</tr>
</table>

*Table 1: Comparison of Egocentric Datasets. We compare data scale, capture settings, and annotation coverage. Obj. counts objects with 3D models.*

### 3.1 EgoX-Engine

Learning to jointly reconstruct egocentric activity requires annotations that describe the camera, scene, hands, and objects in relation to one another. Obtaining these annotations is challenging because the observer and the interacting entities move simultaneously: a change in image position may arise from camera motion, entity motion, or both. EgoX-Engine addresses this ambiguity by using stereo depth to recover geometry at metric scale and SLAM-estimated camera poses to align different annotations throughout each recording. This allows hand-object motion to be expressed relative to the surrounding scene as the observer moves. Fig. [3](#S3.F3 "Figure 3 ‣ 3.2 EgoX-Data-6M ‣ 3 The EgoXperience Paradigm ‣ EgoXperience") summarizes the overall pipeline.

#### Capture and geometric reference.

We record with the HOMIE Gen2 head-mounted rig \[[51](#bib.bib62)\], using its associated processing pipeline to estimate metric depth from the synchronized, calibrated front stereo pair and recover camera trajectories via SLAM from its four calibrated fisheye cameras. For each recording, we use the SLAM coordinate system as a fixed session frame and transform camera-relative scene, hand, and object estimates into this frame.

![[EgoXperience-EgoXperience-6M.png]]

*Figure 2: Overview of EgoX-Data-6M. Examples and statistics summarize capture settings, task coverage, and aligned multimodal annotations.*

#### Object geometry and motion.

Object annotation requires both a geometric reference for each instance and its changing pose during interaction. We construct metric object meshes from 31 synchronized cameras mounted on a calibrated dome. SAM 3 \[[11](#bib.bib7)\] then extracts object masks from the captured views, which are used for mesh reconstruction with MV-SAM3D \[[33](#bib.bib28)\]. To recover the object’s physical dimensions, we put an AprilTag \[[42](#bib.bib35)\] board inside the dome to provide the scale reference.

Given these metric object references, the engine recovers each object’s motion in the egocentric recording. Specifically, we first identify the target object using a first-frame mask and then specify the interaction interval over which to track it. Using the masked RGB image and its corresponding stereo depth, we estimate the initial pose of the pre-scanned object model in the camera frame. From this initial pose, we apply FoundationPose \[[62](#bib.bib53)\] to track the object throughout the specified interval, producing a camera-relative pose sequence. We verify this sequence by checking whether the object model placed at the estimated pose agrees with the observed depth. Sequences that pass verification are transformed through the SLAM-estimated camera poses into the session frame, aligning object motion with the scene and hand annotations.

#### Scene and hand annotations.

The scene and hand annotations used in this alignment are derived from the same calibrated stereo observations. Specifically, we reconstruct scene geometry by back-projecting stereo depth and recover 3D hand keypoints through cross-view triangulation. We use these keypoints to constrain MANO fitting, with additional reprojection, depth, and temporal terms to refine the estimated hand geometry and motion. Hand shape parameters are shared across frames within each recording, while hand pose, position, and orientation are estimated independently for each frame. Finally, we transform the fitted hands and scene points through the camera trajectory into the session frame, placing them in the same metric coordinate system as the tracked objects.

### 3.2 EgoX-Data-6M

Given EgoX-Engine, we apply it to annotate task-driven egocentric captures, constructing EgoX-Data-6M, which comprises 50 hours of video, 101 rigid objects, and 270 task scripts. The recordings cover activities ranging from manipulation within a single workspace to interactions across rooms and loco-manipulation in outdoor environments. The engine provides geometrically aligned camera, scene, hand, and object annotations across these settings, supporting joint reconstruction under both local manipulation and extended movement. Fig. [2](#S3.F2 "Figure 2 ‣ Capture and geometric reference. ‣ 3.1 EgoX-Engine ‣ 3 The EgoXperience Paradigm ‣ EgoXperience") illustrates the activity coverage and accompanying annotations.

![[EgoXperience-EgoXperience_pipeline_v1.png]]

*Figure 3: Overview of EgoX-Engine. The pipeline converts egocentric recordings into structured multimodal annotations, including aligned geometry and temporally localized task captions.*

#### Task-driven collection.

We organize data collection around task scripts, each specifying a manipulation goal, target objects, and a capture setting. Specifically, workspace scripts focus on local object manipulation, whereas cross-room and outdoor scripts incorporate movement between interaction locations.

#### Annotation coverage.

We provide geometric annotations in a session-fixed metric frame, allowing camera motion, scene structure, and hand-object interactions to be related throughout each recording. Additionally, we include second-level task captions to describe the ongoing activity. Tab. [1](#S3.T1 "Table 1 ‣ 3 The EgoXperience Paradigm ‣ EgoXperience") compares our dataset with existing egocentric resources. Compared with existing datasets, our EgoX-Data-6M brings together workspace manipulation, cross-room interactions, and outdoor locomotion with camera, scene, hand, and object annotations in a shared metric frame, supporting joint reconstruction across these activity settings.

#### Benchmark and complementary training data.

To evaluate all reconstruction components on the same recordings, we reserve a quality-controlled, one-hour subset spanning the three activity settings as EgoX-Bench. This subset is used exclusively for joint evaluation of camera, scene, hand, and object reconstruction.

To broaden the training data beyond our own recordings, we incorporate additional public datasets. Using these datasets together requires accounting for differences in both geometric conventions and available annotations. We therefore convert their geometric labels to a common coordinate and scale convention and supervise the model using the labels available in each dataset. This allows recordings with partial annotations to contribute to training without requiring every dataset to provide camera, scene, hand, and object labels. We also clean erroneous annotations and align depth with hand and object geometry to reduce conflicting supervision (Appendix [B](#A2 "Appendix B Public Dataset Cleaning and Geometric Alignment ‣ EgoXperience")). Sec. [3.3](#S3.SS3 "3.3 EgoX ‣ 3 The EgoXperience Paradigm ‣ EgoXperience") explains how the model learns from this combined supervision; the data mixture is detailed in Appendix [F](#A6 "Appendix F Training and Compute ‣ EgoXperience").

### 3.3 EgoX

To translate the aligned supervision into joint reconstruction, we propose EgoX, which is capable of predicting the camera, scene, and motions of both hands and objects within a single model. The central challenge to achieve this goal is that the predictions must agree geometrically as both the viewpoint and interaction change. As illustrated in Fig. [4](#S3.F4 "Figure 4 ‣ Problem formulation. ‣ 3.3 EgoX ‣ 3 The EgoXperience Paradigm ‣ EgoXperience"), we address this through a joint scene and entity representation, followed by explicit composition through the predicted camera poses. Supervision on the resulting hand and object motions then ties their reconstruction to camera estimation.

#### Problem formulation.

Given monocular observations $\mathcal{I}=\{I_{t}\}_{t=1}^{T}$ and optional first-frame object masks $\mathcal{B}=\{B_{1,j}\}_{j=1}^{N}$ identifying the target objects, EgoX jointly predicts camera intrinsics and poses, dense depth, two-hand MANO states, object origins and orientations, and a positive metric scale in a single forward pass. We express all reconstructed outputs in $\mathcal{W}$, the coordinate system of the first-frame camera. For those complementary datasets without ground-truth object masks, we adopt the pipeline to reconstruct only cameras, scene geometry, and hands.

![[EgoXperience-EGGT.png]]

*Figure 4: Overview of EgoX. Shared scene and entity features support joint reconstruction, while predicted cameras and scale place all outputs in a common metric world frame.*

![[EgoXperience-hand_cam_comp.png]]

*Figure 5: World-Space Hand and Camera Reconstruction. Qualitative comparisons on HOT3D and EgoX-Bench. Predictions and ground truth are shown in a common world frame.*

![[EgoXperience-6DoF.png]]

*Figure 6: Camera-Frame Object Pose Reconstruction. Qualitative comparisons of object 6-DoF predictions with ground truth on HOT3D and EgoX-Bench.*

![[EgoXperience-depth_compare.png]]

*Figure 7: Depth Reconstruction. GT: refined official depth. VGGT/VGGT- $\Omega$ : one scale fitted to DA3 Nested depth per sequence; others: predicted metric scale.*

#### Joint scene and entity representation.

To jointly estimate cameras, scene geometry, and hand-object motion, we encode them with a shared Transformer. Starting from image patch features extracted by DINOv3 \[[53](#bib.bib44)\], we introduce camera, hand, and object tokens in each view, using distinct left/right embeddings to identify the hands and first-frame mask descriptors to associate target objects across views. These tokens gather image evidence through within-view attention and exchange information across observations through cross-view attention, forming a joint representation for reconstruction. Architectural details are provided in Appendix [F](#A6 "Appendix F Training and Compute ‣ EgoXperience").

#### Reconstruction in a shared metric frame.

From the joint representation, we reconstruct scene geometry and hand-object motion in a common reference frame $\mathcal{W}$, defined by the first-frame camera coordinate system. To combine predictions across views, we estimate camera intrinsics $\hat{K}_{t}$ and extrinsics $(\hat{R}_{t},\hat{\tau}_{t})$ mapping $\mathcal{W}$ to camera $t$. These parameters allow us to recover scene points, wrist positions, and object origins from their image coordinates and predicted depths. Specifically, for a homogeneous image position $\tilde{u}=(u_{x},u_{y},1)^{\top}$ and normalized depth $z$, its position in $\mathcal{W}$ is:

$$\mathcal{U}_{t}(\tilde{u},z)=\hat{R}_{t}^{\top}\left(z\hat{K}_{t}^{-1}\tilde{u}-\hat{\tau}_{t}\right).\tag{1}$$

This shared mapping ties scene and entity positions to the same camera estimates. For hand and object orientations, we similarly use inverse camera rotation $\hat{R}_{t}^{\top}$ to transform camera-frame hand and object orientations into $\mathcal{W}$, keeping MANO joint rotations local and expressing object rotations relative to their first-frame orientations.

The reconstruction in $\mathcal{W}$ obtained above still uses normalized depths and translations. To recover metric scale, we apply a shared ScaleHead to predict one positive factor $\hat{s}$ for the sequence, scaling scene points and camera, wrist, and object positions consistently: $\hat{p}^{\mathcal{W}}=\hat{s}\,\mathcal{U}_{t}(\tilde{u},z)$. For hands, this adjusts only the wrist positions while preserving the metric dimensions of the MANO meshes.

#### Geometrically coupled supervision.

Building on this shared reconstruction, we supervise not only individual predictions but also the resulting hand-object geometry in $\mathcal{W}$. To compute this geometric supervision, we transform hand and object predictions through the estimated cameras and compare the reconstructed geometry with ground truth. The resulting loss backpropagates through the camera transformations, updating both entity and camera predictions. We combine these supervision terms into the training objective:

$$\mathcal{L}=\mathcal{L}_{\mathrm{local}}+\mathcal{L}_{\mathrm{dense}}+\mathcal{L}_{\mathrm{coupled}}+\mathcal{L}_{\mathrm{scale}},\tag{2}$$

where $\mathcal{L}_{\mathrm{local}}$ supervises camera and view-local entity predictions, $\mathcal{L}_{\mathrm{dense}}$ supervises depth and scene points, $\mathcal{L}_{\mathrm{coupled}}$ supervises the composed hand-object geometry, and $\mathcal{L}_{\mathrm{scale}}$ supervises metric scale. To accommodate varying annotation coverage across datasets, we apply each loss only where its required labels are available, allowing fully and partially annotated data to contribute to the same objective. Loss definitions and training settings are provided in Appendix [F](#A6 "Appendix F Training and Compute ‣ EgoXperience").

## 4 Experiments

We evaluate camera, depth, hand, and object reconstruction on HOT3D, EgoX-Bench, H2O, and HOI4D using identical 150-observation clips across methods. Evaluation sequences are excluded from EgoX training. EgoX uses RGB and first-frame object masks; object baselines may additionally require estimated depth, intrinsics, per-frame masks, or metric CAD assets. World-space hand metrics use estimated cameras; object poses are evaluated in camera coordinates. No method receives GT camera poses or scale in the main comparisons. Appendix [C](#A3 "Appendix C Evaluation Protocol ‣ EgoXperience") details the evaluation protocols.

### 4.1 Evaluation scope

The evaluated methods cover different subsets of the reconstruction problem. Table  summarizes their outputs and inference structure. Subsequent comparisons therefore evaluate each method only on the outputs it provides under the matched protocol described above. EgoX is the only end-to-end method in this comparison that jointly reconstructs cameras, depth, hands, and object 6-DoF poses in a shared world frame.

<table>
<tr>
<td></td>
<td colspan="3">HOT3D</td>
<td colspan="3">EgoX-Bench</td>
<td colspan="3">HOI4D</td>
<td colspan="3">H2O</td>
</tr>
<tr>
<td>Method</td>
<td>PA- MPJPE $\downarrow$</td>
<td>WA- MPJPE $\downarrow$</td>
<td>W- MPJPE $\downarrow$</td>
<td>PA- MPJPE $\downarrow$</td>
<td>WA- MPJPE $\downarrow$</td>
<td>W- MPJPE $\downarrow$</td>
<td>PA- MPJPE $\downarrow$</td>
<td>WA- MPJPE $\downarrow$</td>
<td>W- MPJPE $\downarrow$</td>
<td>PA- MPJPE $\downarrow$</td>
<td>WA- MPJPE $\downarrow$</td>
<td>W- MPJPE $\downarrow$</td>
</tr>
<tr>
<td>HaWoR</td>
<td>6.06</td>
<td>29.80</td>
<td>56.30</td>
<td>10.98</td>
<td>125.73</td>
<td>363.47</td>
<td>18.61</td>
<td>50.01</td>
<td>110.96</td>
<td>5.68</td>
<td>25.83</td>
<td>64.62</td>
</tr>
<tr>
<td>MINT</td>
<td>9.94</td>
<td>37.76</td>
<td>85.85</td>
<td>10.19</td>
<td>149.91</td>
<td>467.65</td>
<td>17.94</td>
<td>43.64</td>
<td>108.76</td>
<td>5.74</td>
<td>28.38</td>
<td>50.04</td>
</tr>
<tr>
<td>ReViV</td>
<td>14.01</td>
<td>49.90</td>
<td>109.02</td>
<td>23.89</td>
<td>111.48</td>
<td>501.29</td>
<td>25.18</td>
<td>83.40</td>
<td>354.39</td>
<td>8.69</td>
<td>23.40</td>
<td>45.22</td>
</tr>
<tr>
<td>WiLoR + SLAM</td>
<td>5.90</td>
<td>25.52</td>
<td>58.55</td>
<td>8.51</td>
<td>63.03</td>
<td>328.81</td>
<td>19.41</td>
<td>47.66</td>
<td>132.94</td>
<td>5.11</td>
<td>21.78</td>
<td>74.95</td>
</tr>
<tr>
<td>HandFlow</td>
<td>5.54</td>
<td>59.01</td>
<td>119.48</td>
<td>11.14</td>
<td>75.76</td>
<td>375.11</td>
<td>19.91</td>
<td>57.02</td>
<td>120.26</td>
<td>7.07</td>
<td>19.00</td>
<td>34.63</td>
</tr>
<tr>
<td>EgoX (Ours)</td>
<td>3.70</td>
<td>15.54</td>
<td>38.89</td>
<td>4.64</td>
<td>53.81</td>
<td>113.24</td>
<td>3.32</td>
<td>15.12</td>
<td>42.67</td>
<td>4.97</td>
<td>11.41</td>
<td>23.95</td>
</tr>
</table>

<table>
<tr>
<td></td>
<td colspan="3">HOT3D</td>
<td colspan="3">EgoX-Bench</td>
<td colspan="3">HOI4D</td>
<td colspan="3">H2O</td>
</tr>
<tr>
<td>Method</td>
<td>ADD $\downarrow$</td>
<td>ADD-S $\downarrow$</td>
<td>AUC-S 50 $\uparrow$</td>
<td>ADD $\downarrow$</td>
<td>ADD-S $\downarrow$</td>
<td>AUC-S 50 $\uparrow$</td>
<td>ADD $\downarrow$</td>
<td>ADD-S $\downarrow$</td>
<td>AUC-S 50 $\uparrow$</td>
<td>ADD $\downarrow$</td>
<td>ADD-S $\downarrow$</td>
<td>AUC-S 50 $\uparrow$</td>
</tr>
<tr>
<td>Any6D ${}^{\hat{D},\hat{K},M}$</td>
<td>67.06</td>
<td>44.05</td>
<td>42.99</td>
<td>88.25</td>
<td>41.41</td>
<td>38.39</td>
<td>67.01</td>
<td>53.26</td>
<td>34.61</td>
<td>72.75</td>
<td>36.57</td>
<td>38.37</td>
</tr>
<tr>
<td>FoundationPose ${}^{\hat{D},\hat{K},A}$</td>
<td>92.49</td>
<td>59.87</td>
<td>23.32</td>
<td>85.26</td>
<td>55.04</td>
<td>31.99</td>
<td>94.76</td>
<td>73.02</td>
<td>13.39</td>
<td>91.91</td>
<td>30.97</td>
<td>46.03</td>
</tr>
<tr>
<td>GigaPose + MegaPose ${}^{\hat{K},A,M}$</td>
<td>71.92</td>
<td>32.42</td>
<td>57.59</td>
<td>69.96</td>
<td>26.87</td>
<td>59.80</td>
<td>97.94</td>
<td>88.68</td>
<td>3.91</td>
<td>89.08</td>
<td>53.08</td>
<td>29.14</td>
</tr>
<tr>
<td>EgoX (Ours)</td>
<td>28.00</td>
<td>14.03</td>
<td>73.71</td>
<td>27.11</td>
<td>12.41</td>
<td>76.59</td>
<td>44.55</td>
<td>21.11</td>
<td>59.08</td>
<td>22.10</td>
<td>10.29</td>
<td>80.42</td>
</tr>
</table>

*Table 2: Hand Reconstruction on Four Benchmarks. PA-, WA-, and W-MPJPE are reported in millimetres. World-space errors use each method’s estimated camera trajectory. Table 3: Camera-Frame Object Pose Reconstruction. ADD/ADD-S: mm; AUC: %. Extra inputs: $\hat{D}$ / $\hat{K}$ , DA3 Nested depth/intrinsics; $M$ , per-frame masks; $A$ , GT metric CAD.*

<table>
<tr>
<td></td>
<td colspan="4">HOT3D</td>
<td colspan="4">EgoX-Bench</td>
<td colspan="4">HOI4D</td>
<td colspan="4">H2O</td>
</tr>
<tr>
<td></td>
<td colspan="2">Camera</td>
<td colspan="2">Depth †</td>
<td colspan="2">Camera</td>
<td colspan="2">Depth †</td>
<td colspan="2">Camera</td>
<td colspan="2">Depth †</td>
<td colspan="2">Camera</td>
<td colspan="2">Depth †</td>
</tr>
<tr>
<td>Method</td>
<td>nATE $\downarrow$</td>
<td>RRE ( ∘ ) $\downarrow$</td>
<td>AbsRel $\downarrow$</td>
<td>$\delta_{1.25}$ $\uparrow$</td>
<td>nATE $\downarrow$</td>
<td>RRE ( ∘ ) $\downarrow$</td>
<td>AbsRel $\downarrow$</td>
<td>$\delta_{1.25}$ $\uparrow$</td>
<td>nATE $\downarrow$</td>
<td>RRE ( ∘ ) $\downarrow$</td>
<td>AbsRel $\downarrow$</td>
<td>$\delta_{1.25}$ $\uparrow$</td>
<td>nATE $\downarrow$</td>
<td>RRE ( ∘ ) $\downarrow$</td>
<td>AbsRel $\downarrow$</td>
<td>$\delta_{1.25}$ $\uparrow$</td>
</tr>
<tr>
<td>VGGT</td>
<td>0.0064</td>
<td>0.64</td>
<td>0.2182</td>
<td>69.40</td>
<td>0.0684</td>
<td>2.86</td>
<td>0.2877</td>
<td>66.53</td>
<td>0.0310</td>
<td>1.50</td>
<td>0.0676</td>
<td>98.60</td>
<td>0.0036</td>
<td>0.27</td>
<td>0.0726</td>
<td>94.36</td>
</tr>
<tr>
<td>VGGT- $\Omega$</td>
<td>0.0018</td>
<td>0.16</td>
<td>0.1031</td>
<td>92.20</td>
<td>0.0071</td>
<td>0.61</td>
<td>0.0806</td>
<td>91.57</td>
<td>0.0212</td>
<td>1.56</td>
<td>0.0558</td>
<td>99.68</td>
<td>0.0030</td>
<td>0.27</td>
<td>0.0784</td>
<td>95.46</td>
</tr>
<tr>
<td>CUT3R</td>
<td>0.0449</td>
<td>3.75</td>
<td>0.2748</td>
<td>69.19</td>
<td>0.0756</td>
<td>6.29</td>
<td>0.4317</td>
<td>54.07</td>
<td>0.0455</td>
<td>5.08</td>
<td>0.0647</td>
<td>97.05</td>
<td>0.0120</td>
<td>1.56</td>
<td>0.0887</td>
<td>93.09</td>
</tr>
<tr>
<td>Any4D</td>
<td>0.0267</td>
<td>2.24</td>
<td>0.2899</td>
<td>70.23</td>
<td>0.0604</td>
<td>4.55</td>
<td>0.4161</td>
<td>48.15</td>
<td>0.0273</td>
<td>1.91</td>
<td>0.0757</td>
<td>95.80</td>
<td>0.0083</td>
<td>0.67</td>
<td>0.1075</td>
<td>87.26</td>
</tr>
<tr>
<td>DA3 Nested</td>
<td>0.0036</td>
<td>0.23</td>
<td>0.0799</td>
<td>94.40</td>
<td>0.0135</td>
<td>0.92</td>
<td>0.1785</td>
<td>82.29</td>
<td>0.0307</td>
<td>1.54</td>
<td>0.0746</td>
<td>97.34</td>
<td>0.0026</td>
<td>0.26</td>
<td>0.0823</td>
<td>92.64</td>
</tr>
<tr>
<td>MapAnything</td>
<td>0.0321</td>
<td>19.40</td>
<td>0.3182</td>
<td>64.20</td>
<td>0.0283</td>
<td>2.11</td>
<td>0.1429</td>
<td>87.12</td>
<td>0.0220</td>
<td>1.63</td>
<td>0.0727</td>
<td>95.36</td>
<td>0.0071</td>
<td>0.51</td>
<td>0.1009</td>
<td>92.01</td>
</tr>
<tr>
<td>ReViV</td>
<td>0.0285</td>
<td>1.98</td>
<td>0.2558</td>
<td>61.19</td>
<td>0.0350</td>
<td>3.81</td>
<td>0.3972</td>
<td>53.60</td>
<td>0.0231</td>
<td>2.06</td>
<td>0.2075</td>
<td>60.42</td>
<td>0.0072</td>
<td>0.84</td>
<td>0.2562</td>
<td>53.07</td>
</tr>
<tr>
<td>EgoX (Ours)</td>
<td>0.0059</td>
<td>0.88</td>
<td>0.0604</td>
<td>96.21</td>
<td>0.0295</td>
<td>2.21</td>
<td>0.0460</td>
<td>97.37</td>
<td>0.0066</td>
<td>0.78</td>
<td>0.0312</td>
<td>99.98</td>
<td>0.0035</td>
<td>0.33</td>
<td>0.0700</td>
<td>99.70</td>
</tr>
</table>

*Table 4: Camera and Depth Reconstruction. RRE: degrees; $\delta_{1.25}$ : %. VGGT/VGGT- $\Omega$ : one scale fitted to DA3 Nested depth per sequence; others: predicted metric scale.*

### 4.2 Main results

#### World-space hands.

EgoX achieves the lowest PA-, WA-, and W-MPJPE on all four benchmarks (Table [3](#S4.T3 "Table 3 ‣ 4.1 Evaluation scope ‣ 4 Experiments ‣ EgoXperience")). On HOT3D, it reduces W-MPJPE from 56.30 to 38.89 mm relative to HaWoR, the strongest baseline on this metric, despite HaWoR’s adaptive DROID-SLAM and Metric3D-based scale \[[68](#bib.bib59)\]. On EgoX-Bench, W-MPJPE falls from 328.81 mm for WiLoR + SLAM to 113.24 mm. Figure [5](#S3.F5 "Figure 5 ‣ Problem formulation. ‣ 3.3 EgoX ‣ 3 The EgoXperience Paradigm ‣ EgoXperience") illustrates improved world-space placement: baseline hands recover plausible local hand poses but exhibit large deviations from the ground-truth positions in world coordinates, whereas EgoX closely matches the ground truth.

#### Object 6-DoF.

EgoX achieves the best ADD, ADD-S, and AUC-S~50~ on all four benchmarks (Table [3](#S4.T3 "Table 3 ‣ 4.1 Evaluation scope ‣ 4 Experiments ‣ EgoXperience")). On EgoX-Bench, its AUC-S~50~ is 76.59, compared with 59.80 for GigaPose + MegaPose, the strongest competing result, although that pipeline additionally uses metric CAD assets and per-frame masks. EgoX also outperforms Any6D on HOI4D, where Any6D receives estimated depth, intrinsics, and per-frame masks. These comparisons show more accurate camera-frame poses with fewer auxiliary inputs (Appendix [C](#A3 "Appendix C Evaluation Protocol ‣ EgoXperience")). Figure [6](#S3.F6 "Figure 6 ‣ Problem formulation. ‣ 3.3 EgoX ‣ 3 The EgoXperience Paradigm ‣ EgoXperience") shows larger translation or rotation offsets for the object baselines, while EgoX more closely matches the ground-truth pose.

#### Camera motion.

Compared with ReViV, which also reconstructs cameras, depth, and hands, EgoX achieves lower nATE and RRE on all four benchmarks (Table [4](#S4.T4 "Table 4 ‣ 4.1 Evaluation scope ‣ 4 Experiments ‣ EgoXperience")). On HOI4D, EgoX also leads the geometry baselines: nATE is 0.0066 versus 0.0212 for VGGT-$\Omega$, and RRE is $0.78^{\circ}$ versus $1.50^{\circ}$ for VGGT. VGGT-$\Omega$ leads on HOT3D and EgoX-Bench, while DA3 Nested leads on H2O. VGGT-$\Omega$’s camera advantage may reflect its large-scale geometric training on diverse static and dynamic scenes \[[57](#bib.bib48)\].

#### Depth reconstruction.

EgoX achieves the lowest AbsRel and highest $\delta_{1.25}$ on all four benchmarks (Table [4](#S4.T4 "Table 4 ‣ 4.1 Evaluation scope ‣ 4 Experiments ‣ EgoXperience")). On EgoX-Bench, AbsRel is 0.0460 versus 0.3972 for ReViV and 0.0806 for VGGT-$\Omega$; $\delta_{1.25}$ is 97.37 versus 91.57 for VGGT-$\Omega$. EgoX obtains these results with its own predicted metric scale, while VGGT-$\Omega$ uses scale estimated from DA3 Nested depth (Section [C](#A3 "Appendix C Evaluation Protocol ‣ EgoXperience")). The results support accurate metric depth alongside hand and object reconstruction. Figure [7](#S3.F7 "Figure 7 ‣ Problem formulation. ‣ 3.3 EgoX ‣ 3 The EgoXperience Paradigm ‣ EgoXperience") shows that EgoX better matches the refined ground-truth depth.

### 4.3 Ablation studies

#### Metric scale prediction.

We remove ScaleHead and use oracle scale (G) to convert the ablated model’s predictions to metric units. Despite this advantage, W-MPJPE increases from 38.89 to 40.67 mm and AUC-S~50~ decreases from 73.71 to 60.87 (Table [6](#S4.T6 "Table 6 ‣ Dense-depth prediction. ‣ 4.3 Ablation studies ‣ 4 Experiments ‣ EgoXperience")), showing that ScaleHead benefits joint reconstruction beyond final rescaling.

#### Dense-depth prediction.

We remove DepthHead while retaining the remaining architecture and predicted scale. W-MPJPE increases to 67.53 mm and AUC-S~50~ decreases to 41.09 (Table [6](#S4.T6 "Table 6 ‣ Dense-depth prediction. ‣ 4.3 Ablation studies ‣ 4 Experiments ‣ EgoXperience")), showing that explicit depth prediction improves hand and object reconstruction through the shared representation.

<table>
<tr>
<td>Setting</td>
<td>$s$</td>
<td>W $\downarrow$</td>
<td>AUC-S 50 $\uparrow$</td>
<td>AbsRel $\downarrow$</td>
</tr>
<tr>
<td>w/ head</td>
<td>P</td>
<td>38.89</td>
<td>73.71</td>
<td>0.0604</td>
</tr>
<tr>
<td>w/o head</td>
<td>G</td>
<td>40.67</td>
<td>60.87</td>
<td>0.0620</td>
</tr>
</table>

<table>
<tr>
<td>Setting</td>
<td>$s$</td>
<td>W $\downarrow$</td>
<td>AUC-S 50 $\uparrow$</td>
<td>AbsRel $\downarrow$</td>
</tr>
<tr>
<td>w/ head</td>
<td>P</td>
<td>38.89</td>
<td>73.71</td>
<td>0.0604</td>
</tr>
<tr>
<td>w/o head</td>
<td>P</td>
<td>67.53</td>
<td>41.09</td>
<td>N/A</td>
</tr>
</table>

*Table 5: ScaleHead Ablation. Results on HOT3D with predicted (P) or oracle (G) scale. Table 6: DepthHead Ablation. Results on HOT3D with predicted scale in both settings.*

## 5 Conclusion

We present EgoXperience, a unified approach to learning world-grounded egocentric representations through task-driven capture, geometrically aligned annotation, and joint reconstruction. EgoX-Engine provides aligned multimodal annotations for the 50-hour EgoX-Data-6M, from which we curate the held-out one-hour EgoX-Bench. Trained on these annotations and harmonized public datasets, EgoX jointly reconstructs cameras, dense depth, hands, and rigid-object 6-DoF poses in a common metric world frame. Experiments on EgoX-Bench and public benchmarks demonstrate strong performance in hand and object reconstruction and depth estimation. Our current formulation assumes rigid objects and does not predict their meshes. Future work will explore object mesh prediction and multiview inputs.

## Acknowledgements

We thank Hongyi Chen, Yuancheng Wang, Changyi Ye, Qin Ma, Thang Luu, Wendi Fu, Qiankuan Tao, Sayang Mu, Rui Duan, Zetong Wang, and Yaobo Liu for their contributions to data collection.

## References

- \[1\] AgiBot World Team (2026) AgiBot world 2026. Note: [https://huggingface.co/datasets/agibot-world/AgiBotWorld2026](https://huggingface.co/datasets/agibot-world/AgiBotWorld2026) Cited by: [Appendix F](#A6.SS0.SSS0.Px1.p1.1 "Training supervision. ‣ Appendix F Training and Compute ‣ EgoXperience").
- \[2\] A. Avetisyan, C. Xie, H. Howard-Jenkins, T. Yang, S. Aroudj, S. Patra, F. Zhang, D. Frost, L. Holland, C. Orme, J. Engel, E. Miller, R. Newcombe, and V. Balntas (2024) SceneScript: reconstructing scenes with an autoregressive structured language model. External Links: 2403.13064, [Link](https://arxiv.org/abs/2403.13064) Cited by: [Appendix F](#A6.SS0.SSS0.Px1.p1.1 "Training supervision. ‣ Appendix F Training and Compute ‣ EgoXperience").
- \[3\] P. Banerjee, S. Shkodrani, P. Moulon, S. Hampali, S. Han, F. Zhang, L. Zhang, J. Fountain, E. Miller, S. Basol, R. Newcombe, R. Wang, J. J. Engel, and T. Hodan (2025) HOT3D: hand and object tracking in 3d from egocentric multi-view videos. In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), pp. 7061–7071. Cited by: [§A.4](#A1.SS4.p1.1 "A.4 Datasets and geometric evaluation ‣ Appendix A Extended Related Work ‣ EgoXperience"), [Appendix F](#A6.SS0.SSS0.Px1.p1.1 "Training supervision. ‣ Appendix F Training and Compute ‣ EgoXperience"), [§1](#S1.p2.1 "1 Introduction ‣ EgoXperience"), [§1](#S1.p3.1 "1 Introduction ‣ EgoXperience"), [§2.3](#S2.SS3.p1.1 "2.3 Egocentric datasets and supervision ‣ 2 Related Work ‣ EgoXperience"), [Table 1](#S3.T1.4.1.1.1.8.1 "In 3 The EgoXperience Paradigm ‣ EgoXperience").
- \[4\] S. Bansal, Z. Zhu, S. Tripathi, J. Zhao, M. J. Black, and D. Damen (2026) Towards in-the-wild egocentric 3d hand-object pose estimation. In European Conference on Computer Vision (ECCV), Cited by: [§A.2](#A1.SS2.p2.1 "A.2 Hand and hand–object reconstruction ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§A.4](#A1.SS4.p2.1 "A.4 Datasets and geometric evaluation ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§2.2](#S2.SS2.p2.1 "2.2 Hand-object reconstruction ‣ 2 Related Work ‣ EgoXperience").
- \[5\] Y. Cao, X. Guo, M. Zhang, H. Xie, C. Gu, and Z. Liu (2026) Crowdmogen: event-driven collective human motion generation. International Journal of Computer Vision 134 (1), pp. 29. Cited by: [§2.1](#S2.SS1.p1.1 "2.1 Scene and entity reconstruction ‣ 2 Related Work ‣ EgoXperience").
- \[6\] Y. Cao, H. Xie, F. Hong, L. Zhuo, Z. Chen, L. Pan, and Z. Liu (2026) HSImul3R: physics-in-the-loop reconstruction of simulation-ready human–scene interactions. In European Conference on Computer Vision, pp. 509–528. Cited by: [§2.1](#S2.SS1.p1.1 "2.1 Scene and entity reconstruction ‣ 2 Related Work ‣ EgoXperience").
- \[7\] Y. Cao, H. Xie, B. Wen, R. Yao, Y. Liu, Y. Huang, Z. Liao, Y. Wang, H. Liu, X. Tian, D. Su, L. Zhuo, D. Tao, X. Wang, L. Pan, and Z. Liu (2026) ACE-data-0: human-centric ambient capture as embodied data engine. arXiv preprint arXiv:2607.28625. Cited by: [Appendix F](#A6.SS0.SSS0.Px1.p1.1 "Training supervision. ‣ Appendix F Training and Compute ‣ EgoXperience"), [§1](#S1.p2.1 "1 Introduction ‣ EgoXperience"), [§2.3](#S2.SS3.p1.1 "2.3 Egocentric datasets and supervision ‣ 2 Related Work ‣ EgoXperience"), [Table 1](#S3.T1.4.1.1.1.12.1 "In 3 The EgoXperience Paradigm ‣ EgoXperience").
- \[8\] Z. Cao, Z. Chen, L. Pan, and Z. Liu (2025) PhysX-3d: physical-grounded 3d asset generation. arXiv preprint arXiv:2507.12465. Cited by: [§A.2](#A1.SS2.p2.1 "A.2 Hand and hand–object reconstruction ‣ Appendix A Extended Related Work ‣ EgoXperience").
- \[9\] Z. Cao, F. Hong, Z. Chen, L. Pan, and Z. Liu (2025) PhysX-anything: simulation-ready physical 3d assets from single image. arXiv preprint arXiv:2511.13648. Cited by: [§A.2](#A1.SS2.p2.1 "A.2 Hand and hand–object reconstruction ‣ Appendix A Extended Related Work ‣ EgoXperience").
- \[10\] Z. Cao, Y. Liu, H. Li, R. Yao, F. Hong, Z. Chen, L. Pan, and Z. Liu (2026) PhysX-omni: unified simulation-ready physical 3d generation for rigid, deformable, and articulated objects. External Links: 2605.21572, [Link](https://arxiv.org/abs/2605.21572) Cited by: [§A.2](#A1.SS2.p2.1 "A.2 Hand and hand–object reconstruction ‣ Appendix A Extended Related Work ‣ EgoXperience").
- \[11\] N. Carion, L. Gustafson, Y. Hu, S. Debnath, R. Hu, D. Suris, C. Ryali, K. V. Alwala, H. Khedr, A. Huang, J. Lei, T. Ma, B. Guo, A. Kalla, M. Marks, J. Greer, M. Wang, P. Sun, R. Rädle, T. Afouras, E. Mavroudi, K. Xu, T. Wu, Y. Zhou, L. Momeni, R. Hazra, S. Ding, S. Vaze, F. Porcher, F. Li, S. Li, A. Kamath, H. K. Cheng, P. Dollár, N. Ravi, K. Saenko, P. Zhang, and C. Feichtenhofer (2025) SAM 3: segment anything with concepts. External Links: 2511.16719, [Link](https://arxiv.org/abs/2511.16719) Cited by: [§3.1](#S3.SS1.SSS0.Px2.p1.1 "Object geometry and motion. ‣ 3.1 EgoX-Engine ‣ 3 The EgoXperience Paradigm ‣ EgoXperience").
- \[12\] Y. Chao, W. Yang, Y. Xiang, P. Molchanov, A. Handa, J. Tremblay, Y. S. Narang, K. Van Wyk, U. Iqbal, S. Birchfield, J. Kautz, and D. Fox (2021) DexYCB: a benchmark for capturing hand grasping of objects. In IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), Cited by: [§A.4](#A1.SS4.p1.1 "A.4 Datasets and geometric evaluation ‣ Appendix A Extended Related Work ‣ EgoXperience"), [Appendix F](#A6.SS0.SSS0.Px1.p1.1 "Training supervision. ‣ Appendix F Training and Compute ‣ EgoXperience"), [§1](#S1.p2.1 "1 Introduction ‣ EgoXperience"), [§1](#S1.p3.1 "1 Introduction ‣ EgoXperience"), [§2.3](#S2.SS3.p1.1 "2.3 Egocentric datasets and supervision ‣ 2 Related Work ‣ EgoXperience").
- \[13\] Y. Chen, J. Chang, C. Ye, C. Zhang, Z. Fang, C. Li, and X. Han (2026) ForeHOI: feed-forward 3d object reconstruction from daily hand-object interaction videos. External Links: 2602.06226, [Link](https://arxiv.org/abs/2602.06226) Cited by: [§A.2](#A1.SS2.p2.1 "A.2 Hand and hand–object reconstruction ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§2.2](#S2.SS2.p2.1 "2.2 Hand-object reconstruction ‣ 2 Related Work ‣ EgoXperience").
- \[14\] Y. Chen, X. Chen, Y. Xue, A. Chen, Y. Xiu, and P. Gerard (2025) Human3R: everyone everywhere all at once. arXiv preprint arXiv:2510.06219. Cited by: [§A.1](#A1.SS1.p1.1 "A.1 Joint geometry and entity reconstruction ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§2.1](#S2.SS1.p1.1 "2.1 Scene and entity reconstruction ‣ 2 Related Work ‣ EgoXperience").
- \[15\] D. Damen, H. Doughty, G. M. Farinella, A. Furnari, E. Kazakos, J. Ma, D. Moltisanti, J. Munro, T. Perrett, W. Price, and M. Wray (2022) Rescaling egocentric vision: collection, pipeline and challenges for EPIC-KITCHENS-100. International Journal of Computer Vision. Cited by: [§A.4](#A1.SS4.p3.1 "A.4 Datasets and geometric evaluation ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§2.3](#S2.SS3.p1.1 "2.3 Egocentric datasets and supervision ‣ 2 Related Work ‣ EgoXperience").
- \[16\] Z. Fan, M. Parelli, M. E. Kadoglou, M. Kocabas, X. Chen, M. J. Black, and O. Hilliges (2024) HOLD: category-agnostic 3d reconstruction of interacting hands and objects from video. In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition, pp. 494–504. Cited by: [§A.2](#A1.SS2.p2.1 "A.2 Hand and hand–object reconstruction ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§2.2](#S2.SS2.p2.1 "2.2 Hand-object reconstruction ‣ 2 Related Work ‣ EgoXperience").
- \[17\] Z. Fan, O. Taheri, D. Tzionas, M. Kocabas, M. Kaufmann, M. J. Black, and O. Hilliges (2023) ARCTIC: a dataset for dexterous bimanual hand-object manipulation. In Proceedings IEEE Conference on Computer Vision and Pattern Recognition (CVPR), Cited by: [§A.4](#A1.SS4.p1.1 "A.4 Datasets and geometric evaluation ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§2.3](#S2.SS3.p1.1 "2.3 Egocentric datasets and supervision ‣ 2 Related Work ‣ EgoXperience"), [Table 1](#S3.T1.4.1.1.1.5.1 "In 3 The EgoXperience Paradigm ‣ EgoXperience").
- \[18\] H. Feng, J. Zhang, Q. Wang, Y. Ye, P. Yu, M. J. Black, T. Darrell, and A. Kanazawa (2025) St4RTrack: simultaneous 4d reconstruction and tracking in the world. In Proceedings of the IEEE/CVF International Conference on Computer Vision, Cited by: [§A.1](#A1.SS1.p1.1 "A.1 Joint geometry and entity reconstruction ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§2.1](#S2.SS1.p1.1 "2.1 Scene and entity reconstruction ‣ 2 Related Work ‣ EgoXperience").
- \[19\] H. Fu, W. Wang, X. Qiao, R. A. Potamias, T. Komura, S. Yang, Z. Liu, and B. Zhao (2026) EgoGrasp: world-space hand-object interaction estimation from egocentric videos. External Links: 2601.01050, [Link](https://arxiv.org/abs/2601.01050) Cited by: [§A.2](#A1.SS2.p3.1 "A.2 Hand and hand–object reconstruction ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§2.2](#S2.SS2.p2.1 "2.2 Hand-object reconstruction ‣ 2 Related Work ‣ EgoXperience").
- \[20\] K. Grauman, A. Westbury, E. Byrne, Z. Chavis, A. Furnari, R. Girdhar, J. Hamburger, H. Jiang, M. Liu, X. Liu, M. Martin, T. Nagarajan, I. Radosavovic, S. K. Ramakrishnan, F. Ryan, J. Sharma, M. Wray, M. Xu, E. Z. Xu, C. Zhao, S. Bansal, D. Batra, V. Cartillier, S. Crane, T. Do, M. Doulaty, A. Erapalli, C. Feichtenhofer, A. Fragomeni, Q. Fu, A. Gebreselasie, C. Gonzalez, J. Hillis, X. Huang, Y. Huang, W. Jia, W. Khoo, J. Kolar, S. Kottur, A. Kumar, F. Landini, C. Li, Y. Li, Z. Li, K. Mangalam, R. Modhugu, J. Munro, T. Murrell, T. Nishiyasu, W. Price, P. R. Puentes, M. Ramazanova, L. Sari, K. Somasundaram, A. Southerland, Y. Sugano, R. Tao, M. Vo, Y. Wang, X. Wu, T. Yagi, Z. Zhao, Y. Zhu, P. Arbelaez, D. Crandall, D. Damen, G. M. Farinella, C. Fuegen, B. Ghanem, V. K. Ithapu, C. V. Jawahar, H. Joo, K. Kitani, H. Li, R. Newcombe, A. Oliva, H. S. Park, J. M. Rehg, Y. Sato, J. Shi, M. Z. Shou, A. Torralba, L. Torresani, M. Yan, and J. Malik (2022) Ego4D: around the world in 3,000 hours of egocentric video. In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition, pp. 18995–19012. Cited by: [§A.4](#A1.SS4.p3.1 "A.4 Datasets and geometric evaluation ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§2.3](#S2.SS3.p1.1 "2.3 Egocentric datasets and supervision ‣ 2 Related Work ‣ EgoXperience").
- \[21\] K. Grauman, A. Westbury, L. Torresani, K. Kitani, J. Malik, T. Afouras, K. Ashutosh, V. Baiyya, S. Bansal, B. Boote, E. Byrne, Z. Chavis, J. Chen, F. Cheng, F. Chu, S. Crane, A. Dasgupta, J. Dong, M. Escobar, C. Forigua, A. Gebreselasie, S. Haresh, J. Huang, M. M. Islam, S. Jain, R. Khirodkar, D. Kukreja, K. J. Liang, J. Liu, S. Majumder, Y. Mao, M. Martin, E. Mavroudi, T. Nagarajan, F. Ragusa, S. K. Ramakrishnan, L. Seminara, A. Somayazulu, Y. Song, S. Su, Z. Xue, E. Zhang, J. Zhang, A. Castillo, C. Chen, X. Fu, R. Furuta, C. Gonzalez, P. Gupta, J. Hu, Y. Huang, Y. Huang, W. Khoo, A. Kumar, R. Kuo, S. Lakhavani, M. Liu, M. Luo, Z. Luo, B. Meredith, A. Miller, O. Oguntola, X. Pan, P. Peng, S. Pramanick, M. Ramazanova, F. Ryan, W. Shan, K. Somasundaram, C. Song, A. Southerland, M. Tateno, H. Wang, Y. Wang, T. Yagi, M. Yan, X. Yang, Z. Yu, S. C. Zha, C. Zhao, Z. Zhao, Z. Zhu, J. Zhuo, P. Arbelaez, G. Bertasius, D. Crandall, D. Damen, J. Engel, G. M. Farinella, A. Furnari, B. Ghanem, J. Hoffman, C. V. Jawahar, R. Newcombe, H. S. Park, J. M. Rehg, Y. Sato, M. Savva, J. Shi, M. Z. Shou, and M. Wray (2024) Ego-exo4d: understanding skilled human activity from first- and third-person perspectives. In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition, pp. 19383–19400. Cited by: [Table 1](#S3.T1.4.1.1.1.6.1 "In 3 The EgoXperience Paradigm ‣ EgoXperience").
- \[22\] S. Hampali, M. Rad, M. Oberweger, and V. Lepetit (2020) HOnnotate: a method for 3d annotation of hand and object poses. In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition, Cited by: [§A.4](#A1.SS4.p1.1 "A.4 Datasets and geometric evaluation ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§2.3](#S2.SS3.p1.1 "2.3 Egocentric datasets and supervision ‣ 2 Related Work ‣ EgoXperience").
- \[23\] S. Hampali, S. D. Sarkar, M. Rad, and V. Lepetit (2022) Keypoint transformer: solving joint identification in challenging hands and object interactions for accurate 3d pose estimation. In IEEE Computer Vision and Pattern Recognition Conference, Cited by: [§A.2](#A1.SS2.p2.1 "A.2 Hand and hand–object reconstruction ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§A.4](#A1.SS4.p1.1 "A.4 Datasets and geometric evaluation ‣ Appendix A Extended Related Work ‣ EgoXperience"), [Appendix F](#A6.SS0.SSS0.Px1.p1.1 "Training supervision. ‣ Appendix F Training and Compute ‣ EgoXperience"), [§1](#S1.p3.1 "1 Introduction ‣ EgoXperience"), [§2.2](#S2.SS2.p2.1 "2.2 Hand-object reconstruction ‣ 2 Related Work ‣ EgoXperience"), [§2.3](#S2.SS3.p1.1 "2.3 Egocentric datasets and supervision ‣ 2 Related Work ‣ EgoXperience").
- \[24\] R. Hoque, P. Huang, D. J. Yoon, M. sivapurapu, and J. Zhang (2026) EgoDex: learning dexterous manipulation from large-scale egocentric video. In The Fourteenth International Conference on Learning Representations, External Links: [Link](https://openresix.net/pdf/d4fea01944202c75aa13dc34757e154478eb8df7.pdf) Cited by: [§A.4](#A1.SS4.p3.1 "A.4 Datasets and geometric evaluation ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§2.3](#S2.SS3.p1.1 "2.3 Egocentric datasets and supervision ‣ 2 Related Work ‣ EgoXperience"), [Table 1](#S3.T1.4.1.1.1.7.1 "In 3 The EgoXperience Paradigm ‣ EgoXperience").
- \[25\] W. Hu, H. Zhou, W. Hu, and G. Wang (2026) Hand3R: online 4d hand-scene reconstruction in the wild. External Links: 2602.03200, [Link](https://arxiv.org/abs/2602.03200) Cited by: [§A.2](#A1.SS2.p1.1 "A.2 Hand and hand–object reconstruction ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§1](#S1.p1.1 "1 Introduction ‣ EgoXperience"), [§2.2](#S2.SS2.p1.1 "2.2 Hand-object reconstruction ‣ 2 Related Work ‣ EgoXperience").
- \[26\] J. Huang, Q. Zhou, H. Rabeti, A. Korovko, H. Ling, X. Ren, T. Shen, J. Gao, D. Slepichev, C. Lin, J. Ren, K. Xie, J. Biswas, L. Leal-Taixe, and S. Fidler (2025) ViPE: video pose engine for 3d geometric perception. External Links: 2508.10934, [Link](https://arxiv.org/abs/2508.10934) Cited by: [§A.3](#A1.SS3.p1.1 "A.3 Camera, depth, and object-pose pipelines ‣ Appendix A Extended Related Work ‣ EgoXperience").
- \[27\] Z. Jing, S. Yang, J. Ao, T. Xiao, Y. Jiang, and C. Bai (2025) HumanoidGen: data generation for bimanual dexterous manipulation via LLM reasoning. In The Thirty-ninth Annual Conference on Neural Information Processing Systems, External Links: [Link](https://openreview.net/forum?id=Mk9ykil8eP) Cited by: [§A.2](#A1.SS2.p2.1 "A.2 Hand and hand–object reconstruction ‣ Appendix A Extended Related Work ‣ EgoXperience").
- \[28\] N. Karaev, I. Rocco, B. Graham, N. Neverova, A. Vedaldi, and C. Rupprecht (2023) DynamicStereo: consistent dynamic depth from stereo videos. CVPR. Cited by: [Appendix F](#A6.SS0.SSS0.Px1.p1.1 "Training supervision. ‣ Appendix F Training and Compute ‣ EgoXperience").
- \[29\] N. Keetha, N. Müller, J. Schönberger, L. Porzi, Y. Zhang, T. Fischer, A. Knapitsch, D. Zauss, E. Weber, N. Antunes, J. Luiten, M. Lopez-Antequera, S. R. Bulò, C. Richardt, D. Ramanan, S. Scherer, and P. Kontschieder (2026) MapAnything: universal feed-forward metric 3D reconstruction. In International Conference on 3D Vision (3DV), Cited by: [§A.3](#A1.SS3.p1.1 "A.3 Camera, depth, and object-pose pipelines ‣ Appendix A Extended Related Work ‣ EgoXperience").
- \[30\] T. Kwon, B. Tekin, J. Stühmer, F. Bogo, and M. Pollefeys (2021) H2O: two hands manipulating objects for first person interaction recognition. In Proceedings of the IEEE/CVF International Conference on Computer Vision (ICCV), pp. 10138–10148. Cited by: [§A.4](#A1.SS4.p1.1 "A.4 Datasets and geometric evaluation ‣ Appendix A Extended Related Work ‣ EgoXperience"), [Appendix F](#A6.SS0.SSS0.Px1.p1.1 "Training supervision. ‣ Appendix F Training and Compute ‣ EgoXperience"), [§1](#S1.p3.1 "1 Introduction ‣ EgoXperience"), [§2.3](#S2.SS3.p1.1 "2.3 Egocentric datasets and supervision ‣ 2 Related Work ‣ EgoXperience"), [Table 1](#S3.T1.4.1.1.1.3.1 "In 3 The EgoXperience Paradigm ‣ EgoXperience").
- \[31\] Y. Labbé, L. Manuelli, A. Mousavian, S. Tyree, S. Birchfield, J. Tremblay, J. Carpentier, M. Aubry, D. Fox, and J. Sivic (2022) MegaPose: 6d pose estimation of novel objects via render & compare. In Proceedings of the 6th Conference on Robot Learning (CoRL), Cited by: [§A.3](#A1.SS3.p2.1 "A.3 Camera, depth, and object-pose pipelines ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§2.2](#S2.SS2.p2.1 "2.2 Hand-object reconstruction ‣ 2 Related Work ‣ EgoXperience").
- \[32\] T. Lee, B. Wen, M. Kang, G. Kang, I. S. Kweon, and K. Yoon (2025) Any6D: model-free 6d pose estimation of novel objects. In Proceedings of the Computer Vision and Pattern Recognition Conference (CVPR), Cited by: [§A.3](#A1.SS3.p2.1 "A.3 Camera, depth, and object-pose pipelines ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§2.2](#S2.SS2.p2.1 "2.2 Hand-object reconstruction ‣ 2 Related Work ‣ EgoXperience").
- \[33\] B. Li, D. Wu, J. Li, S. Zhou, Z. Zeng, L. Li, and H. Zha (2026) MV-sam3d: adaptive multi-view fusion for layout-aware 3d generation. arXiv preprint arXiv:2603.11633. Cited by: [§3.1](#S3.SS1.SSS0.Px2.p1.1 "Object geometry and motion. ‣ 3.1 EgoX-Engine ‣ 3 The EgoXperience Paradigm ‣ EgoXperience").
- \[34\] C. Li, R. Zhang, J. Wong, C. Gokmen, S. Srivastava, R. Martín-Martín, C. Wang, G. Levine, W. Ai, B. Martinez, H. Yin, M. Lingelbach, M. Hwang, A. Hiranaka, S. Garlanka, A. Aydin, S. Lee, J. Sun, M. Anvari, M. Sharma, D. Bansal, S. Hunter, K. Kim, A. Lou, C. R. Matthews, I. Villa-Renteria, J. H. Tang, C. Tang, F. Xia, Y. Li, S. Savarese, H. Gweon, C. K. Liu, J. Wu, and L. Fei-Fei (2024) BEHAVIOR-1k: a human-centered, embodied ai benchmark with 1,000 everyday activities and realistic simulation. arXiv preprint arXiv:2403.09227. Cited by: [Appendix F](#A6.SS0.SSS0.Px1.p1.1 "Training supervision. ‣ Appendix F Training and Compute ‣ EgoXperience").
- \[35\] H. Li, Z. Zou, F. Liu, X. Zhang, F. Hong, Y. Cao, Y. LAN, M. Zhang, G. YU, D. Zhang, and Z. Liu (2026) IGGT: instance-grounded geometry transformer for semantic 3d reconstruction. In The Fourteenth International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=swiL18PmUV) Cited by: [§A.1](#A1.SS1.p1.1 "A.1 Joint geometry and entity reconstruction ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§2.1](#S2.SS1.p1.1 "2.1 Scene and entity reconstruction ‣ 2 Related Work ‣ EgoXperience").
- \[36\] Z. Li, R. Tucker, F. Cole, Q. Wang, L. Jin, V. Ye, A. Kanazawa, A. Holynski, and N. Snavely (2025) MegaSaM: Accurate, Fast and Robust Structure and Motion from Casual Dynamic Videos. In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition, Cited by: [§A.3](#A1.SS3.p1.1 "A.3 Camera, depth, and object-pose pipelines ‣ Appendix A Extended Related Work ‣ EgoXperience").
- \[37\] Y. Liu, X. Long, M. Habermann, X. Yang, C. Lin, Y. Liu, Y. Ma, and L. Liu (2026) HGGT: robust and flexible 3d hand mesh reconstruction from uncalibrated images. arXiv preprint arXiv:2603.23997. Cited by: [§A.1](#A1.SS1.p1.1 "A.1 Joint geometry and entity reconstruction ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§2.1](#S2.SS1.p1.1 "2.1 Scene and entity reconstruction ‣ 2 Related Work ‣ EgoXperience").
- \[38\] Y. Liu, H. Yang, X. Si, L. Liu, Z. Li, Y. Zhang, Y. Liu, and L. Yi (2024) TACO: Benchmarking Generalizable Bimanual Tool-ACtion-Object Understanding. In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition, Cited by: [§A.4](#A1.SS4.p1.1 "A.4 Datasets and geometric evaluation ‣ Appendix A Extended Related Work ‣ EgoXperience").
- \[39\] Y. Liu, Y. Liu, C. Jiang, K. Lyu, W. Wan, H. Shen, B. Liang, Z. Fu, H. Wang, and L. Yi (2022) HOI4D: a 4d egocentric dataset for category-level human-object interaction. In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), pp. 21013–21022. Cited by: [§A.4](#A1.SS4.p1.1 "A.4 Datasets and geometric evaluation ‣ Appendix A Extended Related Work ‣ EgoXperience"), [Appendix F](#A6.SS0.SSS0.Px1.p1.1 "Training supervision. ‣ Appendix F Training and Compute ‣ EgoXperience"), [§1](#S1.p2.1 "1 Introduction ‣ EgoXperience"), [§1](#S1.p3.1 "1 Introduction ‣ EgoXperience"), [§2.3](#S2.SS3.p1.1 "2.3 Egocentric datasets and supervision ‣ 2 Related Work ‣ EgoXperience"), [Table 1](#S3.T1.4.1.1.1.4.1 "In 3 The EgoXperience Paradigm ‣ EgoXperience").
- \[40\] X. Lyu, G. Li, Z. Qian, X. Zhang, M. Pollefeys, and S. Tang (2026) ReViV: reconstructing the viewer and the view in 4d from monocular egocentric video. In European Conference on Computer Vision (ECCV), Cited by: [§A.2](#A1.SS2.p1.1 "A.2 Hand and hand–object reconstruction ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§1](#S1.p1.1 "1 Introduction ‣ EgoXperience"), [§2.2](#S2.SS2.p1.1 "2.2 Hand-object reconstruction ‣ 2 Related Work ‣ EgoXperience").
- \[41\] J. McCormac, A. Handa, S. Leutenegger, and A. J. Davison (2017) SceneNet rgb-d: can 5m synthetic images beat generic imagenet pre-training on indoor segmentation?. In Proceedings of the IEEE International Conference on Computer Vision (ICCV), Cited by: [Appendix F](#A6.SS0.SSS0.Px1.p1.1 "Training supervision. ‣ Appendix F Training and Compute ‣ EgoXperience").
- \[42\] E. Olson (2011) AprilTag: a robust and flexible visual fiducial system. In Proceedings of the IEEE International Conference on Robotics and Automation (ICRA), pp. 3400–3407. Cited by: [§3.1](#S3.SS1.SSS0.Px2.p1.1 "Object geometry and motion. ‣ 3.1 EgoX-Engine ‣ 3 The EgoXperience Paradigm ‣ EgoXperience").
- \[43\] X. Pan, N. Charron, Y. Yang, S. Peters, T. Whelan, C. Kong, O. Parkhi, R. Newcombe, and C. Y. Ren (2023) Aria digital twin: a new benchmark dataset for egocentric 3d machine perception. External Links: 2306.06362, [Link](https://arxiv.org/abs/2306.06362) Cited by: [§A.4](#A1.SS4.p2.1 "A.4 Datasets and geometric evaluation ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§2.3](#S2.SS3.p1.1 "2.3 Egocentric datasets and supervision ‣ 2 Related Work ‣ EgoXperience").
- \[44\] G. Pavlakos, D. Shan, I. Radosavovic, A. Kanazawa, D. Fouhey, and J. Malik (2024) Reconstructing hands in 3d with transformers. In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), Cited by: [§A.2](#A1.SS2.p1.1 "A.2 Hand and hand–object reconstruction ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§2.2](#S2.SS2.p1.1 "2.2 Hand-object reconstruction ‣ 2 Related Work ‣ EgoXperience").
- \[45\] T. Perrett, A. Darkhalil, S. Sinha, O. Emara, S. Pollard, K. Parida, K. Liu, P. Gatti, S. Bansal, K. Flanagan, J. Chalk, Z. Zhu, R. Guerrier, F. Abdelazim, B. Zhu, D. Moltisanti, M. Wray, H. Doughty, and D. Damen (2025) HD-epic: a highly-detailed egocentric video dataset. In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), Cited by: [§A.4](#A1.SS4.p2.1 "A.4 Datasets and geometric evaluation ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§2.3](#S2.SS3.p1.1 "2.3 Egocentric datasets and supervision ‣ 2 Related Work ‣ EgoXperience").
- \[46\] L. Piccinelli, Y. Yang, C. Sakaridis, M. Segu, S. Li, L. Van Gool, and F. Yu (2024) UniDepth: universal monocular metric depth estimation. In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), Cited by: [§A.3](#A1.SS3.p1.1 "A.3 Camera, depth, and object-pose pipelines ‣ Appendix A Extended Related Work ‣ EgoXperience").
- \[47\] R. A. Potamias, J. Zhang, J. Deng, and S. Zafeiriou (2025) WiLoR: end-to-end 3d hand localization and reconstruction in-the-wild. In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), Cited by: [§A.2](#A1.SS2.p1.1 "A.2 Hand and hand–object reconstruction ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§2.2](#S2.SS2.p1.1 "2.2 Hand-object reconstruction ‣ 2 Related Work ‣ EgoXperience").
- \[48\] R. Punamiya, S. Kareer, Z. Liu, J. Citron, R. Qiu, X. Cai, A. Gavryushin, J. Chen, D. Liconti, L. Y. Zhu, P. Aphiwetsa, B. Li, A. Cheluva, P. Kuppili, Y. Liu, D. Patel, A. Gao, H. Chung, R. Co, R. Zbizika, J. Liu, X. Xu, H. Xiong, G. Chen, S. Oliani, W. Xuan, C. Yang, X. Wang, J. Fort, R. Newcombe, J. Gao, J. Chong, G. Matsuda, A. Doriwala, M. Pollefeys, R. Katzschmann, X. Wang, S. Song, J. Hoffman, and D. Xu (2026) EgoVerse: an egocentric human dataset for robot learning from around the world. External Links: 2604.07607, [Link](https://arxiv.org/abs/2604.07607) Cited by: [Table 1](#S3.T1.4.1.1.1.10.1 "In 3 The EgoXperience Paradigm ‣ EgoXperience").
- \[49\] P. Rim, K. Harris, B. Copple, S. Han, X. Xie, I. Shugurov, S. An, H. Wen, A. Wong, T. Hodan, and K. He (2026) SHOW3D: capturing scenes of 3d hands and objects in the wild. In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), Cited by: [§A.4](#A1.SS4.p2.1 "A.4 Datasets and geometric evaluation ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§2.3](#S2.SS3.p1.1 "2.3 Egocentric datasets and supervision ‣ 2 Related Work ‣ EgoXperience"), [Table 1](#S3.T1.4.1.1.1.11.1 "In 3 The EgoXperience Paradigm ‣ EgoXperience").
- \[50\] J. Romero, D. Tzionas, and M. J. Black (2017) Embodied hands: modeling and capturing hands and bodies together. ACM Transactions on Graphics, (Proc. SIGGRAPH Asia) 36 (6). Cited by: [§A.2](#A1.SS2.p1.1 "A.2 Hand and hand–object reconstruction ‣ Appendix A Extended Related Work ‣ EgoXperience").
- \[51\] Ropedia R&D Team (2026) HOMIE Gen2: Scale Real-World Data for Physical AI. Note: [https://ropedia.com/homie](https://ropedia.com/homie)Accessed 2026-09-19 Cited by: [§3.1](#S3.SS1.SSS0.Px1.p1.1 "Capture and geometric reference. ‣ 3.1 EgoX-Engine ‣ 3 The EgoXperience Paradigm ‣ EgoXperience").
- \[52\] Ropedia (2026) Xperience-10M: a large-scale egocentric multimodal dataset with structured 3D/4D annotations. Note: Hugging FaceDataset External Links: [Link](https://huggingface.co/datasets/ropedia-ai/xperience-10m) Cited by: [Appendix F](#A6.SS0.SSS0.Px1.p1.1 "Training supervision. ‣ Appendix F Training and Compute ‣ EgoXperience").
- \[53\] O. Siméoni, H. V. Vo, M. Seitzer, F. Baldassarre, M. Oquab, C. Jose, V. Khalidov, M. Szafraniec, S. Yi, M. Ramamonjisoa, F. Massa, D. Haziza, L. Wehrstedt, J. Wang, T. Darcet, T. Moutakanni, L. Sentana, C. Roberts, A. Vedaldi, J. Tolan, J. Brandt, C. Couprie, J. Mairal, H. Jégou, P. Labatut, and P. Bojanowski (2025) DINOv3. External Links: 2508.10104, [Link](https://arxiv.org/abs/2508.10104) Cited by: [§3.3](#S3.SS3.SSS0.Px2.p1.1 "Joint scene and entity representation. ‣ 3.3 EgoX ‣ 3 The EgoXperience Paradigm ‣ EgoXperience").
- \[54\] E. Sucar, E. Insafutdinov, Z. Lai, and A. Vedaldi (2026) V-DPM: 4d video reconstruction with dynamic point maps. In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), Cited by: [§A.1](#A1.SS1.p1.1 "A.1 Joint geometry and entity reconstruction ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§2.1](#S2.SS1.p1.1 "2.1 Scene and entity reconstruction ‣ 2 Related Work ‣ EgoXperience").
- \[55\] E. Sucar, Z. Lai, E. Insafutdinov, and A. Vedaldi (2025) Dynamic point maps: a versatile representation for dynamic 3d reconstruction. External Links: 2503.16318, [Link](https://arxiv.org/abs/2503.16318) Cited by: [§A.1](#A1.SS1.p1.1 "A.1 Joint geometry and entity reconstruction ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§2.1](#S2.SS1.p1.1 "2.1 Scene and entity reconstruction ‣ 2 Related Work ‣ EgoXperience").
- \[56\] J. Wang, M. Chen, N. Karaev, A. Vedaldi, C. Rupprecht, and D. Novotny (2025) VGGT: visual geometry grounded transformer. In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition, Cited by: [§A.1](#A1.SS1.p1.1 "A.1 Joint geometry and entity reconstruction ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§1](#S1.p1.1 "1 Introduction ‣ EgoXperience"), [§2.1](#S2.SS1.p1.1 "2.1 Scene and entity reconstruction ‣ 2 Related Work ‣ EgoXperience").
- \[57\] J. Wang, M. Chen, S. Zhang, N. Karaev, J. Schönberger, P. Labatut, P. Bojanowski, D. Novotny, A. Vedaldi, and C. Rupprecht (2026) VGGT-$\Omega$. In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), Cited by: [§A.1](#A1.SS1.p1.1 "A.1 Joint geometry and entity reconstruction ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§1](#S1.p1.1 "1 Introduction ‣ EgoXperience"), [§2.1](#S2.SS1.p1.1 "2.1 Scene and entity reconstruction ‣ 2 Related Work ‣ EgoXperience"), [§4.2](#S4.SS2.SSS0.Px3.p1.1 "Camera motion. ‣ 4.2 Main results ‣ 4 Experiments ‣ EgoXperience").
- \[58\] J. Wang, Q. Zhang, Y. Chao, B. Wen, X. Guo, and Y. Xiang (2025) HO-cap: a capture system and dataset for 3d reconstruction and pose tracking of hand-object interaction. In The Thirty-ninth Annual Conference on Neural Information Processing Systems Datasets and Benchmarks Track, External Links: [Link](https://openreview.net/forum?id=hpu6r8oLw9) Cited by: [§A.4](#A1.SS4.p1.1 "A.4 Datasets and geometric evaluation ‣ Appendix A Extended Related Work ‣ EgoXperience"), [Appendix F](#A6.SS0.SSS0.Px1.p1.1 "Training supervision. ‣ Appendix F Training and Compute ‣ EgoXperience"), [§1](#S1.p2.1 "1 Introduction ‣ EgoXperience"), [§1](#S1.p3.1 "1 Introduction ‣ EgoXperience"), [§2.3](#S2.SS3.p1.1 "2.3 Egocentric datasets and supervision ‣ 2 Related Work ‣ EgoXperience"), [Table 1](#S3.T1.4.1.1.1.9.1 "In 3 The EgoXperience Paradigm ‣ EgoXperience").
- \[59\] Q. Wang, Y. Zhang, A. Holynski, A. A. Efros, and A. Kanazawa (2025) Continuous 3d perception model with persistent state. In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), Cited by: [§A.1](#A1.SS1.p1.1 "A.1 Joint geometry and entity reconstruction ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§2.1](#S2.SS1.p1.1 "2.1 Scene and entity reconstruction ‣ 2 Related Work ‣ EgoXperience").
- \[60\] S. Wang, V. Leroy, Y. Cabon, B. Chidlovskii, and J. Revaud (2024) DUSt3R: geometric 3d vision made easy. In CVPR, Cited by: [§A.1](#A1.SS1.p1.1 "A.1 Joint geometry and entity reconstruction ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§2.1](#S2.SS1.p1.1 "2.1 Scene and entity reconstruction ‣ 2 Related Work ‣ EgoXperience").
- \[61\] Z. Wang, Z. Zhang, Y. Wang, H. Li, and W. Zuo (2026) ArtHOI: taming foundation models for monocular 4d reconstruction of hand-articulated-object interactions. In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition, Cited by: [§A.2](#A1.SS2.p2.1 "A.2 Hand and hand–object reconstruction ‣ Appendix A Extended Related Work ‣ EgoXperience").
- \[62\] B. Wen, W. Yang, J. Kautz, and S. Birchfield (2024) FoundationPose: unified 6d pose estimation and tracking of novel objects. In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition, Cited by: [§A.3](#A1.SS3.p2.1 "A.3 Camera, depth, and object-pose pipelines ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§2.2](#S2.SS2.p2.1 "2.2 Hand-object reconstruction ‣ 2 Related Work ‣ EgoXperience"), [§3.1](#S3.SS1.SSS0.Px2.p2.1 "Object geometry and motion. ‣ 3.1 EgoX-Engine ‣ 3 The EgoXperience Paradigm ‣ EgoXperience").
- \[63\] Y. Ye, J. Li, R. Rong, and C. K. Liu (2026) WHOLE: world-grounded hand-object lifted from egocentric videos. CVPR Findings. Cited by: [§A.2](#A1.SS2.p3.1 "A.2 Hand and hand–object reconstruction ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§2.2](#S2.SS2.p2.1 "2.2 Hand-object reconstruction ‣ 2 Related Work ‣ EgoXperience").
- \[64\] W. Yin, C. Zhang, H. Chen, Z. Cai, G. Yu, K. Wang, X. Chen, and C. Shen (2023) Metric3D: towards zero-shot metric 3D prediction from a single image. In Proceedings of the IEEE/CVF International Conference on Computer Vision, Cited by: [§A.3](#A1.SS3.p1.1 "A.3 Camera, depth, and object-pose pipelines ‣ Appendix A Extended Related Work ‣ EgoXperience").
- \[65\] Z. Yin, C. Wang, L. Pineda, F. Hogan, K. Bodduluri, A. Sharma, P. Lancaster, I. Prasad, M. Kalakrishnan, J. Malik, M. Lambeta, T. Wu, P. Abbeel, and M. Mukadam (2025) DexterityGen: foundation controller for unprecedented dexterity. External Links: 2502.04307, [Link](https://arxiv.org/abs/2502.04307) Cited by: [§A.2](#A1.SS2.p2.1 "A.2 Hand and hand–object reconstruction ‣ Appendix A Extended Related Work ‣ EgoXperience").
- \[66\] Z. Yu, S. Zafeiriou, and T. Birdal (2025) Dyn-hamr: recovering 4d interacting hand motion from a dynamic camera. In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), Cited by: [§A.2](#A1.SS2.p1.1 "A.2 Hand and hand–object reconstruction ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§2.2](#S2.SS2.p1.1 "2.2 Hand-object reconstruction ‣ 2 Related Work ‣ EgoXperience").
- \[67\] C. Zhang, G. Le Moing, S. Koppula, I. Rocco, L. Momeni, J. Xie, S. Sun, R. Sukthankar, J. K. Barral, R. Hadsell, Z. Ghahramani, A. Zisserman, J. Zhang, and M. S. M. Sajjadi (2026) Efficiently reconstructing dynamic scenes one d4rt at a time. In CVPR, Cited by: [§A.1](#A1.SS1.p1.1 "A.1 Joint geometry and entity reconstruction ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§2.1](#S2.SS1.p1.1 "2.1 Scene and entity reconstruction ‣ 2 Related Work ‣ EgoXperience").
- \[68\] J. Zhang, J. Deng, C. Ma, and R. A. Potamias (2025) HaWoR: world-space hand motion reconstruction from egocentric videos. In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), Cited by: [§A.2](#A1.SS2.p1.1 "A.2 Hand and hand–object reconstruction ‣ Appendix A Extended Related Work ‣ EgoXperience"), [Appendix C](#A3.SS0.SSS0.Px1.p1.1 "Datasets and splits. ‣ Appendix C Evaluation Protocol ‣ EgoXperience"), [§2.2](#S2.SS2.p1.1 "2.2 Hand-object reconstruction ‣ 2 Related Work ‣ EgoXperience"), [§4.2](#S4.SS2.SSS0.Px1.p1.1 "World-space hands. ‣ 4.2 Main results ‣ 4 Experiments ‣ EgoXperience").
- \[69\] J. Zhang, C. Herrmann, J. Hur, V. Jampani, T. Darrell, F. Cole, D. Sun, and M. Yang (2025) MonST3r: a simple approach for estimating geometry in the presence of motion. In The Thirteenth International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=lJpqxFgWCM) Cited by: [§A.1](#A1.SS1.p1.1 "A.1 Joint geometry and entity reconstruction ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§2.1](#S2.SS1.p1.1 "2.1 Scene and entity reconstruction ‣ 2 Related Work ‣ EgoXperience").
- \[70\] Z. Zhu, W. Cai, Y. Wang, Z. Yang, Y. Liu, J. Chen, and G. He (2026) MINT: a unified model for world-space camera and hand motion estimation from scalable egocentric pipeline supervision. External Links: 2609.04958, [Link](https://arxiv.org/abs/2609.04958) Cited by: [§A.2](#A1.SS2.p1.1 "A.2 Hand and hand–object reconstruction ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§A.4](#A1.SS4.p3.1 "A.4 Datasets and geometric evaluation ‣ Appendix A Extended Related Work ‣ EgoXperience"), [§1](#S1.p1.1 "1 Introduction ‣ EgoXperience"), [§2.2](#S2.SS2.p1.1 "2.2 Hand-object reconstruction ‣ 2 Related Work ‣ EgoXperience").

## Appendix Contents

## Appendix A Extended Related Work

### A.1 Joint geometry and entity reconstruction

DUSt3R \[[60](#bib.bib51)\] predicts pairwise pointmaps, while VGGT \[[56](#bib.bib47)\] jointly estimates cameras and geometry. CUT3R \[[59](#bib.bib50)\] uses recurrent scene memory, and VGGT-$\Omega$ \[[57](#bib.bib48)\] reduces inter-frame attention costs with scene registers. EgoX combines register-mediated and global attention with hand, object, and scale tokens. For dynamic scenes, MonST3R \[[69](#bib.bib60)\] reconstructs moving content, and St4RTrack \[[18](#bib.bib14)\] tracks 3D points in a common world frame. Dynamic Point Maps \[[55](#bib.bib45)\] recovers rigid-object motion through masked point alignment, V-DPM \[[54](#bib.bib46)\] extends pointmaps to video, and D4RT \[[67](#bib.bib58)\] predicts 3D points conditioned on source, target, and camera-reference times. EgoX directly predicts articulated hands and rigid object poses alongside cameras and depth. Human3R \[[14](#bib.bib10)\] combines human meshes with scene and camera reconstruction, while IGGT \[[35](#bib.bib29)\] jointly learns geometry and instance segmentation. HGGT \[[37](#bib.bib31)\] uses hand tokens to estimate MANO parameters and cameras from uncalibrated views of a fixed hand configuration. Unlike these methods, EgoX jointly reconstructs the camera, depth, and moving hands and objects over time.

### A.2 Hand and hand–object reconstruction

HaMeR \[[44](#bib.bib37)\] regresses MANO \[[50](#bib.bib43)\] parameters from hand crops, while WiLoR \[[47](#bib.bib40)\] pairs hand detection with mesh estimation. For world-space motion, HaWoR \[[68](#bib.bib59)\] combines hand reconstruction with SLAM and motion infilling; Dyn-HaMR \[[66](#bib.bib57)\] uses camera tracking, motion priors, and optimization. Hand3R \[[25](#bib.bib21)\] couples a hand estimator with recurrent scene modeling, while MINT \[[70](#bib.bib61)\] and ReViV \[[40](#bib.bib34)\] jointly estimate hand and camera motion, with ReViV also modeling depth, body motion, and gaze. EgoX additionally predicts manipulated-object motion.

Simulation-ready objects \[[8](#bib.bib4), [9](#bib.bib5), [10](#bib.bib6)\] and synthetic motion \[[27](#bib.bib23), [65](#bib.bib56)\] enable interaction data at scale, but may not capture natural human manipulation. Keypoint Transformer \[[23](#bib.bib19)\] and HOPformer \[[4](#bib.bib2)\] estimate hand–object interactions without a world-camera trajectory. HOLD \[[16](#bib.bib13)\] optimizes hand and object representations from video; ForeHOI \[[13](#bib.bib9)\] completes masks and shapes before geometrically estimating object poses, without requiring separate input masks. ArtHOI \[[61](#bib.bib52)\] handles articulated objects, whereas EgoX models rigid objects.

For world-space interactions, EgoGrasp \[[19](#bib.bib15)\] reconstructs hands and objects in separate stages. WHOLE \[[63](#bib.bib54)\] uses a motion prior and test-time guidance but requires object templates and a metric camera trajectory. EgoX jointly predicts cameras, depth, hands, and objects from RGB video and initial object masks, without either external input. Its reconstruction losses evaluate hand, object, and depth predictions through the predicted camera, providing training signals for camera estimation.

### A.3 Camera, depth, and object-pose pipelines

Modular reconstruction also provides a source of training annotations. MegaSaM \[[36](#bib.bib30)\] and ViPE \[[26](#bib.bib22)\] combine learned geometry with camera and depth optimization. Metric3D \[[64](#bib.bib55)\] and UniDepth \[[46](#bib.bib39)\] predict metric depth from single images, while MapAnything \[[29](#bib.bib24)\] predicts metric geometry from multiple views. HaWoR uses metric depth to scale its SLAM trajectory. EgoX instead learns a scale per window shared by depth and camera, hand, and object translations, though shared scale alone does not ensure geometric consistency.

MegaPose \[[31](#bib.bib26)\] requires a CAD model, FoundationPose \[[62](#bib.bib53)\] accepts a model or reference images, and Any6D \[[32](#bib.bib27)\] uses an RGB-D reference. Their camera-relative poses can be mapped to world coordinates using a camera trajectory. EgoX likewise transforms predictions into a common frame, but learns camera and object estimates jointly. These methods also differ in their requirements for depth, pose initialization, scale, and masks.

### A.4 Datasets and geometric evaluation

HO-3D \[[22](#bib.bib18)\], DexYCB \[[12](#bib.bib8)\], H2O \[[30](#bib.bib25)\], H2O-3D \[[23](#bib.bib19)\], HOI4D \[[39](#bib.bib33)\], ARCTIC \[[17](#bib.bib12)\], TACO \[[38](#bib.bib32)\], HO-Cap \[[58](#bib.bib49)\], and HOT3D \[[3](#bib.bib1)\] support hand–object reconstruction under varied capture protocols. ARCTIC includes articulated objects, and HOT3D provides motion-capture reference poses. However, capture volumes or clip protocols often limit evaluation of continuous camera travel between workspaces.

More recent datasets broaden the settings. SHOW3D \[[49](#bib.bib42)\] captures indoor and outdoor interactions with a mobile ego–exo rig, but defines annotations relative to the moving rig. EPIC-Contact \[[4](#bib.bib2)\] provides fitted meshes and contact correspondences in kitchen video. Aria Digital Twin \[[43](#bib.bib36)\] provides camera and object trajectories, scanned scenes, and rendered depth; HD-EPIC \[[45](#bib.bib38)\] provides unscripted kitchen recordings with digital twins and 3D object motion, though its labels serve a different purpose from dense hand and object pose trajectories.

Large collections such as Ego4D \[[20](#bib.bib16)\] and EPIC-KITCHENS \[[15](#bib.bib11)\] support learned geometric supervision. EgoDex \[[24](#bib.bib20)\] scales manipulation data, while MINT \[[70](#bib.bib61)\] builds a camera-and-hand corpus through automatic annotation. Our data spans workspace manipulation, travel between indoor workspaces, and outdoor locomotion, with hand, object, and scene annotations. This enables evaluation across camera displacement, capture setting, and sequence duration using camera, depth, and world-space interaction errors.

## Appendix B Public Dataset Cleaning and Geometric Alignment

We systematically clean HOT3D, HOI4D, H2O, H2O-3D, HO-Cap, and DexYCB before joint training. We discard frames with erroneous hand annotations and remove spurious points from depth-derived point clouds. We further align depth-derived geometry, MANO hand meshes, and object meshes in a common 3D coordinate system, correcting inconsistencies in their relative placement and scale. These steps reduce erroneous labels and conflicting geometric supervision across reconstruction tasks.

## Appendix C Evaluation Protocol

#### Datasets and splits.

We evaluate on four sequence-disjoint benchmarks: HaWoR’s validation split of HOT3D \[[68](#bib.bib59)\], the held-out one-hour EgoX-Bench, the official H2O test split, and our sequence-level HOI4D validation split. Evaluation sequences are excluded from EgoX training. All methods use identical sequence lists and matched 150-observation clips.

#### Inputs and matched protocol.

EgoX receives RGB and optional first-frame object masks. Object-pose baselines additionally use DA3 Nested depth and intrinsics, per-frame masks, or metric CAD assets as required; their runtimes include any required DA3 preprocessing. Any6D receives DA3 Nested depth and intrinsics together with per-frame object masks, but no CAD asset. FoundationPose receives DA3 Nested depth and intrinsics together with the metric CAD asset. GigaPose + MegaPose receives DA3 Nested intrinsics, the metric CAD asset, and per-frame object masks. Ground-truth camera poses and scale are not supplied as reconstruction inputs in the main comparisons.

For HandFlow, we follow the released right-hand-only protocol by mirroring left-hand inputs and mapping recovered joints back to the original camera frame. HandFlow and WiLoR are paired with the same DROID-SLAM camera trajectory; neither receives ground-truth camera poses, depth, or hand annotations. Results are averaged over matched clips after applying common annotation-validity masks.

#### Metrics and coordinates.

Hands are evaluated using PA-, W-, and WA-MPJPE. Cameras use normalized absolute trajectory error (nATE) and relative rotation error (RRE); depth uses absolute relative error (AbsRel) and threshold accuracy $\delta_{1.25}$; object poses use ADD, ADD-S, and AUC-S~50~. World-space hand metrics use each pipeline’s estimated camera trajectory, whereas object pose is evaluated in camera coordinates.

#### Scale.

EgoX and the native metric baselines retain their estimated metric scale. VGGT and VGGT-$\Omega$ use one scale coefficient fitted from DA3 Nested depth per input sequence. Alignment, aggregation, validity masks, and failure handling are held fixed across methods.

## Appendix D Runtime Analysis

We measure method-level inference time for 150 frames on one NVIDIA A800 (Table [7](#A4.T7 "Table 7 ‣ Appendix D Runtime Analysis ‣ EgoXperience")). Models and reusable assets are preloaded; data loading, visualization, and disk I/O are excluded. Runtime for object-pose baselines includes DA3 Nested whenever estimated depth or intrinsics are required.

<table>
<tr>
<td colspan="3">Hand reconstruction</td>
<td colspan="3">Object 6D pose</td>
</tr>
<tr>
<td>Method</td>
<td>Time $\downarrow$</td>
<td>FPS $\uparrow$</td>
<td>Method</td>
<td>Time $\downarrow$</td>
<td>FPS $\uparrow$</td>
</tr>
<tr>
<td>HaWoR</td>
<td>25.37 s</td>
<td>5.91</td>
<td>Any6D</td>
<td>166.54 s</td>
<td>0.90</td>
</tr>
<tr>
<td>MINT</td>
<td>8.30 s</td>
<td>18.08</td>
<td>FoundationPose</td>
<td>31.72 s</td>
<td>4.73</td>
</tr>
<tr>
<td>ReViV</td>
<td>14.91 s</td>
<td>10.06</td>
<td>GigaPose + MegaPose</td>
<td>134.03 s</td>
<td>1.12</td>
</tr>
<tr>
<td>EgoX</td>
<td>14.60 s</td>
<td>10.28</td>
<td>EgoX</td>
<td>14.60 s</td>
<td>10.28</td>
</tr>
</table>

*Table 7: Inference Efficiency. Method-level runtime for 150 frames on one NVIDIA A800. Object baselines include DA3 Nested preprocessing when required.*

## Appendix E Additional Qualitative Results

Figures [8](#A5.F8 "Figure 8 ‣ E.1 Additional hand and camera comparisons ‣ Appendix E Additional Qualitative Results ‣ EgoXperience"), [9](#A5.F9 "Figure 9 ‣ E.2 Additional object-pose comparisons ‣ Appendix E Additional Qualitative Results ‣ EgoXperience"), and [10](#A5.F10 "Figure 10 ‣ E.3 Additional depth comparisons ‣ Appendix E Additional Qualitative Results ‣ EgoXperience") extend the main qualitative comparisons with additional HOI4D and H2O sequences for world-space hand and camera reconstruction, camera-frame object pose, and depth, respectively.

### E.1 Additional hand and camera comparisons

Figure [8](#A5.F8 "Figure 8 ‣ E.1 Additional hand and camera comparisons ‣ Appendix E Additional Qualitative Results ‣ EgoXperience") supplements Figure [5](#S3.F5 "Figure 5 ‣ Problem formulation. ‣ 3.3 EgoX ‣ 3 The EgoXperience Paradigm ‣ EgoXperience") with additional world-space hand and camera reconstructions.

![[EgoXperience-hand_cam_comp_b.png]]

*Figure 8: Additional World-Space Hand and Camera Reconstruction. Qualitative comparisons on HOI4D and H2O, supplementing Figure 5 .*

### E.2 Additional object-pose comparisons

Figure [9](#A5.F9 "Figure 9 ‣ E.2 Additional object-pose comparisons ‣ Appendix E Additional Qualitative Results ‣ EgoXperience") supplements Figure [6](#S3.F6 "Figure 6 ‣ Problem formulation. ‣ 3.3 EgoX ‣ 3 The EgoXperience Paradigm ‣ EgoXperience") with additional camera-frame object-pose estimates.

![[EgoXperience-6DoF_b.png]]

*Figure 9: Additional Camera-Frame Object Pose Reconstruction. Qualitative comparisons on HOI4D and H2O, supplementing Figure 6 .*

### E.3 Additional depth comparisons

Figure [10](#A5.F10 "Figure 10 ‣ E.3 Additional depth comparisons ‣ Appendix E Additional Qualitative Results ‣ EgoXperience") supplements Figure [7](#S3.F7 "Figure 7 ‣ Problem formulation. ‣ 3.3 EgoX ‣ 3 The EgoXperience Paradigm ‣ EgoXperience") with additional depth predictions.

![[EgoXperience-depth_compare_b.png]]

*Figure 10: Additional Depth Reconstruction Results. Comparisons use the same reference-depth processing and scale protocol as Figure 7 .*

## Appendix F Training and Compute

#### Training supervision.

We combine the EgoX-Data-6M training split with six independently sourced public interaction datasets: HOT3D \[[3](#bib.bib1)\], HOI4D \[[39](#bib.bib33)\], H2O \[[30](#bib.bib25)\], HO-Cap \[[58](#bib.bib49)\], H2O-3D \[[23](#bib.bib19)\], and DexYCB \[[12](#bib.bib8)\]. We reprocess them so that depth, hand geometry, and object geometry agree under consistent metric camera conventions, avoiding contradictory supervision across tasks. Additional real-world sources are Xperience-10M \[[52](#bib.bib65)\], ACE-Data-0 \[[7](#bib.bib3)\], and AgiBot World 2026 \[[1](#bib.bib66)\]; synthetic sources are Aria Synthetic Environments \[[2](#bib.bib67)\], BEHAVIOR-1K \[[34](#bib.bib68)\], SceneNet RGB-D \[[41](#bib.bib69)\], and Dynamic Replica \[[28](#bib.bib70)\]. The pool contains approximately 280 hours. Training first mixes real and synthetic sources and then continues on an equal mixture of the retained real interaction sources. We sample $T\in\{1,\ldots,24\}$ observations per input set.

#### Architecture details.

Patch features from DINOv3 ViT-L/16 feed a 24-block reconstruction Transformer with a hidden dimension of 1024. Nineteen blocks exchange all tokens across views, while the remaining five operate on compact register and entity tokens. Camera and depth heads read fused image features, whereas hand and object heads read their view-specific entity states. The model uses learned spatial and reference embeddings without temporal encoding.

#### Coordinate and scale conventions.

Training uses a common normalization factor $z_{\mathrm{gt}}$, defined as the mean Euclidean distance of valid metric depth points from the reference-camera origin after transformation into $\mathcal{W}$. Metric depth and translations are divided by $z_{\mathrm{gt}}$; rotations and intrinsics are unchanged. For wrist-centred MANO joints $\hat{J}_{\mathrm{rel},t}^{m}$ and reconstructed wrist $\hat{w}_{t}^{n}$, training-space and metric joints are

$$\hat{J}_{t}^{n}=\frac{\hat{J}_{\mathrm{rel},t}^{m}}{z_{\mathrm{gt}}}+\hat{w}_{t}^{n},\qquad\hat{J}_{t}^{m}=\hat{J}_{\mathrm{rel},t}^{m}+\hat{s}\,\hat{w}_{t}^{n}.\tag{3}$$

Object translations use the annotated object origin. Object orientation is represented relative to the reference view as $\Delta A_{t,j}^{o}=A_{t,j}^{o}(A_{r,j}^{o})^{\top}$; the corresponding camera-conditioned target is $Q_{t,j}^{o,*}=R_{t}^{*}\Delta A_{t,j}^{o,*}$.

#### Detailed objective.

The parameter term applies $\ell_{1}$ losses to normalized camera translation, standardized unit quaternions, field of view, and normalized principal point; geodesic losses to hand and object rotations; Smooth L1 losses to MANO shape, image positions, and log-depths; and class-weighted binary cross-entropy to in-frame predictions. Image-position residuals are normalized by the longer image dimension. Ground-truth cameras define the view-local targets.

The dense losses $\mathcal{L}_{D}$ and $\mathcal{L}_{P}$ follow VGGT-$\Omega$, combining confidence-weighted residuals, inverse-depth weighting, confidence regularization, and multiscale gradient penalties. Hand and object reconstruction use Smooth L1 penalties after composition through predicted cameras. Object rotation uses $d_{\mathrm{sym}}(A,B)=\min_{G\in\mathcal{S}_{r}}d(A,BG)$, where $d$ is geodesic distance and $\mathcal{S}_{r}$ is the object’s symmetry group in the reference orientation. The reference rotation is supervised toward identity without symmetry relaxation; the coupled term applies to non-reference views. All reductions use annotation-validity and in-frame masks, and object terms additionally require a bound reference mask. Missing annotations are not treated as negative labels.

#### Sampling and optimization.

The source composition and two-stage mixture are summarized above. Each per-GPU batch samples $T\in\{1,\ldots,24\}$ and uses a $T$-dependent batch size to maintain an approximately constant image budget. The image encoder is initialized from pretrained DINOv3 weights and the remaining modules randomly. All modules are optimized jointly using AdamW with linear warm-up, cosine decay, mixed precision, and module-wise gradient clipping.
