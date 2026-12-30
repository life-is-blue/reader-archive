---
id: "RAW_ee4f401d3c"
title: "从 ML 到高级 AI 的 36 个项目：我如何构建项目组合（以及每个阶段能学到什么）"
url: "https://dev.to/prakash4946/36-projects-from-ml-to-advanced-ai-how-i-structured-the-portfolio-and-what-each-phase-teaches-4e18"
source: "DEV Community: machinelearning"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-20T05:11:08.000Z"
score: 85
read_time_min: 3
---

# 从 ML 到高级 AI 的 36 个项目：我如何构建项目组合（以及每个阶段能学到什么）

> 文章介绍了一个由 36 个可验证的 AI 项目组成的系统化项目组合，内容涵盖从 ML 基础到生产级系统，并强调测试、合成数据和分阶段学习。

## 核心要点

- **项目组合包含 36 个规模小、可运行且经过测试的项目，涵盖从 ML 到生产级 AI 的内容。**：每个项目都包含代码、测试和文档，便于快速验证和实践学习。
- **诚信准则确保每个项目都使用合成数据、确定性演示和全面测试。**：这些准则保证了可复现性，让读者无需轻信未经验证的说法，也能自行核实相关主张。
- **项目分为四个阶段：基础知识、深度学习、结合 RAG 的 NLP/LLM，以及生产级 AI。**：每个阶段都会讲解不同的工程概念，从基础模型训练到 MLOps、漂移监控和部署流水线。
- **重点在于验证、循序渐进地学习，并避免启动庞大项目却半途而废。**：规模小且可测试的项目更容易完成，也能为技能提供具体证据，对求职和个人成长都有帮助。

## 正文

Portfolios fail in two directions: one giant unfinished project, or thirty copied tutorials. I wanted a third thing — a structured curriculum of small, runnable, tested projects that climbs from ML foundations to production AI, where every claim is backed by code you can run. The result is 36 projects on [my GitHub](https://github.com/prakash4946), plus a flagship [universal-software-factory](https://github.com/prakash4946/universal-software-factory), with models and datasets on [Hugging Face](https://huggingface.co/prakash4946). This post explains the structure, the honesty rules, and what each phase actually teaches.

## The honesty rules (stated up front, on purpose)

- **Synthetic data, labelled as such in every repo.** Demos generate their data so they run anywhere, deterministically, with no downloads or keys. Metrics come from actual runs, stored in each repo's `results.json`.
- **Demo scale for heavy topics.** Transformers, object detection, segmentation, LoRA, multimodal systems: the architecture and pipeline are implemented faithfully at small scale, and each README states what a full-scale run requires. No pretrained accuracy is claimed.
- **From first principles where feasible** — NumPy/pandas/stdlib — so the mechanism is visible instead of hidden behind a framework call.
- **Every project has tests and a README.** 257 tests across the portfolio. If it isn't tested, it isn't finished.

These rules cost some wow-factor and buy something better: everything in the portfolio can be verified in minutes. For a hiring manager, that trade is the point.

## Phase 1 — ML foundations

Regression, classification, boosting, clustering, forecasting, recommenders, anomaly detection, experimentation. Highlights: [customer-churn-classifier](https://github.com/prakash4946/customer-churn-classifier) (class-weighted logistic regression, ROC-AUC 0.814), [credit-risk-scoring](https://github.com/prakash4946/credit-risk-scoring) (boosted stumps with calibration + fairness audit), [ab-test-analysis](https://github.com/prakash4946/ab-test-analysis) (power analysis and a peeking simulation — the statistics behind shipping decisions), and [movie-recommender](https://github.com/prakash4946/movie-recommender) (matrix factorisation vs baseline).

**What it teaches:** the unglamorous core — leakage, class imbalance, calibration, choosing metrics that match the decision, and why a baseline you can beat honestly beats a fancy model you can't evaluate.

## Phase 2 — Deep learning

CNNs, LSTMs, a transformer encoder, YOLO-style detection, U-Net segmentation, autoencoders, GANs, speech features — largely in NumPy, so backprop and tensor shapes are things you *do*, not things you import. [image-classifier-cnn](https://github.com/prakash4946/image-classifier-cnn) hits 80.0% against a 42.5% pixel baseline; [text-classification-bert](https://github.com/prakash4946/text-classification-bert) is a transformer encoder from scratch; [object-detection-yolo](https://github.com/prakash4946/object-detection-yolo) implements anchor matching, NMS, and mAP evaluation; [gan-image-generation](https://github.com/prakash4946/gan-image-generation) trains a WGAN covering all four modes of its demo distribution.

**What it teaches:** architectures are shape discipline plus loss design. Implementing NMS or attention by hand once makes every framework doc readable forever.

## Phase 3 — NLP, LLMs, and RAG

NER with Viterbi BIO tagging, extractive summarisation, BM25 question answering, then the modern stack: [rag-document-chatbot](https://github.com/prakash4946/rag-document-chatbot) (chunking, vector store, cited grounded answers), [llm-finetuning-lora](https://github.com/prakash4946/llm-finetuning-lora) (LoRA from scratch, merge-equivalence verified), [semantic-search-engine](https://github.com/prakash4946/semantic-search-engine) (hybrid retrieval + reranking, NDCG@10 0.922), [prompt-engineering-eval](https://github.com/prakash4946/prompt-engineering-eval) (prompt variants with bootstrap confidence intervals), and a [multi-agent-research-assistant](https://github.com/prakash4946/multi-agent-research-assistant) with citation tracking.

**What it teaches:** LLM systems are mostly retrieval, grounding, and evaluation wrapped around a model. The model is the easy part to swap; the harness is the engineering.

## Phase 4 — Advanced / production AI

[mlops-pipeline](https://github.com/prakash4946/mlops-pipeline) (staged pipeline, quality gates, hashed model registry), [model-serving-api](https://github.com/prakash4946/model-serving-api) (measured load test), [feature-store-demo](https://github.com/prakash4946/feature-store-demo) (point-in-time-correct joins, zero leakage), [drift-monitoring](https://github.com/prakash4946/drift-monitoring) (PSI/KS drift detection), [recommender-system-production](https://github.com/prakash4946/recommender-system-production) (two-tower retrieval + ranking), [computer-vision-edge](https://github.com/prakash4946/computer-vision-edge) (int8 quantisation + pruning trade-offs), [reinforcement-learning-agent](https://github.com/prakash4946/reinforcement-learning-agent) (DQN from scratch), and an end-to-end [ai-portfolio-capstone](https://github.com/prakash4946/ai-portfolio-capstone).

**What it teaches:** production is a different discipline — versioning, skew, drift, latency, rollback. Models decay; systems are how you notice.

## How to run any project

```
git clone https://github.com/prakash4946/.git
cd
pip install -r requirements.txt
python3 train.py
python3 -m unittest discover -s tests
```

   Enter fullscreen mode Exit fullscreen mode

## If you're building your own

Sequence matters more than volume: foundations before frameworks, evaluation before scale, production patterns before you need them. Keep projects small enough to finish and test. Label your synthetic data. State your scale-up requirements. A portfolio that invites verification is worth more than one that asks for trust.

Full index: [github.com/prakash4946](https://github.com/prakash4946) · Models: [huggingface.co/prakash4946](https://huggingface.co/prakash4946)

---
原文链接：https://dev.to/prakash4946/36-projects-from-ml-to-advanced-ai-how-i-structured-the-portfolio-and-what-each-phase-teaches-4e18
