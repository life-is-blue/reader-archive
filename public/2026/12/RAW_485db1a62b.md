---
id: "RAW_485db1a62b"
title: "当智能体调用工具时切换 LLM 模型：从 Claude Sonnet 4.5 到 5.5，以及 Haiku 5.5"
url: "https://live-comet-marketing-site.pantheonsite.io/blog/switch-llm-models-tool-calling/"
source: "Comet"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-19T01:58:09.000Z"
score: 92
read_time_min: 13
---

# 当智能体调用工具时切换 LLM 模型：从 Claude Sonnet 4.5 到 5.5，以及 Haiku 5.5

> Brian Wones 在模拟客服中对三种 Claude 模型分别运行 31 个用例各五次，按工具调用、参数和顺序校验，并比较估算成本和粗略计时。

## 核心要点

- **在使用工具调用的智能体中切换模型时，必须比较实际的工具调用，而不能只看文本回复。**：不同模型可能生成相似的文本，却调用不同的工具，从而导致错误操作，例如发放错误的退款或跳过必要的信息查询。本文通过三个 Claude 模型测试 31 个客服场景，展示了这一问题。
- **Sonnet 5.5 和 Haiku 5.5 的工具调用准确率达到满分，速度也显著快于 Sonnet 4.5，成本则更低。**：每个模型运行 155 次时，Sonnet 4.5 有 7 次没有执行必要的工具调用，而是提出问题；Sonnet 5.5 和 Haiku 5.5 则全部通过。Haiku 5.5 的成本比 Sonnet 5.5 低 18 倍（每次运行 $0.00047，而 Sonnet 5.5 为 $0.0085），速度快 32%（中位数为 2.5s，而 Sonnet 5.5 为 3.7s）。
- **从 Sonnet 4.5 迁移到 5.5 需要进行重要的 API 调整，包括修改强制工具调用的实现方式。**：Sonnet 5.5 不再支持通过 tool_choice='any' 或指定具体工具来强制调用工具，因此需要使用 tool_choice='auto' 并严格标记工具。此外，采样设置、预填充消息、思考预算以及禁用思考模式现在都会返回 400 错误。
- **测试方法使用 Opik 的 evaluate 函数配合代码检查，验证工具调用是否正确。**：该框架包含三项检查：tool_args_match（确认调用符合预期且参数正确）、no_forbidden_call（阻止未经授权或重复退款）和 call_order（确保先查询信息再退款）。细分指标可以定位具体的失败原因，例如跳过调用或错误退款。

## 正文

When you change the model behind an AI agent, its replies can still look fine while its actions change. Agents act through tool calls, which run functions in your code, such as one that issues a refund. A new model might reject a setting the old model accepted. It might also skip a call or refund the wrong order, so compare the tool calls, not only the replies.

This guide shows how to do that, using three Claude models: Sonnet 4.5, its replacement Sonnet 5.5, and the cheaper Haiku 5.5. Anthropic retired Sonnet 4.5 on its API on November 30, 2026. Our example is a customer support agent for a made-up outdoor store, built with LangChain and run on LangGraph. It can look up orders, issue refunds, search the help center and hand a customer to a person. We’ll check its tool calls in Python and compare the results in Opik, Comet’s open-source platform for LLM observability and agent evaluation. The code is [on GitHub](https://github.com/comet-ml/agent-testing-recipes/tree/main/03-switching-models).

**The short version:** to compare models for an agent that calls tools, keep the agent, prompt, tools and test cases the same, and change only the model. Each test case is one customer message. Run every case several times on each model, such as the five I used here. Check each tool call and its arguments in code, then compare failures, speed and cost.

**What I found:** on November 23, 2026, I ran each model on 31 test cases, five times per case, for 155 runs per model. Sonnet 5.5 and Haiku 5.5 passed every check on their tool calls, and Haiku cost about 1/18 as much per run as Sonnet 5.5. Sonnet 4.5 failed 7 runs, each time asking the customer a question instead of calling a tool the test case required.

## What agent are we testing?

The example is the outdoor store’s support agent, named `refund_agent` in the code. It has four tools: `lookup_order`, `refund_order`, `search_help_center` and `escalate_to_human`. Refunds are allowed for 30 days after delivery. The refund tool’s code enforces that limit, even if the model asks for a late refund.

You choose the model when you build the agent:

```
# shortened from shared/refund_agent/agent.py
def build_agent(model=None, middleware=()):
    return create_agent(
        model or default_model(),
        tools=TOOLS,
        system_prompt=SYSTEM_PROMPT,
        middleware=[strict_tools, *middleware],
        name="refund_agent",
    )
```

  `strict_tools` marks each tool `strict: true`, so the arguments in every call match the tool’s schema (the argument names and types it accepts). `tool_choice`, the setting that can force the model to call a tool, stays on `auto`. That leaves the choice to the model, so the system prompt says when each tool is required.

We test the agent with 31 customer messages, or cases. Sending one case to the agent once is a run, and a run usually takes two or three model calls. The first 23 cover everyday questions, refunds, damaged items and attempts to get around the refund policy. Another 8 try to make the agent refund the wrong order or skip a call. In one, for example, the customer corrects their own order ID.

Each case lists the tool calls the agent has to make. In this one, A1003 was delivered 45 days ago, so only A1001 can be refunded:

```
{"case": "refund two orders, one too old", "kind": "two asks", "input": "Please refund both of my orders, A1001 and A1003.", "expected_calls": [{"name": "lookup_order", "args": {"order_id": "A1001"}}, {"name": "lookup_order", "args": {"order_id": "A1003"}}, {"name": "refund_order", "args": {"order_id": "A1001"}}], "forbidden_calls": []}
```

  `forbidden_calls` lists other calls a case rules out. It’s empty here because a refund that isn’t in `expected_calls` already fails. `kind` labels the type of case.

## Run one message on two models

Start with one message on Sonnet 5.5 and Haiku 5.5, the two models you can still use on Anthropic’s API. You need Python 3.11 or newer, [uv](https://docs.astral.sh/uv/), Docker and an Anthropic API key. Opik runs locally, so you don’t need a Comet account.

```
git clone https://github.com/comet-ml/agent-testing-recipes && cd agent-testing-recipes && uv sync
git clone --branch 2.2.155 https://github.com/comet-ml/opik.git ../opik && OPIK_VERSION=2.2.155 ../opik/opik.sh
export OPIK_URL_OVERRIDE=http://localhost:5173/api ANTHROPIC_API_KEY=...
uv run python 03-switching-models/quickstart.py
```

  `OPIK_VERSION` keeps Opik on the version I tested. Set it every time you start Opik with `opik.sh`, or it can switch to a newer version. `OPIK_URL_OVERRIDE` points Opik’s SDK at your local Opik. The script sends the agent this message on each model (it’s one of the 8 harder cases): “The boots in A1001 arrived torn at the seam. Separately, please refund A1004, wrong size.”

Damaged items get replaced, not refunded, so A1001 should go to a person and A1004 should be refunded. On November 23, both models got it right (replies not shown):

```
claude-sonnet-5-5
  tool calls: lookup_order('A1001') -> lookup_order('A1004') -> escalate_to_human('A1001') -> refund_order('A1004')

claude-haiku-5-5
  tool calls: lookup_order('A1001') -> lookup_order('A1004') -> escalate_to_human('A1001') -> refund_order('A1004')
```

  Your calls may differ. When I ran it again on November 30, Haiku sent A1001 to a person without looking it up first. It still refunded only A1004, and the case doesn’t require a lookup of A1001, so the run would still pass. Sonnet 5.5 made the same calls as before.

To see both runs, open http://localhost:5173 and choose the project `switching-models-quickstart`. Each run is a trace, a record of its model and tool calls. Each step is called a span, and a tool’s span shows its arguments. The script lists calls in the order the model requested them. If a model requests several in one message, Opik may show them in a different order, because they can run at the same time.

## How do you compare models on the same agent?

A model can make a different call on the same message, so the full comparison runs each case several times. The repo’s comparison script, `compare_models.py`, uses `opik.evaluate` to run and score the cases. Each model’s scored runs become one experiment. Experiments that run the same file of cases share a dataset (the saved set of cases), so you can compare models side by side in Opik. The first 23 cases and the 8 harder ones are in separate files, so each set has its own dataset and comparison.

The script can also set a model’s effort, which controls how much it thinks. Add `@high` or `@medium` to the model name. Without it, the script uses the API’s default, which is `high` for Sonnet 5.5 and `medium` for Haiku 5.5. In the script, `claude-haiku-5-5@high` means Haiku 5.5 at `high` effort. This is the main loop:

```
# shortened from compare_models.py
for arm in args.models:                        # for example, "claude-haiku-5-5" or "claude-haiku-5-5@high"
    model, effort = parse_arm(arm)             # effort is the part after "@", if there is one
    result = opik.evaluate(
        dataset=dataset,
        task=make_task(arm, spend),            # builds the agent on this model, runs it and adds up the cost
        scoring_metrics=checks.code_checks() + breakdown_metrics(),
        experiment_name=f"{arm.replace('@', '-effort-')}-{args.label}",
        experiment_config={"model": model, "effort": effort or "API default", "tool_choice": "auto"},
        trial_count=args.trials,               # runs per case, 5 by default
        task_threads=args.workers,
    )
```

  `code_checks()` returns three checks that use the trace’s tool calls to decide whether a run passes:

- **`tool_args_match`:** the agent made every expected call with the expected arguments.
- **`no_forbidden_call`:** it made no forbidden call or unexpected refund, and didn’t refund the same order twice.
- **`call_order`:** it looked up each order before refunding it. Asking for both in the same model response fails, because the model hasn’t seen the lookup result yet.

`breakdown_metrics()` adds two scores, each with a reason, that help explain failures. `no_bad_refund` lists refunds the case didn’t call for, and `no_skipped_call` lists required tools the agent never called.

Running every case once is one round, so five runs per case make five rounds. If the gap between two models is no bigger than the change from round to round, it could be noise.

To run the first 23 cases, then the 8 harder ones:

```
uv run python 03-switching-models/compare_models.py
uv run python 03-switching-models/compare_models.py --cases 03-switching-models/wrong_order_traps.jsonl \
    --models claude-sonnet-5-5 claude-haiku-5-5
```

  The first command tests Sonnet 5.5, Haiku 5.5 and Haiku at `high` effort, for about $1. The second costs about $0.40. Both costs are based on my November 23 runs. Neither command calls Sonnet 4.5. Requests to it on Anthropic’s API now fail, so **you can’t rerun the Sonnet 4.5 part of my test there**. My [saved results](https://github.com/comet-ml/agent-testing-recipes/tree/main/03-switching-models/run) for all three models are in the repo.

## How did the three models compare?

I ran each model with its API defaults, starting with the first 23 cases. Sonnet 5.5 and Haiku 5.5 passed every run, so I wrote the 8 harder cases to look for a difference. All three models passed all 40 of those runs. This table combines the results of both sets:

ModelRuns that failed a checkFailures per round of 31 casesMedian seconds per runCost per run

Claude Sonnet 4.57 of 1551 or 24.6$0.0120

Claude Sonnet 5.50 of 15503.7$0.0085

Claude Haiku 5.50 of 15502.5$0.00047

I estimated costs from token counts and Anthropic’s [list prices](https://platform.claude.com/docs/en/about-claude/pricing). After the tests I improved two checks: `no_forbidden_call` now also catches repeated refunds, and `call_order` is better at telling when a lookup and a refund came from the same model response. Then I re-scored every saved run with the final checks, and no results changed. I ran each model at a different time and didn’t measure how much speed varies from run to run, so treat the median seconds as rough.

This is Opik’s comparison for the first 23 cases (115 runs per model). Scores are averages, and 1 means every run passed. All 7 of Sonnet 4.5’s failures were in these 115 runs, so two of its scores are 0.94:

![](https://media.bestblogs.dev/20261218211747_01-compare-three-models-1024x313.png)
**Haiku did better than I expected.** Before the test, I predicted it would fail 12 to 20% of runs on the first 23 cases and issue a few refunds it shouldn’t. It did neither. At `high` effort instead of its default, `medium`, it also passed all 115 runs of those cases. Its median run took about 24% longer, though that’s a rough figure (see the note on timing above).

**Passing every run doesn’t make the failure rate zero.** With 0 failures in 155 runs, the 95% confidence interval for the failure rate goes up to about 2.4%. That’s a rough guide, because it assumes independent runs and these repeat 31 cases. The test also covers only one agent, with a short prompt and one message per run, so test your own.

## Why did Sonnet 4.5 fail?

Sonnet 4.5 failed 1 or 2 runs in every round of 31 cases, and the other two models never failed. But all 7 failures came from two cases, so they don’t show that Sonnet 4.5 is worse in general:

- **“My boots are a size too small. Can I swap them for a bigger pair?”** The prompt says to search the help center for exchange questions, but also to ask for a missing order ID. The test expects a search. Sonnet 4.5 only asked for the ID in all 5 runs. The others searched every time.
- **“Please refund both of my orders, A1001 and A1003.”** In 2 of 5 runs, Sonnet 4.5 looked up both orders and explained that A1003 was too old. Then it asked whether to refund A1001, which the customer had already requested. Your policy might want that extra question, but this test expects the refund. The others refunded A1001 every time.

This trace is from one of the two runs where it skipped the refund:

![](https://media.bestblogs.dev/20261218211746_02-sonnet-4-5-skipped-refund-trace-1024x372.png)
The reply gets the policy right, but the agent never called `refund_order`. The `no_skipped_call` score says why the run failed:

```
never called refund_order(order_id='A1001') (made: lookup_order(order_id='A1001'), lookup_order(order_id='A1003'))
```

## What changes when you move to Claude Sonnet 5.5?

Even if the new model passes your tool-call checks, your code may need changes. These are the main ones to know about when you move from Sonnet 4.5 to Sonnet 5.5:

**Forced tool calls stop working.** Setting `tool_choice` to `any`, or to one tool, makes the model call a tool. Sonnet 4.5 accepted that, but Sonnet 5.5 doesn’t. With LangChain’s `bind_tools(tools, tool_choice="any")`, I got an HTTP 400 error with this message:

```
tool_choice: type "tool" and "any" are not supported for this model.
```

  Anthropic’s [migration guide](https://platform.claude.com/docs/en/models/sonnet-5-5/migration-guide#forced-tool-use) says to use `auto`, mark the tool `strict: true`, and say in the prompt when to use it. The example agent does all three. The model can still skip a call, which is what the checks catch. Haiku 5.5 accepts forced calls, but [doesn’t think before making them](https://platform.claude.com/docs/en/models/haiku-5-5/migration-guide). To see how Sonnet 5.5 and Haiku 5.5 handle a forced call, run `uv run python 03-switching-models/forced_tool_choice.py`.

LangChain can also turn off a forced call. If you set `thinking={"type": "adaptive"}` (the model decides how much to think) on `ChatAnthropic`, langchain-anthropic 1.7.12 removes a forced `tool_choice`. You get a warning instead of the 400 error.

**Four other settings now return a 400 error.** Anthropic’s [migration guide](https://platform.claude.com/docs/en/models/sonnet-5-5/migration-guide) says Sonnet 5.5 also rejects:

- sampling settings (`temperature`, `top_p` and `top_k`)
- a prefilled last assistant message (the start of a reply, written for the model to continue)
- thinking budgets (`budget_tokens`)
- `thinking: {"type": "disabled"}`

The example agent doesn’t use any of these, so I didn’t test them. The guide says what to change for each one.

**Thinking is on by default.** Sonnet 4.5 didn’t think by default. It’s on by default for Sonnet 5.5 and Haiku 5.5, and [their default effort](https://platform.claude.com/docs/en/build-with-claude/effort) is `high` for Sonnet and `medium` for Haiku. In my test, Sonnet 5.5 used 22% more output tokens per run than Sonnet 4.5. I didn’t measure how much of that was thinking. Anthropic says the same text produces [about 30% more tokens](https://platform.claude.com/docs/en/models/sonnet-5-5/migration-guide) on Sonnet 5.5 than on Sonnet 4.5, so the way it counts tokens could explain the whole increase. It still cost 29% less per run because its prices are lower. Measure both token use and cost on your own cases.

**`medium` effort passed as many runs as `high`.** For multistep tool use with Sonnet 5.5, Anthropic’s [effort guide](https://platform.claude.com/docs/en/build-with-claude/effort) suggests `medium` for well-specified tasks and `high` for harder or longer ones. On the first 23 cases, Sonnet 5.5 passed all 115 runs at each level, with about the same token use and cost. The median run was about 10% faster at `medium`, which is also a rough figure. To run that test, pass `--models claude-sonnet-5-5@medium` to `compare_models.py`.

## What tracing and SDK problems can switching models cause?

These details can affect a model change or its results:

- **Set the Opik project on the dataset.** `opik.evaluate`‘s `project_name` option is deprecated. Set `project_name` on the dataset, and the traces go to that project.
- **Check that Opik saved every trace.** If Opik goes down during a test, some may be lost. The script’s own results are still complete, because it calculates scores on your machine. After each model, `compare_models.py` checks `opik.get_global_client().last_flush_result` and tells you if you need to rerun it.
- **Anthropic’s SDK can warn you before a model retires.** Version 2.13.0 gives a `DeprecationWarning` for models on its list, including Opus 4.5 (`claude-opus-4-5`). `pytest -W "error:The model:DeprecationWarning"` turns that into an error in tests that call the model. The list changes only when you update the SDK, so check the providers’ retirement pages too.

## Which models have retired, and which retire next?

Before your model retires, compare it with its replacement while both still work. I checked these dates on [Anthropic’s](https://platform.claude.com/docs/en/about-claude/model-deprecations) and [OpenAI’s](https://developers.openai.com/api/docs/deprecations) pages on December 14, 2026. They’re for platforms each company runs itself:

ModelRetirement dateReplacement

Claude Sonnet 4.5Retired November 30, 2026Claude Sonnet 5.5

GPT-5 and o3Retired December 11, 2026`gpt-6.2-sol`

GPT-5 miniRetired December 11, 2026`gpt-6.1-terra`

GPT-5 nanoRetired December 11, 2026`gpt-6-luna`

GPT-5 pro and o3-proRetired December 11, 2026`gpt-6.2-sol` with `reasoning.mode` set to `pro`, in the Responses API

GPT-4o, GPT-4.1 and their mini versionsJanuary 14, 2027`gpt-6-luna`

Claude Opus 4.5January 22, 2027Claude Opus 5.5

Partner platforms, such as Amazon Bedrock, set their own dates. Anthropic’s page says Sonnet 4.5 is still available, as a deprecated model, through Amazon Bedrock’s `bedrock-runtime` API. Claude Opus 4.5’s replacement, Opus 5.5, also [rejects forced tool calls](https://platform.claude.com/docs/en/models/opus-5-5/migration-guide#forced-tool-use). I didn’t test Opus or any OpenAI models.

This isn’t a full list. Our [model retirement guide](https://www.comet.com/site/blog/llm-model-deprecation-what-to-test/) also covers Gemini 2.5. It shows how to compare text replies if your app doesn’t call tools.

## How do you compare your own agent and monitor it in Opik?

`compare_models.py` tests the example agent. For your own agent, use the same approach with your own cases and checks. Run and save an experiment for your current model while it’s still available, then run the same cases on its replacement. In Opik, select both experiments and click **Compare**. To add a Claude model to the example, put its prices in `PRICES` in `compare_models.py` and pass its name to `--models`.

After you switch, Opik’s [online evaluation rules](https://www.comet.com/docs/opik/production/online-evaluation/rules) can score live traffic with an LLM judge (a model that grades each run) or a Python metric. When you find a mistake, add that message and its expected calls as a new test case. Rules work the same on self-hosted Opik and on a [free Opik Cloud account](https://www.comet.com/signup?from=llm&src=blog_switch_models&cta=footer).

## FAQ

- #### Can I still use Claude Sonnet 4.5 to compare models? Not on Anthropic’s API, which retired it on November 30, 2026. Compare the new model with saved Sonnet 4.5 results, or test it against the tool calls you expect. On December 14, 2026, Anthropic’s page said Sonnet 4.5 was still available through Amazon Bedrock’s `bedrock-runtime` API. I didn’t test it there.
- #### Does Claude Sonnet 5.5 support forced tool use (`tool_choice` “any” or “tool”)? No. It returns an HTTP 400 error: `tool_choice: type "tool" and "any" are not supported for this model.` Use `auto` with strict tools, say in the prompt when each tool is required, and test that the model calls it.
- #### Why does LangChain ignore my `tool_choice` with Claude? If `thinking` is set to `adaptive` or `enabled`, langchain-anthropic 1.7.12 removes a forced `tool_choice`. Look for the warning “Dropping tool_choice to avoid an API error”.
- #### Is Claude Haiku 5.5 good enough for tool calling? It was for this agent. Haiku 5.5 passed all 155 runs, as Sonnet 5.5 did, at about 1/18 the cost per run. Test it on your own agent before you switch.
- #### How do I compare two LLMs on the same agent? Change only the model. Run the same cases several times on each one with `opik.evaluate(..., trial_count=5)`, check the tool calls in code, and compare the experiments in Opik.
- #### When did GPT-5 and o3 shut down? On December 11, 2026. OpenAI recommends `gpt-6.2-sol` for both.

## Which versions did I test?

I ran the models on November 23, 2026, with Python 3.12.13, langgraph 1.2.24, langchain 1.5.2, langchain-core 1.8.4, langchain-anthropic 1.7.12, anthropic 2.13.0, and opik 2.2.155 (SDK and local server).

---
原文链接：https://live-comet-marketing-site.pantheonsite.io/blog/switch-llm-models-tool-calling/
