---
id: "RAW_a40bbb6b2a"
title: "面向自主 AI 智能体的实时安全监控"
url: "https://deepmind.google/blog/bringing-real-time-security-oversight-to-ai-agents/"
source: "Google DeepMind News"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-22T22:02:46.000Z"
score: 87
read_time_min: 3
---

# 面向自主 AI 智能体的实时安全监控

> Google DeepMind 推出一种混合式安全监控智能体，将基于规则的检查与选择性 AI 推理相结合，保护自主 AI 智能体免受提示词注入和恶意操作的侵害。

## 核心要点

- **混合式安全监控在执行时结合基于规则的检查与选择性 AI 推理**：这种方法让智能体能够可靠地评估实际操作，在拦截恶意命令的同时，让常规操作保持快速且尽量不受干扰。
- **集成 Open Source Insights 等 Google 安全工具，可主动拦截已知恶意代码**：通过检查代码来源并使用最新漏洞数据，系统能够防止有害脚本在多步骤工作流中执行。
- **该智能体已保护数千万次内部开发者操作，并正向外部用户推出**：真实环境中的部署减少了攻击得逞的情况，同时维持工作流连续性，展现出实际成效。
- **后续工作将把防御能力扩展到更多产品，并解决嘈杂环境和多语言支持方面的局限**：后续研究旨在提升系统的稳健性、扩大适用范围，同时保留人工监督。

## 正文

December 21, 2026 Responsibility & Safety

Pushmeet Kohli and Raluca Ada Popa

[Read the technical paper](https://deepmind.google/documents/63/SecurityOversightAgent.pdf)

Share

Securing agent actions by combining AI reasoning, classic security rules, and Google security ecosystem tools

Unlike traditional chatbots, autonomous AI agents take real actions—running commands, reading external content, and accessing files across multi-step workflows. That creates a new attack surface: adversaries can hide malicious instructions inside ordinary content an agent encounters, such as a web page, document, or code repository, tricking it into misusing its own permissions to exfiltrate data or run unauthorized code.

Because static security rules struggle with open-ended tasks and standalone AI monitors can themselves be fooled, defending agents calls for a hybrid approach—pairing rule-based code and security tools with selective AI reasoning.

That’s why today we’re sharing an early assessment of Google DeepMind’s built-in security oversight agent, along with a technical white paper that describes how it defends against prompt injection attacks.

Working alongside Google DeepMind’s existing model-level and system-level safeguards, our security oversight agent is an active defense that governs what an autonomous agent does before it acts—inspecting real actions across multi-step workflows rather than just checking prompts and outputs.

Routine work passes silently, detected threats are designed to be blocked automatically, and high-stakes moves—like sending data to an unfamiliar site or deleting unsaved work—are designed to pause for approval or stop outright.

It already protects tens of millions of live internal developer actions at Google, and we’ve begun an initial rollout for individuals in Google Antigravity’s [Auto mode](https://antigravity.google/docs/cli/modes/#automatically-evaluate-commands-with-auto-mode)—starting with key actions like running commands and accessing web links—as well as for code execution in the Gemini app.

## Key results

Across live deployment, adversarial testing, and third-party evaluations, the security oversight agent cuts successful attacks while keeping workflows moving:

## Advancing a key component of our defense-in-depth stack

Even before introducing this security oversight agent, Google had already built a range of defense-in-depth protections for AI agents, guided by our AI Control Roadmap. Across our agentic systems, those layers include model-level safeguards, AI-based monitoring across multiple layers, isolation and sandboxing, data loss prevention policies, and identity and access controls—tailored to each product's architecture.

This work advances one specific layer of that stack. As the results above show, it strengthens our ability to help detect and block risky agent actions while reducing unnecessary interruptions—bringing us closer to autonomous agents people can rely on safely while keeping humans in control.

## How it works: a hybrid, execution-time defense

Fixed security rules handle well-defined risks clearly but struggle with open-ended actions; standalone AI monitors reason more flexibly, yet can still make mistakes, lose context on long tasks, or get misled by hidden instructions.

The key advance behind our security oversight agent is to invoke AI selectively. Rather than delegating end-to-end security decisions to a single, monolithic AI monitor, it invokes AI for targeted tasks when needed and makes the majority of decisions in code—making those decisions more reliable and harder to evade.

As needed, our security oversight agent also calls out to constantly updated Google tools like [Open Source Insights](https://deps.dev/) to help block known malicious code before it runs. It can also track where files and data come from within a session to help catch multi-step attacks—and helps guard against everyday mistakes like accidentally deleting project files or running a hard-to-reverse command.

Together, these checks make up the broader security oversight agent—evaluated end to end in our testing, and rolling out gradually across select internal and external products.

## What’s next

No single safeguard stops every attack, and strengthening these defenses remains an active area of research. We’ll continue expanding security oversight gradually across Google Antigravity and the Gemini app—stay tuned for more to come. Read the full architecture, benchmark results, and open research questions in our white paper.

## Acknowledgements

This work was co-led by Laurent Simon, Krishnamurthy (Dj) Dvijotham, and Kamalika Chaudhuri. We acknowledge the core security oversight agent team—Niklas Lauffer, Shuo Li, Julien Piet, Mayank Rathee, Francesco Pinto, Pramod Kaushik Mudrakarta, and Ruben Brunk—and thank Jen Ozmen, Lesly Miculicich, Long T Le, and Patrick Kon for their key contributions. We are also grateful to our product and engineering partners Michael Li, Rahul Sridhar, Nihal Balani, and Youssef Khalil for their collaboration. This project was sponsored and advised by Pushmeet Kohli, Raluca Ada Popa, and Four Flynn.

## Related posts

### Securing the future of AI agents

### Advancing Gemini's security safeguards

---
原文链接：https://deepmind.google/blog/bringing-real-time-security-oversight-to-ai-agents/
