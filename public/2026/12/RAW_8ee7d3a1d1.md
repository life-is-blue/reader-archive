---
id: "RAW_8ee7d3a1d1"
title: "温度设为 0 并非确定性：问题出在批量大小，而非采样"
url: "https://dev.to/ji_ai/temperature-0-isnt-deterministic-blame-batch-size-not-sampling-37k3"
source: "DEV Community: machinelearning"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-12T04:34:42.000Z"
score: 82
read_time_min: 7
---

# 温度设为 0 并非确定性：问题出在批量大小，而非采样

> 温度设为 0 并不能保证 LLM 输出具有确定性，因为浮点求和顺序会随批量大小变化，造成细微的 logits 差异，进而可能让贪心解码选出的 argmax token 发生变化。

## 核心要点

- **温度设为 0 只会让解码规则具有确定性，并不能保证作为输入的 logits 本身具有确定性**：贪心解码总是选择 argmax token，但 logits 是经过数千次浮点运算得到的，其求和顺序会随批量大小而变化，从而产生细微的数值差异，并可能影响最终的 token 选择。
- **GPU 内核的归约策略取决于批次形状，不同批量大小会导致不同的求和顺序**：矩阵乘法内核会根据输入维度选择分块和归约策略，因此批量大小为 1 和 48 时可能采用不同的归约顺序；即使提示词完全相同，得到的 logits 数值也可能略有不同。
- **当得分最高的 token 几乎持平时，浮点差异可能改变 argmax，并在自回归生成中层层传递**：如果候选 token 之间的分差小于 0.0078，那么 logits 的这点微小变化就足以改变所选 token。由于每个 token 都会成为下一个 token 的输入，一个 token 发生翻转，就会改写之后的所有内容。
- **实用的解决方法包括避免对原始文本进行黄金文件测试、缓存输出以便重放，以及在自行托管时使用批量不变内核**：测试应验证结构和必要事实，而不是要求字符串完全一致；需要复现的输出应当缓存；若要逐位精确复现，则需要使用批量不变内核或固定批次形状，但代价是吞吐量降低。

## 正文

I had a regression test that sent the same prompt to the same model at `temperature=0` and compared the output string to a golden file. It passed on Monday. It failed on Tuesday. Same prompt, same model, same code. The diff started at token 212, where "the" became "this", and everything after that was a different paragraph.

My first theory was a silent model update. My second was a bug in my sampler. Both were wrong. **Temperature 0 isn't deterministic** because of something much more boring: the server was busier on Tuesday, so my request landed in a bigger batch, and a bigger batch adds numbers up in a different order.

## TL;DR

- Temperature 0 makes **sampling** deterministic (always pick the argmax). It does nothing about the **logits** that the argmax reads.
- Floating-point addition is not associative: `(a + b) + c` can differ from `a + (b + c)` in the last bits.
- GPU kernels pick their reduction strategy based on input shape, and batch size is part of the shape. A different batch size means a different summation order, which means slightly different logits.
- When the top two tokens are nearly tied, that tiny difference flips the argmax. In greedy decoding, one flipped token rewrites everything after it.
- Fixes: don't golden-file raw LLM text, cache outputs you need to replay, and if you self-host, use batch-invariant kernels or a fixed batch shape.

## Does temperature 0 make an LLM deterministic?

No. Temperature 0 makes the **decoding rule** deterministic, not the **math that feeds it**. Greedy decoding always takes the highest-scoring token, but the scores themselves come out of thousands of floating-point matrix multiplications, and those can differ between two runs of the same prompt.

Here is the smallest proof that the math is the problem, in plain Python:

```
>>> (0.1 + 0.2) + 0.3
0.6000000000000001
>>> 0.1 + (0.2 + 0.3)
0.6
```

   Enter fullscreen mode Exit fullscreen mode

Same three numbers, different order, different answer. Every float add rounds to the nearest representable value, and the rounding error depends on what you've accumulated so far. Now scale that up to a 4,096-wide dot product computed in bf16 or fp16 on a GPU, repeated for every layer and every vocabulary entry.

## Why does batch size change LLM outputs?

Batch size changes the shape of the matrix multiply, and GPU kernels choose their tiling and reduction split based on shape. A matmul over a batch of 1 and a matmul over a batch of 48 can use different tile sizes or a different split of the inner dimension ("split-K"), so the same row of your request gets summed in a different order.

People often blame GPU atomics and thread scheduling. For the forward pass of most inference stacks, that's mostly not it. Run the exact same batch twice and you usually get bit-identical results. The real culprit is that **your batch isn't the same batch twice**.

With continuous batching (vLLM, TGI, SGLang, every hosted API), your request shares a GPU pass with whatever other requests happen to be in flight. You don't control their number. At 3 a.m. you might be alone. At 2 p.m. you're one of 60. Your prompt didn't change, but your batch-mates did, and so did the kernel's reduction order.

## How big is the effect? I simulated it

I wanted a number I could actually defend, so I built a toy. No real model, just the final projection that turns a hidden state into vocabulary logits, done in fp16 with the reduction split different ways.

```
import numpy as np
rng = np.random.default_rng(0)
N, d, V = 2000, 4096, 8192          # 2,000 "prompts", hidden 4096, vocab 8192
H = rng.standard_normal((N, d)).astype(np.float16)
W = (rng.standard_normal((d, V)) / np.sqrt(d) * 3).astype(np.float16)

def splitk(chunk):
    acc = np.zeros((N, V), dtype=np.float16)
    for s in range(0, d, chunk):
        part = (H[:, s:s+chunk].astype(np.float32)
                @ W[s:s+chunk].astype(np.float32)).astype(np.float16)
        acc = (acc + part).astype(np.float16)   # reduced-precision accumulate
    return acc

ref = splitk(4096)                  # one chunk: a single rounding
for c in (2048, 1024, 512, 256):
    out = splitk(c)
    flips = (out.argmax(1) != ref.argmax(1)).sum()
    print(c, f"{(out != ref).mean():.1%}", flips)
```

   Enter fullscreen mode Exit fullscreen mode

Each chunk size stands in for a different kernel strategy, the kind of switch a library makes when the batch dimension changes. Results on my laptop:

Split-K chunkLogits not bit-identicalMax abs diffArgmax flips (of 2,000)

204837.5%0.00784

102450.0%0.01568

51259.3%0.01566

25667.3%0.023410

Two things jump out.

First, **most logits change**, but by tiny amounts. A max difference of 0.02 on logits that range up to about 12 is nothing. Almost every argmax survives.

Second, **some don't**. 4 to 10 out of 2,000 positions picked a different top token. In this toy, 26 of 2,000 rows had a top-1 vs top-2 gap under 0.01, and 8 were exact ties in fp16. Those are the rows that flip. A 0.0078 nudge is enough when the gap is 0.004.

This is a toy with random weights, not a benchmark of any real model. Real models have their own logit distributions and dozens of layers where the drift compounds before it ever reaches the final projection. Treat the numbers as "this is the mechanism and it is not zero," not as a rate.

## Why does one flipped token change the whole answer?

Because greedy decoding is autoregressive. Token 212 becomes input to token 213. Once one position flips, the model is conditioning on a different prefix, and from there you're on a different path through the tree.

Back-of-envelope with the toy's worst rate (10 in 2,000, so 0.5% per step): the chance a 500-token generation gets through with zero flips is `0.995 ** 500`, about 8%. Your real per-token rate will differ, but the shape of the math doesn't. Small per-token odds turn into near-certain divergence over long outputs.

That's also why the divergence always looks dramatic. You never see "one word changed." You see "the first 211 tokens match and then it's a different essay."

## Doesn't torch.use_deterministic_algorithms fix this?

No. `torch.use_deterministic_algorithms(True)` forces run-to-run determinism **for the same input shape**. It removes nondeterministic atomics and picks deterministic kernel variants. It does not promise that a batch of 1 and a batch of 48 produce the same row-level result, because those are different shapes and the kernels are allowed to reduce them differently.

The property you actually want has a name: **batch invariance**. A batch-invariant kernel computes each row with the same reduction order no matter how many other rows are in the batch. That usually means giving up the shape-specific tiling tricks that make big batches fast, so it costs throughput.

You can see the lack of batch invariance on your own setup with Hugging Face Transformers:

```
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

name = "your-model-here"
tok = AutoTokenizer.from_pretrained(name)
model = AutoModelForCausalLM.from_pretrained(name, torch_dtype=torch.bfloat16).cuda()

ids = tok("The capital of France is", return_tensors="pt").input_ids.cuda()
with torch.no_grad():
    solo  = model(ids).logits[0, -1]
    batch = model(ids.repeat(16, 1)).logits[0, -1]   # same prompt, batch of 16

print((solo - batch).abs().max().item())
```

   Enter fullscreen mode Exit fullscreen mode

Identical prompt, identical row, no padding involved. On most GPU setups that prints a nonzero number. That number is the entire bug.

## How do I get reproducible LLM outputs in production?

Stop treating raw model text as a reproducible artifact, and put determinism where you can actually control it. Here's what I changed:

**1. Tests assert on structure, not strings.** My golden-file test now parses the output and checks fields, constraints and a few required facts. If the model says "this" instead of "the", nobody should get paged.

**2. Cache what you need to replay.** If a downstream step depends on an exact LLM output (an audit log, a generated config, a cached summary), store the output keyed by a hash of the full request. Replaying means reading the cache, not calling the model again.

**3. Evals run more than once.** A single run at temperature 0 is a sample, not a measurement. I run each eval set at least 3 times and report the spread. If two prompt versions differ by less than that spread, I don't call a winner.

**4. API seeds are best-effort.** Some APIs expose a `seed` parameter and a backend fingerprint. Read the docs carefully: they describe it as best effort, and backend changes or batching can still move outputs. Useful for reducing variance, not for guarantees.

**5. If you self-host and need bit-exact replay**, look for a batch-invariant or deterministic inference mode in your serving stack, or pin the batch shape (run replay jobs with batch size 1 on a dedicated instance). Expect lower throughput and check that the mode covers every op you use: matmul, attention, and normalization reductions all need it.

## What I got wrong

I assumed nondeterminism lived in the sampler, so I looked at `temperature`, `top_p`, and `top_k` for an hour. The sampler was fine. It faithfully picked the argmax of logits that had moved by a hundredth, because the server had more company that afternoon.

Temperature 0 isn't deterministic because it only fixes the decoding rule (always take the argmax), while the logits themselves depend on floating-point summation order. Inference servers batch your request with other traffic, batch size changes the kernel's reduction strategy, and a different reduction order produces slightly different logits. When the top two tokens are nearly tied, that difference flips the chosen token, and greedy decoding carries the change through the rest of the output. To get reproducible results, use batch-invariant kernels or a fixed batch shape when self-hosting, cache outputs you must replay, and write tests and evals that tolerate token-level variation.

*Written by the developer behind [Preterview](https://preterview.com/en), an interview prep platform.*

---
原文链接：https://dev.to/ji_ai/temperature-0-isnt-deterministic-blame-batch-size-not-sampling-37k3
