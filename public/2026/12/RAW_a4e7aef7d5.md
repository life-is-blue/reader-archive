---
id: "RAW_a4e7aef7d5"
title: "Skill-Venus 训练智能体在执行过程中搜索技能"
url: "https://dev.to/aimodels-fyi/skill-venus-trains-agents-to-search-for-skills-during-execution-5eno"
source: "DEV Community: machinelearning"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-13T13:46:18.000Z"
score: 82
read_time_min: 1
---

# Skill-Venus 训练智能体在执行过程中搜索技能

> Skill-Venus 为 AI 智能体引入按需技能检索框架，使其能够在任务执行过程中搜索所需流程技能，而非提前一次性检索；这一方法让任务得分提高 6.3%，同时将搜索调用次数减少 26.4%。

## 核心要点

- **动态按需检索技能，取代静态预先选择**：Skill-Venus 不再仅依据初始提示词，在执行前选定所有技能，而是允许智能体在执行过程中发现能力缺口后，逐步搜索并加载技能。
- **通过元技能实现结合上下文的搜索**：该框架将搜索和技能加载视为一种元技能：智能体根据当前执行状态构造查询、查看候选技能描述，并获取完整指令。
- **任务表现与搜索效率均得到可量化提升**：在 3 种智能体模型上，Skill-Venus 将端到端任务得分提高了 6.3%，Recall@5 最高提升 13.27 个百分点，同时将搜索调用总次数减少了 26.4%。

## 正文

*This is a Plain English Papers summary of a research paper called [Skill-Venus Trains Agents to Search for Skills During Execution](https://aimodels.fyi/papers/arxiv/skill-venus-towards-agent-oriented-skill-search?utm_source=devto&utm_medium=referral&utm_campaign=arxiv_papers). If you like these kinds of analyses, you can find more AI and machine-learning research on [AIModels.fyi](https://aimodels.fyi?utm_source=devto&utm_medium=referral&utm_campaign=arxiv_papers) or follow us on [Twitter](https://x.com/aimodelsfyi).*

## On-demand skill search improves task scores while using fewer searches

Skill-Venus trains a skill retriever for agents that search while working, rather than selecting all skills from the initial request. Across three agent models, it raises average end-to-end task scores by 6.3% and cuts search calls by 26.4%; on agent-issued queries, it improves Recall@5 by as much as 13.27 percentage points over the corresponding base model. The central idea is to retrieve for the agent’s current need, then search again if execution reveals another gap.

The authors package search and skill loading as a “meta-skill”: agents formulate a query from their current execution state, inspect candidate descriptions, fetch a chosen skill’s full instructions, and resume work. This differs from one-shot retrieval, where the user’s entire request is the only query and skills are chosen before execution begins. For broader context on why reusable procedures matter beyond atomic tools, see the [agent skills survey](https://aimodels.fyi/papers/arxiv/comprehensive-survey-agent-skills-taxonomy-techniques-applications?utm_source=devto&utm_medium=referral&utm_campaign=arxiv_papers); Skill-Venus focuses specifically on finding those procedures at the moment an agent needs them....

**[Continue reading the full paper summary on AIModels.fyi →](https://aimodels.fyi/papers/arxiv/skill-venus-towards-agent-oriented-skill-search?utm_source=devto&utm_medium=referral&utm_campaign=arxiv_papers)**

---
原文链接：https://dev.to/aimodels-fyi/skill-venus-trains-agents-to-search-for-skills-during-execution-5eno
