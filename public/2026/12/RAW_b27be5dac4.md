---
id: "RAW_b27be5dac4"
title: "[BugFix][权重重载] 修复 wang2001-hust 在 Ascend 950 上的 E8M0 scale 物化问题 · vllm-project/vllm-ascend 拉取请求 #29066"
url: "https://github.com/vllm-project/vllm-ascend/pull/29066"
source: "vllm-ascend · Open PRs"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-28T19:32:01.000Z"
score: 80
read_time_min: 7
---

# [BugFix][权重重载] 修复 wang2001-hust 在 Ascend 950 上的 E8M0 scale 物化问题 · vllm-project/vllm-ascend 拉取请求 #29066

> 通过在 reload.meta.materialize_meta_tensor 外添加 worker 包装器，并通过 uint8 视图将分配内存清零，修复 Ascend 950 上 E8M0 scale 物化错误。

## 核心要点

- **Ascend 950 上的 E8M0 scale 物化会触发 aclnInplaceZero 错误，影响以 uint8 格式存储的原生 DeepSeek MXFP4 专家 scale。**：重载例程无法清零 NPU 上 E8M0 的跨步分配内存，因此会触发 EZ1001 错误；这些 scale 以 uint8 格式存储，所以逐层测试不会触发该故障。
- **在 reload.meta.materialize_meta_tensor 外安装 worker 包装器，通过 uint8 视图将 E8M0 分配内存清零，在清除逻辑元素的同时保留张量元数据。**：该包装器增加一次仅针对 NPU 的清零步骤，通过字节视图写入 0x00，同时保持大小、步幅、子类和加载器属性不变；CPU 和其他数据类型则交由原函数处理。
- **改动范围仅限 vLLM 的 reload.meta.materialize_meta_tensor 函数，不涉及面向用户的 API，也不会影响推理性能。**：修复仅修改重载模块，并添加一个临时包装器；待 NPU 支持清零操作，或 vLLM 提供兼容的初始化方式后，即可移除该包装器。填充重置、虚拟初始化、专家列表和路由表等其他组件均不受影响。
- **测试包括 PyTorch 2.13.0 上的 CPU 单元测试、针对 Ascend 950 部分加载的新回归测试，并确认 lint、codespell、mypy 和 git diff 检查均通过。**：作者运行了两轮单元测试修订，添加了端到端回归测试，并确保所有静态分析工具通过，验证补丁有效且不会影响性能。

## 正文

[Skip to content](#start-of-content)

{{ message }}

[https://github.com/wang2001-hust](https://github.com/wang2001-hust)
### wang2001-hust commented Dec 28, 2026 • edited

        Copy link     Copy Markdown

 Contributor

### What this PR does / why we need it?

**Problem.** On Ascend 950, layerwise reload can fail with `aclnnInplaceZero` error `EZ1001` before the loader writes checkpoint data. This affects [native DeepSeek MXFP4 expert scales](https://github.com/vllm-project/vllm-ascend/blob/579dfbb8d9c6dff85edd16686a4761b4b80808d7/vllm_ascend/quantization/methods/w4a8/w4a8_mxfp4.py#L616-L637) registered as `torch.float8_e8m0fnu`. The Qwen3.5 cases in [#22941](https://github.com/vllm-project/vllm-ascend/pull/22941) and [#26827](https://github.com/vllm-project/vllm-ascend/pull/26827) store those scale codes as `uint8`, so their layerwise tests do not exercise this failure. See also the limitation in [#29040](https://github.com/vllm-project/vllm-ascend/pull/29040) and the [downstream workaround in verl #9513](https://github.com/verl-project/verl/blob/99b2a54768968cf27cd20c9645dc9f248a860070/verl/workers/rollout/vllm/patch/npu_patch.py#L611-L633).

**Fix.** Install a worker wrapper once around `reload.meta.materialize_meta_tensor`. For E8M0 targeting an NPU, zero the strided allocation through a `uint8` view. This writes the same `0x00` code as CPU PyTorch while preserving size, stride, parameter subclass and loader attributes. CPU staging and other dtypes use the original function.

**Scope.** [vLLM](https://github.com/vllm-project/vllm/blob/d9a012ef08a272d9cb62c793595ba57f7a164a43/vllm/model_executor/model_loader/reload/meta.py#L49-L62) zeroes the allocation before returning it to callers. The byte view shares storage and adds no inference-time work. This leaves Direct padding resets, dummy initialization, expert lists and routing tables unchanged. Remove the wrapper when torch_npu/CANN supports E8M0 zeroing or vLLM provides compatible initialization.

### Does this PR introduce any user-facing change?

Yes — `release_notes/fragments/29066.yaml`

### How was this patch tested?

- **CPU only**, PyTorch 2.13.0. Both tests in `tests/ut/patch/worker/test_patch_reload_meta.py` passed on vLLM main `d9a012ef` and the Ascend CI pin `15ed2a49` (2 passed per revision). The Windows host lacks a full vLLM installation. An isolated harness loaded the real reload modules, stubbed unrelated imports and ran `pytest -q --noconftest --import-mode=importlib tests/ut/patch/worker/test_patch_reload_meta.py`.
- Unpatched Layerwise hit the simulated EZ1001. With the patch, two reload cycles passed, including a partial write and reuse of the original parameter. Extra CPU checks covered scalar, empty and strided tensors, verl's MXFP4 helper without its own workaround, and the online-quantization caller with dummy initialization stubbed.
- Added `tests/e2e/pull_request/one_card/rlhf/state_transitions/test_e8m0_reload_a5.py` for a partial load on Ascend 950. **No NPU test was run.**
- Ruff, codespell, typos, mypy and `git diff --check` passed for the changed files. Full `bash format.sh ci` remains pending on Linux. The Windows run hit Go setup, shell tool and resource issues. The serial changed-file run skipped actionlint, Gitleaks and the logger hook. The equivalent logger scan passed separately.

### Checklist

#### Testing

- **Boundary / edge-case coverage** includes transposed strides, empty CPU staging and repeated installation.
- **Regression test** checks the dtype passed to the zero operator.
- **Error / failure path coverage** includes simulated E8M0 rejection.
- **Meaningful & reliable tests** check bytes, layout and loader metadata.
- **Performance impact** No performance claim.

[wang2001-hust](https://github.com/wang2001-hust) added 2 commits [December 28, 2026 19:29](#commits-pushed-dde1fef)

[https://github.com/wang2001-hust](https://github.com/wang2001-hust)

`fix: zero E8M0 scales through a byte view during NPU reload`

`dde1fef`

                              Ascend 950 rejects E8M0 zero_ during meta tensor materialization. Keep vLLM's strided allocation and parameter attributes while clearing logical elements through a uint8 view. Delegate CPU staging and other dtypes to vLLM.

CPU tests exercise the unsupported operator, metadata and repeated installation. Add an A5 partial-load regression for hardware coverage.

Signed-off-by: wyz2001 <2929720893@qq.com>

[https://github.com/wang2001-hust](https://github.com/wang2001-hust)

`docs: add E8M0 reload release note for vllm-project#29066`

`2ae077e`

                              Signed-off-by: wyz2001 <2929720893@qq.com>

[https://github.com/wang2001-hust](https://github.com/wang2001-hust)

[wang2001-hust](https://github.com/wang2001-hust) requested review from [wenjun91](https://github.com/wenjun91), [wxsIcey](https://github.com/wxsIcey) and [zhangxinyuehfad](https://github.com/zhangxinyuehfad) as [code owners](https://github.com/vllm-project/vllm-ascend/blob/fdf678e7e93252dc9f607a02f6915f04956b6215/.github/CODEOWNERS#L341) [December 28, 2026 11:32](#event-40977125215)

[https://github.com/apps/github-actions](https://github.com/apps/github-actions) [github-actions](https://github.com/apps/github-actions) Bot added the [module:tests](https://github.com/vllm-project/vllm-ascend/issues?q=state%3Aopen%20label%3Amodule%3Atests) label [Dec 28, 2026](#event-40977151446)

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

[wang2001-hust](https://github.com/wang2001-hust) requested review from [freyfwt](https://github.com/freyfwt), [wangxiyuan](https://github.com/wangxiyuan), [weijinqian0](https://github.com/weijinqian0) and [zhenwenqi2024](https://github.com/zhenwenqi2024) as [code owners](https://github.com/vllm-project/vllm-ascend/blob/fdf678e7e93252dc9f607a02f6915f04956b6215/.github/CODEOWNERS#L335) [December 28, 2026 11:32](#event-40977203293)

[https://github.com/apps/gemini-code-assist](https://github.com/apps/gemini-code-assist)

** [gemini-code-assist](https://github.com/apps/gemini-code-assist) Bot ** reviewed  [Dec 28, 2026](#pullrequestreview-6529783013)

[View reviewed changes](https://github.com/vllm-project/vllm-ascend/pull/29066/files/2ae077e55cc45fbd5f5331e64d88312932a3faba)

### gemini-code-assist Bot left a comment

        Copy link     Copy Markdown

 Contributor

## Code Review

This pull request introduces a patch (`patch_reload_meta.py`) to work around an Ascend 950 limitation where `aclnnInplaceZero` rejects `E8M0` `zero_()` operations during reload. The patch zeroes the allocation using a `uint8` view for `E8M0` tensors on NPU, and corresponding unit tests have been added. The review feedback suggests two important improvements: defensively checking for the existence of `torch.float8_e8m0fnu` to avoid `AttributeError` on older PyTorch versions, and preserving the `requires_grad` attribute from the original tensor instead of hardcoding it to `False`.

 [vllm_ascend/patch/worker/patch_reload_meta.py](https://github.com/vllm-project/vllm-ascend/pull/29066/files/2ae077e55cc45fbd5f5331e64d88312932a3faba#diff-1f96db589f288e3cb5f508ff360735acf91a03ed629a302216cea324b4e74870)

                              Comment on lines  +18  to  +19

 if meta_tensor.dtype != torch.float8_e8m0fnu or torch.get_default_device().type != "npu":

 return original(meta_tensor)

### gemini-code-assist Bot Dec 28, 2026

        Copy link     Copy Markdown

 Contributor

[https://camo.githubusercontent.com/f9141739e81c5065c5f99ee945037104c1ba6def9f166570e17368344f990bdd/68747470733a2f2f7777772e677374617469632e636f6d2f636f64657265766965776167656e742f686967682d7072696f726974792e737667](https://camo.githubusercontent.com/f9141739e81c5065c5f99ee945037104c1ba6def9f166570e17368344f990bdd/68747470733a2f2f7777772e677374617469632e636f6d2f636f64657265766965776167656e742f686967682d7072696f726974792e737667)

Directly referencing `torch.float8_e8m0fnu` can raise an `AttributeError` if the installed PyTorch version does not support this data type (e.g., in older versions or specific builds). It is safer to use `getattr` to check for its existence defensively, preventing potential worker startup crashes.

Suggested change

if meta_tensor.dtype != torch.float8_e8m0fnu or torch.get_default_device().type != "npu":

return original(meta_tensor)

float8_e8m0fnu = getattr(torch, "float8_e8m0fnu", None)

if float8_e8m0fnu is None or meta_tensor.dtype != float8_e8m0fnu or torch.get_default_device().type != "npu":

return original(meta_tensor)

 [vllm_ascend/patch/worker/patch_reload_meta.py](https://github.com/vllm-project/vllm-ascend/pull/29066/files/2ae077e55cc45fbd5f5331e64d88312932a3faba#diff-1f96db589f288e3cb5f508ff360735acf91a03ed629a302216cea324b4e74870)

                              Comment on lines  +23  to  +28

 tensor = torch.empty_strided(

 size=tuple(meta_tensor.size()),

 stride=tuple(meta_tensor.stride()),

 dtype=meta_tensor.dtype,

 requires_grad=False,

 )

### gemini-code-assist Bot Dec 28, 2026

        Copy link     Copy Markdown

 Contributor

[https://camo.githubusercontent.com/f9141739e81c5065c5f99ee945037104c1ba6def9f166570e17368344f990bdd/68747470733a2f2f7777772e677374617469632e636f6d2f636f64657265766965776167656e742f686967682d7072696f726974792e737667](https://camo.githubusercontent.com/f9141739e81c5065c5f99ee945037104c1ba6def9f166570e17368344f990bdd/68747470733a2f2f7777772e677374617469632e636f6d2f636f64657265766965776167656e742f686967682d7072696f726974792e737667)

Hardcoding `requires_grad=False` when creating the materialized tensor can silently drop the gradient tracking configuration of the original parameter. To ensure robustness and correctness, preserve the `requires_grad` property from `meta_tensor`.

Suggested change

tensor = torch.empty_strided(

size=tuple(meta_tensor.size()),

stride=tuple(meta_tensor.stride()),

dtype=meta_tensor.dtype,

requires_grad=False,

)

tensor = torch.empty_strided(

size=tuple(meta_tensor.size()),

stride=tuple(meta_tensor.stride()),

dtype=meta_tensor.dtype,

requires_grad=meta_tensor.requires_grad,

)

[https://github.com/wang2001-hust](https://github.com/wang2001-hust)

[wang2001-hust](https://github.com/wang2001-hust) marked this pull request as draft [December 28, 2026 12:09](#event-40980497732)

### This branch has not been deployed

 No deployments

 This file contains hidden or bidirectional Unicode text that may be interpreted or compiled differently than what appears below. To review, open the file in an editor that reveals hidden Unicode characters. [Learn more about bidirectional Unicode characters](https://github.co/hiddenchars) [Show hidden characters](https://github.com/vllm-project/vllm-ascend/pull/{{ revealButtonHref }})

[Sign up for free](https://github.com/join?source=comment-repo) **to join this conversation on GitHub**. Already have an account? [Sign in to comment](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fvllm-project%2Fvllm-ascend%2Fpull%2F29066)

### Labels

[module:tests](https://github.com/vllm-project/vllm-ascend/issues?q=state%3Aopen%20label%3Amodule%3Atests)

### 1 participant

[https://github.com/wang2001-hust](https://github.com/wang2001-hust)

---
原文链接：https://github.com/vllm-project/vllm-ascend/pull/29066
