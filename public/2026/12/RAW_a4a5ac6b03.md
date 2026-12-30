---
id: "RAW_a4a5ac6b03"
title: "搭载 AMD RDNA3 GPU Metal 驱动的 Arm Hackintosh"
url: "https://www.jeffgeerling.com/blog/2026/thelio-astra-hackintosh-with-amd-gpu/"
source: "Jeff Geerling"
category: "Programming_Technology"
type: "ARTICLE"
published_at: "2026-12-24T23:00:00.000Z"
score: 91
read_time_min: 8
---

# 搭载 AMD RDNA3 GPU Metal 驱动的 Arm Hackintosh

> Jeff Geerling 在 Ampere Altra Max 工作站及 Raspberry Pi 5 上实测非官方 macOS 移植，并用多款 AMD 显卡演示 Metal 计算和 LLM 推理的带宽限制；RDNA3 为新增支持。

## 核心要点

- **借助自定义 Metal 驱动在 Thelio Astra 和 Raspberry Pi 5 上原生运行 macOS 27**：作者展示了如何通过 Project Malum 和自编的 Metal 驱动 Windfall，在搭载 Ampere Altra Max 的工作站和 Raspberry Pi 5 上启动 macOS 27。该驱动支持 AMD RDNA3 GPU，使 XNU 能够在非 Apple 芯片的硬件上裸机运行。
- **AMD GPU 在部分工作负载中的性能超过 Apple Silicon**：基准测试显示，Thelio Astra 中的 AMD RX 6700 XT 在 Metal 计算方面胜过 M4 Pro；得益于更高的内存带宽和 PCIe Gen 4 x16 连接，它在 Llama 3.2 等 LLM 上的 token 生成速度也更快。
- **通过内核修改实现 126 个 CPU 核心**：移除 XNU 内核中硬编码的 64 核限制后，系统最多可运行 128 个 Neoverse N1 核心中的 126 个，实现 1.6 TFLOPS FP64 性能；其多核得分可与 Linux 环境下的成绩相当，并在并行吞吐量方面超过 Apple 的 M5 Ultra。
- **适用于低成本 CI 运行器和硬件隔离的 macOS 测试**：这套方案既可用作低成本 CI 节点（例如 $175 的 Pi 5），也可作为面向开发者的高性能 Arm macOS 工作站，满足对大量 PCIe 通道和核心数的需求，不过 UI 响应速度较慢。

## 正文

![](https://media.bestblogs.dev/20261225002006_thelio-astra-macos-hackintosh-hero.jpg)
This is a Mac.

Well... it's actually a Thelio Astra running an Ampere Altra Max 128-core CPU... but it's [booting macOS 27 natively](https://github.com/geerlingguy/macos-on-ampere). It's the Mac Pro I always wanted: arm64 with UEFI, 128 CPU cores (with a socketed CPU!), 8x DDR4 RAM slots, NVMe expansion, dual 25 Gbps SFP28 Ethernet[1](#fn:1), and 128 lanes of PCIe.

In the video I published on my YouTube channel today, I show it *and a Raspberry Pi 5* booting macOS with custom Metal drivers for a variety of discrete AMD GPUs[2](#fn:2)—as well as Metal for the Pi's own VideoCore VII GPU!

An AMD RX 580 on the Pi beats the base model M4 Mac mini in token generation on smaller LLMs like Llama 3.2 3B. And an AMD RX 6700 XT in the Thelio Astra [beats an M4 Pro in Metal compute](https://browser.geekbench.com/v7/gpu/compare/536071?baseline=534638):

![](https://media.bestblogs.dev/20261225002006_thelio-astra-rx-6700-xt-metal-compute.jpeg)
Since posting this [teaser on Level 2 Jeff](https://www.youtube.com/watch?v=L3oUDz2OC5E), I've been working with the maintainers of [Pectin](https://github.com/Cosmo/pectin) and [Project Malum](https://github.com/Cam396/ProjectMalum) to get [Xcode and the iPhone simulator working](https://x.com/camtheclarinet/status/2134862778464624873), 126 of 128 CPU cores on the Astra, 200k IOPS on an NVMe SSD, 120 Hz dual-display support on the Pi's GPU—even *Rosetta* works (somewhat).

It's not as smooth as Apple's own hardware, but if you like tinkering, Hackintosh 2.0 (Arm edition) is finally here: Apple's XNU kernel running bare metal on Arm systems without Apple Silicon.

There are plenty of caveats: none of this is supported by Apple, you have to turn off [SIP](https://support.apple.com/guide/security/system-integrity-protection-secb7ea06b49/web), and you won't get things like the Apple TV, Messages or Apple Music running—at least, not *yet*.

## How well does it work?

Based on [@maccosmo's post](https://x.com/maccosmo/status/2135819393112383917), you'd think it's running silky smooth in all scenarios. (Below is a preview of the longer video in his post.)

 Your browser does not support the video tag.

Much of the macOS UI *is* pretty smooth. But due to the anemic Arm cores used on the Pi 5 and Thelio Astra, it's not as 'snappy' as Apple Silicon. Most apps launch slowly—the number of bounces reminds me of the early OS X days, when Steve Jobs would talk about [how many bounces it took to launch Internet Explorer](https://youtu.be/6KJZLiic2F8?t=3564).

Also, the Pi gets a boost with overclocks. My own testing was all done stock, but the Pectin demo above was recorded on a Pi running at a *much* higher CPU/GPU overclock.

Not everything is accelerated, though. We've run into bugs with Safari's Metal acceleration, so some parts of the UI still hit the CPU. When that happens, it's sluggish. The included Weather app is especially heavy, though [we're making progress](https://github.com/Cosmo/pectin/pull/47) supporting all the fancy features like rendering precipitation.

![](https://media.bestblogs.dev/20261225002006_macos-janky-desktop-windows-ghosting.jpg)
A lot of the GPU testing I did resulted in screens like the above, where background windows were 'ghosting', corners of windows turned black, or bits of Glass UI effects would turn translucent. But throwing the errors and logs at Claude made short work of it.

![](https://media.bestblogs.dev/20261225002006_xcode-compiling-app-macos-thelio-astra.jpg)
After a week debugging a few hundred rendering issues, almost every app works flawlessly, even if a few still don't get Metal speedups. I was able to build my [BetterSystemSettings](https://github.com/geerlingguy/BetterSystemSettings) app in Xcode without issue.

## 128 CPU Cores on a Mac?

I also wanted to see if I could take advantage of all the Thelio Astra's 128 CPU cores and 512 GB of DDR4 ECC RAM.

The CPU cores, at least, are far beyond the number of cores (36) in the [M5 Ultra](https://www.apple.com/mac-studio/). But I found out Apple has a [hardcoded limit](https://github.com/apple-oss-distributions/xnu/blob/xnu-12377.121.6/osfmk/arm/cpu_data_internal.h#L64) of 64 cores that's been there for years, and getting beyond that limit required a little XNU kernel hacking.

![](https://media.bestblogs.dev/20261225002006_126-core-thelio-astra-macos-activity-monitor.jpg)
126 cores achieved [1.6 Teraflops on the CPU](https://github.com/geerlingguy/top500-benchmark/issues/104) (FP64) running my [top500 HPL benchmark](https://github.com/geerlingguy/top500-benchmark). That's on par with what I get on all [128 cores in Linux](https://github.com/geerlingguy/top500-benchmark/issues/44). A single M3 Ultra I [tested last year](https://github.com/geerlingguy/top500-benchmark/issues/89) got up to 1.3 Tflops, but I haven't measured an M5 Ultra machine, so I'm not sure what Mac would hold the record for fastest FP64 performance on its CPU... It's funny how neither Linux nor [Windows](https://www.jeffgeerling.com/blog/2025/system76-built-fastest-windows-arm-pc/) are bothered by 100+ CPU cores, but the Mac requires some kernel hacking!

## CPU Benchmarks

![](https://media.bestblogs.dev/20261225002006_hpl-linpack.png)

![](https://media.bestblogs.dev/20261225002006_geekbench-7-single-core.png)

![](https://media.bestblogs.dev/20261225002006_geekbench-7-multi-core.png)

![](https://media.bestblogs.dev/20261225002006_cinebench-2026-single-thread.png)

![](https://media.bestblogs.dev/20261225002006_cinebench-2026-multi-thread.png)

I ran a variety of benchmarks to get a feel for the system. Individual CPU cores are not that impressive (only slightly faster than a Pi 5's A76 cores), but for highly parallel workloads, 64-126 Neoverse N1 cores best all the lower-end Apple Silicon SKUs, and are neck in neck with 32-36 of the fastest Apple Silicon cores.

## GPU Benchmarks

The CPU is one thing, but the more fun part of running Ampere hardware for a Hackintosh is access to 128 lanes of PCIe Gen 4, on an ASRock Rack motherboard that exposes it all to me.

Thunderbolt 5 only hits 120 Gbps for displays—PCIe tunneling maxes out at just 64 Gbps (PCIe Gen 4 x4). But the PCIe Gen 4 x16 slots on the Thelio Astra each hit **252 Gbps**. That means no matter how expensive your eGPU dock is, you won't get *nearly* the same bandwidth. M-series chips, of course, have on-chip memory, so their built-in GPUs don't need that bus. But lower-end Apple Silicon memory speed is a far cry from modern GDDR6 and GDDR7 VRAM on newer discrete GPUs.

To harness the power of discrete AMD GPUs on macOS on Arm, now that I finally have a workstation with PCIe slots[3](#fn:3), I vibecoded a native Arm Metal driver for AMD GPUs, and named it [Windfall](https://github.com/geerlingguy/windfall)[4](#fn:4).

Windfall works with either Pectin or Project Malum, and adds support for any Polaris-class card, at least in theory.

![](https://media.bestblogs.dev/20261225002006_geekbench-7-metal.png)
Geekbench has its flaws as a benchmarking tool, but it often uncovers bugs in GPU drivers and faults in accelerators like NEON on Arm. And this time was no exception—fixing just a few Metal driver bugs increased the score by an order of magnitude!

As you can see, the same GPU performs a bit worse on the Pi than the Astra, and that comes down to PCIe bandwidth. The Pi's single PCIe Gen 3 x1 lane (8 GT/s) can't keep up with the Astra's PCIe Gen 4 x16 (16 GT/s) for tests that require copies across the bus.

I've already added support for some RDNA3-generation AMD GPUs, and will be testing RDNA4 GPUs with even higher bandwidth, so I expect to compete at least closer to the M3 Ultra at some point, in terms of raw Metal performance.

And even on these older AMD GPUs, their memory bandwidth drastically increases LLM performance:

![](https://media.bestblogs.dev/20261225002006_llama-3-2-1b-prompt-processing.png)

![](https://media.bestblogs.dev/20261225002006_llama-3-2-1b-text-generation.png)

![](https://media.bestblogs.dev/20261225002006_llama-3-2-3b-prompt-processing.png)

![](https://media.bestblogs.dev/20261225002006_llama-3-2-3b-text-generation.png)

![](https://media.bestblogs.dev/20261225002006_qwen4-35b-a3b-prompt-processing.png)

![](https://media.bestblogs.dev/20261225002006_qwen4-35b-a3b-text-generation.png)

I ran a number of models with `llama-bench`, including the just-released Qwen4 35B A3B MoE model, and the results above show how more than just raw GPU/VRAM performance matters. On the Pi, its starved PCIe bus cripples certain LLM layouts, when you can't fit *everything* in the GPU's own VRAM.

And the M3 Ultra (I haven't had a chance to test on an M5 Ultra, sorry) trounces these cards in prompt processing, and ekes out a smaller victory for text generation.

I was surprised to have llama.cpp working so easily with this driver. UI rendering bugs took *much* more time to resolve than the few tweaks I had to make for accelerated compute.

## Remote Access

![](https://media.bestblogs.dev/20261225002006_remote-access-setup-macos-raspberry-pi-egpu-dock.jpg)
I've always tried optimizing my hardware testing setups for easier remote access, and this time I finally took it all the way. Pictured above:

- Raspberry Pi 5 (with a [HackerGadgets M.2 HAT](https://hackergadgets.com/products/nvme-hat-2242), and an [M.2 to Oculink redriver](https://amzn.to/47yPrwP))
- [GLiNet Comet KVM](https://link.amazon/B08lPgpMD) (necessary for controlling #4)
- [JetKVM](https://jetkvm.com/jetkvm)
- [GLiNet Fingerbot](https://link.amazon/B0hai2kiM) (to push the [Minisforum DEG1 eGPU dock](https://link.amazon/B0hHoG7Xu)'s power button)
- [ThirdReality Zigbee Smart Outlets](https://link.amazon/B09qSoz8U) (for power monitoring and remote power control)
- (Not indicated, under #5) [Raspberry Pi Debug Probe](https://www.raspberrypi.com/products/debug-probe/)

There are a couple things still lacking, but with this setup I can recover from almost *any* failure scenario on the Pi or GPU, from anywhere[5](#fn:5).

The Thelio Astra is a lot easier owing to its built-in server BMC (Baseboard Management Controller), which runs independent of the rest of the system, but I can replicate almost all that functionality with the gear above, for almost any hardware under test.

I wish I could find a pre-built Fingerbot that just works with Home Assistant, because the GLiNet Comet isn't my favorite standalone IP KVM, but I used the JetKVM, plugged into the HDMI output on the eGPU, to remotely debug its output.

![](https://media.bestblogs.dev/20261225002006_claude-code-control-jetkvm-mcp-pi-macos.jpg)
The other *extremely* useful feature was JetKVM's [built-in MCP server](https://jetkvm.com/agents). I could connect it directly to AI harnesses, and allow them fine-grained control over viewing or controlling the attached system, or even managing the JetKVM itself!

Between UART debugging via the Pi Debug Probe, Ethernet/SSH for most management, and a smart outlet I can power cycle in case of extreme failure, the only thing I *didn't* have remote control over was the boot media. If the USB SSD running macOS failed, I'd have to swap it out. I just received a [potential solution](https://x.com/bretweber/status/2120868558779400484?Ki=53G2HSRx0EmoY2FgLQo&s=20) in the mail, so I'm excited to see if that fixes that final flaw.

## Is it useful? (Conclusion)

I'm often asked: why do this? What use is there for macOS on a Pi, or a Hackintosh workstation?

It scratches an itch for me: getting hardware working in ways it was never intended, and then seeing how much performance I can squeeze out of it. Even better when it's older hardware that might get new life!

More practically, there are two use cases where I think this setup could be useful:

- Hardware-isolated macOS CI: I did most of my testing with a $175 8GB Pi 5 (I bought mine back when they were $80!), and for a tiny CI runner or app builder, that's not bad compared to a used M1 Mac mini (and much nicer than a new M4/M6!). It's obviously a lot slower, but speed isn't always everything.
- Experimenting with 126 Arm cores and 128 lanes of PCIe on a Mac (I wish Apple still made Mac Pros like they used to...).

Running Linux on these machines is easier and probably more efficient. But macOS does have more UI polish than any Linux distro I've used.

I don't think a ton of people will build a Hackintosh like mine. But I still take joy in the return of the Hackintosh—this time on Arm.

Resources:

- Pectin: [https://github.com/Cosmo/pectin](https://github.com/Cosmo/pectin)
- Project Malum: [https://github.com/Cam396/ProjectMalum](https://github.com/Cam396/ProjectMalum)
- Windfall (AMD Metal Driver): [https://github.com/geerlingguy/windfall](https://github.com/geerlingguy/windfall)
- macOS on Ampere: [https://github.com/geerlingguy/macos-on-ampere](https://github.com/geerlingguy/macos-on-ampere)

- The NIC driving the SFP28 ports, I haven't tested on macOS yet... but as stated in my [Mac Studio Cluster post](https://www.jeffgeerling.com/blog/2025/15-tb-vram-on-mac-studio-rdma-over-thunderbolt-5/), I hate that Apple doesn't have any 'professional' networking interconnects for their high-end workstations. RJ45 for 10 GbE and Thunderbolt with no cable retention don't cut it anymore!&nbsp;[↩︎](#fnref:1)
- Polaris, RDNA2, and, just last evening, RDNA3—which was never supported by Apple themselves! See the [Windfall README](https://github.com/geerlingguy/windfall) for compatibility notes.&nbsp;[↩︎](#fnref:2)
- I never could justify buying a Mac Pro with Apple Silicon, but if I can get time on one, I'd love to see if Windfall works on one!&nbsp;[↩︎](#fnref:3)
- Windfall: an apple or other fruit blown down from a tree or bush by the wind. Just like windfall apples can be repurposed into cider or feed, old GPUs can be repurposed for use running small LLMs or crazy experiments.&nbsp;[↩︎](#fnref:4)
- I have a private WireGuard VPN setup, and just recently added a 5G backup Internet connection on my OPNsense router. Outside of extended power outages, this setup is extremely robust.&nbsp;[↩︎](#fnref:5)

---
原文链接：https://www.jeffgeerling.com/blog/2026/thelio-astra-hackintosh-with-amd-gpu/
