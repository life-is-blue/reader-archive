---
id: "RAW_cffedc6388"
title: "[Bugfix][Transformers 后端] 修复分段 CUDA 图启用时纯文本模式下多模态模型的问题，作者 lucamotz · Pull Request #76837 · vllm-project/vllm"
url: "https://github.com/vllm-project/vllm/pull/76837"
source: "vllm · Open PRs"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-22T19:27:02.000Z"
score: 90
read_time_min: 4
---

# [Bugfix][Transformers 后端] 修复分段 CUDA 图启用时纯文本模式下多模态模型的问题，作者 lucamotz · Pull Request #76837 · vllm-project/vllm

> 该 PR 修复了启用分段 CUDA 图时，多模态模型在纯文本模式下输出乱码的问题，方法是将输入 ID 直接传给解码器。

## 核心要点

- **所有多模态限制设为 0 且启用分段 CUDA 图时，多模态模型会输出乱码**：由于多模态类在已编译的解码器之外对输入 ID 进行嵌入，计算图会读取捕获时地址中的嵌入，导致输出损坏。
- **修复方案是将输入 ID 直接传给解码器，确保在已编译区域内计算嵌入**：现在 Base.forward 会使用 input_ids 调用解码器，与纯文本模式的行为一致；占位符 token 也会按其自身进行嵌入，从而消除读取过时地址的问题。
- **测试表明修复效果显著：使用 DFlash 草稿模型的 Gemma-4 26B，正确答案从修复前的 0/160 提升至 140/160**：实测结果和隐藏状态误差表证实，该修复适用于多种 token 长度和模型配置。
- **该 PR 包含一项修复后通过的测试，并遵循贡献指南**：CI 验证确认了改动的可靠性，且该 PR 符合代码风格、文档和审查要求。

## 正文

[Skip to content](#start-of-content)

{{ message }}

[https://github.com/lucamotz](https://github.com/lucamotz)
### lucamotz commented Dec 22, 2026 • edited

        Copy link     Copy Markdown

 Collaborator

### Motivation

Multimodal models on the Transformers backend can generate garbage when all multimodal limits are 0 (e.g. `--language-model-only`) and CUDA graphs are on:

- The model runner then passes `input_ids`, and Transformers' multimodal classes embed them outside of the compiled decoder.
- A piecewise CUDA graph reads the decoder's input at its capture-time address, which no longer holds this step's embeddings.

With default graph settings this concerns prefills of up to 512 tokens (8,192 on SM100), and decode steps where full graphs are off. Gemma 4 26B with a DFlash draft has both and writes garbage. Aria and Emu3 use the backend by default and embed the same way.

### Modifications

- When `input_ids` arrive, `Base.forward` calls the decoder directly, so the embedding runs inside the compiled part. Text-only models already work this way.
- A placeholder token in a text-only prompt is now embedded as itself, as in the native Gemma 4. Some Transformers classes replace it with the padding token.

### Result

- Gemma 4 26B with its DFlash draft, 160 GSM8K questions: 0/160 on main, 140/160 with this PR, 141/160 with the native model (both backend runs include [[Transformers backend] Read the MoE activation from the experts &nbsp;#72847](https://github.com/vllm-project/vllm/pull/72847) ).
- The new test fails on main and passes here.

### Details

GSM8K setup`google/gemma-4-26B-A4B-it` with `z-lab/gemma-4-26B-A4B-it-DFlash` on one GB10, main `563128bbcd`, `limit_mm_per_prompt={"image": 0, "video": 0, "audio": 0}`, `max_num_seqs=8`, 15 speculative tokens, `moe_backend="triton"`, greedy. [#72847](https://github.com/vllm-project/vllm/pull/72847) gives this model its GELU experts on the backend.

Calling the decoder instead of the multimodal class (CPU)With tiny random weights and `input_ids` only, both give the same hidden states for 70 multimodal model types of Transformers 5.27.0, among them Aria, Emu3, Gemma 3, Gemma 4 and Granite Docling. Florence-2 differs, an encoder-decoder that the backend doesn't support. The comparison doesn't cover types that are too large or don't build this way, e.g. HunYuanVL and Gemma 3n.

Gemma 4 with simulated graph replay (CPU)A tiny random `Gemma4ForConditionalGeneration` with image and video limits 0, Transformers 5.27.0, main `563128bbcd`. As a CUDA graph does, the first call per length records the decoder's input tensors and later calls read the same ones. Relative error of the last hidden states against Transformers:

CallTokensmainthis PR

1166.9e-076.9e-07

2161.77.2e-07

385.6e-075.6e-07

4161.27.1e-07

The result is the same with per-layer embeddings (`hidden_size_per_layer_input`).

Tests (CPU, main `563128bbcd`, this PR `a0e0be88ca`)
                              pytest tests/models/transformers/test_backend.py -k multimodal_decoder_embeds

This PR:

```
1 passed, 90 deselected, 1 warning in 1.82s
```

Main, with this PR's test:

```
>       assert decoder_kwargs.get("input_ids") is not None
E       AssertionError: assert None is not None
1 failed, 90 deselected, 1 warning in 1.34s
```

 Pull Request Checklist - I used vLLM's `/pr-checklist` skill. (Mandatory for agents, optional for humans).
- AI assistance was used during the creation of this PR.
- **Design Fit:** Minimizes impact on core components, reuses existing functionality, and justifies added complexity.
- **Testing and Validation:** Validates the change and ensures any added tests are meaningful and reliable, with CI coverage or documented CI resource constraints and validation performed outside CI.
- **Code Quality and Style:** Keeps code and comments clear and concise, and updates relevant documentation and examples.
- **Pull Request Contents:** Includes a brief summary and relevant links, supports claims with evidence, explains root causes and implementation trade-offs, and follows the contributing guide.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

[https://github.com/lucamotz](https://github.com/lucamotz) [https://github.com/claude](https://github.com/claude)

`[Bugfix][Transformers backend] Fix multimodal models in text-only mod…`

`4ce5db8`

                              …e under piecewise CUDA graphs

With all multimodal limits at 0, the model runner passes `input_ids`.
Transformers' multimodal models embed them outside of the compiled decoder,
so a piecewise CUDA graph reads the embeddings at their capture-time address.
Call the decoder with `input_ids` instead, as for text-only models.

Signed-off-by: Luca Motz <luca.motz@icloud.com>
Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>

[https://github.com/apps/github-project-automation](https://github.com/apps/github-project-automation) [github-project-automation](https://github.com/apps/github-project-automation) Bot added this to [Transformers modeling backend](https://github.com/orgs/vllm-project/projects/28) [Dec 22, 2026](#event-40257050428)

[https://github.com/apps/mergify](https://github.com/apps/mergify) [mergify](https://github.com/apps/mergify) Bot added [nvidia](https://github.com/vllm-project/vllm/issues?q=state%3Aopen%20label%3Anvidia) [bug](https://github.com/vllm-project/vllm/issues?q=state%3Aopen%20label%3Abug) labels [Dec 22, 2026](#event-40257111186)

[https://github.com/apps/github-project-automation](https://github.com/apps/github-project-automation) [github-project-automation](https://github.com/apps/github-project-automation) Bot added this to [NVIDIA](https://github.com/orgs/vllm-project/projects/31) [Dec 22, 2026](#event-40257115352)

                           This was referenced Dec 22, 2026

[[Bugfix][Spec Decode] Share only the embedding table of a Transformers backend target #76597](https://github.com/vllm-project/vllm/pull/76597)

 Draft

[[Spec Decode] Read `input_embedding_scale` for DFlash drafts #76851](https://github.com/vllm-project/vllm/pull/76851)

 Draft

[https://github.com/lucamotz](https://github.com/lucamotz) [https://github.com/claude](https://github.com/claude)

`Shorten the comment on where input_ids are embedded`

`a0e0be8`

                              Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Signed-off-by: Luca Motz <luca.motz@icloud.com>

### This branch has not been deployed

 No deployments

 This file contains hidden or bidirectional Unicode text that may be interpreted or compiled differently than what appears below. To review, open the file in an editor that reveals hidden Unicode characters. [Learn more about bidirectional Unicode characters](https://github.co/hiddenchars) [Show hidden characters](https://github.com/vllm-project/vllm/pull/{{ revealButtonHref }})

[Sign up for free](https://github.com/join?source=comment-repo) **to join this conversation on GitHub**. Already have an account? [Sign in to comment](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fvllm-project%2Fvllm%2Fpull%2F76837)

### Labels

[bug](https://github.com/vllm-project/vllm/issues?q=state%3Aopen%20label%3Abug) [nvidia](https://github.com/vllm-project/vllm/issues?q=state%3Aopen%20label%3Anvidia)

### 1 participant

[https://github.com/lucamotz](https://github.com/lucamotz)

---
原文链接：https://github.com/vllm-project/vllm/pull/76837
