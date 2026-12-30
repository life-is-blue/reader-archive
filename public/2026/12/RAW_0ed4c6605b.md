---
id: "RAW_0ed4c6605b"
title: "[Core][Mamba] 通过 tdoublep 保护空闲队列中运行请求的提示状态 · Pull Request #76847 · vllm-project/vllm"
url: "https://github.com/vllm-project/vllm/pull/76847"
source: "vllm · Open PRs"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-22T20:03:36.000Z"
score: 92
read_time_min: 9
---

# [Core][Mamba] 通过 tdoublep 保护空闲队列中运行请求的提示状态 · Pull Request #76847 · vllm-project/vllm

> 该 PR 在空闲队列尾部增加受保护区域，保留运行中请求的提示状态，避免其过早被驱逐，从而提升 token 吞吐量并缩短首 token 时间。

## 核心要点

- **运行中请求的提示状态被过早释放，引发生命周期和抢占问题。**：解码期间，MambaManager 会在请求完成前释放提示状态，并将其放入 LRU 空闲队列；在内存压力下，该状态可能在请求完成前被驱逐，导致注意力块缺失。
- **在空闲队列尾部增加受保护区域，使最新的提示状态保持空闲，但最后才被驱逐。**：空闲队列新增第四个受保护区域，用于存放运行中请求的提示状态；只有其他空闲块都用尽后，分配才会触及该区域，而这些块也会在其他区域的块之后才被驱逐，从而避免抢占。
- **实现修改了 kv_cache_utils、block_pool、MambaManager 和 kv_cache_coordinator，以管理受保护区域。**：改动包括添加 _protected_head 标记、追加受保护块、跟踪所有者，并调整驱逐与合并逻辑，确保只有在所有其他块都释放后，且其所有者释放受保护块时，才会释放这些块。
- **该方案在不同模型和显存配置下都带来了显著性能提升。**：Qwen4-35B-A3B 在显存充足时的 token 吞吐量提升 +38.2%，平均 TTFT 降低 -63.1%；Nemotron-3-Super FP8 在显存紧张时的吞吐量提升 +29.7%，TTFT 降低 -35.1%，且只有少量抢占。
- **新增单元测试验证了受保护队列行为；调度器测试失败是由 GPU 数量限制导致的。**：测试确认受保护块最后才被驱逐、分配遵循从队列尾部开始的顺序，并且相同请求会共享一份受保护副本；3 个失败的调度器测试需要 2-3 个 GPU，而测试环境无法提供。

## 正文

[Skip to content](#start-of-content)

{{ message }}

[https://github.com/tdoublep](https://github.com/tdoublep)
### tdoublep commented Dec 22, 2026 • edited

        Copy link     Copy Markdown

 Member

### Motivation

A hybrid prefix hit at token P needs the attention blocks for tokens 0 to P and the Mamba state at P.

During decode, a running request still holds its attention blocks, but `MambaManager` frees its prompt state a few steps after writing it. The state then sits in the LRU part of the free queue and ages through the whole decode. Under memory pressure it is evicted before the request finishes, and the next turn hits attention but not Mamba. This is the running-request lifetime problem in [#61281](https://github.com/vllm-project/vllm/issues/61281).

[#72826](https://github.com/vllm-project/vllm/pull/72826) fixes it by holding an extra reference on the latest prompt state. A held block is not free, so under pressure the scheduler preempts requests or holds back prefills instead of reclaiming it. In review, a more general eviction policy was asked for (see also RFC [#64150](https://github.com/vllm-project/vllm/issues/64150)).

This PR keeps the state free but puts it at the back of the free queue, behind every other free block. Allocation reaches it only after everything else, and then evicts it rather than preempting anyone. It is an alternative to [#72826](https://github.com/vllm-project/vllm/pull/72826) and reuses its rule for choosing the state and its tail-first merge.

**Related work**

- [#71605](https://github.com/vllm-project/vllm/pull/71605) (closed) first kept a running request's state free but reused last. It protected the state the request resumed from and skipped protected blocks during allocation. It was closed after [#72826](https://github.com/vllm-project/vllm/pull/72826) did better on a DP4 + EP + MTP workload. This PR protects the latest prompt state, as [#72826](https://github.com/vllm-project/vllm/pull/72826) does, in a fixed region at the queue tail.
- [#59283](https://github.com/vllm-project/vllm/pull/59283) adds a similar last-resort segment at the queue tail for HiSparse unpinned blocks.
- [#74529](https://github.com/vllm-project/vllm/pull/74529) adds an `_unpinned_head` region before the cached blocks. It changes the same queue code, so the three could share one mechanism.

### Modifications

The free queue gets a fourth region, at the tail:

```
prepend_n      insert_before_cached           append_n     append_protected_n
       ▼                                 ▼                  ▼                      ▼
       ┌────────────────┬────────────────┬──────────────────┬──────────────────────┐
head ⇄ │ uncached       │ demoted        │ cached (LRU)     │ protected (new)      │ ⇄ tail
       │ no hash        │ superseded     │ oldest first     │ running requests'    │
       │                │ cached states  │                  │ prompt states        │
       └────────────────┴────────────────┴──────────────────┴──────────────────────┘
                                         ▲                  ▲
                                         _cached_head       _protected_head (new)
       evicted first ─────────────────────────────────────────────────▶ evicted last
```

Each ▼ marks where a call inserts. Each ▲ marks the first block of a region. `head` and `tail` are the two ends of the linked list; allocation takes blocks from the head.

- `kv_cache_utils.py`: `FreeKVCacheBlockQueue` gets a second marker, `_protected_head`, next to `_cached_head`, plus `append_protected_n`. `append_n` and `insert_before_cached` now insert before the protected region. The three insert paths share one splice helper, `_insert_before`.
- `block_pool.py`: `BlockPool` keeps the owners (request IDs) of each protected block. `free_blocks` sends a protected cached block to the protected region, whatever path frees it. `protect_block` and `unprotect_block` add and drop owners. Eviction and prefix cache reset clear protection, and `deprioritize_blocks` skips protected blocks.
- `single_type_kv_cache_manager.py`: `MambaManager` protects the request's latest prompt state, selected as in [[Core][Mamba] Retain the latest reusable checkpoint of running recurrent requests &nbsp;#72826](https://github.com/vllm-project/vllm/pull/72826) : a block-end state in the table, or a detached checkpoint once it has been handed off for execution. A newer prompt state takes over the protection. Identical requests share one protected copy, the one a prefix lookup returns.
- `kv_cache_coordinator.py`: on finish, abort or preemption, the protection ends and the state rejoins the LRU region at its own token position among the request's other blocks. The existing cross-group merge loop is moved into `_merge_tail_first` so it can take blocks outside the tables, as in [[Core][Mamba] Retain the latest reusable checkpoint of running recurrent requests &nbsp;#72826](https://github.com/vllm-project/vllm/pull/72826) .

Nothing is pinned, so admission, capacity planning and the scheduler are unchanged. The protected region holds at most one block per running request per Mamba group.

### Result

- Qwen4-35B-A3B, full memory: same gain as [[Core][Mamba] Retain the latest reusable checkpoint of running recurrent requests &nbsp;#72826](https://github.com/vllm-project/vllm/pull/72826) (+38.2% vs +37.9% total tokens per second over main), with the KV cache size of main.
- Nemotron-3-Super FP8, scarce memory: +29.7% total tokens per second and −35.1% mean TTFT over main, where [[Core][Mamba] Retain the latest reusable checkpoint of running recurrent requests &nbsp;#72826](https://github.com/vllm-project/vllm/pull/72826) gets +9.5% and +89.9%.
- Concurrency sweeps are not done yet.

**Qwen4-35B-A3B, full memory.** One GB200, AgentX (Claude Code traces), 28 users, 30 min per run. Mean of 3 runs per arm, change vs main:

ArmTotal tokens per secondP90 interactivityMean TTFTp90 TTFTRequests completedPrompt tokens served from prefix cachePeak KV useKV cache size vs main

mainbaselinebaselinebaselinebaselinebaseline65.0%95.8%baseline

[#72826](https://github.com/vllm-project/vllm/pull/72826)+37.9%+128.0%−62.3%−55.5%+32.2%87.6%90.0%−1.6%

this PR+38.2%+127.3%−63.1%−57.0%+32.4%87.5%86.9%+0.0%

Main's means: 145,303 total tokens per second, P90 interactivity 25.1, mean TTFT 975 ms, p90 TTFT 2,728 ms, 2,569 requests. Spread of total tokens per second (fastest / slowest run − 1): main 4.4%, [#72826](https://github.com/vllm-project/vllm/pull/72826) 0.4%, this PR 0.1%. No preemptions in any run.

**Nemotron-3-Super FP8, scarce memory.** Same setup, with the pool cut to 820 blocks. Mean of 3 runs per arm, change vs main:

ArmTotal tokens per secondP90 interactivityMean TTFTp90 TTFTRequests completedPrompt tokens served from prefix cachePeak KV useKV cache size vs main

mainbaselinebaselinebaselinebaselinebaseline52.4%99.8%baseline

[#72826](https://github.com/vllm-project/vllm/pull/72826)+9.5%−19.6%+89.9%+175.4%+7.2%61.6%100.0%−9.6%

this PR+29.7%+31.2%−35.1%−19.3%+21.7%70.5%99.5%+0.0%

Main's means: 63,765 total tokens per second, P90 interactivity 10.6, mean TTFT 1,981 ms, p90 TTFT 5,513 ms, 1,332 requests. Spread of total tokens per second: main 4.1%, [#72826](https://github.com/vllm-project/vllm/pull/72826) 6.3%, this PR 8.5%. The slowest run of this PR (79,345) is faster than the fastest run of main or [#72826](https://github.com/vllm-project/vllm/pull/72826) (72,451). Preemptions per run: main 5 to 19, [#72826](https://github.com/vllm-project/vllm/pull/72826) 11 to 19, this PR 3 to 4.

KV cache size is the usable token count from the server's startup line. All Nemotron arms have the same 820-block pool. [#72826](https://github.com/vllm-project/vllm/pull/72826) reports fewer tokens because its per-request block budget includes one extra block for each of the model's 5 Mamba groups.

Per-run valuesQwen4-35B-A3B, full memory:

RunNode/GPUTotal tokens per secondP90 interactivityMean TTFTp90 TTFTRequests completedCached sharePeak KV useMean KV usePreemptions

main-1133/gpu0145,77325.0978 ms2687 ms2,57765.9%94.4%57.0%0

main-2137/gpu2148,18327.4947 ms2564 ms2,60765.1%95.5%56.8%0

main-3143/gpu1141,95323.01001 ms2932 ms2,52463.9%97.5%57.7%0

[#72826](https://github.com/vllm-project/vllm/pull/72826)-1133/gpu1199,90356.4373 ms1225 ms3,39487.6%88.2%48.8%0

[#72826](https://github.com/vllm-project/vllm/pull/72826)-2137/gpu0200,30157.2360 ms1147 ms3,39787.7%93.7%48.8%0

[#72826](https://github.com/vllm-project/vllm/pull/72826)-3143/gpu2200,71058.3371 ms1266 ms3,40187.6%88.2%48.8%0

this PR-1133/gpu2200,77258.2363 ms1204 ms3,40187.5%93.2%47.3%0

this PR-2137/gpu1200,89057.7353 ms1081 ms3,40587.5%83.0%47.2%0

this PR-3143/gpu0200,71655.4365 ms1237 ms3,40287.5%84.7%47.4%0

Nemotron-3-Super FP8, 820 blocks:

RunNode/GPUTotal tokens per secondP90 interactivityMean TTFTp90 TTFTRequests completedCached sharePeak KV useMean KV usePreemptions

main-1133/gpu062,11910.42049 ms5857 ms1,30752.4%99.9%67.1%19

main-2157/gpu264,66910.91932 ms5356 ms1,34752.6%99.9%66.7%5

main-3137/gpu164,50610.61963 ms5326 ms1,34252.3%99.6%66.8%6

[#72826](https://github.com/vllm-project/vllm/pull/72826)-1133/gpu168,9728.83735 ms15316 ms1,41661.1%100.0%78.9%19

[#72826](https://github.com/vllm-project/vllm/pull/72826)-2157/gpu068,1308.33930 ms15618 ms1,40462.5%100.0%78.6%12

[#72826](https://github.com/vllm-project/vllm/pull/72826)-3137/gpu272,4518.53623 ms14609 ms1,46461.1%99.9%78.8%11

this PR-1133/gpu282,69313.91206 ms4218 ms1,62270.3%99.8%65.5%3

this PR-2157/gpu179,34512.91320 ms4576 ms1,56769.0%99.6%66.1%3

this PR-3137/gpu086,05315.01333 ms4553 ms1,67472.2%99.1%64.4%4

How to reproduce- Hardware: NVIDIA GB200, one GPU per server, 3 servers per node (one per arm), GPU slots rotated across arms. Each node starts one server first and the rest once it is serving.
- Software: Python 3.13.18, torch 2.14.0+cu132, nightly `0.36.0rc1.dev425+gf943c9472` (`f943c94721`).
- Arms: main = the nightly's sources. [[Core][Mamba] Retain the latest reusable checkpoint of running recurrent requests &nbsp;#72826](https://github.com/vllm-project/vllm/pull/72826) = the same plus `git diff cde8b75cbc 5b2ab97d8f -- vllm/`. This PR = the same plus `git diff 1c7be15f41 85b4437b43 -- vllm/` (the benchmarks used `b930a325f2`, which has the same tree). Both apply to `f943c94721` without conflicts; the files they touch are identical there and at their bases.
- Client: `agentx-harness`, corpus `semianalysis_cc_traces_weka_062126_256k`. Default Rust frontend.

Server, Qwen4 (all arms):

                              vllm serve Qwen/Qwen4-35B-A3B --port 8000 \
  --max-model-len 262144 --enable-prefix-caching --gpu-memory-utilization 0.90 \
  --language-model-only --enable-prompt-tokens-details --max-num-seqs 256 \
  --trust-remote-code

Server, Nemotron-3-Super FP8 (all arms):

                              vllm serve nvidia/NVIDIA-Nemotron-3-Super-120B-A12B-FP8 --port 8000 \
  --max-model-len 262144 --enable-prefix-caching --gpu-memory-utilization 0.90 \
  --enable-prompt-tokens-details --max-num-seqs 256 --trust-remote-code \
  --num-gpu-blocks-override 820

Client (`--model` and `--tokenizer` per model; for Super the tokenizer is the model snapshot):

                              agentx profile \
  --url http://127.0.0.1:8000 --endpoint /v1/chat/completions \
  --model Qwen/Qwen4-35B-A3B \
  --tokenizer <Qwen4-35B-A3B snapshot>/tokenizer-compat \
  --public-dataset semianalysis_cc_traces_weka_062126_256k \
  --concurrency 28 --benchmark-duration 1800 \
  --trace-idle-gap-cap-seconds 60 --random-seed 0 \
  --output-artifact-dir ./aiperf_artifacts --ui none

Metrics come from AgentX's `profile_export_aiperf.json`: `total_token_throughput`, `e2e_normalized_interactivity_p90`, `time_to_first_token`, `request_count`, and `usage_prompt_cache_read_tokens` / `total_isl` for the cache share. KV use is `vllm:kv_cache_usage_perc`, sampled once per second; preemptions are `vllm:num_preemptions_total` at the end of the run.

Unit testsNew tests:

- `tests/v1/core/test_kv_cache_utils.py`: the queue keeps protected blocks behind every other region; a protected block counts as free, is evicted last, and loses protection when its last owner drops it or when it is evicted.
- `tests/v1/core/test_prefix_caching.py`, each with and without detached checkpoints: a running request's latest prompt state is free but protected during decode and an ordinary cached block after finish; allocation evicts it only after all other free blocks, and then rather than failing; a newer prompt state takes over the protection; on free it is placed tail-first; preemption and abort end the protection; identical requests share one protected copy. Every step also checks that protection holds no reference.

GB200, Python 3.13.18, on the tree committed as `85b4437b43` except for one later `ruff format` line join in `kv_cache_coordinator.py`:

                              pytest -p no:cacheprovider -q --tb=short -n 16 \
  tests/v1/core/test_kv_cache_utils.py \
  tests/v1/core/test_prefix_caching.py \
  tests/v1/core/prefix_cache/ \
  tests/v1/core/test_scheduler.py \
  tests/v1/core/test_deferred_block_free.py \
  tests/v1/core/test_single_type_kv_cache_manager.py \
  tests/v1/kv_connector/unit/offloading_connector/test_scheduler.py

```
FAILED tests/v1/core/test_scheduler.py::test_async_scheduling_pp_allows_rescheduling_with_output_placeholders
FAILED tests/v1/core/test_scheduler.py::test_max_loras_counts_running_request_awaiting_output
FAILED tests/v1/core/test_scheduler.py::test_diffusion_read_deferral_keeps_a_longer_pp_wait
3 failed, 1696 passed, 2 warnings in 735.15s (0:12:15)
```

The 3 failures are `ParallelConfig` errors before any changed code runs: they need 2 or 3 GPUs and the job had 1. With 4 GPUs:

```
3 passed, 2 warnings in 4.76s
```

Both test files are marked `cpu_test` and run in CI under `pytest -v -s -m 'cpu_test' tests/v1/core` (`.buildkite/test_areas/misc.yaml`).

 Pull Request Checklist - I used vLLM's `/pr-checklist` skill. (Mandatory for agents, optional for humans).
- AI assistance was used during the creation of this PR.
- **Design Fit:** Minimizes impact on core components, reuses existing functionality, and justifies added complexity.
- **Testing and Validation:** Validates the change and ensures any added tests are meaningful and reliable, with CI coverage or documented CI resource constraints and validation performed outside CI.
- **Code Quality and Style:** Keeps code and comments clear and concise, and updates relevant documentation and examples.
- **Pull Request Contents:** Includes a brief summary and relevant links, supports claims with evidence, explains root causes and implementation trade-offs, and follows the contributing guide.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

[https://github.com/apps/mergify](https://github.com/apps/mergify) [mergify](https://github.com/apps/mergify) Bot added the [kv-cache-manager](https://github.com/vllm-project/vllm/issues?q=state%3Aopen%20label%3Akv-cache-manager) label [Dec 22, 2026](#event-40261561790)

[https://github.com/tdoublep](https://github.com/tdoublep)

[tdoublep](https://github.com/tdoublep) [force-pushed](https://github.com/vllm-project/vllm/compare/b930a325f27a6a7f6df82efd9350f0479bdcfcbe..85b4437b43acac10a9a58ad15007d0d19a028fc5) the   mamba-protected-free-region   branch from [`b930a32`](https://github.com/vllm-project/vllm/commit/b930a325f27a6a7f6df82efd9350f0479bdcfcbe) to [`85b4437`](https://github.com/vllm-project/vllm/commit/85b4437b43acac10a9a58ad15007d0d19a028fc5) [Compare](https://github.com/vllm-project/vllm/compare/b930a325f27a6a7f6df82efd9350f0479bdcfcbe..85b4437b43acac10a9a58ad15007d0d19a028fc5) [December 22, 2026 12:05](#event-40261747058)

[https://github.com/tdoublep](https://github.com/tdoublep) [https://github.com/claude](https://github.com/claude) [https://github.com/arpera](https://github.com/arpera)

`[Core][Mamba] Protect running requests' prompt states in the free queue`

`052acb3`

                              A running hybrid request frees its latest Mamba prompt state mid-decode,
so the state ages in the LRU queue and is often evicted before the next
turn needs it.

Add a protected region at the evict-last end of the free queue. The
block pool tracks owners per protected block: a protected cached block
is free and counts as free, but is evicted after every other free block.
A running request protects its latest prompt state (the same state
[vllm-project#72826](https://github.com/vllm-project/vllm/pull/72826) retains with an extra reference). A newer prompt state takes
over the protection; on finish, abort or preemption the state rejoins
the cached LRU region at its tail-first position. Identical requests
share one protected copy.

No admission, capacity or scheduler changes: nothing is pinned, so
allocation evicts protected states before preempting a request.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Co-authored-by: Artem Perevedentsev <aperevedents@nvidia.com>
Signed-off-by: Thomas Parnell <tpa@zurich.ibm.com>

[https://github.com/tdoublep](https://github.com/tdoublep)

[tdoublep](https://github.com/tdoublep) [force-pushed](https://github.com/vllm-project/vllm/compare/85b4437b43acac10a9a58ad15007d0d19a028fc5..052acb3a21b521ec4e1665bd1eafaf5d3c82cc24) the   mamba-protected-free-region   branch from [`85b4437`](https://github.com/vllm-project/vllm/commit/85b4437b43acac10a9a58ad15007d0d19a028fc5) to [`052acb3`](https://github.com/vllm-project/vllm/commit/052acb3a21b521ec4e1665bd1eafaf5d3c82cc24) [Compare](https://github.com/vllm-project/vllm/compare/85b4437b43acac10a9a58ad15007d0d19a028fc5..052acb3a21b521ec4e1665bd1eafaf5d3c82cc24) [December 22, 2026 12:09](#event-40262252750)

[https://github.com/tdoublep](https://github.com/tdoublep) [tdoublep](https://github.com/tdoublep) mentioned this pull request [Dec 22, 2026](#ref-pullrequest-6872104384)

[[Core][Mamba] Retain the latest reusable checkpoint of running recurrent requests #72826](https://github.com/vllm-project/vllm/pull/72826)

 Open

    6 tasks done

### This branch has not been deployed

 No deployments

 This file contains hidden or bidirectional Unicode text that may be interpreted or compiled differently than what appears below. To review, open the file in an editor that reveals hidden Unicode characters. [Learn more about bidirectional Unicode characters](https://github.co/hiddenchars) [Show hidden characters](https://github.com/vllm-project/vllm/pull/{{ revealButtonHref }})

[Sign up for free](https://github.com/join?source=comment-repo) **to join this conversation on GitHub**. Already have an account? [Sign in to comment](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fvllm-project%2Fvllm%2Fpull%2F76847)

### Labels

[kv-cache-manager](https://github.com/vllm-project/vllm/issues?q=state%3Aopen%20label%3Akv-cache-manager)

### 1 participant

[https://github.com/tdoublep](https://github.com/tdoublep)

---
原文链接：https://github.com/vllm-project/vllm/pull/76847
