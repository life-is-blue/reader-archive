---
id: "RAW_9cc5a2e5b5"
title: "Pinterest 重建 Guardian 滥用检测平台，将索引数据规模从 20K 列缩减至 1K 列"
url: "https://www.infoq.com/news/2026/12/pinterest-guardian-v2-abuse/"
source: "InfoQ"
category: "Programming_Technology"
type: "ARTICLE"
published_at: "2026-12-21T22:36:00.000Z"
score: 89
read_time_min: 2
---

# Pinterest 重建 Guardian 滥用检测平台，将索引数据规模从 20K 列缩减至 1K 列

> Pinterest 将 Guardian 的交互分析、实时处理和历史回放拆分执行。按 Pinterest 工程团队披露，索引数据的有效列规模从 20K 减至 1K，部分特征发现查询降到亚秒级。

## 核心要点

- **Guardian V2 将工作负载拆分为分析、持续事件处理和历史回放各自独立的执行路径**：这种模块化架构通过隔离查询和索引故障，避免其影响滥用调查，从而提升可扩展性和可靠性，同时借助 GSQL V2 保持统一工作流。
- **平台使用 StarRocks、FlinkSQL 和 Apache Iceberg 优化不同类型的工作负载**：StarRocks 负责交互式分析，实现亚秒级查询延迟；FlinkSQL 通过 Unified Driver 处理持续的操作评估；基于 Iceberg 的数据集则支持使用相同执行模型回放 30 天历史数据。
- **基于 Java 和 ANTLR4 的翻译服务可将 GSQL 查询转换为特定后端的 SQL**：这让分析人员无需切换工具，也无需针对不同执行引擎编写查询，就能调查模式并将检测逻辑投入实际运行。
- **拆分和剪枝数据流可降低数据稀疏性及下游处理开销**：增强后的事件先进入统一数据流，再按事件类型拆分为更精简的数据流，使处理任务只需消费相关事件。

## 正文

Pinterest has rebuilt [Guardian, its real-time abuse detection platform](https://medium.com/pinterest-engineering/rebuilding-guardian-how-pinterest-upgraded-its-real-time-abuse-platform-to-modern-infrastructure-56e45ee8f471), replacing a monolithic architecture with independent execution paths for analytics, continuous event processing, and historical replay. Built on StarRocks, Apache Flink and Apache Iceberg, the redesign reduces the effective column scale of indexed datasets from 20K&nbsp;to 1K&nbsp;and brings selected feature-discovery queries down to sub-second latency.

Guardian enables Pinterest's Trust & Safety teams to detect suspicious activity in real-time event streams and translate findings into signals, policies, and downstream actions. The platform supports spam and fraud prevention, account takeover detection, and unsafe content enforcement.

Previously, Guardian combined interactive queries, continuous event processing, and historical backfills in one core. This made workloads difficult to scale independently, while query and indexing failures disrupted investigations and abuse evaluations. Its legacy asynchronous database had also grown to hundreds of terabytes outside standard data governance processes.

![](https://imgopt.infoq.com/fit-in/3000x4000/filters:quality(85)/filters:no_upscale()/news/2026/12/pinterest-guardian-v2-abuse/en/resources/1pininterestabusev2-1795841127810.jpeg)

Guardian V2 Modular platform architecture (Source: [Pinterest Engineering Blog](https://medium.com/pinterest-engineering/rebuilding-guardian-how-pinterest-upgraded-its-real-time-abuse-platform-to-modern-infrastructure-56e45ee8f471))

Guardian V2 separates these workloads while retaining a unified query-to-action workflow through GSQL V2. A Java-based translation service using [ANTLR4](https://en.wikipedia.org/wiki/ANTLR#ANTLR_4) converts GSQL queries into backend-specific SQL, routing analytics to StarRocks and continuous processing to [FlinkSQL](https://en.wikipedia.org/wiki/Apache_Flink). This allows analysts to investigate suspicious patterns and operationalize detection logic without switching tools or writing queries for different execution engines.

The redesign also introduces stream splitting and pruning to reduce data sparsity and downstream processing overhead. Enriched events enter a unified stream before being divided into narrower event-family streams and specialized substreams for high-volume domains, allowing processing jobs to consume only relevant events.

The engineering team describes the architectural principle behind this change:

> Instead of pushing that complexity into every analytics query and every downstream processing job, Guardian V2 handles it once in the shared data plane.

For interactive analytics, Guardian V2 uses[StarRocks](https://www.starrocks.io/), a distributed SQL engine. Its implementation combines duplicate-key tables, optimized sort keys, partitioning and bucketing with Bloom filter indexes on selected columns. Pinterest reports that feature-discovery queries that previously took several seconds now execute in under a second in some cases.

Continuous action evaluation runs on FlinkSQL through Pinterest's Flink Unified Driver, which provides a common execution foundation for SQL applications. Actions use SQL templates to select qualifying events and write them to downstream sinks, reducing duplicated processing logic.

Historical replay uses[Apache Iceberg](https://iceberg.apache.org/)-backed datasets populated through Pinterest's Voracity V2 ingestion pipeline, which ingests Kafka events in near real time. The same FlinkSQL execution model supports live processing and replay against up to 30 days of historical data. Rewind jobs can also be automatically deployed against these datasets.

The engineers describe another architectural change in how replay fits into the platform:

> Replay was no longer treated as a special-case extension of the live system, but as a first-class part of the platform.

Guardian V2 establishes a common execution foundation for live enforcement and historical reprocessing while aligning the platform with Pinterest's broader data infrastructure. The team plans to focus on safer schema evolution, richer monitoring, and more advanced evaluation capabilities.

---
原文链接：https://www.infoq.com/news/2026/12/pinterest-guardian-v2-abuse/
