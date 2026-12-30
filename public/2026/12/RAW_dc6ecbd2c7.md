---
id: "RAW_dc6ecbd2c7"
title: "在 Google Cloud TPU 上共同设计下一代 Olmo 模型"
url: "https://cloud.google.com/blog/products/ai-machine-learning/co-designing-the-next-olmo-model-on-google-cloud-tpus/"
source: "Google Cloud Blog"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-19T08:00:00.000Z"
score: 93
read_time_min: 6
---

# 在 Google Cloud TPU 上共同设计下一代 Olmo 模型

> Google Cloud 与 Ai2 在 Cloud TPU 上共同设计并训练了一个拥有 72.6B 个参数的混合 MoE Olmo 模型，通过架构协同设计、14T 个 token 的预训练和多模态长上下文训练，在计算量减少 70% 的情况下，OlmoBaseEval 得分提高了 7.7 分。

## 核心要点

- **协同设计的混合 MoE 架构在计算量比 Olmo 3 32B 稠密基线少 70% 的情况下，取得了 69.1 分的 OlmoBaseEval 成绩。**：团队针对专家粒度、注意力头维度和混合注意力比例进行了系统性消融实验，以优化吞吐量和内存效率。主要改进包括：共 256 个路由专家（8 个激活），FFN 宽度为 3，072；KDA 与全注意力的比例为 7:1，使 KV 内存减少 34.7%；以及采用 LatentMoE，将分发开销缩小 2 倍。在 3，072 个 TPU v4 芯片上，MFU 从 10.6% 提升至 31.8%。
- **通过 Cloud Pathways，在 3，072 个 TPU v4 芯片上用 17.8 天完成了 14 万亿个 token 的预训练，训练有效率达到 96.3%。**：在 422 小时的活跃训练时间里，Cloud Pathways 保持了 96.3% 的有效训练时长；光链路性能下降时，弹性模式仍将 MFU 中位数维持在 28.6%。此次训练还包括一个使用 200B 个 token 的衰减分支；链路正常时，MFU 达到 30.7-30.8%，体现了大规模 TPU 训练集群出色的可靠性。
- **中期训练将上下文长度扩展 32x，达到 256K 个 token，并加入多模态视觉语言能力。**：长上下文中期训练在同一批 TPU v4 芯片上采用上下文并行；多模态训练则分三个阶段进行：8K 桥接、16K 文本与视觉联合训练，以及统一的 256K 上下文。这使单个模型能够同时处理图像和长文档；EMO 还可按领域（如数学、代码）路由专家，无需人工标注。
- **开源 TPU 技术栈支持透明、可审计的模型开发，满足科学研发和企业工作负载需求。**：模型权重、数据、代码和训练方案均开放共享，可为高校提供可复现的检查点，为企业智能体提供扎实的数学与推理基础，为紧凑型部署提供经过剪枝的专家池，并为主权及受监管环境提供透明的产物。采用 W8A16 和 FP8 KV 量化后，Ironwood 推理速度达到每秒 26.6K 个输出 token。

## 正文

Google Cloud and the Seattle-based Ai2 ([Allen Institute for AI](https://allenai.org/olmo)) co-designed and trained the next version of Olmo from scratch on Cloud TPUs. Starting before step zero, we ran architecture co-design, custom kernels, 14-trillion-token pretraining with Cloud Pathways, long-context and multimodal mid-training, and supervised fine-tuning (SFT) in open-source [MaxText](https://github.com/AI-Hypercomputer/maxtext), with reinforcement learning now underway across the open-source TPU stack.

This U.S.-based 72.6B-parameter (4.1B active) hybrid Mixture-of-Experts (MoE) model uses roughly 70% less pretraining compute than dense Olmo 3 32B while scoring 7.7 points higher on [OlmoBaseEval](https://github.com/allenai/olmes#olmo-3-eval-suite) before mid-training (69.1 vs. 61.4). OlmoBaseEval averages 35 tasks across math, code, STEM, non-STEM, and general language and QA, including MMLU, ARC, GSM8K, MATH, HumanEval, MBPP, HellaSwag, and SQuAD. Every Olmo release shares open weights, training data, code, and recipes, and teams can [apply now for the non-commercial research preview](https://allenai.org/OlmoResearchPreview) ahead of the early 2027 full open release.

Presented jointly at NeurIPS 2026, this work builds on our [Olmo 3 7B reproduction in MaxText](https://developers.googleblog.com/reproducing-olmo-3-7b-pre-training-in-maxtext-case-study-of-large-scale-training-on-tpus/) and our [TPU Model Design Considerations and Optimization Guide](https://developers.googleblog.com/tpu-model-design-considerations-and-optimization-guide/). Read the [Allen Institute for AI's companion post](https://allenai.org/blog/google-cloud-neurips) or explore our [interactive TPU training walkthrough](https://goo.gle/tpu-training).

![](https://storage.googleapis.com/gweb-cloudblog-publish/images/1_L19WMva.max-1300x1300.png)

Figure 1: End-to-end model lifecycle on Cloud TPUs, starting from the [TPU Model Co-Design Guide](https://ai-hypercomputer.github.io/tpu-codesign/) and architecture ablations, continuing through pretraining, mid-training, and SFT in MaxText, with RL underway on Tunix and vLLM on TPU and early serving on Ironwood.

### Co-designing the model, kernels, and stack

Ai2 led the architecture, Dolma data, training recipe, and evaluations. Google Cloud provided TPU v4 capacity and tuned JAX, MaxText, custom Pallas kernels, Cloud Pathways, and Google Kubernetes Engine.

Open models already [run well on Cloud TPUs](https://newsletter.semianalysis.com/p/tpu-strikes-the-king), and co-designing upfront unlocks extra headroom for training and serving. Starting from our open [TPU Model Co-Design Guide](https://ai-hypercomputer.github.io/tpu-codesign/) and guided by Ai2's research team, we ran systematic ablation studies across expert granularity, head dimensions, and hybrid attention ratios to improve throughput and memory efficiency further without trading off model quality. We kept the core foundation intact: LatentMoE (projecting the 1,536-wide residual stream into a 768-wide latent space for 2x smaller dispatch), Kimi Delta Attention (KDA, building on [Olmo Hybrid](https://allenai.org/blog/olmohybrid)), and emergent modularity ([EMO](https://allenai.org/blog/emo)). Guided by those ablations, we made four targeted changes:

&nbsp;

**Architecture choice**

**Baseline candidate**

**Co-designed for TPU**

**Why it helped**

Routed experts

512 total, 16 active (FFN width 1,536)

256 total, 8 active (FFN width 3,072)

2x wider experts, half the fan-out, same routed FLOPs

Shared expert

FFN width 1,536

FFN width 3,072

2x wider local FFN; +8.5 pp MFU paired with 256/8 routing

Attention heads

16Q/8KV full (dim 128); 16 KDA (128k/256v)

8Q/4KV full (dim 256); 8 KDA (256k/512v)

Aligns with Ironwood 256x256 matrix units; same full-attention KV width

Hybrid attention ratio

4:1 (KDA to full attention)

7:1 (35 KDA + 5 full attention)

34.7% less 32K KV and state memory (BF16), with no quality loss

We paired those changes with custom Pallas kernels, tuned expert and optimizer sharding, and XLA optimizations. Together, they lifted measured Model FLOPs Utilization (MFU) 3.0x, from 10.6% initially to 31.8% on 3,072 chips (Figure 2).

![](https://storage.googleapis.com/gweb-cloudblog-publish/images/2_9q3Ibim.max-1700x1700.png)

Figure 2: Measured MFU optimization ramp against the 275 BF16 TFLOP/s TPU v4 peak at 8K context, from the initial 64-chip port to the final 40-layer 7:1 configuration on 3,072 chips with Cloud Pathways.

### Pretraining at scale with Cloud Pathways

Before scaling up, we converted checkpoints and confirmed matching loss curves and evaluations between PyTorch [Olmo-core](https://allenai.org/blog/olmocore3) and JAX MaxText on the same data loader. The production run then trained on a single slice of 3,072 Cloud TPU v4 chips with Cloud Pathways (single-controller across 768 hosts), finishing 14 trillion pretraining tokens in 17.8 days (422 active hours through Nov. 18, 2026), plus a 200B-token decay branch.

Cloud Pathways kept 96.3% of active hours on productive training steps, including 7+ straight days without a restart (Figure 3). When optical interconnect links degraded during the run, resilient mode kept training running without interruption at a 28.6% median MFU, and the slice sustained 30.7% to 30.8% on healthy links.

![](https://storage.googleapis.com/gweb-cloudblog-publish/images/3_wdNiOSx.max-1300x1300.png)

Figure 3: Production goodput breakdown across 422 active hours on 3,072 Cloud TPU v4 chips (excluding a 6.1-hour planned pause) orchestrated with Cloud Pathways.

Here are the headline results from pretraining on TPU v4 and early serving on Ironwood (Cloud TPU v7x):

**Dimension**

**Result**

**Context**

Training scale

14T tokens in 17.8 days

14T pretraining trunk on 3,072 TPU v4 chips through Nov. 18, 2026 (422 active hrs + 6.1-hr pause), followed by a 200B-token decay branch

Cluster reliability

96.3% goodput

406.5 of 422 active hrs on training steps via Cloud Pathways (7.0 hrs checkpoints/evals, 8.4 hrs unplanned restarts)

Training utilization

31.8% MFU (3.0x lift)

Pre-launch tuned benchmark, up from 10.6% initial port (vs. 275 BF16 TFLOP/s peak); 14T hero run sustained 30.7% to 30.8% on healthy links and 28.6% median in resilient mode

Quality vs. compute

+7.7 pts on OlmoBaseEval

69.1 vs. 61.4 for Olmo 3 32B before mid-training (~70% less compute) across 35 tasks in 5 groups (math, code, STEM, non-STEM, and general language/QA)

Modular serving

87.5% fewer routed experts

Keeping 32 of 256 experts hosts 10.8B params and cuts BF16 weights 85% (145 to 22 GB); 97% cloze MMLU retained

Ironwood inference

26.6K output tok/s (4 chips, W8A16 + FP8 KV)

vLLM-TorchTPU (1K in / 1K out, synthetic): 26.6K output tok/s on a 4-chip deployment and 9,241 on a standalone 1-chip replica at concurrency 512; 3.8 ms median time per output token (256 tok/s) on 4 chips at concurrency 1

With [EMO](https://allenai.org/blog/emo), routed experts specialize by domain, such as math and code, without manual labeling, letting teams serve domain workloads with a small fraction of the expert pool. See [Ai2's companion post](https://allenai.org/blog/google-cloud-neurips) for how routing switched to causal expert selection six days into pretraining. Figure 4 compares pretraining compute and OlmoBaseEval scores against Olmo 3 dense baselines before mid-training.

![](https://storage.googleapis.com/gweb-cloudblog-publish/images/4_SHoyUFb.max-1700x1700.png)

Figure 4: Side-by-side comparison of pretraining compute (left, lower is better) and OlmoBaseEval 5-domain average on a 0 to 100 scale (right, higher is better) for Olmo 3 dense baselines and the next version of Olmo prior to mid-training (from our joint NeurIPS 2026 presentation).

### Beyond pretraining on the open-source TPU stack

After pretraining finished, mid-training and supervised fine-tuning ran on the same TPU v4 slice in MaxText, with post-training extending across our open-source TPU stack:

- **Long-context mid-training:** Extended context 32x, from 8K to 256K tokens, using context parallelism on the same TPU v4 slice.
- **Multimodal mid-training:** Added vision-language understanding across three stages (8K bridge, 16K joint text-and-vision, and unified 256K long context) so one model handles both images and long documents.
- **Supervised fine-tuning (SFT):** Ran full-parameter instruction fine-tuning on the same TPU v4 slice.
- **Reinforcement learning (work in progress):** Reinforcement learning is now underway across [MaxText](https://github.com/AI-Hypercomputer/maxtext) , [Tunix](https://github.com/google/tunix) , and [vLLM on TPU](https://github.com/vllm-project/tpu-inference) , alongside ongoing multimodal post-training ahead of the early 2027 full open release.

### Built for transparency and real-world workloads

Open, U.S.-developed weights, data, code, and recipes let teams audit lineage and adapt the model across four key workloads:

- **Scientific discovery and R&D:** Reproducible, auditable checkpoints for universities and labs.
- **Enterprise agents and coding:** Strong base math and reasoning paired with fast Ironwood serving.
- **Compact domain deployments:** Prune unused domain experts after training to cut memory footprint and serving cost.
- **Sovereign and regulated environments:** Transparent artifacts simplify compliance and custom tuning.

### Looking ahead to 2027

Ahead of the early 2027 full open release, both teams are focused on safety red-teaming and TPU inference optimizations, including prefix caching and session-affinity routing for long-context hybrid attention. Our partner [KRAI](http://krai.ai) has also started inference optimization and is working on an [MLPerf Endpoints](https://mlcommons.org/benchmarks/endpoints/) submission for this model.

Early preview participants are already evaluating and adapting checkpoints on Cloud TPUs, and we plan to make the model easy to deploy on Google Cloud. Longer term, we are exploring larger fully open models with the Allen Institute for AI on Cloud TPUs.

### Co-design your next open model on Cloud TPUs

This marks the start of end-to-end model co-design and training on our open-source Cloud TPU stack, anchored by MaxText and Tunix. Whether you are pretraining a foundation model from scratch, adapting open checkpoints, or tuning custom MoE and hybrid architectures, our TPU co-design team brings reusable recipes, open-source tooling, and hands-on engineering from day zero.

### Get started

- **Apply for the research preview:** Research labs, universities, national labs, enterprises, and public-sector teams evaluating open architectures, domain post-training, quantization, or agentic workloads can request no-cost, non-commercial early checkpoint access through the [Ai2 research preview form](https://allenai.org/OlmoResearchPreview) .
- **Start a TPU co-design initiative:** Leading an AI lab, university research group, national lab, or public-sector program interested in co-designing or scaling an open model on Cloud TPUs? Contact [tpu-model-co-design@google.com](mailto:maxsapo@google.com) to explore a collaboration.
- **Try the interactive walkthrough:** Step through the 3,072-chip run in our [interactive TPU training walkthrough](https://goo.gle/tpu-training) .
- **Read the companion post:** Explore the research story and modularity findings on the [Ai2 blog](https://allenai.org/blog/google-cloud-neurips) .
- **Use the open-source stack:** Browse [MaxText](https://github.com/AI-Hypercomputer/maxtext) and [Tunix](https://github.com/google/tunix) on GitHub, explore the [TPU Model Co-Design Guide](https://ai-hypercomputer.github.io/tpu-codesign/) ( [Developers Blog overview](https://developers.googleblog.com/tpu-model-design-considerations-and-optimization-guide/) and [GitHub repository](https://github.com/AI-Hypercomputer/tpu-codesign) ), or revisit our [Olmo 3 7B reproduction study](https://developers.googleblog.com/reproducing-olmo-3-7b-pre-training-in-maxtext-case-study-of-large-scale-training-on-tpus/) .

---
原文链接：https://cloud.google.com/blog/products/ai-machine-learning/co-designing-the-next-olmo-model-on-google-cloud-tpus/
