---
id: "RAW_0b86aec620"
title: "groundcover 推出面向值班工程师和 AI 智能体的 Investigations"
url: "https://www.infoq.com/news/2026/12/groundcover-investigations/"
source: "InfoQ"
category: "Programming_Technology"
type: "ARTICLE"
published_at: "2026-12-22T06:12:00.000Z"
score: 86
read_time_min: 2
---

# groundcover 推出面向值班工程师和 AI 智能体的 Investigations

> groundcover 推出 Investigations，这是一个协作工作区，值班工程师和 AI 智能体可利用遥测数据和 LLM 审核，共同开展基于证据的生产事故根因分析。

## 核心要点

- **Investigations 提供协作工作区，让工程师和 AI 智能体共同利用生产遥测数据开展根因分析。**：该系统将自动生成假设与 LLM 审核相结合，工程师可以实时查看、调整并验证 AI 驱动的调查，同时保留完整的审计记录。
- **调查智能体会构建假设树并查询多个数据源，审核 LLM 则会在关闭任何假设前根据证据验证相关主张。**：这种双智能体模式确保拟议结论有证据支撑：只有审核智能体有权关闭假设，同时工程师仍可手动介入。
- **外部 AI 智能体可通过模型上下文协议（MCP）服务器接入，在统一的审核机制下贡献各自的调查发现，扩展调查范围。**：这种互操作性让 Claude Code 和 Codex 等工具也能参与调查，所有贡献都会被一致地追踪和审核，从而支持多智能体协作调查。

## 正文

groundcover 宣布推出 Investigations，这是一个供值班工程师和 AI 智能体协作响应生产事故的共享工作区。该系统配备调查智能体，可将初始问题转化为假设树，并查询日志、指标、追踪数据和 Kubernetes 数据，同时记录证据。审核 LLM 会审查拟议的评估，确保相关主张有调查结果作为依据后，才关闭假设。工程师可以实时查看进展、调整调查方向并补充调查发现。Claude Code 和 Codex 等外部智能体可通过模型上下文协议（MCP）参与。该平台会在 Slack 讨论串中发布更新，并保留完整的审计记录。Investigations 在客户控制的云环境（BYOC）中运行，遥测数据留在本地。该功能目前以 Beta 版提供，需管理员启用。

---
原文链接：https://www.infoq.com/news/2026/12/groundcover-investigations/
