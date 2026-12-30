# Reader Cold Archive

> **Reader** 热冷分层架构的 **冷层（Cold Tier）Markdown 知识归档仓**。  
> 每日自动从 [pipeline.cloud.run](https://pipeline.cloud.run)（Firestore Enterprise `reader-db` 热层）增量拉取最新清洗的公共精选文章，按 `public/YYYY/MM/` 沉淀为带 YAML Frontmatter 的洁净 Markdown。

## 为什么独立冷仓？

- **代码与数据彻底解耦**：主代码仓 [`life-is-blue/reader`](https://github.com/life-is-blue/reader) 永远保持轻盈（< 5 MB），零 Git 历史膨胀。
- **人类可读 + Obsidian 原生兼容**：每篇归档文件仅 ~3–6 KB，包含标题、来源、分类、AI 评分、一句话摘要、核心要点、洁净正文与原文链接，直接克隆即可在 Obsidian / VS Code / GitHub 网页版流畅检索阅读。
- **零容量焦虑 & 零平台锁定**：Firestore 热层仅保留最新 1,500 篇热文，冷文永久留存于本仓；任何时刻均可从本仓完整重建热库。

## 目录结构

```text
├── public/YYYY/MM/         # 按年月归档的洁净 Markdown 文章 + 每月 README 导航表
├── state/cursor.json       # 增量同步水位游标 (cursorTs, cursorId)
├── ARCHIVE_INDEX.md        # 全站按月汇总导航索引
├── scripts/sync-from-reader.mjs
└── .github/workflows/daily-archive.yml
```
