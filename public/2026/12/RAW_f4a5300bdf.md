---
id: "RAW_f4a5300bdf"
title: "Freehand 在 11 项前沿模型对比中全部胜出，却在 3 个更便宜的模型上落败"
url: "https://towardsdatascience.com/freehand-vs-codex-the-25-per-failure-break-even-for-agent-harnesses/"
source: "Towards Data Science"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-17T22:00:00.000Z"
score: 90
read_time_min: 6
---

# Freehand 在 11 项前沿模型对比中全部胜出，却在 3 个更便宜的模型上落败

> 一篇 2026 年 12 月发布的 arXiv 论文显示，在 11 项前沿模型对比中，Freehand 将每项任务的成本降低了 49.2%，但在 3 个更便宜的模型上表现落后，揭示了选择智能体框架时每次失败约 $25 的盈亏平衡点。

## 核心要点

- **Freehand 在 11 项前沿模型对比中胜过厂商提供的框架，但在 3 个更便宜的模型上落败。**：在 GPT-6-astra、Claude Opus 5.5 和 Gemini 4 Carbon 上，Freehand 的平均得分提高了 5.1 个百分点，成本降低了 49.2%。然而，在 Claude Sonnet 5.5 和 GPT-6 Sol 上，Freehand 的表现分别不如 Claude Code 和 Codex，说明模型档次会显著影响框架表现。
- **GPT-6 Sol 的失败恢复成本盈亏平衡点约为 $25。**：Freehand 每次尝试的成本为 $0.97（通过率为 29.2%），而 Codex 为 $2.42（通过率为 34.9%）。每次尝试节省的 $1.45 成本，会被每 100 次尝试多出的 5.7 次失败所抵消。因此，每次失败恢复成本的盈亏平衡点为 $145/5.7 ≈ $25。
- **选择智能体框架时，应考虑任务恢复成本，而不应只看每次尝试的价格。**：若每次失败的恢复成本为 $10，每 100 次尝试使用 Freehand 可节省 $88；若恢复成本为 $40，Codex 则更划算 $83。决策框架需要衡量任务失败后的实际恢复成本，因为不同智能体可能会留下不同类型的未完成工作。

## 正文

[Agentic AI](https://towardsdatascience.com/category/artificial-intelligence/agentic-ai/)

# Freehand vs. Codex: The $25-Per-Failure Break-Even for Agent Harnesses

A December 2026 arXiv paper found Freehand cut cost per task 49.2% across 11 frontier comparisons, but on GPT-6 Sol it passed 5.7 fewer jobs per 100.

[Maxell Agustin Aguiran](https://towardsdatascience.com/author/maxellagustinaguiran/)December 17, 20266 min read

[Prefer us on Google](https://www.google.com/preferences/source?q=towardsdatascience.com)

![](https://assets.insightmediagroup.io/media/1796287032560_3i9rgm.png)

     Original chart calculated from [Zeng et al., Freehand, Table 13](https://arxiv.org/html/2612.02442v1#A7.T13). The comparison uses the same 63 terminal tasks on both model tiers.
    Let’s say you have to choose between two coding agents to work on 100 jobs. One costs $0.97 per attempt and the other $2.42. Which would you try first? Before answering, there’s some additional information you should know. What happens to a job if the agent can’t complete it?

Zezi Zeng et al. included these prices in a paper they posted to arXiv on December 1, 2026. When compared to Codex, Claude Code, and Gemini CLI on the same frontier models, Freehand outperformed each in every comparison. When they compared the vendor harnesses to Freehand on three lower-tier models on the same terminal benchmark, Freehand lost each one. So, what is a reasonable cost to assign to a failure? [[1]](https://arxiv.org/html/2612.02442v1#S4.T2) [[2]](https://microsoft.github.io/FreeHand/)

## What changed when the model stayed the same?

There are actually two different components to an agent. One is the model itself and the other is the software, or harness, that interfaces with the model to perform the task. So, when comparing agents, you could be comparing apples to oranges. Sonnet and Claude Opus 5.5 are both models, and either could be used with different harnesses. If both the model and harness are changed in the same comparison, you learn very little about which contributed to the better performance. [[1]](https://arxiv.org/html/2612.02442v1#S2)

Freehand provides the model with a very short initial prompt, a shell, an editing interface to modify its working history, and real-time cost and time information. With this information, the model is able to decide what to keep in its working memory to use for the next step. For example, the model may have generated a long, useful command-line output 10 minutes ago. At this point, it is free to retain just a portion of that output to use in the next step and discard the remainder. [[1]](https://arxiv.org/html/2612.02442v1#S3) [[2]](https://microsoft.github.io/FreeHand/)

On Terminal-Bench 4, Claude Code running Opus obtained an average success of 54.9% on the tasks. When the same model was run in Freehand, the average success increased to 61.9% and the average cost per attempt decreased from $4.91 to $3.38. When the researchers added the Codex prompt and tools to Freehand to use with GPT-6-astra, the average total input per attempt increased to 2.11 million tokens from 0.99 million tokens on the same benchmark, and the average cost increased from $3.12 to $4.78. [[1]](https://arxiv.org/html/2612.02442v1#A5.T6)

Learn this step by step with the interactive [AI Agents](https://roadmap.sh/ai-agents?utm_source=towards+data+science&utm_medium=referral&utm_campaign=roadmap-inline&utm_content=freehand-vs-codex-the-25-per-failure-break-even-for-agent-harnesses) roadmap.

## Eleven wins, and a useful exception

This headline is based on 11 comparisons. The team compared GPT-6-astra and Claude Opus 5.5 on 5 benchmarks each, and Gemini 4 Carbon on Terminal-Bench 4. On average Freehand outperformed the vendor’s harness on each of the 11 comparisons. Giving each comparison the same weight, Freehand's average score gain was 5.1 percentage points. At the prices listed in the study, the average cost per task across the 11 comparisons was reduced by 49.2%. The actual cost savings realized by a particular team would depend on the types of tasks they most frequently perform. [[1]](https://arxiv.org/html/2612.02442v1#A7.T9)

Next, consider changing the Claude model to Sonnet 5.5. On the terminal benchmark, Claude Code passed 41.6% and Freehand passed 34.9%. At the same time Freehand cost 5 cents more per attempt on average. Overall, Freehand's advantage over Claude Code swung by 13.7 percentage points between Opus and Sonnet (95% confidence interval: 4.1 to 23.5). That's why "We use Claude" doesn’t provide enough information to determine the reason for the shift in agent performance. [[1]](https://arxiv.org/html/2612.02442v1#A7.T13)

With GPT-6 Sol, Codex cost $2.42 per attempt and passed 34.9% of the time compared to Freehand’s 29.2% pass rate at $0.97 per attempt. Spending the extra $1.45 per attempt would have resulted in 5.7 additional successful passes per 100 attempts. Whether the additional cost to use Codex would be justified depends on the user’s situation. [[1]](https://arxiv.org/html/2612.02442v1#A5.T7)

## Put a price on the unfinished jobs

Let’s say there are 100 tasks with the same pass rates as Sol. The average bill using Codex would be $242 and $97 using Freehand. Freehand would leave on average 70.8 tasks unfinished compared to 65.1 for Codex. Since we’re talking averages over numerous hypothetical situations, the difference in the number of tasks left unfinished by the two harnesses is best expressed as fractions. In the real world the difference would be whole tasks.

You have $145 in potential model cost savings using Freehand, but you’ll have 5.7 more tasks fail on average. Divide $145 by the 5.7 additional failures and you get a break-even recovery cost of approximately $25 per failure. At $10 to complete each failed job, the extra work using Freehand would cost $57 of the $145 savings. In this case Freehand would be $88 better off than Codex. At $40 to finish each failed job Codex is $83 better off.

![](https://assets.insightmediagroup.io/media/1796286713315_8jq3oe.png)

*Expected savings per 100 attempts. Original calculation and chart from the GPT-6 Sol averages in *[Zeng et al., Table 7](https://arxiv.org/html/2612.02442v1#A5.T7)*. The recovery costs are hypothetical.*It’s not difficult to do the calculations yourself. Just be sure to enter the additional cost of having a model attempt fail.

python

```
def cost_per_attempt(model_cost, pass_rate, recovery_cost):    return model_cost + (1 - pass_rate) * recovery_costfor recovery in (0, 10, 40):    freehand = cost_per_attempt(0.97, 0.292, recovery)    codex = cost_per_attempt(2.42, 0.349, recovery)    savings = 100 * (codex - freehand)    print(f"Recovery ${recovery:markdown

```
Recovery $0  | Savings per 100 attempts: +145 USDRecovery $10 | Savings per 100 attempts: +88 USDRecovery $40 | Savings per 100 attempts: -83 USD
```

It is assumed in the calculation that each agent’s failure to perform a task costs the same to correct and each pass at a task is of equal value. Often this will not be the case. One agent may leave a nearly completed task for the other agent to review, while the other may leave a scratch work version to start over. In this situation, each agent should be assigned a separate recovery cost.

## What would change the decision?

How reliable is $25? The authors performed each of the 63 different tasks in Terminal-Bench 4 five times to get an idea of how often the model would successfully complete each task. The 95% confidence interval for Freehand’s pass rate relative to Codex on GPT-6 Sol runs from 13.0 percentage points worse to 1.3 points better. If the two setups fail with equal frequency and each failure costs the same to correct, then this break-even point is of no consequence. [[1]](https://arxiv.org/html/2612.02442v1#A7.T12)

To compare locally, give each harness the same set of jobs at the tier you will be billed for. Define the acceptance check before running either. Record the cost to do the task and whether it was passed or failed. Record the time spent on each failed job, too. Add up the totals for each harness.

If you are comparing Opus harnesses, the example gives you justification to use a less complex harness first. If comparing Sol harnesses, the most relevant information may already be in yesterday’s queue. Look there for a job the agent couldn't complete, and find out how long someone spent on it.

## References

[1] Z. Zeng et al., *Freehand: The Bitter Lesson Comes to Agent Harnesses* (2026), arXiv preprint, v1, submitted December 1. [Main results, Table 2](https://arxiv.org/html/2612.02442v1#S4.T2) · [Prompt and tools experiment, Table 6](https://arxiv.org/html/2612.02442v1#A5.T6) · [Lower-tier models, Table 7](https://arxiv.org/html/2612.02442v1#A5.T7) · [Aggregate cost accounting, Table 9](https://arxiv.org/html/2612.02442v1#A7.T9) · [Uncertainty for Sol, Table 12](https://arxiv.org/html/2612.02442v1#A7.T12) · [Model-tier interaction, Table 13](https://arxiv.org/html/2612.02442v1#A7.T13)

[2] Z. Zeng et al., *Freehand* (2026), research team’s project site. [Project and benchmark comparisons](https://microsoft.github.io/FreeHand/) · [Versioned project code](https://github.com/microsoft/FreeHand/tree/bea8d8b70b4cf817b9adb14d49fea355d8021828)

![](https://assets.insightmediagroup.io/media/1794847911216_4j7cj6.webp)
Written By

## Maxell Agustin Aguiran

Research Consultant

I’m a technical writer covering applied statistics and machine learning. I use small Python experiments to show how to test assumptions and interpret the results.

[https://www.linkedin.com/in/maxellaguiran](https://www.linkedin.com/in/maxellaguiran)

[See all from Maxell Agustin Aguiran](https://towardsdatascience.com/author/maxellagustinaguiran/)

[AI Agents](https://towardsdatascience.com/tag/ai-agents-2/)[AI coding assistants](https://towardsdatascience.com/tag/ai-coding-assistants/)[Benchmarking](https://towardsdatascience.com/tag/benchmarking/)[Cost Optimization](https://towardsdatascience.com/tag/cost-optimization/)[Llm Evaluation](https://towardsdatascience.com/tag/llm-evaluation/)

Share This Article

- [https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Ftowardsdatascience.com%2Ffreehand-vs-codex-the-25-per-failure-break-even-for-agent-harnesses%2F&title=Freehand%20vs.%20Codex%3A%20The%20%2425-Per-Failure%20Break-Even%20for%20Agent%20Harnesses](https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Ftowardsdatascience.com%2Ffreehand-vs-codex-the-25-per-failure-break-even-for-agent-harnesses%2F&title=Freehand%20vs.%20Codex%3A%20The%20%2425-Per-Failure%20Break-Even%20for%20Agent%20Harnesses)
- [https://www.linkedin.com/shareArticle?mini=true&url=https%3A%2F%2Ftowardsdatascience.com%2Ffreehand-vs-codex-the-25-per-failure-break-even-for-agent-harnesses%2F&title=Freehand%20vs.%20Codex%3A%20The%20%2425-Per-Failure%20Break-Even%20for%20Agent%20Harnesses](https://www.linkedin.com/shareArticle?mini=true&url=https%3A%2F%2Ftowardsdatascience.com%2Ffreehand-vs-codex-the-25-per-failure-break-even-for-agent-harnesses%2F&title=Freehand%20vs.%20Codex%3A%20The%20%2425-Per-Failure%20Break-Even%20for%20Agent%20Harnesses)
- [https://x.com/share?url=https%3A%2F%2Ftowardsdatascience.com%2Ffreehand-vs-codex-the-25-per-failure-break-even-for-agent-harnesses%2F&text=Freehand%20vs.%20Codex%3A%20The%20%2425-Per-Failure%20Break-Even%20for%20Agent%20Harnesses](https://x.com/share?url=https%3A%2F%2Ftowardsdatascience.com%2Ffreehand-vs-codex-the-25-per-failure-break-even-for-agent-harnesses%2F&text=Freehand%20vs.%20Codex%3A%20The%20%2425-Per-Failure%20Break-Even%20for%20Agent%20Harnesses)

Towards Data Science is a community publication. Submit your insights to reach our global audience and earn through the TDS Author Payment Program.

[Write for TDS](https://towardsdatascience.com/submissions/)

---
原文链接：https://towardsdatascience.com/freehand-vs-codex-the-25-per-failure-break-even-for-agent-harnesses/
