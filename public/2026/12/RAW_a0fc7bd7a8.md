---
id: "RAW_a0fc7bd7a8"
title: "如何选择 Python AI 智能体框架：开源框架与厂商 SDK"
url: "https://www.clickittech.com/ai/python-ai-agent-frameworks/"
source: "ClickIT"
category: "Programming_Technology"
type: "ARTICLE"
published_at: "2026-12-17T00:53:41.000Z"
score: 87
read_time_min: 22
---

# 如何选择 Python AI 智能体框架：开源框架与厂商 SDK

> 本指南全面比较了 6 款主流 Python AI 智能体框架——Pydantic AI、LangGraph、CrewAI、OpenAI Agents SDK、Claude Agent SDK 和 Google ADK，分析它们的架构、状态管理、类型安全和多模型支持，帮助团队为构建可用于生产环境的智能体 AI 系统做出明智的基础设施与治理决策。

## 核心要点

- **框架选择是一项基础设施与治理决策**：团队必须考虑框架如何处理崩溃后的状态恢复、审批持久化、Token 支出审计以及切换模型提供商的灵活性。Gartner 预测，到 2027 年，超过 40% 的智能体 AI 项目将因成本、价值不明确或控制不足而失败。
- **Pydantic AI 注重符合 Python 原生习惯的开发模式**：它采用类型注解、Pydantic 验证，以及通过 RunContext 访问数据库和 API 的依赖注入；支持通过 SQLite/PostgreSQL/MongoDB 持久化对话，并可与 Temporal、DBOS、Prefect 和 Restate 集成，实现持久化执行。
- **LangGraph 通过图结构编排实现高级状态管理**：它将操作表示为节点，并支持条件路由和并发执行，还支持检查点、人机协同工作流，以及通过持久化检查点管理器实现故障恢复；不过，使用者需要学习状态模式和归约器。
- **CrewAI 通过基于角色的团队组织智能体并分配任务**：它可用于市场调研应用，让智能体收集、分析和审核信息；Flows 则将团队与 Python 逻辑、结构化状态和检查点结合起来，以支持生产环境使用。
- **厂商原生 SDK 提供直接的提供商集成，但各有取舍**：OpenAI Agents SDK 提供工具、交接机制和护栏，设计上优先适配 OpenAI，但也通过 Beta 版适配器支持其他提供商；Claude Agent SDK 擅长借助文件和命令工具实现软件工程自动化；Google ADK 2.0 则引入了基于图的工作流，并针对 Gemini 进行了优化，同时提供评估能力。
- **MCP 和 A2A 协议有助于减少框架锁定**：MCP 标准化了工具连接，使不同框架能够访问内部操作；A2A 则支持独立开发的应用之间发现智能体并委派任务。不过，迁移时仍需投入工程工作，以实现提示词和状态的可移植性。

## 正文

Python AI agent frameworks have changed a great deal in a short time. Not long ago, many Python developers relied on predefined pipelines that chained prompts, model calls, retrieval operations, and output parsers. High-level frameworks simplified this work, although their abstractions could obscure the underlying prompts and responses, making applications harder to debug.

Those early abstractions worked well for document Q&A bots and text summarizers, where developers could define the execution path in advance.&nbsp;

But as tool calling matured, developers needed greater control over conditional branching, retries, and termination conditions. LangChain’s [1.0 release](https://www.clickittech.com/ai/langchain-1-0-vs-langgraph-1-0/) reflected this shift, moving legacy chains such as LLMChain and ConversationChain into a separate langchain-classic package.

As we head into 2027, teams are building agents that write to databases, execute code, and suspend long-running tasks until they receive human approval. Several approaches have gained prominence to meet these requirements: **lightweight, type-safe libraries such as Pydantic AI; stateful graph orchestrators such as LangGraph; role-based multi-agent frameworks like CrewAI; and SDKs from model providers, including the OpenAI Agents SDK, Claude Agent SDK, and Google Agent Development Kit (ADK)**.

Choosing a Python AI agent framework has become an infrastructure and governance decision. Gartner predicts that [more than 40%](https://www.gartner.com/en/newsroom/press-releases/2025-06-25-gartner-predicts-over-40-percent-of-agentic-ai-projects-will-be-canceled-by-end-of-2027) of agentic AI projects will be canceled by the end of 2027 because of escalating costs, unclear business value, or inadequate risk controls. Engineering decisions drive some of these causes, and your framework choice affects how much work it takes to recover execution state after a server crash, whether pending approvals survive a process restart, how easily you can audit token spend, and how hard it is to switch model providers.

Whether you’re developing a new application or scaling an existing agentic system, ClickIT’s [AI agent development services](https://www.clickittech.com/ai-agent-development-company/) cover strategy consulting, multi-agent system development, enterprise integrations, and AgentOps.

## Blog Overview

In this guide, you will learn:

- How six leading Python AI agent frameworks compare across architecture, state management, type safety, model support, and observability.
- How MCP and A2A support interoperability and reduce integration dependencies.
- The hidden costs, security risks, and governance considerations of running agents in production.
- Which frameworks suit different workloads, when to combine them, and when custom Python code is sufficient.

Some of the most detailed comparisons of Python AI agent frameworks come from the companies that maintain the tools being compared. For example, [Pydantic’s guide](https://pydantic.dev/articles/best-python-ai-agent-frameworks) ranks Pydantic AI first overall and recommends Logfire for observability, while [LangChain’s comparison](https://www.langchain.com/resources/ai-agent-frameworks) places its own framework first and recommends LangSmith for tracing and evaluation.

These comparisons provide useful technical information, but the companies behind them also sell services that complement their respective libraries. As you evaluate your options, **pay attention to which features are available in the Python package, which require external integrations, and which depend on commercial infrastructure.**

To better understand the Python ecosystem heading into 2027, we can group the leading tools according to **how they structure agent execution, manage application state, and integrate with model providers**:

- **Type-safe, code-first libraries** that emphasize Python’s native programming conventions, dependency injection, and data validation.
- **Workflow and multi-agent orchestrators** that manage execution paths, conditional transitions, and collaboration between agents.
- **Vendor-native SDKs** that provide closer integration with a model provider’s APIs, tools, and runtime functions.

These categories overlap considerably. OpenAI’s Agents SDK and Google’s ADK are themselves open-source, and both support models from other providers. **The more important distinction is how much your application depends on a particular framework or provider.**

### The Open-Source Ecosystem: Pydantic AI, LangGraph, and CrewAI

Although all three support multiple model providers, their programming interfaces and execution patterns suit different engineering needs.

#### Pydantic AI

[Pydantic AI](https://pydantic.dev/pydantic-ai) brings familiar Python development practices to building agents. Its programming model relies on **type annotations, Pydantic validation, and dependency injection**, making it particularly attractive to developers working with [FastAPI](https://www.clickittech.com/ai/fastapi-vs-flask-for-production-ai-apis/) and other Python-based backend services.

Through RunContext, developers can give agents access to existing database connections, API clients, and application services. Tool arguments and structured outputs are validated against predefined schemas. While this reduces the likelihood of malformed data reaching downstream systems, **schema validation can’t confirm whether a model-generated response is correct**.

Pydantic AI also gives developers control over conversation persistence via result.conversation and ConversationStore (supporting SQLite, PostgreSQL, and MongoDB), while the separate Pydantic AI Harness adds StepPersistence for snapshotting tool-call boundaries and cross-conversation Memory. For failures that occur in the middle of an execution step, integrations with Temporal, DBOS, Prefect, and Restate provide durable execution.&nbsp;

#### LangGraph

[LangGraph](https://docs.langchain.com/oss/python/langgraph/overview) takes a graph-based approach to agent orchestration. You represent operations as nodes, define relationships between them using edges, and maintain shared state as execution progresses through the graph.

Unlike a linear pipeline, a graph can return to an earlier node, follow a conditional route, or execute independent operations concurrently. This gives you greater control over workflows where the next action depends on previous results.&nbsp;

In addition, LangGraph’s [persistence layer](https://docs.langchain.com/oss/python/langgraph/persistence) **supports checkpointing, human-in-the-loop execution, and failure recovery**. With a persistent checkpointer, an application can pause a workflow while waiting for external input and resume from a saved state instead of restarting the entire process.

These features are useful for complex approval workflows, multi-stage document processing, and agentic applications that need to operate over extended periods. However, developers will need to learn concepts such as state schemas, reducers, and super-steps, especially when multiple nodes update shared information concurrently.

#### CrewAI

[CrewAI](https://docs.crewai.com/en/introduction) organizes agents into crews. Each agent can have a defined role, goal, backstory, and set of tools, with tasks distributed according to the responsibilities assigned to individual crew members.

Consider a market research application. One agent collects information, another analyzes the findings, and a third reviews the resulting report. CrewAI provides abstractions to organize these responsibilities and pass information between them.&nbsp;

For production applications, CrewAI recommends [building around Flows](https://docs.crewai.com/en/concepts/production-architecture). **Flows let developers combine crews with conventional Python logic, maintain structured state, and add conditional execution.** The library also supports [checkpointing](https://docs.crewai.com/en/concepts/checkpointing), which enables interrupted runs to resume from saved execution snapshots.

### The Vendor-Native SDK Wave: OpenAI Agents SDK, Claude Agent SDK, and Google ADK

As model providers expanded their functionalities beyond text generation to include web search, code execution, computer interaction, and other tools, developers needed more infrastructure around the underlying model APIs. It also became more complex to maintain these integrations across different providers.

The agent SDKs developed by OpenAI, Anthropic, and Google address some of that complexity by giving developers more direct access to their respective models and surrounding services. Each provider has taken a somewhat different approach to what developers should inherit from the SDK and what they should implement themselves.

#### OpenAI Agents SDK

The [OpenAI Agents SDK](https://openai.github.io/openai-agents-python) provides a relatively small set of abstractions for building agents, including tools, handoffs, guardrails, sessions, and tracing.

**Developers can** **register Python functions as tools, transfer responsibilities between specialized agents, and introduce human approval requirements for sensitive operations**. Sessions maintain conversation history across interactions, while interrupted runs can be serialized and resumed after receiving approval.

Although designed around OpenAI’s ecosystem, **the SDK supports alternative model providers** through compatible API endpoints, custom integrations, and adapters such as Any-LLM and LiteLLM. OpenAI describes both adapters as [best-effort beta integrations](https://openai.github.io/openai-agents-python/models/). Applications that rely heavily on OpenAI-specific hosted tools may require more engineering work when switching providers.&nbsp;

Observability is another consideration. The SDK’s [built-in tracing](https://openai.github.io/openai-agents-python/tracing) is enabled by default and exports data to OpenAI’s backend unless configured otherwise. You can customize this behavior to accommodate your organization’s infrastructure and data governance requirements.

#### Claude Agent SDK

The [Claude Agent SDK](https://code.claude.com/docs/en/agent-sdk/overview) gives Python and TypeScript developers access to the agent loop, built-in tools, and context management behind Claude Code.

The SDK includes built-in tools for reading and modifying files, executing shell commands, searching for information, and delegating work to subagents. It also handles context management and supports configurable permissions, hooks, and resumable sessions.&nbsp;

These features make it particularly useful for software engineering automation and applications that need to interact extensively with a working environment.

The SDK is built for Claude models, which developers can access through the Anthropic API, Amazon Bedrock, Google Cloud Vertex AI, and Microsoft Foundry. **Its ability to execute commands and interact with files also makes** **sandboxing, filesystem permissions, and process isolation important considerations when deploying applications beyond controlled development environments.**

#### Google ADK

Google’s [Agent Development Kit (ADK)](https://adk.dev/) brings agent construction, workflow orchestration, session management, evaluation, and deployment capabilities into a single development kit.

[ADK 2.0](https://adk.dev/2.0/) for Python reached general availability on May 19, 2026, introducing a graph-based workflow runtime. **Developers can combine model-driven decisions with conventional programming logic, conditional routing, retries, and steps that suspend execution while waiting for human input.** The upgrade also introduced breaking changes that teams migrating from 1.x need to account for.**&nbsp;**

Even though it’s optimized for Gemini, ADK supports other models and can run outside Google Cloud. Teams already using Google’s infrastructure may benefit from integrations with its managed agent runtime, Cloud Run, and observability services.

ADK also provides evaluation capabilities to assess both an agent’s final response and the sequence of operations it followed to produce it. This is particularly helpful for applications where completing a task correctly involves following specific business rules or execution paths.

## Python AI Agent Frameworks Comparison Table

The table reflects documented Python functionality as of December 2026. Learning-curve ratings are editorial estimates.

**Framework****State management****Type safety****Multi-model support****MCP support****Observability****Learning curve**

**Pydantic AI**Application-managed conversation history; Harness step snapshots; durable execution integrationsTyped dependencies, tool arguments, and validated outputsModel-agnostic; supports numerous providers through a common interfaceBuilt-in clientOpenTelemetry; optional LogfireLow for developers familiar with Pydantic

**LangGraph**Graph checkpoints and configurable persistent backends for execution recoveryTypedDict, dataclasses, and Pydantic schemasProvider-agnostic; compatible with LangChain model integrationsSeparate adapter packageLangSmith and OpenTelemetry integrationsHigher due to graph and state management concepts

**CrewAI**Persistent Flow state, memory, and configurable execution checkpointsPydantic models for state and task outputsNative provider integrations; broader coverage through LiteLLMSupported via crewai-tools (MCPServerAdapter)CrewAI Tracing and external integrationsRelatively low for Crews; Flows introduce additional concepts

**OpenAI Agents SDK**Session persistence, serializable interrupted runs, and optional Temporal integrationTyped tools, context, and structured outputsOpenAI-first; compatible APIs, custom providers, and beta adaptersBuilt-inDefault OpenAI tracing; customizable exportRelatively low

**Claude Agent SDK**Resumable sessions and configurable external session storageTyped interfaces and schema-based outputsBuilt for Claude modelsBuilt-inOpt-in OpenTelemetry exportRelatively low; additional runtime and permission concepts

**Google ADK**Session, state, and memory services; graph-based workflow executionFunction annotations and Pydantic schemasGemini-optimized; native model integrations and external connectorsClient and server operationsOpenTelemetry and Google Cloud integrationsModerate

Keep in mind that **conversation persistence does not necessarily guarantee durable execution**. A session may retain previous interactions without recording enough information to recover an operation interrupted by a server crash.&nbsp;

## How MCP and A2A Reduce Framework Lock-In

One development that makes choosing a Python AI agent framework less restrictive is the **adoption of open interoperability protocols**, particularly the [Model Context Protocol (MCP)](https://www.clickittech.com/ai/mcp-architecture/) and Agent2Agent (A2A).

MCP standardizes how applications connect to external tools, data sources, and resources. **If your organization exposes its internal inventory operations through an MCP server, agents built with different frameworks can access those operations without requiring separate implementations**, provided their clients support the necessary protocol capabilities and authentication mechanisms.

A2A addresses communication between agents. **It allows independently developed applications to discover other agents, delegate tasks, and exchange results** without needing to understand each other’s underlying implementation.

For instance, your team could use Pydantic AI for individual backend services and LangGraph for more complex orchestration. [FastA2A](https://github.com/datalayer/fasta2a) can expose Pydantic AI agents as A2A-compatible services, while compatible LangGraph applications can use the A2A endpoint provided by [Agent Server](https://docs.langchain.com/langsmith/server-a2a).&nbsp;

Although these protocols reduce integration dependencies, **they don’t automatically make prompts, execution state, authorization policies, or provider-specific features portable.** Migrating an existing agentic application may still involve substantial engineering work.

## Performance and Model Provider Lock-In

When comparing vendor-native SDKs with multi-model frameworks, consider these areas:

- **Access to provider-specific features:** Vendor-native SDKs give developers access to certain capabilities without waiting for a third-party framework to integrate them. For example, the OpenAI Agents SDK supports features exclusive to OpenAI’s Responses API models.
- **Runtime performance:** Fewer abstraction layers do not necessarily translate into faster execution. Model inference, network requests, tool execution, and repeated reasoning cycles can account for much of an agent’s latency.&nbsp;
- **Model portability:** Multi-model support makes it easier to evaluate alternative providers, although switching models may still require changes to prompts, tool configurations, and output handling.

## Best Practices for Evaluating Total Cost of Ownership (TCO)

Model API charges are relatively easy to identify. Several other expenses become apparent as agentic applications move into production. **Before committing to a Python AI agent framework, estimate the cost to run, monitor, evaluate, and maintain your workloads as usage grows.**

### 1. State and Memory Storage

Long-running workflows that must survive interruptions need persistent storage. For example, LangGraph saves execution state at [super-step boundaries](https://docs.langchain.com/oss/python/langgraph/checkpointers), so checkpoint frequency and state size affect storage requirements.

LangSmith Agent Server, an optional deployment runtime for LangGraph, requires [PostgreSQL and Redis](https://docs.langchain.com/langsmith/agent-server). Operating these services introduces hosting, monitoring, and availability costs.

Temporal Cloud has [separate storage rates for open and closed workflows](https://docs.temporal.io/best-practices/cost-optimization). An agent waiting several days for approval continues accruing Active Storage charges even when it isn’t consuming worker compute.

Keep large artifacts in external storage, reference them from the workflow, and establish retention policies for completed executions.

### 2. Maintenance and Upgrade Churn

Breaking changes consume engineering hours that never appear on a cloud invoice.

When the Claude Code SDK became the Claude Agent SDK, [version 0.1.0](https://code.claude.com/docs/en/agent-sdk/migration-guide) changed its default system prompt behavior. Applications relying on the previous configuration needed adjustments to preserve that behavior.

Review each framework’s release history and support policy. Pydantic AI, for example, [commits to security fixes for v1](https://pydantic.dev/docs/ai/project/version-policy/) for at least six months following its stable v2 release in June 2026.

Budget for dependency updates, state migrations, regression testing, and rollbacks.

### 3. Execution Environments and Sandboxing

Agents executing generated code need isolated environments. The appropriate choice depends on what that code can access and your organization’s security requirements. Drawing on Anthropic’s [secure deployment guidance](https://code.claude.com/docs/en/agent-sdk/secure-deployment), consider the following isolation mechanisms and their cost drivers:

**Environment****Isolation considerations****Main cost drivers**

sandbox-runtimeOS-level filesystem and network restrictionsHost compute and configuration

Docker containersShared host kernel; isolation depends on setupCompute, orchestration, and patching

gVisorUserspace kernel reduces exposure to the host kernelRuntime overhead and compatibility testing

VMs and microVMsSeparate guest kernelsMemory allocation and lifecycle management

Managed sandboxesProvider-dependent isolationRuntime, allocated resources, storage, and networking

Billing models also differ.&nbsp;

- E2B charges for [allocated vCPU and RAM](https://docs.e2b.dev/faq/calculate-sandbox-price) while a sandbox runs, including time spent waiting for model responses.
- Vercel Sandbox [meters active CPU usage separately](https://vercel.com/docs/sandbox/pricing) from provisioned memory, which remains billable during idle periods.

**Always compare billing units against your workload’s execution patterns before comparing headline rates.**

### 4. Observability and Tracing

Multi-agent systems generate telemetry across model calls, tool invocations, and handoffs.

- LangSmith’s [billing documentation](https://docs.langchain.com/langsmith/usage-and-billing) distinguishes between base and extended traces. Online evaluators and automation rules can automatically move entire traces into the more expensive retention tier.
- Logfire meters logs, spans, and metrics as individual records. As of December 2026, the [Personal plan](https://pydantic.dev/pricing) includes 10 million spans/metrics monthly, and ingestion pauses once that limit is reached. Team and Growth plans charge $2 per million beyond their included allowances.

Sample routine traffic, retain appropriately redacted diagnostic information, and keep mandatory audit records outside sampling policies.

### 5. Evaluation and Testing Infrastructure

Unit tests can verify business logic. Agent behavior varies between runs, so evaluating it may require [repeated executions, LLM-based grading, and human assessment](https://www.anthropic.com/research/demystifying-evals-for-ai-agents).&nbsp;

Running a regression suite of 300 test cases three times with two single-call LLM graders per result generates 900 agent executions and 1,800 grading calls. Dataset preparation and maintenance add to these costs.

To manage evaluation expenses, use deterministic checks wherever possible, run smaller test suites for routine changes, and reserve comprehensive evaluations for significant model, prompt, or framework updates.

### 6. Human-in-the-Loop Operational Costs

Take a refund agent that pauses large payouts for review. Each held refund represents a suspended workflow and a task in someone’s queue.

If your application processes 10,000 tasks a month, 5% require approval, and each review takes four minutes, that’s roughly 33 hours of human labor per month. At an illustrative hourly labor cost of $45, reviews alone cost $18,000 annually.

Account for the engineering effort involved in building approval interfaces, escalation queues, and pause/resume mechanisms. Review delays can also affect service-level commitments and customer experience.

### 7. Failure Modes and Runaway Loops

Repeated tool failures, uncontrolled retries, and growing conversation histories can inflate model expenditure without producing useful results. [OWASP](https://genai.owasp.org/llmrisk/llm102025-unbounded-consumption/) identifies unbounded consumption as a security and financial risk.

Set model request limits, execution deadlines, bounded retries, and circuit breakers. Pydantic AI’s [UsageLimits](https://pydantic.dev/docs/ai/api/pydantic-ai/usage/) provides controls for model requests, tool calls, token consumption, and cost. Token and cost thresholds are checked after model responses, so an operation that exceeds the configured limit may have already incurred charges.&nbsp;

### 8. Latency and User Experience Trade-Offs

Before paying for faster inference or additional workers, profile execution bottlenecks. Running independent tool calls concurrently may reduce latency without increasing infrastructure capacity. Track median and p95 completion times alongside queue delays to determine whether additional spending is justified.

### 9. Measuring Cost per Successfully Completed Task

Evaluate shortlisted frameworks against the same workloads and success criteria. **Track the following cost drivers:**

- Model consumption and hosted tool charges.
- State storage growth and retention.
- Sandbox usage, allocated resources, and billable idle time.
- Engineering hours spent on maintenance and upgrades.
- Trace volume, retention tiers, and evaluation runs.
- Human review time and escalation rates.
- Failed executions and retries.

Calculate the associated expenses and divide your total operating costs by the number of tasks completed successfully.

Take a hypothetical month in which both frameworks attempt 10,000 tasks:

**Monthly metric****Framework A****Framework B**

Successful tasks7,5009,500

Total operating costs$1,500$1,700

**Cost per successful task****$0.200****$0.179**

Framework B costs $200 more per month but completes 2,000 more tasks successfully, resulting in a cost per successful task approximately 10.5% lower than Framework A’s.

**For a complete TCO assessment, account for initial implementation, integration, and eventual migration expenses over the application’s expected lifetime.**

## Risk and Governance for Python AI Agent Frameworks

Inadequate risk controls are among the reasons many agentic AI projects are expected to be canceled by the end of 2027. Some architectural decisions that seem inconsequential during prototyping become considerably more expensive to reverse once an application is in production.

### Community vs. Vendor Backing

A large corporate sponsor does not guarantee an open-source project’s longevity. Microsoft released [Agent Framework 1.0](https://devblogs.microsoft.com/agent-framework/microsoft-agent-framework-version-1-0/) in April 2026 to bring Semantic Kernel and AutoGen together. Both older projects had been in maintenance mode since October 2025, and Microsoft subsequently [archived the original AutoGen repository](https://github.com/microsoft/autogen) in late 2026, ending official support and security updates.

Teams that built on AutoGen must now consider migrating to Microsoft’s newer offering, maintaining the existing code internally, or moving to an alternative such as [AG2](https://github.com/ag2ai/ag2).

Before adopting a framework, look beyond GitHub stars and download figures. Find out:

- How frequently maintainers release security patches and resolve reported issues.
- Whether contributions come from several independent organizations or primarily one company.
- Which license governs the software and who controls its roadmap.
- How previous breaking changes were communicated and whether migration guides were provided.
- Whether commercial support is available and what it covers.

Evaluate the software supply chain as well. In March 2026, unauthorized code was discovered in two LiteLLM releases, a widely used model integration library. [Google’s ADK documentation](https://adk.dev/agents/models/litellm/) identifies the affected versions as 1.82.7 and 1.82.8. Pin dependencies, verify package hashes against trusted references, scan for vulnerabilities, and monitor security advisories for the libraries your project relies on.&nbsp;

### Abstraction Independence

Treat the framework as a replaceable orchestration layer. Write tools as ordinary Python functions with typed signatures, keep business rules and authorization checks independent of the agent, and isolate framework-specific decorators and context objects in an integration layer.

If several agent applications need the same inventory or billing functions, consider **exposing them through an MCP server**. Your organization could then replace CrewAI with LangGraph without rewriting the underlying services.

Version prompts, tool descriptions, state schemas, and evaluation cases alongside your application code. **Tool descriptions are prompts too, and changing them can influence which tools a model selects and how it invokes them.**

Finally, use pytest to test business logic independently of model responses and orchestration code. This reduces the engineering effort needed to upgrade or replace either component.

### Security, Access Control, and Blast Radius

Sandboxing limits what generated code can do within its runtime. Identity and access management determine what the agent can read and change in your business systems.

Picture a retrieval-augmented generation (RAG) application used by a customer support representative and a compliance officer at a financial institution. Both use the same document retrieval tool but have permission to access different records.

Retrieval services and API tools must enforce the permissions of the authenticated user. Unauthorized records should remain inaccessible regardless of what the model requests. Obtain the user’s identity from trusted application context rather than relying on a user ID the model supplies. Apply the same restrictions before retrieved data enters the model’s context.&nbsp;

Frameworks provide different mechanisms for implementing these controls:

- **Pydantic AI:** Passes [typed dependencies through RunContext](https://pydantic.dev/docs/ai/dependencies/), giving tools access to authenticated user details and application services.
- **OpenAI Agents SDK:** Keeps [local context](https://openai.github.io/openai-agents-python/context/) separate from model inputs by default. Visibility callbacks determine which tools the model sees, while authorization checks belong inside the tools or underlying services.
- **LangGraph:** LangSmith Agent Server supports authorization [handlers that filter server-managed resources](https://docs.langchain.com/langsmith/resource-auth) by owner. Developers using the standalone library must implement their own access controls. External databases and **APIs require separate authorization checks in either deployment.**
- **Google ADK:** Supports [per-user tool authentication](https://adk.dev/tools-custom/authentication/), including OAuth consent flows.
- **Claude Agent SDK:** Provides [permission rules and hooks](https://code.claude.com/docs/en/agent-sdk/permissions) that can intervene before sensitive actions run.

Prompt injection introduces another risk. Simon Willison’s [lethal trifecta](https://simonwillison.net/2025/jun/16/the-lethal-trifecta/) describes what makes an agent particularly vulnerable to data exfiltration: access to private data, exposure to untrusted content, and a means of communicating externally. A malicious instruction embedded in a retrieved document or webpage could manipulate the model into disclosing confidential information.

Limit each agent’s tool access, use narrowly scoped and short-lived credentials, restrict outbound network traffic, and require human approval for sensitive or irreversible operations. Separating responsibilities across agents can also reduce the blast radius, provided you subject their communication to appropriate access controls.

Include cross-user access attempts and prompt injection scenarios in your security tests to verify that these restrictions hold when the agent receives malicious instructions.

### Compliance, Auditability, and Data Privacy

Following an incident, organizations in regulated industries may need to establish what data an agent received, which model processed it, what actions followed, and whether those actions were authorized.

Depending on regulatory and internal governance requirements, an audit record should capture:

- The initiating user’s identity and effective permissions.
- The model identifier and version, where available.
- Prompt and tool configuration versions.
- References to retrieved documents and relevant data sources.
- Tool invocations, authorization decisions, human approvals, and resulting actions.
- Timestamps and a shared correlation ID for linking events.

A model’s explanation is not necessarily a faithful account of how it reached a decision. **Build your audit trail around verifiable events, with sensitive information appropriately redacted.**

Operational traces and checkpoints support debugging and recovery. Where tamper-resistant audit records are required, maintain a separate trail using protected append-only storage or appropriately configured write-once-read-many (WORM) retention.

The regulatory implications of record-keeping are particularly relevant heading into 2027. Under [Article 12 of the EU AI Act](https://ai-act-service-desk.ec.europa.eu/en/ai-act/article-12), high-risk AI systems must support automatic event recording throughout their lifetime. Following the [AI Omnibus amendments](https://digital-strategy.ec.europa.eu/en/news/ai-omnibus-enters-force) of July 2026, these requirements apply to Annex III systems from December 2, 2027.

Recording agent activity, however, introduces privacy and data residency concerns, particularly when telemetry is sent to external platforms. The OpenAI Agents SDK [enables tracing by default](https://openai.github.io/openai-agents-python/tracing/) and can capture sensitive model inputs, responses, and tool parameters. Its standard tracing functionality is unavailable to organizations operating under OpenAI’s Zero Data Retention policy.

Other platforms offer controls over where telemetry is stored and what information is transmitted. LangSmith, for example, offers EU data residency and mechanisms for [masking sensitive inputs and outputs](https://docs.langchain.com/langsmith/mask-inputs-outputs).

Regardless of your observability backend, establish redaction policies, approved export destinations, retention periods, and access restrictions before enabling production tracing.

### Vendor Lock-In Beyond the Framework

An open-source license does not necessarily make an application independent of its model provider or hosting environment. Look for dependencies in three areas:

- **Provider-managed state:** Applications using OpenAI’s Responses API may rely on conversation identifiers that another provider cannot interpret. [Response objects are stored for 30 days](https://developers.openai.com/api/docs/guides/conversation-state) by default, subject to configuration and applicable data controls, while conversation objects are not subject to the same expiration period. Maintain application-owned conversation records and isolate provider-specific API calls behind internal interfaces if model portability is a priority.
- **Deployment infrastructure:** LangSmith Agent Server supports [standalone deployments](https://docs.langchain.com/langsmith/deploy-standalone-server) without the LangSmith control plane, but your team must still manage PostgreSQL, Redis, and applicable licensing requirements. The open-source LangGraph library can run independently of Agent Server.
- **Version compatibility:** Google ADK 2.0 introduced changes to its event schema, requiring teams to update session-reading applications before writing 2.0 sessions to a shared database. Version your state schemas and test migrations against existing sessions to reduce upgrade risks.

You don’t need to support every model or cloud provider from day one. Identify which components would be expensive to replace and establish boundaries around them early.

### Talent and Onboarding Velocity

A framework’s learning curve affects how quickly engineers become productive and resolve production incidents. Before committing to a framework, ask an engineer who wasn’t involved in building the prototype to:

- Trace and diagnose a failed execution.
- Modify an existing tool.
- Write a regression test for the change.

The exercise can reveal maintenance and onboarding difficulties that a successful demonstration might conceal.

## Choosing the Right Python AI Agent Framework

A customer support assistant that retrieves account details and an autonomous coding agent that modifies repositories have substantially different engineering needs. Your selection should reflect task complexity, the cost of failure, your team’s existing skills, and the infrastructure you already operate.

### Pydantic AI for Lightweight, Type-Safe Agents

**Pydantic AI fits when** you are adding agentic functionality to an existing Python backend, particularly one built around FastAPI, Pydantic models, and conventional service interfaces.

It works well for structured data extraction, invoice processing, API-driven assistants, and systems that pass validated outputs into downstream services. If you can express the control flow through ordinary Python, a lightweight programming model may be sufficient.

Should the workload eventually require durable execution, you can introduce an external execution engine without necessarily replacing the agent library.

### LangGraph for Stateful Graphs

**LangGraph fits when** the execution path depends on intermediate results and your project needs explicit control over how it proceeds.

Think of an insurance claims pipeline that extracts details from submitted documents, checks eligibility, requests missing records, and routes certain claims to a human reviewer. The workflow may revisit earlier stages several times before reaching a resolution.

LangGraph’s conditional routing, shared state, and checkpointing support these needs. The extra design work becomes easier to justify when an interrupted or mistaken run carries significant business consequences.

### CrewAI for Role-Based Crews

**Consider CrewAI when** the work divides into distinct responsibilities that benefit from specialized agents. Competitive intelligence, research automation, and document review are good examples.

Start by establishing how effectively a single agent performs the task. Compare that baseline with a collaborative implementation to determine whether specialization improves output quality enough to justify the coordination overhead.

For production deployments, use CrewAI Flows to incorporate deterministic business rules, manage execution boundaries, and persist state where recovery is necessary.

### Vendor-Native SDKs for Provider-Specific Workloads

A vendor-developed SDK can reduce implementation effort when your system relies heavily on a particular model’s tools, APIs, or runtime features.

**SDK****Best fit**

OpenAI Agents SDKTool-calling assistants, agent handoffs, and applications that rely on OpenAI’s hosted tools and Responses API.

Claude Agent SDKRepository analysis, file modification, command execution, and other software engineering tasks within controlled environments.

Google ADKGemini-powered applications, workflows requiring integrated agent evaluation, and systems built around Google Cloud infrastructure.

For simpler applications involving a few model calls and well-defined tools, a standard model API client, Pydantic models, and Python’s asyncio module may be sufficient. Introduce additional orchestration as your requirements grow.

### Combining Approaches

Different parts of an application may benefit from different agent frameworks.

In a software maintenance system, LangGraph could manage issue classification, review stages, human approvals, and persistent execution state, while a Claude Agent SDK component analyzes repositories and proposes code changes within an isolated environment.

Since LangGraph nodes are Python functions, they can invoke agents built with other SDKs and write the results back to graph state. MCP servers can expose shared tools, while A2A can facilitate communication between independently deployed agents that support the protocol.

![](https://www.clickittech.com/wp-content/uploads/2026/12/Combining-LangGraph-and-Claude-Agent-SDK.png)
The main challenge when combining frameworks is establishing which component owns execution state, retries, and approvals. LangGraph creates full checkpoints at super-step boundaries, so operations within an interrupted node may run again during recovery.

Design external operations to be idempotent where possible. For instance, retrying a node that creates a pull request should not create a duplicate for the same proposed changes.

## Conclusion

Python AI agent frameworks offer different degrees of control, portability, and integration with model providers. Lightweight libraries give you more freedom over how your application is structured, graph-based orchestrators provide greater control over complex workflows, and vendor-native SDKs can shorten development time when your project relies on provider-specific tools and services.

Before committing to a framework in 2027, shortlist two or three options and test them against a representative workload. Run the same tasks through each one and compare how often they finish, how they recover after a failure, and what they cost to operate. Whichever you choose, leave your team room to change models, replace dependencies, and extend functionality as requirements evolve.

If your team is weighing frameworks, costs, and governance for an agentic application, [book a discovery call with ClickIT](https://www.clickittech.com/ai-agent-development-company/). Our senior AI, cloud, and DevOps engineers will walk through your workload and help you plan the path to production.&nbsp;

## Frequently Asked Questions

**Can you use vendor-native SDKs and open-source Python AI agent frameworks together?**Yes. For instance, you can use LangGraph to manage state, conditional routing, and approval steps, then invoke a Claude Agent SDK agent within a graph node to perform repository analysis. When combining technologies, decide which component handles retries, persistence, and recovery to avoid duplicated operations.

**How do you keep multi-agent workflow costs under control?**Start by determining whether each agent contributes enough value to justify its model calls and coordination overhead. Set execution budgets, limit retries, manage context size, and configure telemetry retention policies. Track the cost of each completed task to account for expenses incurred by failed executions, infrastructure, and human intervention.

**How can you tell if an AI agent framework will still be maintained in a few years?**No framework comes with a guarantee. Release frequency, contributor diversity, published support policies, security patch history, and migration documentation are useful indicators. Examine who controls the project’s roadmap and whether your team could maintain or replace the dependency if the project were discontinued.

**Do you need a Python AI agent framework, or can you start with plain API calls?**You can start with direct model API calls, ordinary Python functions, and Pydantic models for data validation. This approach may be sufficient for structured outputs and straightforward tool-calling workflows. Consider adding a dedicated library when requirements like persistent state, human approvals, or multi-agent coordination become hard to manage in your existing code.

---
原文链接：https://www.clickittech.com/ai/python-ai-agent-frameworks/
