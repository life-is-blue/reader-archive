---
id: "RAW_e7f93d5c07"
title: "[修复] function_call：在 PythonicDetector 中解析带符号数值和容器字面量 · reynold-hu · 拉取请求 #62491 · sgl-project/sglang"
url: "https://github.com/sgl-project/sglang/pull/62491"
source: "sglang · Open PRs"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-28T20:32:19.000Z"
score: 78
read_time_min: 3
---

# [修复] function_call：在 PythonicDetector 中解析带符号数值和容器字面量 · reynold-hu · 拉取请求 #62491 · sgl-project/sglang

> 该 PR 修复了 PythonicDetector，使其能够正确解析带符号数值和容器字面量，避免工具调用被静默跳过。

## 核心要点

- **处理数值常量上的 ast.UnaryOp（USub/UAdd）**：支持解析带符号数值；此前这会导致 AttributeError，并使工具调用被静默跳过。
- **支持容器字面量 ast.Tuple 和 ast.Set（解码为列表）**：能够正确解析此前会被丢弃的元组和集合，避免数据丢失。
- **改进 {mapping} 字典解包：通过 _get_parameter_value 处理键，并抛出 ValueError**：避免因字典键为 None 而触发 AttributeError，并确保只跳过有问题的调用，同时保留同级的其他调用。
- **新增涵盖带符号数值、元组、集合和 {opts} 调用的回归测试**：验证修复有效并能捕获之前的 bug，确保代码更加稳健。

## 正文

[Skip to content](#start-of-content)

{{ message }}

[https://github.com/reynold-hu](https://github.com/reynold-hu)
### reynold-hu commented Dec 28, 2026 • edited by github-actions Bot

        Copy link     Copy Markdown

## Motivation

`PythonicDetector._get_parameter_value` only accepted `ast.Constant`, `ast.Dict`, and `ast.List`. Signed numbers parse as `ast.UnaryOp` over a constant, so a call like `[get_weather(location='Reykjavik', temp=-5)]` raised during parameter conversion and the whole tool call was silently skipped. Tuple and set literals were dropped the same way. A `{**mapping}` argument was worse: the dict key is `None`, so `k.value` raised `AttributeError`, which escaped the per-call handler and dropped every sibling call in the block.

The LFM2 detector already handles signed numbers, tuples, and sets; this brings the pythonic detector to parity.

## Modifications

- `pythonic_detector.py`: handle `ast.UnaryOp` (`USub`/`UAdd`) over numeric constants, `ast.Tuple`, and `ast.Set` (decoded as a list in source order, since JSON has no set type). Dict keys now go through `_get_parameter_value`, and `{**mapping}` unpacking raises `ValueError` so the per-call handler skips just that call and keeps its siblings.
- Added a regression case to the existing `TestPythonicDetector` covering signed int/float, tuple, set, and a `{**opts}` call between two valid calls. Verified it fails on the pre-fix code (`AttributeError`) and passes with the fix.

## Accuracy Tests

Not applicable: no model/kernel change. Local run of the existing suite: `pytest test/registered/unit/function_call/test_function_call_parser.py -k TestPythonicDetector` — 18 passed.

## Speed Tests and Profiling

Not applicable: argument parsing only, no inference-path change.

## Checklist

- Format your code according to the [Format code with pre-commit](https://docs.sglang.io/developer_guide/contribution_guide.html#format-code-with-pre-commit). (ruff check + ruff format + isort on the changed files)
- Verify the change with existing tests; the new case is a bug regression per [unit-test-admission](https://github.com/sgl-project/sglang/blob/main/.claude/rules/unit-test-admission.md).
- Update documentation. (No doc change needed.)
- Provide accuracy and speed benchmark results. (N/A, see above.)
- Follow the SGLang code style guidance.

AI assistance disclosure: an AI assistant helped investigate and draft this change; the behavior was verified against the existing test suite as described above.

### CI States

Latest PR Test (Base): ⊘ **Skipped** -- a maintainer comments `/tag-and-rerun-ci` to run CI tests.

                              Latest PR Test (Extra): ⊘ **Skipped** -- `run-ci-nv-extra` is deprecated. Use `/rerun-test ` for the affected tests.

                              Latest PR Test (AMD ROCm 10): ⚠️ [Run #52295666014](https://github.com/sgl-project/sglang/actions/runs/52295666014)

Tip

Base CI only covers the core cases, and its workload may not exercise your change. Use `/rerun-test` to run the tests your change touches, or copy this prompt for an agent:

```
Find the registered tests this PR affects and run them with /rerun-test, following https://github.com/sgl-project/sglang/blob/main/.agents/skills/rerun-test/SKILL.md
```

[https://github.com/reynold-hu](https://github.com/reynold-hu)

`[Fix] function_call: parse signed and container literals in PythonicD…`

`8c9a162`

                              …etector

[https://github.com/reynold-hu](https://github.com/reynold-hu)

[reynold-hu](https://github.com/reynold-hu) requested review from [Jiminator](https://github.com/Jiminator) and [JustinTong0323](https://github.com/JustinTong0323) as [code owners](https://github.com/sgl-project/sglang/blob/243d8c30b2730d9bdda64cafd635c58a915aeec7/.github/CODEOWNERS#L38) [December 28, 2026 12:32](#event-40982721654)

[https://github.com/apps/claude](https://github.com/apps/claude)

** [claude](https://github.com/apps/claude) Bot ** reviewed  [Dec 28, 2026](#pullrequestreview-6530381544)

[View reviewed changes](https://github.com/sgl-project/sglang/pull/62491/files/8c9a16234085add361d1b40067f124358411eadf)

### claude Bot left a comment

        Copy link     Copy Markdown

## Claude Code Review

This pull request is from a fork — automated review is disabled. A repository maintainer can comment `@claude review` to run a one-time review.

### This branch has not been deployed

 No deployments

 This file contains hidden or bidirectional Unicode text that may be interpreted or compiled differently than what appears below. To review, open the file in an editor that reveals hidden Unicode characters. [Learn more about bidirectional Unicode characters](https://github.co/hiddenchars) [Show hidden characters](https://github.com/sgl-project/sglang/pull/{{ revealButtonHref }})

[Sign up for free](https://github.com/join?source=comment-repo) **to join this conversation on GitHub**. Already have an account? [Sign in to comment](https://github.com/login?return_to=https%3A%2F%2Fgithub.com%2Fsgl-project%2Fsglang%2Fpull%2F62491)

### Labels

None yet

### 1 participant

[https://github.com/reynold-hu](https://github.com/reynold-hu)

---
原文链接：https://github.com/sgl-project/sglang/pull/62491
