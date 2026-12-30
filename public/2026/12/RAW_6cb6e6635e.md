---
id: "RAW_6cb6e6635e"
title: "[修复] hicache/nixl：淘汰最近最少使用的 L3 页面，而非最早写入的页面 · stars-spark · Pull Request #60917 · sgl-project/sglang"
url: "https://github.com/sgl-project/sglang/pull/60917"
source: "sglang · Open PRs"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-23T19:31:29.000Z"
score: 90
read_time_min: 4
---

# [修复] hicache/nixl：淘汰最近最少使用的 L3 页面，而非最早写入的页面 · stars-spark · Pull Request #60917 · sgl-project/sglang

> 该 PR 修复了 NIXL 文件清理器，使其淘汰最近最少使用的 L3 页面，而非最早写入的页面，并在读取时刷新 mtime，从而改善前缀缓存。

## 核心要点

- **新增 HiCacheL3Cleaner.touch()，在成功读取后刷新文件 mtime**：只有 TP rank 0 会更新 mtime，并使用组内最新的时间戳，从而避免频繁访问的前缀页面被过早淘汰。
- **在成功读取 FILE 后，于 HiCacheNixl._batch_xfer 中调用 touch**：v1 和 v2 的读取路径现在都会确保清理器看到更新后的时间戳，从而更准确地跟踪 L3 缓存条目的最近使用情况。
- **为清理器行为添加全面的单元测试**：测试确认最近读取的页面会保留，而较新但未读取的页面会被淘汰；同时，刷新失败不会导致读取失败。
- **基准测试显示 L3 命中率大幅提升，无法访问的文件也被清除**：多个工作负载的 L3 命中率升至 100%，无法访问的文件降至 0%；刷新 256 个文件仅带来约 0.4 ms 的开销。

## 正文

[Skip to content](#start-of-content)

{{ message }}

[https://github.com/stars-spark](https://github.com/stars-spark)
### stars-spark commented Dec 23, 2026 • edited by github-actions Bot

        Copy link     Copy Markdown

## Motivation

The NIXL FILE cleaner orders cache-key groups by file mtime, and nothing refreshes the mtime when a page is read, so it evicts by write time rather than by last use.

This hits prefix caching where it hurts. The shared system prompt and the first turns of a conversation are written first, so they are deleted first, no matter how often they are read. Lookups need a contiguous prefix, so the later pages that stay on disk cannot be hit until the missing prefix is recomputed and written back.

The `file` and `fast_file` backends already bump recency on a read hit; the NIXL backend does not.

## Modifications

- Add `HiCacheL3Cleaner.touch()`, which refreshes the mtime of the given files. Only TP rank 0 does it: the cleaner takes the newest mtime in a group, so one rank keeps the whole logical page. A failure is logged at debug level and does not fail the read.
- Call it from `HiCacheNixl._batch_xfer` after a successful FILE read, when the built-in cleaner is enabled. Both the v1 and v2 read paths go through this function.
- Update the README.

Pages served from L1 or L2 do not reach this path, so they do not refresh their L3 copy.

## Accuracy Tests

Not applicable. The change only affects which L3 files are deleted.

New tests, both failing without the fix:

- `test_hicache_nixl_cleaner.py`: an old page that was read recently survives, and a newer unread page is evicted.
- `test_hicache_nixl_storage.py`: a read hit refreshes the files, a failed read does not, and a failed refresh does not fail the read.

## Speed Tests and Profiling

The same request sequence before and after the change, with NIXL 1.6.0 (POSIX) on a small tmpfs partition. The cleaner reads the real disk usage. The host pool is the mock from the unit tests, and every lookup goes to L3, so a deployment with many L2 hits will see a smaller difference.

WorkloadPartitionL3 hit rate, mainL3 hit rate, this PRUnreachable files left after cleanup, main → this PR

Shared system prompt12 MiB99.2%100%20% → 0%

Shared system prompt4 MiB95.9%100%21% → 1%

Multi-turn chat12 MiB99.1%100%49% → 2%

Multi-turn chat6 MiB92.5%98.7%49% → 5%

Refreshing 256 files takes about 0.4 ms on local ext4. I have not measured a network filesystem.

## Checklist

- Format your code according to the [Format code with pre-commit](https://docs.sglang.io/developer_guide/contribution_guide.html#format-code-with-pre-commit).
- Add unit tests according to the [Run and add unit tests](https://docs.sglang.io/developer_guide/contribution_guide.html#run-and-add-unit-tests).
- Update documentation according to [Write documentations](https://docs.sglang.io/developer_guide/contribution_guide.html#write-documentations).
- Provide accuracy and speed benchmark results according to [Test the accuracy](https://docs.sglang.io/developer_guide/contribution_guide.html#test-the-accuracy) and [Benchmark the speed](https://docs.sglang.io/developer_guide/contribution_guide.html#benchmark-the-speed).
- Follow the SGLang code style [guidance](https://docs.sglang.io/developer_guide/contribution_guide.html#code-style-guidance).

### CI States

Latest PR Test (Base): ⊘ **Skipped** -- a maintainer comments `/tag-and-rerun-ci` to run CI tests.

                              Latest PR Test (Extra): ⊘ **Skipped** -- `run-ci-nv-extra` is deprecated. Use `/rerun-test ` for the affected tests.

                              Latest PR Test (AMD ROCm 10): ⚠️ [Run #51321579440](https://github.com/sgl-project/sglang/actions/runs/51321579440)

Tip

Base CI only covers the core cases, and its workload may not exercise your change. Use `/rerun-test` to run the tests your change touches, or copy this prompt for an agent:

```
Find the registered tests this PR affects and run them with /rerun-test, following https://github.com/sgl-project/sglang/blob/main/.agents/skills/rerun-test/SKILL.md
```

[https://github.com/stars-spark](https://github.com/stars-spark)

`[Fix] hicache/nixl: Evict least recently used L3 pages instead of the…`

`199945a`

                              … oldest written

The NIXL FILE cleaner orders cache-key groups by mtime, and nothing
refreshed the mtime on a read, so shared prefixes, which are written
first, were deleted first no matter how often they were read.

Refresh the mtime from TP rank 0 after each successful FILE read. The
cleaner takes the newest mtime in a group, so one rank is enough.

Signed-off-by: Jiale Li <3560701871lijiale@gmail.com>

[https://github.com/apps/copilot-pull-request-reviewer](https://github.com/apps/copilot-pull-request-reviewer)

[Copilot](https://github.com/apps/copilot-pull-request-reviewer) AI adaptive review requested due to automatic review settings [December 23, 2026 11:31](#event-40417838515)

[https://github.com/apps/claude](https://github.com/apps/claude)

** [claude](https://github.com/apps/claude) Bot ** reviewed  [Dec 23, 2026](#pullrequestreview-6478374657)

[View reviewed changes](https://github.com/sgl-project/sglang/pull/60917/files/199945a021dc63203c093644a67e5abb6ed61cb2)

### claude Bot left a comment

        Copy link     Copy Markdown

## Claude Code Review

This pull request is from a fork — automated review is disabled. A repository maintainer can comment `@claude review` to run a one-time review.

[https://github.com/apps/copilot-pull-request-reviewer](https://github.com/apps/copilot-pull-request-reviewer)

** [Copilot](https://github.com/apps/copilot-pull-request-reviewer) AI ** reviewed  [Dec 23, 2026](#pullrequestreview-6478376215)

### Copilot AI left a comment

        Copy link     Copy Markdown

 Contributor

Copilot was unable to review this pull request because the user who requested the review has insufficient remaining quota. Try requesting a review at a lower effort level.

[https://github.com/apps/github-actions](https://github.com/apps/github-actions) [github-actions](https://github.com/apps/github-actions) Bot added [documentation](https://github.com/sgl-project/sglang/issues?q=state%3Aopen%20label%3Adocumentation) [hicache](https://github.com/sgl-project/sglang/issues?q=state%3Aopen%20label%3Ahicache) labels [Dec 23, 2026](#event-40417866233)

### This branch has not been deployed

 No deployments

 This file contains hidden or bidirectional Unicode text that may be interpreted or compiled differently than what appears below. To review, open the file in an editor that reveals hidden Unicode characters. [Learn more about bidirectional Unicode characters](https://github.co/hiddenchars) [Show hidden characters](https://github.com/sgl-project/sglang/pull/{{ revealButtonHref }})

[Sign up for free](https://github.com/join?source=comment-repo) **to join this conversation on GitHub**. Already have an account? [Sign in to comment](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fsgl-project%2Fsglang%2Fpull%2F60917)

### Labels

[documentation](https://github.com/sgl-project/sglang/issues?q=state%3Aopen%20label%3Adocumentation) [hicache](https://github.com/sgl-project/sglang/issues?q=state%3Aopen%20label%3Ahicache)

### 2 participants

[https://github.com/stars-spark](https://github.com/stars-spark) [https://github.com/apps/copilot-pull-request-reviewer](https://github.com/apps/copilot-pull-request-reviewer)

---
原文链接：https://github.com/sgl-project/sglang/pull/60917
