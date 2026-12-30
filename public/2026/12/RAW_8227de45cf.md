---
id: "RAW_8227de45cf"
title: "[Bugfix][Model] 为 DSpark 草稿模型设置 num_moe_layers · tanjiangshan 提交的 Pull Request #29077 · vllm-project/vllm-ascend"
url: "https://github.com/vllm-project/vllm-ascend/pull/29077"
source: "vllm-ascend · Open PRs"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-28T20:21:27.000Z"
score: 78
read_time_min: 7
---

# [Bugfix][Model] 为 DSpark 草稿模型设置 num_moe_layers · tanjiangshan 提交的 Pull Request #29077 · vllm-project/vllm-ascend

> 该 PR 修复了 DSpark 草稿模型未设置 num_moe_layers 的问题；这会导致 EPLB 无法注册，并在启用动态 EPLB 且未显式请求 MegaMoE 时引发启动崩溃。

## 核心要点

- **修复了 DSpark 草稿模型未设置 num_moe_layers，导致 EPLB 无法注册并引发启动崩溃的问题。**：草稿模型从未设置 num_moe_layers，因此 is_mixture_of_experts() 返回 False，EPLB 也就跳过了注册；在未显式请求 MegaMoE 的情况下启用动态 EPLB 会引发 ValueError。将收集到的 moe_layers 用于设置 num_moe_layers，可让草稿模型被识别为混合专家模型，并使 EPLB 能够注册它，从而消除崩溃。
- **实现方式是在 set_moe_parameters() 中改动一行，并添加一项回归测试。**：修复只增加一行代码，将 moe_layers 列表赋给 num_moe_layers；新增的单元测试会断言草稿模型公开 num_moe_layers，且能被识别为混合专家模型，从而覆盖此前会导致崩溃的路径。
- **不影响用户可见的 API；仅更新发布说明，以说明该崩溃已修复。**：PR 更新了文档和发布说明，告知用户：在 DSpark 投机解码中启用动态 EPLB、且未显式请求 MegaMoE 内核时，不再会发生启动崩溃；运行时行为和 API 均未改变。
- **测试包括一项新的 CPU 单元测试，以及在 0.35.0rc1 上复现原始崩溃。**：新增测试验证了注册约定；E2E 复现则确认，在指定的硬件配置上，该修复解决了启动崩溃问题，不过完整的硬件验证仍待进行。

## 正文

[Skip to content](#start-of-content)

{{ message }}

[https://github.com/tanjiangshan](https://github.com/tanjiangshan)
### tanjiangshan commented Dec 28, 2026

        Copy link     Copy Markdown

 Contributor

### What this PR does / why we need it?

Fixes [#29076](https://github.com/vllm-project/vllm-ascend/issues/29076).

The DSpark draft model (`DSparkDeepseekV41ForCausalLM`) never sets

`num_moe_layers`, so vLLM's `is_mixture_of_experts()` returns False for it

                              and EPLB skips the draft in `maybe_register_speculator()`. The draft's MoE

                              layers are still built with an empty `EplbLayerState` because the global

`enable_eplb` flag is set, so the first draft forward during `profile_run`

                              raises `ValueError: EPLB requires expert_load_view != None` when dynamic

                              EPLB is enabled without an explicit MegaMoE request.

This sets `num_moe_layers` from the collected `moe_layers`, matching the

                              target model, so the draft is registered and receives its EPLB layer state.

                              The draft-layer guard that keeps an explicitly requested MegaMoE draft on its

                              checkpoint placement is unchanged.

Three-step reasoning:

- Purpose: dynamic EPLB + DSpark must start without an explicit MegaMoE request (`--kernel-config '{"moe_backend":"deep_gemm_mega_moe"}'`).
- Implementation: one line in `set_moe_parameters()` plus a CPU regression test that asserts the draft exposes `num_moe_layers` and is recognized as a `MixtureOfExperts`.
- Architecture: the draft is a `DeepseekV41MixtureOfExperts`; the EPLB registration contract is `num_moe_layers` + `moe_layers` + `expert_weights`, all of which are now set.

### Does this PR introduce any user-facing change?

Yes -> `release_notes/fragments/.yaml`

Users no longer see a startup crash when enabling dynamic EPLB together with

                              DSpark speculative decoding and no explicit MegaMoE kernel request.

### How was this patch tested?

- New CPU unit test `test_dspark_set_moe_parameters_sets_num_moe_layers`: fails before the fix (`num_moe_layers` missing -> `is_mixture_of_experts()` False), passes after.
- E2E: the startup crash was reproduced on 0.35.0rc1 (8 x Ascend 950DT, DP=8/TP=1/EP, DSpark + `--enable-eplb`, `enable_fused_mc2=3`, no explicit kernel-config) -- see [[Bug]: DSpark + dynamic EPLB startup crash - EPLB requires expert_load_view != None &nbsp;#29076](https://github.com/vllm-project/vllm-ascend/issues/29076) for the full traceback. Full E2E validation of this registration path is pending hardware availability and will be posted here when available.

### Checklist

#### Testing

- **Regression test**: added `test_dspark_set_moe_parameters_sets_num_moe_layers`, which fails without the fix.
- **Boundary / edge-case coverage**: the draft always has at least one MoE layer when EPLB is relevant; an empty `moe_layers` list yields `num_moe_layers == 0` and keeps the previous (skip) behavior.
- **Error / failure path coverage**: the regression test covers the previously crashing path (draft not recognized as MoE).
- **Meaningful & reliable tests**: the test asserts the real registration contract (`is_mixture_of_experts`), not an implementation detail.
- **Performance impact**: startup-only change; no runtime hot path.

[https://github.com/tanjiangshan](https://github.com/tanjiangshan)

[tanjiangshan](https://github.com/tanjiangshan) requested review from [drslark](https://github.com/drslark), [lcfenglinwan](https://github.com/lcfenglinwan), [linfeng-yuan](https://github.com/linfeng-yuan), [wenjun91](https://github.com/wenjun91) and [zhenwenqi2024](https://github.com/zhenwenqi2024) as [code owners](https://github.com/vllm-project/vllm-ascend/blob/cbb865969f9399e99e1f91417d2952abb48d6d70/.github/CODEOWNERS#L298) [December 28, 2026 12:21](#event-40981682647)

[https://github.com/tanjiangshan](https://github.com/tanjiangshan)

`[Bugfix][Model] Set num_moe_layers on the DSpark draft so EPLB regist…`

`6a33ee5`

                              …ers it

The DSpark draft model never sets num_moe_layers, so
is_mixture_of_experts() returns False and EPLB skips the draft in
maybe_register_speculator(). Its MoE layers still hold an empty
EplbLayerState because the global enable_eplb flag is set, and the first
draft forward during profile_run raises
"EPLB requires expert_load_view != None" whenever dynamic EPLB is
enabled without an explicit MegaMoE request.

Set num_moe_layers from the collected moe_layers, matching the target
model, so the draft is registered and receives its EPLB layer state.
The existing draft-layer guard for explicitly requested MegaMoE is
unchanged.

Fixes [vllm-project#29076](https://github.com/vllm-project/vllm-ascend/issues/29076)

Signed-off-by: tanjiangshan <66505200+tanjiangshan@users.noreply.github.com>

[https://github.com/tanjiangshan](https://github.com/tanjiangshan)

[tanjiangshan](https://github.com/tanjiangshan) [force-pushed](https://github.com/vllm-project/vllm-ascend/compare/e3926ab826141d2c9fb9b3f4c9ba3067a5d1ebca..6a33ee560aca77a8e21d82e7ab6ac27614e61418) the   fix/dspark-num-moe-layers   branch from [`e3926ab`](https://github.com/vllm-project/vllm-ascend/commit/e3926ab826141d2c9fb9b3f4c9ba3067a5d1ebca) to [`6a33ee5`](https://github.com/vllm-project/vllm-ascend/commit/6a33ee560aca77a8e21d82e7ab6ac27614e61418) [Compare](https://github.com/vllm-project/vllm-ascend/compare/e3926ab826141d2c9fb9b3f4c9ba3067a5d1ebca..6a33ee560aca77a8e21d82e7ab6ac27614e61418) [December 28, 2026 12:22](#event-40981738911)

[https://github.com/tanjiangshan](https://github.com/tanjiangshan)

[tanjiangshan](https://github.com/tanjiangshan) requested review from [freyfwt](https://github.com/freyfwt), [wangxiyuan](https://github.com/wangxiyuan) and [weijinqian0](https://github.com/weijinqian0) as [code owners](https://github.com/vllm-project/vllm-ascend/blob/cbb865969f9399e99e1f91417d2952abb48d6d70/.github/CODEOWNERS#L335) [December 28, 2026 12:22](#event-40981739116)

[https://github.com/apps/gemini-code-assist](https://github.com/apps/gemini-code-assist)

** [gemini-code-assist](https://github.com/apps/gemini-code-assist) Bot ** reviewed  [Dec 28, 2026](#pullrequestreview-6530281814)

[View reviewed changes](https://github.com/vllm-project/vllm-ascend/pull/29077/files/6a33ee560aca77a8e21d82e7ab6ac27614e61418)

### gemini-code-assist Bot left a comment

        Copy link     Copy Markdown

 Contributor

## Code Review

This pull request ensures that the DeepSeek V4.1 DSpark draft model correctly exposes `num_moe_layers` during parameter initialization so that EPLB registration can identify it as a mixture of experts. A unit test was added to verify this behavior. Feedback on the PR points out a bug in the new unit test where the mock `FakeMoE` class is missing the `experts` attribute, which will lead to an `AttributeError` when `set_moe_parameters` is called.

 [tests/ut/models/test_deepseek_v41_dspark.py](https://github.com/vllm-project/vllm-ascend/pull/29077/files/6a33ee560aca77a8e21d82e7ab6ac27614e61418#diff-ae07793d3ca8bacfda1733684cd90b33a892506797345d95b5606c44916d8a2c)

                              Comment on lines  +103  to  +109

 class FakeMoE:

 n_logical_experts = 384

 n_physical_experts = 400

 n_local_physical_experts = 50

 n_routed_experts = 384

 n_shared_experts = 0

 n_redundant_experts = 16

### gemini-code-assist Bot Dec 28, 2026

        Copy link     Copy Markdown

 Contributor

[https://camo.githubusercontent.com/f9141739e81c5065c5f99ee945037104c1ba6def9f166570e17368344f990bdd/68747470733a2f2f7777772e677374617469632e636f6d2f636f64657265766965776167656e742f686967682d7072696f726974792e737667](https://camo.githubusercontent.com/f9141739e81c5065c5f99ee945037104c1ba6def9f166570e17368344f990bdd/68747470733a2f2f7777772e677374617469632e636f6d2f636f64657265766965776167656e742f686967682d7072696f726974792e737667)

The `FakeMoE` class defined in the test lacks the `experts` attribute. During the execution of `draft.set_moe_parameters()`, the code attempts to access `layer.mlp.experts` (where `layer.mlp` is an instance of `FakeMoE`), which will raise an `AttributeError: 'FakeMoE' object has no attribute 'experts'`. Adding `experts = None` to `FakeMoE` resolves this issue and allows the test to run successfully.

Suggested change

class FakeMoE:

n_logical_experts = 384

n_physical_experts = 400

n_local_physical_experts = 50

n_routed_experts = 384

n_shared_experts = 0

n_redundant_experts = 16

class FakeMoE:

n_logical_experts = 384

n_physical_experts = 400

n_local_physical_experts = 50

n_routed_experts = 384

n_shared_experts = 0

n_redundant_experts = 16

experts = None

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

[https://github.com/apps/github-actions](https://github.com/apps/github-actions) [github-actions](https://github.com/apps/github-actions) Bot added the [module:tests](https://github.com/vllm-project/vllm-ascend/issues?q=state%3Aopen%20label%3Amodule%3Atests) label [Dec 28, 2026](#event-40982246968)

### This branch has not been deployed

 No deployments

 This file contains hidden or bidirectional Unicode text that may be interpreted or compiled differently than what appears below. To review, open the file in an editor that reveals hidden Unicode characters. [Learn more about bidirectional Unicode characters](https://github.co/hiddenchars) [Show hidden characters](https://github.com/vllm-project/vllm-ascend/pull/{{ revealButtonHref }})

[Sign up for free](https://github.com/join?source=comment-repo) **to join this conversation on GitHub**. Already have an account? [Sign in to comment](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fvllm-project%2Fvllm-ascend%2Fpull%2F29077)

### Labels

[module:tests](https://github.com/vllm-project/vllm-ascend/issues?q=state%3Aopen%20label%3Amodule%3Atests)

### 1 participant

[https://github.com/tanjiangshan](https://github.com/tanjiangshan)

---
原文链接：https://github.com/vllm-project/vllm-ascend/pull/29077
