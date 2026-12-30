---
id: "RAW_74ac05b27b"
title: "OpenFrogNano-4B：采用 Loop RL 构建的小型编程智能体，性能超越其 Qwen3.5-4 基础模型"
url: "https://www.infoq.com/news/2026/12/openfrognano-4b-coding-agent/"
source: "InfoQ"
category: "Programming_Technology"
type: "ARTICLE"
published_at: "2026-12-25T05:00:00.000Z"
score: 86
read_time_min: 2
---

# OpenFrogNano-4B：采用 Loop RL 构建的小型编程智能体，性能超越其 Qwen3.5-4 基础模型

> InfoQ 报道，Tiiny 发布基于 Qwen3.5-4 的 OpenFrogNano-4B，公开训练流程、相关代码、检查点与任务数据集。

## 核心要点

- **OpenFrogNano-4B 是一款拥有 4 billion 参数、通过 Loop RL 训练的编程智能体，性能超越 Qwen3.5-4，并与 Microsoft FrogNano-4B 相当，同时完全开源。**：文章公开了训练流程、合成任务数据集和代码仓库，并报告了模型在 SWE-bench 和 YouTube 评测中的提升，表明小模型也能通过 Loop RL 获得有竞争力的编程能力。
- **该方法将任务合成、难度校准和 RL 串联起来，跨多个轮次持续迭代；不断演进的策略既是学习者，也是下一轮任务筛选的引导信号。**：这种自我改进循环让模型能够动态生成并筛选训练任务，从而提升学习效率和基准测试成绩。
- **基准测试结果表现强劲：SWE-bench Verified 上的 avg@3 为 61.33%，Pro V2 上为 51.61%，YouTube Bench Tested AI 评测中获得 23/25 分，超过 Phi-4 Mini。**：这些数据表明，OpenFrogNano-4B 的实际编程能力可与规模更大、闭源的模型相媲美，也验证了 Loop RL 方法的效果。
- **社区反馈推荐了适合不同需求的智能体框架：希望减少提示词开销，可选用 Pi 等精简框架；希望构建轻量、可定制的智能体，可选用支持 MCP 的 Mistral Vibe。**：为 4B 模型选择合适的框架，对高效运行至关重要；社区讨论也为开发者提供了实用建议。

## 正文

[OpenFrogNano-4B](https://huggingface.co/Tiiny/OpenFrogNano-4B) is an open-source, 4-billion-parameter coding agent based on Qwen3.5-4. It reproduces and extends [Microsoft's FrogNano-4B](https://github.com/microsoft/FrogNano) research by releasing the complete training pipeline, synthetic task datasets, and evaluation harness.

[Recently released by Tiiny](https://arxiv.org/pdf/2612.14924), OpenFrogNano-4B demonstrates how smaller AI models can become more capable coding agents through reinforcement learning (Loop RL). Tiiny reports a performance improvement from 40.73% for the base Qwen3.5-4 to 61.33% avg@3 on SWE-bench Verified. It also achieves 51.61% avg@3 on SWE-bench Pro V2.

This performance is comparable to Microsoft FrogNano-4B's, but Microsoft only provided model weights with FrogNano-4B's release, which makes it difficult to reproduce and extend that model. Tiiny open-sourced instead the sequential checkpoints, the 794-task dataset used for Loop RL, and the codebase (`OpenFrogNano-RL`, `TaskPilot`, and `Hermes`) under an Apache-2.0 license.

> Rather than treating synthetic data as a fixed input to training, our approach couples task synthesis, online difficulty calibration, and RL optimization across successive rounds. The central idea is to use the evolving policy both as the RL learner and as a live signal for authoring and selecting the next round’s training tasks.

[OpenFrogNano-4B was evaluated on YouTube's Bench Tested AI channel](https://www.youtube.com/watch?app=desktop&v=X2FLL-S7-v4), achieving a score of 23/25, outperforming Microsoft's Phi-4 Mini, which scored 19/25. The video uses a [Q4_K_M GGUF build provided by community contributor bartowski](https://huggingface.co/bartowski/Tiiny_OpenFrogNano-4B-GGUF) on a CPU-only cloud VM with 16 GB of RAM. Bartowski also provides several other quantizations, including bf16, Q8_0, and Q6_K. One important takeaway from the video is to disable thinking mode by setting `enable_thinking` to `false`.

The full OpenFrogNano-4B stack consists os three components: [TaskPilot](https://github.com/Tiiny-AI/OpenFrogNano-TaskPilot), used for repository-level task synthesis and calibration; an adapted MOLT-RL framework ,[OpenFrogNano-RL](https://github.com/Tiiny-AI/OpenFrogNano-RL), used for asynchronous reinforcement learning training; and an [execution runtime adapted from the Hermes Agent](https://github.com/Tiiny-AI/OpenFrogNano-Hermes) for running multi-turn episodes in containers.

Running coding tasks with a 4B model presents particular challenges, prompting discussions among practitioners on Reddit's `r/LocalLLaMA` about suitable agent harnesses.

[Comfortable_Club4358 recommends a minimal harness such as Pi](https://www.reddit.com/r/LocalLLaMA/s/TM7UCmBpw2) arguing that reducing the initial prompt overhead is particularly beneficial for smaller models with a reduced context window.

User [Lonely_Drewbear offered a different perspective](https://www.reddit.com/r/LocalLLaMA/s/nBURGBebbq) arguing that Pi "is a rough foundation meant to be customized" and recommending Mistral Vibe minimal CLI agent instead, which is a better choice "for being lightweight on context and good for small models", while also including support for MCP, skills, and more.

---
原文链接：https://www.infoq.com/news/2026/12/openfrognano-4b-coding-agent/
