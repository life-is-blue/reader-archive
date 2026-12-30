---
id: "RAW_fbc93e7120"
title: "[性能][Qwen4Exp] 融合 INT8/FP8 QSA Indexer 查询准备与 4:1 键分组压缩 · dypforever 提交的 Pull Request #29078 · vllm-project/vllm-ascend"
url: "https://github.com/vllm-project/vllm-ascend/pull/29078"
source: "vllm-ascend · Open PRs"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-28T20:21:45.000Z"
score: 80
read_time_min: 6
---

# [性能][Qwen4Exp] 融合 INT8/FP8 QSA Indexer 查询准备与 4:1 键分组压缩 · dypforever 提交的 Pull Request #29078 · vllm-project/vllm-ascend

> vLLM-Ascend 的一项 PR 将 Qwen4 QSA Indexer 查询准备和 4:1 键分组压缩融合进两个小于 48 KB 的 Triton 内核；据报告，在 Atlas A3 上，8K 预填充每层可节省约 250-320 µs，MTP3 解码每步可节省约 0.35 ms。

## 核心要点

- **两个融合的 Triton 内核取代四个独立的 Indexer 内核调用，降低了内核启动和冗余遍历开销。**：QLIv2 查询路径将 RMSNorm、部分 NeoX MRoPE、INT8 C8/FP8 E4M3 量化、head padding 和分数权重初始化合并进一个 BM=4 双缓冲内核（8K 时为 188 µs）；键路径则融合 4:1 均值池化、归一化、RoPE、分页式压缩键写入和环形缓冲区尾部状态提交（8K 时为 79 µs），将四次 norm/rope/quant/compress/ring-commit 内核调用精简为两次。
- **作者报告，在 Atlas A3 上使用 Qwen4-35B-A3B INT8 C8 时，每层和每步都取得了可测量的性能提升。**：8K 预填充块每层可节省约 250-320 µs；对于 10 个 QSA 层，每个 8K 块总计约节省 2.5-3.2 ms。MTP3 解码在 cc=38..54 时每步可节省约 0.35 ms。这些数字来自 PR 描述中的作者报告，并非独立基准测试结果。
- **零拷贝支持使内核可以直接读取合并 QKV 与 Indexer 投影中的步长切片。**：AscendQSAIndexer.supports_fused_raw_qk 支持 stride(-1) == 1 的切片；当投影合并时，这样就无需额外拷贝。独立的 index_qk_proj 层仍可加速，但不使用这种融合。
- **精度与布局验证在主要输出上达到逐位精确，只有压缩缓存允许误差不超过一个编码步长。**：单卡 NPU 测试套件覆盖 2 和 4 个 index query heads、小批量/解码批次和分块预填充批次，以及连续投影与零拷贝切片投影；qli_out、compressor_state_cache 和 rope_position_cache 均完全匹配，compressed_cache 的误差不超过 1 个 INT8 编码步长。
- **尚未解决的审查意见针对的是遗漏的编译期优化，而非正确性问题。**：Gemini 代码辅助机器人指出，_compress_and_commit_idx_k_work_item 将传给 _mrope_cos_sin_scalar 的 SINGLE_AXIS 参数硬编码为 False；传入已有的 tl.constexpr 参数后，Triton 就能在编译期静态消除未使用的分支以及 clamp/比较操作。

## 正文

[Skip to content](#start-of-content)

{{ message }}

[https://github.com/dypforever](https://github.com/dypforever)
### dypforever commented Dec 28, 2026

        Copy link     Copy Markdown

 Contributor

## Summary

Fuse Qwen4Exp (`Qwen4-35B-A3B`) / `Qwen3.8-Flash-Next` QSA **Indexer `QLIv2` query preparation and 4:1 `K` group compression + ring-tail state commit** into two `- **`qsa_c8_qli_query.py` (`_qsa_qli_query_kernel`)**: Fuses Indexer `Q` RMSNorm + BF16 partial NeoX MRoPE, symmetric INT8 C8 / FP8 E4M3 quantization, and `QLIv2` head padding + `1 / sqrt(128)` score-weight initialization in a single `BM = 4` double-buffered kernel (`188 µs` at 8K), replacing `triton_qsa_rmsnorm_mrope` + `prepare_qli_query`.
- **`qsa_c8_idx_k_compress.py` (`_qsa_idx_k_compress_kernel` + `try_qsa_indexer_prepare`)**: Fuses 4:1 raw-key mean pooling (including cross-chunk `compressor_state_cache` ring reads on `work_in_request == 0`), RMSNorm, MRoPE, INT8 C8 (`[P, 32, 1, 132]`) / FP8 paged compressed-key writes, and `tl.debug_barrier()`-guarded ring-tail state + RoPE position commits (`79 µs` at 8K with `BG_K = 8` on prefill and `BG_K = 1` per-request parallel dispatch on decode), replacing `qsa_compress_groups_with_ratio`, `store_qsa_c8_rows`, and `qsa_store_key_position_rows`.
- **Zero-copy merged-projection support**: Accepts strided slices (`stride(-1) == 1`) directly from merged `QKV + Indexer` projections via `AscendQSAIndexer.supports_fused_raw_qk`, while also accelerating standalone `index_qk_proj` layers out-of-the-box.

### Performance Impact (Atlas A3, `Qwen4-35B-A3B` INT8 C8)

- **8K Prefill Chunk**: Saves **`~250–320 µs / layer`** (`~2.5–3.2 ms` per 8K chunk across 10 QSA layers).
- **MTP3 Decode (`cc=38..54`)**: Saves **`~0.35 ms / step`** by collapsing 4 separate Indexer norm/rope/quant/compress/ring-commit launches into 2 lightweight kernels.

### Validation

- Single-card NPU accuracy & layout suite (`tests/ut/ops/test_triton_layout.py`, `tests/e2e/nightly/single_node/ops/singlecard_ops/triton/test_qwen4_exp_c8.py`): `100%` pass (`bit-exact` on `qli_out`, `compressor_state_cache`, and `rope_position_cache`; `

[https://github.com/dypforever](https://github.com/dypforever)

[dypforever](https://github.com/dypforever) requested review from [ShyRa1n](https://github.com/ShyRa1n), [ZT-AIA](https://github.com/ZT-AIA) and [yiz-liu](https://github.com/yiz-liu) as [code owners](https://github.com/vllm-project/vllm-ascend/blob/cbb865969f9399e99e1f91417d2952abb48d6d70/.github/CODEOWNERS#L181) [December 28, 2026 12:21](#event-40981711711)

![](https://github.githubassets.com/images/gravatars/gravatar-user-420.png)

`[Performance][Qwen4Exp] Fuse INT8/FP8 QSA Indexer QLI query preparati…`

`9afc906`

                              …on and 4:1 key group compression

[https://github.com/dypforever](https://github.com/dypforever)

[dypforever](https://github.com/dypforever) [force-pushed](https://github.com/vllm-project/vllm-ascend/compare/16e6cd8527f130960a15c98ff15a3ac46fbe0a0f..9afc906be6d437998c42f550ab8e3390dcb0cd1f) the   perf/qwen4-exp-c8-qsa-indexer-fusion   branch from [`16e6cd8`](https://github.com/vllm-project/vllm-ascend/commit/16e6cd8527f130960a15c98ff15a3ac46fbe0a0f) to [`9afc906`](https://github.com/vllm-project/vllm-ascend/commit/9afc906be6d437998c42f550ab8e3390dcb0cd1f) [Compare](https://github.com/vllm-project/vllm-ascend/compare/16e6cd8527f130960a15c98ff15a3ac46fbe0a0f..9afc906be6d437998c42f550ab8e3390dcb0cd1f) [December 28, 2026 12:21](#event-40981719364)

[https://github.com/dypforever](https://github.com/dypforever)

[dypforever](https://github.com/dypforever) requested review from [freyfwt](https://github.com/freyfwt), [wangxiyuan](https://github.com/wangxiyuan), [weijinqian0](https://github.com/weijinqian0) and [zhenwenqi2024](https://github.com/zhenwenqi2024) as [code owners](https://github.com/vllm-project/vllm-ascend/blob/cbb865969f9399e99e1f91417d2952abb48d6d70/.github/CODEOWNERS#L335) [December 28, 2026 12:21](#event-40981719605)

[https://github.com/apps/gemini-code-assist](https://github.com/apps/gemini-code-assist)

** [gemini-code-assist](https://github.com/apps/gemini-code-assist) Bot ** reviewed  [Dec 28, 2026](#pullrequestreview-6530299465)

[View reviewed changes](https://github.com/vllm-project/vllm-ascend/pull/29078/files/9afc906be6d437998c42f550ab8e3390dcb0cd1f)

### gemini-code-assist Bot left a comment

        Copy link     Copy Markdown

 Contributor

## Code Review

This pull request introduces fused Triton kernels for Qwen4 QSA Indexer preparation, fusing QLIv2 query RMSNorm, MRoPE, and quantization, alongside Indexer K 4:1 group compression and ring-tail commits. These optimizations are integrated into the AscendQSAIndexer pipeline to bypass redundant quantization and compression passes when eligible. Feedback is provided to pass the SINGLE_AXIS constexpr parameter instead of hardcoding False in _compress_and_commit_idx_k_work_item, allowing the Triton compiler to statically optimize away unused branches.

 [vllm_ascend/ops/triton/qwen4_exp/qsa_c8_idx_k_compress.py](https://github.com/vllm-project/vllm-ascend/pull/29078/files/9afc906be6d437998c42f550ab8e3390dcb0cd1f#diff-326de64c3296a122749519d0d3369d4be44e0c244868afa6c41e8b702920a2d0)

                              Comment on lines  +171  to  +173

 kc1, ks1 = _mrope_cos_sin_scalar(

 p0, p1, p2, cos_sin_ptr, rotary_rows, rotary_stride, HALF_ROPE, False

 )

### gemini-code-assist Bot Dec 28, 2026

        Copy link     Copy Markdown

 Contributor

[https://camo.githubusercontent.com/f9141739e81c5065c5f99ee945037104c1ba6def9f166570e17368344f990bdd/68747470733a2f2f7777772e677374617469632e636f6d2f636f64657265766965776167656e742f686967682d7072696f726974792e737667](https://camo.githubusercontent.com/f9141739e81c5065c5f99ee945037104c1ba6def9f166570e17368344f990bdd/68747470733a2f2f7777772e677374617469632e636f6d2f636f64657265766965776167656e742f686967682d7072696f726974792e737667)

In `_compress_and_commit_idx_k_work_item`, `False` is hardcoded as the `SINGLE_AXIS` argument to `_mrope_cos_sin_scalar`. Since `SINGLE_AXIS` is already a `tl.constexpr` parameter of the outer function, passing `SINGLE_AXIS` instead of `False` allows the Triton compiler to statically optimize away the unused branches and redundant clamp/comparison operations when `SINGLE_AXIS` is `True`.

Suggested change

kc1, ks1 = _mrope_cos_sin_scalar(

p0, p1, p2, cos_sin_ptr, rotary_rows, rotary_stride, HALF_ROPE, False

)

kc1, ks1 = _mrope_cos_sin_scalar(

p0, p1, p2, cos_sin_ptr, rotary_rows, rotary_stride, HALF_ROPE, SINGLE_AXIS

)

References- Focus review on NPU-specific correctness and performance, including optimizing hot paths and avoiding unnecessary operations. ([link](https://github.com/vllm-project/vllm-ascend/blob/main/.gemini/styleguide.md))

[https://github.com/apps/github-actions](https://github.com/apps/github-actions)

### github-actions Bot commented Dec 28, 2026

        Copy link     Copy Markdown

 Contributor

👋 Hi! Thank you for contributing to **vLLM Ascend**. Keep PRs focused, include unit/E2E tests, and fill in the PR description.

                              Local lint & test guides: [Contributing](https://docs.vllm.ai/projects/ascend/zh-cn/latest/developer_guide/contribution/index.html) · [Testing](https://docs.vllm.ai/projects/ascend/zh-cn/latest/developer_guide/contribution/testing.html) · [Slash Commands](https://docs.vllm.ai/projects/ascend/en/latest/community/slash-commands.html)

Important

**✨ How to trigger CI**

- CI runs automatically when you open or reopen a PR.
- **Pushing new commits does not re-run E2E.** Comment `/ci run` after pushing so `ci-gate` can pass.

Important

**🤖 How to use AI Review**

- Ask a maintainer to add the `ai-review` label, then post **`/review`** as a new PR comment to start your first review.
- After you push fixes or reply to findings, post **`/review`** again to request another round.
- For more details, expand **AI Review — Detailed usage and examples** below.

### Common PR Commands (PR author or triage+)

CommandRequired LabelWhat it does

`/ci run``ready-precise` / `main2main` *(for E2E tests)*Run PR CI gate on the latest commit (unlabeled runs `pre-commit` + `unit-test` only)

`/ci rerun`—Retry only failed CI jobs on the latest commit

`/ci cancel`—Cancel in-flight CI runs on this PR

`/ci e2e ``ready-precise` / `main2main`Run selected PR E2E test files

`/image build [target]`
`/image nightly [target]``image-build`Build-only release / nightly Docker image verification

`/review [focus]``ai-review`Start or continue an AI review

`/review waive  ``ai-review`Waive findings without using a review round

`/pr cherry-pick `—Backport this PR onto a release branch

AI Review — Detailed usage and examplesAll `/review` commands require the `ai-review` label. Anyone with **triage+** access can apply it. Adding the label alone does not start a review.

The first round covers the full PR. Follow the links in the summary to inspect findings and reply in their threads. To review your fixes and replies, post a new `/review` comment in the **Conversation** tab.

CommandWhat it doesWho can use it

`/review [focus]`Start a review or check changes and replies since the last round.PR author or triage+

`/review waive  `Waive one or all open findings without using a round.PR author or triage+

`/review restart [focus]`Start a new session at Round 1. Previous comments stay visible.Triage+

`/review clean`Delete AI Review comments and threads, including human replies.Triage+

`/review stop`Remove `ai-review` and `ai-review-passed` to disable AI Review. Existing comments stay visible. Running jobs are not canceled.Triage+

**Request a focused review**

Name an area to check, as in `/review check error handling`, or ask a specific question.

```
/review Does the new implementation support 310P?
```

**Waive multiple findings with different reasons**

```
/review waive
F001 The caller already validates inputs.
F004 This version is unsupported.
```

[AI Review guide](https://docs.vllm.ai/projects/ascend/en/latest/community/ai-review.html)

More commands (triage+ / maintainers) & PR label reference
#### Maintainer & Triage+ Commands

CommandRequired LabelWhoWhat it does

`/review restart [focus]`
`/review clean` / `/review stop``ai-review`triage+Restart AI Review, delete AI comments, or disable AI Review

`/ci nightly` / `/ci weekly` / `/ci presmoke`—triage+Run large-scale regression or pre-merge smoke suites

`/ci download`—triage+Download PR-added models/datasets into CI caches

`/ci ignore-owner [paths...]`
`/ci ignore-owner clear`—write+Waive or restore CODEOWNERS approval gate

`/ci skip [revoke]``skip_ci` *(for skip)*write+Grant or revoke the CI waiver for an eligible `[Revert]` PR

`/pr revert`—Author / triage+Create a revert PR for a merged PR

#### PR Labels

LabelPurpose

`ready-precise`Authorize precision-recommended NPU E2E subset

`main2main`Authorize full suite against verified vLLM main + release tag

`first-time-contributor`Offer guidance to a first-time contributor, including on draft PRs

`fast-track`Review first when selected tests pass for an experienced contributor or a head commit made after the latest review by another person

`skip_ci`Authorize `/ci skip` on eligible `[Revert]` PRs (label and command by write+)

`image-build`Authorize `/image build` and `/image nightly` (passive label)

`ai-review`Authorize `/review` commands (passive label)

Auto-applied path labels (`documentation`, `recipe`, `ci/build`, `module:*`) are informational only.

[https://github.com/apps/github-actions](https://github.com/apps/github-actions) [github-actions](https://github.com/apps/github-actions) Bot added [documentation](https://github.com/vllm-project/vllm-ascend/issues?q=state%3Aopen%20label%3Adocumentation) [module:ops](https://github.com/vllm-project/vllm-ascend/issues?q=state%3Aopen%20label%3Amodule%3Aops) [module:tests](https://github.com/vllm-project/vllm-ascend/issues?q=state%3Aopen%20label%3Amodule%3Atests) labels [Dec 28, 2026](#event-40982253822)

### This branch has not been deployed

 No deployments

 This file contains hidden or bidirectional Unicode text that may be interpreted or compiled differently than what appears below. To review, open the file in an editor that reveals hidden Unicode characters. [Learn more about bidirectional Unicode characters](https://github.co/hiddenchars) [Show hidden characters](https://github.com/vllm-project/vllm-ascend/pull/{{ revealButtonHref }})

[Sign up for free](https://github.com/join?source=comment-repo) **to join this conversation on GitHub**. Already have an account? [Sign in to comment](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fvllm-project%2Fvllm-ascend%2Fpull%2F29078)

### Labels

[documentation](https://github.com/vllm-project/vllm-ascend/issues?q=state%3Aopen%20label%3Adocumentation) [module:ops](https://github.com/vllm-project/vllm-ascend/issues?q=state%3Aopen%20label%3Amodule%3Aops) [module:tests](https://github.com/vllm-project/vllm-ascend/issues?q=state%3Aopen%20label%3Amodule%3Atests)

### 1 participant

[https://github.com/dypforever](https://github.com/dypforever)

---
原文链接：https://github.com/vllm-project/vllm-ascend/pull/29078
