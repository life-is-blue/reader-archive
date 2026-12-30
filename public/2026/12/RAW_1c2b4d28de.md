---
id: "RAW_1c2b4d28de"
title: "Cloudflare Infire：一款旨在提升 GPU 利用效率的 Rust 推理引擎"
url: "https://www.infoq.com/news/2026/12/cloudflare-infire-rust-inference/"
source: "InfoQ"
category: "Programming_Technology"
type: "ARTICLE"
published_at: "2026-12-26T18:00:00.000Z"
score: 88
read_time_min: 2
---

# Cloudflare Infire：一款旨在提升 GPU 利用效率的 Rust 推理引擎

> Cloudflare 已将 Infire 开源。这是一款基于 Rust 的 LLM 推理引擎，采用预填充与解码分离架构；Cloudflare 也分享了 GPU 优化和 AI 辅助开发权衡方面的重要工程经验。

## 核心要点

- **分离预填充和解码阶段，可以缓解 GPU 资源争用并提升吞吐量。**：Infire 将推理流程拆分为路由器、预填充服务器和解码服务器，分别部署在不同硬件上，并借助 Mooncake 的 Transfer Engine 使用 RDMA 在 GPU 显存之间直接传输 KV 缓存，避免 CPU 瓶颈。
- **AI 编程智能体加快了内核优化，但并未消除架构维护中持续存在的人力负担。**：AI 智能体负责 GPU 内核调优和模型适配流程，但工程师仍需投入大量精力审查、测试、部署和监控变更，最终促使 Cloudflare 暂停新增模型支持。
- **尽管在广泛的模型支持方面落后于社区引擎，Cloudflare 仍将 Infire 作为开源参考实现发布。**：Infire 并未试图与 vLLM 和 SGLang 等快速发展的框架直接竞争，而是为内存安全、高性能系统工程和流水线并行提供了有价值的案例。

## 正文

[Cloudflare open-sourced Infire](https://blog.cloudflare.com/open-sourcing-infire/), a Rust-based LLM inference engine built for Workers AI with the aim to improve GPU utilization, reduce inference costs, and increase throughput without compromising latency. Although Infire does not support the latest LLM architectures, Cloudflare is open-sourcing it as a reference implementation.

Cloudflare Infire debuted with support for Llama 3.1-8B, later adding support for Llama 4, Kimi K2.5, and finally Kimi K2.7 Code. Benchmarks developed internally for Cloudflare Workers AI showed that, when running Kimi K2.7 Code on machines equipped with eight NVIDIA H200 GPUs, "Infire achieved up to ~44% faster prefill and ~14% faster decode than SGLang 0.5.18" while also reducing time to first token.

While each new model architecture required significant effort to be supported, Cloudflare explains:

> The harder work was making the models fast. We guided AI agents as they tuned GPU kernels, alternating between code changes and benchmark runs. For prefill, we improved pipeline parallelism by interleaving requests so different GPU stages could work concurrently.

One of the key lessons Cloudflare engineers learned while building Infire was that running prefill and decode on the same GPU can lead to resource contention. This motivated the design decision to separate the two phases using three components: a router that receives requests and coordinates execution; a prefill server that processes prompts and generates the KV cache; and a decode server that receives the KV cache and generates output tokens.

The prefill and decode server run on dedicated machines with different hardware configurations to account for their distinct resource requirements. The KV cache is transferred directly between GPU memory using RDMA through [Mooncake’s Transfer Engine](https://github.com/kvcache-ai/Mooncake), avoiding intermediate CPU memory transfers.

As mentioned Infire currently lacks support for newer models and more advanced serving features, and Cloudflare does not intend to use it for new model deployments. Nevertheless, by releasing it as an [open-source reference implementation](https://github.com/cloudflareresearch/infire), Cloudflare hopes that it can be useful for "others interested in type-safe, memory-safe, high-performance inference".

Interestingly, using coding agents to develop Infire did not significantly change the engineering trade-offs that ultimately led Cloudflare to the decision of not supporting the project anymore:

> Supporting Kimi K3.1 Pro in Infire may be routine for our AI agents, but we as humans still need to prompt, review, test, deploy, or monitor these changes. That human work adds up, leaving less time for thinking about bigger questions.

Commenting on the release, LinkedIn user [Laxmi Yadav observed that](https://www.linkedin.com/posts/laxmi-yadav-01031868_cloudflares-engineering-team-has-open-sourced-activity-7539512417626632192-u5qg)

> There is a useful lesson here for teams deploying LLMs. Model selection is only one part of inference performance. Batching, KV-cache management, memory bandwidth, scheduling and the serving architecture can materially change latency and throughput.

Finally, LinkedIn user [Ebunoluwa Olowo highlighted Cloudflare's "honesty"](https://www.linkedin.com/posts/ebunoluwa-olowo_softwareengineering-ai-rust-activity-7538753497425522688-lIcc) in acknowledging that its own inference engine had fallen behind more widely used engines, including [SGLang](https://www.sglang.io/) and [vLLM](https://vllm.ai/). However, he appreciated Cloudflare's decision to open-source Infire as a reference implementation, preserving the engineering lessons learned around batching, memory management, and CUDA kernel optimization.

---
原文链接：https://www.infoq.com/news/2026/12/cloudflare-infire-rust-inference/
