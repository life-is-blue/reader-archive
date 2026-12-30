---
id: "RAW_85ddce6ef5"
title: "测试 AI 系统：在不同环境中运用相同技术"
url: "https://www.infoq.com/news/2026/12/testing-AI-systems/"
source: "InfoQ"
category: "Programming_Technology"
type: "ARTICLE"
published_at: "2026-12-24T19:42:00.000Z"
score: 85
read_time_min: 3
---

# 测试 AI 系统：在不同环境中运用相同技术

> 测试 AI 系统时，可以运用传统的基于风险的测试、统计阈值和语义评估，应对 AI 行为的非确定性。

## 核心要点

- **基于风险的测试和统计阈值仍然适用于 AI 系统。**：针对黄金数据集多次运行测试，并设定通过率目标，团队就能约束非确定性输出，并将测试重点放在最重要的地方。
- **测试语义，而非完全一致的输出字符串。**：通过精确率、召回率或语义相似度等持续评分指标，评估内容的含义和事实依据，比简单的字符串匹配更可靠地衡量 AI 的行为。
- **隔离确定性层，以约束非确定性。**：通过输入验证、输出后处理和固定随机种子，将稳定的系统组件与随机性模型区分开来，让测试结果更可预测。
- **通过大规模、贴近真实场景的评估来监控漂移。**：使用覆盖多种输入的自动化对抗场景测试套件，可以持续对模型表现进行统计监控，及早发现性能退化。

## 正文

Testing is about looking for information to reduce uncertainty. AI adds new risks (hallucinations, biases, non-determinism), but risk-based testing remains the same, Dominique Mühlbauer said in his talk [Back to the Basics](https://agiletestingdays.com/2026/session/back-to-the-basics/) at Agile Testing Days. He suggested that teams can shift from single-run pass/fail to statistical thresholds, add drift monitoring via large-scale evaluations, and test the whole system, not just the model.

Information gathering is the core of the testing profession, Mühlbauer argued. This hasn’t changed for artificial intelligence (AI), even though new terms like toxicity, human-AI alignment, context window, and prompt engineering are used, he added. Testers can use the same tools and techniques that they are used to, as for instance, risk-based testing, exploration, measurements, and investigation.

Risks help us to guide where we should look for information, Mühlbauer said. Testing is an important way to mitigate risk. With AI, there are other quality criteria and risks, like hallucinations, biases, and non-determinism. We have a new risk landscape, but testing remains the same; we can tackle AI risks with risk management and risk-based testing, he said.

Testing for biases should be easy, Mühlbauer explained:

> You will recognize an unfair bias as soon as you see it. No special education required. It’s your human nature.

Testing AI systems, the path from start to goal and getting information are perhaps not as safe and obvious as they were before, Mühlbauer said. Before we had an exact output in the expected results, but now we have to define acceptable behavior. We cannot hunt it down to a single value nowadays, he explained:

> We have to move from single execution, from sample size one, to patterns across multiple executions, aka statistics. Before, we had clear pass/fail criteria; now we have to work with thresholds and ranges.

Testing principles stay the same, but we need to look for answers for the new risks. Testers have to learn and use additional techniques, Mühlbauer said. As an example, he mentioned drift monitoring:

> We can expand monitoring from non-functional quality criteria to also monitor the functional performance of our model. This can be done by using large-scale evaluations, with realistic and adversarial scenarios. We can automate them to have huge coverage of what can happen in reality and then assess them statistically.

Mühlbauer warned against overconcentrating on the model. The model is part of the system, and you can have a very good model in a very shitty system; the non-functionals are still relevant.

Testing is still valid, and the principles of testing have not changed; AI might change the landscape, but not the purpose of testing, Mühlbauer concluded.

InfoQ interviewed [Dominique Mühlbauer](https://www.linkedin.com/in/dominiquemuehlbauer/) after his talk.

**InfoQ: How do testers deal with non-deterministic aspects of AI systems?**

> Dominique Mühlbauer : Non-determinism has always existed in traditional software, through race conditions, network latency, and system clocks. We cope by eliminating it with mocks, fixed random seeds, and frozen time. In AI testing, non-determinism is an inherent design feature, so we shift from eliminating it to bounding it: Test the structure, not exact strings. Evaluate semantics to verify meaning and factual grounding instead of phrasing. Assert statistical thresholds: Run tests multiple times against a golden dataset and require a target pass rate rather than a single binary pass/fail. Isolate the deterministic layers, like using input validation or output post-processing.

**InfoQ: What role do measurements and statistics play in testing AI systems?**

> Mühlbauer : In AI testing, measurements and statistics replace binary pass/fail checks with probabilistic confidence. Because AI outputs vary, you evaluate distributions rather than single outcomes, for example: Continuous Scoring: Replace exact matches with numeric metrics, such as precision/recall or semantic similarity (0–1), to quantify quality and accuracy. Run tests multiple times and measure pass rates and variance to distinguish genuine bugs from normal sampling noise.

**InfoQ: How can testers sharpen their skills for AI testing?**

> Mühlbauer : To stay sharp for AI testing, testers should treat AI as an augmentation tool rather than a replacement for other tools or for themselves. I recommend the following skills: Statistics & Data Literacy: Learn to read distributions rather than binary pass/fail logs. Practice interpreting confidence intervals and evaluating probabilistic metrics like precision, recall, and drift. Critical Thinking: Actively audit AI-generated tests and outputs for subtle hallucinations, hidden biases, and false positives. Never accept a green checkmark or a self-healing test without verifying why it passed. Risk-Based Testing: Since exhaustive testing of infinite AI outputs is impossible, prioritize test depth based on real-world failure impact. Staying Human ;-)

---
原文链接：https://www.infoq.com/news/2026/12/testing-AI-systems/
