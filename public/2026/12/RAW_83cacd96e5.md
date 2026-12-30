---
id: "RAW_83cacd96e5"
title: "[功能] hy4-flash：通过 --engram-config 支持将 Engram 放置在主机内存中（Hy4-flash / Hy4.1-flash），作者 zjc17 · 拉取请求 #61207 · sgl-project/sglang"
url: "https://github.com/sgl-project/sglang/pull/61207"
source: "sglang · Open PRs"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-24T16:55:35.000Z"
score: 91
read_time_min: 7
---

# [功能] hy4-flash：通过 --engram-config 支持将 Engram 放置在主机内存中（Hy4-flash / Hy4.1-flash），作者 zjc17 · 拉取请求 #61207 · sgl-project/sglang

> 该 PR 新增 --engram-config 选项，可将 Hy4-flash 的 Engram 表放置在主机内存中，从而提升内存效率和可扩展性。

## 核心要点

- **新增 --engram-config 选项，将 Hy4-flash 的 Engram 表放置在主机内存中**：新增命令行选项，使每个 TP rank 能通过 mmap 将自己的 Engram 表分片保存在已注册的主机内存中，同时保持形状和数据类型不变，以兼容 CUDA graph。
- **更新 FlashEngramEmbedding 实现和参数验证**：FlashEngramEmbedding 类会将表分片复制到现有的 _HostTable，并将其作为设备张量提供；arg_groups/hy4_flash_hook.py 仅验证「placement」键，并拒绝其他配置。
- **基准测试显示性能相当或更优，且 KV 缓存容量更大**：在 H200 上，主机内存放置的对数概率与设备内存放置相当；并发数为 40 时，吞吐量最高可达设备内存放置的 99%，KV 缓存容量提升 3.8×，且每块 GPU 的显存占用更低。
- **准确性测试确认设备内存表与映射到主机内存的表输出完全一致**：内核测试和端到端测试表明，映射到主机内存的 Engram 查询与驻留在设备内存中的表能生成完全一致的 BF16 或 FP8 输出，确保模型质量不受影响。
- **支持部署 FP8 检查点等更大的模型**：主机内存放置可降低每块 GPU 的权重内存占用，使 tencent/Hy4-flash-FP8 等模型能够在此前受内存限制的 TP2 配置上运行。

## 正文

[Skip to content](#start-of-content)

{{ message }}

[https://github.com/zjc17](https://github.com/zjc17)
### zjc17 commented Dec 24, 2026 • edited by github-actions Bot

        Copy link     Copy Markdown

## Motivation

Hy4-flash keeps its Engram n-gram embedding tables in device memory. For Hy4.1-flash these tables are a large share of the weights (four BF16 tables of about 29.5 GiB each, about 118 GiB together), so they decide how many GPUs the model needs and how much memory is left for the KV cache.

The tables are only looked up: rows are addressed by hashes of the input token ids, and each rank reads only the rows of its own hash heads. DeepSeek-V4.1 already lets users keep Engram tables in host memory with `--engram-config '{"placement": "cpu"}'`. This PR adds the same option for Hy4-flash.

## Modifications

- `FlashEngramEmbedding`: with `placement: cpu`, each TP rank copies its table shard into the existing `_HostTable` from `layers/engram.py` (anonymous mmap with transparent huge pages, registered with `cudaHostRegister`) and exposes it as a device tensor over the mapped address. The existing Triton lookup kernel and CUDA graphs read the rows in place; the huge-page step runs once per table after the checkpoint is loaded. A reload must keep each table's shape and dtype, since CUDA graphs hold the mapped address.
- `arg_groups/hy4_flash_hook.py`: validates and declares `--engram-config` for `HYV4FlashForConditionalGeneration`, called from the model hook like the DeepSeek-V4 resolver. Only the `placement` key is accepted (`gpu`, the default, or `cpu` on CUDA); any other key is rejected.
- `--engram-config` help text, `docs/advanced_features/server_arguments.mdx` and `docs/advanced_features/engram.mdx` (new Hy4-flash section) updated.

Usage:

                              sglang serve --model-path tencent/Hy4-flash-FP8 --tp-size 2 \
  --engram-config '{"placement": "cpu"}'

Hy4.1-flash checkpoints (e.g. `tencent/Hy4.1-flash-INT4`) need the day-0 support in [#61121](https://github.com/sgl-project/sglang/pull/61121), which also edits `hunyuan_v4_flash.py`; `FlashEngramEmbedding` is identical in both.

## Accuracy Tests

Measured on H200. `tencent/Hy4.1-flash-INT4` runs on the [#61121](https://github.com/sgl-project/sglang/pull/61121) build with this change applied. "main + this PR" means the same image and prebuilt extensions with this branch's `python/sglang` bind-mounted.

- Kernel: `hy4_flash_engram_lookup` on random hash ids, with a padding id, gives exactly equal BF16 output from a device table and from the same table host-mapped, for BF16 tables and for FP8 tables with per-row scales, both eagerly and from a CUDA graph replayed on new ids; indexing the mapped tensor directly also returns the device rows (`test/registered/kernels/ops/embeddings/test_hy4_flash_engram_host.py`).
- End to end, TP2 with speculative decoding off, host placement vs device placement: prompt log-probabilities over 24 ShareGPT conversations (37,856 tokens). The device-placement baseline is not run-to-run deterministic on this build, so the host run is compared with the difference between two device runs.

Comparisonmean |Δ logprob| per token

device run 1 vs device run 20.550

device run 1 vs host0.549

Mean token log-probability: -4.933 (device run 1), -4.943 (host).

- GSM8K with `sgl-eval` 0.1.3: all 1,319 examples, temperature 0.9, top_p 1.0, `reasoning_effort=no_think`, two passes for the INT4 pair, one pass for the FP8 pair. The FP8 pair also differs in TP size, since device placement does not fit at TP2.

Build and modelConfigurationGSM8K (pass 1, pass 2)

[#61121](https://github.com/sgl-project/sglang/pull/61121) + this PR, `tencent/Hy4.1-flash-INT4`TP2, device placement96.13%, 96.29%

[#61121](https://github.com/sgl-project/sglang/pull/61121) + this PR, `tencent/Hy4.1-flash-INT4`TP2, host placement96.82%, 96.21%

main + this PR, `tencent/Hy4-flash-FP8`TP4, device placement96.36% (one pass)

main + this PR, `tencent/Hy4-flash-FP8`TP2, host placement96.29% (one pass)

- Startup log: every Engram table shard reported 100% of its pages in 2 MiB huge pages (`engram host table layer12.weight: replication=none, ... (100%)`).

## Speed Tests and Profiling

H200, `tencent/Hy4.1-flash-INT4`, DFly speculative decoding on, `--context-length 32768 --mem-fraction-static 0.90`. Multi-turn ShareGPT prompts of about 4.7k input tokens, 400 output tokens, thinking disabled; output throughput and end-to-end latency per request.

ConcurrencyTP1, host placement: tok/s, mean / p95 (s)TP2, device placement: tok/s, mean / p95 (s)

5330, 5.7 / 8.6470, 4.0 / 6.1

20649, 10.6 / 19.0933, 7.4 / 12.3

40993, 13.8 / 23.41007, 14.0 / 24.3

64904, 24.4 / 40.71111, 20.2 / 34.9

Same tensor-parallel size (TP2, same settings; separate runs from the table above):

ConcurrencyTP2, device placement: tok/s, mean / p95 (s)TP2, host placement: tok/s, mean / p95 (s)

5464, 4.0 / 6.2466, 4.0 / 6.1

20957, 7.2 / 11.7943, 7.3 / 12.1

401006, 14.0 / 23.71373, 10.0 / 17.3

641116, 20.2 / 35.01638, 13.4 / 25.3

At concurrency 5 and 20, throughput differs by at most 1.5%. At concurrency 40 and 64, host placement delivers higher throughput, and at concurrency 40 its p95 time to first token is 2.2 s vs 7.1 s with device placement and has 3.8x the KV cache capacity (1,593,024 vs 420,288 tokens); the cause was not profiled.

Memory per configuration:

GPUsweights per GPUKV cache tokens

TP1, host placement185.7 GB783,680

TP2, device placement2102.5 GB420,288

TP2, host placement243.6 GB1,593,024

At concurrency 40, one GPU with host placement delivers 99% of the output throughput of two GPUs with device placement (993 vs 1,007 tok/s). Loading takes longer with host placement: 269 s at TP1 and 296 s at TP2, vs 55 s for TP2 with device placement.

On main + this PR, `tencent/Hy4-flash-FP8` (its Engram tables are stored in BF16) does not start at TP2 with device placement: weights take 135.7 GB per GPU and leave no room for the KV cache. With `--engram-config '{"placement": "cpu"}'` it starts at TP2 with 76.8 GB of weights per GPU and 738,112 KV cache tokens; the cookbook's H200 recipe for this checkpoint uses TP4.

## Checklist

- Format your code according to the [Format code with pre-commit](https://docs.sglang.io/developer_guide/contribution_guide.html#format-code-with-pre-commit).
- Add tests only if existing/E2E tests do not already cover the change and the case meets [unit-test-admission](https://github.com/sgl-project/sglang/blob/main/.claude/rules/unit-test-admission.md).
- Update documentation according to [Write documentations](https://docs.sglang.io/developer_guide/contribution_guide.html#write-documentations).
- Provide accuracy and speed benchmark results according to [Test the accuracy](https://docs.sglang.io/developer_guide/contribution_guide.html#test-the-accuracy) and [Benchmark the speed](https://docs.sglang.io/developer_guide/contribution_guide.html#benchmark-the-speed).
- Follow the SGLang code style [guidance](https://docs.sglang.io/developer_guide/contribution_guide.html#code-style-guidance).

### CI States

Latest PR Test (Base): ⊘ **Skipped** -- a maintainer comments `/tag-and-rerun-ci` to run CI tests.

                              Latest PR Test (Extra): ⊘ **Skipped** -- `run-ci-nv-extra` is deprecated. Use `/rerun-test ` for the affected tests.

                              Latest PR Test (AMD ROCm 10): ⚠️ [Run #51565560571](https://github.com/sgl-project/sglang/actions/runs/51565560571)

Tip

Base CI only covers the core cases, and its workload may not exercise your change. Use `/rerun-test` to run the tests your change touches, or copy this prompt for an agent:

```
Find the registered tests this PR affects and run them with /rerun-test, following https://github.com/sgl-project/sglang/blob/main/.agents/skills/rerun-test/SKILL.md
```

[https://github.com/apps/mintlify](https://github.com/apps/mintlify)

### mintlify Bot commented Dec 24, 2026 • edited

        Copy link     Copy Markdown

 Contributor

### Preview approval required

This pull request comes from a fork, so Mintlify won't build a preview until someone with write access approves commit `f81fb0e`.

[Approve preview](https://github.com/sgl-project/sglang/pull/61207/checks?check_run_id=159371168646)

[https://github.com/apps/github-actions](https://github.com/apps/github-actions) [github-actions](https://github.com/apps/github-actions) Bot added the [documentation](https://github.com/sgl-project/sglang/issues?q=state%3Aopen%20label%3Adocumentation) label [Dec 24, 2026](#event-40553149637)

[https://github.com/zjc17](https://github.com/zjc17)

`[Feat] hy4-flash: Support Engram host placement via --engram-config`

`a6d891c`

                              Accept --engram-config '{"placement": "cpu"}' for Hy4-flash on CUDA: each TP rank keeps its Engram table shard in registered host memory (the existing _HostTable), and the lookup kernel reads it through the mapped address. GPU placement stays the default; other --engram-config keys are rejected for Hy4-flash, and a reload must keep each table's layout.

[https://github.com/zjc17](https://github.com/zjc17)

[zjc17](https://github.com/zjc17) [force-pushed](https://github.com/sgl-project/sglang/compare/93c58d1f68a9131aa9c63eebaa11b5d811918d97..a6d891c190f41bed3d395508cf6a12bd049a2500) the   hy4-engram-host-placement   branch from [`93c58d1`](https://github.com/sgl-project/sglang/commit/93c58d1f68a9131aa9c63eebaa11b5d811918d97) to [`a6d891c`](https://github.com/sgl-project/sglang/commit/a6d891c190f41bed3d395508cf6a12bd049a2500) [Compare](https://github.com/sgl-project/sglang/compare/93c58d1f68a9131aa9c63eebaa11b5d811918d97..a6d891c190f41bed3d395508cf6a12bd049a2500) [December 24, 2026 08:56](#event-40553200132)

[https://github.com/zjc17](https://github.com/zjc17) [zjc17](https://github.com/zjc17) changed the title [Feat] hy4-flash: Support Engram host placement via --engram-config [Feat] hy4-flash: Support Engram host placement via --engram-config (Hy4-flash / Hy4.1-flash) [Dec 24, 2026](#event-40553573602)

[https://github.com/zjc17](https://github.com/zjc17)

`[Test] hy4-flash: Check host-mapped Engram lookups against the device…`

`d543078`

                              … table

[https://github.com/zjc17](https://github.com/zjc17)

### zjc17 commented Dec 24, 2026

        Copy link     Copy Markdown

 Author

Hi [@JustinTong0323](https://github.com/JustinTong0323), a quick heads-up since you're working on Hy4.1-flash ([#61121](https://github.com/sgl-project/sglang/pull/61121), [#61216](https://github.com/sgl-project/sglang/pull/61216)). This draft adds `--engram-config '{"placement": "cpu"}'` for Hy4-flash, so the Engram tables can live in host memory. Within `hunyuan_v4_flash.py` the change is limited to `FlashEngramEmbedding`, which neither of your PRs modifies (the rest is a small arg hook plus docs), so I expect little overlap and am happy to rebase as needed.

Early H200 results with `tencent/Hy4.1-flash-INT4` on top of [#61121](https://github.com/sgl-project/sglang/pull/61121) are in the description: at concurrency 40, TP1 with host placement reached about 99% of the output throughput of TP2 with device placement (993 vs. 1,007 tok/s). I'm still adding a GSM8K comparison, a same-TP throughput comparison and a run of the documented `tencent/Hy4-flash-FP8` example on main, and will mark the PR ready for review once those are complete.

If you're already planning host placement for Hy4-flash or have a different design in mind, I'd be happy to coordinate.

[https://github.com/zjc17](https://github.com/zjc17)

`[Test] hy4-flash: Cover FP8 Engram tables with per-row scales in the …`

`f81fb0e`

                              …host-mapping check

[https://github.com/zjc17](https://github.com/zjc17)

[zjc17](https://github.com/zjc17) marked this pull request as ready for review [December 24, 2026 10:27](#event-40562598634)

[https://github.com/zjc17](https://github.com/zjc17)

[zjc17](https://github.com/zjc17) requested review from [1am9trash](https://github.com/1am9trash), [HaiShaw](https://github.com/HaiShaw), [JustinTong0323](https://github.com/JustinTong0323), [kkHuang-amd](https://github.com/kkHuang-amd), [sogalin](https://github.com/sogalin), [wisclmy0611](https://github.com/wisclmy0611) and [zijiexia](https://github.com/zijiexia) as [code owners](https://github.com/sgl-project/sglang/blob/8448019c09c896c2eb57638d0fc9c4bb498339e6/.github/CODEOWNERS#L6) [December 24, 2026 10:27](#event-40562600169)

[https://github.com/apps/claude](https://github.com/apps/claude)

** [claude](https://github.com/apps/claude) Bot ** reviewed  [Dec 24, 2026](#pullrequestreview-6494782829)

[View reviewed changes](https://github.com/sgl-project/sglang/pull/61207/files/f81fb0e61532468d93d061e8239fa654af2d2947)

### claude Bot left a comment

        Copy link     Copy Markdown

## Claude Code Review

This pull request is from a fork — automated review is disabled. A repository maintainer can comment `@claude review` to run a one-time review.

[https://github.com/zjc17](https://github.com/zjc17)

### zjc17 commented Dec 24, 2026

        Copy link     Copy Markdown

 Author

Marked ready for review. Added GSM8K results, a same-TP speed comparison, and a run of the documented `tencent/Hy4-flash-FP8` example on main to the description. GSM8K scores are comparable across placements, though FP8 was tested at different TP sizes. At the same TP, performance is similar through concurrency 20, with host placement faster at 40 and 64.

cc [@BBuf](https://github.com/BBuf) given your recent work on Engram lookup paths. Happy to adjust anything.

### This branch has not been deployed

 No deployments

 This file contains hidden or bidirectional Unicode text that may be interpreted or compiled differently than what appears below. To review, open the file in an editor that reveals hidden Unicode characters. [Learn more about bidirectional Unicode characters](https://github.co/hiddenchars) [Show hidden characters](https://github.com/sgl-project/sglang/pull/{{ revealButtonHref }})

[Sign up for free](https://github.com/join?source=comment-repo) **to join this conversation on GitHub**. Already have an account? [Sign in to comment](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fsgl-project%2Fsglang%2Fpull%2F61207)

### Labels

[documentation](https://github.com/sgl-project/sglang/issues?q=state%3Aopen%20label%3Adocumentation)

### 1 participant

[https://github.com/zjc17](https://github.com/zjc17)

---
原文链接：https://github.com/sgl-project/sglang/pull/61207
