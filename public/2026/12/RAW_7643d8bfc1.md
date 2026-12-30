---
id: "RAW_7643d8bfc1"
title: "运行 LLM 实际需要多少 VRAM？（2026 年表格 + 计算公式）"
url: "https://dev.to/cloudgpu_app/how-much-vram-do-you-actually-need-to-run-an-llm-2026-table-the-formula-1kfc"
source: "DEV Community: machinelearning"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-13T13:43:31.000Z"
score: 85
read_time_min: 4
---

# 运行 LLM 实际需要多少 VRAM？（2026 年表格 + 计算公式）

> 本文提供实用参考表格和计算公式，帮助估算以不同量化精度和上下文长度运行热门 LLM 所需的 VRAM，涵盖 8B 至 120B 参数的模型，以及 24 GB 至 96 GB 的 GPU 显卡。

## 核心要点

- **VRAM 需求 = 模型权重 + 目标上下文长度所需的 KV 缓存**：权重的计算方式是参数量 × 每个参数占用的字节数（FP16/BF16 为 2 bytes，Q4_K_M 约为 0.55-0.6 bytes）。KV 缓存随上下文长度增长：对于稠密模型，FP16 下每个 token 约需 2 × 层数 × hidden_size × 2 bytes；分组查询注意力可将其减少 4-8 倍，而在 llama.cpp/Ollama 中使用 Q8 量化还可再减半。
- **对于独立开发者来说，32 GB（RTX 5090）是运行 32B Q4 模型并使用实用上下文长度的理想选择**：24 GB 显卡只能在 8k 上下文下勉强运行 32B Q4，几乎没有余量；32 GB 则足以舒适地支持 16-32k 上下文。对于许多本地开发工作流，这样就不必升级到价格昂贵的 80 GB 显卡。
- **像 gpt-oss-120b 这样的 MoE 模型之所以能装进 80 GB 显卡，是因为它们原生采用 MXFP4 量化**：117B 参数的 gpt-oss-120b（5.1B 激活参数）在 FP16 下需要 234 GB，而采用 MXFP4 后只需约 63 GB，因此可以在单张显卡上推理。这类模型实际上没有可行的 FP16 运行方案。
- **微调比推理需要显著更多的 VRAM：全量微调约为每个参数 16 bytes，QLoRA 则约为量化推理显存的 1.5-2 倍**：使用 Adam 优化器进行 FP16 全量微调，需要存储权重、梯度和优化器状态，合计约为每个参数 16 bytes：8B 模型需要 128 GB（需多张 80 GB 显卡）。QLoRA 可将需求降至量化推理显存的约 1.5-2 倍：32B 模型需要 48 GB，70B 模型需要 80 GB，8B 模型则可在 24 GB 上留有余量。
- **VRAM 不足时通常会变慢（CPU 卸载），而不是崩溃；可用 nvidia-smi 测量实际用量**：llama.cpp 和 Ollama 会将部分层卸载到 CPU，而不是直接报错。文章提供了在不同上下文长度下测量实际 VRAM 占用的命令：运行模型、查看 nvidia-smi、增大 OLLAMA_CONTEXT_LENGTH，然后再次测量。

## 正文

> This is a cross-post. The original (with a live GPU list and an open dataset of the numbers below) lives at cloudgpu.app .

"What GPU do I need for model X" gets asked every day, and the answers are usually a single number with no context length attached. Here is a table you can actually plan from: weights at FP16 and Q4, the KV cache you need for realistic context, and which card that adds up to.

## Two rules of thumb before the table

**1. Weights.** Parameters × bytes per parameter. FP16/BF16 is 2 bytes, so a 32B model is 64 GB. Q4_K_M in GGUF averages about 4.4–4.8 bits, so call it ~0.55–0.6 bytes per parameter → a 32B model is 19–20 GB. Add 5–10% for CUDA context and buffers.

**2. KV cache.** This is what people forget. For a dense model it scales with context length, roughly `2 × layers × hidden_size × 2 bytes` per token at FP16. For Llama-3-8B that is ~0.5 MB per token, so 32k tokens of context costs ~16 GB *on top of* the 16 GB of weights. Grouped-query attention (most 2025–2026 releases) cuts that 4–8×. llama.cpp and Ollama can quantise the cache to Q8 and halve it again.

Weights are approximate sizes of the common GGUF quant or the safetensors release; "fits" means weights plus at least 8k tokens of context with headroom. "Tight" = it runs, but you are trimming context or batch size.

ModelParamsFP16Q4_K_M24 GB (3090/4090)32 GB (5090)48 GB (A6000)80 GB (A100)96 GB

Llama 3.1 8B, Qwen3 8B8B16 GB4.9 GBFP16 tight, Q4 fine @64kFP16 fineFP16 long ctxFP16 + batchFP16 + batch

Qwen3 14B, Phi-414B28 GB9 GBQ4 fine [@32k](https://dev.to/32k)Q4 fine; FP16 tightFP16 finebatchbatch

Mistral Small 3 24B, Gemma 3 27B24–27B48–54 GB14–17 GBQ4 @16kQ4 [@32k](https://dev.to/32k)Q4 long; FP16 tightFP16 fineFP16 fine

Qwen3 32B, QwQ 32B, R1-Distill-32B32B64 GB19–20 GBQ4 tight @8k**Q4 fine [@16](https://dev.to/16)–32k**Q4 long, or Q8FP16 fineFP16 fine

Llama 3.3 70B, Qwen2.5 72B70–72B140 GB40–43 GBno (2 cards, slow)noQ4 tight @8kQ4 [@32k](https://dev.to/32k); FP16 = 2 cardsQ4 comfy; Q8 tight

gpt-oss-20b21B MoE (3.6B act)42 GBMXFP4 ~13 GBfinefinefinefinefine

gpt-oss-120b117B MoE (5.1B act)234 GBMXFP4 ~63 GBnonono**MXFP4 @16k**MXFP4 [@32k](https://dev.to/32k)

FLUX.1 dev/schnell12B + T5-XXL~24 GB FP16 / 12–16 GB FP8—FP8 fine; FP16 tightFP16 fineFP16 finebatchbatch

Whisper large-v31.5B3 GB—finefinefinefinefine

Notes:

- **gpt-oss** ships MXFP4 natively — that is why the 120B fits an 80 GB card at all. There is no FP16 path worth using.
- **The really big MoEs (DeepSeek V4, Kimi K3)** are not here because they do not fit a single rented card at any practical quant. If you need them, call a hosted OpenAI-compatible endpoint instead.
- **Fine-tuning needs more than inference.** Full FT at FP16 is ~16 bytes/param with Adam (weights + grads + optimiser states): 8B = 128 GB → multiple 80 GB cards. QLoRA brings it to ~1.5–2× the quantised inference footprint: QLoRA a 32B on a 48 GB card, a 70B on 80 GB, an 8B on 24 GB with room. LLaMA-Factory and Unsloth default to these.

## Which card, by what you are doing

You want toSmallest comfortable card

8B–14B at Q4 for chat, RAG, agentsRTX 3090 24 GB

8B at FP16, or FLUX.1 dev at FP8RTX 4090 24 GB

32B at Q4 [@16](https://dev.to/16)–32k ctx, or FLUX.1 dev at FP16RTX 5090 32 GB

QLoRA a 32B, or 70B at Q4 short ctxRTX A6000 48 GB

70B at Q4 long ctx, gpt-oss-120b, QLoRA a 70BA100 80 GB

Same, more KV headroom or batch96 GB card

For many solo developers the 5090 is the practical step up: 32 GB turns "32B at Q4 with 8k context and no room to breathe" into a comfortable setup without jumping to an 80 GB card.

## Check your own numbers

The symptom of "not enough VRAM" is usually a **slow** model, not a crash — llama.cpp/Ollama offload layers to CPU rather than error out. So measure:

```
ollama run qwen3:32b "hello"
nvidia-smi --query-gpu=memory.used,memory.total --format=csv
# then raise context and watch it again
OLLAMA_CONTEXT_LENGTH=32768 ollama serve
```

   Enter fullscreen mode Exit fullscreen mode

That second line tells you exactly what the model plus its context took. If a row here does not match what you measure, I would genuinely like to know — the table is maintained.

*I help run [CloudGPU](https://cloudgpu.app), where you can rent these cards with per-minute billing and call the big hosted models over one OpenAI-compatible API on the same balance. The [VRAM numbers above are published as an open dataset](https://cloudgpu.app/datasets) (CC BY 4.0) if you want to build on them. But the table is independent of where you rent — use it anywhere.*

---
原文链接：https://dev.to/cloudgpu_app/how-much-vram-do-you-actually-need-to-run-an-llm-2026-table-the-formula-1kfc
