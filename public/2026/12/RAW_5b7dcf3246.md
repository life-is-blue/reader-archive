---
id: "RAW_5b7dcf3246"
title: "[性能] diffusion/minimax-h3：加速音频 VAE 重采样并平衡多 GPU 解码切片，作者 BBuf · Pull Request #60907 · sgl-project/sglang"
url: "https://github.com/sgl-project/sglang/pull/60907"
source: "sglang · Open PRs"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-23T19:25:07.000Z"
score: 92
read_time_min: 6
---

# [性能] diffusion/minimax-h3：加速音频 VAE 重采样并平衡多 GPU 解码切片，作者 BBuf · Pull Request #60907 · sgl-project/sglang

> SGLang 提案在 MiniMax-H3 测试中将独立音频 VAE 解码提速 3.08 倍，并通过平衡切片使双 H200 解码阶段耗时降低约 5%。exact 模式保持参考输出。

## 核心要点

- **引入用于上采样和下采样的融合 Triton 内核，加速音频 VAE 解码**：新融合内核取代了分离的 cuDNN 深度卷积和转置操作，使真实的 127 层 FP32 确定性 MiniMaxH3AudioVAE.decode() 延迟降低 3.08×，同时保持结果逐位精确。
- **在加载时折叠 weight_norm 参数化，并通过 VaeFastPathGate 启用融合重采样**：权重归一化参数在模型初始化期间折叠，使各质量档位下的权重逐位精确；只有当质量档位要求精确行为时，才会有条件地启用融合重采样。
- **根据解码 world size 和片段时长调整音频切片重叠预算**：不再使用固定的 12-tile 常量，而是根据 world size 和延迟调整重叠预算，从而消除多 GPU 解码中 Window 0 之后的 rank 负载不均和 AllGather 停顿。
- **为快速路径精度和切片预算扩展添加全面的单元测试**：测试覆盖 UpSample1d/DownSample1d 的 FP64 参照值精度、权重折叠，以及不同 world size 和时长下的切片预算行为，确保功能正确且稳健。

## 正文

[Skip to content](#start-of-content)

{{ message }}

[https://github.com/BBuf](https://github.com/BBuf)
### BBuf commented Dec 23, 2026 • edited by github-actions Bot

        Copy link     Copy Markdown

 Collaborator

## Summary

Accelerates MiniMax-H3 FL2VA audio and video VAE decoding (`MiniMaxH3AudioVAE` + `MiniMaxH3DecodingStage`) on CUDA with **zero new CLI flags or environment variables**:

- Cuts real 127-layer FP32 deterministic `MiniMaxH3AudioVAE.decode()` (`[1, 128, 207] -> [1, 1, 165600]`) by **3.08× (`101.85 ms -> 33.09 ms`, `-68.76 ms`)** while achieving **lower** FP64-oracle RMS error than eager (`0.9874×`) and remaining 100% bitwise identical at `quality="exact"`.
- Eliminates **86.6%** of Rank 0 `AllGather` stall (`231.54 ms -> 31.13 ms`) and **84.8%** of Rank 0/Rank 1 Video VAE compute skew (`213.16 ms -> 32.35 ms`) on 2-GPU H200, reducing synchronized `MiniMaxH3DecodingStage` latency by **-5.22% (`-121.05 ms`, `12/12` faster, `10.7×` above A/A noise)** on 2-GPU and **-1.72% (`-70.29 ms`, `8/8` faster, `10.3×` above A/A noise)** on 1-GPU.

### Root Cause

Separate CUDA-only profiling (`activities=["CUDA"]`, all ranks) of MiniMax-H3 FL2VA (`1344x768`, 124 frames, 24 fps + 32 kHz audio) on 2× NVIDIA H200 SXM revealed two independent decoding bottlenecks:

- **Deterministic FP32 `UpSample1d` / `DownSample1d` overhead in `MiniMaxH3AudioVAE` (`alias_free.py`, `bigvgan.py`)**: Under `_deterministic_audio_decode_context()` (`allow_tf32=False, cudnn.deterministic=True`), 127 `Activation1d` blocks execute depthwise `F.conv_transpose1d(..., groups=C)` (`UpSample1d`, ratio=2, kernel=12) and replicate-padded `F.conv1d(..., groups=C)` (`DownSample1d`, stride=2, kernel=12).
- cuDNN dispatches these depthwise 12-tap kernels through `dgrad_implicit_gemm_f32` (`43.64 ms`, 445 calls), `genericTranspose_kernel ` (`37.39 ms`, 880 calls), `dgrad2d_grouped_direct_kernel` (`14.18 ms`, 90 calls), and `conv_depthwise` (`6.81 ms`, 127 calls) — spending **`~102 ms`** in resampling alone — while all 172 `weight_norm` parametrizations recompute `weight_g * weight_v / ||weight_v||` on every decode.

- **Post-Window-0 rank imbalance in 2-GPU `MiniMaxH3DecodingStage._audio_tile_plan` (`decoding.py`)**: `_OVERLAP_AUDIO_TILES = 12` was a fixed constant applied across every temporal window via `zip(takers, ...)` (`len(takers) = world_size - 1`).
- On 2-GPU (`world_size = 2`), `takers` has length `1`, so Rank 0 gave 1 tile per window to Rank 1 across **all 7 temporal windows** (`13 vs 15` tiles every window = `91 vs 105` tiles total), long after Rank 0's Audio VAE finished during Window 0. That created `+213.16 ms` of extra FP16 GEMM work and `+60.41 ms` of extra SDPA work on Rank 1, stalling Rank 0 in `ncclDevKernel_AllGather_RING` for **`231.54 ms`**.

### Changes

- **`python/sglang/kernels/ops/diffusion/conv/alias_free_triton.py`** (new) & **`python/sglang/kernels/ops/diffusion/__init__.py`**: Add fused single-pass **FP64-accumulating** Triton kernels `alias_free_upsample1d_r2_k12` and `alias_free_downsample1d_s2_k12` for ratio=2 / stride=2 12-tap Kaiser-sinc filters (`[B, C, T]` FP32 CUDA). Both load the 12 shared filter taps once into registers and fuse replicate clamping, strided resampling, `mul(2.0)`, and output cropping into a single kernel launch.

- **`python/sglang/multimodal_gen/runtime/models/vaes/alias_free.py`**: Mount `_sgl_gate: VaeFastPathGate | None` on `UpSample1d` and `LowPassFilter1d`, dispatching the fused Triton path on NVIDIA CUDA FP32 inference (`not is_rocm()`, `not torch.compiler.is_compiling()`) only when the gate is enabled (`quality="lossless"` / `"high"`). `quality="exact"`, ROCm, NPU, CPU, training, and custom filter configurations fall back cleanly to eager PyTorch.

- **`python/sglang/multimodal_gen/runtime/models/vaes/minimax_h3_vae_cuda_opt.py`**: Extend `maybe_optimize_minimax_h3_vae()` to handle `MiniMaxH3AudioVAE`: Fold all `weight_norm` parametrizations at load time via `remove_parametrizations(..., "weight", leave_parametrized=True)` (skipping `meta` tensors; **bit-exact** across all quality tiers including `"exact"`).
- Bind a shared `VaeFastPathGate` to all `UpSample1d` and `LowPassFilter1d` submodules so `use_vae_fast_path(audio_vae, ...)` activates/disables the fused resampling cleanly per request.

- **`python/sglang/multimodal_gen/runtime/pipelines_core/stages/model_specific_stages/minimax_h3/stages/decoding.py`**: Activate `use_vae_fast_path(audio_vae, use_fast_audio)` around `_run_audio_vae` decode (matching the existing Video VAE quality-tier gating).
- Add `_overlap_audio_tile_budget(decode_world_size, fast_audio=..., audio_latent_frames=...)` scaling the overlap head-start budget by `decode_world_size`, clip duration (`audio_latent_frames / 207.0`), and whether fast audio resampling is active (`target_head_start = 2.0` vs `8.0` tiles, `budget = round(target_head_start * (W - 1) / W)`), so Rank 0 sheds only the Window-0 Audio overlap (`budget = 1` on 2-GPU 5s fast audio -> `13 vs 15` in Window 0, balanced `14 vs 14` in Windows 1..6) while preserving `_audio_tile_plan(overlap)` and `_start_owner_audio(latent, args, finish)` method signatures.

- **`python/sglang/multimodal_gen/test/unit/test_minimax_h3_audio_vae_fast_path.py`** (new): Unit tests covering `UpSample1d` / `DownSample1d` FP64-oracle accuracy across all BigVGAN channel/length shapes (`C=512..4, T=1..165600`), non-contiguous inputs, NaN/Inf parity, load-time `weight_norm` bit-exact folding, `quality="exact"` vs `"lossless"` gate enforcement, and `_overlap_audio_tile_budget` across `world_size=(1, 2, 4, 8)` and durations.

### Verification

**Hardware**: 2× NVIDIA H200 SXM (SM90, 141 GiB, 700 W cap, NV18 NVLink), PyTorch `2.15.0+cu134`, Triton `3.9.0`.

**Model**: `MiniMaxAI/MiniMax-H3` (`fl2va`, `1344x768`, 124 frames, 24 fps + 32 kHz audio, `--disable-conditioning-cache --enable-torch-compile false --performance-mode speed --dit-cpu-offload false`, `SGLANG_DIFFUSION_SYNC_STAGE_PROFILING=1`, profiler OFF during timing).

#### 1. Real 127-Layer `MiniMaxH3AudioVAE.decode()` Benchmark & FP64 Oracle (`[1, 128, 207] -> [1, 1, 165600]`)

MetricSGLang `main` (`186e8e9b`)This PR (`d9fcd61f`)Delta / Ratio

Synchronized decode latency (CUDA events, 30 iters)`101.854 ms`**`33.093 ms`****`-68.761 ms` (`3.08×` faster)**

`quality="exact"` bitwise check (`torch.equal`)reference**`True` (0 ULP diff)**Bit-exact

FP64-oracle RMS error (`lossless` tier)`3.018e-7`**`2.980e-7`****`0.9874×` (more accurate)**

FP64-oracle MaxAbs error (`lossless` tier)`3.526e-6``3.943e-6``1.1183×` (`

FP64-oracle Mean signed bias`+1.260e-8``+1.247e-8`Unbiased

Direct `fast` vs `eager` waveform diff—`RMS = 1.906e-7` (`-134.4 dB`), `Max = 2.220e-6`Finite & lossless

#### 2. Fresh-Server Paired ABBA — `MiniMaxH3DecodingStage` (Profiler OFF)

Topology`A1_main` med`A2_main` med`B1_head` med`B2_head` medA/A NoisePaired Median DeltaSign FasterTelemetry (Temp / SM Clock)

**2-GPU Ulysses** (6 prompts × 4 arms = 12 pairs)`2277.73 ms``2274.02 ms`**`2142.42 ms`****`2155.96 ms`**`0.490%`**`-121.05 ms` (`-5.22%`, `10.7×` noise)****`12/12`**`60–71 °C`, `1484.6–1496.4 MHz`

**1-GPU** (4 prompts × 4 arms = 8 pairs)`4122.35 ms``4118.56 ms`**`4049.44 ms`****`4044.88 ms`**`0.167%`**`-70.29 ms` (`-1.72%`, `10.3×` noise)****`8/8`**`61–65 °C`, `1497.8–1500.9 MHz`

- Per-pair deltas on 2-GPU (12 pairs): `-5.78%, -5.15%, -5.08%, -5.13%, -5.29%, -4.61%, -6.15%, -4.54%, -5.57%, -4.97%, -6.10%, -5.49%`.
- Per-pair deltas on 1-GPU (8 pairs): `-1.49%, -1.70%, -2.04%, -1.88%, -1.21%, -1.42%, -1.88%, -1.74%`.
- Determinism & output parity: `A1 == A2` MD5 `100%`, `B1 == B2` MD5 `100%`, decoded video frames **`PSNR = inf dB`, `SSIM = 1.000000`** (100% pixel-exact across all prompts on both 1-GPU and 2-GPU; active-audio prompt `meas_3` is byte-identical on 2-GPU and `75.24 dB` post-AAC SNR on 1-GPU).

#### 3. Separate 2-GPU CUDA-Only Trace (`activities=["CUDA"]`, All Ranks)

Decode Kernel / Metric`main` (`186e8e9b`)This PR (`d9fcd61f`)Delta

Rank 0 `ncclDevKernel_AllGather_RING``231.54 ms` (10×)**`31.13 ms`** (10×)**`-200.41 ms` (`-86.6%`)**

Rank 0 vs Rank 1 FP16 GEMM (`nvjet_sm90_hsh`) skew`1137.40 vs 1350.56 ms` (`213.16 ms`)`1245.06 vs 1277.41 ms` (**`32.35 ms`**)**`-84.8%` skew**

Rank 0 vs Rank 1 SDPA skew`298.27 vs 358.68 ms` (`60.41 ms`)`329.06 vs 339.61 ms` (**`10.55 ms`**)**`-82.5%` skew**

Audio `dgrad_implicit_gemm_f32``43.64 ms` (445×)`1.12 ms` (5×)**`-42.52 ms` (`-97.4%`)**

Audio `genericTranspose_kernel``37.39 ms` (880×)**`0.00 ms` (0×)****`-37.39 ms` (`-100%`)**

Audio `dgrad2d_grouped_direct_kernel` + `conv_depthwise``20.99 ms` (217×)**`0.00 ms` (0×)****`-20.99 ms` (`-100%`)**

Replacement Triton `alias_free_upsample1d` + `downsample1d``0.00 ms`**`9.87 ms`** (254×)**`10.3×` faster resampling**

#### 4. Unit Tests & Lint

- `pytest -q test_minimax_h3_audio_vae_fast_path.py test_minimax_h3_audio_decode_order.py test_minimax_h3_vae_fast_path.py test_minimax_h3_vae_parallel_modes.py test_minimax_h3_image_vae.py loader/test_vae_loader.py`: **118 passed, 19 skipped, 0 failed (30 subtests passed)**.
- `ruff format --check` and `ruff check --select F,E9,W6` on all 6 touched files: **PASS**.

### CI States

Latest PR Test (Base): ⊘ **Skipped** -- a maintainer comments `/tag-and-rerun-ci` to run CI tests.

                              Latest PR Test (Extra): ⊘ **Skipped** -- `run-ci-nv-extra` is deprecated. Use `/rerun-test ` for the affected tests.

                              Latest PR Test (AMD ROCm 10): ⊘ **Skipped** -- a maintainer comments `/tag-and-rerun-ci` to run CI tests.

Tip

Base CI only covers the core cases, and its workload may not exercise your change. Use `/rerun-test` to run the tests your change touches, or copy this prompt for an agent:

```
Find the registered tests this PR affects and run them with /rerun-test, following https://github.com/sgl-project/sglang/blob/main/.agents/skills/rerun-test/SKILL.md
```

[https://github.com/BBuf](https://github.com/BBuf)

`Accelerate MiniMax-H3 audio VAE resampling and balance multi-GPU deco…`

`cb245ad`

                              …de tiles

Optimize MiniMax-H3 audio and video VAE decoding on CUDA:
- Add fused single-pass FP64-accumulating Triton kernels for 2x 12-tap Kaiser-sinc UpSample1d and DownSample1d (alias_free_triton.py), replacing cuDNN dgrad implicit GEMM + NCHW/NHWC transpose pairs under deterministic FP32 audio decode.
- Fold MiniMax-H3 Audio VAE weight_norm parametrizations at load (bit-exact across all quality tiers) and gate the fused Triton resampling under VaeFastPathGate so quality="exact" remains bit-identical to eager.
- Scale MiniMaxH3DecodingStage._audio_tile_plan overlap budget by decode world size and clip duration rather than a fixed 12-tile constant, eliminating post-Window-0 rank imbalance and AllGather stalls on 2-GPU and multi-GPU video decodes.

[https://github.com/BBuf](https://github.com/BBuf)

[BBuf](https://github.com/BBuf) requested review from [1am9trash](https://github.com/1am9trash), [AgainstEntropy](https://github.com/AgainstEntropy), [HaiShaw](https://github.com/HaiShaw), [kevin-mii](https://github.com/kevin-mii), [mickqian](https://github.com/mickqian), [niehen6174](https://github.com/niehen6174), [ping1jing2](https://github.com/ping1jing2), [rwang5203](https://github.com/rwang5203), [yichiche](https://github.com/yichiche) and [yingluosanqian](https://github.com/yingluosanqian) as [code owners](https://github.com/sgl-project/sglang/blob/9dd51fd9767171e241c66fad03adb186560babaf/.github/CODEOWNERS#L9) [December 23, 2026 11:25](#event-40417137604)

[https://github.com/apps/claude](https://github.com/apps/claude)

** [claude](https://github.com/apps/claude) Bot ** reviewed  [Dec 23, 2026](#pullrequestreview-6478293422)

[View reviewed changes](https://github.com/sgl-project/sglang/pull/60907/files/cb245ad51f34f2ce8f2be072c78690b32b7e6fc0)

### claude Bot left a comment

        Copy link     Copy Markdown

## Claude Code Review

This pull request is from a fork — automated review is disabled. A repository maintainer can comment `@claude review` to run a one-time review.

[https://github.com/apps/github-actions](https://github.com/apps/github-actions) [github-actions](https://github.com/apps/github-actions) Bot added [diffusion](https://github.com/sgl-project/sglang/issues?q=state%3Aopen%20label%3Adiffusion) [jit-kernel](https://github.com/sgl-project/sglang/issues?q=state%3Aopen%20label%3Ajit-kernel) labels [Dec 23, 2026](#event-40417160854)

### This branch has not been deployed

 No deployments

 This file contains hidden or bidirectional Unicode text that may be interpreted or compiled differently than what appears below. To review, open the file in an editor that reveals hidden Unicode characters. [Learn more about bidirectional Unicode characters](https://github.co/hiddenchars) [Show hidden characters](https://github.com/sgl-project/sglang/pull/{{ revealButtonHref }})

[Sign up for free](https://github.com/join?source=comment-repo) **to join this conversation on GitHub**. Already have an account? [Sign in to comment](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fsgl-project%2Fsglang%2Fpull%2F60907)

### Labels

[diffusion](https://github.com/sgl-project/sglang/issues?q=state%3Aopen%20label%3Adiffusion) [jit-kernel](https://github.com/sgl-project/sglang/issues?q=state%3Aopen%20label%3Ajit-kernel)

### 1 participant

[https://github.com/BBuf](https://github.com/BBuf)

---
原文链接：https://github.com/sgl-project/sglang/pull/60907
