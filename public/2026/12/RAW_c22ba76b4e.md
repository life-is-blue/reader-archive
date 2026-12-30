---
id: "RAW_c22ba76b4e"
title: "Cloudflare 为 Workers 和 Durable Objects 推出支出限额"
url: "https://www.infoq.com/news/2026/12/cloudflare-spending-limits/"
source: "InfoQ"
category: "Programming_Technology"
type: "ARTICLE"
published_at: "2026-12-19T18:29:00.000Z"
score: 87
read_time_min: 3
---

# Cloudflare 为 Workers 和 Durable Objects 推出支出限额

> Cloudflare 推出一项支出管理功能测试版，客户可为 Workers 和 Durable Objects 设置限额，达到上限时系统会自动暂停计费用量。

## 核心要点

- **可为 Workers 和 Durable Objects 设置支出限额，以自动暂停计费活动。**：客户可以设置上限并接收提醒；达到上限后，Cloudflare 会阻止该产品新增的计费调用，同时保持非计费服务运行，从而控制成本而不中断服务。
- **两阶段计量流水线会将用量事件汇总为一分钟和五分钟的测量数据。**：系统会在接近源头的位置收集原始事件，包括请求、CPU 时间、执行时长和存储操作，并对其进行汇总，从而减轻计费引擎的负载，并高效执行限额。
- **达到支出上限时，系统只会阻止受影响产品的计费调用。**：限额按产品分别执行，因此静态资源交付等其他服务仍可正常运行。用户也可以手动调整或移除限额，或者等待下一个计费周期。
- **未来计划将支出控制扩展至完整应用和 AI 智能体。**：通过标记请求并追踪计算、存储、数据库和 AI 服务的资源使用情况，Cloudflare 计划支持按应用设置预算，并允许选择性暂停智能体任务。

## 正文

[Cloudflare has recently introduced Spend Management in beta](https://blog.cloudflare.com/spend-management/), allowing pay-as-you-go customers to set spending limits and receive alerts when usage approaches predefined thresholds. Initially available for Workers and Durable Objects, the feature can automatically pause billable activity once a limit is reached, helping prevent unexpected costs.

When a spending cap is reached, Cloudflare blocks new billable invocations for the affected product, while non-billable services, such as static asset delivery, continue operating. Service can be restored by increasing the spending limit, disabling or deleting the policy, or waiting until the next billing cycle. Celso Martinho, Sid Chatterjee, Brendan Irvine-Broque, Zunayed Ali, and André Cruz explain how the feature was implemented:

> Each invocation produces usage measurements: requests, CPU time, execution duration, or storage operations, depending on the product. But transporting and processing this volume of raw data all the way from the sources down to the rating engine would not scale or be efficient. So what we do is we collect and aggregate the measurements as close to the source as possible using a two-stage metering pipeline that combines events into usage aggregates, so the engine sees accumulated usage rather than having to process all the events one by one.

Cloudflare processes usage data through a two-stage aggregation pipeline. The first stage converts raw events into typically one-minute usage measurements, while the second merges them into five-minute aggregates and archives the results for analytics and reconciliation. This reduces the volume of data sent to the Usage Engine for spend calculations and enforcement.

*
![](https://imgopt.infoq.com/fit-in/3000x4000/filters:quality(85)/filters:no_upscale()/news/2026/12/cloudflare-spending-limits/en/resources/1cloudflare-spending-limits-1-1795210570210.jpg)
*

*Source: Cloudflare blog*

In a [popular Reddit thread](https://www.reddit.com/r/CloudFlare/comments/1xv94ef/introducing_spend_management_spending_limits_and/), reactions were overwhelmingly positive, with developers welcoming spending caps as a way to address a long-standing concern: unexpected bills caused by runaway usage or bot attacks. Reddit user *Mallissin* [comments](https://www.reddit.com/r/CloudFlare/s/rbgpRSGKbc):

> Thank you for doing this. I might be able to sleep at night now.

User *DazzlingRecover5037* warns:

> It's per product, and the beta covers Workers and Durable Objects only (...) Spend shows up with a lag of up to about 10 minutes and enforcement is asynchronous, so a fast attack can run past the number before the block lands. Set the cap with some headroom below what you can actually afford.

![](https://imgopt.infoq.com/fit-in/3000x4000/filters:quality(85)/filters:no_upscale()/news/2026/12/cloudflare-spending-limits/en/resources/1cloudflare-spending-limits-2-1795210599411.jpg)

*Source: Cloudflare blog*

Martinho, Chatterjee, Irvine-Broque, Ali, and Cruz add:

> While near real time under 10 minutes is a great benchmark, we’re not satisfied with it, and being the stubborn engineers we are, we have pretty good ideas on how to reduce that time even further. Expect us to shorten the gap between measurement and enforcement over time, hopefully to under a minute.

Cloudflare is not the only provider working on better spending limits, with AWS recently introducing [project-level Spend Limits](https://aws.amazon.com/blogs/aws/aws-reimagines-the-getting-started-experience/) that automatically pause resources when predefined spending thresholds are reached. In [an article on Substack](https://windflash.substack.com/p/a-spending-cap-is-also-an-outage), Jason Guo reminds readers that a spending cap can also become an outage policy:

> Choosing a limit also means choosing when services may stop working. That decision deserves more attention when several small products share one account. The experiment you can happily pause may depend on the same infrastructure product as an app your customers need.

According to [Cloudflare documentation](https://developers.cloudflare.com/billing/manage/spend-management/), limits can currently be configured through the dashboard, CLI, or REST API, but only for Workers and Durable Objects. Cloudflare plans to extend these controls to additional products, but has not provided firm deadlines or further details.

Going forward, Cloudflare plans to extend spending controls to entire applications and AI agents. By tagging agent requests and tracking their resource consumption across compute, storage, databases, and AI services, the company aims to support application-level budgets and allow specific applications or agent tasks to be paused without affecting other workloads.

---
原文链接：https://www.infoq.com/news/2026/12/cloudflare-spending-limits/
