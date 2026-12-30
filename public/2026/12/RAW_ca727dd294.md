---
id: "RAW_ca727dd294"
title: "如果你的数据分析智能体能在请求之间持续学习，会怎样？"
url: "https://blog.github.com/ai-and-ml/github-copilot/qubot-season-two-how-githubs-in-house-analytics-agent-learned-to-dream/"
source: "The GitHub Blog"
category: "Programming_Technology"
type: "ARTICLE"
published_at: "2026-12-23T00:00:00.000Z"
score: 92
read_time_min: 5
---

# 如果你的数据分析智能体能在请求之间持续学习，会怎样？

> GitHub 构建了一个能够自我学习的 Copilot 数据分析智能体 Qubot，通过在请求之间自动整理查询历史并复盘会话日志来提高准确性。

## 核心要点

- **GitHub 构建了由 Copilot 驱动的数据分析智能体 Qubot；借助经过整理的上下文层，它的运行速度提高了 3 倍，准确性也更高。**：在实验中，智能体利用经过整理的上下文层和内部查询日志，能够更快、更准确地回答数据仓库相关问题。
- **两个自动学习循环会在请求之间运行，以改进智能体。**：每晚运行的循环会根据真实用户查询构建可搜索的查询库；每周运行的循环会检查会话日志，查找重复出现的问题，并通过拉取请求提出修复方案。
- **每晚运行的查询库会提取、整理、描述并保存可复用查询，以便按需使用。**：系统会根据查询的采用情况、新近程度和深度进行排序，以通俗易懂的语言加以描述，并存入分区表。这样，Qubot 就能在处理请求时检索相关示例，使难题的准确率提高约 20 个百分点，同时不会增加延迟。
- **每周进行的会话日志复盘会发现反复出现的问题，并通过拉取请求提出修复方案。**：系统会查找目录条目过时、类型不一致等重复错误，检查当前代码库状态，并创建一个拉取请求来修复问题根源，让 Qubot 能在问题影响用户之前解决问题。

## 正文

Earlier this year, we built a Copilot-powered analytics agent to retrieve data and make it easy for teams to self-serve their own data and insights.

A curated context layer helped the agent, which we call Qubot, answer questions about GitHub’s data warehouse more accurately and three times faster in our experiments. We cover this in depth in [our first post about Qubot](https://github.blog/ai-and-ml/github-copilot/how-we-built-an-internal-data-analytics-agent/).

But some of the most useful context lived outside the catalog. It was in the queries Hubbers wrote every day and in Qubot’s own session logs, where the same errors and retries kept showing up.

Searching months of history for every question would add too much time and cost. So we built two automated learning loops that run between requests.

This is our first step toward a self-improving agent. Here’s how we built both loops, how we decide which lessons to carry forward, and how much better Qubot got at answering the hard questions.

##

These automations run separately from Qubot's user-driven tasks, allowing them to search through more history than Qubot could while responding to a user request.

Both learning loops produce context artifacts, but every artifact must follow three core principles:

If an artifact doesn’t follow these principles, it’s most likely noise and should be left out because it wastes tokens, competes with more useful knowledge, and can even misdirect the agent. The goal here is to identify lessons that make Qubot better at solving future tasks rather than accumulate as much context as possible.

For Qubot, we put this into practice with two different schedules and outputs. A nightly automation builds a searchable library from queries that Hubbers already write. A weekly automation reviews Qubot's session logs and proposes focused fixes through pull requests. Each learning loop runs as frequently as possible, but only when enough evidence has accumulated to make its output meaningful.

##

Our query logs are full of dashboard refreshes, health checks, and queries that run again and again with a different date. To build a library Qubot can learn from, we need to find the queries that capture a reusable way to answer a real question. Our nightly job does that in four stages.

![](https://blog.github.com/media/blog/qubot-season-two-how-githubs-in-house-analytics-agent-learned-to-dream/nightly-query-library-pipeline.png)

**Observe a broad set of work:** Pull raw query history from both query engines over a rolling lookback window.

**Curate the queries:** Raw query logs can be noisy. Turning that noise into a query library worth learning from requires three filtering stages.

An agent views each query and generates a description of what business problem it answers or what insights the query provides. This makes each query searchable by intent rather than SQL or KQL query text. We store descriptions by engine, fingerprint, prompt version, and model, so we don't spend tokens redescribing the same query every night.

Each enriched query is then written to a daily partitioned table that is searchable by Qubot at request time.

###

We evaluated the query-history automation with our offline evaluation framework, which we use for every Qubot change. We ran a test suite of easy, medium, and hard questions against a baseline with the feature disabled.

With the library enabled, accuracy on hard questions rose by about 20 percentage points, with no meaningful increase in response time.

When Qubot finds a past query that answers a similar question, the example shows it which tables to use, how to join them, and how to aggregate the results. In some cases, Qubot can adapt the query with only minor changes.

##

The second automation analyzes Qubot's past session logs to find ways to improve.

Recall how Qubot works: when someone posts a question via the Qubot chat interface, a Copilot Cloud Agent session gets triggered in the Qubot GitHub repository. Each of those conversations leaves behind a complete session log containing Qubot's reasoning, tool calls, failed queries, retries, and user corrections.

We never used those logs, despite suspecting they were our richest signal about Qubot's weaknesses because we didn’t have an easy way to act on them. Reading a week of session logs by hand is a full-time job, and the payoff from any single log is close to zero. The value appears only in aggregate, making this work especially well-suited for automation.

For this learning loop, we scheduled repository-specific Copilot automation that analyzes Qubot's past agent sessions and identifies improvements to its skills, agent instructions, and data catalog. It looks for recurring failure patterns like the same error, user correction, missing instruction, or catalog gap. When it finds one, it checks the pattern against the current state of the repository and opens a single pull request. It runs weekly and we’ve been merging a steady stream of improvements since launch.

Here are two examples:

- **A catalog fix:** In one of the weekly automations, Qubot repeatedly tried and failed to use a table path mentioned by our data catalog. Each session eventually succeeded, so the issue was never detected by the user. The agent was able to attribute the issue to stale documentation that went unnoticed, and it opened a pull request to correct the catalog entry.
- **A skill fix:** Another week, the automation found that Qubot’s KQL guidance assumed column types were consistent across databases. When the types differed, Qubot’s first query failed and it had to retry. The automation opened a pull request to update the guidance so Qubot could account for those differences on the first try.

Qubot recovered in both cases, so the underlying problems were easy to miss by busy teams. Reviewing sessions together lets the automation spot recurring failures and propose fixes before Qubot has to work around them again.

##

Qubot now has two ways to learn between requests. Every night, it gains new examples from queries real Hubbers have run. Every week, a review of its session logs looks for recurring problems and proposes fixes through pull requests.

Our mission remains making access to data and insights at GitHub truly self-serve. Giving Qubot a way to learn between runs brings us closer to that goal and marks a meaningful step toward agents that can improve themselves over time.

---
原文链接：https://blog.github.com/ai-and-ml/github-copilot/qubot-season-two-how-githubs-in-house-analytics-agent-learned-to-dream/
