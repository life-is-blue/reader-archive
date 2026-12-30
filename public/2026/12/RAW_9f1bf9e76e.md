---
id: "RAW_9f1bf9e76e"
title: "如果要在 2027 年学习 AI 智能体，我会构建这 5 个项目"
url: "https://aiagentssimplified.substack.com/p/if-i-had-to-learn-ai-agents-in-2027"
source: "AI Agents Simplified"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-17T03:30:38.000Z"
score: 87
read_time_min: 9
---

# 如果要在 2027 年学习 AI 智能体，我会构建这 5 个项目

> 本文提出了一条由 5 个实践项目组成的学习路线，帮助读者掌握 AI 智能体工程：从基础 LLM 应用逐步进阶到具备评估与可观测能力的生产级智能体。

## 核心要点

- **本文提供了一条循序渐进的 5 个项目路线，帮助读者学习 AI 智能体工程的基础知识。**：每个项目都在前一个项目的基础上逐步推进，从基础 LLM 应用开始，最终构建具备完整评估与可观测能力的生产级智能体。
- **项目 1 教授 LLM 应用的基础技能，包括模型 API、分词和结构化输出。**：读者将从零构建一个研究助手，学习如何管理对话历史和系统指令，以及如何验证结构化响应。
- **项目 2 通过检索增强生成（RAG）实现外部知识访问。**：整个流程涵盖文本提取、分块、嵌入、语义搜索和检索评估，让系统能够根据研究论文回答问题并提供引用。
- **项目 3 通过工具调用和动态动作选择实现智能体循环。**：读者将构建一个研究智能体，并为其配备 search_papers()、read_paper() 和 save_notes() 工具，让模型能够动态决定要执行哪些操作。
- **项目 4 通过状态管理、记忆和检查点提升可靠性。**：智能体需要学会保存进度、妥善处理故障，并在工作中断后恢复执行，同时避免重复操作或丢失信息。
- **项目 5 涵盖生产环境所需的评估与可观测性。**：系统化的评估框架用于衡量各组件的性能；可观测性则让开发者能够在执行过程中检查检索结果、工具调用和错误。
- **文章强调要判断何时不该构建 AI 智能体。**：如果传统代码能够可靠地解决任务，就应优先采用更简单的方案；只有在确有必要时，才增加系统复杂度。

## 正文

### A hands-on roadmap for learning the engineering principles behind reliable AI agents.

[https://substack.com/@aiagentssimplified](https://substack.com/@aiagentssimplified)[https://substack.com/@hanaesf](https://substack.com/@hanaesf)

[AI Agents Simplified](https://substack.com/@aiagentssimplified)
         and
        [Hana Esfandiar](https://substack.com/@hanaesf)

Dec 16, 2026

Welcome to AI Agents Simplified 🍻

[https://media.bestblogs.dev/20261216200259_70f717df-304d-458c-92ef-e2736355f51d_1568x1003.png](https://media.bestblogs.dev/20261216200259_70f717df-304d-458c-92ef-e2736355f51d_1568x1003.png)

If I were starting my AI engineering journey again in 2027, I’d spend less time collecting courses and more time building systems that expose me to real engineering problems, as I always encourage this approach.

In this article, I want to walk you through five projects that build on each other. We’ll start with a **simple LLM application** and gradually turn it into an **AI research agent** that can retrieve information, make decisions, recover from failures and be evaluated systematically.

Here’s what we’ll build.

- An LLM-powered application without agent frameworks
- A research assistant with access to external knowledge
- An agent that can choose and execute tools
- An agent that can recover from failures
- A production-ready agent with evaluation and observability

You don’t need to train your own language model or have access to expensive GPUs to follow this roadmap. A basic understanding of Python is a good starting point.

### Project 1. Build an LLM Application From Scratch

[https://media.bestblogs.dev/20261216200259_8b44337a-1c13-4636-bbda-dc0df4faf489_1562x954.png](https://media.bestblogs.dev/20261216200259_8b44337a-1c13-4636-bbda-dc0df4faf489_1562x954.png)

#### What you’ll learn

> Model APIs, tokenization, context windows, prompting, structured outputs and conversation management.

Before learning how to build agents, I’d make sure I understand how an ordinary LLM application works.

When you interact with an AI chatbot, the interface hides much of what happens underneath. Your message is assembled into a model request alongside instructions, previous messages and potentially other contextual information.

Understanding that request is important because many problems you’ll encounter later originate from the information the model receives.

#### What are we building?

A simple research assistant that explains technical concepts and answers questions.

Start with a Python script that sends a question to an LLM through an API and returns the response. Then gradually introduce conversation history, system instructions and structured outputs.

For example, instead of asking the model to explain transformers in an unstructured paragraph, request an output containing four fields.

- Definition
- Concrete example
- Limitations
- Suggested follow-up questions

Use structured outputs where supported and validate the resulting data in your application.

An important distinction here is that a structurally valid response isn’t necessarily a factually correct response. Schema validation checks whether the output follows your expected format, not whether the information inside it is true.

#### What I'd experiment with

Send the same question using different instructions. Gradually increase the amount of conversation history. Compare the outputs and record how the changes affect token consumption.

These small experiments will help you develop an intuition for how context influences model behavior.

#### Resources

- [OpenAI Structured Outputs Guide](https://developers.openai.com/api/docs/guides/structured-outputs?utm_source=chatgpt.com)
- [Ollama Quickstart](https://docs.ollama.com/quickstart?utm_source=chatgpt.com)

**You’re ready to move on when** you can build an LLM application without an agent framework and explain exactly what information is being sent to the model.

### Project 2. Give Your Application Access to External Knowledge

[https://media.bestblogs.dev/20261216200300_a8d6a428-3d4e-4029-8e20-89413cc04264_1568x1003.png](https://media.bestblogs.dev/20261216200300_a8d6a428-3d4e-4029-8e20-89413cc04264_1568x1003.png)

#### What you’ll learn

> Embeddings, semantic search, chunking, vector similarity, retrieval and RAG evaluation.

Our assistant can now answer general questions. But what happens when we ask it about the experimental results of a research paper it hasn’t seen?

We need to give it access to that information.

This is where Retrieval-Augmented Generation or **RAG**, becomes useful.

Rather than expecting the model to know everything, we retrieve relevant information from an external knowledge base and include it in the model’s input.

#### What are we building?

An assistant that answers questions about a collection of AI research papers and cites the relevant passages.

The pipeline consists of five steps.

- Extract text from research papers.
- Divide the text into smaller chunks.
- Generate embeddings for those chunks.
- Retrieve relevant chunks based on the user’s question.
- Give the retrieved information to the LLM.

An embedding is a numerical representation of information that can capture aspects of its meaning. This allows us to find semantically related passages even when they don’t contain exactly the same words.

For example, a query about reducing hallucinations might retrieve a passage discussing factual consistency.

But semantic similarity isn’t the same as relevance.

A passage can be closely related to your question without containing the information needed to answer it. This is one reason retrieval quality deserves as much attention as the model generating the answer.

#### What I’d experiment with

Try different chunk sizes and numbers of retrieved passages. Create a small set of questions with known supporting passages and check whether your retriever actually finds them.

I’d also include questions that cannot be answered using the available documents. Your assistant should acknowledge the missing evidence rather than inventing an answer.

#### Resources

- [Sentence Transformers Semantic Search Tutorial](https://www.sbert.net/examples/sentence_transformer/applications/semantic-search/README.html?utm_source=chatgpt.com)
- A small collection of open-access papers from [arXiv](https://arxiv.org/?utm_source=chatgpt.com)

**You’re ready to move on when** your assistant can answer questions using external documents, provide verifiable citations and recognize when it doesn’t have sufficient evidence.

### Project 3. Turn Your Application Into an Agent

[https://media.bestblogs.dev/20261216200259_09ac3c40-caec-4c6d-8e71-e379fcc570d8_1568x1003.png](https://media.bestblogs.dev/20261216200259_09ac3c40-caec-4c6d-8e71-e379fcc570d8_1568x1003.png)

#### What you’ll learn

> Tool calling, agent loops, action selection, orchestration and tool design.

The research assistant we’ve built so far follows a predefined workflow. It retrieves information and generates an answer.

Now imagine asking it to find several papers about agent memory, compare their methods and identify an unresolved research problem.

We don’t necessarily know how many searches it’ll need to perform or which papers it’ll need to read.

This is where an agent becomes useful.

While the definition of an AI agent is debated, I’ll use the term here to describe a system in which an LLM dynamically helps determine which actions to execute to accomplish a goal.

#### What are we building?

A research agent with access to three tools.

- `search_papers()` finds research papers.
- `read_paper()` retrieves a paper’s contents.
- `save_notes()` stores findings.

Instead of explicitly defining every step in advance, we let the model request the appropriate tools.

Your application receives the request, validates its arguments, executes the function and returns the result to the model. The model can then decide whether another action is necessary.

This interaction is commonly called an **agent loop**.

I’d implement the loop myself before introducing an orchestration framework. It doesn’t need to be particularly sophisticated at this stage.

What matters is understanding how the model proposes actions, how your application executes them, and how the resulting information influences subsequent decisions.

#### A problem you’ll probably encounter

Giving an agent more tools doesn’t necessarily make it more capable.

If two tools have similar names or ambiguous descriptions, the model may struggle to choose between them.

> I covered this problem in a previous article called Why Your Agent Picks the Wrong Tool? #### Why Your Agent Picks the Wrong Tool? AI Agents Simplified and Hana Esfandiar · Nov 20 Read full story

Start with a small number of clearly defined tools and introduce additional ones only when the task requires them.

#### Resources

- [Hugging Face AI Agents Course](https://huggingface.co/learn/agents-course/unit0/introduction?utm_source=chatgpt.com)
- [Building Effective Agents by Anthropic](https://www.anthropic.com/research/building-effective-agents?utm_source=chatgpt.com)
- [OpenAI Function Calling Guide](https://developers.openai.com/api/docs/guides/function-calling?utm_source=chatgpt.com)

**You’re ready to move on when** your agent can complete a multi-step research task without requiring you to specify every action manually.

[https://media.bestblogs.dev/20261216200300_19f8370c-0c80-4939-bfab-399abd71136a_1602x746.png](https://media.bestblogs.dev/20261216200300_19f8370c-0c80-4939-bfab-399abd71136a_1602x746.png)

Systems Memo is an independent technical newsletter on AI agents and automation. Practical builds, real workflows, no hype. Read by 20K+ founders, operators and agent builders.

[Subscribe for Free](https://systemsmemo.substack.com/)

### Project 4. Build an Agent That Can Recover From Failures

[https://media.bestblogs.dev/20261216200300_8555b3d5-b5f7-43e7-b5c6-fa9bdb8c7fc7_1586x992.png](https://media.bestblogs.dev/20261216200300_8555b3d5-b5f7-43e7-b5c6-fa9bdb8c7fc7_1586x992.png)

#### What you’ll learn

> State management, memory, checkpointing, error handling, retries and human approval.

This is probably the project where you’ll learn the most about the difference between building an impressive demo and building a reliable system.

Suppose your research agent has already analyzed several papers when an external API becomes unavailable.

Does it lose its progress? Does it repeat everything? Does it know which papers it has already processed?

These are software architecture problems, not necessarily model intelligence problems.

#### What are we building?

A research agent that can save its progress and resume interrupted work.

To understand how to build this, let’s distinguish three concepts that are sometimes used interchangeably.

- **State** represents the current status of an execution.
- **Memory** preserves useful information for future interactions.
- **Checkpointing** saves execution state so interrupted work can potentially resume.

For our research assistant, memory might contain your research interests, while state contains the papers it has already analyzed during the current task.

A checkpoint preserves that state outside the running process.

I’d start by storing the state in SQLite. You don’t need a complex memory architecture to understand the underlying problem.

#### What happens when a tool fails?

Not every failure should be handled in the same way. A temporary network failure might justify a retry. Invalid arguments might require the agent to reconsider its request. An unauthorized action should be blocked rather than retried.

It’s also important to make repeated operations safe. If your agent tries to save the same research note twice after an interruption, your application should avoid creating duplicate records.

#### Resources

- [LangGraph Persistence Documentation](https://docs.langchain.com/oss/python/langgraph/persistence?utm_source=chatgpt.com)
- [pytest Documentation](https://docs.pytest.org/en/stable/getting-started.html?utm_source=chatgpt.com)

**You’re ready to move on when** you can deliberately terminate your agent halfway through a task and recover its progress correctly without unintended duplicate actions.

### Project 5. Make Your Agent Ready for Production

[https://media.bestblogs.dev/20261216200300_53100d8c-05bc-4da7-acbf-140961e1405c_1568x1003.png](https://media.bestblogs.dev/20261216200300_53100d8c-05bc-4da7-acbf-140961e1405c_1568x1003.png)

#### What you’ll learn

> Evaluations, observability, deployment, security, latency and cost optimization.

We’ve reached a point where our agent can perform useful work. But how do we know whether changing its model, prompts or tools actually makes it better?

This is where evaluations become particularly important.

An **evaluation**, or eval, is a systematic way of measuring the performance of an AI system against defined expectations.

Testing your agent with a few questions and observing reasonable answers is a useful starting point, but it doesn’t tell you how consistently the system behaves.

#### What are we building?

An evaluation and monitoring system for our research agent.

I’d create a small dataset of research tasks with expected supporting documents and clearly defined success criteria.

Rather than assigning a single score to the entire system, evaluate its components separately.

[https://media.bestblogs.dev/20261216200300_42b5b8dc-3437-42a0-a7b5-53d715bf6c32_1586x697.png](https://media.bestblogs.dev/20261216200300_42b5b8dc-3437-42a0-a7b5-53d715bf6c32_1586x697.png)

You’ll also need **observability**, which allows you to inspect how the system behaves during execution.

If your agent produces an incorrect answer, you should be able to inspect its retrieval results, model requests, tool calls and errors.

You can also experiment with using an LLM as an evaluator. However, validate its judgments against human-reviewed examples before relying on it.

Finally, expose your application through an API and introduce execution limits, appropriate tool permissions and error monitoring.

#### Resources

- [OpenAI Evaluation Best Practices](https://developers.openai.com/api/docs/guides/evaluation-best-practices?utm_source=chatgpt.com)
- [FastAPI Tutorial](https://fastapi.tiangolo.com/tutorial/first-steps/?utm_source=chatgpt.com)

**You’ve completed this project when** you can measure your agent’s behavior, investigate failures, and assess whether a change improves the system before releasing it.

Production readiness ultimately depends on the application and its risks, but you’ll now have the engineering foundation to assess it.

## When Should You NOT Build an AI Agent?

One of the most useful things you can learn while building agents is recognizing when you don’t need one.

If a task can be solved reliably using traditional code, adding an LLM may introduce unnecessary uncertainty.

Similarly, if you already know the sequence of operations, a predefined workflow might be easier to maintain than an autonomous agent.

Here’s how I’d approach that decision.

[https://media.bestblogs.dev/20261216200259_1185af2b-6a6c-4796-9d0e-442780aaeace_1568x656.png](https://media.bestblogs.dev/20261216200259_1185af2b-6a6c-4796-9d0e-442780aaeace_1568x656.png)

I’d only move to a more complex architecture when I have evidence that the simpler one isn’t sufficient.

Additional agents, tools and infrastructure introduce additional costs and failure modes. They should solve a problem rather than simply make the architecture look more sophisticated.

[https://media.bestblogs.dev/20261216200259_be9ff3ac-93a7-4270-94a2-f4f83bfe7b0f_1275x425.png](https://media.bestblogs.dev/20261216200259_be9ff3ac-93a7-4270-94a2-f4f83bfe7b0f_1275x425.png)

## Final Thoughts

What I like about this roadmap is that every project gives you a reason to learn the next concept.

You learn RAG because your model lacks information. You learn tool calling because answering questions isn’t always enough. You learn state management because executions fail. And you learn evaluations because you need evidence that your changes actually improved something.

I’d keep all five projects in a single GitHub repository and document how the architecture evolves, including the experiments that didn’t work and the decisions behind each change.

By the end, you’ll have something more valuable than a collection of completed courses. You’ll have a project you can demonstrate, explain, evaluate and improve.

Models will change. Frameworks will come and go. New engineering terminology will continue to appear. Understanding the problems these technologies solve is what I’d prioritize going into 2027.

Happy building! 💻

---
原文链接：https://aiagentssimplified.substack.com/p/if-i-had-to-learn-ai-agents-in-2027
