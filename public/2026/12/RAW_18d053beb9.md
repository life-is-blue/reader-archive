---
id: "RAW_18d053beb9"
title: "相同 GPU，速度提升 2.7 倍：Snap 如何借助 GKE 加速推荐系统强化学习"
url: "https://cloud.google.com/blog/products/media-entertainment/same-gpus-27x-faster-how-snap-accelerated-recommendation-rl-with-gke/"
source: "Google Cloud Blog"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-16T08:00:00.000Z"
score: 92
read_time_min: 5
---

# 相同 GPU，速度提升 2.7 倍：Snap 如何借助 GKE 加速推荐系统强化学习

> Snap 与 Google Cloud 在相同的 8-GPU H100 GKE 节点上，通过复用共享输入计算并解决 Ray CPU 瓶颈，使视频推荐强化学习训练提速 2.68 倍，将 500 步训练时间从 7.4 小时缩短至 2.8 小时，GPU 小时数减少 63%。

## 核心要点

- **复用共享输入计算，训练速度最高提升 5.1 倍。**：每个约 800-token 的输入都会与 32 个 3-token 候选项配对，因此超过 99% 的序列内容完全相同。将 veRL 的 PrefixGrouper 与扩大 8 倍的 micro-batch（从 32 增至 256）结合后，系统只需对共享输入编码一次，并仅针对 3-token 的结尾分支计算，使训练阶段耗时从 29.5s 降至 5.8s。
- **消除 Ray 头节点的 CPU 瓶颈，使生成时间减少近一半。**：三轮 beam search 会为每位用户生成 65 个小请求（128 位用户每步共 8，320 个请求），而 Ray 将工作节点和负载均衡器部署在一个受到限制的 8-CPU 头节点 Pod 上。在头节点设置 num-cpus: 0 后，工作被转移到 GPU 工作节点，生成时间从 20.4s 降至 11.1s。
- **综合优化在相同硬件上使端到端单步速度提升 2.68 倍。**：在单个 8-GPU H100 节点上进行的同日配对 A/B 测试显示，整体单步耗时从 53.4s 降至 19.9s。预计 500 步训练时间将从 7.4 小时（59.3 GPU-hours）缩短至 2.8 小时（22.1 GPU-hours），GPU 小时数减少约 63%。
- **RL 团队应根据 token 结构进行调优，并在增加 GPU 前评估 CPU 编排。**：当提示词很长而输出很短时，通过共享前缀训练可减少重复计算；在考虑引擎原生 beam search 或拆分 rollout 与训练资源池之前，应先释放协调器 Pod 的资源。

## 正文

Snap aims to help people discover relevant content and connect with friends on Snapchat. This case study focuses on improving the computational efficiency of a video recommendation model used in the recommendation workflow.

Generative retrieval is one component of the video recommendation workflow, generating candidates for downstream recommendation processes.

To begin with, Snap employs a compact model (Qwen3-0.6B) that uses viewing-history signals to generate Semantic IDs representing potentially relevant video candidates. These are then mapped back to individual videos, and because it’s crucial that those candidates are as relevant as possible, Snap trains and evaluates the model with reinforcement learning (RL) on top of earlier fine-tuning stages.

These days, most open-source RL tools are built for chatbots and reasoning models, meaning users submit a short prompt and get a long answer in response. But Snap is turning that dynamic inside-out. With its system, a long sequence is submitted that generates a tiny 3-token code.&nbsp;

In baseline configurations, GPU utilization and extended training time were limited by redundant computation and CPU scheduling bottlenecks. But with two targeted fixes on the exact same 8-GPU H100 node on [Google Kubernetes Engine](https://cloud.google.com/kubernetes-engine) (GKE), Snap and Google Cloud achieved a 2.68x speedup in RL training step execution (53.4s to 19.9s). That’s equivalent to reducing 500 steps from 7.4 hours to 2.8 hours with 63% fewer GPU-hours under the benchmarked configuration.&nbsp;

This is how they achieved that improvement — and you can see similar results following this approach.

Rather than scoring millions of videos individually, Snap assigns each video in the recommendation workflow a compact three-token code — the semantic ID — that represents what it’s about. Given a user's recent watch history, the model predicts these codes representing potential video recommendations.

To train the recommendation model, Snap runs GRPO (group relative policy optimization) on open-source veRL RL framework. Every step in this process performs a simple two-part loop on the same GPUs, and step speed directly affects the computational efficiency of the training pipeline:

- **Generate (rollout):** Using a custom vLLM beam search, the model proposes 32 candidate recommendations for each input sequence.
- **Score and learn (training):** The system compares those 32 candidates against each other, updates the model to favor candidates that score higher against the defined training objective , and uses the updated model for the next training step, rather than directly serving these candidates to users.

![](https://storage.googleapis.com/gweb-cloudblog-publish/images/chart-1-token-geometry.max-1600x1600.png)

Figure 1: Comparison of input and output sequence lengths across different RL workloads.

## Two bottlenecks, two fixes

Profiling the baseline pipeline on GKE H100 nodes (a3-megagpu-8g and a3-high) revealed a surprise: the GPUs were not bottlenecked by compute. Instead, they were repeating identical work in training and waiting on throttled CPUs during generation.

![](https://storage.googleapis.com/gweb-cloudblog-publish/images/chart-2-two-fixes.max-2000x2000.png)

Figure 2: Reusing shared input computation in training and clearing the Ray head pod unblocked both halves of the step.

- **Training — reuse shared input computation (up to 5.1x faster):** Because each ~800-token input sequence is paired with 32 three-token candidates, more than 99% of every sequence is identical. By default, the trainer repeated the identical input computation 32 times per user — by, for example, making 32 readers re-read the same chapter just to write a three-word ending. Pairing veRL's PrefixGrouper (which lets all 32 candidates share one computed copy of the input) with an 8x larger micro-batch (32 to 256, measured together) encoded the shared input once and branched only for the three-token endings.
- **Generation — clear the Ray head CPU bottleneck (~2x faster):** Three-round beam search predicts each three-token code one token at a time, which fans every user into 65 small requests (1, then 32, then 32), or 8,320 per step across 128 users in this benchmark configuration. Ray placed about six of 16 workers plus the load balancer on the throttled eight -CPU head pod, which left GPUs waiting. Setting num-cpus: 0 (telling Ray to schedule no work on that pod) on the head pod moved them to GPU worker nodes and cut rollout time roughly in half.

## Same-day paired results

Because shared-cluster load and data distributions shift from day to day, Snap ran each optimization side-by-side against an identical baseline control on single eight-GPU H100 nodes (~800-token prompts, matched batches) to isolate latency gains accurately. Both arms showed comparable training reward behavior across the evaluated runs. This benchmark does not establish equivalence in recommendation quality, safety outcomes or production performance.

Tested in isolation, the training-phase fix sped up scoring and model updates by 3.4x, while the Ray scheduling fix cut generation time roughly in half. Combined, they reduced the training phase by 5.1x (29.5s to 5.8s) and generation by nearly half (20.4s to 11.1s). Because generation still accounts for over half of every step, overall end-to-end step time improved 2.68x (53.4s to 19.9s).

![](https://storage.googleapis.com/gweb-cloudblog-publish/images/chart-3-ab-results.max-2000x2000.png)

Figure 3: Same-day paired A/B latency on 1× 8-H100 nodes (Window A in Pair 1; Window B in Pairs 2–3).

The paired eight-GPU benchmark demonstrates the benefit of addressing these bottlenecks without adding GPUs.

At 19.9 seconds per step, 500 steps are projected to decrease from 7.4 hours (59.3 GPU-hours) to 2.8 hours (22.1 GPU-hours), approximately 63% fewer GPU-hours under the benchmarked configuration. The separate historical 16-GPU reference used a different payload and was not a controlled comparison.

![](https://storage.googleapis.com/gweb-cloudblog-publish/images/chart-4-pipeline-impact.max-1800x1800.png)

Figure 4: Estimated 500-step runtime and GPU-hour usage across the evaluated configurations. The 16-GPU reference is a separate historical run, not a controlled comparison.

## Four takeaways for RL teams

- **Tune for your token shape:** Don't apply chatbot recipes blindly to recommendation or classification workloads. When long prompts meet tiny outputs, shared-prefix training can reduce redundant computation and potentially even lead to greater efficiency gains as input sequences grow longer.
- **Evaluate CPU orchestration before scaling GPU resources:** Even after both fixes, generation still takes a considerable amount of time (56% of step time in this use case) due to thousands of small beam requests. Freeing coordinator pods is step one; engine-native beam search is next.
- **Check parity before swapping inference engines:** Switching generation backends can introduce small numerical differences between the token probabilities produced by the inference engine and those expected by the trainer—causing an on-policy RL loop to train on slightly off-policy data and risk training instability.
- **Treat upgrades and disaggregation as trade-offs:** Newer veRL releases (0.9.x) require auditing custom patches, data-transfer paths, and CUDA/networking compatibility. Likewise, separate rollout and training pools (disaggregated RL) can cut wall-clock step time with slight weight staleness, though early tests on this single-node workload showed lower per-GPU efficiency—suggesting that its suitability may depend on scale and hardware requirements.

## What comes next

Even at 19.9 seconds per step, Snap and GKE team have been continuing to push latency lower across two active tracks:

- **Snap is evaluating TensorRT-LLM native beam search:** Early synthetic, rollout-only tests indicate potential latency improvements from collapsing dozens of beam requests per prompt into one engine-native call. Further evaluation would require trainer integration, weight synchronization and parity checks.
- **Evaluating framework and infrastructure improvements:** Snap and GKE team continue to evaluate framework upgrades, infrastructure compatibility and opportunities to improve efficiency across additional RL workloads.

## Getting started

Ready to run reinforcement learning on GKE? Get started with our [Fine-tune and scale reinforcement learning with verl on GKE](https://docs.cloud.google.com/ai-hypercomputer/docs/tutorials/gpu/scaling-rl-verl-gke) tutorial, or contact your Google Cloud account team for an RL workload optimization review.

Thank you to Dolev Ish Am and Kellen Swain for their contributions to this blog post.

---
原文链接：https://cloud.google.com/blog/products/media-entertainment/same-gpus-27x-faster-how-snap-accelerated-recommendation-rl-with-gke/
