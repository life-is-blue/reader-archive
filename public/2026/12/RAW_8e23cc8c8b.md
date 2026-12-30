---
id: "RAW_8e23cc8c8b"
title: "pixelart.studio · 像素艺术工具框架"
url: "https://pixelart.studio/"
source: "Hacker News"
category: "Programming_Technology"
type: "ARTICLE"
published_at: "2026-12-25T19:34:31.000Z"
score: 80
read_time_min: 1
---

# pixelart.studio · 像素艺术工具框架

> 本文介绍了一款免费开源的 MCP 工具框架，可让 AI 工具从 pixelart.studio 获取像素艺术资源。

## 核心要点

- **文章介绍了一款参考工具，可让 AI 查询像素艺术构建代码和制作方案。**：文章展示了 AI 如何查询 pixelart.studio 的 MCP 端点以获取制作说明，让开发者能够直接在 AI 工作流中生成像素艺术素材。
- **添加 pixelart MCP 服务器只需运行一条终端命令并通过浏览器登录。**：相关说明展示了集成过程十分简单，任何兼容 MCP 的 AI 客户端都可以连接该服务，无需复杂配置。
- **该服务免费开源，源代码也已公开发布在 GitHub 上。**：开放性鼓励社区参与贡献，也让用户能够自行查看、修改和部署这一工具框架。
- **用户可以自由阅读、修改、出售或分发使用像素艺术资源制作的游戏。**：文章指出，AI 的输出可以不受限制地用于商业用途，为创作和创业提供支持。

## 正文

## A reference book for your AI.

Your AI looks up how good pixel art is built: drawing code from our own games, recipes for whole things, and short guides. How it builds your game is up to it.

- It looks things up.
- It builds.
- You play, it mends.

## At home in a terminal?

- Claude `claude mcp add --scope user --transport http pixelart https://pixelart.studio/mcp && claude mcp login pixelart` Paste the line into a terminal. Your browser opens and you sign in.
- OpenAI `codex mcp add pixelart --url https://pixelart.studio/mcp && codex mcp login pixelart` Paste the line into a terminal. Your browser opens and you sign in.
- Other `https://pixelart.studio/mcp` Add this address as a remote MCP server in your client. It signs in in your browser.

[No sign-in in your client? Use a key.](https://pixelart.studio/app/key)

## Questions

What does it cost?Nothing. It is free forever.

Whose AI writes?Yours: the one you already use.

Can I read the source?Yes. It is open source, on GitHub.

May I sell my game?Yes.

What is allowed?Everything. Use it, change it, pass it on, sell it.

---
原文链接：https://pixelart.studio/
