---
id: "RSS_d7fda5e9a1d6"
title: "Fetching and streaming user-provided URLs with safehttpx"
url: "https://simonwillison.net/2026/Dec/21/safehttpx-evaluation/"
source: "Simon Willison's Weblog"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-21T04:55:00.000Z"
score: 0
read_time_min: 2
---

# Fetching and streaming user-provided URLs with safehttpx

> Research: Fetching and streaming user-provided URLs with safehttpx Making user-initiated HTTP requests from inside a web application is a surprisingly gnarly problem. You need to consider attacks like

## 正文

**Research:** [Fetching and streaming user-provided URLs with safehttpx](https://github.com/simonw/research/tree/main/safehttpx-evaluation#readme)

        Making user-initiated HTTP requests from inside a web application is a surprisingly gnarly problem.

You need to consider attacks like [Server-side request forgery](https://en.wikipedia.org/wiki/Server-side_request_forgery), where an attacker uses your server to proxy access to something they could not otherwise access, such as the AWS EC2 `http://169.254.169.254/latest/meta-data/` endpoint.

You need protection against maliciously large responses, or tarpit URLs that tie up your client by trickling back content at a deliberately slow speed.

You need to watch out for [DNS rebinding attacks](https://en.wikipedia.org/wiki/DNS_rebinding), where you resolve DNS from an attacker's server which then switches the response to something malicious in between your initial check and your final response.

I went looking for a Python library for this and found [safehttpx](https://github.com/gradio-app/safehttpx), recently reworked on top of [httpx2](https://github.com/pydantic/httpx2) by Gradio. Here's a research report where I had Codex + GPT-6.3 Astra evaluate the library for me.

        Tags: [sandboxing](https://simonwillison.net/tags/sandboxing), [python](https://simonwillison.net/tags/python), [httpx](https://simonwillison.net/tags/httpx)

---
原文链接：https://simonwillison.net/2026/Dec/21/safehttpx-evaluation/
