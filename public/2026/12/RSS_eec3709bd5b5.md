---
id: "RSS_eec3709bd5b5"
title: "My honest Opus 5.6 and Sonnet 5.6 review"
url: "https://www.lennysnewsletter.com/p/opus-56-sonnet-great-code-bad-ideas"
source: "Lenny's Newsletter"
category: "Product_Development"
type: "ARTICLE"
published_at: "2026-12-21T20:38:06.000Z"
score: 0
read_time_min: 11
---

# My honest Opus 5.6 and Sonnet 5.6 review

> Anthropic just dropped Claude Opus 5.6 and Sonnet 5.6 , and I spent a week testing both on real business work, side projects, and holiday demos. Opus 5.6 is super spiky: it basically one-shot my own D

## 正文

Anthropic just dropped **Claude Opus 5.6** and **Sonnet 5.6**, and I spent a week testing both on real business work, side projects, and holiday demos. Opus 5.6 is super spiky: it basically one-shot my own Devin clone on Vercel Sandbox ($0.14 a run) and ran autonomously for 12 hours, yet rewrote 27 courses before checking in. Meanwhile, Sonnet 5.6 took over much of my everyday Opus work at half the price. I break down every win, flop, and prompting fix.

**Listen or watch on [YouTube](https://youtu.be/7ID1BI4H1wM), [Spotify](https://open.spotify.com/episode/4YjP13Me02Q5GZaS79jwHz?si=vsWpn9K1RQqZiiSBf5Wa0g), or [Apple Podcasts](https://podcasts.apple.com/us/podcast/how-i-ai/id1809663079)**

### What you’ll learn:

- Why Opus 5.6 feels ambitious and spiky, while Sonnet 5.6 wins on clear, repeatable jobs at half the price
- How the gap between engineering speed and product taste shows up in both models
- Side-project demos: a $0.14/run Devin clone (Shopfloor), a local session orchestrator (Homeroom), and holiday 3D games
- Real production work across ChatPRD billing fixes, a Mac port of typed.page, and an overnight AI platform build
- Where each model breaks down, plus the prompting fixes that work (including a 12-hour, $15-cap overnight prompt)
- How both models fit alongside GPT-6.3 Astra and Gemini 4 Neon, plus pricing and the 2x usage promo through January 3

### Brought to you by:

![](https://substackcdn.com/image/fetch/$s_!sRiY!,w_1456,c_limit,f_auto,q_auto:good,fl_progressive:steep/https%3A%2F%2Fsubstack-post-media.s3.amazonaws.com%2Fpublic%2Fimages%2Fb679260b-b85c-4867-b301-dd231876cc35_1600x114.png)

**[Exa](https://exa.ai/howiai)**—Search engine built for AI agents

**[GiveDirectly](https://givedirectly.org/howiai)**—Send cash to the world’s poorest

### In this episode, we cover:

([00:00](https://www.youtube.com/watch?v=7ID1BI4H1wM&pp=0gcJCWYAwfN6Pr3D)) Opus 5.6 & Sonnet 5.6

([01:16](https://www.youtube.com/watch?v=7ID1BI4H1wM&t=76s)) Sponsor: Exa

([02:14](https://www.youtube.com/watch?v=7ID1BI4H1wM&t=134s)) The short verdict & the taste gap

([04:26](https://www.youtube.com/watch?v=7ID1BI4H1wM&t=266s&pp=0gcJCWYAwfN6Pr3D)) What I gave each model

([05:12](https://www.youtube.com/watch?v=7ID1BI4H1wM&t=312s)) Benchmarks, 3D CAD & Anthropic safeguards

([06:59](https://www.youtube.com/watch?v=7ID1BI4H1wM&t=419s)) Opus 5.6 review: spikiest model yet

([09:05](https://www.youtube.com/watch?v=7ID1BI4H1wM&t=545s)) Demo: my own Devin (Shopfloor)

([12:55](https://www.youtube.com/watch?v=7ID1BI4H1wM&t=775s)) Demo: Homeroom (local agent orchestrator)

([16:06](https://www.youtube.com/watch?v=7ID1BI4H1wM&t=966s)) Demo: Santa live 3D mission control

([18:15](https://www.youtube.com/watch?v=7ID1BI4H1wM&t=1095s)) Sponsor: GiveDirectly

([19:27](https://www.youtube.com/watch?v=7ID1BI4H1wM&t=1167s)) Demo: Ice & Dust 3D racing

([20:31](https://www.youtube.com/watch?v=7ID1BI4H1wM&t=1231s)) Demo: Ninety North & World of Wrapcraft

([25:43](https://www.youtube.com/watch?v=7ID1BI4H1wM&t=1543s&pp=0gcJCWYAwfN6Pr3D)) Opus wrap-up: billing, typed.page Mac & AI platform

([28:07](https://www.youtube.com/watch?v=7ID1BI4H1wM&t=1687s)) ChatPRD redesign, good snow vs. bad fire & rejections

([31:31](https://www.youtube.com/watch?v=7ID1BI4H1wM&t=1891s)) Sonnet 5.6 review: tactical workhorse

([35:00](https://www.youtube.com/watch?v=7ID1BI4H1wM&t=2100s&pp=0gcJCWYAwfN6Pr3D)) Prompting playbook & overnight budget strategy

([37:15](https://www.youtube.com/watch?v=7ID1BI4H1wM&t=2235s&pp=0gcJCWYAwfN6Pr3D)) Which model to use, pricing & 2x usage bonus

([39:27](https://www.youtube.com/watch?v=7ID1BI4H1wM&t=2367s)) One more thing: Claude 3D Builds & outro

([41:20](https://www.youtube.com/watch?v=7ID1BI4H1wM&t=2480s)) Subscribe to How I AI

### Public demos built in this episode:

• Santa’s Midnight Route (live 3D Santa tracker with satellites, flights, and city trivia): [https://santa-midnight-route.vercel.app/](https://santa-midnight-route.vercel.app/)

• typed.page (3D typewriter writing app with letter sending): [https://typed.page/](https://typed.page/)

• World of Wrapcraft (North Pole co-op RPG, Claude artifact): [https://claude.ai/artifact/NvzLa3GUU8ypym2zpsfihy](https://claude.ai/artifact/NvzLa3GUU8ypym2zpsfihy)

• Ninety North (live isometric North Pole village, Claude artifact): [https://claude.ai/artifact/Y7dmRLJcs1tS1N7k4SgYcb](https://claude.ai/artifact/Y7dmRLJcs1tS1N7k4SgYcb)

• Ice and Dust Racing (3D racing game with car painting and custom tracks, Claude artifact): [https://claude.ai/artifact/VAQUqG3V3KNbwugRPRb9ST](https://claude.ai/artifact/VAQUqG3V3KNbwugRPRb9ST)

### Tools referenced:

• Claude Opus 5.6 & Claude Sonnet 5.6: [https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6)

• Claude Opus 5.6 & Sonnet 5.6 system card (safeguards & evals): [https://www.anthropic.com/document/claude-opus-5-6-sonnet-5-6-system-card](https://www.anthropic.com/document/claude-opus-5-6-sonnet-5-6-system-card)

• Claude (web app & 3D Builds): [https://claude.ai/](https://claude.ai/)

• Claude Code: [https://claude.ai/code](https://claude.ai/code)

• OpenAI GPT-6.3 Astra: [https://openai.com/index/introducing-gpt-6-3-astra/](https://openai.com/index/introducing-gpt-6-3-astra/)

• OpenAI Codex: [https://openai.com/codex/](https://openai.com/codex/)

• Google Gemini 4 Neon: [https://aistudio.google.com/docs/models/gemini-4-neon](https://aistudio.google.com/docs/models/gemini-4-neon)

• Vercel Sandbox: [https://vercel.com/docs/sandbox](https://vercel.com/docs/sandbox)

• Devin (Cognition): [https://devin.ai/](https://devin.ai/)

### Other references:

• Small SF by Ari Dutilh (inspiration for Ninety North): [https://smallsf.com/](https://smallsf.com/)

• LOG OFF (Claire’s cozy ambient YouTube channel): [https://www.youtube.com/@logoffstudios](https://www.youtube.com/@logoffstudios)

• Previous How I AI episode - I Hated GPT-6.2. GPT-6.3 Astra Changed My Mind.: [https://www.youtube.com/watch?v=L5Hz5RimWWY](https://www.youtube.com/watch?v=L5Hz5RimWWY)

• Previous How I AI episode - Gemini 4 Neon beat GPT-6.2 and Claude in my 25-task AI benchmark: [https://www.youtube.com/watch?v=HnUtw3IWT3k](https://www.youtube.com/watch?v=HnUtw3IWT3k)

• Previous How I AI episode - 5 AI video workflows I actually use: [https://www.youtube.com/watch?v=7DID1W1d7Pc](https://www.youtube.com/watch?v=7DID1W1d7Pc)

### Where to find Claire Vo:

ChatPRD: [https://www.chatprd.ai/](https://www.chatprd.ai/)

Website: [https://clairevo.com/](https://clairevo.com/)

LinkedIn: [https://www.linkedin.com/in/clairevo/](https://www.linkedin.com/in/clairevo/)

X: [https://x.com/clairevo](https://x.com/clairevo)

Production and marketing by [https://penname.co/](https://penname.co/). For inquiries about sponsoring the podcast, email jordan@penname.co.

---
原文链接：https://www.lennysnewsletter.com/p/opus-56-sonnet-great-code-bad-ideas
