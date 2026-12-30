---
id: "RAW_be8bc7a530"
title: "GitHub - BlackBadHope/causal-damper：零依赖、只读的 GitHub PR 取证 CLI，可衡量 AI 智能体 PR 弃置、代码块反复改动、机器人回滚和未经审核的合并"
url: "https://github.com/BlackBadHope/causal-damper"
source: "Hacker News - Newest: \"AI Agent\""
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-15T13:46:49.000Z"
score: 80
read_time_min: 3
---

# GitHub - BlackBadHope/causal-damper：零依赖、只读的 GitHub PR 取证 CLI，可衡量 AI 智能体 PR 弃置、代码块反复改动、机器人回滚和未经审核的合并

> 这是一款零依赖 CLI 工具，可分析 GitHub 仓库中 AI 智能体的 PR 行为，衡量 5 个旗舰 AI 编程仓库中的 PR 弃置率、回滚循环和未经审核的合并。

## 核心要点

- **CausalDamper 测得公开仓库中的 AI 智能体 PR 弃置率最高可达 60%。**：对 cline/cline 的分析显示，60% 被归因于 AI 的 PR 未合并便遭弃置，浪费了 CI 运行时间和维护者的审核时间，表明 AI 辅助开发工作流存在显著的隐性成本。
- **真实的机器人提交被人工回滚的情况会在数小时内发生，openclaw/openclaw 中有 43.3% 的 PR 来自编程智能体。**：该工具检测到一个机器人 PR（#208979），在 4.06 小时内被人工回滚（#209195），且没有任何正式的 GitHub APPROVED 审核，凸显了建立更完善监督机制的必要性。
- **openclaw/openclaw 和 anomalyco/opencode 中，100% 的 AI PR 都存在「僵尸绿灯」合并（没有人工审核）。**：分析发现，已合并的 AI PR 往往缺少适当的人工审核：openclaw/openclaw 中有 3/3（100%），anomalyco/opencode 中有 11/11（100%）属于「僵尸绿灯」合并，引发了对质量和安全性的担忧。
- **过滤掉了 3 类噪声来源：锁文件变更、内部镜像机器人和有意创建的堆叠式 PR。**：初步原始分析出现了一些误报，例如 OpenHands 中有 28 次代码块来回变动（其中 17 次来自 dependabot），以及 openai/codex 中有 90% 的 AI PR（其中 43 个来自 copyberry 机器人）；改进过滤逻辑后，这些情况现已排除。

## 正文

# CausalDamper

**Zero-dependency, read-only GitHub PR forensics CLI (`gh api`) that measures real AI-agent PR abandonment, hunk-level thrashing, bot→human reverts, and unreviewed ("Zombie-Green") merges.**

No npm installs. No tokens to configure beyond `gh auth status`. Read-only by design.

## Quickstart (1 command)

Requires **Node.js >= 20** and authenticated [GitHub CLI (`gh`)](https://cli.github.com/).

   git clone https://github.com/BlackBadHope/causal-damper.git
cd causal-damper
node analyze_repo.mjs openclaw/openclaw cline/cline --prs 60 --detail 25 --out report.json

Example output:

```
openclaw/openclaw (395455★) | AI/Bot PRs=26/60 (43.3%) | AgentAbandon=0% | Reverts=1 | HunkThrash48h=1 | alpha=0.042 | ZombieGreen=3/3 (100%) | Net/Gross=18/19
cline/cline (71998★) | AI/Bot PRs=10/60 (16.7%) | AgentAbandon=60% | Reverts=0 | HunkThrash48h=1 | alpha=0.04 | ZombieGreen=1/11 (9.1%) | Net/Gross=11/11
```

## 300-PR Live Benchmark Across 5 Flagship AI Coding Repos

Full reproducible JSON snapshot (captured `2026-11-30`): [`benchmarks/live_5repo_benchmark_2026-11-30.json`](https://github.com/BlackBadHope/causal-damper/blob/main/benchmarks/live_5repo_benchmark_2026-11-30.json).

### Why naive PR churn metrics lie (3 false-positive traps filtered out)

Our first raw pass reported *"OpenHands has 28 hunk oscillations (alpha=0.371)"* and *"openai/codex is 90% AI PRs"*. Manual inspection of the underlying PRs exposed three massive noise traps that `analyze_repo.mjs` now filters out by default:

- **Lockfile & i18n noise:** 17 of 28 "oscillations" in `OpenHands` were `dependabot[bot]` touching `package-lock.json` / `package.json`.
- **Internal mirror bots:** 43–44 of 60 PRs in `openai/codex` were OpenAI's internal monorepo sync bot `copyberry[bot]`, not an autonomous coding agent.
- **Intentional stacked `feat:` PRs:** rapid consecutive PRs by the same author on adjacent lines in `opencode` were planned feature stacks, not fix/revert loops.

### Clean results after de-noising

Repository (`2026-11-30`)StarsCoding-Agent / AI PRs (of 60)AI-PR Abandonment (`AgentAbandon`)Overall Closed-UnmergedHunk-Thrash 48h (`alpha`)Explicit RevertsUnreviewed Merges (`Zombie-Green`)

**`openclaw/openclaw`**395,455**26 / 60 (43.3%)**0%5.3%**1 (`0.042`)****1** (`#208979→#209195`, 4.06h)3 / 3 (100%)

**`cline/cline`**71,998**10 / 60 (16.7%)****60%****45.0%****1 (`0.040`)**01 / 11 (9.1%)

**`anomalyco/opencode`**230,1344 / 60 (6.7%)0%**45.0%**0 (`0.000`)011 / 11 (100%)

**`OpenHands/OpenHands`**94,6023 / 60 (5.0%)0%**36.1%**0 (`0.000`)03 / 7 (42.9%)

**`openai/codex`**136,8601 / 60 (1.7%)*0%0%0 (`0.000`)00 / 0 (mirror)*

**`openai/codex`: 43/60 PRs in sample were `copyberry[bot]` internal mirror syncs and excluded from `coding_agent_bot`.*

### What the data actually shows

- **AI-PR Slop & Abandonment Tax:** In public repos, the dominant visible cost isn't runaway 10,000-PR loops — it's **up to 60% of closed AI-attributed PRs (`cline/cline`) getting abandoned unmerged** (and 36–45% overall closed-unmerged PR waste), burning CI minutes and maintainer review hours.
- **Real Bot → Human Revert Loops:** In `openclaw/openclaw`, **43.3%** of recent PRs came from coding-agent bots (`roboclaw-bot`, etc.), including a real **bot PR → human revert in 4.06h** (`#208979` → `#209195` on the same file) with 0 formal GitHub `APPROVED` reviews.
- **Private Repo Blind Spot:** Public repos absorb AI churn via manual maintainer gates; runaway CI/agent burn hides inside *private* repos with auto-push or auto-merge permissions.

## Metrics Reference

- **`AI/Bot PRs`**: PRs attributed to coding agents (bot logins, `Co-Authored-By` / AI body tags, agent branch prefixes — excluding `dependabot`, `renovate`, `copyberry`, `mergify`, `release-please`, etc.).
- **`AgentAbandon`**: `closed_unmerged / (merged + closed_unmerged)` for AI-attributed PRs.
- **`HunkThrash48h (alpha)`**: Fraction of diff-inspected PRs that are `fix`/`revert` PRs touching overlapping diff hunks (`±5` lines, excluding lockfiles/i18n) within 48 hours of an earlier PR.
- **`ZombieGreen`**: Merged non-mirror PRs with `0` non-author human `APPROVED` reviews on GitHub.
- **`Net/Gross`**: `gross_merged - (explicit_reverts + hunk_churned_merged)` over `gross_merged`.

## Run unit tests

   node test_smoke.mjs

## License

MIT

---
原文链接：https://github.com/BlackBadHope/causal-damper
