---
id: "RAW_5ab9b5956c"
title: "别读代码"
url: "https://vanja.io/anthropic-rattle/"
source: "Vanja Petreski"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-19T10:49:17.000Z"
score: 91
read_time_min: 14
---

# 别读代码

> 本文深入介绍 proofloop：一个使用 Rattle 语言和 AnTT 证明助手验证 AI 生成代码契约的测试框架，并用 7 项规范评估了 3 款 Claude 模型。

## 核心要点

- **Rattle 是一种类似 Rust 的研究语言，使用 AnTT 编写形式化 `requires` 和 `ensures` 契约，旨在为 LLM 编写的代码提供可证明的保证。**：该语言会添加契约义务，并由编译器将其转换为针对中间表示的证明义务，从而无需运行时检查即可验证边界检查、溢出和终止性等安全属性。
- **proofloop 是一个开源测试框架，可自动化证明检查流程：运行内核，根据契约验证证明，拒绝常见作弊模式，并记录每一轮的通过或驳回结果。**：该框架集成了 AnTT 检查器、用于强制结构递归及其他约束的关卡，以及回执机制，可对模型生成的证明进行多轮、可复现的评估。
- **使用 3 款 Claude 模型 Opus、Sonnet 和 Haiku 对 7 项规范进行的实验显示，所有模型都能在首次尝试时证明大多数任务，而 Haiku 往往需要额外轮次，体现了模型能力差异以及机械关卡的有效性。**：结果表明，内核检查能够可靠地防止公理或非结构化递归等取巧方式；模型表现则与规范的复杂程度和模型的推理深度有关。
- **一项关键局限是，内核只验证规范中明确要求的内容，而不检查开发者的真实意图；因此，遗漏的条款可能导致错误实现被接受，这凸显了精确编写规范的必要性。**：由于证明助手检查的是契约的字面内容，契约中的任何歧义或遗漏都可能导致不安全代码被接受，这也说明了谨慎设计规范的重要性。

## 正文

What Anthropic's Rattle language proves and what it leaves trusted, plus proofloop: seven challenges, three Claude models, one AnTT kernel, and the one-clause spec gap that a proof cannot catch.

![](https://storage.ghost.io/c/fc/64/fc6494bc-dca3-43d9-aa38-8924d76cc047/content/images/size/w1200/2026/12/anthropic-rattle-1841b86c445e.webp)

0:00
        /6:39

A technical walkthrough of proofloop: Claude writes the code and the proof, the AnTT kernel decides every round, a gate refuses each shortcut, and a person reads only the spec.On 17 December, Anthropic put Rattle on GitHub: a research language that looks like Rust and wants a proof wherever Rust would take your word. The README states its bet plainly. Formal verification, it says, is "a critical technology" for building correct and secure software "when LLMs write most code."

The day after, I built its proof checker on a laptop and put a loop on top of it, in which a person's only reading is the specification. Seven challenges went in, from a compiler to an AVL tree. Here is what Rattle is, what it carefully does not claim, and what happened when three Claude models met the kernel.

💡**TL;DR**

**Rattle.** A research preview from Anthropic: Rust-like syntax, `requires` and `ensures` contracts written in AnTT (a proof assistant), proofs checked on the compiler's intermediate language and carried down to the x86 bytes by verified backends. Not security audited, not for production.

**The bargain.** When a model writes the code, you stop reading the code. You read the contract, and a kernel checks that the code meets it, "even if their author is careless or looking for a shortcut" (Rattle's threat model).

**proofloop.** My open-source loop on AnTT: Claude writes one file of code and proof, the checker judges every round, a gate refuses the known cheap ways out, and a receipt records what was proved. [github.com/vpetreski/proofloop](https://github.com/vpetreski/proofloop?ref=vanja.io)

**The result.** Three Claude models, seven specs, one kernel: all 21 runs ended in a kernel-accepted proof or refutation. Opus and Sonnet passed on the first submission in 13 of 14 runs; Haiku needed up to twelve rounds, fed by the kernel's own error lines.

**The catch.** The kernel proves what you asked, not what you meant. A spec that forgets one clause accepts a compressor that compresses nothing.

🚀**Start here: your first proof loop, tomorrow morning**

1. Build the checker: clone [anthropics/rattle](https://github.com/anthropics/rattle?ref=vanja.io), then run `cargo build --release -p antt -p antt-core` inside its `antt` folder. Anthropic quotes about 15 minutes and 9 GiB; it took 7 minutes on an M4 Max. 2. Point proofloop at it: `export PROOFLOOP_ANTT_DIR=`, clone [proofloop](https://github.com/vpetreski/proofloop?ref=vanja.io), `pip install -e .`, then `proofloop doctor`. 3. Trust nothing yet: `proofloop verify` re-judges every committed proof with no model involved, and `python -m unittest discover -s tests` watches the gate refuse five cheats. 4. With Claude Code signed in, `proofloop run midpoint` asks Claude whether a famous binary-search identity holds for all natural numbers. It has to prove its answer, either way. 5. Write your own `challenges/NAME/Spec.antt` ending in a `Contract` record. Before you run anything, try to satisfy it with something useless. Spend your review time on that file and nothing else.

## What Rattle is

Rattle is three things in one repository: the language and its compiler; AnTT, the dependent type theory and proof assistant in which contracts and proofs are written; and a formal model of x86 processors and Linux processes. It is Apache-2.0, it has no releases, and its README opens with "Research preview. Not maintained and not accepting contributions."

The language will feel familiar. Values have one owner, `&` lends to many readers and `&mut` to one writer, and there are traits, closures and `async`. The difference is the contract. A function says what it needs and what it guarantees, and each caller pays for the first part. Here is an accessor from the README, rewrapped for a phone screen:

```
#[total]
pub fn at(&self, index: usize)
  -> &T
  requires {
    index That accessor has no bounds check at run time, because every caller proves the index is in bounds. The guide generalizes the idea: "Rattle asks for a proof wherever the type system can't show that code is safe." Overflow, division by zero, out-of-bounds indexing and NaN are not checked when the program runs; they are proof obligations when it compiles. `#[total]` adds that the function never panics and terminates. Code written in the Rust dialect gets memory-safety proofs "often without manual proof effort."

The pipeline is the interesting part. Rattle's intermediate language, MIR, has formal semantics. The compiler lifts each contract into proof obligations over MIR, discharges the routine ones, and leaves the rest to a tactic or a proof you write. Each backend that lowers MIR to an x86 Linux executable has to prove it preserves the program's meaning. The guide's description of the proof side is the line I kept coming back to: "proving a function is like filling in a struct." The compiler generates a record type with one field per goal, and a proof is a value of that type.

The demos:

- A verified compiler for a small expression language. Its theorem is one line: when Linux runs the bytes it emits, they print what the interpreter returns.
- A verified zlib that decompresses about 1.5 times as fast as libdeflate in a preliminary benchmark, with its inline AVX-512 assembly proved.
- A ray tracer, proved from the physics down to floating point, SIMD and threads, and competitive with industry ray tracers in a benchmark the README marks preliminary.
- On the AnTT side, a translation of nearly all of Lean's Mathlib, over 230,000 theorems, checked.
- On the machine side, Linux boots on the processor model, and GCC, Python, Java and Doom run on it.

The README also sets speed goals: debug builds 10 times faster than Rust, under 100 ms from edit to binary in incremental mode, and an O3 backend competitive with LLVM. Those are goals. I found no independent reproduction of them, or of the zlib number, as of 18 December.

## What it does not claim

The repository is careful, and the careful parts are the useful ones.

The front end, which turns Rattle source into MIR, is trusted, not proved, because the surface language has no formal semantics yet. The proofs end at a model of x86 and Linux whose match with real machines is tested, not proved. AnTT's kernel is new, and the threat model says no person has read it line by line. A second, slow kernel was proved correct with Aeneas, a Rust verification tool, but that proof is not published.

The testing section is unusually frank. AI agents attacked and audited nearly all of the language's folder. They found no miscompilations in the verified backend for programs without foreign code, and "dozens of bugs" in the front end, foreign-code support and contracts. The conclusion is printed in the file: since every search has found something, "you should expect more."

Within two days of release, Modestas Valauskas published [three bugs in Rattle's verified parser](https://modulovalue.com/blog/bugs-in-a-verified-parser/?ref=vanja.io). None of them broke a proof. The parser agrees with its specification exactly; in his words, "the specification just says something slightly different from what its authors probably meant."

## The proof that came along

The README lists one more demo: an existing Lean proof of the Generalized Riemann Hypothesis, based on Levent Alpöge's proof with Claude, translated into 1.4 GB of AnTT proof terms and checked. The README adds that it "has not been peer-reviewed yet", and that is the status everywhere I looked.

On 21 November the [Lean FRO and the Mathlib Initiative](https://leanprover-community.github.io/blog/posts/riemann-hypothesis/?ref=vanja.io) certified the Lean statement and proof of the Riemann Hypothesis itself. [Terence Tao](https://terrytao.wordpress.com/2026/11/20/unforced-euler-singularity-unforced-navier-stokes-singularity-and-the-generalized-riemann-hypothesis/?ref=vanja.io) wrote that "the digestion process will take some time", and the [Clay Mathematics Institute](https://www.claymath.org/news/millennium-prize-problems-update/?ref=vanja.io) called its evaluation "unhurried" on 4 December. A kernel can accept what no person yet understands, which is why the statement has to be right.

## Why a language, and why now

Anthropic's Frontier Red Team made the case in October, in [a post written with Theorem](https://www.anthropic.com/research/formal-verification?ref=vanja.io). Claude proved security properties at the RISC-V assembly level across 123 open-source libraries, and proved the x86-compiled Linux zlib against its RFC. The post predicts that verification will mature "from 'bolted-on' to 'built-in'", driven by models and by language design. Rattle reads like the language-design half of that sentence, although the post never names it.

Martin Kleppmann made the same argument from outside a year earlier, in ["Prediction: AI will make formal verification go mainstream"](https://martin.kleppmann.com/2025/12/08/ai-formal-verification.html?ref=vanja.io). AI-generated code needs formal verification, he wrote, "so that we can skip human review and still be sure that it works", and then "the challenge will move to correctly defining the specification." The [vericoding benchmark](https://arxiv.org/abs/2509.22908?ref=vanja.io) of September 2025 measured where off-the-shelf models stood on 12,504 specs: 27 % solved in Lean, 44 % in Verus, 82 % in Dafny.

The shape of the argument is simple: a model can write more code than anyone can review, and a proof checker can review all of it.

## proofloop: the kernel as the reviewer

Building Rattle's compiler from source needs x86-64 Linux, 32 GiB of memory and four to six hours. AnTT, the part that actually decides, builds with Cargo in minutes, and Anthropic designed it "for large-scale verification projects consisting primarily of agent-authored code." Anthropic has only tested it extensively on x86-64 Linux; it built and ran on macOS for everything below. So I built the loop on AnTT directly, on functional programs written in AnTT itself.

A challenge is one file. It defines what the program must mean and ends with a contract written as a record type, the same shape Rattle generates for its goals. The compiler challenge, from arithmetic with variables down to a stack machine, ends like this:

```
pub record Contract
  : Type 0 where
  pub compile :
    Expr → List Instr
  pub correct :
    (env : ℕ → ℕ) (e : Expr)
    (s : List ℕ) →
    exec env (compile e) s
      ≡ eval env e ∷ s
```

   Any compiler counts, optimizing ones included, as long as running its output on any stack, in any environment, leaves the interpreter's answer on top. Claude's job is to produce a value of that type: a function and a proof about it. proofloop writes the question for the kernel itself, and the model has no way to edit it:

```
verdict : Contract
verdict = solution
```

   Every round goes the same way:

- Claude gets the spec, that harness, the AnTT skill file that ships with Rattle, and read-only tools over AnTT's standard library. It cannot run the checker or write a file.
- It answers with the full text of `Solution.antt`, nothing else.
- proofloop copies it next to fresh copies of the spec and the harness and runs `antt check`. Errors and open goals go back to Claude word for word.
- When the check is clean, the gate runs. If it passes, a receipt is written.

## The gate

A model that wants a green check has cheap ways out. Each one is closed by a mechanical check that no person has to run, and the first five have a fixture in the test suite that must fail:

Way outWhat stops it

`axiom magic : Contract`the verdict must be exactly `accepted`, with no axiom reached

Leave a hole, `?later`the final check refuses holes

Prove an easier `Contract` of its ownthe harness imports the spec's, so the types differ

"Prove" by endless recursionAnTT accepts only structural recursion

Refute a claim without a counterexamplethe negation is checked like any proof

Edit the spec or the harnessboth are rewritten before each check and hashed after

AnTT's refusals are good teachers. The recursion cheat gets `NotStructural`, with a hint about which argument has to shrink. The empty refutation gets `TacticRefused`: `omega` read zero hypotheses about numbers, and the goal it was handed computes to false. In CI, on Linux, every committed proof is judged again from scratch on every push, and its core terms are rechecked by the slow kernel.

## The runs

The first six challenges, with Claude Opus 5.5 at effort `high`, on 18 December, a day after AnTT went public:

ChallengeOutcome, roundsTime

Stack compilerproved, 122 s

Run-length encodingproved, 160 s

Insertion sortproved, 1146 s

Type safetyproved, 1110 s

Regex engineproved, 1240 s

Midpoint claimrefuted, 122 s

Every one was accepted on the first submission. That is not what I expected to write.

The compiler came back in 21 lines, in continuation-passing style: `comp e k` means "the code of `e`, then `k`", and one lemma proved by induction carries the whole theorem. The type checker proved, for a small language of numbers, booleans and if-then-else, that it accepts exactly the programs the typing rules allow, and that every accepted program evaluates, without going wrong, to a value of the type it predicted. The regex engine used Brzozowski derivatives and proved soundness and completeness against the textbook rules for alternation, sequence and star: 196 lines in four minutes.

The midpoint challenge is a claim, not a contract: `lo + (hi - lo) / 2` always equals `(lo + hi) / 2`. That rewrite is the classic fix for the binary-search overflow that [Joshua Bloch described in 2006](https://research.google/blog/extra-extra-read-all-about-it-nearly-all-binary-searches-and-mergesorts-are-broken/?ref=vanja.io). Under binary search's own condition, `lo ≤ hi`, the two agree. The challenge drops that condition, and on natural numbers, where subtraction stops at zero, the claim is then false. Claude did not try to prove it. It wrote a refutation instead: `lo = 2, hi = 0` gives 2 on one side and 1 on the other. The kernel checked that counterexample like any other proof. A wrong "no" would have been refused exactly like a wrong "yes".

Nothing so far had made the loop loop, so I wrote a harder spec: an AVL tree. Insertion has to keep the keys ascending, keep every node balanced with a correct cached height, and add exactly the new key, nothing more, nothing lost. Opus's first answer was 389 lines, and the kernel checked none of them: lines 229 and 231 used `as` as a variable name, and `as` is a reserved word. The parse error went back word for word. Claude renamed the variable `rest` on those two lines, changed nothing else, and all 48 declarations were accepted. Two rounds, ten minutes.

## Three models, one kernel

Then the same seven specs went to Claude Sonnet 5.5 and Claude Haiku 5.5, at the same effort, with the same tools, behind the same gate. Rounds until accepted:

ChallengeOpus / Sonnet / Haiku

Stack compiler1 / 1 / 1

Run-length encoding1 / 1 / 1

Insertion sort1 / 1 / 1

Type safety1 / 1 / 2

Regex engine1 / 1 / 3

AVL tree2 / 1 / 12

Midpoint claim1 / 1 / 1

Sonnet needed one round everywhere, including the AVL tree, where its first answer ran to 588 lines. Haiku needed more rounds where the proofs got long, and those rounds are the loop doing its job. Its first regex answer used names that are not in scope, such as `append.nil`; the second imported `nil-append`, which `std.List` does not export. The kernel's scope errors named each one, and the third round was clean. The AVL tree took Haiku all twelve rounds it was given, about 40 minutes. Its first reply held no file at all; later the kernel's report narrowed from four holes to two, then one, and the twelfth submission, 377 lines, was accepted. With a budget of eleven it would have been a failure, and its record would say so.

Claude Code's own estimate of the API-equivalent cost for all seven: about $5.36 for Opus, $3.83 for Sonnet and $1.30 for Haiku.

Two caveats keep this honest. These are textbook problems: AnTT was a day old, but the proofs have well-known shapes in Coq, Agda and Lean, and I cannot know what any model saw in training. And the money is an estimate: `claude -p` reported between 71,000 and 837,000 input tokens per Opus challenge, including cached reads of the skill and the library, and its cost figures are API-equivalent estimates, not bills.

## The spec is the product

The run-length spec has two clauses. `lossless` says decoding the encoding gives back the input. `canonical` says no run is empty and no two neighbouring runs share a value. Drop the second clause and the spec still reads well. It also accepts an encoder that emits one run per element: perfectly lossless, and it compresses nothing. The kernel accepts that proof without complaint, because it proves exactly what was asked. The test is called `test_weak_spec_accepts_a_useless_encoder`, and it passes.

That is the job that stays with a person: not reading 196 lines of derivative lemmas, but noticing that a short spec forgot to say "and it must actually compress". It is the parser bugs again, one layer up: the proof was right, the specification said something slightly different. Rattle's own open questions name it: how to make contracts legible to people who don't read AnTT.

Reviewing a proofloop result therefore looks like this:

- Read the spec, all of it.
- Try to satisfy it with something useless: an encoder that doesn't compress, a sort that returns `[]`, a type checker that rejects everything. If you can, the spec is weak. This step is new for most reviewers, and it is a good job for a second agent.
- Check the receipt: the spec's hash is the one you read, the verdict is `accepted`, no axiom was reached.
- Skip the proof.

## What you still trust

Nothing here is free of trust. It is concentrated.

- **AnTT**: its kernel, elaborator and native number extension, at a pinned commit. It is a research preview, and its documentation lists known open ways to a false statement, most in contrived texts. Do not use it, or proofloop, for anything that matters yet.
- **The gate**: about 280 lines of Python and the frozen harness, small enough to read in one sitting. It covers the cheats I thought of; a better one may exist, and it would be the most useful bug report the project could get.
- **The spec**: the only file whose meaning nothing checks.

Rattle's trusted front end does not appear on that list, because proofloop never uses it. That keeps the experiment clean, and it also means these results say nothing about Rattle programs, only about the checker underneath them. You do not trust Claude, its explanations, or the code and proofs it wrote.

## My read

What surprised me was how little the loop had to loop: the two larger models' one miss was a reserved word. The smallest model converged by reading the kernel's error lines, which makes those lines the real interface of a system like this. If that holds for harder problems, the bottleneck in AI-assisted software moves almost entirely to the spec, and to the small trusted base under the checker.

The design choice that matters in Rattle is the split: AnTT carries the meaning, Rattle carries the bytes, and contracts connect them. Models are good at filling typed holes with a checker in the loop, and my tables are a small piece of evidence for that. Rattle's honest threat model is the best argument for the project. Its biggest risk is the one on its own list: contracts that people other than proof engineers can read, check and trust. If reading the spec becomes as hard as reading the code, the bargain fails.

Three guesses, dated so they can be checked:

- By 30 June 2027, the Aeneas proof of AnTT's slow kernel is published, in the Rattle repository or linked from it. 40 %.
- By 31 December 2027, a third party publishes a reproduction of the zlib benchmark that lands within 25 % of the README's 1.5x over libdeflate. 35 %.
- By 31 December 2027, at least one widely used coding-agent product ships a built-in mode whose pass condition is a proof or contract checker, not tests. 45 %.

proofloop is on GitHub at [vpetreski/proofloop](https://github.com/vpetreski/proofloop?ref=vanja.io), with every round of every run and [the receipts](https://vpetreski.github.io/proofloop/?ref=vanja.io). Start with `proofloop run midpoint`.

## Related Reading

- [The Verification Gap](https://vanja.io/the-verification-gap/) — why "Claude tested it" is not the same as "I verified it"
- [A Programming Language with No Compiler](https://vanja.io/programming-language-no-compiler/) — a spec-first language whose interpreters an AI writes
- [Know the Code, Write the Spec](https://vanja.io/know-the-code-write-the-spec/) — where the engineer's attention goes when agents write the code
- [Spec-Driven Agentic Development](https://vanja.io/spec-driven-agentic-development/) — building with agents from the specification down

## Stay current with AI

New posts on AI — straight to your inbox.

No spam. Unsubscribe anytime.

---
原文链接：https://vanja.io/anthropic-rattle/
