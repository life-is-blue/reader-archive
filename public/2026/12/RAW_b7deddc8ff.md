---
id: "RAW_b7deddc8ff"
title: "[修复][性能][Kimi K3] 修复 FP8 索引器的缩放因子竞态并加速 KDA 扫描 · gau-nernst 发起的 Pull Request #77413 · vllm-project/vllm"
url: "https://github.com/vllm-project/vllm/pull/77413"
source: "vllm · Open PRs"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-24T14:20:08.000Z"
score: 90
read_time_min: 11
---

# [修复][性能][Kimi K3] 修复 FP8 索引器的缩放因子竞态并加速 KDA 扫描 · gau-nernst 发起的 Pull Request #77413 · vllm-project/vllm

> 该 PR 修复了 FP8 索引器中的竞态条件，避免负载下产生错误的 logits，并通过添加内存栅栏和 warp 同步，使 KDA 内核提速最高达 18%。

## 核心要点

- **修复 FP8 索引器竞态条件，避免负载下产生错误 logits**：在读取缩放因子前插入内存栅栏，确保该读取先于 TMA 加载，避免读到后续 tile 的缩放因子，从而消除 logits 偏差达到 2 的幂次的问题。
- **通过 warp 同步和 mbarrier_wait，使 KDA 扫描内核提速 8‑18%**：在等待操作数后插入 sync_warp()，并使用原生的 cute.arch.mbarrier_wait，使 ptxas 可以假定 warp 收敛并去掉开销较大的回退拷贝，从而在输出完全一致的情况下加快内核运行。
- **压力测试中不再出现错误 logits，验证了修复的正确性**：基准测试脚本显示，加入内存栅栏后，错误运行次数为零；而旧版本在负载下最多出现 490/3000 次错误 logits。

## 正文

[Skip to content](#start-of-content)

{{ message }}

[https://github.com/gau-nernst](https://github.com/gau-nernst)
### gau-nernst commented Dec 24, 2026

        Copy link     Copy Markdown

 Contributor

### Motivation

- FP8 indexer: the epilogue's scale read (generic proxy) is not ordered before the TMA load that refills the slot (async proxy). A late read gets a later tile's scale, so logits are off by a power of two. Reproducer in Details.
- KDA scans: `ptxas` cannot prove that the warp is converged after the operand barrier wait, so it generates bad code for the scan: a divergence check plus a fallback copy with a `WARPSYNC` at every shuffle. Warps do diverge there at run time, and the fallback is ~3x slower.

### Modifications

- `dsa/indexer.py`: add `fence.proxy.async.shared` before the scale refill.
- `kda/specialized.py`, `kda/fused_ws.py`: same fence before the state-page refill. Same pattern, but not reproduced there.
- `kda/specialized.py`, `kda/fused_ws.py`: `sync_warp()` after the operand wait, so `ptxas` knows the warp is converged and drops the fallback. `KdaWS` also uses the native `cute.arch.mbarrier_wait` (2-3% faster).

### Result

- Wrong logits under load: 490 of 3,000 runs (`wide320`) and 140 of 1,000 (`split_1m`) on `main`, 0 with this PR.
- KDA kernels are 8-18% faster from 48 requests (12 heads), with bit-identical outputs. End-to-end not measured.

### Details

One GB300, Python 3.14.10, PyTorch 2.14.0+cu132, `nvidia-cutlass-dsl` 4.8.0, driver 580.105.08. `main` is `ff04f44c17`. This PR is `c0dcb070f0`, shown below as `64b5d62393` (before squashing; only a code comment differs).

**Reproducer** (script below; "busy" runs another kernel on a second stream):

```
## ff04f44c17 Python 3.14.10
$ python repro_indexer.py wide320 3000
wide320, idle: 0 of 3000 runs with wrong logits (worst: 0 of 3563520 values) PASS
wide320, busy second stream: 490 of 3000 runs with wrong logits (worst: 10181 of 3563520 values) FAIL
$ python repro_indexer.py split_1m 1000
split_1m, idle: 0 of 1000 runs with wrong logits (worst: 0 of 5200640 values) PASS
split_1m, busy second stream: 140 of 1000 runs with wrong logits (worst: 2615 of 5200640 values) FAIL
## 64b5d62393 Python 3.14.10
$ python repro_indexer.py wide320 3000
wide320, idle: 0 of 3000 runs with wrong logits (worst: 0 of 3563520 values) PASS
wide320, busy second stream: 0 of 3000 runs with wrong logits (worst: 0 of 3563520 values) PASS
$ python repro_indexer.py split_1m 1000
split_1m, idle: 0 of 1000 runs with wrong logits (worst: 0 of 5200640 values) PASS
split_1m, busy second stream: 0 of 1000 runs with wrong logits (worst: 0 of 5200640 values) PASS
```

**KDA kernel time** in us (CUDA graph replay, cold L2, 5 tokens per request, mean of two processes per commit):

KernelHeadsRequests`main`This PRChange

`KdaWS`121614.213.8-2.8%

`KdaWS`122414.714.4-2.1%

`KdaWS`127240.233.0-17.8%

`KdaWS`129649.942.4-14.9%

`KdaWS`1212864.156.2-12.2%

`KdaWS`1219287.879.4-9.6%

`KdaFusedWS`121621.616.9-21.9%

`KdaFusedWS`122423.517.8-24.5%

`KdaFusedWS`123224.223.9-1.3%

`KdaFusedWS`124832.429.6-8.7%

`KdaFusedWS`126443.939.1-10.8%

`KdaFusedWS`129656.950.2-11.8%

`KdaFusedWS`1212874.267.7-8.7%

`KdaFusedWS`12192102.094.3-7.6%

`KdaWS`96940.633.2-18.3%

`KdaWS`961664.156.3-12.2%

`KdaFusedWS`96424.824.4-1.5%

`KdaFusedWS`96844.739.6-11.4%

`KdaFusedWS`961674.368.2-8.1%

**Tests** in `tests/models/kimi_k3/nvidia/specialized_decode/`. The failures also occur on `main`: Triton rejects the stock KDA reference, and DeepGEMM is not installed.

`pytest -q ...`This PR`main`

`test_specialized_decode_dsa.py -k test_fused_indexer_selects_exact_topk` (4 shards)28 passed in 106.49s, 28 passed in 104.63s, 28 passed in 105.41s, 28 passed in 105.00snot run

`test_specialized_decode_kda_wide.py`126 passed in 170.60snot run

`test_specialized_decode_kda_fused.py test_specialized_decode_recoverssm_capture.py`50 failed, 13 passed in 117.42s50 failed, 13 passed in 114.28s

`test_specialized_decode_fp4_indexer.py`23 failed, 55 passed, 2 skipped in 153.01s23 failed, 55 passed, 2 skipped in 150.13s

Raw benchmark output

```
## ff04f44c17 Python 3.14.10
$ python bench_kda.py 12 16,24,72,96,128,192 plain
plain heads=12 requests=16: median 14.19 us [14.17, 14.19]
plain heads=12 requests=24: median 14.73 us [14.72, 14.74]
plain heads=12 requests=72: median 40.22 us [40.03, 40.30]
plain heads=12 requests=96: median 49.97 us [49.56, 50.16]
plain heads=12 requests=128: median 64.08 us [63.88, 64.29]
plain heads=12 requests=192: median 87.89 us [87.63, 87.99]
$ python bench_kda.py 12 16,24,32,48,64,96,128,192 deferred
deferred heads=12 requests=16: median 21.64 us [21.48, 21.80]
deferred heads=12 requests=24: median 23.51 us [23.31, 23.59]
deferred heads=12 requests=32: median 24.17 us [24.11, 24.28]
deferred heads=12 requests=48: median 32.39 us [32.06, 32.65]
deferred heads=12 requests=64: median 43.87 us [43.66, 44.00]
deferred heads=12 requests=96: median 56.88 us [56.70, 57.11]
deferred heads=12 requests=128: median 74.20 us [74.13, 74.36]
deferred heads=12 requests=192: median 102.01 us [101.81, 102.19]
$ python bench_kda.py 96 9,16 plain
plain heads=96 requests=9: median 40.63 us [40.52, 40.72]
plain heads=96 requests=16: median 64.15 us [63.82, 64.35]
$ python bench_kda.py 96 4,8,16 deferred
deferred heads=96 requests=4: median 24.78 us [24.68, 24.86]
deferred heads=96 requests=8: median 44.66 us [44.31, 45.00]
deferred heads=96 requests=16: median 74.27 us [74.15, 74.39]
## 64b5d62393 Python 3.14.10
$ python bench_kda.py 12 16,24,72,96,128,192 plain
plain heads=12 requests=16: median 13.79 us [13.78, 13.80]
plain heads=12 requests=24: median 14.42 us [14.40, 14.42]
plain heads=12 requests=72: median 33.04 us [33.00, 33.07]
plain heads=12 requests=96: median 42.43 us [42.39, 42.50]
plain heads=12 requests=128: median 56.24 us [56.20, 56.30]
plain heads=12 requests=192: median 79.42 us [79.28, 79.59]
$ python bench_kda.py 12 16,24,32,48,64,96,128,192 deferred
deferred heads=12 requests=16: median 16.90 us [16.89, 16.91]
deferred heads=12 requests=24: median 17.76 us [17.74, 17.78]
deferred heads=12 requests=32: median 23.85 us [23.83, 23.87]
deferred heads=12 requests=48: median 29.61 us [29.58, 29.63]
deferred heads=12 requests=64: median 39.14 us [39.09, 39.16]
deferred heads=12 requests=96: median 50.15 us [50.11, 50.20]
deferred heads=12 requests=128: median 67.72 us [67.58, 67.80]
deferred heads=12 requests=192: median 94.32 us [94.13, 94.39]
$ python bench_kda.py 96 9,16 plain
plain heads=96 requests=9: median 33.18 us [33.15, 33.20]
plain heads=96 requests=16: median 56.31 us [56.21, 56.36]
$ python bench_kda.py 96 4,8,16 deferred
deferred heads=96 requests=4: median 24.38 us [24.36, 24.41]
deferred heads=96 requests=8: median 39.63 us [39.60, 39.66]
deferred heads=96 requests=16: median 68.25 us [68.15, 68.39]
## ff04f44c17 Python 3.14.10
$ python bench_kda.py 12 16,24,72,96,128,192 plain
plain heads=12 requests=16: median 14.18 us [14.18, 14.20]
plain heads=12 requests=24: median 14.73 us [14.72, 14.74]
plain heads=12 requests=72: median 40.14 us [40.02, 40.30]
plain heads=12 requests=96: median 49.80 us [49.56, 50.22]
plain heads=12 requests=128: median 64.05 us [63.86, 64.23]
plain heads=12 requests=192: median 87.73 us [87.59, 88.00]
$ python bench_kda.py 12 16,24,32,48,64,96,128,192 deferred
deferred heads=12 requests=16: median 21.65 us [21.49, 21.79]
deferred heads=12 requests=24: median 23.55 us [23.41, 23.70]
deferred heads=12 requests=32: median 24.15 us [24.10, 24.23]
deferred heads=12 requests=48: median 32.49 us [32.17, 32.68]
deferred heads=12 requests=64: median 43.94 us [43.51, 44.10]
deferred heads=12 requests=96: median 56.85 us [56.66, 57.02]
deferred heads=12 requests=128: median 74.17 us [74.05, 74.29]
deferred heads=12 requests=192: median 102.04 us [101.87, 102.50]
$ python bench_kda.py 96 9,16 plain
plain heads=96 requests=9: median 40.57 us [40.50, 40.69]
plain heads=96 requests=16: median 64.11 us [63.85, 64.40]
$ python bench_kda.py 96 4,8,16 deferred
deferred heads=96 requests=4: median 24.72 us [24.62, 24.84]
deferred heads=96 requests=8: median 44.73 us [44.31, 44.98]
deferred heads=96 requests=16: median 74.33 us [74.15, 74.53]
## 64b5d62393 Python 3.14.10
$ python bench_kda.py 12 16,24,72,96,128,192 plain
plain heads=12 requests=16: median 13.79 us [13.78, 13.80]
plain heads=12 requests=24: median 14.41 us [14.40, 14.42]
plain heads=12 requests=72: median 33.03 us [33.00, 33.07]
plain heads=12 requests=96: median 42.43 us [42.39, 42.47]
plain heads=12 requests=128: median 56.23 us [56.14, 56.26]
plain heads=12 requests=192: median 79.41 us [79.36, 79.49]
$ python bench_kda.py 12 16,24,32,48,64,96,128,192 deferred
deferred heads=12 requests=16: median 16.89 us [16.89, 16.90]
deferred heads=12 requests=24: median 17.76 us [17.75, 17.77]
deferred heads=12 requests=32: median 23.85 us [23.83, 23.86]
deferred heads=12 requests=48: median 29.60 us [29.56, 29.64]
deferred heads=12 requests=64: median 39.15 us [39.12, 39.18]
deferred heads=12 requests=96: median 50.16 us [50.09, 50.20]
deferred heads=12 requests=128: median 67.68 us [67.58, 67.85]
deferred heads=12 requests=192: median 94.30 us [94.15, 94.42]
$ python bench_kda.py 96 9,16 plain
plain heads=96 requests=9: median 33.17 us [33.12, 33.20]
plain heads=96 requests=16: median 56.30 us [56.24, 56.35]
$ python bench_kda.py 96 4,8,16 deferred
deferred heads=96 requests=4: median 24.38 us [24.33, 24.40]
deferred heads=96 requests=8: median 39.61 us [39.59, 39.64]
deferred heads=96 requests=16: median 68.25 us [68.22, 68.34]
```

repro_indexer.py
                              """FP8 indexer logits race: repeat one input, count the runs whose logits differ.

Run from a vLLM checkout: python repro_indexer.py <case> <runs>
"""
import sys
from types import SimpleNamespace as NS

import cutlass
import cutlass.cute as cute
import torch
from cutlass import Int32
from cutlass.cute.runtime import make_fake_stream

sys.path[:0] = [".", "tests/models/kimi_k3/nvidia/specialized_decode"]
import test_specialized_decode_dsa as T
from vllm.models.kimi_k3.nvidia.specialized_decode.cutedsl.common.host import stream, to_cute
from vllm.models.kimi_k3.nvidia.specialized_decode.cutedsl.dsa.indexer import FusedIndexer

dev = torch.device("cuda")

class Busy:
    """An unrelated kernel for a second stream: shared-memory traffic on every SM."""

    @cute.jit
    def __call__(self, out, s):
        self.kernel(out).launch(grid=(304, 1, 1), block=(256, 1, 1), smem=8192, stream=s)

    @cute.kernel
    def kernel(self, out):
        tid, _, _ = cute.arch.thread_idx()
        smem = cutlass.utils.SmemAllocator()
        buf = cute.make_tensor(smem.allocate_array(Int32, 2048), cute.make_layout((2048,)))
        x = Int32(tid)
        for i in cutlass.range(3000, unroll=1):
            x = x + buf[((tid % 32) * 32 + (tid // 32) * 128 + i) & 2047]
            buf[((tid % 32) * 32 + i) & 2047] = x
        if tid == 0:
            out[0] = x

sink = torch.zeros(4, dtype=torch.int32, device=dev)
busy, side, pending = cute.compile(Busy(), to_cute(sink), make_fake_stream()), torch.cuda.Stream(), []

def keep_busy():
    with torch.cuda.stream(side):
        while pending and pending[0].query():
            pending.pop(0)
        while len(pending) < 6:
            busy(to_cute(sink), stream(dev))
            pending.append(torch.cuda.Event())
            pending[-1].record()

case, runs = sys.argv[1], int(sys.argv[2])
contexts, q = T.FUSED_INDEXER_CASES[case]
rows = len(contexts) * q
x = T.fused_indexer_inputs(contexts, q, T.GAP, False, len(contexts) * 131 + q)
indexer = NS(k_cache=NS(kv_cache=x.index), topk_tokens=2048, max_model_len=1 << 20)
fused = FusedIndexer(indexer, [(rows, q)], dev, max(64, rows), page=2048)
decode = NS(seq_lens=x.ends[:rows].view(rows, 1), block_table=x.table.repeat_interleave(q, 0))
query = x.query.view(torch.uint8)
n = q * 128 * sum(-(-int(c) // 128) for c in x.ends[q - 1 : rows : q].tolist())
logits = fused.logits[:n]

def score():
    logits.fill_(-1)
    fused.score(query, x.weights, decode, rows, q)

votes = []
for _ in range(9):
    score()
    torch.cuda.synchronize()
    votes.append(logits.clone())
reference = torch.stack(votes).mode(0).values
for name in ("idle", "busy second stream"):
    wrong = []
    for _ in range(runs):
        if name != "idle":
            keep_busy()
        score()
        wrong.append((logits != reference).sum())
    wrong = torch.stack(wrong)
    bad = int((wrong > 0).sum())
    print(f"{case}, {name}: {bad} of {runs} runs with wrong logits (worst: {int(wrong.max())} of {n} values) {'FAIL' if bad else 'PASS'}", flush=True)

bench_kda.py
                              """KDA decode kernels under CUDA graph replay (cold L2: rotating state buffers).

Run from a vLLM checkout: python bench_kda.py <heads> <requests,...> <plain|deferred>
"""
import statistics
import sys
from types import SimpleNamespace as NS

import torch

sys.path[:0] = [".", "tests/models/kimi_k3/nvidia/specialized_decode"]
import test_specialized_decode_kda_fused as F

heads, sizes, mode = int(sys.argv[1]), [int(r) for r in sys.argv[2].split(",")], sys.argv[3]
dev, q, dim = torch.device("cuda"), 5, heads * F.D
for requests in sizes:
    gen = torch.Generator(device=dev).manual_seed(requests)
    slots = 1 + requests
    copies = max(3, -(-(600 << 20) // (slots * heads * F.D * F.D * 4)))
    sets = []
    for c in range(copies):
        conv = torch.randn(slots, 3 * dim, q + 2, device=dev, generator=gen).bfloat16()
        state = torch.randn(slots, heads, F.D, F.D, device=dev, generator=gen) * 0.1
        out = torch.empty(requests * q, dim, device=dev, dtype=torch.bfloat16)
        sets.append((conv, state, F._step_inputs(heads, 7 + c, requests * q), out))
    rec = F.allocate_records(requests, heads, q, F.D, torch.bfloat16, dev)
    rec.correction.zero_()
    rec.key_gate.zero_()
    table = torch.arange(1, slots, dtype=torch.int32, device=dev).view(-1, 1)
    accepted = torch.ones(requests, dtype=torch.int32, device=dev)
    pending = torch.full((requests,), 4, dtype=torch.int32, device=dev)
    order = torch.randperm(requests, device=dev, generator=gen).int()
    deferred = NS(record_rows=order, pending=pending) if mode == "deferred" else None
    layer = F._layer(heads, 3, rec, sets[0][:2])
    if mode == "plain":
        layer.recoverssm_backend = "none"
    kda = F.PreparedKda(layer, {(requests, q): (F._pitch(heads), 0)}, True)
    kda.prepare_caches(sets[0][:2])

    def steps():
        for conv, state, x, out in sets:
            kda.run(x, out, caches=(conv, state), slots=table, accepted=accepted, q=q, deferred=deferred)

    steps()
    torch.cuda.synchronize()
    graph = torch.cuda.CUDAGraph()
    with torch.cuda.graph(graph):
        steps()
    times = []
    for _ in range(12):
        for _ in range(3):
            graph.replay()
        start, end = (torch.cuda.Event(enable_timing=True) for _ in range(2))
        start.record()
        for _ in range(20):
            graph.replay()
        end.record()
        torch.cuda.synchronize()
        times.append(start.elapsed_time(end) * 1000 / (20 * copies))
    print(f"{mode} heads={heads} requests={requests}: median {statistics.median(times):.2f} us [{min(times):.2f}, {max(times):.2f}]", flush=True)

Fence placement and warp divergence (instrumented harness, Python 3.12)With 192 loads per thread queued ahead of the scale read, all 1,000 runs were wrong without the fence, and also with a 1.6 us delay in its place; none with it. `compute-sanitizer` 2026.4 still reports a missing fence: it only accepts one on the reading thread, which was up to 4% slower in the scorer and 9% in `KdaFusedWS`.

Warp divergence at the scan's first shuffle, 150 launches per row, 12 heads:

KernelRequestsLaunches with a diverged warp, `main`This PRConverged item, `main`Diverged item, `main`

`KdaWS`7295%0%4.2 us12.6 us

`KdaWS`12886%0%4.5 us13.2 us

`KdaWS`19296%0%4.6 us13.3 us

`KdaFusedWS`6491%0%5.0 us13.5 us

`KdaFusedWS`128100%0%5.3 us14.1 us

The probe itself removed the `KdaFusedWS` slowdown at 16-24 requests, so that gain is not explained by this.

No duplicate: [#73516](https://github.com/vllm-project/vllm/pull/73516) (draft) edits the same files but does not include these changes.

 Pull Request Checklist - I used vLLM's `/pr-checklist` skill. (Mandatory for agents, optional for humans).
- AI assistance was used during the creation of this PR.
- **Design Fit:** Minimizes impact on core components, reuses existing functionality, and justifies added complexity.
- **Testing and Validation:** Validates the change and ensures any added tests are meaningful and reliable, with CI coverage or documented CI resource constraints and validation performed outside CI.
- **Code Quality and Style:** Keeps code and comments clear and concise, and updates relevant documentation and examples.
- **Pull Request Contents:** Includes a brief summary and relevant links, supports claims with evidence, explains root causes and implementation trade-offs, and follows the contributing guide.

AI assistance: Claude Code with Claude Opus 5.6.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

[gau-nernst](https://github.com/gau-nernst) and others added 3 commits [December 24, 2026 14:13](#commits-pushed-fdb6599)

[https://github.com/gau-nernst](https://github.com/gau-nernst) [https://github.com/claude](https://github.com/claude)

`[Bugfix][Kimi K3] Fence scale reads before bulk refills in the FP8 in…`

`fdb6599`

                              …dexer scorer

The epilogue reads a tile's key scales through the generic proxy, and the
producer refills the slot through the async proxy. The barrier between them does
not order the two, so a refill could land before the read and scale the keys by
a later tile's scales.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Signed-off-by: Thien Tran <gau.nernst@yahoo.com.sg>

[https://github.com/gau-nernst](https://github.com/gau-nernst) [https://github.com/claude](https://github.com/claude)

`[Kimi K3] Fence state page reads before bulk refills in the KDA scans`

`92c8440`

                              KdaWS and KdaFusedWS have the same pattern as the FP8 indexer scorer: generic
reads of the state page, an mbarrier arrive, then a cp.async.bulk refill, and
the generated code does not wait for the reads before the arrive. No wrong
output was reproduced here, so this is a precaution: the fused scan writes its
state back, where a bad read would persist. The cost is under 0.4%.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Signed-off-by: Thien Tran <gau.nernst@yahoo.com.sg>

[https://github.com/gau-nernst](https://github.com/gau-nernst) [https://github.com/claude](https://github.com/claude)

`[Perf][Kimi K3] Reconverge warps before the KDA scans`

`c0dcb07`

                              ptxas cannot prove that the warp is converged after the operand barrier wait,
so it adds a divergence check and a fallback copy of the scan with a
WARPSYNC.COLLECTIVE at every shuffle. Warps do diverge there, and the fallback
is about 3x slower. A warp sync after the wait removes both. KdaWS also takes
the wait through CuTeDSL's mbarrier_wait, 2-3% faster than the inline-assembly
loop.

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Signed-off-by: Thien Tran <gau.nernst@yahoo.com.sg>

[https://github.com/apps/mergify](https://github.com/apps/mergify) [mergify](https://github.com/apps/mergify) Bot added [kimi](https://github.com/vllm-project/vllm/issues?q=state%3Aopen%20label%3Akimi) [bug](https://github.com/vllm-project/vllm/issues?q=state%3Aopen%20label%3Abug) labels [Dec 24, 2026](#event-40538147514)

[https://github.com/gau-nernst](https://github.com/gau-nernst)

[gau-nernst](https://github.com/gau-nernst) marked this pull request as ready for review [December 24, 2026 06:21](#event-40538182950)

[https://github.com/gau-nernst](https://github.com/gau-nernst)

### gau-nernst commented Dec 24, 2026

        Copy link     Copy Markdown

 Contributor   Author

/ci run

[https://github.com/vllm-agent](https://github.com/vllm-agent)

`Merge branch 'main' into fix-k3-indexer-scale-race`

`b0c8762`

[https://github.com/apps/github-actions](https://github.com/apps/github-actions)

### github-actions Bot commented Dec 24, 2026

        Copy link     Copy Markdown

✅ Triggered [Buildkite CI #112912](https://buildkite.com/vllm/ci/builds/112912) for commit `b0c876216872`.

ℹ️ This PR is 16 commits behind upstream `main`. Merged upstream `main` into this branch as `b0c876216872` before starting CI. Pull the branch before pushing more changes.

[https://github.com/ZJY0516](https://github.com/ZJY0516)

** [ZJY0516](https://github.com/ZJY0516) ** approved these changes  [Dec 24, 2026](#pullrequestreview-6492139730)

[View reviewed changes](https://github.com/vllm-project/vllm/pull/77413/files/b0c87621687256d1fcda764890cdc80eef523521)

[https://github.com/gau-nernst](https://github.com/gau-nernst)

[gau-nernst](https://github.com/gau-nernst) enabled auto-merge (squash) [December 24, 2026 06:40](#event-40539951352)

[https://github.com/apps/github-actions](https://github.com/apps/github-actions) [github-actions](https://github.com/apps/github-actions) Bot added the [ready](https://github.com/vllm-project/vllm/issues?q=state%3Aopen%20label%3Aready) label [Dec 24, 2026](#event-40539959755)

[https://github.com/gau-nernst](https://github.com/gau-nernst)

[gau-nernst](https://github.com/gau-nernst) merged commit [`34925c2`](https://github.com/vllm-project/vllm/commit/34925c2e8866429a2ab5d4492bf0107d240ca1d7) into   vllm-project:main   [Dec 24, 2026](https://github.com/vllm-project/vllm/pull/77413#event-40559730489)59 checks passed

 This file contains hidden or bidirectional Unicode text that may be interpreted or compiled differently than what appears below. To review, open the file in an editor that reveals hidden Unicode characters. [Learn more about bidirectional Unicode characters](https://github.co/hiddenchars) [Show hidden characters](https://github.com/vllm-project/vllm/pull/{{ revealButtonHref }})

[Sign up for free](https://github.com/join?source=comment-repo) **to join this conversation on GitHub**. Already have an account? [Sign in to comment](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fvllm-project%2Fvllm%2Fpull%2F77413)

### Labels

[bug](https://github.com/vllm-project/vllm/issues?q=state%3Aopen%20label%3Abug) [kimi](https://github.com/vllm-project/vllm/issues?q=state%3Aopen%20label%3Akimi) [ready](https://github.com/vllm-project/vllm/issues?q=state%3Aopen%20label%3Aready)

### 3 participants

[https://github.com/gau-nernst](https://github.com/gau-nernst) [https://github.com/ZJY0516](https://github.com/ZJY0516) [https://github.com/vllm-agent](https://github.com/vllm-agent)

---
原文链接：https://github.com/vllm-project/vllm/pull/77413
