---
id: "RAW_c692d0f1c3"
title: "[性能][HY4 Flash] 移除 eager decode 长度回读，并批量读取 IndexPool 和 SWA · qianlingfeng1 提交的 Pull Request #29075 · vllm-project/vllm-ascend"
url: "https://github.com/vllm-project/vllm-ascend/pull/29075"
source: "vllm-ascend · Open PRs"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-28T19:49:51.000Z"
score: 81
read_time_min: 8
---

# [性能][HY4 Flash] 移除 eager decode 长度回读，并批量读取 IndexPool 和 SWA · qianlingfeng1 提交的 Pull Request #29075 · vllm-project/vllm-ascend

> 该 PR 移除了 eager decode 中的长度回读，并批量读取 IndexPool 和 SWA 数据，从而消除 CPU 等待并提升 Ascend 上的性能。

## 核心要点

- **消除 eager decode 中逐批次的长度回读，避免 CPU 等待 NPU**：该 PR 使用设备端位置，而不是读取主机端序列长度，因此 CPU 无需再阻塞等待 NPU，从而降低延迟。
- **为统一批次批量更新 IndexPool 并读取 SWA KV 数据**：通过按步骤处理几何信息并一并更新批次中的 IndexPool，该 PR 降低了调度开销并提升了吞吐量。
- **复用 FlashMLA 设备端长度，并为 eager Q1 选择添加保护**：该 PR 读取已有的设备端视图，而不是重新绑定第二个长度张量；形状判断仍使用主机整数，并在推测上界跨越 2048 时于设备端选择 Q1，从而避免不必要的张量重新绑定。
- **初始化 FlashMLA 请求环时避免阻塞式主机拷贝**：主机拷贝以异步方式执行，消除了阻塞并进一步降低延迟。

## 正文

[Skip to content](#start-of-content)

{{ message }}

[https://github.com/qianlingfeng1](https://github.com/qianlingfeng1)
### qianlingfeng1 commented Dec 28, 2026 • edited by github-actions Bot

        Copy link     Copy Markdown

 Contributor

### What this PR does / why we need it?

With HY4 Flash DFly, the CPU schedules draft tokens before it knows how many will be rejected. The host sequence lengths can therefore overestimate the valid KV range. Graph decode already uses the corrected device lengths. Eager PD decode instead calls `input_batch.seq_lens[:count].cpu().tolist()` in `prepare_request_slots`, forcing the CPU to wait for the NPU before dispatching attention. FlashMLA cache seeding also creates device tensors from host metadata.

This PR uses the same corrected device lengths in eager decode for query visibility, IndexPool boundaries and the Q1 path at 2,048 tokens. Host bounds still size tensors. FlashMLA seeding reuses device slots and transfers remaining host metadata asynchronously.

Uniform batches share per-step geometry, batch IndexPool updates and gather SWA KV rows together to reduce dispatch overhead. Attention and value projection remain per request. Mixed or redistributed queries retain the per-request path. Graph dispatch is unchanged.

### Does this PR introduce any user-facing change?

Yes — release_notes/fragments/29075.yaml

Eager decode latency varies with workload. No API or launch configuration changes are required.

### How was this patch tested?

Base `cbb5616e8` vs `0c9c746` on Ascend 950DT. Both used vLLM `15ed2a49` with the same optional iHC compatibility default.

- **Synchronization** — Across 24 cold/warm eager attention regions per build, `aclrtSynchronizeStream` and blocking `aclrtMemcpy` each fell from 60 to 0. Profiles covered SWA and IndexPool, including partial draft acceptance and mixed widths.
- **Correctness** — 14 tests passed in `pytest --noconftest -q tests/ut/models/test_hy_v4_flash_flashmla.py`. Across 44 request comparisons, valid queries, indices, KV and masks matched. Both builds passed the CPU FP32 reference check on all 3,735,552 context elements (`atol=0.002, rtol=0.02`). Padding changed floating-point results by up to 0.0004883 at layer output.
- **GSM8K** — First 64 test questions, greedy, no_think, 1,536 output cap, concurrency 32. Real 2P2D eager serving on four cards (DP2/TP1 per side, W4A4 prefill, W4A8 decode, FP8 KV, DFly 5). Short prompts scored 32/32 → 32/32 and long prompts with examples scored 30/32 → 32/32. Overall **62/64 → 64/64**, with no truncations or failures. Only 3/64 token sequences matched exactly.

**Performance** — Earlier batched implementation before metadata reset and cleanup, compared with the same base. Two DP2/TP1 decode groups on four cards, virtual prefill, 96% common prefix, 128 output tokens, synthetic DFly acceptance set to 3.5. Median steady-state time per output token over two runs. Lower is faster.

Input tokensTotal concurrencyBase TPOT (ms)Batched TPOT (ms)Change

1,024884.23081.070-3.75%

1,02432147.967122.061-17.51%

131,072892.20488.263-4.27%

131,07232179.091151.920-15.17%

307,200481.77683.563+2.19%

307,20012113.428106.955-5.71%

- vLLM main: [vllm-project/vllm@ a2bf3a1](https://github.com/vllm-project/vllm/commit/a2bf3a188a584643c9e5ef558afa33badbae3959)

[qianlingfeng1](https://github.com/qianlingfeng1) added 4 commits [December 28, 2026 14:41](#commits-pushed-758fcf2)

[https://github.com/qianlingfeng1](https://github.com/qianlingfeng1)

`perf: keep HY4 Flash eager decode sequence lengths on device`

`758fcf2`

                              Avoid the per-batch length readback on the PD consumer. Use device positions for visibility and completed IndexPool groups, reuse exact prompt progress for prefill and track request slots across eager steps.

Cover draft rejection, query redistribution, cold cache seeding and padded writes with CPU tests. Hardware accuracy and profiling remain pending.

Signed-off-by: qianlingfeng1 <123260361+qianlingfeng1@users.noreply.github.com>

[https://github.com/qianlingfeng1](https://github.com/qianlingfeng1)

`fix: reuse FlashMLA device lengths and guard eager Q1 selection`

`8c108d7`

                              Read the existing device view instead of rebinding a second length tensor. Keep shape decisions on host integers and select the Q1 result on device if the speculative bound straddles 2048.

Trap scalar reads in CPU tests covering draft rejection, adaptive queries, IndexPool and the compact attention boundary.

Signed-off-by: qianlingfeng1 <123260361+qianlingfeng1@users.noreply.github.com>

[https://github.com/qianlingfeng1](https://github.com/qianlingfeng1)

`Avoid blocking host copies when seeding HY4 FlashMLA request rings`

`c850772`

                              Signed-off-by: qianlingfeng1 <123260361+qianlingfeng1@users.noreply.github.com>

[https://github.com/qianlingfeng1](https://github.com/qianlingfeng1)

`perf: batch uniform HY4 eager IndexPool updates and window reads`

`0c9c746`

                              Amortize device-side history updates across a uniform batch while keeping per-request attention. Reset shared geometry when binding the next step. Check masked slots, pooled write boundaries, layer reads and ragged fallback in the CPU suite.

Signed-off-by: qianlingfeng1 <123260361+qianlingfeng1@users.noreply.github.com>

[https://github.com/qianlingfeng1](https://github.com/qianlingfeng1)

[qianlingfeng1](https://github.com/qianlingfeng1) requested a review from [wenjun91](https://github.com/wenjun91) as a [code owner](https://github.com/vllm-project/vllm-ascend/blob/f226aa27debc54501e703003fc6f863f3c929d3e/.github/CODEOWNERS#L341) [December 28, 2026 11:49](#event-40978734331)

[https://github.com/qianlingfeng1](https://github.com/qianlingfeng1)

`docs: record HY4 eager decode performance for vllm-project#29075`

`24670ea`

                              Signed-off-by: qianlingfeng1 <123260361+qianlingfeng1@users.noreply.github.com>

[https://github.com/qianlingfeng1](https://github.com/qianlingfeng1)

[qianlingfeng1](https://github.com/qianlingfeng1) requested review from [freyfwt](https://github.com/freyfwt), [wangxiyuan](https://github.com/wangxiyuan), [weijinqian0](https://github.com/weijinqian0) and [zhenwenqi2024](https://github.com/zhenwenqi2024) as [code owners](https://github.com/vllm-project/vllm-ascend/blob/f226aa27debc54501e703003fc6f863f3c929d3e/.github/CODEOWNERS#L335) [December 28, 2026 11:50](#event-40978779890)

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

[https://github.com/apps/gemini-code-assist](https://github.com/apps/gemini-code-assist)

** [gemini-code-assist](https://github.com/apps/gemini-code-assist) Bot ** reviewed  [Dec 28, 2026](#pullrequestreview-6529967349)

[View reviewed changes](https://github.com/vllm-project/vllm-ascend/pull/29075/files/24670eadcf4d43cd7c1d068c1c36a391b4420901)

### gemini-code-assist Bot left a comment

        Copy link     Copy Markdown

 Contributor

## Code Review

This pull request optimizes the HYv4 FlashMLA attention backend for eager-mode execution, speculative decoding, and adaptive verification by avoiding host-device synchronizations and reusing device geometry. It also adds comprehensive unit tests to assert that no host reads occur on device tensors. A critical issue was identified in `_attend_decode_request` where reconstructing `rows` from `plan.rows` could raise a `TypeError` if the underlying object is a plain tuple, which has been addressed with a robust code suggestion.

 [vllm_ascend/models/hy_v4_flash/attention_backend.py](https://github.com/vllm-project/vllm-ascend/pull/29075/files/24670eadcf4d43cd7c1d068c1c36a391b4420901#diff-3eeaa3cc37201c6261e5c2706d679946622eff187a659a4e9e46d166bdd2571d)

                              Comment on lines  +1235  to  +1237

 if plan is not None and plan.rows is not None:

 packed = plan.rows

 rows = type(packed)(packed[0][start:stop], packed[1][start:stop])

### gemini-code-assist Bot Dec 28, 2026

        Copy link     Copy Markdown

 Contributor

[https://camo.githubusercontent.com/c3dda2b2d091fa639915f4e8c224cc76fc2bf9aa067bcfd6bdd5271387325e00/68747470733a2f2f7777772e677374617469632e636f6d2f636f64657265766965776167656e742f637269746963616c2e737667](https://camo.githubusercontent.com/c3dda2b2d091fa639915f4e8c224cc76fc2bf9aa067bcfd6bdd5271387325e00/68747470733a2f2f7777772e677374617469632e636f6d2f636f64657265766965776167656e742f637269746963616c2e737667)

If `plan.rows` is a plain `tuple` (which is returned by the fallback/mock `gather_compact_c8_packed_rows`), `type(packed)` will be `tuple`. Calling `tuple(packed[0][start:stop], packed[1][start:stop])` with two arguments will raise a `TypeError: tuple expected at most 1 argument, got 2`. To make this robust for both plain tuples and custom classes/namedtuples, we should check if `type(packed)` is `tuple` and construct it accordingly.

Suggested change

if plan is not None and plan.rows is not None:

packed = plan.rows

rows = type(packed)(packed[0][start:stop], packed[1][start:stop])

if plan is not None and plan.rows is not None:

packed = plan.rows

rows = (packed[0][start:stop], packed[1][start:stop]) if type(packed) is tuple else type(packed)(packed[0][start:stop], packed[1][start:stop])

[https://github.com/apps/github-actions](https://github.com/apps/github-actions) [github-actions](https://github.com/apps/github-actions) Bot added the [module:tests](https://github.com/vllm-project/vllm-ascend/issues?q=state%3Aopen%20label%3Amodule%3Atests) label [Dec 28, 2026](#event-40978909917)

[https://github.com/qianlingfeng1](https://github.com/qianlingfeng1) [https://github.com/apps/chatgpt-codex-connector](https://github.com/apps/chatgpt-codex-connector)

### qianlingfeng1 commented Dec 28, 2026 • edited by vllm-ascend-ci

        Copy link     Copy Markdown

 Contributor   Author

/ci run

Note

**🤖 vLLM Ascend Bot** · `/ci run` accepted

- **Commit**: `24670eadcf4d43cd7c1d068c1c36a391b4420901`
- **Scopes**: lightweight tier
- **Progress**: [View workflow run](https://github.com/vllm-project/vllm-ascend/actions/runs/52289339233) · [PR checks](https://github.com/vllm-project/vllm-ascend/pull/29075/checks)

[https://github.com/apps/github-actions](https://github.com/apps/github-actions)

### github-actions Bot commented Dec 28, 2026 • edited

        Copy link     Copy Markdown

 Contributor

Caution

**🤖 vLLM Ascend Bot** · ci-gate: **failure** - 2 problems listed below

commit `1d69d1c95bde` · evaluated 2026-12-28 20:28 UTC+8

SuiteStatus

`ci-basic`[success](https://github.com/vllm-project/vllm-ascend/actions/runs/52290438653)

`ci-e2e`not run

>

**Problems:**

- This PR touches source code, so precision tests are required before merge: a maintainer adds the 'ready-precise' label, then someone comments `/ci run`.
- CODEOWNERS approval gate failed.

**Owner approval status** (every changed file needs owner approval and no unresolved change requests):

StatusReviewer(s)Files

⏳ Waiting for approval[@wangxiyuan](https://github.com/wangxiyuan), [@zhenwenqi2024](https://github.com/zhenwenqi2024), [@weijinqian0](https://github.com/weijinqian0), [@freyfwt](https://github.com/freyfwt)1 file

View 1 file requiring owner review- release_notes/fragments/29075.yaml: waiting for approval from one of: [@wangxiyuan](https://github.com/wangxiyuan), [@zhenwenqi2024](https://github.com/zhenwenqi2024), [@weijinqian0](https://github.com/weijinqian0), [@freyfwt](https://github.com/freyfwt)

Details: [gate run](https://github.com/vllm-project/vllm-ascend/actions/runs/52294614665). Re-evaluated on every CI-suite completion, review, `/ci run`, `/ci skip` and `/ci ignore-owner`.

[https://github.com/qianlingfeng1](https://github.com/qianlingfeng1)

`fix: type adaptive HY4 eager query rows for mypy`

`1d69d1c`

                              Allow zero or more tensor pairs so the empty initial value and the redistributed draft rows share the metadata type. No runtime behavior changes.

Signed-off-by: qianlingfeng1 <123260361+qianlingfeng1@users.noreply.github.com>

[https://github.com/qianlingfeng1](https://github.com/qianlingfeng1) [https://github.com/apps/chatgpt-codex-connector](https://github.com/apps/chatgpt-codex-connector)

### qianlingfeng1 commented Dec 28, 2026 • edited by vllm-ascend-ci

        Copy link     Copy Markdown

 Contributor   Author

/ci run

Note

**🤖 vLLM Ascend Bot** · `/ci run` accepted

- **Commit**: `1d69d1c95bde030be47874d732abec8db5c248a2`
- **Scopes**: lightweight tier
- **Progress**: [View workflow run](https://github.com/vllm-project/vllm-ascend/actions/runs/52290438653) · [PR checks](https://github.com/vllm-project/vllm-ascend/pull/29075/checks)

### This branch has not been deployed

 No deployments

 This file contains hidden or bidirectional Unicode text that may be interpreted or compiled differently than what appears below. To review, open the file in an editor that reveals hidden Unicode characters. [Learn more about bidirectional Unicode characters](https://github.co/hiddenchars) [Show hidden characters](https://github.com/vllm-project/vllm-ascend/pull/{{ revealButtonHref }})

[Sign up for free](https://github.com/join?source=comment-repo) **to join this conversation on GitHub**. Already have an account? [Sign in to comment](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fvllm-project%2Fvllm-ascend%2Fpull%2F29075)

### Labels

[module:tests](https://github.com/vllm-project/vllm-ascend/issues?q=state%3Aopen%20label%3Amodule%3Atests)

### 1 participant

[https://github.com/qianlingfeng1](https://github.com/qianlingfeng1)

---
原文链接：https://github.com/vllm-project/vllm-ascend/pull/29075
