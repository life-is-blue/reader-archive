---
id: "RAW_1fcbe8b4f3"
title: "[性能] [AMD] deepseek-v4.1：在每个 rank 自己的行上运行 token 并行预填充 MoE（可选启用，gfx950），作者 aarnetalman · 拉取请求 #60889 · sgl-project/sglang"
url: "https://github.com/sgl-project/sglang/pull/60889"
source: "sglang · Open PRs"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-23T18:35:04.000Z"
score: 91
read_time_min: 11
---

# [性能] [AMD] deepseek-v4.1：在每个 rank 自己的行上运行 token 并行预填充 MoE（可选启用，gfx950），作者 aarnetalman · 拉取请求 #60889 · sgl-project/sglang

> 该 PR 新增一个可选开关，让 token 并行预填充在每个 rank 自己的行上运行未分片的 MoE 层，从而降低通信开销，并提升 AMD gfx950 GPU 上 DeepSeek-V4.1 的延迟表现和吞吐量。

## 核心要点

- **新增可选开关，让 token 并行预填充使用未分片的 MoE 层**：该 PR 引入 `SGLANG_DSV4_TOKEN_PARALLEL_LOCAL_MOE_LAYERS=N`，使第 0..N 层在每个 rank 上保留一份额外的未分片专家副本，让 token 并行预填充能够在这些层上直接处理本 rank 的行，无需 gather 或 INT4 reduce-scatter。
- **为选定层省去 gather 和 INT4 reduce-scatter**：保留本地专家副本后，MoE 输出不再需要 all-gather 或 INT4 reduce-scatter，每处理 16 k token 块可省去约 12 ms 的通信开销。
- **减少通信耗时并改善延迟**：在 4 × MI355X 上运行 DeepSeek-V4.1-Flash 时，该开关可将集合通信量减少约 12-18%，并使首 token 延迟降低 14-18%。
- **提升输出吞吐量 8-13%**：在输入长度为 60 K 和 128 K、并发用户数为 4-32 的测试中，吞吐量提升 8-13%，解码延迟几乎不受影响。
- **每块 GPU 约增加 36 GB 内存开销**：未分片的专家集合每层每个 rank 约占用 7.2 GB；N=20 时每块 GPU 总计约 36 GB。这会减少可用 KV 内存，但仍支持多个 1 M-token 请求。

## 正文

[Skip to content](#start-of-content)

{{ message }}

[https://github.com/aarnetalman](https://github.com/aarnetalman)
### aarnetalman commented Dec 23, 2026 • edited by github-actions Bot

        Copy link     Copy Markdown

 Contributor

## Motivation

Stacked on [#53097](https://github.com/sgl-project/sglang/pull/53097) (token-parallel prefill for DeepSeek-V4.1 on gfx950); only the last three commits are this PR.

With token-parallel prefill each rank keeps a quarter of the prefill rows for the per-token work, but the MoE experts

                              stay TP-sharded, so every layer still moves the rows twice: the MoE input (MXFP8 rows, scales and top-k) is

                              all-gathered to every rank, and the experts' partial sums go back through an INT4 reduce-scatter. In a profile of a

                              16,384-token prefill chunk on [#53097](https://github.com/sgl-project/sglang/pull/53097) (TP4, 4 x MI355X) communication takes 31.5 ms of the chunk's 125 ms, and about

                              a third of it is these two collectives (10.7 ms); the reduce-scatter is also one of the two lossy steps of the path.

This PR adds an opt-in switch, `SGLANG_DSV4_TOKEN_PARALLEL_LOCAL_MOE_LAYERS=N`: layers `[0, N)` keep a second,

                              unsharded copy of their experts on every rank, and token-parallel prefill runs it on the rank's own rows. For those

                              layers the MoE needs no gather and no reduce-scatter, so its output no longer passes through the INT4 step. Decode

                              and every forward that does not enter token-parallel prefill keep using the sharded experts, unchanged.

Impact (DeepSeek-V4.1-Flash, TP4, 4 x MI355X, N = 20, against [#53097](https://github.com/sgl-project/sglang/pull/53097) with the switch off, same image and settings):

- Time to first token 14-18 % lower at 120K-500K input tokens, alone and four requests together, with tuned AITER rows for the unsharded shape (one run; 10-15 % with rows copied from AITER's existing ones, three runs). About two thirds of the saved time are the removed collectives; the rest is that the unsharded experts get tuned AITER kernels while the sharded ones run AITER's heuristic kernels today.
- Output throughput +8 to +13 % at 60K and 128K inputs in a 4-32 user sweep (one run per arm).
- Decode step unchanged. GPQA Diamond and RULER2 at 120K within run-to-run noise of the control.
- Cost: memory. The second expert set takes about 7.2 GB per layer per rank (36 GB per GPU at N = 20 after the Engram tables move to host memory), which comes out of the KV pool: 93.1 M tokens -> 7.4 M tokens in the setup below. That still holds seven 1M-token requests, but it is why the switch is off by default.
- Off (the default, 0): no second module is built and no code path changes.

## Modifications

- `environ.py`: `SGLANG_DSV4_TOKEN_PARALLEL_LOCAL_MOE_LAYERS = EnvInt(0)`, next to the other token-parallel switches.
- `FusedMoE.__init__`: a keyword argument `moe_tp_shard=(size, rank)` for the intermediate-dim shard the module holds. The default (`None`) is the process's MoE TP shard, as before; nothing vendor-specific is added.
- `deepseek_v4_token_parallel.keeps_local_experts(config, layer_id)`: the one place that decides which layers get the copy: the switch covers the layer, token-parallel prefill is on, ROCm gfx950, DeepSeek-V4.1, MoE TP > 1 without expert parallelism or an a2a backend, decoder SWA bounded replay, and the layer lies before the end of the token-parallel region (N is clamped to it).
- `DeepseekV2MoE`: where that holds (and not for the next-N layer) build `experts_local`, the same `FusedMoE` with shard `(1, 0)`. It is `None` everywhere else.
- `DeepseekV4ForCausalLM.load_weights`: each expert tensor is handed to both modules.
- `deepseek_v4_token_parallel.run_moe`: a layer with `experts_local` routes the local rows as before and then runs the experts on them (`_run_moe_local`), returning without the gather and the reduce-scatter.
- `docs/docs/references/environment_variables.mdx`: the switch, next to [[Perf] [AMD] deepseek-v4.1: Token-parallel prefill on gfx950 &nbsp;#53097](https://github.com/sgl-project/sglang/pull/53097) 's.
- Tests (CPU): `test_moe_runner_config_placement.py::test_an_explicit_tp_shard_replaces_the_process_shard`: a layer built with `moe_tp_shard=(1, 0)` under a TP2 placement holds the whole intermediate dim and hands `(1, 0)` to the kernel.
- `...::test_an_explicit_whole_shard_loads_the_whole_expert`: the loader gives the default layer the rank's half of a checkpoint tensor and the `(1, 0)` layer all of it. Both fail on the base with `TypeError: unexpected keyword argument 'moe_tp_shard'`.
- `test_deepseek_v4_token_parallel_local_moe.py` (new): where the copy exists. The switch's layers and no more; N clamped to the token-parallel region; no copy with the prefill switch off, off gfx950, for another model type, with MoE TP 1, with an a2a backend, without bounded replay, and **none under expert parallelism** (a rank's module would hold only its slice of the experts, and the local MoE would return a partial sum that nothing reduces). On the base the module has no `keeps_local_experts`.

Not changed: decode, short prefill batches (below `SGLANG_DSV4_TOKEN_PARALLEL_MIN_TOKENS`), the attention side of

                              token-parallel prefill (its `wo_b` reduce-scatter stays), every other model, every other platform.

### Scope, limits, assumptions

- Scope: DeepSeek-V4.1 on ROCm gfx950 with token-parallel prefill on ( [[Perf] [AMD] deepseek-v4.1: Token-parallel prefill on gfx950 &nbsp;#53097](https://github.com/sgl-project/sglang/pull/53097) ) and MXFP8 MoE input through the AITER runner. Measured with TP4 on MI355X and MI350X.
- On this setup the control's 1M-token request fails (`hipErrorLaunchOutOfResources`; on MI350X `HSA_NO_SCRATCH_RECLAIM=0` avoids it) and the same request runs with the switch on; not investigated.
- Limits: pure TP only (no expert parallelism, no a2a backend). Needs the memory for the second expert set (measured with `--engram-config '{"placement":"cpu"}'` and `--mem-fraction-static 0.90`). Not tested: TP2 / TP8, the bf16 MoE-input path of `run_moe` (same code, never taken in these runs), N other than 20, speculative decoding.
- The speed-up depends on tuned AITER fused-MoE rows for the unsharded shape (5120, 2304, 385 experts, top-7). AITER has none for this model's 385-expert shapes; without them the unsharded experts run on the heuristic fallback kernels. The runs below add rows for that shape that reuse the kernels AITER has tuned for the same GEMM width (its 48-expert rows of `dsv41_fp8fp4_tuned_fmoe.csv`); a matching AITER change will follow separately.
- What the comparison is against: [[Perf] [AMD] deepseek-v4.1: Token-parallel prefill on gfx950 &nbsp;#53097](https://github.com/sgl-project/sglang/pull/53097) as it runs today, where the sharded experts use AITER's heuristic fused-MoE kernels (AITER has no tuned row for this model's 385-expert shard). As an estimate: timed alone by AITER's tuner, the fastest kernel pair it finds for the shard takes about the same GEMM time as the unsharded one (1,880 against 1,835 us per layer and rank for a 16,384-token chunk, on MI350X; a timing only, those shard rows do not serve correctly, see below), so the part of the gain that the profile below books under MoE GEMMs (about 6 of 19 ms) is probably kernel choice, not this change; the removed gather, reduce-scatter and packing (about 12 ms) are this change. A control with tuned shard rows could not be measured: rows from AITER's tuner for the padded shard shape break the served model (GSM8K 0.39), which is why none are proposed here.
- The local output is not bitwise the sharded path's: one full-width GEMM per expert instead of four shard sums and an INT4 reduce-scatter. Measured on real activations (two 120K prompts, 4 ranks x 20 layers x 2 chunks, against the sharded experts' partial sums added exactly): with the same AITER kernels on both paths the local output differs by 0.3-0.5 % relative L2 (bf16 rounding of one sum against four); with the tuned full-width rows, whose stage 1 writes an FP8 intermediate, by 0.5-3.2 % (median 1.4 %); the INT4 reduce-scatter of the same partials by 6.2-7.9 % (median 7.3 %).

### Related PRs

- [[Perf] [AMD] deepseek-v4.1: Token-parallel prefill on gfx950 &nbsp;#53097](https://github.com/sgl-project/sglang/pull/53097) (open): the base of this PR.
- [[FlyDSL] FlyQuickAllReduce: reduce-scatter and all-gather modes for sequence parallelism &nbsp;ROCm/aiter#7444](https://github.com/ROCm/aiter/pull/7444) (open): the INT4 reduce-scatter [[Perf] [AMD] deepseek-v4.1: Token-parallel prefill on gfx950 &nbsp;#53097](https://github.com/sgl-project/sglang/pull/53097) needs. This PR does not call it; the attention side of token-parallel prefill still does.
- Searched on 2026-12-22 (open, draft and recently merged PRs and open issues in SGLang and AITER, by files and by terms): no other PR changes the token-parallel MoE or adds unsharded experts.

## Accuracy Tests

sgl-eval, thinking on, seed 0, the server of "Speed Tests" with `--context-length 1048576`, 4 x MI350X, branch

                              against the same image with the switch off:

EvalSwitch off`..._LOCAL_MOE_LAYERS=20`

GPQA Diamond, 8 repeats (pass@1)91.54 +/- 0.59 %92.17 +/- 0.76 %

RULER2, 120K tokens, 100 samples per subtask86.39 %87.13 %

RULER2, 500K tokens, 50 samples per subtask, seed 083.35 %81.61 %

RULER2, 500K tokens, seed 281.58 %81.84 %

RULER2, 500K tokens, mean of the two seeds82.47 %81.73 %

One run per arm except RULER2 500K (two seeds). Run-to-run spread of RULER2 on this setup is 1.3-1.5 points at 120K

                              and 1.8 points between the control's own two seeds at 500K, so none of the differences is resolved. GSM8K (200 examples) passes on every server started for the speed runs (0.98-0.995 on both arms).

## Speed Tests and Profiling

Environment: 4 x AMD Instinct MI355X (gfx950), TP4, image `lmsysorg/sglang-rocm:v1.0.0-rocm10-mi35x-20261215` with

                              AITER at [ROCm/aiter#7444](https://github.com/ROCm/aiter/pull/7444) (d0af6a6af2) and `python/sglang` at this branch, with the AITER rows described above. Both arms run in the same image, back to back, on the

                              same node; they differ only in the switch.

Server (the cookbook's MI355X low-latency recipe for this model, FP4, with the changes named here):

```
SGLANG_DSV4_TOKEN_PARALLEL_PREFILL=1 [SGLANG_DSV4_TOKEN_PARALLEL_LOCAL_MOE_LAYERS=20] \
sglang serve --trust-remote-code --model-path deepseek-ai/DeepSeek-V4.1-Flash-1214 --tp 4 \
  --chunked-prefill-size 16384 --max-prefill-tokens 16384 --context-length 1048576 \
  --cuda-graph-backend-prefill disabled --cuda-graph-max-bs-decode 256 --max-running-requests 256 \
  --enable-decoder-swa-bounded-replay --enforce-shared-experts-fusion --enable-amd-monokernel \
  --fp8-gemm-backend aiter --tokenizer-backend fastokens --disable-radix-cache \
  --mem-fraction-static 0.90 --engram-config '{"placement":"cpu"}'
```

Long inputs (`python3 -m sglang.benchmark.server_traffic --backend sglang --dataset-name random --request-rate inf --random-range-ratio 1.0 --random-input-len  --random-output-len 256 --max-concurrency  --seed 1`), median time

                              to first token in seconds, on this PR's head. Off: two runs. On: one run with the tuned fused-MoE rows for the

                              unsharded shape (the AITER change named above), and one with rows copied from AITER's existing rows of the same

                              GEMM width:

Input x concurrencyOff (run 1 / run 2)On, tuned rowsChangeOn, copied rowsChange

120K x 10.96 / 0.960.79-18 %0.83-14 %

250K x 12.14 / 2.131.78-16 %1.86-13 %

500K x 14.88 / 4.884.18-14 %4.31-12 %

120K x 42.95 / 2.932.45-16 %2.52-15 %

250K x 46.13 / 6.195.18-16 %5.41-12 %

500K x 413.86 / 13.8811.90-14 %12.46-10 %

1M x 1fails (see Limits)11.5111.74

Two earlier pairs with the copied rows, on the PR's base before its last rebase, gave -9 to -15 % at the same points.

Both row sets use AITER stage-1 kernels that hand stage 2 an FP8 intermediate, so in these runs the unsharded

                              experts' output differs from the exact sum of the sharded partials by about 1.4 % relative L2 (median; see Scope,

                              limits, assumptions), against 7.3 % for the INT4 reduce-scatter the switch removes.

Decode step (median inter-token latency): 3.01-3.06 ms alone and 3.77-3.90 ms at four on both arms.

User sweep (the same tool, `--random-range-ratio 1.0`, temperature 0), output tokens per second, one run per arm

                              (copied rows, the base before its last rebase):

Input / output x usersOffOnChange

60K / 600 x 4, 8, 16, 32593, 760, 894, 990639, 832, 989, 1,113+8, +9, +11, +12 %

128K / 1K x 4, 8, 16, 32519, 653, 725, 776561, 721, 818, 864+8, +10, +13, +11 %

8K / 1K x 4 ... 256997 ... 6,677987 ... 7,013-1 to +5 %

1K / 1K x 4 ... 256993 ... 9,6801,043 ... 9,955+1 to +5 %

The 1K rows cannot be affected by the change (below the token-parallel threshold), so they show the spread of a

                              single sweep: a few percent. The 60K and 128K gains are above it at every point.

The server log shows the path taken: per 16,384-token chunk, 20 reduce-scatters instead of 40 and 1,121 MiB gathered

                              instead of 2,791.

Profile of a 16,384-token chunk inside a 120K prompt (torch profiler, six steps per arm, rank 0; ms per chunk;

                              copied rows, the base before its last rebase):

OffOn

Step window125.3106.0

All-reduce / communication31.520.9

MoE GEMMs (sharded: AITER's heuristic kernels; unsharded: the tuned rows)51.845.8

Attention15.416.2

Everything else26.623.1

About 12 of the 19 ms come from the removed gather and reduce-scatter and their packing, about 6 ms from the MoE

                              GEMMs, which is tuned against heuristic kernels rather than this change (see Scope, limits, assumptions).

On 4 x MI350X (same image and settings, one run per arm; the control needs `HSA_NO_SCRATCH_RECLAIM=0` for its 1M

                              requests): time to first token -11 / -9 / -7 / -4 % at 120K / 250K / 500K / 1M alone, -11 / -10 / -6 / -5 % at four

                              together.

## Checklist

- Format your code according to the [Format code with pre-commit](https://docs.sglang.io/developer_guide/contribution_guide.html#format-code-with-pre-commit).
- Add unit tests according to the [Run and add unit tests](https://docs.sglang.io/developer_guide/contribution_guide.html#run-and-add-unit-tests).
- Update documentation according to [Write documentations](https://docs.sglang.io/developer_guide/contribution_guide.html#write-documentations).
- Provide accuracy and speed benchmark results according to [Test the accuracy](https://docs.sglang.io/developer_guide/contribution_guide.html#test-the-accuracy) and [Benchmark the speed](https://docs.sglang.io/developer_guide/contribution_guide.html#benchmark-the-speed).
- Follow the SGLang code style [guidance](https://docs.sglang.io/developer_guide/contribution_guide.html#code-style-guidance).

## Review and Merge Process

- Ping Merge Oncalls to start the process. See the [PR Merge Process](https://github.com/sgl-project/sglang/blob/main/.github/MAINTAINER.md#pull-request-merge-process).
- Get approvals from [CODEOWNERS](https://github.com/sgl-project/sglang/blob/main/.github/CODEOWNERS) and other reviewers.
- Trigger CI tests with [comments](https://docs.sglang.io/developer_guide/contribution_guide.html#how-to-trigger-ci-tests) or contact authorized users to do so. Common commands include `/tag-and-rerun-ci`, `/tag-run-ci-label`, `/rerun-failed-ci`

- After green CI and required approvals, ask Merge Oncalls or people with Write permission to merge the PR.

### CI States

Latest PR Test (Base): ⊘ **Skipped** -- the PR is a draft; marking it ready starts a new run (AMD: then `/rerun-failed-ci`).

                              Latest PR Test (Extra): ⊘ **Skipped** -- `run-ci-nv-extra` is deprecated. Use `/rerun-test ` for the affected tests.

                              Latest PR Test (AMD ROCm 10): ⚠️ [Run #51310867656](https://github.com/sgl-project/sglang/actions/runs/51310867656)

Tip

Base CI only covers the core cases, and its workload may not exercise your change. Use `/rerun-test` to run the tests your change touches, or copy this prompt for an agent:

```
Find the registered tests this PR affects and run them with /rerun-test, following https://github.com/sgl-project/sglang/blob/main/.agents/skills/rerun-test/SKILL.md
```

[amd-pedghazi](https://github.com/amd-pedghazi) and others added 7 commits [December 22, 2026 11:33](#commits-pushed-918d62b)

[https://github.com/amd-pedghazi](https://github.com/amd-pedghazi)

`feat(dsv4): token-parallel prefill on ROCm gfx950`

`918d62b`

                              Each rank keeps 1/tp of an eager extend batch's tokens through the per-token
work that pure TP repeats on every rank (Mega-mHC seams, input projections,
router, MXFP8 MoE-input quantization). Attention heads and experts stay
TP-sharded. Gathers are exact; the two reduce-scatters per layer use AITER's
INT4 FlyQuickAllReduce ([ROCm/aiter#7444](https://github.com/ROCm/aiter/pull/7444)). Off by default
(SGLANG_DSV4_TOKEN_PARALLEL_PREFILL).

[https://github.com/amd-pedghazi](https://github.com/amd-pedghazi)

`fix(dsv4): build and preflight the token-parallel reduce-scatter at s…`

`df60ad1`

                              …tart-up

- Build AITER's FlyQuickAllReduce with algorithm="mesh", which
  reduce_scatter needs and the current constructor requires.
- Build the engine and run its compile_sp preflight at start-up, where the
  static check accepts the model; a broken AITER fails the start instead of
  the first reduce_scatter inside a prefill. The static check now holds the
  process-wide refusals (TP 1, DP / CP attention, a2a MoE), so V4-Flash and
  TP 1 starts skip the AITER check.
- wo_b takes the forward batch's token-parallel state, and the state is
  cleared when the layer loop exits, also on errors.

[https://github.com/amd-pedghazi](https://github.com/amd-pedghazi)

`Merge branch 'main' into dsv41/tp-prefill-gfx950`

`223edd9`

[https://github.com/amd-pedghazi](https://github.com/amd-pedghazi)

`Merge branch 'main' into dsv41/tp-prefill-gfx950`

`f620056`

[https://github.com/aarnetalman](https://github.com/aarnetalman)

`Run token-parallel prefill MoE on local rows with unsharded experts`

`1561c19`

                              Layers below SGLANG_DSV4_TOKEN_PARALLEL_LOCAL_MOE_LAYERS keep a second,
unsharded copy of their experts on every rank. Token-parallel prefill runs
it on the rank's own rows, which removes the MoE input all-gather and the
INT4 reduce-scatter of the MoE output for those layers.

[https://github.com/aarnetalman](https://github.com/aarnetalman)

`Test the explicit MoE TP shard and where token-parallel prefill keeps…`

`b7a76bb`

                              … unsharded experts

[https://github.com/aarnetalman](https://github.com/aarnetalman)

`Document SGLANG_DSV4_TOKEN_PARALLEL_LOCAL_MOE_LAYERS`

`2414ac8`

[https://github.com/apps/mintlify](https://github.com/apps/mintlify)

### mintlify Bot commented Dec 23, 2026

        Copy link     Copy Markdown

 Contributor

### Preview approval required

This pull request comes from a fork, so Mintlify won't build a preview until someone with write access approves commit `2414ac8`.

[Approve preview](https://github.com/sgl-project/sglang/pull/60889/checks?check_run_id=158509349212)

[https://github.com/apps/github-actions](https://github.com/apps/github-actions) [github-actions](https://github.com/apps/github-actions) Bot added [documentation](https://github.com/sgl-project/sglang/issues?q=state%3Aopen%20label%3Adocumentation) [deepseek](https://github.com/sgl-project/sglang/issues?q=state%3Aopen%20label%3Adeepseek) labels [Dec 23, 2026](#event-40411342329)

### This branch has not been deployed

 No deployments

 This file contains hidden or bidirectional Unicode text that may be interpreted or compiled differently than what appears below. To review, open the file in an editor that reveals hidden Unicode characters. [Learn more about bidirectional Unicode characters](https://github.co/hiddenchars) [Show hidden characters](https://github.com/sgl-project/sglang/pull/{{ revealButtonHref }})

[Sign up for free](https://github.com/join?source=comment-repo) **to join this conversation on GitHub**. Already have an account? [Sign in to comment](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fsgl-project%2Fsglang%2Fpull%2F60889)

### Labels

[deepseek](https://github.com/sgl-project/sglang/issues?q=state%3Aopen%20label%3Adeepseek) [documentation](https://github.com/sgl-project/sglang/issues?q=state%3Aopen%20label%3Adocumentation)

### 2 participants

[https://github.com/aarnetalman](https://github.com/aarnetalman) [https://github.com/amd-pedghazi](https://github.com/amd-pedghazi)

---
原文链接：https://github.com/sgl-project/sglang/pull/60889
