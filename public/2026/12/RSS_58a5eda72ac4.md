---
id: "RSS_58a5eda72ac4"
title: "asgi-gzip 0.4"
url: "https://simonwillison.net/2026/Dec/22/asgi-gzip/"
source: "Simon Willison's Weblog"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-22T23:49:26.000Z"
score: 0
read_time_min: 1
---

# asgi-gzip 0.4

> Release: asgi-gzip 0.4 My asgi-gzip library imitates gzip compression support from Starlette using a scraping technique to alert me to changes in that library. This release catches up to Starlette's m

## 正文

**Release:** [asgi-gzip 0.4](https://github.com/simonw/asgi-gzip/releases/tag/0.4)

        My [asgi-gzip](https://github.com/simonw/asgi-gzip) library imitates gzip compression support from Starlette using [a scraping technique](https://simonwillison.net/2022/Apr/28/issue-on-changes/) to alert me to changes in that library.

This release catches up to [Starlette's most recent implementation](https://github.com/simonw/asgi-gzip/issues/9), including running compression tasks for large responses in a thread (except for in Pyodide, since that platform doesn't support additional threads).

        Tags: [starlette](https://simonwillison.net/tags/starlette), [gzip](https://simonwillison.net/tags/gzip), [asgi](https://simonwillison.net/tags/asgi), [pyodide](https://simonwillison.net/tags/pyodide)

---
原文链接：https://simonwillison.net/2026/Dec/22/asgi-gzip/
