---
id: "RAW_ee5a15a1ce"
title: "「AI 治理是定时炸弹」：Kong CEO 谈连接层"
url: "https://aicrunchx.com/cn/archives/6950"
source: "AICrunchX"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-15T10:01:37.000Z"
score: 83
read_time_min: 16
---

# 「AI 治理是定时炸弹」：Kong CEO 谈连接层

> Kong CEO Augusto Marietti 在 API+AI Summit 上指出，AI 治理严重不足，97.8%的 AI 请求流向第三方专有 API 而不到 1%实施治理，提出将 Kong 定位为 AI 连接平台，构建统一的治理控制塔以应对多模型、跨基础设施的复杂路由挑战。

## 核心要点

- **AI 治理严重不足，97.8%的 AI 请求流向第三方而不到 1%实施治理**：Marietti 将这种局面称为'倒计时定时炸弹'，指出治理必须从仪表盘的'能看见'转向控制塔的'能拦住'，这是当前 AI 基础设施最紧迫的风险点。
- **Kong 定位为 AI 连接平台，构建统一的治理控制塔**：通过将 Konnect 定义为控制面/管理面，Gateway 家族作为数据面，实现'战略可移植性'，让企业无论在 AWS、GCP、Azure、本地、边缘还是数据平台，都能使用同一套治理模型。
- **智能体不尊重组织边界，需统一平台消费**：传统上散落在不同团队的 API 平台在智能体时代无法统一消费，Marietti 提出将其 Consolidated 为统一平台，让智能体有一条'通用的数字铁路'。
- **AI 搬运涵盖 token 成本管理、机器身份、模型路由等工程**：企业需关注如何让 AI 安全、可靠、省 token 地'搬运'到需要的地方，这些工程本质都是'在移动 token'，而不仅是买 GPU。
- **开放权重模型迁移加速，治理需跨模型和云环境**：约三分之一的模型使用已是开放权重，token 规模走向'千万亿'级，95%的企业工作尚未被智能体化，需一套能横跨专有模型和开放权重、公有云和本地的一致控制平面。

## 正文

![](https://aicrunchx.com/cn/wp-content/uploads/2026/12/kong-augusto-marietti-keynote-stage.jpg)

2026年12月15日 作者 [Gavin](https://aicrunchx.com/cn/archives/author/admin)

在2026年9月30日洛杉矶举行的 Kong API + AI Summit 上，Kong 联合创始人兼 CEO Augusto Marietti 用一句判断开场：AI 流量和 API 流量正在合并成同一个连接层。这句话听上去像又一次行业口号，但他随后甩出的数字让台下的平台工程负责人笑不出来——在 Kong AI Gateway 上，不到 1% 的客户部署了任何 AI 专属治理控制，却有 97.8% 的 AI 请求流向第三方的专有 API。他把这种局面称为”一颗倒计时的定时炸弹”。这场 keynote 的主线，不是发布某个新工具，而是重新定义 Kong 自己：从 API 平台变成”AI 连接平台”，做那座把智能体、模型、MCP 工具、事件和 token 统统管起来的”AI 控制塔”。

![](https://aicrunchx.com/cn/wp-content/uploads/2026/12/kong-augusto-marietti-keynote-stage.jpg)
Marietti 在 API + AI Summit 2026 上把 Kong 重新定义为”AI 连接平台”
## AI 搬运者：多数人只盯着买 GPU，很少人关心怎么”搬”AI

Marietti 给台下的客户造了个新身份，叫”AI Movers”（AI 搬运者）。他在会后接受 Hard Coded 播客采访时解释，这个名字呼应了 Salesforce 把客户叫”Trailblazers”的传统——Kong 想说的核心意思是：大多数公司把注意力都放在买更多 GPU 上，却极少有人认真思考，如何让 AI 被安全、可靠、省 token 地”搬运”到真正需要它的地方。所谓搬运，包含一整串具体工程：token 成本管理、机器身份、模型路由、token 加速与压缩。这些加起来，本质都是”在移动 token”。

这是一个相当聪明的重新定位。它把 Kong 从”卖网关的”抬升到”定义一层基础设施的”。按 Marietti 的说法，过去十年做 API 管理的人，其实已经在这条路上走了很久：认证、限流、观测、访问控制、变现，这些能力换个名字就能直接用在 AI 上——API 请求限流变成 token 限流，API 路由变成模型路由，再叠加语义缓存、语义压缩、语义路由这些”新风味”。底层是同一套流量架构。他反复强调一句话：”我们不能再把它们切开了”（We cannot segment anymore）。

## 智能体不尊重组织孤岛：为什么”各做一点”行不通

“不能切开”这个判断，来自智能体的一个特性：它们不尊重组织边界。Marietti 描述了一个典型的前 AI 时代场景：航空公司的忠诚计划有一个 API 团队，订单系统有另一个团队，大家各自维护自己的一小块 API 平台，相安无事。但在智能体时代，一个智能体要完成工作，需要同时调用 API、MCP 工具、数据和模型，如果这些能力散落在不同团队、不同控制台里，智能体就没法以统一的方式消费它们。他给出的答案是把它们 Consolidated 成一个统一平台，让智能体有一条”通用的数字铁路”（universal digital railroad）——这正是他把 AI 连接（AI connectivity）作为公司核心叙事的原因。

从这个角度看，Kong 把 Konnect 重新定义为”AI 连接平台”就不只是营销话术了。官方口径里，Konnect 是控制面/管理面，是”塔台”；Gateway 家族（API Gateway、AI Gateway、Event Gateway、Service Mesh）是数据面，是”跑道上执行的那一层”。塔台把统一的治理策略下发到各条跑道执行。Marietti 的说法是：”Kong Konnect 现在治理这一切。”这套架构的关键卖点是”战略可移植性”（strategic portability）——无论跑在 AWS、GCP、Azure、本地、边缘还是数据平台里，无论用专有模型还是开放权重模型，都是同一套治理模型，不锁定环境。

![](https://aicrunchx.com/cn/wp-content/uploads/2026/12/kong-summit-audience-conference-hall.jpg)
这场为期两天的大会在洛杉矶举办，官方称是 Kong 迄今最大的线下活动
## 治理要超越看板：从”能看见”到”能拦住”

这场演讲里最有分量的论点，是”治理必须超越仪表盘”（control beyond dashboards）。Marietti 认为，很多公司以为装了个看板、能看见 token 花在哪就算治理了，但真正的治理是执行控制：拦住不安全的流量、管理 token 峰值、路由模型、治理机器身份。看板只能告诉你出了事，控制塔要能在事发生之前把它挡下来。这也是他把”97.8% 请求流向第三方专有 API、不到 1% 有专属治理”称为定时炸弹的原因——用量在爆炸，而治理几乎不存在，两条曲线越拉越远。

Kong 自己公布的生产数据为这套叙事提供了背景：按 Kong AI Gateway 匿名元数据，年化的 token run rate 约 32 万亿，同比增长 30 倍；过去九个月企业 AI 流量占平台总流量的比例涨了 7 倍；平均每次 API 请求携带 7087 个 token；运行 AI 的组织数量一年增长约 30 倍；62% 的组织同时跑两个以上模型，20% 跑六个以上，有一家客户代理了 602 个不同的模型标识。模型份额的迁移速度快得惊人——2026 年 7 月，Anthropic Claude 占归因请求量 49.9%，OpenAI GPT 占 46.4%，而 6 月还是 56% 对 39%。这些数字共同指向一个结论：企业早就不是”用一个模型”了，多模型、跨基础设施的复杂路由已经是常态，而这正是治理最难的地方。

## 开放权重正在迁移，”战略可移植”为什么重要

演讲章节里有一个专门的时间点讲”开放权重模型的迁移”（open-weight model shift）。这件事和 Kong 强调的”战略可移植性”是同一枚硬币的两面。Marietti 在 10 月接受 MTS 播客采访时给出过一个更激进的口径：约三分之一的模型使用已经是开放权重模型，token 规模走向”千万亿”（quadrillion）级，95% 的企业工作尚未被智能体化。他甚至把”每家公司都会变成 neolab”当作一个判断——当模型选择变得如此频繁、如此容易被替换，把治理层绑定到任何一家模型厂商身上都是危险的。企业需要的是一套能横跨专有模型和开放权重、横跨公有云和本地部署、且始终一致的控制平面。Kong 押注的就是这层”不随底层变化而重建”的治理抽象：模型可以换，云可以换，但连接和治理的智慧留在原地。

这也是为什么他把 Kong 的路线图描述成”通用数字铁路”，而不是一堆彼此割裂的网关产品。铁路的价值不在于某一列火车跑得多快，而在于所有车都在同一套信号和调度系统下运行。对企业而言，这套系统带来的直接好处是：当 Claude 和 GPT 的市场份额一个月内就能互换位次、当一家客户能在生产环境里代理 602 个模型标识时，你不需要为每次模型换代重写治理逻辑。用他的话说，从原子层面看，搬动一个 API 请求和搬动一个 token 差别没那么大——真正稀缺的是那套能把它们统一管起来的架构。

![](https://aicrunchx.com/cn/wp-content/uploads/2026/12/kong-ai-connectivity-keynote-slide.jpg)
Kong 的演讲题图：No AI without APIs——API 是 AI 的底座
## 六段连接旅程：Konnect 路线图怎么铺

Kong 公布的 Konnect 路线图，是围绕智能体的”六段连接旅程”来组织的，每一段对应一个能力。第一段是”被触发”（React）：Webhook Engine 让支付失败、工单开启这类外部事件去触发智能体，并纳入同一套治理，目前私有 Beta。第二段是”被发现”（Discover）：Agent & MCP Registry 给智能体一份可发现、已授权订阅的 MCP、工具、模型和智能体清单，面向人类的 Konnect Catalog 已 GA。第三段是”拿到凭证”（Get credentialed）：Token Vault 让 Kong 成为智能体凭据的经纪人，智能体”从不接触凭据”就能访问系统，即将推出。

后三段分别是”消费上下文”（Consume context）：Context Mesh 基于 code mode 把现有 API 生成成本、性能、质量优化过的 MCP Server，已 GA；”自付成本”（Pay for itself）：AI Cost Management 把价格、归属、预算、控制和支出优化串起来，还能对财务证明 ROI，早期可用；”被理解”（Be understood）：Advanced AI Observability 端到端追踪每一轮对话、工具调用和策略决策，含每一跳的成本与延迟，早期可用。这六段拼起来，就是 Marietti 说的”每个智能体都有一段连接旅程”——它要被调用、拿到工具数据和智能、获得正确凭证、并被端到端治理和观测。

## 同场还有两个发布，但别混为一谈

需要厘清的是，这场 CEO keynote 本身讲的是平台演进和 Konnect 的治理路线图，并不是新产品 Volcano 的发布场。同场首日，Kong CTO 兼联合创始人 Marco Palladino 发布了 Volcano——一个面向大规模构建 AI 智能体与应用的基础设施栈，含可分支的 Postgres 数据库、持久函数、前端托管、认证、文件存储和分布式锁，可独立使用，也可与 Konnect 组合。另一条发布是 Kong AI Gateway 2.2，嵌入成本控制、支持声明式部署 MCP Server，并新增对 Microsoft Foundry、Amazon SageMaker、Kimi、Jev 等平台和模型的支持，由高级产品副总裁 Reza Shafii 讲解。把 Volcano 说成”CEO 在这场演讲里发布的”，会与原始事实不符。

## 文化转变才是真障碍：API 团队离问题最近

Marietti 在采访中被问到，从治理 API 转向治理 AI 请求，最大的障碍是什么。他的回答不是技术，而是”文化心态的转变”。因为从架构模式看，两者几乎一样：都是把东西从 A 搬到 B。MCP 工具调用和 API 请求有什么区别？token 穿过 API payload 和 API 请求有什么区别？”没有区别。技术是不同，但架构模式是一样的。”真正要变的是头衔和自我认知——”我不再是 API 平台的副总裁，我是 AI 平台或 AI 工程的副总裁。”他认为，正因如此，做了几十年 API 的团队在这场 AI 治理之战里占了天然优势：他们离问题最近，已经解决过一遍，现在只是把学到的东西再用一次。

这场峰会给出的最终判断可以浓缩成一句：企业不该在创新和管控之间二选一，也不该在灵活性和治理之间二选一。Marietti 把”AI 搬运者”当作一个职业机会来卖——他说，学会把 AI 安全、高效、经济地搬运出去，会让这群人的职业生涯”爆发”。无论你是否买账 Kong 的产品，有一点已经清楚：当 97.8% 的流量流向别处、不到 1% 的治理存在时，”连接层”确实成了 AI 基础设施里最拥挤、也最没人看守的一段铁轨。Kong 想当那个装信号灯的人。

[Agent Harness](https://aicrunchx.com/cn/archives/category/agent-harness) [Amazon](https://aicrunchx.com/cn/archives/tag/amazon)、 [Anthropic](https://aicrunchx.com/cn/archives/tag/anthropic)、 [Augusto Marietti](https://aicrunchx.com/cn/archives/tag/augusto-marietti)、 [Google](https://aicrunchx.com/cn/archives/tag/google)、 [Kong](https://aicrunchx.com/cn/archives/tag/kong)、 [Marco Palladino](https://aicrunchx.com/cn/archives/tag/marco-palladino)、 [Microsoft](https://aicrunchx.com/cn/archives/tag/microsoft)、 [OpenAI](https://aicrunchx.com/cn/archives/tag/openai)、 [Reza Shafii](https://aicrunchx.com/cn/archives/tag/reza-shafii)、 [Salesforce](https://aicrunchx.com/cn/archives/tag/salesforce)[多智能体评测：复杂度和风险一起指数级上升](https://aicrunchx.com/cn/archives/6937)

[「冲突不在代码在意图」：Tessl论并发交付](https://aicrunchx.com/cn/archives/6951)

### 发表评论

## 近期文章

- [「品味才是稀缺品」：HashiCorp联创谈判断力](https://aicrunchx.com/cn/archives/6953)
- [「数据是算力乘数」：Datology的反数据墙论](https://aicrunchx.com/cn/archives/6952)
- [「冲突不在代码在意图」：Tessl论并发交付](https://aicrunchx.com/cn/archives/6951)
- [「AI治理是定时炸弹」：Kong CEO谈连接层](https://aicrunchx.com/cn/archives/6950)
- [多智能体评测：复杂度和风险一起指数级上升](https://aicrunchx.com/cn/archives/6937)

## 近期评论

您尚未收到任何评论。

---
原文链接：https://aicrunchx.com/cn/archives/6950
