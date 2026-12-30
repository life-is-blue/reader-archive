---
id: "RAW_f9beea32ae"
title: "借助 CANOS-PST 和 CANOS-Switch 缓解电网拥堵"
url: "https://deepmind.google/blog/canos-pst-and-canos-switch-easing-power-grid-congestion/"
source: "Google DeepMind News"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-11T22:59:34.000Z"
score: 90
read_time_min: 4
---

# 借助 CANOS-PST 和 CANOS-Switch 缓解电网拥堵

> Google DeepMind 推出 CANOS-PST 和 CANOS-Switch 两种机器学习模型，通过优化潮流控制和电网拓扑，在毫秒内缓解电网拥堵，为传统且成本高昂的发电机调整提供更快速的替代方案。

## 核心要点

- **用于缓解电网拥堵的物理约束机器学习模型**：CANOS-PST 和 CANOS-Switch 将图神经网络与内嵌的可微潮流求解器结合起来，预测符合物理规律的 PST 设置和开关配置，并在毫秒内解决优化问题，而传统方法需要数小时。
- **性能显著优于传统方法**：在包含数千条线路的合成网络中，CANOS-PST 将过载减少了 31%，达到传统优化器的水平，速度快 2-3 个数量级；CANOS-Switch 将过载减少了 21%，降幅超过快速近似求解器的两倍，速度提升幅度相近。
- **具备经济与环境影响潜力**：美国每年电网拥堵成本超过 $17 billion。这些毫秒级解决方案有望降低消费者成本，并通过加快新建太阳能和风电场的筛选，推动更多可再生能源项目落地；这些项目过去可能因传统分析速度缓慢而遭到拒绝。
- **迈向现实部署的路径**：目前，这些模型分别控制 PST 和开关，但实际控制室会协调多种设备。要投入实际运行，还需要扩展模型以实现联合协调，并由领域专家进行严格的离线测试。

## 正文

Introducing two new methods that help relieve power grid congestion in milliseconds

Today, we introduce two new machine learning models, [CANOS-PST](https://arxiv.org/pdf/2612.08029) and [CANOS-Switch](https://doi.org/10.48550/arXiv.2612.11860), that could help grid operators relieve power congestion in a fraction of the time traditional tools take. By finding smarter ways to route electricity around bottlenecks, these models could support more affordable, reliable, and clean energy.

As demand for electricity grows, power grids face a problem: even when they have enough power to meet demand, they often lack the transmission capacity to route that power where it needs to go. This problem is called congestion: each power line can carry only a limited amount of power, and beyond that limit it begins to overheat. Because even a single overloaded line threatens the safety of the entire grid, operators must take actions, such as cutting or adjusting power plant output, to address congestion.

These actions are often costly: in 2025, U.S. grid congestion costs [exceeded $17 billion](https://www.researchgate.net/publication/388034154_Grid-enhancing_technologies_for_clean_energy_systems), while European congestion management reached an estimated [€8.9 billion](https://cms-production.auroraer.com/wp-content/uploads/2025/12/The-State-of-European-Power-Grids%E2%80%94A-Meta-Analysis-.pdf) in 2024. Unfortunately, consumers often bear these costs either directly through their bills or indirectly through premiums built into supply contracts.

In day-to-day operations, operators usually relieve congestion through last-minute adjustments to power generation schedules, turning down generation on one side of a bottleneck and ramping it up on the other. While there are methods to reroute power without this cost, they are often too slow to use in practice. With CANOS-PST and CANOS-Switch, we address this tradeoff: in simulations based on realistic networks, our models find routing options in milliseconds—orders of magnitude faster than conventional methods and without relying on costly generation changes.

## Tackling energy grid congestion

Grids often have untapped capacity, where only a few lines are overloaded while headroom remains on neighboring lines. Grid operators can move power onto those uncongested lines using two strategies: power flow control, which steers how much power travels along each transmission line, and topology optimization, which changes how the power grid is connected. Our models focus on steering hardware that implements each approach: phase-shifting transformers (PSTs) for power flow control, and switches that open or close connections within substations for topology optimization.

Adjusting a single PST or a switch affects the whole network, and can create wider effects across the grid. Traditional optimizers can trace those effects, but they must solve the physics of alternating current alongside vast combinations of possible settings. Because this process is very slow, operators fall back on expensive generator adjustments even when existing hardware could have cleared the bottleneck.

[CANOS-PST](https://arxiv.org/abs/2612.08029) and [CANOS-Switch](https://arxiv.org/abs/2612.11860) are physics-constrained models that can solve these optimization problems fast enough for real-world grid scales.

Both models take a snapshot of the grid as input, with features like overall layout and the demand and generation at particular points. They then predict physically valid grid control settings — PST settings for CANOS-PST, and open or closed substation switches for CANOS-Switch — by pairing a graph neural network and an embedded differentiable power flow solver, which means they can accurately model and predict how power flows across a network.

We tested both models on synthetic datasets modeled on realistic U.S. transmission networks and data from the [ARPA-E Grid Optimization Competition](https://arpa-e.energy.gov/programs-and-initiatives/view-all-programs/go-competition). On a synthetic network with over a thousand substations, thousands of lines, and 29 PSTs, CANOS-PST cut total line overloads by 31%, matching a traditional optimizer but 2–3 orders of magnitude faster. On a similar network with 15 switches, CANOS-Switch cuts overloads by 21% — more than double a fast approximate solver (10%) and on par with a slower, accurate optimizer (20%) — at similar speedups.

These results show that our models could help grid operators by studying thousands of possible scenarios for optimizing PST settings and network topologies, which traditional optimizers are too slow to analyze.

## Partnering for real-world impact

CANOS-PST and CANOS-Switch are part of our growing family of machine learning tools for power grids and build on our [CANOS model](https://arxiv.org/abs/2403.17660), which optimizes generator dispatch to lower costs.

Moving solve times down to milliseconds changes what grid tools can do. In the short term, it could help operators clear daily bottlenecks without wasting clean power or increasing costs for consumers. In the long term, this could help open up more renewable energy options by demonstrating they would not be limited by congestion. For example, when planners run simulations to screen new solar or wind farm proposals for congestion, a project that might otherwise be turned down could be accommodated through careful control of PSTs or switches. While traditional methods are too slow for this screening process, CANOS-PST and CANOS-Switch can help uncover that untapped capacity.

There is still significant work to move from research to live grid operations. While these two new models control PSTs and switches separately, real control rooms coordinate multiple types of equipment together. Extending this approach to jointly coordinate additional grid controls is a natural next step to unlock even more capacity from existing lines. Before either model can be deployed in control rooms, it must be evaluated by domain experts with rigorous offline testing and comparisons against live operations.

We look forward to collaborating with transmission system operators, energy researchers, and the wider power systems community. Together with our work on [weather forecasting](https://deepmind.google/science/weathernext/) for energy, we hope these tools open new paths toward reliable, affordable, and clean electricity for everyone. For questions, reach out to: [canos-grid-ai@google.com](mailto:canos-grid-ai@google.com)

---
原文链接：https://deepmind.google/blog/canos-pst-and-canos-switch-easing-power-grid-congestion/
