---
id: "RAW_ab4fb5fdbb"
title: "Memnos 如何在 LoCoMo 上达到 92.2%，且查询时无需调用 LLM"
url: "https://memnos.net/blog-v0211-benchmarks.html"
source: "Hacker News - Newest: \"LLM\""
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-18T22:10:45.000Z"
score: 91
read_time_min: 3
---

# Memnos 如何在 LoCoMo 上达到 92.2%，且查询时无需调用 LLM

> Memnos v0.2.11 在智能体记忆基准 LoCoMo 上达到 92.2%，查询时零 LLM 调用，本地查找延迟为 164 ms，并通过五大架构支柱实现这一成绩：混合搜索、时间锚定、双时态属性替代、实体图检索和平衡的上下文组装。

## 核心要点

- **查询时零 LLM 调用，在 LoCoMo 上达到前沿准确率，延迟仅为 164 ms。**：在完整的 10 段对话 LoCoMo 基准上，Memnos v0.2.11 使用 gpt-4.1 时得分为 92.2%，使用 gpt-4o-mini 时得分为 87.3%；默认记忆召回严格保持零 LLM 调用，本地查找延迟为 164 ms p50，避免了多数高分系统所用多轮 LLM 循环带来的延迟和成本。
- **五大架构支柱以确定性、本地优先的机制取代基于 LLM 的检索。**：这些支柱包括：AND 优先的词法与向量混合搜索（RRF）；写入时的时间锚定与共指窗口；带审计历史的令牌级双时态替代机制；按相似度排序的实体图，以及无需 LLM 的第二阶段溯源扩展；还有通过具备信封安全机制的关联记忆汇总实现的分章节平衡上下文组装。它们共同消除了查询时使用 LLM 改写、评估或总结内容的必要。
- **严格的留出验证与双评审器评估确保结果可复现。**：开发过程中只使用了对话 s0–s2；未参与开发的 7 段对话留出集（s3–s9，共 1，155 个问题）在标准评审器下的 Hit@Context 达到 95.06%，准确率达到 91.34%/86.23%。每次运行的结果都通过原样复现 Mem0/EverMemOS gpt-4o-mini 评审器和严格的 gpt-4o 评审器进行发布，所有原始预测文件也都已提交至 GitHub。
- **生产环境加固措施包括低于 200 ms 的延迟、O(1) 压缩处理和密码学规则完整性保障。**：默认的 6 路召回延迟为 164 ms p50，固定规则准确率为 100%；Memnos 中继延迟为 127.5 ms，并可确定性地脱敏机密信息；日志大小从 256 KB 到 5 MB 时，PreCompact 钩子的延迟始终保持在 161–202 ms；Ed25519 签名规则隔离机制通过 5/5 项测试，可在读取时丢弃未签名或注入的约束规则。
- **可选深度模式只增加少量 LLM 调用，用于复杂的多跳研究。**：通过显式指定 `mode:「deep」`，Memnos 会并行拆解查询，并通过第二轮充分性检查在查询时调用 LLM 1–2 次，使开放域推理准确率提升 5.2 个百分点（75.0% → 80.2%）；日常钩子和 MCP 调用仍采用零 LLM 调用的标准模式。

## 正文

[← Engineering Blog](https://memnos.net/blog.html) &nbsp;·&nbsp; December 17, 2026 &nbsp;·&nbsp; 6 min read

Inside the five retrieval pillars in Memnos v0.2.11 — reaching 92.2% (gpt-4.1) and 87.3% (gpt-4o-mini) on full 10-conversation LoCoMo with zero extra model calls on recall, 164 ms local lookup, and every raw prediction file checked into GitHub.

Most high-scoring agent memory benchmarks rely on multi-round LLM loops at query time — rewriting queries, grading intermediate passages, and summarizing retrieved notes on every turn. That works in a paper, but in real coding-agent hooks or production AI apps it adds seconds of latency and unpredictable token bills.

In **Memnos v0.2.11**, our goal was simple: hit frontier accuracy on the full 10-conversation LoCoMo benchmark (1,540 scored questions across 5,882 turns) while keeping default recall strictly at **zero query-time LLM calls** and preserving **164 ms** local lookup latency.

## The five architectural pillars in v0.2.11

### 1. Hybrid vector + resilient lexical search (AND-first with stemmed OR fallback)

Natural-language questions rarely match every single word inside one stored fact or turn. Memnos runs strict AND lexical matching first, then automatically falls back to a Unicode-preserving stemmed OR query ranked with `ts_rank_cd` across facts, verbatim turns, and episode summaries — fused with vector similarity via Reciprocal Rank Fusion (RRF). Exact names, identifiers, and rare terms stay sharply retrievable alongside semantic paraphrases.

### 2. Historical timestamps, coreference windows, and date grounding at write time

`POST /remember` supports historical `observed_at` timestamps (clamped safely and ignored on security rules), a 3-turn prior-session coreference window so short replies resolve cleanly into standalone facts, and an explicit opt-in `profile: "conversation"` with word-boundary relative-date grounding.

### 3. Token-level bi-temporal supersession

When a single-valued attribute changes (`lives_in`, `works_at`), Memnos closes out the superseded row with `valid_to` inside a transaction while preserving full audit history. Token-based predicate matching ensures multi-valued actions and relationships accumulate cleanly without false overwrites.

### 4. Similarity-ranked entity graph & Stage-2 provenance expansion

Instead of dumping recent facts for a mentioned entity, Memnos ranks direct 0-hop entity facts and 1/2-hop graph neighbors by relevance to the query. Zero-LLM Stage-2 expansion then pulls predicate siblings, provenance-linked source turns, ±1 adjacent session turns, and 2nd-hop bridge entities — scoring expansion rows directly into the local cross-encoder reranker.

### 5. Section-balanced context assembly & envelope-safe entity rollups

With opt-in `budget: "auto"`, facts, verbatim turns, parallel-summarized session episodes, and chronologically deduplicated entity `[profile]` rollups share balanced budgets inside ~3,938 tokens (vs. 26,000+ for full conversation history). Any peer-authored item in a profile rollup is HTML-escaped and wrapped in an untrusted `` data envelope.

## Verified v0.2.11 LoCoMo Results (n = 1,540)

Because memory scores vary heavily by judge rubric, we publish every run under **both** the verbatim open-source Mem0 / EverMemOS `gpt-4o-mini` judge (`benchmarks/regrade_judge.py`) and our strict `gpt-4o` judge:

Configuration (`v0.2.11`)Query LLMsMem0 `gpt-4o-mini` JudgeStrict `gpt-4o`Hit@Context

**Zero-LLM `standard` + `gpt-4o-mini`****0****87.27%****73.83%****95.06%**

**Zero-LLM `standard` + `gpt-4.1`****0****92.21%****82.99%****95.00%**

Opt-in `mode: "deep"` + `gpt-4.1`1–292.14% *(Open-Domain 80.2%)*82.01%94.61%

> Holdout validation: Development used only conversations `s0..s2`; the untouched 7-conversation holdout (`s3..s9`, 1,155 questions) achieved 95.06% Hit@Context and 91.34% (`gpt-4.1`) / 86.23% (`gpt-4o-mini`) under the standard judge.

## Opt-in `mode: "deep"` for complex multi-hop research

Everyday hooks and MCP calls stay on **0 query-time LLM calls** (`mode: "standard"`). When a developer or agent explicitly needs multi-hop synthesis, `memnos recall --deep` (or MCP `mode: "deep"`) runs parallel query decomposition plus a Round-2 sufficiency check — lifting Open-Domain inferential accuracy by **+5.2 pp** (75.0% → 80.2%).

## Production latency & security verified at $0

- **Default local 6-arm recall (`n=60`, 0 query LLMs):** `p50 = 164.0 ms` with 100% pinned-rule accuracy.
- **Zero-LLM `memnos relay`:** `p50 = 127.5 ms` with 100% deterministic secret redaction.
- **Bounded `PreCompact` hook:** flat O(1) `161–202 ms` across 256 KB, 1 MB, and 5 MB logs.
- **Rule Quarantine & Ed25519 Signed Rules:** **5/5 (100%) PASS**, dropping unsigned or directly injected constraint rows at read time.

## Install or upgrade to v0.2.11

```
curl -fsSL https://raw.githubusercontent.com/thameema/memnos/master/install.sh | sh
memnos upgrade
```

### Inspect the full benchmark proof on GitHub

Browse every raw prediction file, dual-judge rubric, and one-command reproduce script in the repository.

[Detailed benchmarks on GitHub](https://github.com/thameema/memnos/tree/master/benchmarks) [Request Cloud early access](https://memnos.net/pricing.html#cloud-access)

---
原文链接：https://memnos.net/blog-v0211-benchmarks.html
