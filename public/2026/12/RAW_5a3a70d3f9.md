---
id: "RAW_5a3a70d3f9"
title: "ClickIT 在 AWS re:Invent 2026 的十大精选"
url: "https://www.clickittech.com/ai/clickit-aws-reinvent-2026/"
source: "ClickIT"
category: "Programming_Technology"
type: "ARTICLE"
published_at: "2026-12-12T05:34:11.000Z"
score: 82
read_time_min: 8
---

# ClickIT 在 AWS re:Invent 2026 的十大精选

> ClickIT 精选的 AWS re:Invent 2026 十大亮点聚焦 AI 智能体的新能力，包括 Amazon Ergo、AWS Greenlight、Bedrock Gateway，以及支持构建安全、成本优化型智能体工作流的工具。

## 核心要点

- **Amazon Ergo：面向智能体工作流的开放权重模型**：Ergo 是一款拥有 1.1T 参数的混合专家模型，权重可从 Hugging Face 免费获取，并针对速度（400-2200 tokens/sec）和成本（每百万 tokens $1-$3）进行优化，非常适合长时间运行的智能体。
- **AWS Greenlight 在智能体之外执行业务规则**：Greenlight 可将自然语言业务规则转化为可强制执行的约束，防止智能体忽视指令或受骗而采取有害行动。
- **Bedrock Gateway 实现成本控制和智能路由**：Gateway 可设置按用户或角色划分的支出上限，并将简单任务路由至成本更低的模型；早期测试显示，这种方式可降低 40-50% 的成本。
- **AWS Context 为智能体提供共享的业务理解**：Context 会构建公司术语及其定义的知识图谱，让智能体能够依据内部业务逻辑回答问题，而非仅依赖通用知识。
- **IAM for Agents 支持可审计的智能体身份**：每个智能体都拥有可验证的身份，并记录在 CloudTrail 中，从而解决审计难题；此前智能体使用的是人类用户或应用程序的凭证。

## 正文

ClickIT flew to Las Vegas for [AWS re:Invent 2026](https://aws.amazon.com/events/reinvent/). The conference ran from November 30 to December 4, with five keynotes and announcements spread across the week.

This year’s main subject was AI agents, and what a company needs before it can trust them with real work.&nbsp;

In his keynote, AWS CEO Matt Garman named trust, cost and security as the three main barriers to running agents in production, and most launches addressed one of them.

In this post, we share our top 10 AWS announcements, engineers’ insights, and a list of action items you can start working on.

![](https://www.clickittech.com/wp-content/uploads/2026/12/reInvent-1-1.jpg)

## What is AWS re:Invent?

AWS re:Invent is Amazon Web Services’ largest conference of the year, held in Las Vegas. It brings together keynotes, breakout sessions, hands-on labs and an expo across several venues on the Strip.&nbsp;

AWS also streams the keynotes online for those unable to attend.

This year’s five keynotes covered:&nbsp;

- Developers&nbsp;
- AWS’s overall direction (Matt Garman)
- Data and AI (Swami Sivasubramanian)
- Technical innovations,&nbsp;
- Security (Amy Herzog, AWS CISO)
- OpenAI CEO Sam Altman also joined Garman on stage

re:Invent is where AWS shows what it will ship over the next year. Many launches arrive in preview, so teams following closely can test new services early and plan ahead.

## Top 10 AWS re:Invent 2026 Announcements

Among the dozens of launches AWS announced during the week, these are our top 10. Our picks are based on how often they came up across keynotes and reviews and how closely they connect to the work we do in AI engineering.&nbsp;

Many of them are still in preview, so we note the status of each one.

### 1. Amazon Ergo

[Amazon Ergo](https://aws.amazon.com/products/ergo/) is Amazon’s first internally developed open-weight model, built for software engineering and agentic workflows.&nbsp;

It has 1.1 trillion parameters in a mixture-of-experts design, and the weights are free to download from Hugging Face, so teams can run it on their own infrastructure or customize it.

On Amazon Bedrock, it costs $1 per million input tokens and $3 per million output tokens, and AWS reports about 400 tokens per second on Trainium3. A faster version, Ergo Turbo, reaches 2,200 tokens per second in limited preview.&nbsp;

Its value is speed and cost for agents that run for long periods.

Status: available on Amazon Bedrock, with open weights on Hugging Face. Ergo Turbo is in limited preview.

### 2. AWS Greenlight

Until now, teams controlled an agent mostly through instructions in its prompt, which the agent can ignore or be tricked into breaking.&nbsp;

With [AWS Greenlight](https://aws.amazon.com/greenlight/), you write business rules in plain language, automated reasoning turns them into exact rules, and an engine outside the agent enforces them.&nbsp;

Greenlight comes with baseline rules such as no data sharing and no privilege escalation.

Status: preview.

### 3. Amazon Bedrock Gateway and smart routing

AI spending is hard to predict when every request goes to the largest model. [Bedrock Gateway](https://aws.amazon.com/bedrock/gateway/) lets you set a dollar limit for each user, group or role, and requests stop once the limit is reached.&nbsp;

Smart routing sends complex tasks to large models and simple ones to cheaper models. AWS says this cut costs by 40 to 50% in early tests.

Status: gated preview.

### 4. AWS Context

[AWS Context](https://aws.amazon.com/data/context/) gives your agents a shared understanding of how your business works. It builds a context graph with your company’s terms, definitions and rules, and every agent draws on that same graph when it answers a question or runs a task.

In practice, an agent can already query your tables, but it doesn’t know what the numbers mean for your company, for example, how you calculate revenue. With Context, it answers with your definitions instead of guessing, with every agent using the same ones.

Inside Amazon, AWS reports that agents found the right dashboard 40% more often with it. Creating context graphs is free.

Status: generally available.

### 5. AWS IAM for Agents

[IAM for Agents](https://aws.amazon.com/iam/agents/) gives every agent and sub-agent its own verifiable identity. IAM roles still define what each one is allowed to do, and AWS CloudTrail records every action under that identity.

This matters for audits. Many agents run on the credentials of a person or an application, so the logs can’t show whether a human or an agent took an action. With a separate identity, you can give each agent only the access its job needs and audit it the same way you do a user.

Status: preview.

### 6. Claude in your own data center with AWS AI Factories

Through AWS AI Factories, Claude models (Opus, Sonnet, Haiku and Fable) can now run inside a customer’s own data center. AWS installs and operates the hardware, the customer provides the space and power, and the models run through Amazon Bedrock.

Prompts and answers stay on premises under Zero Operator Access, which means AWS employees and AI labs can’t access customer data.&nbsp;

That opens frontier models to banks, hospitals and government agencies that can’t send their data to a cloud region. Pricing is by custom quote, and OpenAI says its models are heading the same way.

AWS also launched Claude Managed Agents for Amazon Bedrock in preview. AWS runs the agent loop, while the tools run in your own account.

Status: Claude through AWS AI Factories is priced by custom quote. Claude Managed Agents for Amazon Bedrock is in preview.

### 7. Project C2 (Code Confidence)

Project C2 pairs AI with automated reasoning to check that code does what it’s supposed to. The AI reads your code and documentation to work out the intended behavior, and automated reasoning tries to mathematically prove that the code follows.

It targets the bugs that tests and AI models tend to miss, such as timing bugs where two events happen at the same moment and a customer gets charged twice.&nbsp;

With agents writing a growing share of code, that kind of check becomes more useful. For each bug it finds, C2 writes a test that reproduces it and proposes a fix. AWS says it found more than 800 bugs across 22 open-source projects.

Status: gated preview.

### 8. AWS Ops Agent

AWS DevOps Agent grew into [AWS Ops Agent](https://aws.amazon.com/ops-agent/). It reviews a change before it goes to production, investigates incidents, and proposes a fix that a person approves. AWS also added specialists for networking and cost, which are still in preview.

Status: generally available.

### 9. Amazon Aurora database branching and data groups

AWS announced two new features for Amazon Aurora PostgreSQL: database branching and data groups.

A database branch is an isolated copy of your production database, ready in about a minute. Each branch keeps the security settings of production, and sensitive data stays masked.&nbsp;

Until now, a realistic test database meant copying production, hiding sensitive fields and waiting for approval, a process that could take days. Coding agents can also create branches on their own.

Data groups are isolated sections inside a single Aurora cluster. One cluster can hold more than a thousand of them, and each group has its own encryption key and can be restored or moved to another cluster independently. For very large systems, AWS also introduced cluster groups, which let you run many clusters as one.

Status: both in preview, for Aurora PostgreSQL.

### 10. The new AWS Amplify

The new [AWS Amplify](https://aws.amazon.com/amplify/) puts hosting, a Postgres database, sign-in, and a data API in one service, and AWS says your code becomes a live link in under a minute.

It’s also designed for coding agents. An agent can deploy the app first, then add a database or sign-in as the app needs them. Amplify includes a free basic plan with no time limit, and flat-rate plans start at $20 per month.

Status: available, with a free basic plan to start.

### Also worth knowing

On the infrastructure side, AWS introduced Trainium3SR for faster inference, new Graviton5 instances, Nitro v7, and EC2 instances on NVIDIA Vera Rubin. Trainium4 is expected in the second half of 2027 with 10 times the compute of Trainium3.&nbsp;

Regarding security, AWS shared research from MadPot, its network of honeypots, which are decoy servers built to attract attackers. According to that data, AI systems are now the fastest-growing target for attackers. Attempts to exploit known vulnerabilities in AI software grew from about 680,000 in Q1 2026 to 6.2 million in Q3.

## Insights from Clickers at AWS re:Invent 2026

The announcements were only part of the week. Between sessions, labs and conversations, our Clickers came back with their own takeaways:

- **AWS Ops Agent up close.** The sessions showed how AWS Ops Agent is configured and introduced its new features, such as Constellations and Spaces.
- **AI for everyday operations.** The most relevant announcements were the ones that bring AI into daily work, like AWS Quick and AWS Context. Together, they let a team build its own ecosystem of agents that help with operational tasks every day.

![](https://www.clickittech.com/wp-content/uploads/2026/12/reInvent-2.jpg)
These insights come from tech leaders Fernando Lovato, Fernando Cabrera and Victor Moncada, who represented ClickIT at re:Invent this year. Thank you for all the new knowledge, and congratulations on a great week!

## Closing Thoughts and Action Items

Across the week, AWS built around one question: how a company can let agents do real work while keeping control of spending, permissions and data.&nbsp;

Greenlight, IAM for Agents and Bedrock Gateway set the limits. AWS Context and Ergo make agents better informed and cheaper to run. Aurora Branching, Project C2 and Ops Agent make it safer to let agents touch code, databases and deployments.

For ClickIT, this lines with our daily goals and activities: building AI and agentic products, preparing the data those agents depend on, and running them on reliable cloud infrastructure.&nbsp;

As mentioned earlier, many of the announced services are still in preview. The right move now is to prepare, test, and adopt them as they reach general availability.

These are the action items we suggest:

- **Write down your agent rules.** List what each agent may and may not do in plain language. Those rules are the input AWS Greenlight needs when you’re ready to enforce them.
- **Set an AI budget per team.** Track model spend by team or project today, so you’re ready to set limits and routing in Bedrock Gateway when your account gets access.
- **Give each agent its own identity.** Find agents that run on a person’s or an application’s credentials, and plan to move them to IAM for Agents so every action is traceable.
- **Document your business definitions.** Agree on how your company defines terms like revenue or active customer, then load them into AWS Context, which is generally available and free to create.
- **Test Ergo on one workflow.** Pick a coding or agent task where speed and cost matter, run it on Ergo and on your current model, and compare the results on your own data.
- **Review your tenant isolation.** If you run a multi-tenant SaaS product on Aurora PostgreSQL, evaluate data groups for isolation and database branching for testing schema changes.
- **Pilot AWS Ops Agent on change reviews.** Start with change reviews before production, then extend it to incident investigation once your team trusts its findings.

If you want help putting any of these into practice, our team at ClickIT can help you plan, build and run your next [AI project on AWS](https://www.clickittech.com/aws-managed-services/).

---
原文链接：https://www.clickittech.com/ai/clickit-aws-reinvent-2026/
