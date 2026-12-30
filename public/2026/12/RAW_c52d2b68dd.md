---
id: "RAW_c52d2b68dd"
title: "如何应对任何 AI 系统设计问题"
url: "https://www.theneuralmaze.com/p/how-to-approach-any-ai-system-design"
source: "The Neural Maze"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-16T17:44:18.000Z"
score: 88
read_time_min: 22
---

# 如何应对任何 AI 系统设计问题

> 本文介绍了一个由四个模块组成的框架（界定问题、做出决策、设计、交付与运营），帮助人们系统地应对 AI 系统设计问题，并强调在实现之前，必须为每个组件决定需要哪种解决方案（规则、ML、LLM 或智能体）。

## 核心要点

- **AI 系统设计需要采用结构化的四模块框架，避免常见的面试误区**：候选人常因两种做法而表现不佳：还没弄清需求就开始画组件图的「组件堆砌者」，以及不断提问却始终不做决定的「空谈者」。这个框架提供了清晰的步骤：界定问题、决定解决方案类型、设计架构，以及交付与运营。
- **「做出决策」是 AI 系统设计中特有且关键的环节，决定采用规则、ML、LLM 还是智能体**：在设计组件之前，必须先决定每个部分需要哪种解决方案：可审计的逻辑适合用规则，结构化数据中的模式适合用传统 ML，语言理解与生成适合用 LLM，而不可预测的多步流程则适合用智能体。应选择能够奏效的最简单方案。
- **AI 系统具有区别于传统后端的独特特征**：质量表现呈分布状态，每次请求都有成本，数据与标签的重要性不亚于代码，模型会随时间退化；而且，选择合适的解决方案类型（规则、LLM 或智能体）往往比考虑规模更重要。
- **粗略估算对于做出明智的设计决策至关重要**：了解每秒请求数、Token 用量和成本的大致数量级，有助于确定设计重点。例如，每天 10，000 个问题相当于每秒约 0.12 个请求，说明规模扩展并不困难，真正的挑战在于质量和成本。

## 正文

### Issue #1 · The four-block framework we'll use for the whole series, step by step

[https://substack.com/@migueloteropedrido](https://substack.com/@migueloteropedrido)

[Miguel Otero Pedrido](https://substack.com/@migueloteropedrido)

Dec 16, 2026

         ∙
          Paid

[https://media.bestblogs.dev/20261216194326_87dcd561-2ae7-4ae0-98a4-69f01c2274d5_2400x1200.png](https://media.bestblogs.dev/20261216194326_87dcd561-2ae7-4ae0-98a4-69f01c2274d5_2400x1200.png)

Hey friends 👋

Welcome to the first issue of **[The AI System Design Series](https://www.theneuralmaze.com/p/welcome-to-the-ai-system-design-series)**!

**[Last Sunday](https://www.theneuralmaze.com/p/welcome-to-the-ai-system-design-series-034)**, at the kickoff, we went through what we'll explore in this series, the workflow we'll follow every week and the deadlines for each challenge. Now it's time to get our hands dirty.

And we start with **a method**, the piece everything else in this series rests on. Before we talk about streaming, feature stores, RAG or agents, you need a way to approach a problem you've never seen before, in 45 minutes, with someone watching you think.

I think this matters more now than a few years ago. Code has become very cheap to generate (your coding agent will happily write the whole thing for you), but design is still where we discuss, reason and correct our agents.

> If you can't defend a design, you can't tell when the agent's plan is wrong!

This is the longest issue of the series, and that's on purpose. Every future issue will apply these same four blocks to a new problem, so it's worth getting them right now. Here's the index, in case you want to jump around:

- [Why smart candidates freeze](https://www.theneuralmaze.com/i/229502852/why-smart-candidates-freeze)
- [Where this framework comes from](https://www.theneuralmaze.com/i/229502852/where-this-framework-comes-from)
- [The framework at a glance](https://www.theneuralmaze.com/i/229502852/the-framework-at-a-glance)
- [Block 1 · Frame](https://www.theneuralmaze.com/i/229502852/block-1-frame)
- [Block 2 · Decide](https://www.theneuralmaze.com/i/229502852/block-2-decide)
- [Block 3 · Design](https://www.theneuralmaze.com/i/229502852/block-3-design)
- [Block 4 · Ship & operate](https://www.theneuralmaze.com/i/229502852/block-4-ship-and-operate)
- [Three systems, one method](https://www.theneuralmaze.com/i/229502852/three-systems-one-method)
- [Running the 45 minutes](https://www.theneuralmaze.com/i/229502852/running-the-45-minutes)
- [What the interviewer wants to hear](https://www.theneuralmaze.com/i/229502852/what-the-interviewer-wants-to-hear)
- [Challenge #1 · Year in Review](https://www.theneuralmaze.com/i/229502852/challenge-1-year-in-review)

So, grab a (big) coffee and … let's go!

Go Premium for the full System Design Experience!

## Why smart candidates freeze

Picture the moment. The interviewer gives you the problem: *“Let’s design a support assistant for our product.”* That's all you get. No more details, just you and a blank whiteboard. The interviewer does it deliberately, because figuring out the rest is part of the exercise.

> 💡 Fun fact : I still remember one of my first interviews, and it was one of the worst experiences of my life. I won't say the company, but the question was about time series. Basically, how would I build models for 200 different factories to predict their energy demand (I think it was something like that, haha). You had to ask where the data would come from and how to handle different granularities, because some factories had hourly data and others only daily. Obviously, I didn’t ask any of these questions, and the interview was a total DISASTER. But hey, you learn from everything (in my defence, I had just finished my degree, but still, what a lesson!).

From here, there are **two classic ways to fail**.

The first one is **the box drawer**. They start drawing right away: a vector database here, an LLM there, a reranker because it looks serious. Ten minutes later they have a beautiful diagram that answers a question nobody asked. How many users? How fast? How much can each answer cost? Does it even need an LLM?

The second one is **the rambler**. They've learned that you should ask about requirements first, so they ask … and keep asking. Twenty minutes later there's a long list of requirements in the corner of the board, and not a single decision.

Both have the same root problem, which is that they don't have an order. Knowing the components is easy. Knowing **where to start, what to decide first and when to move on** is much harder, and a framework gives you exactly that, the order in which to ask the questions.

### Why AI systems need their own framework

If you've prepared classic system design interviews, you already know the usual flow: requirements, estimations, high-level design, deep dives. It's a great flow, and we'll keep it. (And if you've never prepared one, don't worry. In every issue, and in every scenario we study, I'll give you the classic pieces you need.) But AI systems bring problems that a classic backend doesn't have.

[https://media.bestblogs.dev/20261216194326_be3e32e4-932c-45f3-a650-d85023cce744_3200x1600.png](https://media.bestblogs.dev/20261216194326_be3e32e4-932c-45f3-a650-d85023cce744_3200x1600.png)

- **Quality is a distribution.** A database query is right or wrong. A model is right 92% of the time, and you need to decide what happens with the other 8%.
- **Every request costs money.** In a classic backend, one more request is almost free. With an LLM it has a price, and at scale that price decides your architecture.
- **Data and labels matter as much as code.** How fresh is the data? Where do the labels come from, and how late do they arrive?
- **Models degrade.** The world changes, the data drifts, and a model that worked in June can be quietly wrong in December.
- **You have to choose what kind of solution to build.** This is the one I care about most. In 2026, the most common mistake I see is putting an LLM where a rule would do, or an agent where a simple workflow would do. Scale is rarely the problem.

That last point is why this framework has a block that classic frameworks don’t have. We’ll get there in a minute.

## Where this framework comes from

I didn’t invent this from scratch, and I want to be honest about that. The framework in this issue merges three families of ideas:

- **Classic system design:** Requirements, back-of-the-envelope estimations, a high-level design and then deep dives. The [System Design Handbook](https://www.systemdesignhandbook.com/guides/ai-system-design/) explains this interview flow really well, and *Designing Data-Intensive Applications* is still the best book I know on the tradeoffs behind it.
- **ML system design:** Frame the problem as an ML task, then data, features, model, serving and monitoring. You'll find this structure in *Designing Machine Learning Systems* and in [the 9-step ML System Design formula](https://github.com/alirezadir/Machine-Learning-Interviews/blob/main/src/MLSD/ml-system-design.md) from Alireza Dirafzoon's interview guide.
- **AI engineering:** How to build on top of foundation models, from evaluation to context, agents and cost. Chip Huyen's *AI Engineering* is my go-to reference here.

After all that reading, and after many interviews on both sides of the table, I've ended up with a kind of Frankenstein that I use for every design problem. And don't get me wrong, I'm very proud of my Frankenstein, and I hope it's useful for you too!

The biggest piece I added is **an explicit block to decide what kind of solution each part of the system needs**, before designing it. Most frameworks assume you already know whether you’re building an ML model or an LLM app. In real interviews (and in real projects!) that’s often the most important decision of all.

## The framework at a glance

[https://media.bestblogs.dev/20261216194328_bc0e3199-1d08-430c-b24d-ce66b4b00a79_3200x1600.png](https://media.bestblogs.dev/20261216194328_bc0e3199-1d08-430c-b24d-ce66b4b00a79_3200x1600.png)

Four blocks, always in the same order. If you remember only one thing from this issue, make it these four questions:

- **Frame:** What exactly is the problem, and what numbers define it?
- **Decide:** What kind of solution does each piece need?
- **Design:** How does the data flow, and what does each piece need?
- **Ship & operate:** How do I know it works, and what happens when it fails?

The order is fixed, but the process isn't strictly linear. You'll often discover something in Design that sends you back to Frame ("wait, how fresh does this need to be?"). That's fine, the framework tells you where to go back to.

Now let's go block by block.

## Block 1 · Frame

The goal of this block is to turn a vague request into a concrete problem. It has four parts.

### Functional and non-functional requirements

**Functional requirements** are what the system must *do*. **Non-functional requirements** are how *well* it must do it. For the support assistant from the opening:

- **Functional:** Answer questions about the product, tell users if the service is down, answer questions about the user's own account, and hand over to a human when needed.
- **Non-functional:** Answer in under 3 seconds, keep the service status always current, never show another customer's data, and treat a wrong answer as worse than a slow one.

AI systems have a few non-functional requirements that classic interviews rarely mention, and you should always ask about them:

- **Quality.** What counts as a wrong answer, and how bad is it? Does the output need to be the same every time, or explainable (think banking or healthcare)?
- **Freshness.** How old can the data be before the answer becomes wrong?
- **Cost.** Is there a budget per request? Is this a free feature or a paid one?
- **Safety.** What must never happen, starting with privacy?

### The questions to ask

You don't need to ask everything every time, but if you cover these four topics you'll rarely miss something important:

- **Users.** Who are they, how many, and what’s the main thing they do with the system?
- **Speed.** How fast does it need to respond, and how fresh does the data need to be?
- **Data.** What do we already have, are there labels, and what does a mistake cost?
- **Limits.** Budget, privacy, regulation, and what success looks like three months after launch.

### Pick a success metric

"Good answers" is too vague to be a metric. "Questions resolved without opening a ticket" works. I like to think about metrics as a pyramid:

[https://media.bestblogs.dev/20261216194326_bee36ab9-db08-403e-928e-6a003271800c_2640x2640.png](https://media.bestblogs.dev/20261216194326_bee36ab9-db08-403e-928e-6a003271800c_2640x2640.png)

- **Business metrics** are what the company cares about: revenue, churn, support costs.
- **Product metrics** are what you can measure in the product: tickets avoided, clicks, time to resolution.
- **Model metrics** are what you can measure offline: precision, recall, groundedness, latency.

You optimize at the bottom, but you prove it works at the top. A strong candidate connects the levels: *"I'll track ticket deflection as the main metric, and offline I’ll use groundedness on a set of real questions as a proxy.”*

### Back-of-the-envelope numbers

A lot of candidates skip this part, and they shouldn't, because **the numbers make half of your decisions for you**. You only need the order of magnitude.

Let's do it for the same support assistant, the one the interviewer asked for at the start:

- **10,000 questions a day.** A day has about 86,400 seconds, so that's roughly **0.12 questions per second** on average. Even with peaks of 10×, we're talking about one or two per second.
- **Tokens.** Each answer needs the question, a few retrieved articles and some instructions. Say ~3,000 tokens in and ~300 out. That's about **33 million tokens a day** , or about **1 billion a month** .
- **Cost.** Multiply those tokens by the price of the model you have in mind. Prices change every few months, so don't bother memorizing them. Knowing how to do the multiplication is enough.

One or two requests per second is nothing, so scale is easy here. The hard problems are **quality and cost**, and that's where the design should spend its time. A candidate who spends 15 minutes on load balancing for this system has missed the point.

A few conversions worth having in your head:

- **Seconds in a day:** ~86,400, so about 10⁵.
- **1M requests a day:** ~12 requests per second.
- **1 token in English:** ~¾ of a word.
- **A page of text:** ~500–700 tokens.
- **Peak traffic:** often 5–10× the average.

If classic system design is new to you, these two videos are a great primer before going further: Hayk Simonyan’s [System Design Concepts Course and Interview Prep](https://www.youtube.com/watch?v=F2FmTdLtb_4) and Raymond Jones’s [50 hours of Mid-Level System Design in One Hour](https://www.youtube.com/watch?v=ZaLSwhciSfs).

### Common mistakes in Frame

- Spending 20 minutes here. Ten is plenty, you can always come back. At first it will take you longer, and that's normal. Framing is a muscle: after enough design exercises it gets much faster (in Kahneman's terms, it moves from System 2 thinking to System 1).
- Inventing requirements nobody asked for ("it should support 40 languages").
- Not writing anything down. Keep the requirements and the numbers in a corner of the board, because you'll point at them all the time later.

## Block 2 · Decide

This is my favourite block, and the one most frameworks don't have. Before choosing *how* to build each piece, you decide *what kind* of piece it is.

[https://media.bestblogs.dev/20261216194328_e94998c6-a158-4ecb-a32d-4c9840ab38cf_2640x3300.png](https://media.bestblogs.dev/20261216194328_e94998c6-a158-4ecb-a32d-4c9840ab38cf_2640x3300.png)

### The four options, and when to pick each one

- **Rule.** Pick it when the logic can be written down, it rarely changes and it needs to be auditable. Watch out for endless exceptions or rules that change every week. Examples: block a card after 10 failed attempts, check the status page.
- **Classic ML.** Pick it when there's a pattern in structured data, you have labels (or can get them) and you need fast, cheap predictions at scale. Watch out if you have no labels, the inputs are free text or images, or you need to generate content. Examples: churn, fraud, ranking, delivery times.
- **LLM.** Pick it when you need to understand or generate language (or images), with few or no labels, and some variability is acceptable. Watch out for very tight latency, huge volume on a small budget, or outputs that must be exactly the same every time. Examples: Q&A over documents, summaries, extracting fields from emails.
- **Agent.** Pick it when the steps aren't known in advance, the system needs tools and several decisions, the value per task is high and the volume is low. Watch out if you actually know the steps (then it's a workflow), or if it takes risky actions without human approval. Examples: investigating an incident, open-ended research.

In practice, you'll rarely pick just one. Many real systems mix them: a few rules, a classic ML model and an LLM working together, or an agent with one tool that applies business rules and another that calls a server running an ONNX model. We'll see plenty of these mixed architectures as the series goes on, but we'll start with simpler cases.

Choosing the kind of model is important, but many times it matters less than everything around it. What data arrives, and how often? How do you select the data that reaches the model? Where do the labels come from, and how late? How does the result reach the user? A great churn model fed with check-ins that arrive a week late can lose to a simple rule fed with fresh data. Sometimes the way you ingest the data decides more about your system than the model you put at the end.

### The price of going down the tree

Every step down the tree buys you flexibility, and you pay for it in cost, latency, predictability and debugging time.

[https://media.bestblogs.dev/20261216194326_c5c836ce-f88e-493a-a3fc-7fda42d478b1_3200x1600.png](https://media.bestblogs.dev/20261216194326_c5c836ce-f88e-493a-a3fc-7fda42d478b1_3200x1600.png)

That's why **the simplest option that works wins**. If a rule does the job, a model is a liability. If a workflow does the job, an agent is a liability. And say it out loud in the interview: *"I'm not using an LLM here, because…"* is one of the strongest sentences you can say.

### Workflow or agent?

Inside the LLM branch there's one distinction where a lot of people get confused, so let’s look at it on its own.

[https://media.bestblogs.dev/20261216194326_7beb27bd-9b4c-4f75-87fd-8b5d8fe7f6a7_3200x1480.png](https://media.bestblogs.dev/20261216194326_7beb27bd-9b4c-4f75-87fd-8b5d8fe7f6a7_3200x1480.png)

- In a **workflow** , you write the steps. The LLM fills in each step (classify this, extract that, write this summary), but the path is fixed.
- In an **agent** , the LLM decides the next step: which tool to call, what to look at next, when it's done.

Workflows are cheaper, faster, easier to test and easier to debug. Agents can handle problems where you can’t predict the path. In my experience, many systems that get called “agents” are really workflows with one agentic step in the middle, and that’s usually a good design. We’ll go much deeper into this in the April issue.

### Decide per component, not per system

Almost every real system is a mix. So you run the tree **once per component**. Our support assistant, for example, is really five components:

[https://media.bestblogs.dev/20261216194326_b34954b8-4389-402d-83c8-7d8dbeec81a6_3200x1600.png](https://media.bestblogs.dev/20261216194326_b34954b8-4389-402d-83c8-7d8dbeec81a6_3200x1600.png)

Two of the five boxes don’t use AI at all. That’s normal, and it’s a good sign.

### What to say in the interview

This block takes only five minutes, but it’s where you show judgement. A few sentences that work well:

- *“Before picking a model, let me check whether a simple rule would work here.”*
- *“I’d start with X as a baseline, and only move to Y if it doesn’t meet the quality bar.”*
- *“This part doesn’t need AI at all, it’s a lookup.”*

## Block 3 · Design

Now you draw. This block has two parts: a skeleton that every system shares, and the parts that are specific to each branch.

[https://media.bestblogs.dev/20261216194327_afe8dcf3-8541-4b33-818a-2ace87356f35_3200x1600.png](https://media.bestblogs.dev/20261216194327_afe8dcf3-8541-4b33-818a-2ace87356f35_3200x1600.png)

### The common skeleton

Whatever branch you’re on, you have to answer three questions.

**Where does the data come from, and how fresh does it need to be?** List the sources (databases, documents, events, external APIs) and, for each one, how old the data can be before the answer becomes wrong. You got that from Frame, and now you apply it source by source.

**When do you compute?** This is one of the most important decisions in any AI system, and there are three options:

- **Batch:** Compute in advance, on a schedule. Freshness of hours to days. The cheapest and simplest option. Think nightly embeddings or weekly churn scores.
- **Streaming:** Compute continuously, as events arrive. Freshness of seconds to minutes. The most complex to build and operate. Think fraud features or trending topics.
- **Request time:** Compute when the user asks. The data is as fresh as it gets, but you pay per request and the user waits. Think a live status check or an LLM answer.

[https://media.bestblogs.dev/20261216194325_7c164800-13db-4b3e-969c-1ab9db70fd68_3200x1540.png](https://media.bestblogs.dev/20261216194325_7c164800-13db-4b3e-969c-1ab9db70fd68_3200x1540.png)

We’ll spend the whole of Issue #2 on this decision, so for now the rule of thumb is enough: **Start with batch, and only move to streaming or request time where freshness really pays**.

**How do you serve the result?** The most common patterns are a precomputed result stored in a fast key-value store, an online API that computes on the fly, an async job that notifies the user when it's done, or the result embedded in another product (an email, a CRM, a dashboard).

### The ML branch

If a component is classic ML, these are the four things to design:

[https://media.bestblogs.dev/20261216194326_f631afa0-7742-4062-9e1e-d4292e14f0f8_3200x1520.png](https://media.bestblogs.dev/20261216194326_f631afa0-7742-4062-9e1e-d4292e14f0f8_3200x1520.png)

- **Labels.** Where do they come from? How late do they arrive? Are they biased? If you only learn about fraud when a customer complains, your labels arrive weeks late.
- **Features.** Which signals predict the outcome? Do you compute them the same way in training and in production? When you don’t, you get *training-serving skew* , one of the most common bugs in ML systems.
- **Training.** How often do you retrain? On how much data? What triggers a new version?
- **Serving.** Batch predictions stored in a table, or an online API? What’s the latency budget?

### The LLM branch

If a component is an LLM, these are the three things to design:

[https://media.bestblogs.dev/20261216194325_eedd7069-b9f4-435f-a548-ff445cded9a5_3200x1440.png](https://media.bestblogs.dev/20261216194325_eedd7069-b9f4-435f-a548-ff445cded9a5_3200x1440.png)

- **Context.** What goes into the prompt? Retrieved documents, the user’s data, results from other systems, instructions. And how many tokens can you afford? More context isn’t always better. It costs more, it’s slower and it can confuse the model.
- **Model.** Which size, and why not a smaller one? An API or self-hosted? Do you need one model for everything, or a cheap one for easy requests and a strong one for hard ones?
- **Cost.** Tokens per request × requests × price. Then the levers to bring it down: shorter context, caching repeated answers, routing easy questions to a smaller model, and batch processing when nobody is waiting.

And don’t forget latency. Users notice when the first words take too long, so streaming the answer as it’s generated is often part of the design.

### The agent branch

An agent is an LLM that can use tools, so it needs **everything in the LLM branch, plus three more things**:

[https://media.bestblogs.dev/20261216194327_3005406c-156b-407a-a3a7-20b5f875be6f_2640x2640.png](https://media.bestblogs.dev/20261216194327_3005406c-156b-407a-a3a7-20b5f875be6f_2640x2640.png)

- **Tools.** Which ones, and what can each one do? Small, clear tools work better than one giant tool. The most important distinction is between tools that **read** and tools that **write** (change data, send messages, move money).
- **State.** What does the agent keep between steps? What happens if it crashes in the middle? Does it start over or pick up where it left off?
- **Limits.** A maximum number of steps, a maximum cost per task, the minimum permissions it needs, and human approval for anything risky.

### High-level first, then one deep dive

In an interview, don't try to design every box in detail. Draw the whole skeleton end to end first, so the interviewer sees a complete system. Then pick **one or two components to go deep** on, ideally the riskiest ones, or ask the interviewer: *"Where would you like me to go deeper?"*

## Block 4 · Ship & operate

This is the block that separates a demo from a system. It has four parts.

### Evaluate before launch

Before any user sees it, you need an **offline evaluation**: a set of real examples with the expected result, and metrics that tell you if the system is good enough.

- **Classic ML:** Precision, recall or a ranking metric, compared against a simple baseline (often the rule you didn’t choose).
- **LLM:** A set of real questions with good answers. Is the answer correct? Is it grounded in the sources? Is the format right? You can use another LLM as a judge, but check it against human judgement first.
- **Agent:** Did it complete the task? And how? How many steps, how much it cost, whether it used the right tools.

### Evaluate after launch

Offline evals tell you if it’s good enough to launch. Only real users tell you if it works. Your options: an A/B test, a **shadow** launch (the system runs on real traffic but nobody sees its output), a gradual rollout to a small percentage of users, and user feedback (thumbs up and down, escalations).

### Monitor four layers

[https://media.bestblogs.dev/20261216194326_4ddd2d81-c423-4e35-b970-9ff9e0ea935d_3200x1600.png](https://media.bestblogs.dev/20261216194326_4ddd2d81-c423-4e35-b970-9ff9e0ea935d_3200x1600.png)

- **System:** Latency, errors, availability. The classic layer.
- **Data:** Is the data fresh? Are there missing values? Has the distribution changed?
- **Quality:** Run your evals on a sample of real traffic, and watch user feedback.
- **Cost:** Tokens per request and money per day. A prompt change can double your bill overnight.

### Plan for failure

Everything fails: the model, the provider, the data source. What matters is what the user sees when it happens. A good pattern is a **fallback ladder**:

[https://media.bestblogs.dev/20261216194328_1f437c8d-8fbd-400c-a3bd-f1e00f62abfb_2160x2700.png](https://media.bestblogs.dev/20261216194328_1f437c8d-8fbd-400c-a3bd-f1e00f62abfb_2160x2700.png)

And don’t forget **safety**: what must never happen? Leaking another user’s data, an agent taking an action it shouldn’t, a malicious instruction hidden in a document. We’ll dedicate a whole issue to this in June, but in every design you should mention at least the main risk.

> One last tip . If you’re short on time in an interview, don’t skip this block, shorten it. Two good sentences about failure modes say more about your experience than ten boxes.

## Three systems, one method

A framework only makes sense when you see it applied. **So here are three systems**, one for each branch of the tree. They’re deliberately simple, because the point is to see the same four blocks produce three very different designs. As the series goes on, the systems will get more complex.

And one more thing. This framework isn’t an exact map of every system you’ll meet. I like to see it as a compass: it tells you which direction to go next, and you still have to walk the path.

### Classic ML · Which gym members are about to quit?

[https://media.bestblogs.dev/20261216194325_c6d429a5-5501-45c7-a891-43070bbdd7ee_3200x1600.png](https://media.bestblogs.dev/20261216194325_c6d429a5-5501-45c7-a891-43070bbdd7ee_3200x1600.png)

A gym chain with 40 locations wants to know which members are likely to cancel, so the retention team can call them before they do (we’ve all been that member who pays and never shows up 😅).

**Frame.** 200,000 members. The retention team can make about **500 calls a week**, so all we need is the best 500 names every Monday, not a real-time prediction for everyone. That number drives the whole design. The metric is cancellations prevented. Offline, that becomes *precision in the top 500*: of the 500 people we flag, how many were really about to leave? As for scale, 200,000 rows a week is tiny, and one machine is plenty.

**Decide.** A rule like *“hasn’t come in for 3 weeks”* is a decent start, and it’ll be our baseline. But it misses patterns: someone who used to come five times a week and now comes twice is at risk, even if they came yesterday. Structured data and clear labels, so **classic ML**. No LLM anywhere.

**Design.** For the skeleton, the data comes from the check-in system, class bookings and billing, a **weekly batch job** runs on Sunday night, and a ranked list lands in the team’s CRM on Monday morning. No streaming, no feature store, no real-time API. The ML branch:

- **Labels:** The member cancelled within 30 days after the prediction date. Careful with leakage, because features can only use data from *before* that date.
- **Features:** Visits in the last 4 weeks compared with the 4 before (the trend matters more than the number), classes booked, how long they’ve been a member, failed payments, contract end date.
- **Training:** Retrain once a month on the last year of data.
- **Serving:** Scores written to a table, and the top 500 pushed to the CRM.

**Ship & operate.** First, the model has to beat the 3-week rule in the top 500, or it’s not worth it. Then keep a small group of flagged members that nobody calls, to measure whether the calls actually reduce cancellations. For monitoring, watch data freshness per gym: if one gym’s turnstile stops sending check-ins, all its members suddenly look like they’re about to quit. The fallback is the rule.

> Lesson: Not everything needs real time. A constraint from Frame (500 calls a week) decided the whole architecture.

### LLM · The support assistant and the status page

Remember the candidate from the announcement, whose assistant said *“All systems operational”* in the middle of an outage? Let’s fix it.

[https://media.bestblogs.dev/20261216194327_e7a58b8e-af45-4eb6-9c50-e1530b5dd682_3200x1600.png](https://media.bestblogs.dev/20261216194327_e7a58b8e-af45-4eb6-9c50-e1530b5dd682_3200x1600.png)

**Frame.** 10,000 questions a day, answers in under 3 seconds. As we calculated earlier, that’s one or two requests per second at peak and ~1 billion tokens a month, so the hard parts are quality and cost, not scale. The metric is questions resolved without opening a ticket. And wrong answers matter more than slow ones.

**Decide.** We already split it into five components: a router, answers from the help center (**LLM + retrieval**), the service status (**rule**, one API call), the user’s account (**API lookup + LLM**) and the handover to a human (**rule**).

**Design.** Here the skeleton does the heavy lifting, because **each source has its own freshness**:

- **Help center:** Changes every few days, so we index it every night (batch).
- **Status page:** Changes every minute, so we fetch it on every question (request time).
- **Account data:** Can change at any moment, so we fetch it on every question, with the user’s permissions.

In the LLM branch, the context is the retrieved articles, plus the live status, plus the account data if needed. A mid-sized model is enough for most questions. And at ~1 billion tokens a month, it’s worth caching answers to the most repeated questions and keeping the context short.

[https://media.bestblogs.dev/20261216194326_11649857-83d2-44aa-904a-5b43660fbb45_3200x1600.png](https://media.bestblogs.dev/20261216194326_11649857-83d2-44aa-904a-5b43660fbb45_3200x1600.png)

**Ship & operate.** Offline, a set of 200 real past questions, checking that answers are correct and stick to the sources. Online, ticket deflection and thumbs up/down. For monitoring, index freshness and the availability of the status API. For fallbacks, if the status API doesn't respond, the assistant says it can't confirm the status and links to the status page, instead of guessing. If the LLM is down, show the most relevant help articles and a contact button.

> Lesson: Freshness is a decision per data source, not per system. We'll dig into that in Issue #2.

### Agent · An assistant that investigates production alerts

An alert fires at 3 a.m. Before waking anyone up, an assistant looks into it and posts what it found in the incident channel.

**Frame.** About 30 alerts a day. The metric is the time until someone understands the cause. Each investigation can take up to ~20 tool calls and maybe 50,000 tokens, so roughly 1.5 million tokens a day. That’s a small cost next to an engineer’s time, so we can afford a strong model. A few minutes of latency is fine.

**Decide.** The first steps are always the same: read the alert, check recent deploys, grab the relevant dashboards. That’s a **workflow**. After that, every alert needs different things (logs, metrics, a runbook, another service …), so the path isn’t known in advance and we need an **agent**. The final summary is one more **LLM** call. Same system, three answers.

**Design.** For the skeleton, the data comes from the monitoring system, logs and the deploy system, all read at request time, and the output is a message in the incident channel. The agent branch:

- **Tools:** Query logs, query metrics, list recent deploys, read runbooks. All **read-only** , so it can investigate, but it can’t restart or roll back anything.
- **State:** Its investigation notes, saved per incident, so if it crashes halfway it can pick up where it left off.
- **Limits:** A maximum of ~20 steps, a token budget per alert, and a timeout.

[https://media.bestblogs.dev/20261216194327_988e922f-b996-4053-abb4-ab577537758e_3200x1600.png](https://media.bestblogs.dev/20261216194327_988e922f-b996-4053-abb4-ab577537758e_3200x1600.png)

**Ship & operate.** Offline, replay 50 past incidents and check whether it finds the cause the team found. Online, engineers rate how useful each summary was. For monitoring, tool errors, steps per investigation and cost per alert. If the agent fails, the fallback is to still post the results of the workflow part (alert + recent deploys), which are already useful. Safety is subtle here. Logs can contain personal data and secrets, so they’re redacted before reaching the model. And a log line can contain text that looks like an instruction, which the agent must treat as data, never as an order.

> Lesson: Use an agent only where the path is unknown, and give it the minimum permissions it needs to do its job.

### The three side by side

[https://media.bestblogs.dev/20261216194326_817544c7-c9f9-48da-ada6-77f6fc08ff5e_3200x1600.png](https://media.bestblogs.dev/20261216194326_817544c7-c9f9-48da-ada6-77f6fc08ff5e_3200x1600.png)

## Running the 45 minutes

Knowing the framework is half the job. The other half is managing the clock. Here’s how I’d split a 45-minute interview (at least, this is what works for me):

- **0–10 min · Frame.** Clarifying questions first, written in a corner of the board. Then the success metric and the numbers, saying out loud what they tell you.
- **10–15 min · Decide.** Split the system into components and decide each one, out loud.
- **15–38 min · Design.** Draw the skeleton end to end, then one deep dive, ideally on the component the interviewer picks.
- **38–45 min · Ship & operate.** Evals, monitoring, failure modes. In the last 2 minutes, summarize your main tradeoffs.

[https://media.bestblogs.dev/20261216194327_a10cb595-45d5-4ff4-b648-02b507c1b8e8_3200x1600.png](https://media.bestblogs.dev/20261216194327_a10cb595-45d5-4ff4-b648-02b507c1b8e8_3200x1600.png)

Three habits that make a big difference:

- **Narrate your decisions.** The interviewer can’t read your mind. *“I’m choosing batch here because…”*
- **Check in.** Every 10 minutes or so: *“Does this make sense so far? Should I go deeper anywhere?”*
- **Always end with a summary.** Two minutes: the main decisions, what you’d change with more time and the biggest risk.

## What the interviewer wants to hear

Interviewers don't expect a perfect design in 45 minutes. They're watching how you think. With this framework, these are the signals you give them:

- **You ask before you draw.** The first minutes are questions and numbers, not boxes.
- **Your numbers drive your decisions.** *“At 5 million users, generating this on demand would cost X, so I’ll precompute it”* is exactly the kind of sentence they’re waiting for.
- **You justify what you didn’t choose.** Why not a simpler option? Why not real time?
- **You know AI isn’t always the answer.** Saying *“this doesn’t need a model”* shows more seniority than adding one.
- **You talk about failure.** What happens when the model, the provider or the data is wrong or missing.

And these are the mistakes I see most often, all in one picture, so you can come back to it before your next interview:

[https://media.bestblogs.dev/20261216194327_e5f199f7-bbd7-4293-9ec4-9d039b8d059b_3200x1600.png](https://media.bestblogs.dev/20261216194327_e5f199f7-bbd7-4293-9ec4-9d039b8d059b_3200x1600.png)

## Challenge #1 · Year in Review

Your turn! I'm a firm believer that you learn system design by designing, and by having someone poke holes in your design, much more than by reading about it. So the first challenge is a seasonal one 🎄

A running app with **5 million users** wants to launch a *Year in Review*. On December 31, every runner opens the app and finds three things: their year in numbers (distance, number of runs, best times), a short story about their year written by an LLM, and a card ready to share on social media. All of it has to be waiting for them at **midnight in their own time zone**.

Use the four blocks to design it, and answer these five questions:

- Which parts of the Year in Review need AI, and which don't?
- Do you generate everything in advance or when each runner opens the app? When does each part run?
- How do you make sure everything is ready at midnight in every time zone, and that nobody sees theirs too early?
- How much will the stories cost? Make a rough estimate, and tell me how you’d bring it down.
- What happens if your LLM provider goes down that night? And how do you stop a story from inventing numbers?

Want your design reviewed live on Sunday? **[Premium subscribers can submit it below](https://www.theneuralmaze.com/subscribe)** 👇

![](https://media.bestblogs.dev/20261202172304_2b58b1f5-4d25-4dcf-9f48-b67a6e6e1316_1200x1200.jpeg)

## Continue reading this post for free, courtesy of Miguel Otero Pedrido.

[Or purchase a paid subscription.](https://www.theneuralmaze.com/subscribe?simple=true&next=https%3A%2F%2Fwww.theneuralmaze.com%2Fp%2Fhow-to-approach-any-ai-system-design&utm_source=paywall&utm_medium=web&utm_content=229502852&just_signed_up=falsesimple=true&utm_source=paywall&utm_medium=email&utm_content=229502852&next=https://www.theneuralmaze.com/p/how-to-approach-any-ai-system-design)

---
原文链接：https://www.theneuralmaze.com/p/how-to-approach-any-ai-system-design
