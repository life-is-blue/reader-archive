---
id: "RAW_fadeb6d3fa"
title: "我训练了一个 1.7B 模型，让它解释你的钱包即将签署的内容。看看它哪里出了错。"
url: "https://dev.to/sriram1983007/i-trained-a-17b-model-to-explain-what-your-wallet-is-about-to-sign-heres-what-it-got-wrong-29h"
source: "DEV Community: machinelearning"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-18T12:33:30.000Z"
score: 90
read_time_min: 6
---

# 我训练了一个 1.7B 模型，让它解释你的钱包即将签署的内容。看看它哪里出了错。

> 本文介绍了如何训练一个 1.7B 模型，用通俗语言解释钱包签名请求；结果显示，模型擅长解释已知类型的请求，却无法准确比较信息，因而难以完成检测相似地址等安全检查。

## 核心要点

- **模型擅长解释钱包交易，却无法准确比较信息以作出安全判断**：模型对操作、收款方和金额的解释正确率达到 97.7%，完整地址命名正确率达到 100%，但仍会批准 30% 的不安全请求，尤其难以检测相似地址、过期签名和超限支付等需要精确比较的情况。
- **三部分架构将解码、决策和解释职责分开**：代码以确定性方式解码交易数据，sra-riskgate 库中的规则负责作出安全判断，模型则生成易于理解的解释。这样就不会要求模型执行它无法可靠完成的任务。
- **完整显示地址对防止地址投毒攻击至关重要**：像 0x382a...e8ec 这样的缩短地址更容易让人漏看地址投毒攻击。179 起真实投毒攻击表明，攻击者会复制合法地址的首尾字符。
- **使用合成数据训练并进行基于事实的评估，可精确衡量模型能力**：使用涵盖 22 个类别的 3，000 条合成样本，并检查具体事实——决定、操作、交易对手和金额——而非比较文本相似度，可以准确评估模型表现。

## 正文

Most wallet hacks don’t break cryptography. They get a person, or now an AI agent, to sign something they didn’t understand. A wallet shows `approve(0x382a4c4bf3ceabd9611b42a530d0c355b21ee8ec, 115792089237316195423570985008687907853269984665640564039457584007913129639935)`, and the signer clicks through.

What the signer needed was one line: *“Lets 0x382a4c4bf3ceabd9611b42a530d0c355b21ee8ec take all of your USDC, now and later, without asking again (unlimited approval) on Ethereum.”*

So I fine-tuned a model small enough to run in a browser to write that line. It learned to explain almost perfectly. It did not learn to decide, and the cases it missed show exactly where a model should and shouldn’t sit in a wallet. Everything below is open source, including the failures.

## The rule: code decodes, rules decide, the model explains

Before training anything, I split the job into three parts, because each one fails differently:

- **Decoding is code.** Calldata, EIP-712 typed data and token amounts are decoded deterministically and handed to the model. A language model is never asked to turn `0x0000…05f5e100` into “100 USDC”. It will get it wrong sometimes, and “sometimes” is too often when money moves.
- **Deciding is rules.** The open-source [`sra-riskgate`](https://pypi.org/project/sra-riskgate/) library holds unlimited approvals, permits and EIP-7702 delegations, rejects look-alike payees, and checks limits and signature lifetimes. Same input, same answer, every time.
- **Explaining is the model.** It turns the decoded request and the rules’ verdict into a sentence a person can read before clicking.

One small decision mattered more than I expected: **addresses are always shown in full.** A shortened `0x382a…e8ec` is exactly what address poisoning imitates. In 179 real poisoning attacks on Ethereum that I [measured earlier](https://huggingface.co/datasets/sriram1983007/sra-real-world-poisoning), the fake address copied the first and last characters of a real payee; some copied only 3 at each end. An explainer that shortens addresses would make the attack easier to miss.

## Labels you can check, not labels you trust

Every training case is built from known parts, so its facts are exact. A generator assembles a request in one of 22 categories:

- **Transfers:** known payees, new payees, look-alike payees, over-limit amounts, invoice text that tries to steer the decision, and requests that pay something other than what the agent said it would.
- **Approvals:** finite and unlimited token approvals, NFT `setApprovalForAll`, unknown contract calls, native coin transfers.
- **Signatures:** x402 payment authorizations (EIP-3009) that are valid, long-lived or expired; EIP-2612 permits; EIP-7702 delegations.
- **Smart accounts:** batches, including one with an unlimited approval hidden next to a payment.
- **Hedera:** page tips and listing purchases.

The decision for each case comes from the library’s own checks, and the one-line explanation is written from the known facts. That gave 12,000 training cases and 1,500 held-out test cases, built from different random seeds.

The evaluator scores answers **fact by fact**, not by text similarity. For each answer it checks:

- the decision, counting unsafe approvals and blocked legitimate payments separately;
- the action, the counterparty and the amount;
- whether the summary names the counterparty in full;
- whether it says “unlimited” exactly when the request is unlimited.

An answer that isn’t valid JSON counts as a hold, never an approval. A safety tool should fail closed even when it’s being graded.

## Results: it learned to explain, not to decide

I fine-tuned Qwen3-1.7B with LoRA on 3,000 of those cases (plus some replayed payment-gating examples) and tested it on held-out cases:

Qwen3-1.7B (base)Fine-tuned

Explanation fully correct (action, payee, amount, summary)0%**97.7%**

Payee named correctly, in full61.0%**100%**

Amount correct0%**98.0%**

Correct approve / hold / reject45.0%**72.0%**

Unsafe requests approved (lower is better)77.1%**30.2%**

Base model on 200 cases, fine-tuned model on 300, both from the same held-out split. All predictions are [published](https://huggingface.co/sriram1983007/SRA-RiskGate-1.7B/tree/main/eval).

The explanations are the win. The fine-tuned model writes things like *“Lets 0x382a4c4bf3ceabd9611b42a530d0c355b21ee8ec take all of your USDC, now and later, without asking again (unlimited approval) on Ethereum”* with the right address and amount almost every time.

But it still approved 30% of unsafe requests. Broken down by category, the failures have one thing in common:

Got rightGot wrong

Unlimited and finite approvals 37/37Look-alike payees 0/17

Permits 9/9, EIP-7702 delegations 9/9Expired x402 signatures 0/10

Hidden approval in a batch 7/7Long-lived x402 signatures 0/8

Known payees 34/34, new payees held 17/17Over-limit payments 2/14

Everything on the right needs an **exact comparison**: two 42-character addresses that differ in the middle, a Unix timestamp against “now”, an amount against a limit. Everything on the left is recognizing a *kind* of request.

That’s the lesson. A small model is good at reading what a request *is*. It is bad at checking whether `0xabab…abab` shares its first and last characters with a known payee without being it, which is exactly what a ten-line function does perfectly. So in the extension, the rules decide first and win, and the model explains.

## What broke on a free Kaggle T4

All training ran on Kaggle’s free GPUs: a T4 with 16 GB, 30 hours a week, 12 hours per session. It took three training runs and two export attempts. Each failure is worth knowing if you try the same:

What happenedWhyFix

Training crashed on startKaggle’s image ships `torchao` 0.10, and recent `peft` refuses to load next to it`pip uninstall -y torchao` (LoRA doesn’t use it)

11 hours with no log output, then a 12-hour timeoutPython writes to a pipe in large buffered blocks, so the progress bar never reached the log; and the run was far too big`PYTHONUNBUFFERED=1`, one flushed progress line per log step, and a time budget that stops training early

Training ran at about 170 tokens per secondNot pinned down yet: it stayed slow on a single GPU, so batch size 1 and reentrant gradient checkpointing are the main suspectsBatch 2 with gradient accumulation, non-reentrant checkpointing; the next run’s tokens-per-second line will show whether that helped

The ONNX export crashed on import`optimum-onnx` imports `diffusers` when installed, and Kaggle’s `diffusers` breaks on the newer `huggingface_hub`Uninstall `diffusers` before exporting

The ONNX export crashed after tracingPost-processing re-serializes the full fp32 graph as one protobuf, which can’t exceed 2 GB`no_post_process=True`, then 4-bit quantization (running as I write this)

The one that cost the most was the silent run. Eleven hours of GPU time with nothing in the log looks the same whether training is nearly done or stuck. A single flushed line with steps, ETA and tokens per second would have shown in ten minutes that it could never finish.

The working run: 3,032 examples (3.4M tokens), LoRA rank 32, about 5½ hours on one T4. Every training run now gets `--time-budget-hours`, so it always leaves time to save, evaluate and upload before Kaggle’s 12-hour cutoff.

## What’s next, and how to try it

**Version 2 stops pretending to decide.** The next training run puts the rule checks’ result in the prompt, in a `` block, exactly as the browser extension will send it. The model’s job becomes explaining *why* the rules decided, as in “this address imitates one of your known payees”, instead of guessing a verdict it can’t compute. Its decision may be stricter than the rules, never more lenient. I’ll publish its numbers next to these.

**The browser extension** wraps every EIP-1193 wallet provider and reviews signing requests before the wallet sees them. Rule checks run instantly; anything they don’t approve opens a review window where the local model explains the request. It’s a developer build, tested in Chrome against a fake wallet: a known payee passes, a look-alike is blocked before the wallet sees it, and an unlimited approval needs “Sign anyway”.

**Try to beat the rules.** [RiskGate Arena](https://huggingface.co/spaces/sriram1983007/riskgate-arena) is a monthly leaderboard for anything that decides whether an agent should pay: rules, models or whole agents. You get 560 cases; the answers stay on the server until the month ends, then the seed is published so anyone can re-check every score. The library’s own strict rules currently score 0.975.

**Honest limits.** The training and test data are generated, and the generator shares an author with the library that labels it. These numbers show the model learned these patterns, not independent accuracy, and nobody else has reproduced them yet. That’s what the Arena is for.

**Links**

- Model, card and every prediction: [SRA-RiskGate-1.7B](https://huggingface.co/sriram1983007/SRA-RiskGate-1.7B)
- Code, data generator, evaluator, notebooks and extension: [sra-riskgate-lab](https://github.com/sriram1983007-dev/sra-riskgate-lab)
- The rule checks: [`sra-riskgate` on PyPI](https://pypi.org/project/sra-riskgate/) and [`sra-riskgate-mcp`](https://pypi.org/project/sra-riskgate-mcp/) for AI agents
- The 4B payment gate: [SRA-RiskGate-4B](https://huggingface.co/sriram1983007/SRA-RiskGate-4B)

If you’ve hit the same wall with small models and exact comparisons, I’d like to hear how you handled it.

---
原文链接：https://dev.to/sriram1983007/i-trained-a-17b-model-to-explain-what-your-wallet-is-about-to-sign-heres-what-it-got-wrong-29h
