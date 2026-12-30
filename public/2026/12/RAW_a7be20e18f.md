---
id: "RAW_a7be20e18f"
title: "经典机器学习能从你的评估分数中发现什么"
url: "https://www.langchain.com/blog/machine-learning-eval-scores"
source: "LangChain Blog"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-23T22:04:36.000Z"
score: 92
read_time_min: 9
---

# 经典机器学习能从你的评估分数中发现什么

> 本文介绍如何基于 LangChain 的评估数据训练经典机器学习代理模型，以解读并提升评估分数。

## 核心要点

- **代理机器学习模型可根据追踪特征预测评估器判定，无需调用 LLM。**：将每条追踪记录转换为数值特征，例如 token 数量、延迟、回答长度和问题长度后，梯度提升树便能复现评估器的通过或未通过判定，从而揭示哪些追踪特征会导致失败。
- **回答长度与简洁程度之间存在取舍，约 400-700 个字符有助于兼顾完整性。**：较长的回答有助于提升完整性，却可能降低简洁程度；模型显示回答长度在约 400 个字符时趋于平台期，超过 700 个字符后收益递减，表明存在一个兼顾质量的理想范围。
- **智能体循环长度和错误处理会显著影响评估结果。**：助理消息数量超过 6 条后，通过率会下降；而无法生成回答的错误路径会增加 token 用量并拉低分数。这表明限制循环次数并改进错误提示有助于提升结果。
- **为问题和回答对添加嵌入，并使用置换重要性和 SHAP 分析，可揭示影响评估表现的潜在因素。**：为基于语义的评估器添加文本嵌入，再通过置换重要性和 SHAP 图表分析特征重要性，有助于找出链接、步骤数等行为对通过率的影响，并据此开展有针对性的实验。

## 正文

## Key Takeaways

- An ML model trained on your existing eval scores, called a surrogate, predicts each evaluator's verdict from the trace.
- This model shows which features of a trace drive each eval, and the values where each feature starts and stops changing the verdict.
- Some findings are about the evaluators, not the agent. On Chat LangChain, one evaluator passed almost every trace that ended in an error with no answer.
- Each finding is an association, so test the change it points to against a golden dataset before it ships.

Your agent's [eval scores](https://www.langchain.com/resources/llm-evals) can tell you more than whether each trace passed or failed. Each evaluator, whether it checks an answer for completeness or judges whether the agent finished the task, records its verdict one trace at a time, but taken together across thousands of traces or more, those verdicts can show which agent behaviors go with a fail and where an evaluator may need [aligning](https://www.langchain.com/blog/introducing-align-evals). A pass rate alone shows neither.

Every score also has a cost, whether it's an [LLM judge](https://docs.langchain.com/langsmith/llm-as-judge) call, a call to a decision model such as [Jev](https://www.langchain.com/blog/jev-agent-evals-langsmith), or a person's time, so most teams score only a sample of their traffic. Rolling that sample up into a pass rate leaves most of what it shows unused.

On [Chat LangChain](https://chat.langchain.com/), our documentation assistant, we used the scored sample to train a classic machine learning model for each of its evaluators, such as answer completeness and user satisfaction. The model predicts the evaluator's verdict from what the agent did in the trace, including tool calls and errors that many evaluators never see, and it runs without any LLM calls. Reading the model shows what each evaluator responds to and which changes to the agent are worth testing.

This post walks through how we did it and ends with code to try it on your own LangSmith project.

## How to train a surrogate model with traces and evals

A [trace](https://www.langchain.com/blog/traces-start-agent-improvement-loop) is a log of mostly unstructured events, which a classic model can't read directly. So the first step in training one is to turn each trace into a row of numbers that describe it, called *features*.

Some features count what the agent did (e.g. tool calls, documents retrieved, conversation turns, errors) while others measure what it produced (e.g. token usage, run time, the length of the question and answer). None of these require LLM calls. For evaluators that judge meaning (such as relevance), add an embedding of the question and answer, a numeric representation of the text.

![](https://media.bestblogs.dev/20261223231741_6b2bd42b3f3a25cd393889bc_trace-to-row.png)

A trace turned into one row of measurements, with the eval score as the target, illustrative exampleNext, the model needs examples to learn from. Every time an evaluator grades a trace, it records a score, such as pass or fail. This score is what the model learns to predict. In machine learning, this is called the *label*.

These labels can come from an [online evaluator](https://docs.langchain.com/langsmith/online-evaluations), a decision model, or human review in an [annotation queue](https://docs.langchain.com/langsmith/annotation-queues). Scores on a curated offline dataset work too, but scores on randomly chosen production traces work better, because they match the traffic the model will score and show how often each failure actually happens.

Now you can train one model for each evaluator. We call this a **surrogate** because it stands in for the evaluator. A standard ML model, such as a [gradient-boosted tree](https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.HistGradientBoostingClassifier.html), works well. This surrogate model predicts the evaluator's verdict from the trace alone. It learns to copy the evaluator, not to judge whether an answer is good, so anything the evaluator gets wrong, the surrogate learns too. That is why it can point to problems in the evaluators as well as in the agent. For each trace, it produces a fail score: the estimated chance that the evaluator fails it.

To check that it works, test the surrogate on whole conversations it never saw in training. A surrogate that works puts more of the evaluator's failures at the top of its ranking than picking traces at random would.

## Read the surrogate

Engineers use surrogate models to understand processes that are slow or expensive to measure. Here, the surrogate shows what the traces an evaluator passes have in common, and what the ones it fails have in common. On Chat LangChain, for example, the *completeness evaluator* mostly passed longer answers. Patterns like this point to which changes to the [harness](https://www.langchain.com/blog/the-anatomy-of-an-agent-harness) are worth testing. There are three ways to look inside the surrogate:

**A heatmap of what drives each evaluator.** Each cell in the heatmap shows how much one feature matters to one evaluator's pass or fail, so you can compare every evaluator at once. To measure this, we used [permutation importance](https://scikit-learn.org/stable/modules/permutation_importance.html), which shuffles one feature across the traces; the drop in how well the surrogate ranks failures shows how much it depended on that feature.

Each cell also has an arrow. It points up when passing traces have more of that feature on average than failing traces, and down when failing traces have more.

![](https://media.bestblogs.dev/20261223231741_6b2bd465ea93f8f81b2e466e_evaluator-heatmap.png)

Permutation importance per evaluator, in points, with an arrow showing whether more of the feature goes with a pass, Chat LangChain, 10 September to 10 October 2026Each evaluator leans on different features. The completeness of an answer depends mostly on its length, user satisfaction on whether the answer has a link, and task completion on several features at once.

**Response curves for one feature at a time.** A response curve follows one feature, such as answer length, and shows how the chance of a pass changes as that feature goes up. Where the curve flattens, more of that feature stops helping.

![](https://media.bestblogs.dev/20261223231741_6b2bd47e85665d719d783dc6_response-curves.png)

Accumulated local effects on the predicted chance of a pass, Chat LangChain, 10 September to 10 October 2026On Chat LangChain, the curves identified these patterns:

- **Answer length is a trade-off.** Completeness levels off at about 400 characters and conciseness falls after about 700, so answers in between satisfy both
- **Long agent loops go with incomplete answers.** Beyond about six assistant messages, the chance of a complete answer drops from about half to under a third
- **User satisfaction follows links.** The predicted chance of a pass rises from 87% without a link to 99% with one

**A SHAP plot for one evaluator.** A [SHAP](https://shap.readthedocs.io/en/latest/) plot shows which features pushed one evaluator toward a pass or a fail. Each row is a feature, ranked by its importance, and each dot is one trace. Red means a high value of that feature and blue a low one. Dots to the right raised the predicted chance of a pass, and dots to the left lowered it.

In the plot below, for answer completeness, the agent steps row has red on the left, so traces with many steps are more likely to fail.

![](https://media.bestblogs.dev/20261223231741_6b2bd4a1bbc01dfcd9066614_beeswarm.png)

SHAP values per trace for answer completeness, 180 sampled traces, Chat LangChain, 10 September to 10 October 2026On the answer length row, the blue dots far to the left are empty answers, each pushed down by about 50 percentage points. Those are the traces that ended in an error. A sixth of all traces errored with no answer, and together they used more than half of all tokens.

## What the surrogates found in the evaluators

Because the surrogate learns the evaluators' verdicts, a finding can be about the agent, the evaluator, or both. On Chat LangChain, three were about the evaluators.

![](https://media.bestblogs.dev/20261223231741_6b2bd4587b2805de82fe61ce_evaluator-findings.png)

SHAP values per trace for answer completeness, 180 sampled traces, Chat LangChain, 10 September to 10 October 2026In the first panel, task completion failed nearly three in four requests where the agent answered without searching, against about a third of those where it searched. Most of those requests were greetings, test messages, and off-topic requests, so the question is how task completion should score them.

In the second panel, conciseness passed almost every trace that ended in an error with no answer, while answer completeness failed nearly all of them, probably because an empty answer counts as concise.

In the third panel, links may help or the evaluator may simply reward them, and running the agent with and without links would tell you which.

## Choose what to change

Each finding above points at a change to test, and each is an association, not a cause. Hard questions, for example, may lead to both long agent loops and incomplete answers, so only a test can tell whether a limit on loops helps. On Chat LangChain, we found five:

- Fix the error path
- Decide how evaluators should score greetings and off-topic messages
- Test answers of about 400 to 700 characters
- Test a limit on agent loops
- Test answers with and without links

Add the traces behind each finding as regression tests to your [golden dataset](https://www.langchain.com/blog/how-we-build-evals-for-deep-agents), the fixed set of examples every new version of the agent is tested on. Change one thing at a time, run the dataset through the new agent before it ships, and compare the evaluators' pass rates against the old version once it's live.

## Try it on your own project

The code below trains a surrogate for one evaluator on the last 30 days of a [LangSmith](https://www.langchain.com/langsmith) project, prints which measurements drive it, and writes a prediction back to every trace the evaluator skipped. It needs `langsmith` 0.14.14 or later, `scikit-learn`, and `numpy`, and it counts a score below 0.5 as a fail. Set `LANGSMITH_API_KEY`, then change the project name and evaluator key.

```
import asyncio
from datetime import datetime, timedelta, timezone

import numpy as np
from langsmith import Client
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.inspection import permutation_importance
from sklearn.model_selection import GroupShuffleSplit

PROJECT = "my-agent"        # a tracing project with eval scores on its traces
EVALUATOR = "correctness"   # the evaluator's feedback key
DAYS, MAX_TRACES = 30, 5000

client = Client()
project = client.read_project(project_name=PROJECT)

async def fetch_traces():
    since = (datetime.now(timezone.utc) - timedelta(days=DAYS)).isoformat()
    fields = ["ID", "THREAD_ID", "INPUTS", "OUTPUTS", "ERROR", "LATENCY_SECONDS",
              "PROMPT_TOKENS", "COMPLETION_TOKENS", "FEEDBACK_STATS"]
    runs = []
    async for run in client.runs.query(project_ids=[str(project.id)], is_root=True,
                                       min_start_time=since, include_subtree_usage=True,  # tokens for the whole trace, not just the root run
                                       selects=fields, page_size=500):
        runs.append(run)
        if len(runs) >= MAX_TRACES:
            break
    return runs

FEATURES = ["prompt tokens", "completion tokens", "latency", "question length", "answer length"]

def trace_row(run):
    """A few cheap measurements of one trace, in the order of FEATURES."""
    return [
        run.prompt_tokens or 0,
        run.completion_tokens or 0,
        run.latency_seconds or np.nan,
        len(str(run.inputs).split()),         # rough question length
        len(str(run.outputs or "").split()),  # rough answer length
    ]

labeled, unlabeled = [], []
for run in asyncio.run(fetch_traces()):
    if run.error:
        continue  # errored traces are easy to find without a model
    stats = (run.feedback_stats or {}).get(EVALUATOR)
    if stats is None or stats.avg is None:
        unlabeled.append(run)  # the evaluator did not score this trace
    else:
        labeled.append((run, stats.avg))

X = np.array([trace_row(run) for run, _ in labeled], dtype=float)
y = np.array([int(score  np.nanmean(X[y == 1, i])
    print(f"{FEATURES[i]:The code above checks one evaluator. A [quickstart repo](https://github.com/langchain-samples/evaluator-surrogates-quickstart) does the same for every evaluator in a project with one command. It writes a report of how much faster risk-ranked review finds failures, what drives each evaluator, and where an evaluator may need aligning.

If you don't score traces yet, start by [setting up an online evaluator](https://docs.langchain.com/langsmith/online-evaluations) in LangSmith or sending a random sample of traces to an [annotation queue](https://docs.langchain.com/langsmith/annotation-queues). Once a few hundred traces have scores, you can train a surrogate on them.

Train one surrogate for each evaluator you already run, and you can see what each one responds to, find the ones that need aligning, and choose changes to your harness from evidence.

## What's next

The surrogate scores a trace in milliseconds, so it can score every trace, not just the ones your evaluators scored. To try this on your own agent, [get started with LangSmith](https://smith.langchain.com) and run the code above on a project with eval scores.

## Acknowledgements

Thanks to Prab Singh, Keelan O'Riordan, and Eugene Liu for the discussions in our applied ML group, and to Thomas Coventry-Brooker, Christine Manegan, Matt Pugh, and Mike Walker for supporting this work.

---
原文链接：https://www.langchain.com/blog/machine-learning-eval-scores
