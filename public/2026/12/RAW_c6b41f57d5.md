---
id: "RAW_c6b41f57d5"
title: "AWS MLA-C02 将于 2027 年 1 月 14 日正式发布：为何旧版 MLA-C01 学习指南遗漏了新版 Bedrock 与智能体蓝图的一半"
url: "https://dev.to/jieying_dev/aws-mla-c02-hits-ga-january-14-2027-why-older-mla-c01-study-guides-miss-half-the-new-bedrock--4i3o"
source: "DEV Community: machinelearning"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-21T00:48:40.000Z"
score: 85
read_time_min: 6
---

# AWS MLA-C02 将于 2027 年 1 月 14 日正式发布：为何旧版 MLA-C01 学习指南遗漏了新版 Bedrock 与智能体蓝图的一半

> 本文介绍 AWS MLA-C01 与 MLA-C02 认证的主要区别，重点说明新增的 Bedrock、RAG 和智能体工作流概念如何贯穿全部四个考试领域。

## 核心要点

- **与 MLA-C01 将这些内容孤立处理不同，MLA-C02 将 Bedrock、RAG、基础模型定制、智能体工作流和 LLMOps 护栏融入全部四个领域。**：这种跨领域整合意味着，考生必须理解这些生成式 AI 概念如何应用于数据准备、模型开发、部署和安全，而不能将它们视为独立主题。
- **AWS 基础模型适配阶梯（提示词 → RAG → 微调/LoRA → 蒸馏）为选择合适的适配层级提供了兼顾成本效益的决策框架。**：考生应选择能够满足业务约束且复杂度最低的方案：动态私有事实适合使用 RAG，而蒸馏可用于优化延迟和成本。
- **SageMaker 推理组件支持将异构容器和具有不同 GPU/CPU 资源需求的多个 LLM 部署到共享实例上。**：如果需要让不同模型独立扩缩容，这比多模型端点更合适；而 Bedrock 跨区域推理配置文件可用于处理跨区域的流量突增。
- **Bedrock 护栏通过上下文依据检查，评估回答是否得到检索段落的支持，从而防止 RAG 幻觉。**：结合 KMS 客户主密钥（CMK）、PrivateLink 和提示词缓存来使用护栏至关重要，有助于避免调用日志暴露 PII，并控制令牌成本。

## 正文

本文详细介绍 AWS Certified Machine Learning Engineer -- Associate（MLA-C01）向 MLA-C02 的转变；MLA-C02 于 2027 年 1 月 14 日正式发布。文章指出，Bedrock、RAG、基础模型定制、智能体工作流和 LLMOps 护栏现已融入全部四个领域，而不再是彼此孤立的内容。文章逐领域比较了各项内容的变化，说明每个领域都扩展纳入了生成式 AI 工程，并概述了考生必须掌握的五种关键架构模式：非结构化数据的 RAG 准备、AWS 基础模型适配阶梯、SageMaker 推理组件与多模型端点的比较、Bedrock 护栏及调用日志安全，以及服务选择速查表。文章还介绍了用于备考的免费开源工具。

---
原文链接：https://dev.to/jieying_dev/aws-mla-c02-hits-ga-january-14-2027-why-older-mla-c01-study-guides-miss-half-the-new-bedrock--4i3o
