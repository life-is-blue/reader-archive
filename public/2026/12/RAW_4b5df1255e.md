---
id: "RAW_4b5df1255e"
title: "Uber 自动化生产环境故障切换测试，增强服务韧性"
url: "https://www.infoq.com/news/2026/12/uber-failover-testing/"
source: "InfoQ"
category: "Programming_Technology"
type: "ARTICLE"
published_at: "2026-12-28T20:00:00.000Z"
score: 86
read_time_min: 4
---

# Uber 自动化生产环境故障切换测试，增强服务韧性

> Uber 构建了 Muttloader，通过将实时流量转移到健康实例上，持续测试生产环境中的故障切换，从而无需大规模演练即可自动、可量化地验证系统韧性。

## 核心要点

- **Muttloader 通过将实时流量转移到健康实例上，模拟故障切换负载，自动执行生产环境故障切换测试。**：它使用服务网格负载均衡器将流量集中到剩余实例，重现故障切换时出现的流量集中情况，从而在真实环境中验证服务韧性。
- **PID 控制器会在可配置的时间段内维持目标 CPU 利用率负载，以暴露持续压力下出现的问题。**：控制器会逐步调整流量分布，达到并维持目标负载，确保能够捕捉短暂问题，同时监控安全阈值。
- **该平台已在近 500 项服务上执行数万次测试，在需求高峰前发现了 39 项关键服务，并在 2026 年的一次故障中防止容量过载。**：这些结果体现了该平台的可扩展性与有效性：它带来了可量化的容量节省，并减少了 Uber 各项服务对冗余计算资源的需求。
- **局限性包括有状态系统、告警噪声、硬件差异以及服务间依赖带来的挑战，这些因素都会增加测试执行的复杂度。**：这些限制使该方法难以普遍适用，也凸显了在复杂环境中开展针对性测试并持续监控的必要性。

## 正文

Uber has [developed a way to continuously test](https://www.uber.com/us/en/blog/validating-production-failovers/) whether its production services can survive regional failovers, using live traffic rather than relying solely on large-scale disaster recovery exercises or simulated workloads. Its internal platform, Muttloader, automatically shifts traffic onto a smaller number of healthy service instances to reproduce the increased load that would occur during a failover, while monitoring for signs of degradation and aborting tests when safety thresholds are breached.

The approach addresses a fundamental challenge in large distributed systems: a service may appear resilient under normal conditions but fail when traffic is concentrated onto the infrastructure that remains available.

The initiative has its roots in an incident from October 2020, when a database cluster responsible for tracking Uber Eats delivery orders failed in one of its data centre regions. Engineers redirected traffic to another region, but the remaining infrastructure could not handle the additional demand. The mitigation itself created another outage, leaving roughly half of delivery orders unassigned for hours.

The incident exposed a weakness in traditional[failover testing](https://en.wikipedia.org/wiki/Failover). Although Uber already conducted company-wide production drills, these exercises were expensive to coordinate, carried operational risks, and could not always be performed during peak traffic. A single under-provisioned service could also prevent an entire exercise from completing

Staging environments offered an alternative, but could not accurately reproduce production's changing traffic patterns, dependencies, cache behaviour and real-world request characteristics. Maintaining realistic environments across thousands of continuously evolving services would also introduce considerable cost and complexity. Uber concluded that meaningful failover validation needed to happen in production, but with much tighter controls than traditional large-scale drills.

Uber built Muttloader to automate a process previously performed manually by engineers. It uses the company's Muttley [service mesh](https://en.wikipedia.org/wiki/Service_mesh) load balancer to redirect live requests away from selected service instances, concentrating traffic on the remaining instances and recreating the conditions of a failover.

The platform has two main components: a traffic shifter and a health monitor. A [proportional-integral-derivative](https://en.wikipedia.org/wiki/PID_controller) (PID) controller progressively adjusts traffic distribution to reach a predefined load target, typically measured through CPU utilisation. It then maintains that target for a configurable period to expose issues that might only emerge under sustained pressure.

Safety is central to the design. Before a test begins, an eligibility validator checks whether the service has sufficient capacity, stable traffic, suitable topology and predictable scaling characteristics. During execution, the health monitor tracks hundreds of signals, including CPU and memory utilisation, request queue processing latency, response times and service-specific alerts.

Tests are automatically stopped when unexpected degradation occurs. Uber also introduced safeguards against problems within Muttloader itself, including staged deployments, automated validation of its control mechanisms and detection of traffic-shifting operations that fail to expire correctly.

Uber reports that Muttloader has executed tens of thousands of production load tests over five years. It currently performs approximately 2,000 tests each month across nearly 500 services, without requiring continuous human supervision.

The testing has also identified practical weaknesses before they could affect major events. In late 2025, it uncovered 39 critical services that would not have been able to handle predicted failover demand during busy holiday periods, allowing teams to address the capacity problems in advance. Uber also reports that services covered by Muttloader experienced no capacity-overload issues during a major outage in 2026.

Beyond reliability, the platform has helped improve infrastructure efficiency. Its test results feed into Uber's centralised stateless autoscaling system, allowing teams to better understand service capacity and reduce unnecessary resource buffers. Uber attributes tens of millions of dollars in compute savings to these and related optimisation initiatives, which have enabled the return of more than 125,000 CPU cores since 2025.

Uber's approach reflects a wider industry interest in continuous resilience testing. AWS, for example, [promotes chaos engineerin](https://aws.amazon.com/blogs/architecture/chaos-testing-with-aws-fault-injection-simulator-and-aws-codepipeline/)g and fault-injection experiments to validate how workloads respond to failures, unexpected load, and infrastructure disruptions. [Netflix's Chaos Monkey](https://www.infoq.com/news/2016/10/chaos-monkey-upgrade/) and broader[Simian Army](https://www.infoq.com/presentations/netflix-resiliency-failure-cloud/)initiatives helped establish the practice of deliberately testing production systems to expose weaknesses before real incidents occur.

Muttloader takes a more targeted approach, focusing specifically on whether individual services can absorb the additional load created by failover. There are still limitations. Stateful systems cannot always have traffic redistributed between instances in the same way as stateless services, while noisy alerts, hardware differences, and dependencies between services complicate test execution.

Nevertheless, Uber's experience highlights an important principle for large-scale engineering: designing for failure is not enough. Organisations must continuously prove that their systems can withstand it. By making production failover testing automated, measurable and repeatable, Uber is turning resilience from an occasional operational check into an ongoing engineering discipline.

---
原文链接：https://www.infoq.com/news/2026/12/uber-failover-testing/
