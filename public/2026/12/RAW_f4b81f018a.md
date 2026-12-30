---
id: "RAW_f4b81f018a"
title: "教小型模型像公司一样标注 SEC 文件"
url: "https://dev.to/akshitpareek/teaching-a-small-model-to-tag-sec-filings-the-way-companies-do-ei5"
source: "DEV Community: machinelearning"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-25T04:13:39.000Z"
score: 92
read_time_min: 3
---

# 教小型模型像公司一样标注 SEC 文件

> 一个使用 4，000 份 SEC Form 8-K 文件训练的 9B 小型模型，在 1，000 份未见过的文件上取得了 80.3% 的完全匹配率，表明适量的领域专属数据就能教会模型完成精确的标注任务。

## 核心要点

- **使用 4，000 份 SEC Form 8-K 文件训练一个 9B 小型模型后，它在 1，000 份未见过的文件中正确标注了 80.3%，表明适量的领域专属数据就能教会模型完成精确分类。**：模型使用 4，000 个示例进行训练，并在 1，000 份新文件上评估，取得了较高的完全匹配准确率，体现出良好的数据效率，以及对未见过公司的泛化能力。
- **模型在未见过的公司上的表现（准确率 80.0%）与在见过的公司上的表现（80.6%）相近，说明它学会了标注规律，而非仅仅记住公司名称。**：来自新公司的 480 份文件仍有 80% 被正确标注，表明模型能够泛化到不同的企业情境。
- **高性价比训练：9B 模型训练两轮的成本为 $4.72，而 4B 模型仅花费 $1.47 就取得了相近的表现，说明较小的模型足以胜任这项任务。**：预算分析显示，使用更大的模型只带来很小的准确率提升，却会增加成本，因此 4B 模型是更经济的选择。
- **局限包括难以处理罕见项目、编号重叠（7.01/8.01）、篇幅较长且只读取部分内容的文件，以及缺少针对项目 1.05/2.05 的测试案例。**：这些限制会降低模型在特定边缘案例上的表现，也会影响对较少见申报项目的覆盖，凸显出未来仍有改进空间。

## 正文

*Originally published on the [Gridline blog](https://gridlinegpu.com/blog/sec-8k-filings).*

We trained a small open model on 4,000 past Form 8-K filings, then tested it on 1,000 it hadn't seen. It got the whole list of items right on 803.

- **9B model on Hugging Face:** [gridlinegpu/sec-8k-item-classifier-9b](https://huggingface.co/gridlinegpu/sec-8k-item-classifier-9b)
- **4B model on Hugging Face:** [gridlinegpu/sec-8k-item-classifier-4b](https://huggingface.co/gridlinegpu/sec-8k-item-classifier-4b)
- **Data and code on GitHub:** [GridlineGPU/sec-8k-benchmark](https://github.com/GridlineGPU/sec-8k-benchmark)
- **Full benchmark tables:** [gridlinegpu.com/benchmarks/sec-8k](https://gridlinegpu.com/benchmarks/sec-8k)

When something important happens at a US public company, it files a Form 8-K. A CEO leaves, a deal is signed, results come out. Each filing has to list which events it covers using numbered items: 2.02 for results, 5.02 for changes of directors and officers, and so on. One filing often covers several.

We wanted to know whether a small open model could learn that job from past filings. We stripped the item numbers out of 5,400 public filings, trained it on most of them, and asked it to fill in the numbers on filings it hadn't seen.

## What we did

We trained Qwen3.5-9B on [Gridline](https://gridlinegpu.com) using 4,000 filings from January to August 2026. We checked it on September's filings, then tested it on 1,000 filings from October and November. A filing only counted as right if the entire list of items matched what the company declared.

## What happened

Filings with the whole list of items right:

ModelWhole list right, of 1,000

Qwen3.5-9B before training146

Claude Sonnet 5.5, instructions only672

Qwen3.5-9B trained on Gridline803

Qwen3.5-4B trained on Gridline806

On 183 filings, only our model got the whole list right. On 52, only Claude did.

This isn't a level contest, and it isn't meant to be. Our model saw 4,000 examples. Claude got the same instructions and the list of item numbers, with no examples, and ran at low effort. That's the point of training: past work teaches a small model how a specific job is done.

## Did it just remember the companies?

No. Out of the 1,000 test filings, 480 came from companies that never appeared in training. The model got 80.0% of those right, compared to 80.6% for companies it had seen before.

## Where it falls short

- **Rare items.** Claude did better here: 82.6 against 78.4 on our rare-item score. It also did better when every item counts equally, 77.6 against 73.9.
- **Two items that overlap.** Many of the remaining mistakes involve 7.01 or 8.01, which companies often use for similar news.
- **Long filings.** 62 of the 1,000 test filings were too long, so the model only read the first part of each.
- **Missing cases.** No test filing covered items 1.05 or 2.05, so we can't say how the model does on them.

## Bigger wasn't better

We also trained the 4B model. It got 806 right, roughly level with the 9B's 803. Adding reinforcement training on top of the 9B also landed at 806, too small a difference to call an improvement. For this job, we'd start with the 4B.

## What it cost

Training the 9B took two rounds and cost $4.72 total. Two rounds on the 4B cost $1.47.

## Check it yourself

You can inspect the filings, the scoring code, and every model's answers in our [public GitHub repository](https://github.com/GridlineGPU/sec-8k-benchmark). The trained [9B](https://huggingface.co/gridlinegpu/sec-8k-item-classifier-9b) and [4B](https://huggingface.co/gridlinegpu/sec-8k-item-classifier-4b) adapters are on Hugging Face, and the full tables live on the [benchmark page](https://gridlinegpu.com/benchmarks/sec-8k).

If your team has a few thousand past decisions like these, you already have what you need to train a model on them on [Gridline](https://gridlinegpu.com).

*This study is not endorsed by the U.S. Securities and Exchange Commission or by Anthropic. Claude is a trademark of Anthropic. Filing text comes from public SEC EDGAR filings.*

---
原文链接：https://dev.to/akshitpareek/teaching-a-small-model-to-tag-sec-filings-the-way-companies-do-ei5
