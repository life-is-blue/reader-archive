---
id: "RAW_2e460cc5dc"
title: "在 GKE 上扩展 Agent Substrate：28 秒内启动 100 万个 RL 沙箱"
url: "https://cloud.google.com/blog/topics/ai-infrastructure/scaling-agent-substrate-on-gke-1m-rl-sandboxes-in-28s/"
source: "Google Cloud Blog"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-18T08:00:00.000Z"
score: 92
read_time_min: 6
---

# 在 GKE 上扩展 Agent Substrate：28 秒内启动 100 万个 RL 沙箱

> Google Cloud 展示了如何在 GKE 上扩展 Agent Substrate，在不到 28 秒内启动 100 万个 RL 沙箱，同时保持亚秒级尾延迟、高计算密度和持久隔离，以支持生产级智能体强化学习工作负载。

## 核心要点

- **Agent Substrate 在 GKE 上实现了不到 28 秒启动 100 万个并发沙箱且零故障，展现了面向智能体 RL 工作负载的前沿规模编排能力。**：这项性能基准测试为沙箱编排速度树立了新的上限，能够让 GPU 和 TPU 加速器在 RL 训练周期中持续保持高利用率。
- **镜像流式传输插件支持按需流式传输数 TB 级容器镜像，无需预先加载，可支持 PB 级 RL 任务目录。**：系统只会流式传输任务实际读取的数据块，避免了预先拉取数 TB 镜像所带来的存储开销，因此可以在单个集群中维护 36，840 个以上不同的 SWE-RL 镜像（55 TB）。
- **有状态智能体执行体可在每个主机节点上复用数十个采用内核隔离的沙箱，将临时沙箱的生命周期与 Kubernetes Pod 开销解耦。**：借助这一抽象层，由 628 台 VM 组成的单个 GKE 集群可以支持 100 多万个活跃沙箱，同时通过 gVisor 或 microVM 实现强隔离，并为闲置会话创建快照，辅以轻量级出站流量控制。
- **通过快速恢复同节点上的沙箱并按需流式传输镜像，系统可保持亚秒级尾延迟，使冷启动 P95 和恢复 P99 均低于 1 秒。**：严格控制尾延迟对同步 RL 至关重要，可避免 rollout 停滞；对异步流水线也同样重要，可防止策略过时以及超时导致的计算资源浪费。
- **通过强内核隔离和轻量级出站流量控制，而无需采用开销较大的网络策略，系统在 657 万个任务中实现了零故障和持久可靠性。**：生产环境中的 RL 无法承受沙箱故障或安全漏洞，因此系统在确保状态持久提交的同时，还会阻止智能体通过访问互联网或相邻文件系统来操纵奖励信号。

## 正文

In agentic reinforcement learning (RL), a model doesn’t just predict the next token, it learns by doing. At every training step, the model runs thousands of parallel trial-and-error attempts (rollouts), and each rollout needs its own isolated sandbox to write code, call tools, and run unit tests that produce the pass/fail reward signal. In synchronous RL post-training, the trainer waits on those rollouts before updating weights; in asynchronous pipelines, slow sandboxes leave rollouts stale or force them to be dropped. Either way, launching sandboxes fast and minimizing tail overhead is essential to keeping expensive fleets of GPU and TPU accelerators busy.

![](https://storage.googleapis.com/gweb-cloudblog-publish/images/1_KbXqNI4.max-1100x1100.jpg)

To help, today we are expanding **Agent Substrate on Google Kubernetes Engine (GKE)** for large-scale **agentic RL and evaluations.** Built on the isolated, open-source Cloud Native Computing Foundation (CNCF) [Sandbox agent runtime](https://www.cncf.io/projects/agent-substrate/), we are introducing [env-rl](https://github.com/gke-labs/env-rl), an RL rollout stack built on Substrate. Together, they bring million-sandbox scale, multi-terabyte image streaming, and durable isolation to a single standard GKE cluster so teams can keep accelerators busy.

### Frontier performance: 1 million sandboxes in under 28 seconds

In our latest burst benchmark, Agent Substrate on a single GKE cluster launched 1M concurrent sandboxes in under 28 seconds with zero failures — 1.9x faster than the nearest public benchmark.

![](https://storage.googleapis.com/gweb-cloudblog-publish/images/2_WQXTzwA.max-1500x1500.png)

Figure 1. Burst benchmark comparing time to launch 1 million concurrent sandboxes on a single GKE cluster (under 28 seconds, 0 failures) against the nearest published baseline, which stands at 54 seconds.

Reaching 1 million concurrent sandboxes in under 28 seconds on a single GKE cluster shows that Agent Substrate delivers frontier scale out of the box. However, as teams move into more complex production RL scenarios, rapid scale-out is only one part of the equation. Real workloads need to balance several competing demands: streaming tens of thousands of unique multi-gigabyte images, sustaining continuous multi-hour churn, packing tightly onto CPUs, and preserving durable state and strong isolation.

### The best of both worlds: new agent abstractions on Kubernetes

Standard Kubernetes Pods were designed for long-lived services and batch containers, not a million ephemeral, stateful agent sandboxes that churn every few seconds. Mapping one sandbox to one Pod routes every create, pause, and teardown through the Kubernetes control plane, introducing per-Pod scheduling and state-management overhead that slows down high-churn RL rollouts.

Agent Substrate pairs standard Kubernetes with a new abstraction above the Pod layer: stateful agent actors. Kubernetes and GKE manage the underlying fleet of standard VMs, networking, IAM, and security posture, while Agent Substrate multiplexes dozens of kernel-isolated gVisor or microVM sandboxes onto each host node, snapshots idle sessions out of memory, and streams images on demand. With its own dedicated, high-throughput control plane that’s purpose-built for ephemeral actor lifecycles, a single standard GKE cluster of 628 VMs sustained over 1 million active sandboxes across 55 TB of unique images, with durable state commits and zero failures.

### Balancing frontier performance with production tradeoffs

Beyond the need for rapid scale-out, five characteristics of RL and Eval runs determine whether a run succeeds:

#### 1. Every task brings its own gigabyte image

In our benchmark, we curated software-engineering RL tasks including SWE-bench and R2E-Gym into a 36,000+ task catalog with each task needing its own multi-hundred-megabyte to multi-gigabyte container image pinned to an exact commit and test harness (frontier RL runs often scale much further). Because traditional warm pools cannot pre-pull terabytes onto every node, our Image Streaming plugin, which supports both GKE Image Streaming and Nydus, streams only the blocks a task actually reads rather than pulling full tarballs. This allows environments to start without waiting on multi-gigabyte pulls and provides a path from tens of terabytes toward petabyte-scale catalogs. This plugin is currently used in preview builds and is actively being upstreamed.

#### 2. Scale and sustained churn

RL fleets continuously create, reset, and tear down thousands of sandboxes per second across multi-hour runs. Agent Substrate provides a dedicated, high-throughput actor control plane above Kubernetes, so a single standard GKE cluster can sustain million-sandbox scale and churn.

#### 3. Sub-second tail latency

Slow-to-start sandboxes hurt efficiency for both synchronous and asynchronous training setups: they stall rollouts in synchronous runs, and in asynchronous pipelines they delay per-prompt groups (like GRPO), increase policy staleness, or waste compute on timed-out rollouts. Pairing on-demand image streaming with fast same-node resumes keeps startup tails tight, holding P95 cold starts and P99 resumes to under a second even across tens of thousands of distinct images.

#### 4. Compute density and fast branching

Since RL sandboxes spend most of their lifetime idle, waiting on model inference, teams need to be able to control CPU and memory oversubscription in a way that packs more sandboxes per core without letting one runaway build trigger a node-wide OOM crash. For multi-turn exploration, sub-second checkpoint, restore, and clone primitives let agents branch parallel trajectories without losing hours of state.

#### 5. Durable reliability and isolation

Achieving peak launch throughput is much easier if you turn off state durability or weaken isolation, but production RL cannot afford either, especially when agents actively probe their environment and try to cheat reward scores via the public internet or neighboring filesystems. Agent Substrate commits sandbox state durably while maintaining strong kernel isolation (via gVisor or microVMs) and lightweight egress controls without flooding the cluster with heavy network policies.

### Proving frontier performance and production reliability together

We validated readiness across all five of the above dimensions with executable pass/fail gates grounded in production RL, covering multi-terabyte image streaming, million-sandbox scale and churn, tail latency, compute density and trajectory branching, and durable isolation with full step replayability.

To test that bar under realistic load, we paired our ephemeral burst run with a durable, multi-image simulated multi-turn RL benchmark across 36,840 distinct open-source SWE-RL images (55 TB streamed on demand, not pre-loaded) on a single standard GKE cluster of 628 VMs (11,800 vCPUs) with durable state commits, achieving sub-second P95 cold starts and P99 resumes at million-sandbox scale:

![](https://storage.googleapis.com/gweb-cloudblog-publish/images/3_OuWTVPs.max-1800x1800.png)

Figure 2. Illustrative comparison of Agent Substrate on a single standard GKE cluster balancing five production RL dimensions versus single-axis burst tuning.

With that test setup, we achieved the following results:

- **Image diversity:** 36,840 distinct open-source SWE-RL images (55 TB) streamed on demand, with no pre-loading required
- **Scale and sustained churn:** Over 1 million concurrent active sandboxes (1.01M active, 2.19M resident) and over 5,000 starts and resumes per second sustained over 5 minutes (5,271/s sustained) on a single standard GKE cluster
- **Sub-second tail latency:** Sub-second P95 cold starts and P99 resumes, 0.37s P50 and 0.68s P95 cold Time-To-First-Instruction (1.47s P99), and 0.59s P99 same-node resume
- **Compute density: ** Over 85 active sandboxes per vCPU (185.5 resident per vCPU) on simulated multi-turn RL think-time workloads
- **Durable reliability: ** Zero failures across 6.57 million tasks with durable state commits enabled

We publish both runs together, deliberately including the database tradeoffs between them. The under-28-second burst used ephemeral database settings to show the upper bound of the orchestration path; the 55 TB multi-image run enabled durable state commits to prove the same architecture holds sub-second P95 cold starts, high density, and zero failures under realistic load.

### Built on a proven open foundation

Agent Substrate is built on Kubernetes and hosted in the CNCF, with more than 100 contributors across nearly 20 organizations, and early adopters like [Nous Research](https://cloud.google.com/blog/products/containers-kubernetes/agent-substrate-available-on-gke) and [SPIRITT](https://cloud.google.com/blog/products/containers-kubernetes/open-infrastructure-for-autonomous-agents-comes-to-cncf) already putting it to work in production. Designed to preserve customer choice by composing cleanly with the broader ecosystem, it pairs naturally, whether you self-host inference with sister CNCF project [llm-d](https://cloud.google.com/blog/topics/ai-infrastructure/llm-d-1-0-an-open-source-stack-for-distributed-inference) on TPUs and GPUs or call a managed inference endpoint. It runs on GKE today, and we plan to support Agent Compute Engine as an additional runtime behind the same Substrate workflow.

### Get started

- Check out our live blueprint [Harbor Terminal-Bench 2.0 example](https://github.com/gke-labs/env-rl/tree/main/examples/harbor) ,&nbsp; [Qwen3.5-397B-A17B-GRPO-verl example](https://github.com/gke-labs/env-rl/tree/main/examples/Qwen3.5-397B-A17B-verl) to run your first agentic RL or Evaluation on the [env-rl GitHub repository](https://github.com/gke-labs/env-rl) .
- Explore the open-source [Agent Substrate](http://ate.dev) project on CNCF/GitHub.
- Read our [llm-d 1.0 announcement](https://cloud.google.com/blog/topics/ai-infrastructure/llm-d-1-0-an-open-source-stack-for-distributed-inference) to see how open distributed inference can be optimized on Google Cloud TPUs and GPUs to serve high-density agent sandboxes.

---
原文链接：https://cloud.google.com/blog/topics/ai-infrastructure/scaling-agent-substrate-on-gke-1m-rl-sandboxes-in-28s/
