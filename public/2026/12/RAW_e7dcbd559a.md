---
id: "RAW_e7dcbd559a"
title: "[性能] rust-server：消除 OpenAI 聊天补全中 /generate 响应的内部 JSON 往返转换 · Standing-Man 发起的 Pull Request #62485 · sgl-project/sglang"
url: "https://github.com/sgl-project/sglang/pull/62485"
source: "sglang · Open PRs"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-28T19:47:15.000Z"
score: 78
read_time_min: 3
---

# [性能] rust-server：消除 OpenAI 聊天补全中 /generate 响应的内部 JSON 往返转换 · Standing-Man 发起的 Pull Request #62485 · sgl-project/sglang

> 该 PR 通过将类型化的 GenerateResponse 直接传递给 ChatResponder，移除 Rust 服务器 OpenAI 聊天补全处理器中的冗余 JSON 转换，从而减少 CPU 和堆开销。

## 核心要点

- **消除 Rust 服务器 OpenAI 聊天补全处理器中的冗余 JSON 转换**：旧代码会将 NativeFrame 转换为 serde_json::Value，再转换回来，造成不必要的 CPU 运算和堆内存分配；长文本生成和流式响应场景下尤为明显。
- **将类型化的 GenerateResponse 对象直接传递给 ChatResponder**：通过消费 NativeFrame，并将非类型化的生成响应直接发送给 ChatResponder，该 PR 避免了中间 JSON 解析，降低了开销。
- **将生成事件的多路复用与 SSE 序列化分离**：引入共享的类型化 generation_frame_stream，使类型化帧和错误能够直接传给 ChatResponder，并移除基于字符串的流适配器。
- **保留调度器中止状态并维持 API 兼容性**：此次修改保留了现有的调度器中止代码、消息和自定义错误帧，不影响公共 API、protobuf schema、调度器或处理器。
- **通过全面测试和性能基准测试验证**：所有现有 Rust 测试均通过，额外的本地检查覆盖了中止和流式处理场景；基准测试显示，服务器在 131 秒内处理了 1，160 个 HTTP 200 响应，其中包括 700 个 completions 和 460 个 chat completions，证实服务稳定且吞吐量更高。

## 正文

该 Pull Request 修改了 Rust 服务器的 OpenAI 聊天补全处理器，消除处理 `/generate` 响应时不必要的 JSON 往返转换。它将一元 GenerateResponse 对象直接传递给 ChatResponder，通过共享的类型化 generation_frame_stream 将生成事件的多路复用与 SSE 序列化分离，并将类型化帧和错误直接传给 ChatResponder，最后使用 stream_end() 结束流。无需修改公共 API、protobuf schema、调度器或 sglang-processor。现有 Rust 测试（143 项通过、0 项失败、2 项忽略）以及针对中止场景和不同流式处理方式的额外本地验证，均确认了实现正确性。速度测试显示，修补后的服务器在约 131 秒内处理了 1，160 个 HTTP 200 响应，其中包括 700 个 completions 和 460 个 chat completions，表明服务稳定且吞吐量更高。

---
原文链接：https://github.com/sgl-project/sglang/pull/62485
