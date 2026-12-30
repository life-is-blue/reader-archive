---
id: "RAW_3b2a2d06c7"
title: "Ash 使用 8 GB Jetson 驱动真实机械臂，技能全部在模拟环境中习得"
url: "https://huggingface.co/blog/MultiverseComputingCAI/ash-on-a-real-robot-arm"
source: "Hugging Face - Blog"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-15T23:47:52.000Z"
score: 92
read_time_min: 4
---

# Ash 使用 8 GB Jetson 驱动真实机械臂，技能全部在模拟环境中习得

> Ash-Droid 是一款基于 π0.5 微调的紧凑型视觉-语言-动作模型，它成功控制真实的 SO-101 机械臂完成捡起笔、递出零食棒等复杂任务，整个过程仅使用 8 GB Jetson Orin Nano Super；模型完全通过 MuJoCo 和 NVIDIA Cosmos 模拟环境习得这些技能，没有针对具体任务进行直接遥操作或真实世界演示。

## 核心要点

- **Ash-Droid 成功通过 Jetson Orin Nano Super 控制真实的 SO-101 机械臂，完成在模拟环境中习得的任务。**：模型能够解读两台摄像头采集的视觉输入，并执行复杂的机械臂动作序列来完成特定任务，例如捡起笔并将零食棒递给用户。这证明该模型具备在边缘硬件上应用于真实机器人的可行性。
- **模型通过通用微调与针对特定任务的模拟训练相结合，习得了相关技能。**：Ash-Droid 首先通过通用数据集进行微调，以理解机械臂的几何结构；随后，它利用定制的 MuJoCo 模拟环境，针对特定任务（放置笔和递出零食棒）进行训练。模拟环境为模型提供了必要的数据，使其习得完成这些任务所需的特定动力学知识和恢复策略。
- **模拟流程采用照片级真实感重新渲染，弥合虚拟世界与物理世界之间的差距。**：为确保模型能够识别真实世界中的物体，模拟图像经过 NVIDIA Cosmos 处理。该步骤为虚拟场景添加了逼真的光照、纹理和背景噪声，使训练数据更接近机器人摄像头的实际画面。
- **Ash-Droid 的性能显著优于原始 π0.5 模型。**：与原始 π0.5 模型相比，Ash-Droid 的决策速度约快 1.7 倍（78 ms vs 131 ms），所需的 GPU 内存减少 2.3 倍（3.3 GB vs 7.6 GB）。因此，它更适合部署在资源受限的边缘设备上。

## 正文

[Back to Articles](https://huggingface.co/blog)

[Team Article](https://huggingface.co/blog)Published December 15, 2026

In our [first post](https://huggingface.co/blog/MultiverseComputingCAI/ash-a-compact-robot-model) we said Ash is built for the edge. Here it is, driving a real arm from a Jetson Orin Nano Super (8 GB), on tasks it learned in simulation.

We fine-tuned Ash-Droid for the SO-101, a low-cost open-source robot arm. It picks up a pen and puts it in a mug. It hands a snack bar to a person. **We did no teleoperation ourselves: the two tasks come from a custom MuJoCo simulation, a scripted expert and a video model, with no demonstration of either task ever recorded on the real arm.**

## Watch it

Two real runs, each controlled end to end by the model. Each clip shows the front camera on the left (a Logitech C920 webcam looking down at the desk) and the wrist camera on the right. Those two images and a text instruction are all the model gets. The model was served on board, on a Jetson Orin Nano Super next to the arm, which also handled the cameras and the motors. No cloud, no GPU server, no one steering.

**"Pick up the pen and put it in the mug."**

**"Hand the bar to the user."** The arm picks up the bar, finds an open hand, places the bar in the palm, and folds back to rest. The target is a moving human hand, so the arm has to stop, open the gripper at the right moment, and get out of the way.

## Why the Jetson matters

The original π0.5 has 3.62B parameters and does not fit in the memory of the Jetson Orin Nano Super (8 GB), with stock PyTorch or with TensorRT. Ash-Droid has 1.51B parameters, 58% fewer, and runs there.

As we reported in our first post, Ash-Droid on that board takes 230 ms per decision with TensorRT. A decision is one run of the model, which produces a short sequence of arm movements. The whole board draws about 21 W while doing it, roughly 5 joules per decision. That is a robot brain that fits in the arm's own computer, with no connection to anything else.

## How it learned the tasks

Ash-Droid learned its skills on a Franka arm. The SO-101 is a different body: small, with a gripper that has a single moving jaw. So Ash needed a new body and a new desk, and simulation supplied the task data.

[https://cdn-uploads.huggingface.co/production/uploads/68aea9113e6515ab6246bc1a/_csNR6STuTKJBgEQGMBbQ.png](https://cdn-uploads.huggingface.co/production/uploads/68aea9113e6515ab6246bc1a/_csNR6STuTKJBgEQGMBbQ.png)

- **Digital twin.** We built a custom simulation on MuJoCo, an open-source physics engine, that reproduces the arm, the mat, the objects and the front camera. We calibrated the simulated camera against real frames so the two views match.
- **Scripted expert.** In the simulator, a program that knows the exact position of every object performs each task. It also performs the messy parts: re-placing a pen after a bad grasp, retrying a missed pinch, waiting when there is nothing to do. These recovery episodes show the model what to do when things go wrong.
- **Photorealistic re-rendering.** Raw simulator images look like simulator images. We re-rendered the episodes into photorealistic video with NVIDIA Cosmos: about 60% styled to look like our actual desk, 40% randomised in lighting, textures and backgrounds.
- **Fine-tune.** We fine-tuned Ash-Droid with its usual training objective plus a penalty on jerky motion. The final checkpoint saw 160 simulated episodes per task plus 240 Cosmos-rendered ones, a few hundred in total.

The starting point: before the simulation stage, the model went through a general SO-101 fine-tune that included public community SO-100/101 datasets. That gave it the basic geometry of the arm. Everything specific to the pen and the bar came from simulation.

## Speed, in one table

A robot policy runs in a loop: picture, decision, movement, repeat. A faster model means the arm waits less and acts on a fresher picture. We compared Ash-Droid, using the exact checkpoint from both clips, with the original π0.5 fine-tuned for the SO-101 in the same way, on the same NVIDIA RTX 5080 (a consumer gaming GPU). Both ran in PyTorch bf16 through the same server code that drives the arm, with identical inputs, three alternating runs of 340 timed decisions each.

[https://cdn-uploads.huggingface.co/production/uploads/68aea9113e6515ab6246bc1a/0KWJ7Hh91Y0api-u4utwY.png](https://cdn-uploads.huggingface.co/production/uploads/68aea9113e6515ab6246bc1a/0KWJ7Hh91Y0api-u4utwY.png)

NVIDIA RTX 5080, 16 GBOriginal π0.5Ash-Droid

Time per decision, median131 ms**78 ms**1.7× faster

Time per decision, 99th percentile135 ms**80 ms**1.7× faster

GPU memory7.6 GB**3.3 GB**2.3× smaller

The gap is steady from run to run: the three medians were 77.3 to 78.0 ms for Ash-Droid and 130.8 to 131.4 ms for the original. With TensorRT, our first post measured an even larger gap on the DROID versions of the two models: 53.6 ms against 25.7 ms, 2.1× faster.

## What comes next

The costly part of robotics is data collected by hand. If a physics engine, a scripted expert and a video model can supply the training data for a new arm and a new task, and the model is small enough to live on the arm, more teams can put a capable robot policy on their own hardware.

This post shows two tasks on one arm and one desk. The Jetson latency and power figures are from the benchmark in our first post. Next we are measuring the success rate over many trials on the real arm, and working on smoother motion and more robust grasping.

## Where to find the models

Both base models are on Hugging Face: [Ash-Droid](https://huggingface.co/MultiverseComputingCAI/Ash-DROID) and [Ash-Libero](https://huggingface.co/MultiverseComputingCAI/Ash-LIBERO). The SO-101 fine-tuned checkpoints are not released yet.

Want to know more? Write to [business@multiversecomputing.com](mailto:business@multiversecomputing.com).

## References

- Physical Intelligence et al., *π0.5: a Vision-Language-Action Model with Open-World Generalization*, arXiv:2504.16054, and the [openpi repository](https://github.com/Physical-Intelligence/openpi).
- [SO-ARM100 / SO-101](https://github.com/TheRobotStudio/SO-ARM100), open-source robot arm.
- NVIDIA Cosmos-Transfer, for photorealistic re-rendering of simulated video.
- MuJoCo physics simulator.
- Our first post: [Ash: a leading Physical AI model built for the edge](https://huggingface.co/blog/MultiverseComputingCAI/ash-a-compact-robot-model).

---
原文链接：https://huggingface.co/blog/MultiverseComputingCAI/ash-on-a-real-robot-arm
