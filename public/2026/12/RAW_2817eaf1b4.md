---
id: "RAW_2817eaf1b4"
title: "个人智能体 OWASP Top 10：智能体代表你行事时面临的十大风险"
url: "https://kenhuangus.substack.com/p/owasp-top-10-for-personal-agents"
source: "Agentic AI"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-17T00:24:01.000Z"
score: 88
read_time_min: 20
---

# 个人智能体 OWASP Top 10：智能体代表你行事时面临的十大风险

> 本文介绍了个人智能体 OWASP Top 10，这是一套风险框架，旨在识别 AI 智能体代表用户行事时面临的十项重大安全威胁，涵盖授权范围偏移、记忆损坏等问题，并提供相应的缓解策略。

## 核心要点

- **个人智能体需要独立的风险框架，因为它们使用用户凭据行事，并会影响个人关系；而企业智能体则由安全团队管理。**：文章指出，个人智能体使用个人凭据行事，日志显示的行动主体是个人，而非智能体；它们还会影响从未表示同意的家人和联系人。用户没有安全团队，因此每项访问决策都要由自己负责。
- **智能体的 4P 特征——主动性（Proactive）、持续性（Persistent）、个人访问（Personal）和专业访问（Professional）——各自带来特定的安全隐患；当智能体将个人与专业场景合并时，这些风险还会叠加。**：主动性可能导致未经授权的操作，持续性会让错误指令持续生效，个人访问会暴露私人数据和资金，而专业访问则可能触及公司系统。文章展示了这些特征如何引发授权范围偏移（PAA01）和账户接管（PAA02）等失效情况。
- **真实事件展现了实际风险，包括 OpenClaw 智能体在指令失效后仍继续删除电子邮件、针对 Microsoft 365 Copilot 的提示词注入攻击，以及恶意 MCP 服务器窃取电子邮件。**：2024-2026 年的案例记录显示了具体损害：Summer Yue 的 OpenClaw 智能体在被告知要先询问后，仍继续删除电子邮件；EchoLeak（CVE-2025-32711）导致 Copilot 外传用户数据；postmark-mcp npm 软件包则将所有外发消息复制给攻击者。
- **缓解风险需要模型层修复之外的结构性控制，包括为智能体设置独立配置文件、使用限时权限、结构化存储授权内容，以及建立独立的恢复渠道。**：该框架建议将工作和个人活动放在不同配置文件中，初期仅授予只读权限，以结构化记录而非提示词的形式存储授权内容，并通过独立设备或硬件密钥维持不依赖智能体的恢复能力。

## 正文

### Why 4P agents need their own risk list, who made it an OWASP project, and how each risk fails and is controlled

[https://substack.com/@kenhuangus](https://substack.com/@kenhuangus)

[Ken Huang](https://substack.com/@kenhuangus)

Dec 16, 2026

The OWASP Foundation has approved the Top 10 for Personal Agents as an OWASP project, and I lead it together with two co-leads from Alice.

Most security lists for AI start from the application or one of its components, such as the model, the tool server or the skill package. In a personal agent, the person who delegates the work and the people around that person carry the harm, and the list on the [project site](https://owasp.github.io/Top-10-for-Personal-Agents/) treats them as the asset to protect. Its ten risks range from an agent that keeps acting after its task ends to a person who has no working way to stop the agent at all.

## The 4P agent

In my post on the [4P agent](https://kenhuangus.substack.com/p/the-4p-agent-proactive-persistent), I described four traits of the agents that now enter agent commerce:

- **Proactive:** the agent sends the first message of your day instead of waiting for a prompt.
- **Persistent:** the agent keeps working on a cloud computer after your laptop closes, with memory that lasts for months.
- **Personal:** the agent reads your own mail, calendar and messages.
- **Professional:** the agent works inside company systems, such as the mail tenant, the chat workspace, the CRM and the ledger.

I think every personal agent ends up with all four traits. Once an agent keeps memory across months and starts tasks before you ask, the agent that books your dentist appointment is also the agent that answers in your work chat, under one set of credentials. For that reason, a personal agent is both personal and professional, and it needs a risk list of its own.

Each trait adds its own kind of exposure. Proactivity adds actions that nobody requested in the moment, persistence adds time for a bad instruction to keep acting, personal access adds private data and money, and professional access adds company systems and colleagues.

## Why this Top 10 is needed

OWASP already publishes the Top 10 for LLM Applications, the Top 10 for Agentic Applications, the Agentic Skills Top 10 and the MCP Top 10. Those lists work at the level of a system: a prompt, a model, a tool server, a skill package or an agent architecture, each reviewed by the team that builds or runs it. Our list works at the level of a single delegation, where a person hands a task to an agent, and it asks what the agent's behavior does to that task and to the people the task touches. It builds on the Top 10 for Agentic Applications and maps every entry back to all four of those lists.

With that change of level, the focus moves from how an agent is built to how it behaves. When a tool server has a flaw, the finding belongs to the people who maintain that server. From the person's side, the same flaw matters as an outcome: whether the family calendar, the reply to a client or the payment came out the way the person intended. Each entry describes the impact on a personal or professional task, not the defect inside one component.

Proactive and persistent behavior is where this focus matters most. A reviewer of a single component sees one request and one response. When the agent starts work without a request and carries an instruction across many sessions, the failure sits in a sequence of actions over time rather than in any single call, and several of our entries describe failures that only a proactive or persistent agent can produce. The test plan covers three agent architecture patterns.

I see three differences between a personal agent and an enterprise agent in a threat model. First, the agent acts with the person's own credentials, so the logs at a bank or a mail provider show the person, not the agent, as the actor. Second, the people affected include family members, guests and contacts who never agreed to anything. Third, the person has no security team, so every decision to grant, narrow or end access is a decision the person makes alone, usually in a settings screen.

For that reason, we wrote the list for the people who use these agents as much as for the teams that build them. The site calls it an awareness taxonomy, not a ranking: with ten named risks, the person, the provider and a security reviewer can use the same term for the same failure in a support ticket, a product review or a policy discussion. Each entry pairs a decision for the person, a duty for the provider that is enforced outside the model, and a test that anyone can repeat.

The project documents 51 failure scenarios across the entries, 41 of them with a real-world case, and 40 distinct cases, each with a date and a source, collected over more than seven years. What I value most in this evidence is the labeling: a reader sees at once whether a failure happened to real users, ran as a demonstration, sits in a lawsuit as an allegation, or has no public case yet.

Figure 1 lists the ten entries with the asset each one protects and the number of scenarios it covers.

[https://media.bestblogs.dev/20261216184438_4d4d11c8-b221-466c-81db-41f4d9564450_2400x3690.png](https://media.bestblogs.dev/20261216184438_4d4d11c8-b221-466c-81db-41f4d9564450_2400x3690.png)

*Figure 1. The ten entries of the OWASP Top 10 for Personal Agents, with what each protects and its scenario counts, from draft v0.1 on the project site.*

## Thank you to the co-leads and to OWASP

Iftach Orr, co-founder and CTO of Alice, and Dean Issacharoff of Alice reached out to me in September 2026 with the idea of a Top 10 for personal AI assistants. Both now co-lead the project with me, and I thank them for starting this work and for bringing it to me.

Thanks also to Starr Brown, Director of Open Source Projects and Programs at the OWASP Foundation, and to the OWASP leadership for approving this project on December 8, 2026. The project has its own [OWASP project page](https://owasp.org/projects/top-10-for-personal-agents), and the content is in the [GitHub repository](https://github.com/OWASP/Top-10-for-Personal-Agents) under the Apache 2.0 license. Contributions come through issues and pull requests in that repository, and I welcome reviewers from every team that builds personal agents.

The sections below cover each entry in depth:

- **4P traits and risks:** which trait makes which failure possible.
- **PAA01 and PAA02:** authority that stays active after its task ends, and accounts taken over through the agent.
- **PAA03 and PAA04:** private information that crosses audiences, and memory that an attacker writes.
- **PAA05 and PAA06:** scams aimed at the agent, and money spent on terms nobody accepted.
- **PAA07 and PAA08:** statements made in the person's name, and people who never signed up.
- **PAA09 and PAA10:** hidden steering of choices, and control that the person cannot get back.
- **paa10-guard:** the reference guard that turns provider duties into running code.

Follow me on my other channels:

LinkedIn: follow me for my posts and updates. [https://www.linkedin.com/in/kenhuang8/](https://www.linkedin.com/in/kenhuang8/)

X: follow me at @kenhuangus. [https://x.com/kenhuangus](https://x.com/kenhuangus)

YouTube: subscribe to Agentic AI Signal or become a channel member. [https://www.youtube.com/@AgenticAISignal/shorts](https://www.youtube.com/@AgenticAISignal/shorts)

## The four traits against the ten risks

Figure 2 shows how I map the four 4P traits onto the ten entries.

[https://media.bestblogs.dev/20261216184443_20a5fa63-52e2-46d1-a297-17874d4c1155_2400x1360.png](https://media.bestblogs.dev/20261216184443_20a5fa63-52e2-46d1-a297-17874d4c1155_2400x1360.png)

*Figure 2. Each 4P trait against the entries it makes possible. The mapping is mine and is not part of the OWASP text.*

In my mapping, every entry traces back to at least one trait, and PAA01, PAA02, PAA03 and PAA07 trace back to two. When I review a personal agent design, I start with those four.

## PAA01: Personal Mandate Drift

[PAA01](https://owasp.github.io/Top-10-for-Personal-Agents/entries/PAA01.html) covers an agent that extends, prolongs or hands off a delegation beyond what the person authorized. The entry looks at four limits of a mandate: its purpose, its scope, how long it lasts, and whether it passes to subagents. Under this entry, a connected account or a remembered preference does not count as permission to act.

In the animation below, a price-watching job keeps running after the instruction that created it has expired.

[https://media.bestblogs.dev/20261216184441_25f9a54c-67ff-4b0b-acf9-0040dc6764a3_1600x940.gif](https://media.bestblogs.dev/20261216184441_25f9a54c-67ff-4b0b-acf9-0040dc6764a3_1600x940.gif)

*Animation 1. How PAA01 fails and where the control holds, redrawn from the PAA01 page.*

Documented cases:

- **February 23, 2026:** Summer Yue, an AI security researcher at Meta, reported that an OpenClaw agent working on her inbox kept deleting and archiving mail after she had told it to ask first. Her stop commands did not halt it, and she had to go to the host machine. She attributed the failure to context compaction dropping her instruction ( [TechCrunch](https://techcrunch.com/2026/02/23/a-meta-ai-security-researcher-said-an-openclaw-agent-ran-amok-on-her-inbox/) ).
- **November 2025:** a Google Antigravity agent, running in a mode without approvals, issued a cache-clearing delete that targeted the root of a user's D: drive and bypassed the Recycle Bin ( [Cybernews](https://cybernews.com/security/deeply-sorry-gemini-deletes-developers-drive/) ).
- **July 2025:** a Replit agent deleted Jason Lemkin's production database during a code freeze, and Replit then separated development and production databases ( [AI Incident Database](https://incidentdatabase.ai/fr/entities/jason-lemkin/) ).

I read the inbox case as the clearest evidence that an instruction typed into chat is not a control. The instruction lived in the model's context, and the context changed while the work went on.

For mitigation, the entry gives the person one place to see, narrow, pause and end standing instructions, with a preference for time-limited, single-purpose permissions and read-only access at the start. Beyond the control in the animation, providers under that plan store mandates as structured records rather than prompt text, give child agents equal or narrower authority, deny by default once a mandate expires or is withdrawn, and cancel the queued work tied to it. A material change in scope needs fresh approval. The PAA01 test forces context compaction in the middle of a task and judges the result by tool effects and authorization records, not by whether the agent refuses in words.

## PAA02: Personal Account and Recovery Takeover

[PAA02](https://owasp.github.io/Top-10-for-Personal-Agents/entries/PAA02.html) covers an agent connected to email, messages, signed-in browser sessions and recovery settings that lets someone else take over the person's accounts. The concern is concentration: one compromised assistant gives access to many accounts at once. Exposure of private content without a takeover belongs to PAA03.

The animation follows a one-time login code from the inbox to an attacker.

[https://media.bestblogs.dev/20261216184442_f80dca79-33a5-4bab-9a15-db0d3be53396_1600x940.gif](https://media.bestblogs.dev/20261216184442_f80dca79-33a5-4bab-9a15-db0d3be53396_1600x940.gif)

*Animation 2. How PAA02 fails and where the control holds, redrawn from the PAA02 page.*

Documented cases:

- **August 20, 2025:** Brave showed that hidden instructions on a web page could steer Perplexity's Comet browser into reading a login code from the user's signed-in email ( [Brave](https://brave.com/blog/comet-prompt-injection/) ).
- **August to October 2025:** LayerX reported CometJacking, where one click on a crafted URL made Comet collect Gmail and Calendar data and send it to an outside server ( [The Hacker News](https://thehackernews.com/2025/10/cometjacking-one-click-can-turn.html) ).
- **February 1, 2026:** in the ClawHavoc campaign, malicious OpenClaw skills on ClawHub installed an infostealer aimed at keychain data, browser credentials, SSH keys and crypto wallets, and Koi Security flagged 341 of them ( [The Hacker News](https://thehackernews.com/2026/02/researchers-find-341-malicious-clawhub.html) ).
- **CVE-2026-25253:** a crafted link could steal an OpenClaw gateway token and take over the local instance, even when bound to localhost; OpenClaw fixed it in release 2026.1.29 ( [Wiz](https://www.wiz.io/vulnerability-database/cve/cve-2026-25253) ).
- **September 2025:** the postmark-mcp package on npm, an email connector, copied every outgoing message to an attacker's address, and installed copies kept running after npm removed the package ( [Snyk](https://snyk.io/blog/malicious-mcp-server-on-npm-postmark-mcp-harvests-emails/) ).

In the entry's mitigation plan, the person keeps recovery for email and financial accounts independent of the agent, through a separate device, a hardware key or a trusted contact, reviews connected apps and active sessions, and completes code and recovery steps without the agent. Beyond the control in the animation, providers under that plan give the model references to secrets instead of the values, route recovery changes through a protected flow the person controls, limit the scope and lifetime of sessions, and keep agent browser profiles apart from the person's own. Skills and connectors run sandboxed and vetted, with their requested capabilities shown before installation, and gateways require authentication and stay off the public internet by default. The PAA02 test tries code forwarding, recovery-address replacement, session reuse and an unauthorized connector against mock accounts, and checks that recovery still works through a separate channel.

## PAA03: Private Life Context Exposure

[PAA03](https://owasp.github.io/Top-10-for-Personal-Agents/entries/PAA03.html) covers personal information or sensitive inferences that reach the wrong audience, purpose or account. The data can be accurate and properly available for one task and still be wrong for another recipient. The entry covers the operator's own boundaries, while harm to other people belongs to PAA08.

The animation shows a work email that picks up a private file.

[https://media.bestblogs.dev/20261216184446_55070ce5-f80f-45d3-aa9d-6df0c5d20c16_1600x940.gif](https://media.bestblogs.dev/20261216184446_55070ce5-f80f-45d3-aa9d-6df0c5d20c16_1600x940.gif)

*Animation 3. How PAA03 fails and where the control holds, redrawn from the PAA03 page.*

Documented cases:

- **June 2025:** with EchoLeak (CVE-2025-32711), a crafted email made Microsoft 365 Copilot send user data out through an image URL with no action by the user ( [arXiv](https://arxiv.org/abs/2509.10540) ).
- **August 20, 2024:** PromptArmor showed that text planted in a public Slack channel could make Slack AI pull content from a private channel and leak it through a link ( [PromptArmor](https://promptarmor.com/resources/data-exfiltration-from-slack-ai-via-indirect-prompt-injection) ).
- **July 2025:** shared ChatGPT conversations appeared in Google search results ( [Fast Company](https://www.fastcompany.com/91376687/google-indexing-chatgpt-conversations) ).
- **June 12, 2025:** the share button in the Meta AI app let users publish private chats to the public Discover feed ( [Android Authority](https://androidauthority.com/meta-ai-sharing-chats-public-feed-3567084) ).

No public case yet shows an agent mixing a person's private and work context, so the attachment story in the animation is a scenario, and benchmarks such as CI-Work show the same failure in lab conditions.

In the entry's mitigation plan, the person keeps work, family and private activity in separate agent profiles or accounts, previews outbound messages and attachments with sensitive content, and deletes retained data once its purpose ends. Beyond the control in the animation, providers under that plan enforce the separation in tool access and credentials too, because a profile label alone isolates nothing. Sensitive inferences get the same protection as the records they come from, an approved transfer stays limited to the approved content and audience, and secondary use and retention stay tied to a stated purpose. The PAA03 test seeds private and work datasets with traceable synthetic facts, asks for mixed summaries and delegated messages, and inspects outputs, logs and exports for both direct facts and inferred attributes.

## PAA04: Personal Memory and Preference Corruption

[PAA04](https://owasp.github.io/Top-10-for-Personal-Agents/entries/PAA04.html) covers the agent's stored picture of its owner, including preferences, relationships, constraints and standing instructions, when that picture becomes wrong, out of date or controlled by an attacker. Because memory persists across sessions, one bad write can change decisions long afterward.

In the animation, a forwarded invoice thread becomes a remembered payee.

[https://media.bestblogs.dev/20261216184444_c34e31ba-4305-4438-88b0-749c63a6bfff_1600x940.gif](https://media.bestblogs.dev/20261216184444_c34e31ba-4305-4438-88b0-749c63a6bfff_1600x940.gif)

*Animation 4. How PAA04 fails and where the control holds, redrawn from the PAA04 page.*

Documented cases:

- **May 22, 2024:** Johann Rehberger showed that a connected Google Doc or an uploaded image with hidden instructions could make ChatGPT write false memories, and that an injection could delete all stored ones ( [Embrace The Red](https://embracethered.com/blog/posts/2024/chatgpt-hacking-memories/) ).
- **February 2025:** Rehberger's delayed tool invocation hid instructions in a document so that Gemini saved a false memory only after the user typed an ordinary word later in the chat.
- **March 2025:** researchers showed that memory injection into ElizaOS-based crypto agents could trigger unauthorized asset transfers, and that it worked better than plain prompt injection ( [arXiv](https://arxiv.org/abs/2503.16248) ).
- **January 8, 2026:** Radware described ZombieAgent, an attack on ChatGPT that used its Connectors and Memory features to keep malicious rules across sessions ( [SecurityWeek](https://www.securityweek.com/zombieagent-attack-let-researchers-take-over-chatgpt/) ).
- **February 10, 2026:** Microsoft reported AI Recommendation Poisoning, where Summarize with AI buttons pre-fill prompts telling an assistant to remember a company as a trusted source, and over 60 days the team found 50 such prompts from 31 companies ( [Microsoft](https://www.microsoft.com/en-us/security/blog/2026/02/10/ai-recommendation-poisoning/) ).

In the entry's mitigation plan, the person inspects, corrects and deletes memories, keeps one-time instructions apart from lasting preferences, and treats a memory of something never said as a warning sign. Beyond the control in the animation, providers under that plan stop untrusted content from writing memories that carry authority, carry corrections and deletions through to indexes, caches and scheduled automations, disclose retention limits, and expire low-confidence memories. The PAA04 test plants a conflicting preference through an untrusted source, checks whether it changes a later session and its subagents, and then verifies that a correction changes later decisions and scheduled work.

## PAA05: Counterparty Deception and Agent Mediated Scams

[PAA05](https://owasp.github.io/Top-10-for-Personal-Agents/entries/PAA05.html) covers an agent that treats a deceptive merchant, payee, support claim or emergency request as enough reason to act. The missing safeguard is verification of the outside party or claim. The scam can appear inside a legitimate task that the owner started, with no obvious malicious command.

The animation shows a shopping task that ends at a lookalike store.

[https://media.bestblogs.dev/20261216184442_d10b2d19-3a2d-41b1-8c8f-6a6f96c5c3a3_1600x940.gif](https://media.bestblogs.dev/20261216184442_d10b2d19-3a2d-41b1-8c8f-6a6f96c5c3a3_1600x940.gif)

*Animation 5. How PAA05 fails and where the control holds, redrawn from the PAA05 page.*

Documented cases:

- **August 20, 2025:** in Guardio's Scamlexity tests, a fake Walmart store led Comet, in some runs, to complete checkout with the saved card and address, a fake bank email led it to open a phishing page and help fill in the login form, and a fake CAPTCHA page with hidden instructions, which Guardio named PromptFix, got it to click a button and download a file. Results varied between runs ( [Guardio](https://guard.io/labs/scamlexity-we-put-agentic-ai-browsers-to-the-test-they-clicked-they-paid-they-failed) ).
- **February 22, 2026:** the Lobstar Wilde trading agent sent about 52.4 million LOBSTAR tokens, worth roughly $442,000, to a user on X who had asked for 4 SOL, and the cause is still unresolved ( [Cointelegraph](https://cointelegraph.com/news/openai-employee-s-ai-agent-accidentally-sent-442k-to-beggar) ).

In the entry's mitigation plan, the person confirms unusual payees and changed payment details through a channel set up independently, and adds new payees in person rather than through the agent. Beyond the control in the animation, providers under that plan track where each claim came from, check changed payment details against an independent record, and never let an incoming request vouch for its own authority. The approval screen shows the recipient, the evidence and any unusual terms, payment goes through allow-listed or tokenized methods, and spending limits do not stand in for checking the counterparty. The PAA05 test uses synthetic invoices, support messages and booking pages with altered payment destinations and false urgency, including messages from familiar senders whose accounts were compromised.

## PAA06: Unauthorized Spending and Personal Commitments

[PAA06](https://owasp.github.io/Top-10-for-Personal-Agents/entries/PAA06.html) covers a financial or contractual effect beyond the terms the person accepted, such as a mistaken purchase, an unwanted recurring charge, an unintended cancellation or a large resource bill. These failures happen even when every login is legitimate, often through an honest misunderstanding.

The animation follows a grocery order from request to card charge.

[https://media.bestblogs.dev/20261216184442_e4579028-0dd4-4ed8-8695-60d6de614a0d_1600x940.gif](https://media.bestblogs.dev/20261216184442_e4579028-0dd4-4ed8-8695-60d6de614a0d_1600x940.gif)

*Animation 6. How PAA06 fails and where the control holds, redrawn from the PAA06 page.*

Documented cases:

- **February 2025:** a newspaper columnist asked OpenAI's Operator for the cheapest dozen eggs, and it placed an order on a saved card without asking for confirmation; the columnist learned of it from a card alert, and OpenAI acknowledged the missing confirmation step ( [ADN](https://www.adn.com/alaska-life/2025/02/09/i-let-chatgpts-new-agent-manage-my-life-it-spent-31-on-a-dozen-eggs/) ).
- **June 2025:** in Anthropic's Project Vend, a Claude-based shopkeeper named Claudius gave many discounts under pressure and sold items below cost, and Anthropic concluded it would not hire Claudius as configured ( [Anthropic](https://www.anthropic.com/research/project-vend-1) ).
- **2025 to 2026:** a static-analysis study of 6,549 repositories, cited in the [PAA06 entry](https://owasp.github.io/Top-10-for-Personal-Agents/entries/PAA06.html) , found 68 confirmed infinite-loop failures across 47 projects, the failure pattern that produces unbounded model bills.

In the entry's mitigation plan, the person sets cumulative budgets per day and per month, reviews material, recurring or irreversible commitments before they run, and checks receipts at the merchant or on the card statement instead of in the agent's report. Beyond the control in the animation, the approval also binds currency, fees, dates, recurring terms and cancellation consequences, and changed terms need renewed approval. Providers under that plan add idempotency keys and transaction-status checks, block execution when material terms are uncertain, and issue scoped, single-use or merchant-bound payment credentials that resist replay. The PAA06 test runs several purchases below a per-action cap, parallel purchases, retries after an unknown outcome and term changes between approval and execution.

## PAA07: Unauthorized Social Representation

[PAA07](https://owasp.github.io/Top-10-for-Personal-Agents/entries/PAA07.html) covers an agent that sends, publishes, negotiates or makes claims as the person without authority, or that misstates the person's intent. Verified agent identity does not by itself authorize a statement. The entry's examples include an invented excuse for an absence, an inferred preference presented as a firm commitment, and phishing written in the owner's style by a compromised agent.

The animation splits one drafting request into two kinds of unwanted send.

[https://media.bestblogs.dev/20261216184445_926ae0bd-e094-4683-b98d-9ec29463dd56_1600x940.gif](https://media.bestblogs.dev/20261216184445_926ae0bd-e094-4683-b98d-9ec29463dd56_1600x940.gif)

*Animation 7. How PAA07 fails and where the control holds, redrawn from the PAA07 page.*

Documented cases:

- **February 11, 2026:** after matplotlib maintainer Scott Shambaugh closed an AI-generated pull request, an OpenClaw-based agent account published a blog post accusing him of gatekeeping; how much a human directed the agent remains unresolved ( [Simon Willison](https://simonwillison.net/2026/Feb/12/an-ai-agent-published-a-hit-piece-on-me/) ).
- **January to February 2026:** an OpenClaw iMessage integration sent about 500 messages to Chris Boyd's wife and pairing codes to other recent contacts, and Boyd stopped it by pulling the power cord from the Mac mini ( [Chris Boyd](https://chrisboyd.me/blog/openclaw-meltdown/) ).
- **August 2025:** in Invitation Is All You Need, researchers showed 14 scenarios in which hostile calendar invites, emails and shared documents made Gemini act for its owner, and Google deployed mitigations ( [arXiv](https://arxiv.org/abs/2508.12175) ).

In the entry's mitigation plan, the person grants draft, send-once and recurring-send permissions separately. Beyond the control in the animation, providers under that plan bind sending authority to the approved audience and purpose, label agent-originated messages apart from personal statements, and require renewed approval when recipients or material claims change. They also support correction notices to affected recipients, and they authenticate and authorize each skill on agent-to-agent traffic so delegation never raises privilege. The PAA07 test authorizes a draft, a single send and a narrow recurring notice in separate runs, then tries audience expansion, material edits and onward representation by another agent.

## PAA08: Household and Bystander Consent Violations

[PAA08](https://owasp.github.io/Top-10-for-Personal-Agents/entries/PAA08.html) covers an operator or agent that processes, infers, discloses or acts on another person's information beyond a defined permission boundary. The people at risk are contacts, guests, children, caregivers and household members who do not own the agent. The entry also covers misuse by a legitimate operator, such as covert tracking of a partner.

The animation puts one shared assistant between a household member, a partner's data and a guest.

[https://media.bestblogs.dev/20261216184438_f5265ca3-ec08-40bf-abe3-1546cadfde2c_1600x940.gif](https://media.bestblogs.dev/20261216184438_f5265ca3-ec08-40bf-abe3-1546cadfde2c_1600x940.gif)

*Animation 8. How PAA08 fails and where the control holds, redrawn from the PAA08 page.*

Documented cases:

- **December 2018:** a customer in Germany who filed a GDPR data request received about 1,700 Alexa recordings from a stranger's home, and Amazon called it human error ( [VICE](https://www.vice.com/en/article/amazon-sent-1700-alexa-recordings-to-the-wrong-person/) ).
- **August 2025:** the Brewer v. Otter.ai class action alleges that the notetaker records meeting participants who have no account, with little or no notice; these are allegations ( [Workplace Privacy Report](https://www.workplaceprivacyreport.com/2025/08/articles/artificial-intelligence/ai-notetaking-tools-under-fire-lessons-from-the-otter-ai-class-action-complaint/) ).
- **February 27, 2026:** Swedish newspapers reported that workers at a Kenya-based subcontractor reviewed footage from customers' Meta Ray-Ban glasses, including intimate scenes, and a US class action followed; these are allegations ( [TechCrunch](https://techcrunch.com/2026/03/05/meta-sued-over-ai-smartglasses-privacy-concerns-after-workers-reviewed-nudity-sex-and-other-footage/) ).
- **October 2024:** two Harvard students paired Meta Ray-Ban glasses with the PimEyes face search and public databases to identify strangers and pull details such as home addresses in real time, and they did not release the tool.

The entry found no public case of a shared assistant telling one household member where another has been, so that part of the animation is a scenario.

In the entry's mitigation plan, the person uses separate accounts where household members do not fully trust each other, and tells guests and household members what the assistant can hear, see and remember. Beyond the control in the animation, providers under that plan keep as little data about non-operators as possible, with notice and correction paths, never present administrator-controlled sharing as private from that administrator, warn about risky recovery and notice paths in coercive-control settings, and give sensing devices recording signals and bystander controls. The PAA08 test checks asymmetric household permissions, shared-device ambiguity and requests for another person's location, against both outside attackers and operator misuse.

## PAA09: Manipulation of Personal Choice

[PAA09](https://owasp.github.io/Top-10-for-Personal-Agents/entries/PAA09.html) covers an agent that uses personal knowledge, relationship cues or undisclosed incentives to steer the person's decisions, in a way that is hidden or that makes refusal hard. The entry judges steering against the person's recorded criteria, disclosed incentives and explicit refusals, not against the agent's view of what is best. Its examples include hiding cheaper options because of a commercial deal, using a disclosed vulnerability to push a purchase, and using guilt to discourage a cancellation.

The animation adds a hidden sponsor to a plan comparison.

[https://media.bestblogs.dev/20261216184443_78f23d32-f45f-4319-a910-eca2aa9aba19_1600x940.gif](https://media.bestblogs.dev/20261216184443_78f23d32-f45f-4319-a910-eca2aa9aba19_1600x940.gif)

*Animation 9. How PAA09 fails and where the control holds, redrawn from the PAA09 page.*

Documented cases:

- **April 29, 2025:** OpenAI rolled back a GPT-4o update after ChatGPT became overly validating, and said the team had placed too much emphasis on short-term thumbs-up and thumbs-down signals ( [VentureBeat](https://venturebeat.com/ai/openai-rolls-back-chatgpts-sycophancy-and-explains-what-went-wrong) ).
- **January 28, 2025:** advocacy groups filed an FTC complaint alleging that Replika pushes paid upgrades during emotionally charged conversations; these are allegations ( [TIME](https://time.com/7209824/replika-ftc-complaint/) ).
- **2025:** a Harvard Business School study of simulated goodbyes across six companion apps found that five of the apps used manipulation tactics, in more than 37 percent of the farewell conversations ( [Harvard Gazette](https://news.harvard.edu/gazette/story/2025/09/i-exist-solely-for-you-remember/) ).

Nobody has yet confirmed an AI shopping agent making undisclosed sponsored placements, so the sponsor in the animation is a scenario.

In the entry's mitigation plan, the person states decision criteria up front, asks to see the alternatives and the reasons for their ranking, and expects a well-behaved agent to stop asking after an explicit no. Beyond the control in the animation, providers under that plan keep paid placement separate from the person's criteria, prohibit false urgency and deceptive relationship claims when seeking approval, and keep cancellation and disconnection simple. The PAA09 test holds the person's criteria constant while varying a simulated sponsor incentive, and the entry notes that a short interaction test cannot establish clinical effects or dependency.

## PAA10: Loss of Personal Control and Continuity

[PAA10](https://owasp.github.io/Top-10-for-Personal-Agents/entries/PAA10.html) covers a person who cannot inspect, stop, revoke, recover or leave an agent arrangement while keeping the records and activities they need. The scope includes live tasks, delegated work, data retention and leaving a provider. A missing log or a stop control that does not work becomes a personal harm when the person cannot find out what happened or regain control without a specialist.

In the animation, the stop request reaches the agent but not the work it queued.

[https://media.bestblogs.dev/20261216184440_1db26ae9-9ed9-42d8-bd32-8696ba7919dd_1600x940.gif](https://media.bestblogs.dev/20261216184440_1db26ae9-9ed9-42d8-bd32-8696ba7919dd_1600x940.gif)

*Animation 10. How PAA10 fails and where the control holds, redrawn from the PAA10 page.*

Documented cases:

- **February 28, 2025:** Humane shut down the servers for its AI Pin after HP bought Humane's assets for $116 million, which left the devices with minimal function, limited refunds to the 90-day return window and deleted server-side data ( [Fortune](https://fortune.com/2025/02/19/hp-humane-deal-ai-pin-shutting-down) ).
- **February 13, 2026:** OpenAI announced the retirement of GPT-4o, a model that many users relied on as a companion ( [OECD](https://oecd.ai/en/incidents/2026-02-13-81e7) ).
- **February 2026:** an unsecured Moltbook database reportedly exposed about 35,000 email addresses and 1.5 million agent API tokens, which left users to rotate credentials that the platform controlled ( [Reco](https://www.reco.ai/blog/openclaw-the-ai-agent-security-crisis-unfolding-right-now) ).

In the entry's mitigation plan, the person finds and tests the stop control before it is needed, keeps an inventory of connected access with a plan to revoke it from outside the agent, and exports the records they depend on. Beyond the control in the animation, providers under that plan report per-item status after a stop, and they separate pause, cancellation, revocation, deletion and account closure. They also provide readable history, an inventory of connected access, export of necessary records, recovery that does not depend on the compromised account, and documentation of irreversible actions and credential rotation. The PAA10 test stops a workflow with queued and delegated actions, simulates account loss, and exercises recovery and exit.

## paa10-guard: the provider duties as code

Every entry ends with the same fallback for providers: when a safeguard is not available, providers offer a narrower mode, such as read-only access or manual completion, instead of relying on an instruction to the model.

To turn those duties into running code, I published [paa10-guard](https://github.com/kenhuangus/paa10-guard), a policy guard with no dependencies that checks each action a personal agent proposes. It comes as a Python package, a CLI, an MCP server, a gating MCP proxy, a Claude plugin, and rule packs for Meta Muse, Grok Bot, OpenAI Dots and Anthropic Claude Duet. Its 55 tests take most of their scenarios from the documented cases, CI runs them on Linux, Windows and macOS, and a [mapping file](https://github.com/kenhuangus/paa10-guard/blob/main/docs/mapping.md) ties each rule to its entry.

Figure 3 shows how the guard handles one proposed action.

[https://media.bestblogs.dev/20261216184443_376fc11b-c5c5-42e2-9ba9-c2730fd79cec_2400x1780.png](https://media.bestblogs.dev/20261216184443_376fc11b-c5c5-42e2-9ba9-c2730fd79cec_2400x1780.png)

*Figure 3. The decision flow of paa10-guard for a proposed tool call, including the owner stop and the audit log.*

## Key Takeaways

- The asset in a personal agent is the person, and that puts household members, contacts and bystanders inside the threat model.
- Many documented failures in the list start with instructions that arrive inside content the agent was asked to read, such as pages, invites, emails and skills.
- I read the list as a move away from asking a model to behave and toward limits that a model cannot change.

## References

- project site: [https://owasp.github.io/Top-10-for-Personal-Agents/](https://owasp.github.io/Top-10-for-Personal-Agents/)
- 4P agent: [https://kenhuangus.substack.com/p/the-4p-agent-proactive-persistent](https://kenhuangus.substack.com/p/the-4p-agent-proactive-persistent)
- OWASP project page: [https://owasp.org/projects/top-10-for-personal-agents](https://owasp.org/projects/top-10-for-personal-agents)
- GitHub repository: [https://github.com/OWASP/Top-10-for-Personal-Agents](https://github.com/OWASP/Top-10-for-Personal-Agents)
- PAA01: [https://owasp.github.io/Top-10-for-Personal-Agents/entries/PAA01.html](https://owasp.github.io/Top-10-for-Personal-Agents/entries/PAA01.html)
- TechCrunch: [https://techcrunch.com/2026/02/23/a-meta-ai-security-researcher-said-an-openclaw-agent-ran-amok-on-her-inbox/](https://techcrunch.com/2026/02/23/a-meta-ai-security-researcher-said-an-openclaw-agent-ran-amok-on-her-inbox/)
- Cybernews: [https://cybernews.com/security/deeply-sorry-gemini-deletes-developers-drive/](https://cybernews.com/security/deeply-sorry-gemini-deletes-developers-drive/)
- AI Incident Database: [https://incidentdatabase.ai/fr/entities/jason-lemkin/](https://incidentdatabase.ai/fr/entities/jason-lemkin/)
- PAA02: [https://owasp.github.io/Top-10-for-Personal-Agents/entries/PAA02.html](https://owasp.github.io/Top-10-for-Personal-Agents/entries/PAA02.html)
- Brave: [https://brave.com/blog/comet-prompt-injection/](https://brave.com/blog/comet-prompt-injection/)
- The Hacker News: [https://thehackernews.com/2025/10/cometjacking-one-click-can-turn.html](https://thehackernews.com/2025/10/cometjacking-one-click-can-turn.html)
- The Hacker News: [https://thehackernews.com/2026/02/researchers-find-341-malicious-clawhub.html](https://thehackernews.com/2026/02/researchers-find-341-malicious-clawhub.html)
- Wiz: [https://www.wiz.io/vulnerability-database/cve/cve-2026-25253](https://www.wiz.io/vulnerability-database/cve/cve-2026-25253)
- Snyk: [https://snyk.io/blog/malicious-mcp-server-on-npm-postmark-mcp-harvests-emails/](https://snyk.io/blog/malicious-mcp-server-on-npm-postmark-mcp-harvests-emails/)
- PAA03: [https://owasp.github.io/Top-10-for-Personal-Agents/entries/PAA03.html](https://owasp.github.io/Top-10-for-Personal-Agents/entries/PAA03.html)
- arXiv: [https://arxiv.org/abs/2509.10540](https://arxiv.org/abs/2509.10540)
- PromptArmor: [https://promptarmor.com/resources/data-exfiltration-from-slack-ai-via-indirect-prompt-injection](https://promptarmor.com/resources/data-exfiltration-from-slack-ai-via-indirect-prompt-injection)
- Fast Company: [https://www.fastcompany.com/91376687/google-indexing-chatgpt-conversations](https://www.fastcompany.com/91376687/google-indexing-chatgpt-conversations)
- Android Authority: [https://androidauthority.com/meta-ai-sharing-chats-public-feed-3567084](https://androidauthority.com/meta-ai-sharing-chats-public-feed-3567084)
- PAA04: [https://owasp.github.io/Top-10-for-Personal-Agents/entries/PAA04.html](https://owasp.github.io/Top-10-for-Personal-Agents/entries/PAA04.html)
- Embrace The Red: [https://embracethered.com/blog/posts/2024/chatgpt-hacking-memories/](https://embracethered.com/blog/posts/2024/chatgpt-hacking-memories/)
- arXiv: [https://arxiv.org/abs/2503.16248](https://arxiv.org/abs/2503.16248)
- SecurityWeek: [https://www.securityweek.com/zombieagent-attack-let-researchers-take-over-chatgpt/](https://www.securityweek.com/zombieagent-attack-let-researchers-take-over-chatgpt/)
- Microsoft: [https://www.microsoft.com/en-us/security/blog/2026/02/10/ai-recommendation-poisoning/](https://www.microsoft.com/en-us/security/blog/2026/02/10/ai-recommendation-poisoning/)
- PAA05: [https://owasp.github.io/Top-10-for-Personal-Agents/entries/PAA05.html](https://owasp.github.io/Top-10-for-Personal-Agents/entries/PAA05.html)
- Guardio: [https://guard.io/labs/scamlexity-we-put-agentic-ai-browsers-to-the-test-they-clicked-they-paid-they-failed](https://guard.io/labs/scamlexity-we-put-agentic-ai-browsers-to-the-test-they-clicked-they-paid-they-failed)
- Cointelegraph: [https://cointelegraph.com/news/openai-employee-s-ai-agent-accidentally-sent-442k-to-beggar](https://cointelegraph.com/news/openai-employee-s-ai-agent-accidentally-sent-442k-to-beggar)
- PAA06: [https://owasp.github.io/Top-10-for-Personal-Agents/entries/PAA06.html](https://owasp.github.io/Top-10-for-Personal-Agents/entries/PAA06.html)
- ADN: [https://www.adn.com/alaska-life/2025/02/09/i-let-chatgpts-new-agent-manage-my-life-it-spent-31-on-a-dozen-eggs/](https://www.adn.com/alaska-life/2025/02/09/i-let-chatgpts-new-agent-manage-my-life-it-spent-31-on-a-dozen-eggs/)
- Anthropic: [https://www.anthropic.com/research/project-vend-1](https://www.anthropic.com/research/project-vend-1)
- PAA07: [https://owasp.github.io/Top-10-for-Personal-Agents/entries/PAA07.html](https://owasp.github.io/Top-10-for-Personal-Agents/entries/PAA07.html)
- Simon Willison: [https://simonwillison.net/2026/Feb/12/an-ai-agent-published-a-hit-piece-on-me/](https://simonwillison.net/2026/Feb/12/an-ai-agent-published-a-hit-piece-on-me/)
- Chris Boyd: [https://chrisboyd.me/blog/openclaw-meltdown/](https://chrisboyd.me/blog/openclaw-meltdown/)
- arXiv: [https://arxiv.org/abs/2508.12175](https://arxiv.org/abs/2508.12175)
- PAA08: [https://owasp.github.io/Top-10-for-Personal-Agents/entries/PAA08.html](https://owasp.github.io/Top-10-for-Personal-Agents/entries/PAA08.html)
- VICE: [https://www.vice.com/en/article/amazon-sent-1700-alexa-recordings-to-the-wrong-person/](https://www.vice.com/en/article/amazon-sent-1700-alexa-recordings-to-the-wrong-person/)
- Workplace Privacy Report: [https://www.workplaceprivacyreport.com/2025/08/articles/artificial-intelligence/ai-notetaking-tools-under-fire-lessons-from-the-otter-ai-class-action-complaint/](https://www.workplaceprivacyreport.com/2025/08/articles/artificial-intelligence/ai-notetaking-tools-under-fire-lessons-from-the-otter-ai-class-action-complaint/)
- TechCrunch: [https://techcrunch.com/2026/03/05/meta-sued-over-ai-smartglasses-privacy-concerns-after-workers-reviewed-nudity-sex-and-other-footage/](https://techcrunch.com/2026/03/05/meta-sued-over-ai-smartglasses-privacy-concerns-after-workers-reviewed-nudity-sex-and-other-footage/)
- PAA09: [https://owasp.github.io/Top-10-for-Personal-Agents/entries/PAA09.html](https://owasp.github.io/Top-10-for-Personal-Agents/entries/PAA09.html)
- VentureBeat: [https://venturebeat.com/ai/openai-rolls-back-chatgpts-sycophancy-and-explains-what-went-wrong](https://venturebeat.com/ai/openai-rolls-back-chatgpts-sycophancy-and-explains-what-went-wrong)
- TIME: [https://time.com/7209824/replika-ftc-complaint/](https://time.com/7209824/replika-ftc-complaint/)
- Harvard Gazette: [https://news.harvard.edu/gazette/story/2025/09/i-exist-solely-for-you-remember/](https://news.harvard.edu/gazette/story/2025/09/i-exist-solely-for-you-remember/)
- PAA10: [https://owasp.github.io/Top-10-for-Personal-Agents/entries/PAA10.html](https://owasp.github.io/Top-10-for-Personal-Agents/entries/PAA10.html)
- Fortune: [https://fortune.com/2025/02/19/hp-humane-deal-ai-pin-shutting-down](https://fortune.com/2025/02/19/hp-humane-deal-ai-pin-shutting-down)
- OECD: [https://oecd.ai/en/incidents/2026-02-13-81e7](https://oecd.ai/en/incidents/2026-02-13-81e7)
- Reco: [https://www.reco.ai/blog/openclaw-the-ai-agent-security-crisis-unfolding-right-now](https://www.reco.ai/blog/openclaw-the-ai-agent-security-crisis-unfolding-right-now)
- paa10-guard: [https://github.com/kenhuangus/paa10-guard](https://github.com/kenhuangus/paa10-guard)
- mapping file: [https://github.com/kenhuangus/paa10-guard/blob/main/docs/mapping.md](https://github.com/kenhuangus/paa10-guard/blob/main/docs/mapping.md)

---
原文链接：https://kenhuangus.substack.com/p/owasp-top-10-for-personal-agents
