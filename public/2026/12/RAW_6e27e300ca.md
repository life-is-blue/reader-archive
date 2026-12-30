---
id: "RAW_6e27e300ca"
title: "如何自托管文本转语音模型？需要什么样的 GPU？"
url: "https://dev.to/viswaretas_kotra/how-do-you-self-host-a-text-to-speech-model-and-what-gpu-does-it-need-1nn5"
source: "DEV Community: machinelearning"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-26T03:24:52.000Z"
score: 90
read_time_min: 9
---

# 如何自托管文本转语音模型？需要什么样的 GPU？

> 文章介绍了哪些开源 TTS 模型可以自托管、它们对 GPU 显存和成本的要求，以及如何在 Nodus 上运行这些模型以处理流式或批量任务。

## 核心要点

- **开源 TTS 模型足够小，可以装进单张 16‑24 GB GPU。**：这些模型的参数规模从 82 M 到 1.8 B 不等；像 L4 这样的 16‑24 GB 显卡可以运行其中任何一种，并支持少量并发流。
- **GPU 显存需求主要由并发量决定，而非模型大小。**：KV 缓存会随同时处理的请求数量增加；并发量较低到中等时，16 GB 显卡就够用，而批量服务可能需要 30‑40 GB。
- **每小时音频的成本会因模型和硬件而有很大差异。**：按 Nodus 的价格计算，价格较低的 L4 每小时收费 $0.43，生成一小时音频的成本会因模型和并发量而在 $0.37‑$0.14 之间。对于低用量场景，使用 H100 进行批量服务比让 L4 始终运行更划算。
- **流式与批量部署需要采用不同的并发策略。**：流式处理通过限制并发请求来降低延迟；批量任务则可以通过使用多个工作进程来最大化吞吐量，Nodus 的函数示例展示了这一点。
- **部署前必须核实许可条款和商业用途限制。**：部分模型（例如 VibeVoice）仅供研究使用，Kyutai 要求注明来源，还有一些模型禁止未经许可用于商业声音克隆。

## 正文

Most open text-to-speech models fit on a single 16 to 24 GB GPU, because they are small: Kokoro has 82 million parameters, and Chatterbox, Qwen3-TTS, Dia and Kyutai TTS sit between 0.5 and 1.8 billion. On Nodus you can serve one behind vLLM-Omni's OpenAI-compatible speech endpoint on an NVIDIA L4, listed at $0.430/hr on the [Nodus pricing page](https://www.nodus-compute.ai/pricing/), or render a backlog of text in parallel with Nodus Functions. What decides the bill is audio throughput, and the published measurements work out to roughly $0.08 to $0.37 of GPU time per hour of generated speech.

The model facts below come from each model's own Hugging Face card or GitHub README, and the serving numbers from the vLLM-Omni project's published recipes, all checked December 25, 2026. Costs are our arithmetic on those figures and on Nodus list prices. We did not benchmark any model for this post.

## Which open TTS models can you self-host?

Start from the license, because several popular voices cannot be used commercially. The table lists models whose cards give a license, a size and a way to run them.

ModelLicenseSizeOutputStreaming

[Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M)Apache 2.082M24 kHzYields audio chunk by chunk from a Python generator

[Chatterbox](https://huggingface.co/ResembleAI/chatterbox)MIT500M24 kHzPCM and WAV streaming in vLLM-Omni

[Qwen3-TTS](https://huggingface.co/Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice)Apache 2.00.6B and 1.7B24 kHzYes, first packet in as little as 97 ms per the card

[Dia-1.6B](https://huggingface.co/nari-labs/Dia-1.6B-0626)Apache 2.01.6B44.1 kHzNot documented

[Kyutai TTS 1.6B](https://huggingface.co/kyutai/tts-1.6b-en_fr)CC BY 4.01.8B (per the card)24 kHzYes, starts speaking from the first few words

[VibeVoice-Realtime-0.5B](https://huggingface.co/microsoft/VibeVoice-Realtime-0.5B)MIT, research use per the card0.5B24 kHzYes, about 300 ms to first audio

Sample rates come from each card's example code or config: Kokoro writes at 24,000 Hz, Dia at 44,100 Hz, and the [Qwen3-TTS tokenizer config](https://huggingface.co/Qwen/Qwen3-TTS-Tokenizer-12Hz/blob/main/config.json) outputs 24,000 Hz. Chatterbox's 24 kHz is from the [vLLM-Omni TTS guide](https://github.com/vllm-project/vllm-omni/tree/main/examples/online_serving/text_to_speech), and Kyutai's from its Mimi codec, which the [Moshi README](https://github.com/kyutai-labs/moshi) says processes 24 kHz audio.

Read the fine print on three of them. Microsoft's VibeVoice card says the realtime model is for research and does not recommend commercial use without further testing. Kyutai's CC BY 4.0 requires attribution. Outside the table, XTTS-v2 ships under the Coqui Public Model License and Mistral's Voxtral-4B-TTS-2603 under CC BY-NC 4.0, so check both before shipping a product on them.

The models also differ in what they are for. Dia generates two-speaker dialogue with laughs and coughs. Qwen3-TTS covers 10 languages with preset speakers, voice design from a text description, and voice cloning from a 3-second clip. Kyutai TTS is built to start speaking before the full text arrives, which suits an LLM voice agent.

## How much GPU memory does a TTS model need?

Less than you would guess from an LLM: the weights are small, and what grows is the cache for concurrent requests. Kokoro's weights file is 327,212,226 bytes, about 0.33 GB. Dia's [GitHub README](https://github.com/nari-labs/dia) measured about 4.4 GB in bfloat16 and 7.9 GB in float32 on an RTX 4090, while its older model card still says around 10 GB.

Serving engines reserve more than the weights. vLLM-Omni's [Qwen3-TTS recipe for a 16 GB RTX 4070 Ti SUPER](https://github.com/vllm-project/vllm-omni/blob/main/recipes/Qwen/Qwen3-TTS-RTX4070TiSUPER.md) recorded a peak of 9,768 MiB (10.2 GB) for the 0.6B model under 8 concurrent requests. That breaks down into 2.39 GiB of weights across two stages, a 2.01 GiB KV cache and graphs and activations.

At the other end, the [Chatterbox H100 recipe](https://github.com/vllm-project/vllm-omni/blob/main/recipes/ResembleAI/Chatterbox-H100.md) sizes one H100 for 64 requests at once. Its weights are only 1.32 GiB, but 128 guided sequences need 30.0 GiB of cache, about 31.6 GiB (33.9 GB) in all.

[https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Farticles%2Fbx2pj6u9hx20oinxwp69.png](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Farticles%2Fbx2pj6u9hx20oinxwp69.png)
*Memory grows with concurrency, not model size: a 24 GB card holds any of these for a handful of streams.*

The rule that follows: a 16 or 24 GB card such as the L4 is enough unless you plan to run dozens of streams on one GPU. Buy memory for concurrency, not for the model. Our [VRAM guide for vision-language models](https://www.nodus-compute.ai/blog/self-host-vision-language-model/) applies the same weights-plus-cache arithmetic to image tokens.

## What does "real-time factor" mean on a model card?

It means two opposite things, so check which one you are reading. Dia's README reports "x2.1", meaning 2.1 seconds of audio per second of compute, so bigger is faster. vLLM-Omni reports generation time divided by audio length, so anything below 1 keeps up with playback and smaller is faster.

Only some projects publish a speed with the hardware named. Dia's README gives x2.1 on an RTX 4090 in bfloat16 with `torch.compile`, and x1.5 without it. Dia's card adds that an RTX A4000 generates about 40 tokens per second, with 86 tokens per second of audio, which is 40 / 86 = 0.47x real time.

Others are vaguer. Kyutai's card says the model batches to "75x generated audio per compute unit of time" without naming the GPU. VibeVoice's [GitHub docs](https://github.com/microsoft/VibeVoice/blob/main/docs/vibevoice-realtime-0.5b.md) say an NVIDIA T4 achieves real time. Kokoro's card gives no speed at all, so measure it yourself before you size a fleet.

## What does an hour of generated audio cost?

Divide the GPU's hourly price by how many seconds of audio it produces per second. That gives the GPU cost of one hour of speech, assuming the GPU is busy the whole time. We applied it to every published figure that names hardware Nodus lists.

SetupPublished speedGPU priceGPU cost per audio hour

Dia, RTX A4000, 1 stream0.47x (card)$0.173/hr$0.372

Dia, RTX 4090, 1 stream, compiled2.1x (README)$0.290/hr$0.138

Chatterbox, 1 H100, 16 clients19.5 s audio/s$2.600/hr$0.133

Chatterbox, 1 H100, 64 clients30.5 s audio/s$2.600/hr$0.085

Qwen3-TTS 1.7B, 2 H100s, 16 clients55.4 s audio/s$5.200/hr$0.094

Qwen3-TTS 1.7B, 2 H100s, 64 clients68.7 s audio/s$5.200/hr$0.076

*Prices checked December 25, 2026, listed on the [Nodus pricing page](https://www.nodus-compute.ai/pricing/): RTX A4000 $0.173/hr, RTX 4090 $0.290/hr, H100 SXM $2.600/hr. Throughputs from the Chatterbox H100 recipe's nightly matrix, which ran Qwen3-TTS on two GPUs, so we price it at 2 x $2.600.*

The Dia A4000 row is $0.173 x 86 / 40. The Chatterbox rows use the built-in voice; with a cloned voice at 16 clients, throughput drops to 16.5 seconds per second, or $0.158 per audio hour. The recipe's prompts are short, about 4 seconds of audio each, so long narration may behave differently.

[https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Farticles%2Fc99xgyz5gzvmhv8snaa7.png](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Farticles%2Fc99xgyz5gzvmhv8snaa7.png)
*Packing more requests onto a big GPU beats a cheap GPU running one stream.*

These rows are not a fair contest between models. They mix single-stream tests with batched serving, different engines and different hardware. What they do show is that batching on one GPU cuts cost more than picking a cheaper card.

Idle time is the cost the table hides. An L4 kept on all day for a streaming endpoint is 24 x $0.430 = $10.32 a day whether anyone calls it or not. Kokoro's card cites hosted Kokoro APIs at under $0.06 per hour of audio as of April 2025. At that rate $10.32 buys about 172 hours of audio, so below that daily volume a hosted API for a small model is cheaper than an always-on GPU.

## Should you serve TTS as a stream or as a batch?

Stream when a person is waiting to hear the first word, and batch everything else. The difference is how far you can push concurrency before latency breaks.

The same H100 recipe shows the trade. Chatterbox stays below a real-time factor of 1 up to 16 clients, then hits 2.17 at 64, which means a listener would hear gaps. Qwen3-TTS's median first audio goes from 47 ms at one client and 75 ms at 8 to 714 ms at 16 and 5,942 ms at 64. Chatterbox's goes from 520 ms to 1,361, 1,481 and 3,020 ms at the same steps.

[https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Farticles%2Ferthpu2qxakjfnzga3k0.png](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Farticles%2Ferthpu2qxakjfnzga3k0.png)
*Beyond 16 clients, first audio takes seconds: fine for a batch job, too slow for a voice agent.*

A batch job does not care about first audio. Going from 16 to 64 clients raises Chatterbox's throughput from 19.5 to 30.5 seconds of audio per second, 56% more, and Qwen3-TTS's from 55.4 to 68.7, 24% more. So a batch job runs at the highest concurrency memory allows, and a streaming server caps concurrency where your latency target holds and adds replicas beyond that.

This is the same split we drew for speech-to-text in our guide to [transcribing audio at scale with Whisper](https://www.nodus-compute.ai/blog/transcribe-audio-at-scale-with-whisper/), run in the other direction.

## How do you run a TTS server on Nodus?

Run vLLM-Omni as a Nodus Job and forward its port. vLLM-Omni exposes TTS models through the OpenAI-compatible `POST /v1/audio/speech` endpoint, launched with `vllm serve  --omni`, and its [CUDA install docs](https://github.com/vllm-project/vllm-omni/blob/main/docs/getting_started/installation/gpu/cuda.inc.md) publish the `vllm/vllm-omni:v0.34.0` image. Every Nodus flag below is from the [`nodus run` reference](https://www.nodus-compute.ai/docs/reference/cli/nodus_run/). We assembled this from those pages and have not run this exact combination:

```
nodus run --name tts-api --gpu L4 --image vllm/vllm-omni:v0.34.0 --no-source \
  --max-cost 5 -d -- vllm serve Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice --omni --port 8091
nodus logs -f job/tts-api
nodus port-forward job/tts-api 8091
```

   Enter fullscreen mode Exit fullscreen mode

`--max-cost 5` stops the Job at $5, about 11.6 hours of an L4 at $0.430/hr. `nodus port-forward` listens on `127.0.0.1` by default, so the request from the vLLM-Omni guide works unchanged. For Qwen3-TTS CustomVoice the voice is a preset speaker such as `ryan`:

```
curl -X POST http://localhost:8091/v1/audio/speech \
  -H "Content-Type: application/json" \
  -d '{"input": "Your order has shipped.", "voice": "ryan", "response_format": "wav"}' \
  --output order.wav
```

   Enter fullscreen mode Exit fullscreen mode

If you already run an LLM endpoint this way, the pattern is the one in our guide to [hosting your own LLM API](https://www.nodus-compute.ai/blog/host-your-own-llm-api/), with a speech route instead of chat.

For a batch, such as narrating 20 chapters, use a Nodus Function class instead of a server. The model loads once per worker in the `enter` hook, and `.map` fans the chapters out across up to 8 workers, per the [Functions guide](https://www.nodus-compute.ai/docs/guides/python/functions/). The Kokoro calls are copied from its model card:

```
import nodus

app = nodus.App("audiobook")
image = (nodus.Image.from_registry("nodus/pytorch:2.8-cuda12.8")
         .apt_install("espeak-ng").pip_install("kokoro>=0.9.2", "soundfile"))

@app.cls(gpu="L4", image=image, max_workers=8, scaledown_window="1m")
class Narrator:
    @nodus.enter()
    def load(self) -> None:
        from kokoro import KPipeline
        self.pipeline = KPipeline(lang_code="a")

    @nodus.method()
    def speak(self, text: str) -> bytes:
        import io
        import numpy as np
        import soundfile as sf
        chunks = [audio for _, _, audio in self.pipeline(text, voice="af_heart")]
        buf = io.BytesIO()
        sf.write(buf, np.concatenate(chunks), 24000, format="WAV")
        return buf.getvalue()

@app.local_entrypoint()
def main() -> None:
    chapters = [open(f"chapters/{i:02d}.txt").read() for i in range(1, 21)]
    results = Narrator().speak.map(chapters, return_exceptions=True)
    for i, wav in enumerate(results, 1):
        if isinstance(wav, Exception):
            print(f"chapter {i} failed: {wav}")
            continue
        open(f"chapter-{i:02d}.wav", "wb").write(wav)
```

   Enter fullscreen mode Exit fullscreen mode

Start it with `nodus run app.py`. We ran the body of `speak` once on a CPU to confirm it returns a 24 kHz, 16-bit WAV; we have not run the class on Nodus. `return_exceptions=True` means one bad chapter is reported instead of stopping the other 19. Workers release after a minute idle, so you pay for synthesis, not for waiting.

## When is a hosted TTS API the better choice?

Use a hosted API when your volume is low or uneven, or when you need a voice no open model matches. Below roughly 172 audio hours a day, the Kokoro example above says an always-on L4 costs more than a cheap hosted API. Self-hosting pays when you have steady volume, batch work that can run at high concurrency, data that should not leave your environment, or a need to pin an exact model version.

## FAQ

### Can a TTS model run on a CPU instead?

Some can. Resemble AI's [Chatterbox README](https://github.com/resemble-ai/chatterbox) says the 110M-parameter Chatterbox-Nano runs 3x faster than real time on 8 CPU cores, and Kyutai's [TTS page](https://kyutai.org/next/tts) says its 100M-parameter Pocket TTS runs in real time on a CPU.

### Is generated speech watermarked?

It depends on the model. Chatterbox embeds Resemble AI's Perth watermark in every file, while Kyutai's card says it adds none, because a Mimi encode and decode removes the watermarks it tested, and it limits cloning to precomputed voices instead.

### How much storage does an hour of speech take?

Uncompressed 16-bit mono WAV at 24 kHz is 48,000 bytes a second, or 172.8 MB an hour. Dia's 44.1 kHz output is 88,200 bytes a second, or 317.5 MB an hour, so encode to a compressed format before storing large batches.

### Can I clone a customer's voice?

Technically yes with Qwen3-TTS Base, Chatterbox or Dia, but the cards set terms. Dia's says not to produce audio resembling real people without permission, and VibeVoice's excludes cloning a real person's voice without explicit, recorded consent.

*Originally published on the [Nodus blog](https://www.nodus-compute.ai/blog/self-host-text-to-speech-model/).*

---
原文链接：https://dev.to/viswaretas_kotra/how-do-you-self-host-a-text-to-speech-model-and-what-gpu-does-it-need-1nn5
