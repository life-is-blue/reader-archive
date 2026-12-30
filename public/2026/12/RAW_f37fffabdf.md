---
id: "RAW_f37fffabdf"
title: "LLM 显存、KV 缓存与 Roofline 计算器 | Educatum"
url: "https://www.educatum.com/tools/llm-vram-calculator/"
source: "Hacker News - Newest: \"LLM\""
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-13T02:31:59.000Z"
score: 82
read_time_min: 10
---

# LLM 显存、KV 缓存与 Roofline 计算器 | Educatum

> Educatum 的交互式 LLM 显存、KV 缓存与 Roofline 计算器，为 37 款旗舰模型提供基于第一性原理的内存与吞吐量估算，覆盖 MHA、GQA、MLA 和滑动窗口注意力，并提供针对不同硬件的兼容性矩阵和混合精度训练预测。

## 核心要点

- **交互式计算器覆盖 37 款旗舰模型，规格经 Hugging Face config.json 验证。**：该工具包含 Llama-3.1/3.3/4、DeepSeek-V3/R1、Qwen2.5/3、Gemma-3、Mistral、Phi-4、Mixtral 等模型的预设，提供准确的参数量、注意力架构（GQA、MLA、滑动窗口）以及考虑量化因素的权重大小。
- **基于第一性原理的公式，可计算 MHA、GQA、MLA 和滑动窗口注意力的 KV 缓存大小。**：页面推导了 KV 缓存计算公式：GQA 通过 n_q/n_kv 实现缩减（例如 Llama-3.1 70B 可缩减 8×）；MLA 将缓存压缩为每层 576 个标量（比 128 头 MHA 小 56.9×）；Gemma-3 则采用 5:1 的滑动窗口分组。
- **解码 Roofline 分析结合算术强度与内存带宽，预测 token 吞吐量。**：Roofline 公式 AI_decode = (2·P_active·B) / (P_active·b_w + KV_tok·S·B) 会将实际 FLOPs/Byte 与 GPU 拐点（峰值 FLOPs / HBM 带宽）进行比较，从而判断不同批次大小下，稠密模型和 MoE 模型的解码是受内存带宽还是计算能力限制。
- **混合精度训练内存估算覆盖 Full FT、LoRA 和 QLoRA，并细分优化器状态。**：Full FT 所需内存 ≈ P_total × (2 BF16 + 2 Grad + 4+8 FP32 AdamW) + 激活值；LoRA/QLoRA 通过冻结基础权重，将优化器部分的内存开销缩小约 100×，从而支持在消费级 GPU 上进行微调。
- **针对具体硬件提供兼容性矩阵，并支持分享配置链接。**：预先计算的指南展示了不同量化设置下哪些模型能在 12 种 GPU 目标上运行；用户还可通过实时滑块调整上下文长度、批次大小、张量并行和 KV 缓存精度（FP16/FP8），并导出 PNG/Markdown 文档。

## 正文

[Home](https://www.educatum.com/)[Tools](https://www.educatum.com/tools/)LLM VRAM & Roofline CalculatorInteractive Engineering Tool37 Flagship Presets + Live HF Import · GGUF / FP8 / Apple Silicon · MHA / GQA / MLA · Updated Dec 6, 2026

Estimate GPU weight memory in binary GiB, KV-cache footprint across MHA, GQA, DeepSeek MLA, and Gemma-3 sliding windows, GGUF local Mac/RTX fits, training optimizer states, and decode throughput—or import a public Hugging Face `config.json`.

## 1. Model & Workload

GQA · 70.6B Dense

Model Preset (37 Verified Models)80 layers · GQA (64Q / 8KV = 8× KV savings)

Or Import Any Public Hugging Face Model (`config.json`)

Execution Mode

Weight Precision (Datacenter & GGUF)KV:

Context Length (Seq Len)8,192 tok

Concurrent Batch Size8 reqs

## 2. Target GPU / Unified Silicon

159.2 GiB Usable · 5.90 TB/s eff.

Hardware Architecture

GPU Count (Tensor Parallel)

FITS IN VRAM (+3.3 GiB headroom)

155.9 / 159.2 GiB usable (98%)

Switch KV-Cache to FP8 to save 10.0 GiB VRAM.

Total VRAM

155.9 GiB

Weights 131.5 GiB (FP16)

KV-Cache

20.0 GiB

8.0× vs MHA

Decode / User

~25.0 tok/s

VRAM BW Bound

Cluster Output

~200 tok/s

AI 8.0 FLOP/B

### VRAM Allocation vs. Hardware Capacity

Binary GiB (1 GiB = 2³⁰ B) · Usable VRAM excludes ECC/OS & per-GPU CUDA/ROCm runtime buffers

Dashed line = Usable VRAM

 Used: 155.9 GiB · Usable: 159.2 GiB (98%)   159.2 GiB UsableWeights: 131.5 GiBKV-Cache: 20.0 GiBAct + Runtime: 4.4 GiBwww.educatum.com/tools/llm-vram-calculator/

### Decode Arithmetic Intensity Roofline

AI 8.0 vs Ridge 235 FLOPs/B

1416642561024     Eff. Ridge: 235 FLOPs/B · 1079 eff. TFLOPS    Memory-Bandwidth Bound (8.0 FLOP/B)  Arithmetic Intensity (FLOPs / Byte, log scale) www.educatum.com/tools/llm-vram-calculator/

         Canonical URL stays clean; click **Copy Shareable Link** to share your exact slider config.

**Llama-3.1 70B Instruct** · KV_tok = 2 × 80L × 8 KV heads × 128d × 2B = 320.0 KiB/tok (8.0× vs MHA)

Decode Step Read: 131.5 GiB active weights + 20.00 GiB KV → AI = 8.00 FLOPs/Byte (Memory-Bandwidth Bound; BW in decimal GB/s)

## Model-Specific VRAM Guides & Specialty Calculators

Pre-computed RTX 4090, Apple M4 Max / M3 Ultra, and H100 hardware compatibility matrices for 37 flagship models.

[Can My GPU Run It? (12 GPUs) →](https://www.educatum.com/tools/can-i-run/)[Decode Roofline Calculator →](https://www.educatum.com/tools/llm-decode-roofline-calculator/)[LoRA & QLoRA VRAM Calculator →](https://www.educatum.com/tools/lora-qlora-vram-calculator/)

[GQA · 70.6B Q4 ~40 GiB Llama-3.1 70B VRAM & GPU Guide Dense architecture](https://www.educatum.com/tools/llm-vram-calculator/llama-3-1-70b/)[MLA · 671B Q4 ~381 GiB DeepSeek-V3 / R1 VRAM & GPU Guide 37B active MoE](https://www.educatum.com/tools/llm-vram-calculator/deepseek-v3-r1/)[GQA · 235B Q4 ~134 GiB Qwen3-235B MoE VRAM & GPU Guide 22B active MoE](https://www.educatum.com/tools/llm-vram-calculator/qwen3-235b-a22b/)[GQA · 109B Q4 ~62 GiB Llama-4 Scout VRAM & GPU Guide 17B active MoE](https://www.educatum.com/tools/llm-vram-calculator/llama-4-scout/)[GQA · 400B Q4 ~227 GiB Llama-4 Maverick VRAM & GPU Guide 17B active MoE](https://www.educatum.com/tools/llm-vram-calculator/llama-4-maverick/)[GQA · 32.8B Q4 ~19 GiB Qwen3-32B VRAM & GPU Guide Dense architecture](https://www.educatum.com/tools/llm-vram-calculator/qwen3-32b/)[GQA · 30.5B Q4 ~17 GiB Qwen3-30B-A3B VRAM & GPU Guide 3.3B active MoE](https://www.educatum.com/tools/llm-vram-calculator/qwen3-30b-a3b/)[GQA · 27.4B Q4 ~16 GiB Gemma-3 27B VRAM & GPU Guide Dense architecture](https://www.educatum.com/tools/llm-vram-calculator/gemma-3-27b/)[GQA · 32.8B Q4 ~19 GiB R1-Distill-32B VRAM & GPU Guide Dense architecture](https://www.educatum.com/tools/llm-vram-calculator/deepseek-r1-distill-qwen-32b/)[GQA · 24B Q4 ~14 GiB Mistral-Small 24B VRAM & GPU Guide Dense architecture](https://www.educatum.com/tools/llm-vram-calculator/mistral-small-3-24b/)[GQA · 12.2B Q4 ~7 GiB Gemma-3 12B VRAM & GPU Guide Dense architecture](https://www.educatum.com/tools/llm-vram-calculator/gemma-3-12b/)[GQA · 8.03B Q4 ~5 GiB Llama-3.1 8B VRAM & GPU Guide Dense architecture](https://www.educatum.com/tools/llm-vram-calculator/llama-3-1-8b/)[GQA · 8.2B Q4 ~5 GiB Qwen3-8B VRAM & GPU Guide Dense architecture](https://www.educatum.com/tools/llm-vram-calculator/qwen3-8b/)[GQA · 405.9B Q4 ~231 GiB Llama-3.1 405B VRAM & GPU Guide Dense architecture](https://www.educatum.com/tools/llm-vram-calculator/llama-3-1-405b/)[GQA · 70.6B Q4 ~40 GiB Llama-3.3 70B VRAM & GPU Guide Dense architecture](https://www.educatum.com/tools/llm-vram-calculator/llama-3-3-70b/)[GQA · 70.6B Q4 ~40 GiB R1-Distill 70B VRAM & GPU Guide Dense architecture](https://www.educatum.com/tools/llm-vram-calculator/deepseek-r1-distill-llama-70b/)[GQA · 14.8B Q4 ~8 GiB R1-Distill 14B VRAM & GPU Guide Dense architecture](https://www.educatum.com/tools/llm-vram-calculator/deepseek-r1-distill-qwen-14b/)[GQA · 8.03B Q4 ~5 GiB R1-Distill 8B VRAM & GPU Guide Dense architecture](https://www.educatum.com/tools/llm-vram-calculator/deepseek-r1-distill-llama-8b/)[GQA · 14.8B Q4 ~8 GiB Qwen3 14B VRAM & GPU Guide Dense architecture](https://www.educatum.com/tools/llm-vram-calculator/qwen3-14b/)[GQA · 4B Q4 ~2 GiB Qwen3 4B VRAM & GPU Guide Dense architecture](https://www.educatum.com/tools/llm-vram-calculator/qwen3-4b/)[GQA · 72.7B Q4 ~41 GiB Qwen2.5 72B VRAM & GPU Guide Dense architecture](https://www.educatum.com/tools/llm-vram-calculator/qwen2-5-72b/)[GQA · 32.8B Q4 ~19 GiB Qwen2.5-Coder 32B VRAM & GPU Guide Dense architecture](https://www.educatum.com/tools/llm-vram-calculator/qwen2-5-coder-32b/)[GQA · 14.8B Q4 ~8 GiB Qwen2.5 14B VRAM & GPU Guide Dense architecture](https://www.educatum.com/tools/llm-vram-calculator/qwen2-5-14b/)[GQA · 7.6B Q4 ~4 GiB Qwen2.5 7B VRAM & GPU Guide Dense architecture](https://www.educatum.com/tools/llm-vram-calculator/qwen2-5-7b/)[GQA · 14.7B Q4 ~8 GiB Phi-4 14B VRAM & GPU Guide Dense architecture](https://www.educatum.com/tools/llm-vram-calculator/phi-4-14b/)[GQA · 123B Q4 ~70 GiB Mistral Large 2 VRAM & GPU Guide Dense architecture](https://www.educatum.com/tools/llm-vram-calculator/mistral-large-2-123b/)[GQA · 12.2B Q4 ~7 GiB Mistral NeMo 12B VRAM & GPU Guide Dense architecture](https://www.educatum.com/tools/llm-vram-calculator/mistral-nemo-12b/)[GQA · 4.3B Q4 ~2 GiB Gemma-3 4B VRAM & GPU Guide Dense architecture](https://www.educatum.com/tools/llm-vram-calculator/gemma-3-4b/)[GQA · 46.7B Q4 ~27 GiB Mixtral 8x7B VRAM & GPU Guide 12.9B active MoE](https://www.educatum.com/tools/llm-vram-calculator/mixtral-8x7b/)[GQA · 141B Q4 ~80 GiB Mixtral 8x22B VRAM & GPU Guide 39B active MoE](https://www.educatum.com/tools/llm-vram-calculator/mixtral-8x22b/)[GQA · 56.82B Q4 ~21 GiB Qwen4-35B-A3B VRAM & GPU Guide 3B active MoE](https://www.educatum.com/tools/llm-vram-calculator/qwen4-35b-a3b/)[GQA · 27.78B Q4 ~16 GiB Qwen3.8-27B VRAM & GPU Guide Dense architecture](https://www.educatum.com/tools/llm-vram-calculator/qwen3-8-27b/)[GQA · 763.21B Q4 ~322 GiB DeepSeek-V4.1-Flash-1017 VRAM & GPU Guide 16B active MoE](https://www.educatum.com/tools/llm-vram-calculator/deepseek-v4-1-flash-1017/)[GQA · 26.39B Q4 ~15 GiB Inkling-2-Mini VRAM & GPU Guide 3.4B active MoE](https://www.educatum.com/tools/llm-vram-calculator/inkling-2-mini/)[GQA · 1105.55B Q4 ~628 GiB Ergo VRAM & GPU Guide 55B active MoE](https://www.educatum.com/tools/llm-vram-calculator/ergo/)[GQA · 15B Q4 ~9 GiB MiniCPM5-15B-A2.5B VRAM & GPU Guide 2.5B active MoE](https://www.educatum.com/tools/llm-vram-calculator/minicpm5-15b-a2-5b/)[GQA · 20.91B Q4 ~12 GiB GPT-OSS 20B VRAM & GPU Guide 3.6B active MoE](https://www.educatum.com/tools/llm-vram-calculator/gpt-oss-20b/)

## First-Principles Memory & Roofline Equations

Why naive `2 × Params` calculators fail on GQA, Gemma sliding-window layers, and DeepSeek MLA.

MHA vs. GQA KV-Cache Size

KVGQA=2⋅L⋅nkv⋅dhead⋅S⋅B⋅bkv\text{KV}_{\text{GQA}} = 2 \cdot L \cdot n_{\text{kv}} \cdot d_{\text{head}} \cdot S \cdot B \cdot b_{\text{kv}}

Standard MHA stores `n_q` key/value heads per token. GQA shares `n_kv` heads across query groups—giving an immediate `n_q / n_kv` (e.g., 8× on Llama-3.1 70B) memory reduction.

DeepSeek MLA Latent Compression

KVMLA=L⋅(dc+drope)⋅S⋅B⋅bkv\text{KV}_{\text{MLA}} = L \cdot \bigl(d_c + d_{\text{rope}}\bigr) \cdot S \cdot B \cdot b_{\text{kv}}

DeepSeek-V3/R1 projects keys and values into a single shared latent vector (`d_c = 512`) plus a decoupled RoPE key (`d_rope = 64`)—cutting per-token KV storage to 576 scalars/layer (56.9× smaller than 128-head MHA).

MoE vs. Dense Decode Roofline

AIdecode=2⋅Pactive⋅BPactive⋅bw+KVtok⋅S⋅B\text{AI}_{\text{decode}} = \frac{2 \cdot P_{\text{active}} \cdot B}{P_{\text{active}} \cdot b_w + \text{KV}_{\text{tok}} \cdot S \cdot B}

Static weights occupy VRAM proportional to `P_total`. For dense models or `B = 1` MoE, each decode step loads `P_active` parameters plus cached KV blocks (for batched MoE `B > 1`, the live engine scales loaded weights toward `P_total` via expected unique-expert fan-out). Compare `AI_decode` against the GPU ridge point `Peak FLOPs / HBM BW`.

Mixed-Precision Training Memory

MFull-FT≈Ptotal⋅(2⏟BF16+2⏟Grad+4+8⏟FP32&nbsp;AdamW)+MactM_{\text{Full-FT}} \approx P_{\text{total}} \cdot \bigl(\underbrace{2}_{\text{BF16}} + \underbrace{2}_{\text{Grad}} + \underbrace{4 + 8}_{\text{FP32 AdamW}}\bigr) + M_{\text{act}}

AdamW maintains FP32 master weights, first moments, and second moments (~12 bytes/trainable param). LoRA/QLoRA shrink this optimizer term by ~100× by freezing base weights.

## 37 Flagship Model Memory & KV-Cache Reference Specs

Architectural figures sourced from official Hugging Face `config.json` manifests (KV per 1K evaluated at 8K context).

ModelParams (Total / Active)AttentionQ4_K_M WeightsKV / 1K tok (FP16 / Native)vs. MHASource

[Llama-3.1 70B](https://www.educatum.com/tools/llm-vram-calculator/llama-3-1-70b/)70.6B / 70.6BGQA40.1 GiB320.0 MiB8.0× smallermeta-llama/Llama-3.1-70B-Instruct config.json

[DeepSeek-V3 / R1](https://www.educatum.com/tools/llm-vram-calculator/deepseek-v3-r1/)671B / 37BMLA381.2 GiB68.6 MiB56.9× smallerdeepseek-ai/DeepSeek-V3 config.json

[Qwen3-235B MoE](https://www.educatum.com/tools/llm-vram-calculator/qwen3-235b-a22b/)235B / 22BGQA133.5 GiB188.0 MiB16.0× smallerQwen/Qwen3-235B-A22B config.json

[Llama-4 Scout](https://www.educatum.com/tools/llm-vram-calculator/llama-4-scout/)109B / 17BGQA (3:1 SW)61.9 GiB192.0 MiB5.0× smallermeta-llama/Llama-4-Scout-17B-16E-Instruct config.json

[Llama-4 Maverick](https://www.educatum.com/tools/llm-vram-calculator/llama-4-maverick/)400B / 17BGQA (3:1 SW)227.2 GiB192.0 MiB5.0× smallermeta-llama/Llama-4-Maverick-17B-128E-Instruct config.json

[Qwen3-32B](https://www.educatum.com/tools/llm-vram-calculator/qwen3-32b/)32.8B / 32.8BGQA18.6 GiB256.0 MiB8.0× smallerQwen/Qwen3-32B config.json

[Qwen3-30B-A3B](https://www.educatum.com/tools/llm-vram-calculator/qwen3-30b-a3b/)30.5B / 3.3BGQA17.3 GiB96.0 MiB8.0× smallerQwen/Qwen3-30B-A3B config.json

[Gemma-3 27B](https://www.educatum.com/tools/llm-vram-calculator/gemma-3-27b/)27.4B / 27.4BGQA (5:1 SW)15.6 GiB132.0 MiB7.5× smallergoogle/gemma-3-27b-it config.json

[R1-Distill-32B](https://www.educatum.com/tools/llm-vram-calculator/deepseek-r1-distill-qwen-32b/)32.8B / 32.8BGQA18.6 GiB256.0 MiB5.0× smallerdeepseek-ai/DeepSeek-R1-Distill-Qwen-32B config.json

[Mistral-Small 24B](https://www.educatum.com/tools/llm-vram-calculator/mistral-small-3-24b/)24B / 24BGQA13.6 GiB160.0 MiB4.0× smallermistralai/Mistral-Small-24B-Instruct-2501 config.json

[Gemma-3 12B](https://www.educatum.com/tools/llm-vram-calculator/gemma-3-12b/)12.2B / 12.2BGQA (5:1 SW)6.9 GiB104.0 MiB7.4× smallergoogle/gemma-3-12b-it config.json

[Llama-3.1 8B](https://www.educatum.com/tools/llm-vram-calculator/llama-3-1-8b/)8.03B / 8.03BGQA4.6 GiB128.0 MiB4.0× smallermeta-llama/Llama-3.1-8B-Instruct config.json

[Qwen3-8B](https://www.educatum.com/tools/llm-vram-calculator/qwen3-8b/)8.2B / 8.2BGQA4.7 GiB144.0 MiB4.0× smallerQwen/Qwen3-8B config.json

[Llama-3.1 405B](https://www.educatum.com/tools/llm-vram-calculator/llama-3-1-405b/)405.9B / 405.9BGQA230.6 GiB504.0 MiB16.0× smallermeta-llama/Llama-3.1-405B-Instruct config.json

[Llama-3.3 70B](https://www.educatum.com/tools/llm-vram-calculator/llama-3-3-70b/)70.6B / 70.6BGQA40.1 GiB320.0 MiB8.0× smallermeta-llama/Llama-3.3-70B-Instruct config.json

[R1-Distill 70B](https://www.educatum.com/tools/llm-vram-calculator/deepseek-r1-distill-llama-70b/)70.6B / 70.6BGQA40.1 GiB320.0 MiB8.0× smallerdeepseek-ai/DeepSeek-R1-Distill-Llama-70B config.json

[R1-Distill 14B](https://www.educatum.com/tools/llm-vram-calculator/deepseek-r1-distill-qwen-14b/)14.8B / 14.8BGQA8.4 GiB192.0 MiB5.0× smallerdeepseek-ai/DeepSeek-R1-Distill-Qwen-14B config.json

[R1-Distill 8B](https://www.educatum.com/tools/llm-vram-calculator/deepseek-r1-distill-llama-8b/)8.03B / 8.03BGQA4.6 GiB128.0 MiB4.0× smallerdeepseek-ai/DeepSeek-R1-Distill-Llama-8B config.json

[Qwen3 14B](https://www.educatum.com/tools/llm-vram-calculator/qwen3-14b/)14.8B / 14.8BGQA8.4 GiB160.0 MiB5.0× smallerQwen/Qwen3-14B config.json

[Qwen3 4B](https://www.educatum.com/tools/llm-vram-calculator/qwen3-4b/)4B / 4BGQA2.3 GiB144.0 MiB4.0× smallerQwen/Qwen3-4B config.json

[Qwen2.5 72B](https://www.educatum.com/tools/llm-vram-calculator/qwen2-5-72b/)72.7B / 72.7BGQA41.3 GiB320.0 MiB8.0× smallerQwen/Qwen2.5-72B-Instruct config.json

[Qwen2.5-Coder 32B](https://www.educatum.com/tools/llm-vram-calculator/qwen2-5-coder-32b/)32.8B / 32.8BGQA18.6 GiB256.0 MiB5.0× smallerQwen/Qwen2.5-Coder-32B-Instruct config.json

[Qwen2.5 14B](https://www.educatum.com/tools/llm-vram-calculator/qwen2-5-14b/)14.8B / 14.8BGQA8.4 GiB192.0 MiB5.0× smallerQwen/Qwen2.5-14B-Instruct config.json

[Qwen2.5 7B](https://www.educatum.com/tools/llm-vram-calculator/qwen2-5-7b/)7.6B / 7.6BGQA4.3 GiB56.0 MiB7.0× smallerQwen/Qwen2.5-7B-Instruct config.json

[Phi-4 14B](https://www.educatum.com/tools/llm-vram-calculator/phi-4-14b/)14.7B / 14.7BGQA8.4 GiB200.0 MiB4.0× smallermicrosoft/phi-4 config.json

[Mistral Large 2](https://www.educatum.com/tools/llm-vram-calculator/mistral-large-2-123b/)123B / 123BGQA69.9 GiB352.0 MiB12.0× smallermistralai/Mistral-Large-Instruct-2407 config.json

[Mistral NeMo 12B](https://www.educatum.com/tools/llm-vram-calculator/mistral-nemo-12b/)12.2B / 12.2BGQA6.9 GiB160.0 MiB4.0× smallermistralai/Mistral-Nemo-Instruct-2407 config.json

[Gemma-3 4B](https://www.educatum.com/tools/llm-vram-calculator/gemma-3-4b/)4.3B / 4.3BGQA (5:1 SW)2.4 GiB34.5 MiB7.9× smallergoogle/gemma-3-4b-it config.json

[Mixtral 8x7B](https://www.educatum.com/tools/llm-vram-calculator/mixtral-8x7b/)46.7B / 12.9BGQA26.5 GiB128.0 MiB4.0× smallermistralai/Mixtral-8x7B-Instruct-v0.1 config.json

[Mixtral 8x22B](https://www.educatum.com/tools/llm-vram-calculator/mixtral-8x22b/)141B / 39BGQA80.1 GiB224.0 MiB6.0× smallermistralai/Mixtral-8x22B-Instruct-v0.1 config.json

[Qwen4-35B-A3B](https://www.educatum.com/tools/llm-vram-calculator/qwen4-35b-a3b/)56.82B / 3BGQA + DeltaNet20.6 GiB20.3 MiB31.5× smallerQwen/Qwen4-35B-A3B config.json

[Qwen3.8-27B](https://www.educatum.com/tools/llm-vram-calculator/qwen3-8-27b/)27.78B / 27.78BGQA + DeltaNet15.8 GiB64.0 MiB24.0× smallerQwen/Qwen3.8-27B config.json

[DeepSeek-V4.1-Flash-1017](https://www.educatum.com/tools/llm-vram-calculator/deepseek-v4-1-flash-1017/)763.21B / 16BCED + CSA2 FP4 KV321.9 GiB0.9 MiB (FP4)5890.9× smallerdeepseek-ai/DeepSeek-V4.1-Flash-1017 config.json

[Inkling-2-Mini](https://www.educatum.com/tools/llm-vram-calculator/inkling-2-mini/)26.39B / 3.4BGQA (5:1 SW, looped)15.0 GiB26.0 MiB11.1× smallerthinkingmachines/Inkling-2-Mini config.json

[Ergo](https://www.educatum.com/tools/llm-vram-calculator/ergo/)1105.55B / 55BGQA (3:1 SW)628.1 GiB76.0 MiB26.9× smallerAmazon-FMR/Ergo config.json

[MiniCPM5-15B-A2.5B](https://www.educatum.com/tools/llm-vram-calculator/minicpm5-15b-a2-5b/)15B / 2.5BGQA8.5 GiB28.0 MiB16.0× smalleropenbmb/MiniCPM5-15B-A2.5B config.json

[GPT-OSS 20B](https://www.educatum.com/tools/llm-vram-calculator/gpt-oss-20b/)20.91B / 3.6BGQA (1:1 SW)11.9 GiB24.4 MiB15.8× smalleropenai/gpt-oss-20b config.json

## Read the First-Principles Guides Behind These Numbers

[All 16 Inference Guides →](https://www.educatum.com/interview-questions/ai-engineering/)

[SRAM Tiling · O(N) Memory How does FlashAttention optimize self-attention, and what are its hardware trade-offs?](https://www.educatum.com/interview-questions/ai-engineering/how-does-flashattention-optimize-self-attention-and-what-are-its-hardware/)[KV-Cache Virtualization How does PagedAttention resolve KV cache memory fragmentation?](https://www.educatum.com/interview-questions/ai-engineering/how-does-pagedattention-resolve-kv-cache-memory-fragmentation-and-what-are-its/)[Prefill vs Decode Roofline What are the primary bottlenecks in auto-regressive LLM inference?](https://www.educatum.com/interview-questions/ai-engineering/what-are-the-primary-bottlenecks-in-auto-regressive-llm-inference-and-how-do/)[Memory Bandwidth Reduction How does model quantization reduce inference bottlenecks (W4A16 vs W8A8)?](https://www.educatum.com/interview-questions/ai-engineering/how-does-model-quantization-reduce-inference-bottlenecks-and-what-are-the/)[LoRA & QLoRA Memory Why has LoRA become the dominant choice for parameter-efficient fine-tuning?](https://www.educatum.com/interview-questions/ai-engineering/why-has-lora-become-the-dominant-choice-for-parameter-efficient-fine-tuning/)[HBM vs On-Chip SRAM What is the GPU memory hierarchy and why does it bottleneck AI scaling?](https://www.educatum.com/interview-questions/ai-engineering/what-is-the-memory-hierarchy-and-why-does-it-bottleneck-ai-workload-scaling/)

## Frequently Asked Questions

### Why do MoE models like DeepSeek-V3 (671B) or Llama-4 Maverick (400B) still need huge VRAM if few parameters are active?

All expert weights must remain resident in GPU or Unified RAM so any routed token can dispatch without PCIe swapping. However, during single-token decode, each step only streams the active weights (37B for DeepSeek-V3, 17B for Llama-4) from memory—making decode dramatically faster than an equally sized dense model.

### How does DeepSeek MLA shrink KV-Cache compared to GQA and MHA?

Multi-Head Latent Attention projects keys and values into a single shared compressed latent vector (kv_lora_rank = 512) plus a 64-dim decoupled RoPE key per layer. For DeepSeek-V3 (61 layers), FP16 KV-cache drops to 68.6 KiB (70.3 KB) per token—56.9× smaller than 128-head MHA.

### How does Gemma-3 5:1 sliding-window attention reduce long-context KV memory?

Gemma-3 27B interleaves 52 local sliding-window layers (capped at a 1,024-token cache per request) with only 10 global layers that store full context. At 32K context and batch 8 in FP16, KV-cache drops from 124.0 GiB to 23.25 GiB—fitting comfortably inside one 79.6 GiB usable H100.

### How accurately are Apple Silicon Unified Memory and GGUF Q4_K_M modeled?

All VRAM capacities in Educatum are computed in exact bytes and displayed strictly in binary GiB (1 GiB = 2³⁰ B), separating usable GPU memory (e.g., 79.6 GiB usable on H100, 96.0 GiB wired on M4 Max 128 GiB) from decimal GB/s HBM bandwidth. GGUF weights reflect real file overhead (~0.61 B/param for Q4_K_M, ~0.82 B/param for Q6_K).

---
原文链接：https://www.educatum.com/tools/llm-vram-calculator/
