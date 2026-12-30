---
id: "RAW_91f06fead4"
title: "一次 Mac 审计：Claude Desktop 目录约 23.6 GB，约 19 GB 是 Cowork 虚拟机"
url: "https://www.infoq.com/news/2026/12/claude-local-machine/"
source: "InfoQ"
category: "Programming_Technology"
type: "ARTICLE"
published_at: "2026-12-27T14:06:00.000Z"
score: 88
read_time_min: 4
---

# 一次 Mac 审计：Claude Desktop 目录约 23.6 GB，约 19 GB 是 Cowork 虚拟机

> InfoQ 转述 Giorgio Natili 对一台 Mac 的审计：Claude Desktop 本地目录约 23.6 GB，Cowork 虚拟机约 19 GB，约 318 MB 的工作产物占所分配会话盘的约 3%。

## 核心要点

- **Claude Desktop 的 Cowork 模式会下载一个 19 GB 的 Ubuntu ARM64 虚拟机，用于本地智能体 AI 操作**：这标志着一种架构转变：桌面聊天客户端不再只是轻量级 UI 外壳，而是作为本地基础设施管理器运行，并使用 Apple 的 Virtualization.framework 虚拟机监控程序来运行持久化的虚拟工作站。
- **23.6 GB 的本地存储占用分为四类，各自具有不同的风险和可移植性特征**：加密身份信息不可移植，运行时二进制文件可以重新生成，会话数据是无法替代的用户数据，而 Chromium 状态则可以丢弃；每一类都需要不同的处理方式和安全考量。
- **安全性依赖四层嵌套隔离，并严格控制网络流出**：该架构使用 macOS Virtualization.framework、bubblewrap 沙箱、seccomp BPF 系统调用过滤，以及虚拟机内部的中间人代理；该代理只允许连接 Anthropic API、PyPI 和 npm 注册表。
- **实际用户工作成果仅占会话磁盘空间的约 3%**：尽管会话磁盘中有 6.1 GB 的活动数据，但真正的用户输出——例如脚本、分析、PDF 和演示文稿——仅有约 318 MB，分布在 1，655 个文件中；大部分数据都是可重新安装的软件包缓存。
- **用户文件可以提取出来，并移植到其他支持 MCP 的客户端**：借助纯 Python 编写的 ext4 读取器，工程师可以用具体且可检查的格式恢复工具配置、积累的指令和会话输出，让上下文在重建虚拟机后仍能留存。

## 正文

While investigating how to reuse custom instructions and Model Context Protocol (MCP) configurations across AI tools, [Giorgio Natili](https://www.linkedin.com/in/giorgionatili/), Head of AI Engineering and VP at ISSNAF, uncovered over 23.6 GB of data inside Claude Desktop's macOS `~/Library/Application Support/Claude` directory. Roughly 19 GB of that footprint consists of a full Ubuntu 22.04 LTS ARM64 virtual machine quietly pre-downloaded and promoted for Claude Desktop's Cowork mode.

The finding highlights an architectural shift in agentic AI: desktop chat clients increasingly operate as local infrastructure managers rather than lightweight UI wrappers. Instead of using remote sandboxes or containers, Cowork mode runs a persistent virtual workstation under Apple's `Virtualization.framework` hypervisor.

The disk audit broke the 23.6 GB folder into four distinct tiers with sharply different risk and portability profiles:

- **Cryptographic identity:** Device IDs, OAuth token caches, and link keys bound to the account and device (never portable).
- **Runtime binaries:** The 19 GB VM bundle (`vm_bundles/`) and Claude Code builds (`claude-code/` at 617 MB), representing regenerable infrastructure.
- **Session data:** Host-side chat history, skills, and memory notes (`local-agent-mode-sessions/` at 1.8 GB), representing the primary irreplaceable user data.
- **Chromium state:** Disposable preview-browser profiles (`Partitions/` at 1.1 GB) and caches (`Cache/` at 867 MB, `Code Cache/` at 256 MB).

![](https://imgopt.infoq.com/fit-in/3000x4000/filters:quality(85)/filters:no_upscale()/news/2026/12/claude-local-machine/en/resources/41-1798269401922.png)

*Image Source: Natili's Original Blog Post*

Inside the VM, the root filesystem ships as a pre-configured agent workstation containing Python 3.10, Node 22, Ruby, TypeScript, ffmpeg, git, pandoc, ImageMagick, ripgrep, jq, and data libraries such as pandas, numpy, matplotlib, camelot, pdfminer, and OpenCV. Security relies on four nested isolation layers: the macOS `Virtualization.framework` hypervisor, a per-session bubblewrap sandbox, seccomp BPF syscall filtering, and the agent runtime itself.

Network egress passes through an allowlist proxy permitting only three destinations: the Anthropic API, PyPI, and the npm registry. All other outbound traffic, including DNS, is blocked, while an in-VM MITM proxy validates OAuth tokens so credentials never reach the guest OS directly.

The VM bundle houses two 10 GB disk images: a stock root filesystem (`rootfs.img`) and a mutable session disk (`sessiondata.img`). Inspecting the 10.3 GB `sessiondata.img`, a plain `ext4` filesystem containing a home directory per session, revealed roughly 6.1 GB of live data.

Most of that live data consisted of reinstallable package exhaust rather than user outputs. A single transcription session held 3.8 GB of CUDA/PyTorch libraries, while a music-library organisation task left behind 500 MB of JIT-compiler libraries and caches. Actual user work products (scripts, analyses, PDFs, and decks) totalled ~318 MB across 1,655 files—roughly 3% of the allocated session disk.

To inspect and recover those artefacts without booting the VM, Natili used a pure-Python `ext4` reader on a copy of the image, skipping package caches and `site-packages` directories. The script produced both a file archive and a single 661 KB Markdown "context pack" summarising every session and its outputs. Combined with host-side Markdown/JSON memory notes and the 13 KB plain-JSON MCP server configuration, engineers can port tool layers and accumulated instructions directly to other MCP-capable clients.

![](https://imgopt.infoq.com/fit-in/3000x4000/filters:quality(85)/filters:no_upscale()/news/2026/12/claude-local-machine/en/resources/42-1798269401922.png)

*Image Source: Natili's Blog Post*

Natili initially measured roughly 20.3 GB as reclaimable across the two VM images (17.7 GB), browser caches (1.9 GB), and old CLI versions (~617 MB). However, deleting `rootfs.img` and rebooting showed that reclaiming VM infrastructure is temporary, not permanent.

![](https://imgopt.infoq.com/fit-in/3000x4000/filters:quality(85)/filters:no_upscale()/news/2026/12/claude-local-machine/en/resources/43-1798269401922.png)

*Image Source: Natili's Blog Post*

On the next Cowork task, the app automatically rebuilt `rootfs.img` from its compressed factory seed without data loss. Because the fresh copy didn't inherit sparse allocation, it landed on disk at ~9.8 GB compared to the original 7.4 GB. An additional ~1.2 GB warm cache also appeared beside the bundle to pre-stage future provisioning.

Several scope and measurement caveats apply to these findings. First, all disk measurements (~23.6 GB total, ~318 MB user work, ~9.8 GB rebuilt image) reflect an individual macOS machine and session history, not universal averages. Additionally, while ~25 GB of net free space appeared after rebooting, most came from macOS clearing swap files and local snapshots rather than cleaning up the VM folder. Furthermore, session storage is scoped by device ID and organisation rather than signed-in user account, meaning signing in elsewhere does not roam local VM state. Finally, only deleting `sessiondata.img` permanently reclaims ~10 GB, and doing so destroys any session-generated files not extracted beforehand.

Ultimately, the lasting takeaway for engineers and teams adopting agentic AI is not the roughly 20 GB of disk space you might temporarily reclaim, but the shift in what desktop AI clients actually are. A chat app that quietly provisions and manages a full Ubuntu workstation with layered sandboxing has become local infrastructure, whether users realise they are administering it or not. As these tools evolve, understanding the boundary between disposable runtime exhaust and your actual work product is becoming table stakes for building with, procuring, or auditing local agents. Your accumulated instructions, tool configurations, and session outputs exist in concrete, inspectable formats you own; extracting and porting them keeps that context durable long after any single VM image is rebuilt or discarded.

---
原文链接：https://www.infoq.com/news/2026/12/claude-local-machine/
