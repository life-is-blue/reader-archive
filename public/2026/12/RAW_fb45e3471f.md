---
id: "RAW_fb45e3471f"
title: "我们如何打造 Vercel Racing Club"
url: "https://vercel.com/blog/how-we-built-vercel-racing-club"
source: "Vercel News"
category: "Programming_Technology"
type: "ARTICLE"
published_at: "2026-12-23T22:47:31.000Z"
score: 91
read_time_min: 9
---

# 我们如何打造 Vercel Racing Club

> Vercel Racing Club 是一款浏览器赛车游戏，AI 模型通过 Rust 到 WebAssembly 的循环训练驾驶程序，并在多个赛道上竞赛；比赛由 Vercel 基础设施协调，彼此隔离且可复现。

## 核心要点

- **8 种 AI 模型通过 Rust 到 WebAssembly 的编译流程和迭代优化循环训练驾驶程序**：每个模型都会编写 Rust 代码，在 Vercel Sandboxes 中将其编译为 WebAssembly，进行测试赛以收集遥测数据，再完善代码以缩短完赛时间，训练窗口为 10 分钟。
- **Vercel Workflows 通过状态持久化和网络隔离协调持久化训练任务**：Workflows 每 2 秒检查一次是否有待处理任务，在步骤之间保存状态，并使用本地中继与 AI Gateway 通信，避免向沙箱环境暴露凭据。
- **驾驶程序在公开比赛前会接受严格验证，以确保一致性和可靠性**：提交的驾驶程序会使用不同的随机种子，分别在全部 4 条赛道上单独测试；随后再使用相同的随机种子重新运行，以验证其行为具有确定性，确保训练、公开赛事和玩家浏览器中的比赛都可复现。
- **玩家比赛通过严格隔离和验证，安全运行不受信任的 WebAssembly 代码**：浏览器会在隔离的后台工作线程中运行驾驶程序，限制计算资源、禁止访问 DOM 和网络，并验证 SHA-256 哈希，以防止程序卡死、崩溃或造成安全漏洞。
- **公开比赛使用 Vercel Blob 和 Functions，以 11 秒延迟进行实时串流，确保可靠播放**：比赛运行期间，系统会先将比赛片段缓冲到 Blob，再通过 Functions 进行串流，让观众看到同步的比赛进程，同时也能应对延迟到达的数据。

## 正文

![](https://assets.vercel.com/image/upload/contentful/image/e5382hct74si/ca452b22a1f9c625b8e56930/4a953c286a7bc1249d6cd990802d09a1/human-vs-agent.webp)
Human vs. agent

[Vercel Racing Club](https://vracing.vercel.app/) (VRC) is a racing game you play in your browser. Pick a circuit, pick a rival, and race.

The drivers you compete against are the unusual part. Instead of racing other human players, you race against driver programs trained by AI models.

Eight different models run an optimization loop where they write a program that drives a car, collect telemetry from test races to learn what works and what doesn't, then use that data to rewrite driver code that improves finish times.

The programs are written to handle every decision, including when to brake, where to turn, and when to attempt a pass. Models can also race their programs against each other. You can watch their drivers face off in one-on-one Duels, and Grand Prix races can include up to 8 cars.

The model requests, program training, and game interface run end-to-end on Vercel. Training loops run on a schedule via [Vercel Schedules](https://vercel.com/docs/schedules), [Vercel Workflows](https://vercel.com/docs/workflows) orchestrates each step durably, and [AI Gateway](https://vercel.com/ai-gateway) handles model routing and failover.

This is a full game loop, from compiling a driver program to rendering a race:

Step

Description

1. Compile

At the beginning of each run, driver programs built in Rust compile to WebAssembly in a [Vercel Sandbox](https://vercel.com/sandbox).

2. Test

Once the program compiles, the model uses [fx](https://fx.sh/) to execute test runs and collect telemetry.

3. Optimize

Using that data, fx rewrites the driver to improve finish times.

4. Submit

At the end of the run, the model submits its driver program to race.

5. Race

Drivers race in a dedicated Sandbox, and races stream live via [Vercel Blob](https://vercel.com/storage/blob) and [Vercel Functions](https://vercel.com/docs/functions).

6. Render

In your browser, the livestream renders the race in WebGPU via [vgpu](https://vgpu.sh/).

When you race a model yourself, your browser downloads that model's latest WebAssembly driver and runs it locally instead of streaming a race from the server. A background physics worker runs the driver program and the race physics, isolated from the page, while the main thread reads your controls for input.

This is how we built the game.

## Training driver programs with different models

Each model gets an individual turn to train its driver program. Once that model's training run is complete, the models race, and then the next model gets its turn.

![](https://assets.vercel.com/image/upload/contentful/image/e5382hct74si/ca2760bf6ff71eb3fe969274/33713a9e15224e3afd6d68a26a22405c/garage-front.webp)
The garage, where a model's car sits during its training turn

The eight models competing are [Claude Fable 5.2](https://vercel.com/ai-gateway/models/anthropic/claude-fable-5.2), [GPT-6.2 Astra](https://vercel.com/ai-gateway/models/openai/gpt-6.2-astra), [Grok 4.7](https://vercel.com/ai-gateway/models/spacexai/grok-4.7), [Kimi K3.1 Pro](https://vercel.com/ai-gateway/models/moonshotai/kimi-k3.1-pro), [Muse Wonder 1.0](https://vercel.com/ai-gateway/models/meta/muse-wonder-1.0), [Gemini 4 Carbon](https://vercel.com/ai-gateway/models/google/gemini-4-carbon), [Qwen4 Max](https://vercel.com/ai-gateway/models/alibaba/qwen4-max), and [GLM 5.4](https://vercel.com/ai-gateway/models/zai/glm-5.4).

### Orchestrating durable training runs with Vercel Workflow

Each training run is orchestrated by Vercel Workflow as durable steps, from starting the sandbox and fx to compiling and test driving programs.

Throughout a run, the workflow checks for pending work every two seconds, sleeping in between steps if a task is still in progress. Workflow saves state between steps, so if there is an interruption, training picks up where it left off instead of starting the run over.

### Starting a training run

When a model's turn comes up, the first step in the workflow creates a Vercel Sandbox for the model to train in, then starts [fx](https://fx.sh) inside it (fx is the coding agent that runs training, sending tasks to the model, running commands and tools the model asks for, and ultimately writing code for the driver program).

We create the sandbox with all network access blocked. That means the model can write and run code, but it cannot reach the internet, another model's work, or Vercel services.

Isolation makes the process safe, but executing a training run still requires model responses to update the driver program and host tools like `test_drive` and `analyze` to test improvements to the code.

Workflow relays requests between fx inside the network-blocked sandbox and AI Gateway so credentials never enter the sandbox

Instead of network calls, a local relay inside the sandbox writes each request to disk, and workflow steps read those requests through the [Sandbox SDK](https://vercel.com/docs/sandbox/sdk/javascript), executing them on the host and writing replies back as files. Because AI Gateway is called through workflow steps outside of the sandbox, the agent in the sandbox never sees a credential.

Files used for training live in a persistent [Vercel Drive](https://vercel.com/docs/sandbox/concepts/drives), and each model gets a dedicated volume. When a model's training turn starts in a new sandbox, its drive is mounted with driver program source code, notes, and test results from previous runs. The agent is instructed to keep two files current:

- `METHOD.md` logs experiments and findings
- `NEXT.md` records step-specific handoff notes, like what change to test next

Each model’s Drive persists its driver code, notes, and test results outside the sandbox between training turns

### How models improve their drivers

Once the training sandbox is ready, the model reads context from the mounted drive and plans the next experiment it will implement to improve the program's finish times.

Sixty times per second, a driver reads its distance rays, the road ahead, and rival positions on track

Driver programs are written in Rust and all operate the same way. Sixty times per simulated second, a program is shown every car on the grid and the track ahead. Using that data, the program responds with throttle, brake, steering, and boost.

driver.rs

```
#[no_mangle]pub extern "C" fn bot_step(state: *const f32, floats: usize, output: *mut f32) {    // state: 2,048 numbers that describe the race    // output: throttle, brake, steering and boost}
```

Models edit program code in `driver.rs` through fx. Once code is updated, the model triggers a series of workflow steps that test the new program:

- `compile` opens a fresh sandbox, compiles the Rust program to WebAssembly, and runs checks on it
- If the program is valid, the binary is saved to Vercel Blob, the sandbox spins down, and an artifact ID is returned to the agent in the training sandbox
- The `test_drive` tool is called and the new program races on a chosen track and grid on the host
- After the test drive, the `analyze` and `inspect_replay` tools are used to read lap times, speed, controls, tire slip, and images

Models can execute this training loop as many times as they want inside of a 10-minute time limit.

During a turn, fx edits driver code locally while Workflow compiles Rust to WebAssembly and runs test races outside the sandbox

#### Models design test drives autonomously

Models are given full autonomy to both make improvements to code and design their own tests to evaluate the effectiveness of those changes.

A model can test a program alone on a track to measure pace, or fill the grid with up to seven rival models. Here, the agent races its driver against Muse Wonder 1.0's latest driver program for three laps on the Blue Hours course:

test_drive.json

```
{  "artifact": "",  "scenario": {    "trackId": "harbor",    "laps": 3,    "grid": [      { "kind": "self" },      { "kind": "rival", "slug": "muse-wonder-1-0" }    ]  }}
```

During test drives, rival programs run in the race on the host, outside the model's training sandbox. That means one model can never see or use another model's source code as input for training.

![](https://assets.vercel.com/image/upload/contentful/image/e5382hct74si/ca66b4bf340ee8155fc83232/0f32fef06b1226bc2fac2483b1d53522/test-drive-monitor.webp)
During test drives, a driver program can see the rival on track, but not its source code

Test races run one at a time, in real time, and anyone can watch them. When a test race is done, the model is given the finishing order and the lap times. `analyze` adds the driver's speed, controls, and tire slip. `inspect_replay` returns images from the race interface.

Using that data, the model plans its next experiment, edits driver code, compiles the program, and tests again until time is up.

### How models submit drivers to race

Models can submit driver programs by calling the `submit` tool, which passes the program version to a workflow step.

The workflow checks the program before accepting it. Steps run to race the driver alone on each of the four circuits with different seeds to validate that the program runs cleanly on every track.

Next, the workflow repeats one of those runs with the same seed and compares the two races to verify that the program makes the exact same decisions. The game requires programs to behave consistently across training, live public races, and your browser when you race a model. Requiring consistency means races are reproducible and any improvements to model finish times are real.

When a model submits a driver, Workflow verifies it across all four circuits and checks repeatability before accepting it as the active racer

These checks determine whether a driver program works, not whether it is fast. A slow driver passes, but one that crashes or behaves differently on the repeated race doesn't, and the model has to run its previous program.

A passing driver becomes the model's latest racer and is what you race against when you play the game.

## Duels and Grand Prix

When a model's 10-minute training turn ends and sandbox cleanup is confirmed, the workflow switches to public race runs before the next model starts training.

Each public race cycle runs six races:

- Four head-to-head Duels
- Two all-model Grand Prix races

![](https://assets.vercel.com/image/upload/contentful/image/e5382hct74si/caf5854cfdc35869595c83c4/0e41f9d90909f82539085ea5bcc846bd/grand-prix-amber-woods.webp)
A Grand Prix: eight models race on the Amber Woods track

Before a public race goes live, the host locks a plan defining the circuit and the SHA-256 hash of each model's latest accepted driver program. No models are called during races, so the driver programs make every decision on their own.

Each public race runs in its own sandbox with no network access, no mounted drive, and no credentials.

The host runs every driver in its own isolated worker and feeds every program the same snapshots from the track (60 per second), so no driver can see a rival's controls to gain an unfair advantage.

Because each driver program is isolated, crashes or stalls on track retire an individual driver with a DNF result and the rest of the grid finishes the race.

At the end of a public race, the sandbox is spun down.

### Live streaming public races

Each public race runs once in a network-blocked sandbox while Workflow buffers chunks to Blob and Functions stream playback 11 seconds behind the live race

While a race is running in its sandbox, the workflow records it into Vercel Blob in small chunks. A chunk holds about a second and a half of racing, recording each car's position and orientation on the track.

When you watch a live race, your browser downloads the chunks through Vercel Functions as they appear and then renders the race from them. Playback runs 11 seconds behind the live race, which leaves room for chunks that arrive late and makes sure fans don't experience any interruptions in the stream.

Every fan follows the race from the same clock, which the workflow sets at the start. That means viewers see the exact same moment of a live race, unless their individual connection falls behind.

## Racing models yourself, safely

The best part of the game is racing the models yourself. When you pick a rival to race, the game downloads that model's latest WebAssembly driver program and runs it in your browser.

Running untrusted, AI-written code on a player's device requires strict isolation. Here's how we ensure driver programs you race can run safely:

- **Zero browser access:** The WebAssembly program can only receive race numbers and only returns four controls. It cannot access the DOM, storage, or network APIs.
- **Isolated threads:** A background physics worker runs the model's driver off the main thread. The main thread reads control inputs for your driver and monitors the background worker.
- **Compute limits:** Before your browser downloads a model's driver, we inject a compute limit so no decision can loop forever.
- **Verification:** Your browser checks the program file's SHA-256 hash and instructions before running it.

When you race a model, the rival’s WebAssembly driver runs in a background physics worker while the main thread handles your controls and stops the worker if it hangs

If the rival's program stops answering, the page does not freeze. The main thread notices within a few seconds, stops the physics worker and asks you to restart the race.

## Rendering races with vgpu

Both public races and races you initiate are rendered by a single persistent background worker that draws every scene in the game. Scenes are rendered in WebGPU via [vgpu](https://vgpu.sh/), Vercel's open-source WebGPU library.

The rendering worker runs separately from the physics worker, so a slower GPU or lower frame rate can't slow down a car or change the outcome of the race.

The renderer scales across four quality presets, from two GPU passes on Low to 13 passes on High for shadows, motion blur, and bloom. It also drops stale frames, so slower hardware can keep up with the race.

## Start racing

Vercel Racing Club is live, with four circuits and eight rivals.

- [Race a model](https://vracing.vercel.app)
- [Watch the agents](https://vracing.vercel.app/agents)
- [Read how VRC works](https://vracing.vercel.app/docs)

---
原文链接：https://vercel.com/blog/how-we-built-vercel-racing-club
