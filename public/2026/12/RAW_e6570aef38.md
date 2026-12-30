---
id: "RAW_e6570aef38"
title: "[缺陷修复][量化] 在 Ascend 950 上加载 DeepSeek V4 和 V4.1 E8M0 分块缩放因子，作者：wang2001-hust · Pull Request #29068 · vllm-project/vllm-ascend"
url: "https://github.com/vllm-project/vllm-ascend/pull/29068"
source: "vllm-ascend · Open PRs"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-28T19:33:25.000Z"
score: 80
read_time_min: 7
---

# [缺陷修复][量化] 在 Ascend 950 上加载 DeepSeek V4 和 V4.1 E8M0 分块缩放因子，作者：wang2001-hust · Pull Request #29068 · vllm-project/vllm-ascend

> 该 PR 修复了在 Ascend 950 上加载 DeepSeek V4 和 V4.1 E8M0 分块缩放因子的问题。

## 核心要点

- **在分片加载器运行前调整 DeepSeek dense 方案中的缩放因子。**：后处理器只读取 FP32 的指数位，因此将源字节放在该位置即可保留全部 256 种编码；编码 0 和 255 往返转换后保持不变，普通 FP32 输入则直接通过。
- **权重重新加载期间保留原始源数据，以支持元数据计数和实体化重放。**：在 WeightSwitch 分区过程中保留加载器，并使用参数名 `param`，以便重放时替换为实体化参数，避免缩放扩展和 O 投影重新打包后出现过期数据。
- **在 Direct 重新加载期间使用 vLLM 的 replace_parameter，将转换限制在原生 DeepSeek dense 分块缩放因子中。**：这样可将转换限制在 DeepSeek dense 分块缩放因子中，不影响 ModelSlim 和路由专家的缩放因子加载器，并确保字节在分片过程中得到正确处理。
- **全面的纯 CPU 测试覆盖了边缘情况、失败路径和重新加载场景。**：12 个 pytest 用例和 7 个子测试均通过；另一个独立测试框架在未修改的基线版本上复现了故障，并验证了 Direct 和 Layerwise 重新加载、TP 和嵌套分区，以及对 LoadPlan 回退、FP32、ModelSlim 和专家缩放因子的检查。

## 正文

[Skip to content](#start-of-content)

{{ message }}

[https://github.com/wang2001-hust](https://github.com/wang2001-hust)
### wang2001-hust commented Dec 28, 2026 • edited

        Copy link     Copy Markdown

 Contributor

### What this PR does / why we need it?

**Purpose.** On Ascend 950, a weight update can fail when `aclnnInplaceCopy` receives an NPU `float8_e8m0fnu` tensor and an FP32 destination. This happens with native `deepseek_v4_fp8` dense block scales. [VeOmni exports these scales as E8M0](https://github.com/ByteDance-Seed/VeOmni/blob/5c090d486e46473e16fe718cf4c81dfff4a019c8/veomni/models/transformers/deepseek_v41/checkpoint_tensor_converter.py#L564-L573) and [verl #9513](https://github.com/verl-project/verl/pull/9513) works around the copy in the training integration.

**Implementation.**

- Let the DeepSeek dense scheme adapt the scale before the existing shard loader runs. The post-processor only reads the FP32 exponent field, so placing the source byte there preserves all 256 codes. Codes 0 and 255 stage as +0 and +inf and round-trip unchanged. Plain FP32 inputs pass through.
- Keep the original source for Layerwise meta counting and convert on materialized replay. Preserve the loader through WeightSwitch partitioning and use the argument name `param` so replay can substitute the materialized parameter.
- Use vLLM's `replace_parameter` during Direct reload. A loader-only fix left stale data at the captured address after scale expansion and O-projection repacking.

**Architecture.** [vLLM #65256](https://github.com/vllm-project/vllm/pull/65256) and [#26535](https://github.com/vllm-project/vllm-ascend/pull/26535) preserve bytes between one-byte containers. The FP32 destination falls outside that condition. [#28289](https://github.com/vllm-project/vllm-ascend/pull/28289) deals with ModelSlim's uint8 group-scale path. This change keeps the conversion local to native DeepSeek dense block scales and leaves ModelSlim and routed-expert scale loaders unchanged.

### Does this PR introduce any user-facing change?

Yes — release_notes/fragments/29068.yaml

### How was this patch tested?

- **CPU only.** 12 pytest cases and 7 subtests passed with PyTorch 2.13.0+cpu and [vLLM 1bb2b813](https://github.com/vllm-project/vllm/tree/1bb2b81397493e7f94f678392d748780b5377398). The Windows host lacks a full vLLM installation. I used an isolated import harness outside this patch with real CPU/meta tensors and vLLM reload code, skipped conftest, and mocked hardware and distributed dependencies.
- The two new tests reproduced four failures on the unmodified baseline. A separate CPU harness simulated the rejected copy and passed 36 two-update scenarios, including Direct and Layerwise reloads, TP and nested partitions, plus checks for LoadPlan fallback, FP32, ModelSlim and expert scales.
- Ruff lint and format, codespell, typos, repository Python checks and `git diff --check` passed. The full `bash format.sh ci` run stalled during Go setup for actionlint.
- No NPU, IPC transport, graph replay, performance or model accuracy tests were run. The CPU checks cover storage addresses and contents across updates.

Focused tests for a configured repository environment

                              TORCH_DEVICE_BACKEND_AUTOLOAD=0 pytest -q \
  tests/ut/quantization/methods/w8a8/test_w8a8_mxfp8.py \
  tests/ut/quantization/test_method_adapters.py::test_mx_scale_weight_loader_preserves_group_phase \
  -k 'DSLinearMethod or DSMXFP8OProjLayout or test_mx_scale_weight_loader_preserves_group_phase'

### Checklist

#### Testing

- **Boundary / edge-case coverage** includes 0, 255, nonzero ranks and repeated reloads.
- **Regression test** reproduced the failure on the unmodified baseline.
- **Error / failure path coverage** includes a simulated rejected copy and a malformed shape in the CPU harness.
- **Meaningful & reliable tests** compare values, layouts and storage addresses.
- **Performance impact** has not been benchmarked.

[wang2001-hust](https://github.com/wang2001-hust) added 2 commits [December 28, 2026 19:31](#commits-pushed-82024e7)

[https://github.com/wang2001-hust](https://github.com/wang2001-hust)

`fix: load DeepSeek FP8 block scales from E8M0 tensors`

`82024e7`

                              Stage the exponent bits in FP32 before sharding materialized dense scales. Keep the original source during meta counting and preserve captured weight and scale storage during direct reloads.

Signed-off-by: wyz2001 <2929720893@qq.com>

[https://github.com/wang2001-hust](https://github.com/wang2001-hust)

`docs: add release note for DeepSeek block scale reloads`

`7e55afc`

                              Signed-off-by: wyz2001 <2929720893@qq.com>

[https://github.com/wang2001-hust](https://github.com/wang2001-hust)

[wang2001-hust](https://github.com/wang2001-hust) requested review from [Tflowers-0129](https://github.com/Tflowers-0129), [kunpengW-code](https://github.com/kunpengW-code), [lcfenglinwan](https://github.com/lcfenglinwan) and [wenjun91](https://github.com/wenjun91) as [code owners](https://github.com/vllm-project/vllm-ascend/blob/fdf678e7e93252dc9f607a02f6915f04956b6215/.github/CODEOWNERS#L206) [December 28, 2026 11:33](#event-40977254340)

[https://github.com/apps/github-actions](https://github.com/apps/github-actions) [github-actions](https://github.com/apps/github-actions) Bot added [module:quantization](https://github.com/vllm-project/vllm-ascend/issues?q=state%3Aopen%20label%3Amodule%3Aquantization) [module:tests](https://github.com/vllm-project/vllm-ascend/issues?q=state%3Aopen%20label%3Amodule%3Atests) labels [Dec 28, 2026](#event-40977282871)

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

Tip

## 💡 Consider Linking a Related Issue or RFC

Your PR title contains the **[BugFix]** tag, indicating a bug fix or new feature.

Linking a related issue or RFC in the PR description is **strongly encouraged** — it gives reviewers helpful context and speeds up the review. You can use any of these keywords:

- `Fixes # `
- `Closes # `
- `Resolves # `
- `Refs # ` (for RFCs)

🙏 Thanks for helping us keep the project well-organized!

[https://github.com/wang2001-hust](https://github.com/wang2001-hust)

[wang2001-hust](https://github.com/wang2001-hust) requested review from [freyfwt](https://github.com/freyfwt), [wangxiyuan](https://github.com/wangxiyuan), [weijinqian0](https://github.com/weijinqian0) and [zhenwenqi2024](https://github.com/zhenwenqi2024) as [code owners](https://github.com/vllm-project/vllm-ascend/blob/fdf678e7e93252dc9f607a02f6915f04956b6215/.github/CODEOWNERS#L335) [December 28, 2026 11:34](#event-40977361692)

[https://github.com/apps/gemini-code-assist](https://github.com/apps/gemini-code-assist)

** [gemini-code-assist](https://github.com/apps/gemini-code-assist) Bot ** reviewed  [Dec 28, 2026](#pullrequestreview-6529802398)

[View reviewed changes](https://github.com/vllm-project/vllm-ascend/pull/29068/files/7e55afc1954bd7e3dda67a7d60757347b81c2ba7)

### gemini-code-assist Bot left a comment

        Copy link     Copy Markdown

 Contributor

## Code Review

This pull request adds support for block scale reloading and sharding under the deepseek_v4_fp8 quantization scheme, along with corresponding unit tests. It updates weight creation and loading mechanisms to handle cases where checkpoint dtypes are adapted before sharding, specifically by introducing a _shard_weight_loader attribute. Feedback on the changes suggests safeguarding against potential AttributeError exceptions by using getattr with a fallback to default_weight_loader when invoking _shard_weight_loader on parameters.

 [vllm_ascend/quantization/methods/w8a8/w8a8_mxfp8.py](https://github.com/vllm-project/vllm-ascend/pull/29068/files/7e55afc1954bd7e3dda67a7d60757347b81c2ba7#diff-d0a10c9bcb818c84088ded2ab8cec257e2fc38426a1cf4ac689c5014426d60ef)

                              Comment on lines  +961  to  +968

 @staticmethod

 def _load_block_scale(param, loaded_weight, *args, **kwargs):

 # TODO: Remove this staging step once aclnnInplaceCopy supports

 # E8M0 -> FP32 device copies. Only the exponent is consumed below:

 # bytes 0 and 255 stage as +0 and +inf and round-trip unchanged.

 if not param.is_meta and param.dtype == torch.float32 and loaded_weight.dtype == torch.float8_e8m0fnu:

 loaded_weight = (loaded_weight.view(torch.uint8).to(torch.int32) << 23).view(torch.float32)

 return param._shard_weight_loader(param, loaded_weight, *args, **kwargs)

### gemini-code-assist Bot Dec 28, 2026

        Copy link     Copy Markdown

 Contributor

[https://camo.githubusercontent.com/f9141739e81c5065c5f99ee945037104c1ba6def9f166570e17368344f990bdd/68747470733a2f2f7777772e677374617469632e636f6d2f636f64657265766965776167656e742f686967682d7072696f726974792e737667](https://camo.githubusercontent.com/f9141739e81c5065c5f99ee945037104c1ba6def9f166570e17368344f990bdd/68747470733a2f2f7777772e677374617469632e636f6d2f636f64657265766965776167656e742f686967682d7072696f726974792e737667)

If `_shard_weight_loader` is missing on `param` (e.g., due to serialization, deepcopy, or if it was not initialized via `method_adapters.py`), calling `param._shard_weight_loader` will raise an `AttributeError`. It is safer to use `getattr(param, '_shard_weight_loader', None)` and fall back to `default_weight_loader` if it is missing.

                                  @staticmethod
    def _load_block_scale(param, loaded_weight, *args, **kwargs):
        # TODO: Remove this staging step once aclnnInplaceCopy supports
        # E8M0 -> FP32 device copies. Only the exponent is consumed below:
        # bytes 0 and 255 stage as +0 and +inf and round-trip unchanged.
        if not param.is_meta and param.dtype == torch.float32 and loaded_weight.dtype == torch.float8_e8m0fnu:
            loaded_weight = (loaded_weight.view(torch.uint8).to(torch.int32) << 23).view(torch.float32)
        shard_loader = getattr(param, '_shard_weight_loader', None)
        if shard_loader is None:
            from vllm.model_executor.model_loader.weight_utils import default_weight_loader
            shard_loader = default_weight_loader
        return shard_loader(param, loaded_weight, *args, **kwargs)

[https://github.com/wang2001-hust](https://github.com/wang2001-hust)

[wang2001-hust](https://github.com/wang2001-hust) marked this pull request as draft [December 28, 2026 12:09](#event-40980502424)

### This branch has not been deployed

 No deployments

 This file contains hidden or bidirectional Unicode text that may be interpreted or compiled differently than what appears below. To review, open the file in an editor that reveals hidden Unicode characters. [Learn more about bidirectional Unicode characters](https://github.co/hiddenchars) [Show hidden characters](https://github.com/vllm-project/vllm-ascend/pull/{{ revealButtonHref }})

[Sign up for free](https://github.com/join?source=comment-repo) **to join this conversation on GitHub**. Already have an account? [Sign in to comment](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fvllm-project%2Fvllm-ascend%2Fpull%2F29068)

### Labels

[module:quantization](https://github.com/vllm-project/vllm-ascend/issues?q=state%3Aopen%20label%3Amodule%3Aquantization) [module:tests](https://github.com/vllm-project/vllm-ascend/issues?q=state%3Aopen%20label%3Amodule%3Atests)

### 1 participant

[https://github.com/wang2001-hust](https://github.com/wang2001-hust)

---
原文链接：https://github.com/vllm-project/vllm-ascend/pull/29068
