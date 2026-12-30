---
id: "RSS_d86c2dac6e30"
title: "The <datasette-lite> Web Component (Datasette Advent Day 20)"
url: "https://simonwillison.net/2026/Dec/20/datasette-lite-web-component/"
source: "Simon Willison's Weblog"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-20T22:50:17.000Z"
score: 0
read_time_min: 2
---

# The <datasette-lite> Web Component (Datasette Advent Day 20)

> The &lt;datasette-lite&gt; Web Component (Datasette Advent Day 20) Datasette Lite runs Datasette entirely in your web browser using Pyodide and WebAssembly - see this previous video for more on how th

## 正文

**[The <datasette-lite> Web Component (Datasette Advent Day 20)](https://datasette.io/videos/day-20-datasette-lite-web-component)**

[Datasette Lite](https://lite.datasette.io/) runs Datasette entirely in your web browser using Pyodide and WebAssembly - see [this previous video](https://datasette.io/videos/day-4-datasette-lite) for more on how that works.

Until recently, self-hosting Datasette Lite on your own site has been an undocumented and convoluted process. I've just released a [datasette-lite npm package](https://www.npmjs.com/package/datasette-lite) which turns Datasette Lite into a reusable Web Component - something you can install with `npm` or load directly from a CDN.

The new [Datasette Lite Web Component configuration tool](https://lite.datasette.io/npm/) provides a UI for configuring Datasette Lite plus copy-paste HTML you can drop into any application to load it from [UNPKG](https://unpkg.com) and display your own data.

    Tags: [youtube](https://simonwillison.net/tags/youtube), [datasette](https://simonwillison.net/tags/datasette), [web-components](https://simonwillison.net/tags/web-components), [datasette-lite](https://simonwillison.net/tags/datasette-lite)

---
原文链接：https://simonwillison.net/2026/Dec/20/datasette-lite-web-component/
