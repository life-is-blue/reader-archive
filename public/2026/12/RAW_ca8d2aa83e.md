---
id: "RAW_ca8d2aa83e"
title: "Granite Switch 4.1.2：通过 Granite Switch 增强前沿模型"
url: "https://huggingface.co/blog/ibm-granite/granite-switch-4-1-2"
source: "Hugging Face - Blog"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-18T01:52:43.000Z"
score: 90
read_time_min: 4
---

# Granite Switch 4.1.2：通过 Granite Switch 增强前沿模型

> IBM 发布 Granite Switch 4.1.2。其 AskIBM 实验中，三种适配器的完整轮次中位耗时为 3.65 秒，路由选择在一千条留出对话上与现有 Claude 路由的结果相同的比例为 85%。

## 核心要点

- **Granite Switch 4.1.2 的决策适配器通过采用奖励正确排序和概率校准的新目标进行再训练，在 Jev 决策指数上取得显著提升。**：30B LoRA 的总分从 53.8 提高到 67.6，8B LoRA 从 48.2 提高到 64.4；aLoRA 版本也取得了类似提升，表明不同规模模型的决策能力均有所增强。
- **AskIBM 实验取得 3.65 秒的完整轮次中位耗时与 85% 的路由一致率。**：3.65 秒为三种适配器组合的实验室完整轮次数据，8.5 秒为现有 Claude 路由调用的中位耗时。两者在 1，000 个未参与训练的真实轮次中，有 85% 的直接回答或转交选择一致。
- **Granite Switch 4.1.2 引入了通过 MCP 服务器提供的智能体适配器功能，使闭源前沿模型能够执行查询澄清和幻觉检测等专业任务。**：在智能体循环中使用时，Granite Switch 预置的功能（查询澄清、可回答性检查、幻觉检测和引用生成）帮助智能体在 MT-RAG-UN 基准测试的 78 段含糊对话中提出了 67 个澄清问题；没有辅助时则只有 31 个。
- **更新后的决策适配器利用 vLLM 的 /v1/systemone 端点，无需提示词工程即可高效校准多个问题的概率。**：只需在单次请求中发送状态和带标签的问题，即可获取所有选项经过校准的概率，从而简化决策工作流并降低实现复杂度。

## 正文

The [Granite Switch](https://github.com/generative-computing/granite-switch) project enables a modular approach to model development. In October, we released [Granite Switch 4.1.0](https://huggingface.co/blog/ibm-granite/granite-switch-4-1) and [Granite Switch 4.1.1](https://huggingface.co/blog/ibm-granite/granite-switch-4-1-1), showing how decision, guardian, and speech capabilities can be combined and updated without retraining the base model. Our [Granite Switch 4.1.2](https://huggingface.co/ibm-granite/granite-switch-4.1-30b) release focuses on our improved Decision adapter's performance and how a small Switch model and closed frontier models can work together. This update features:

- **Improved performance of our Granite Switch Decision adapter**, with a look at how AskIBM used Granite Switch to make routing decisions faster than a frontier model
- **A suite of helpful agent adapter functions** (query clarification, answerability check, hallucination detection, and citation generation), expressed as an MCP server, for use by any model or agent with tool-calling capabilities

### Updated Decision Capabilities in Granite Switch 4.1.2

For Granite Switch 4.1.2, we retrained our [Decision adapter](https://huggingface.co/ibm-granite/granitelib-core-r1.0/blob/main/decision/README.md) for Granite 4.1 8B and 30B with a new training objective. It rewards ranking the right option first and giving probabilities that match the model's actual confidence. The result is large gains in every category of the [Jev Decision Index](https://huggingface.co/spaces/multimodalart/jev-decision-index). The 30B LoRA improves from 53.8 to 67.6 overall and the 8B LoRA from 48.2 to 64.4, with similar gains for the aLoRA versions.

[https://media.bestblogs.dev/20261217181905_jdvN-Fbs6ZoXSVVo8BdXb.png](https://media.bestblogs.dev/20261217181905_jdvN-Fbs6ZoXSVVo8BdXb.png)

This latest version of Granite Switch can now leverage vLLM’s newly supported /v1/systemone endpoint: send a state and a few labelled questions, and get back a calibrated probability for every option, with no prompt engineering and no custom readout code. One request can ask several questions at once, all answered by the same model.

Alternatively, you can also leverage the Decision aLoRA, and its cache-reuse features, directly in a live chat. It switches on at the user turn that carries the question, and the conversation before that turn can share a prompt cache with the main model. This makes the updated Decision adapter a natural fit for routing tasks.

#### From benchmarks to practice: Granite Switch Decisions as a router in AskIBM

AskIBM is an enterprise AI agent that helps IBMers navigate internal knowledge, services, and workflows. It handles about 20,000 chats a day and is available to more than 250,000 employees. On every turn, it decides whether to run a quick action, such as opening an IT ticket or looking up a manager, answer directly from IBM's internal search results, or hand off to one or more specialist agents.

[https://media.bestblogs.dev/20261217181905_jwTvCjnX4aityeNQf75Vs.png](https://media.bestblogs.dev/20261217181905_jwTvCjnX4aityeNQf75Vs.png)

Today, that routing is done by Claude Sonnet 5. The call takes 8.5 seconds at the median and is the highest fixed cost in every chat. The AskIBM team tested whether [Granite Switch 4.1 8B](https://huggingface.co/ibm-granite/granite-switch-4.1-8b) could make the same decisions faster. The team composed three Switch adapters into a single Granite Switch model that runs on one GPU:

- A **quick-action** adapter that spots requests that can skip routing entirely
- A **router** adapter that decides whether to answer straight from search results or hand the question to one or more specialist agents
- A [guardrail](https://huggingface.co/ibm-granite/granitelib-guardian-r1.0/tree/main/guardian-core) adapter, which screens each message for prompt-injection attempts

Both the quick-action adapter and the router adapter were custom adapters, fine-tuned from an early version of our [Decision adapter](https://huggingface.co/ibm-granite/granitelib-core-decision/blob/main/decision/README.md) using their own data, and then collectively composed into a Switch model. The quick-action and router adapters share one prompt cache, so the conversation is processed once instead of separately for each.

Adding these adapters grew the model footprint by only about 3.5%. And in a lab test, a full turn with all three adapters took 3.65 seconds at the median. That's more than twice as fast as the 8.5 seconds the Claude model's routing call takes on its own. On 1,000 real turns it hadn't seen in training, the router adapter made the same answer-or-route call as Claude 85% of the time. For quick actions, our previous Decision adapter function got 69% right out of the box and 87% after fine-tuning on AskIBM data, on par with the dedicated classifier AskIBM uses in production today.

### Granite Switch as a Tool for Closed Frontier Models

Regardless of domain, there are many standard functions that agents should be able to perform, including checking their sources, asking for clarifications, double-checking their work for hallucinations, and citing sources. Granite Switch 4.1.2 now comes pre-loaded with adapters specifically designed to execute these agentic functions. When exposed as an MCP server, any model (not just Granite) can use its own native tool-calling capabilities to ask Granite Switch to run these functions on its behalf during an agentic loop - similar in concept to "phoning a friend" to ask for help.

For example, in this demonstration, an agent built on Claude Opus makes tool calls to Granite Switch during its agentic loop to get its help on query clarification, answerability checks, hallucination detection, and citation generation.

We tested this pattern on [MT-RAG-UN](https://arxiv.org/abs/2602.23184), a benchmark of 507 multi-turn conversations built around the hard cases: ambiguous questions or questions that the documents can't answer.

[https://media.bestblogs.dev/20261217181905_aJcIyV00iJLZaZCCes7uE.png](https://media.bestblogs.dev/20261217181905_aJcIyV00iJLZaZCCes7uE.png)

With Granite Switch, the agent improved on all three measures, with the largest gain on ambiguous questions: it asked a clarifying question in 67 of the 78 ambiguous conversations, compared with 31 on its own.

### Get started

Granite Switch was built so you could add new skills to a model without retraining it. With 4.1.2, those skills aren't limited to Granite. Any agent with tool calling can hand off focused tasks like routing, clarification, or fact-checking to Granite Switch while the frontier model handles the rest. Give it a try today:

- Read the [Decision adapter model card](https://huggingface.co/ibm-granite/granitelib-core-r1.0/blob/main/decision/README.md) for the updated 4.1.2 results and usage.
- Explore [Granite Switch on GitHub](https://github.com/generative-computing/granite-switch) to build and compose your own adapters into a single checkpoint.
- Connect the agent adapter functions to your own agent through the [Granite Switch MCP server](https://github.ibm.com/kndtran/granite-switch-mcp-external).

---
原文链接：https://huggingface.co/blog/ibm-granite/granite-switch-4-1-2
