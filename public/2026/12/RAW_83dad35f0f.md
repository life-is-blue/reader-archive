---
id: "RAW_83dad35f0f"
title: "经验教训逐层下行"
url: "https://vanja.io/layered-ai-harness/"
source: "Vanja Petreski"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-28T10:21:46.000Z"
score: 90
read_time_min: 14
---

# 经验教训逐层下行

> Vanja Petreski 将自己的 Claude Code Harness 重构为四层规则体系，并设置晋升测试和发布门禁；随后他报告的证据表明，组织得更好的指令带来的是更易维护，而非更好的代码，并补充了一套由人工验证主张的闭环。

## 核心要点

- **规则应放在始终成立的最低层，因为指令文件会被串接，而不是相互覆盖。**：Claude Code 文档说明，所有被发现的文件都会串接进上下文，互相矛盾的指令可能会被任意处理。因此，把例外放在低层会造成矛盾，结果只能碰运气。解决办法是修正上层规则——将「每个时间都用 UTC 存储」改为「每个瞬间都用 UTC 存储」——而不是在下层添加关闭开关。
- **只有去掉项目名称后仍然成立的经验教训，才会升层。**：泊位规划器中的潮汐错误催生了「sensor_depth 已包含潮汐」这条经验；它无法脱离具体项目成立，因此留在项目层。而「每个深度都要注明是否包含潮汐」可以脱离具体项目成立，于是移至领域层。过早升层代价很高：正如 Sandi Metz 讨论抽象时所说，错误的共享规则不会在编译时触发任何问题。作者只会在自己确信规则成立的范围内将其升层。
- **会话通过六项检查门禁读取已发布的副本，从而限制影响范围；但检查的是名称和形式，而非事实和实际效果。**：一位独立审查者发现，如果直接读取源文件夹，未完成的编辑就会影响此后启动的每个会话。门禁会拒绝包含项目专属名称、未知或循环 extends、重复的技能或子智能体名称、超出预算的规则、悬空的流程引用以及非文本文件的共享层，并保留最后一个正常版本。不过，它无法发现未提及名称的项目专属事实；如果某个层已经改变，它也只会据此组合项目，并不会实际运行项目任务来检验效果。
- **没有证据表明组织得更好的指令能产出更好的代码；测得的好处在于维护。**：一项针对 AGENTS.md 文件的评估发现，成功率没有显著变化；开发者编写的文件带来 +2.4% 的变化（p = 21%），但成本最多增加 19%，而文件长度也没有显示出明确影响。一项针对不断演进的 Harness 的消融实验，将 2.3 分归因于系统提示词、3.3 分归因于工具、2.2 分归因于中间件、5.6 分归因于一份记录边缘情况的十二条经验记忆文件。作者保留这些层，是为了能集中修正规则、读懂规则背后的原因并删除规则；相比让智能体「小心一点」的一句话，他更倾向于用类型来区分两种深度。
- **人的一方也需要自己的闭环，因为代码可维护与负责人理解代码是两种不同的属性。**：作者借鉴 Naur 的「编程即理论构建」，将主张定义为负责人必须能够运用的一句话，并为其附上答案依据，以及代码或文档中的出处；如果出处发生变化，这条主张就值得怀疑。每个项目最多记录 60 条主张，在工作落地后提问，回答者凭记忆作答并说明 50/70/90% 的置信度，再在大约 39 天内经过四个步骤逐步晋升。引用的研究结论不一：在自己编写的代码中找错耗时 32.5 秒，在 LLM 辅助编写的代码中耗时 41.6 秒，在未见过的代码中耗时 87.2 秒；另一项针对 151 名以专业开发者为主的参与者所做的实验，则发现演进 AI 辅助代码的表现没有显著差异。

## 正文

One repository learns a rule and the one next door repeats the mistake. A harness in layers fixes that for the agents. Nothing fixes it for you, unless something asks what you still understand and checks the answer.

![](https://storage.ghost.io/c/fc/64/fc6494bc-dca3-43d9-aa38-8924d76cc047/content/images/size/w1200/2026/12/layered-ai-harness-a3082849bde8.webp)

0:00
        /4:23

Lessons Run Downhill: a short animated film about a mountain, its water and an apprentice.🏔️**Start here: twenty minutes, tomorrow**

**1.** Open the agent instruction files of two repositories you work in. Mark one rule that stands in both, in any wording.

**2.** Take the names out of it: the service, the table, the folder. Still true? Then it belongs to neither repository.

**3.** Move it to a `CLAUDE.md` in a shared folder. Delete both copies. Write the reason above it, on its own line, in an HTML comment. Claude Code strips such comments before the model reads the file.

**4.** Start Claude Code with that folder attached (the command is right below) and ask it to state the rule.

**5.** Pick one change an agent wrote and you merged last week. With the code closed, say in one sentence why it is built the way it is. Then open the code and check.

Steps 1 to 4 are the first half of this article. Step 5 is the second half, and the less comfortable one.

```
export CLAUDE_CODE_\
ADDITIONAL_DIRECTORIES_\
CLAUDE_MD=1
claude --add-dir ../shared
```

   An agent makes a mistake in one repository. You correct it and write a rule. A week later another agent makes the same mistake next door, because the rule stayed where it was written.

The usual remedy is to copy the file, or to start every repository from a template. Then there are two rules, soon slightly different, and nobody can say which one is current. Birgitta Böckeler describes it for service templates, and expects the same of harness templates: ["As soon as teams instantiate them, they start fall out of sync with upstream improvements."](https://martinfowler.com/articles/harness-engineering.html?ref=vanja.io)

There is a quieter loss on your side of the keyboard. The agents get better instructions every week, while the person who directs them reads less of the code. The harness learns and its owner forgets.

I rebuilt my own harness around both problems. One loop carries lessons between projects. The other keeps the product, the domain, the architecture and the code in a human head. Each rests on one sentence:

- **A rule lives in the lowest place where it is always true.**
- **You own what you can still explain.**

## A mountain, not a template

A full harness has many parts, and I have described mine in [an earlier article](https://vanja.io/the-app-i-didnt-build/). Here I care about one question: where does a rule live?

There are four levels. Picture a mountain with water running down it. Whatever enters at the top reaches everyone below.

LayerWhat it holds, with an example

BaseTrue in every session: *say what you ran and what you did not*

EngineeringTrue for any code: *a bug fix brings the test that would have caught it*

DomainTrue in one field: *every depth states whether the tide is included*

ProjectNeeds this project's names: `sensor_depth` already includes the tide

The domain is invented for this article: software for a harbor, with one project that plans berths and another that schedules pilots.

A layer is an ordinary folder in the shape the coding agent already reads: a short rules file, skills, subagents, procedures that are opened only when needed, a searchable knowledge base, tools, and the starter files a new project gets. Documentation travels the same way rules do, because a lesson without its explanation is only an order.

A project names its layers in one small file, and a layer may extend another. The launcher turns that into one `--add-dir` per layer. The environment variable matters, since without it Claude Code does not read the `CLAUDE.md` of an added directory. The project's own file shrinks to what needs the project's names.

I tested this on Claude Code 2.1.358. Rules, skills and subagents reached the main session, a subagent it started, and headless runs. (The built-in helpers Explore and Plan [start without the `CLAUDE.md` files](https://code.claude.com/docs/en/sub-agents?ref=vanja.io) by design.) That proves delivery. It does not prove obedience.

One thing failed. I had assumed that a session which is already open picks up an edited rule by itself. In my headless tests it did not. The session kept the text it had read at launch, and so did a subagent started after the change. A small hook now closes that gap: at each prompt it compares the rules with what the session was last told, and adds only the ones that are new, changed or gone. The old text still stands further up until the session is compacted, so an edit should replace a rule in so many words, never quietly bend it.

![](https://storage.ghost.io/c/fc/64/fc6494bc-dca3-43d9-aa38-8924d76cc047/content/images/2026/12/layered-ai-harness-c085fb087269.png)
One session, four layers, nothing replaced.
### Why "always" is strict

It is tempting to treat layers like classes: a general rule above, an exception below. Instruction files do not work that way. The [Claude Code documentation](https://code.claude.com/docs/en/memory?ref=vanja.io) says it plainly: "All discovered files are concatenated into context rather than overriding each other." And: "if two instructions contradict each other, Claude may pick one arbitrarily".

So an exception in a lower layer is a contradiction, and you have left its resolution to chance.

Suppose the engineering layer says "store every time in UTC". It sounds universal. Then the harbor publishes berth windows in local time, and they must stay at the same local hour when the clocks change. The domain now needs an exception. The better repair is to correct the upper rule: "store every *instant* in UTC". That one is true in both places.

Kustomize came to a similar conclusion about configuration. It refuses directives that remove something, because they open ["many possibilities for inconsistency"](https://kubectl.docs.kubernetes.io/faq/kustomize/eschewedfeatures/?ref=vanja.io), and tells you to split the base instead. If a layer needs an off switch, something in it was never always true.

## Up once, down everywhere

In the berth planner, an agent adds the tide to a sensor depth that already includes it. The numbers look plausible, and the planner accepts a ship that would touch the bottom.

The fix lands in the project. Then comes the promotion test: **take the names away and see whether the lesson is still true.**

"`sensor_depth` already includes the tide" does not survive. It stays where it is. "Every depth states whether the tide is included" does survive, and it holds for the pilot scheduler as well. It climbs to the domain, and from there it runs down to every harbor project, including sessions that are already open.

It could climb further, to "every quantity states its reference". That may even be true. It is also vaguer, and one harbor bug is thin evidence for a rule about all software. "Lowest" is the word that stops you. Raise a rule until it covers the places where you know it holds, then stop.

![](https://storage.ghost.io/c/fc/64/fc6494bc-dca3-43d9-aa38-8924d76cc047/content/images/2026/12/layered-ai-harness-62475bf7ebae.png)
The named fact stays home. The general rule climbs once and comes back everywhere.Climbing too early has a price. Sandi Metz wrote that ["duplication is far cheaper than the wrong abstraction"](https://sandimetz.com/blog/2016/1/20/the-wrong-abstraction?ref=vanja.io), and a wrong shared rule is worse than a wrong shared function in one respect: nothing fails to compile.

That is why copies are found by a program and decided by judgment. An audit compares each project's instructions with the layers above it and with the other projects, by groups of four words. When 60 % of the shorter passage's groups appear in the other, the pair becomes an item to decide. The threshold is my guess, not a finding. And the audit never rewrites anything, for a reason that has been measured: in [one documented case](https://arxiv.org/html/2510.04618?ref=vanja.io), a single full rewrite took an agent's context from 18,282 tokens and an accuracy of 66.7 to 122 tokens and 57.1.

The opposite failure is growth. [A study of 1,867 repositories](https://arxiv.org/abs/2608.11095?ref=vanja.io) found that instruction files grow by 226 % over their life, and that 67.2 % of the instructions that disappear go in a mass rewrite. Its explanation is familiar: nobody remembers why a rule exists, so nobody dares to remove it.

The same study tried a remedy that I use too: every rule carries its reason in a comment. In its synthetic tests that removed nearly all of the excess. The person who wants to delete a rule can read why it was written, and the model pays nothing for it. My second habit is a budget: 70 lines and 650 words per layer, 1,500 words for all layers of a project together. A full budget turns every new rule into a question about an old one.

## The gate

One live source means that a good correction reaches every project. So does a bad one.

In my first design, sessions read the source folder directly. An independent reviewer, an agent that saw only the design, found the hole: a half-finished edit would have reached every session that started after it. It was obvious once somebody else had pointed at it, which is [the whole argument for crews](https://vanja.io/agent-crews/) in one line.

Sessions now read a published copy that nobody edits by hand. It is replaced file by file, and only after the gate passes. The gate stops a change when:

- a shared layer contains a name that belongs to only one project;
- a layer extends something unknown, or itself in a circle;
- two layers define a subagent or a skill with the same name;
- the rules exceed their budget;
- a rule points to a procedure that does not exist;
- a file cannot be searched, because it is not text.

A broken change leaves the last good copy in place. Sessions carry on with yesterday's rules, which is a much smaller problem than today's half a sentence.

![](https://storage.ghost.io/c/fc/64/fc6494bc-dca3-43d9-aa38-8924d76cc047/content/images/2026/12/layered-ai-harness-2205c84c2ef5.png)
Sessions never read the source.The gate has two limits.

It knows names, not facts. A fact that holds in only one project will pass if it is described without a name. That stays a judgment for people: the layer gets the general lesson, the particulars stay in the project.

It also checks form, not effect. Google's version of this idea is called Live at Head. It presupposes that whoever changes a library will ["test changes against the entire ecosystem before committing"](https://abseil.io/resources/swe-book/html/ch21.html?ref=vanja.io), and the same chapter calls the model "largely unproven at scale" outside one organization. My gate composes every project against a changed layer. It does not run their work against it. With one owner and a small setup I can live with that. I would not assume the same for forty teams.

## What layers do not buy you

It would be pleasant to report that better organized instructions produce better code. The evidence does not say so.

[An evaluation of AGENTS.md files](https://arxiv.org/html/2602.11988v3?ref=vanja.io) found no significant change in success. Files written by developers gave +2.4 % (p = 21 %), at up to 19 % more cost, and the length of the file made no clear difference. That last result also speaks against my word budget as a way to better answers. I keep it because a person has to maintain the text.

[Another study](https://arxiv.org/html/2604.25850v3?ref=vanja.io) took an evolved harness apart and tried each part alone. The new system prompt cost 2.3 points. Tools added 3.3 and middleware 2.2. The largest gain, 5.6, came from a memory file with twelve lessons about edge cases. So the picture is not "text bad, code good". A short list of concrete lessons helped and a rewritten general prompt did not, which is an argument for the bottom of the mountain as much as for the top. And where a program can enforce a rule, I still prefer the program. In the harbor, a type that separates the two kinds of depth beats a sentence that asks the agent to be careful. [Who can say no](https://vanja.io/claude-code-best-practices-harness/) matters more than who was told.

The same study is a warning about harnesses that improve themselves. The improving agent foresaw 51.4 % of its fixes and only 11.1 % of its regressions. Mine files every problem when it meets one, and a daily run fixes each item or closes it with a reason. Every fix still has to pass tests and a reviewer that did not write it. An agent that sees its improvements that much better than its damage should not approve its own work.

What layers do buy is maintenance: one place to correct a rule, one place to read its reason, one place to delete it. That this is worth having is my judgment.

## The loop for the human

Everything so far improves the agents. None of it improves you.

Peter Naur described what is at risk in 1985, in "Programming as Theory Building". The program is not the text. It is the theory held by the people who built it, and he gives three signs of having it. You can explain how the solution relates to the world it serves. You can justify why each part is the way it is. You can respond to a demand for change.

An agent can produce text that passes every automated test while nobody passes Naur's.

The empirical picture is mixed:

- In [a study with 35 participants](https://arxiv.org/pdf/2611.24216?ref=vanja.io), finding a planted fault took an estimated 32.5 seconds in code people had written themselves, 41.6 in code they had made with an LLM, and 87.2 in code they had never seen.
- [Among 52 developers learning a new library](https://arxiv.org/html/2601.20245v3?ref=vanja.io), those with AI assistance scored 15.4 percentage points lower on a quiz, with the largest gap in questions about debugging.
- On the other side, in [an experiment with 151 people](https://arxiv.org/abs/2507.00788?ref=vanja.io), 95 % of them professionals, other developers evolved AI-assisted code with no significant difference, for better or worse.

The first result interests me most. Code made with an LLM sits much closer to your own than to code you have never seen. The danger, as I read it, is not the change you followed closely today. It is a whole system that slides, over months, from the second category into the third. No study here measured that slide, so take it as a hypothesis.

The third result I take at face value: the code may be fine. Maintainable code and an owner who understands it are two different properties, and the second is the one that slips away unnoticed. I have written about [the symptom](https://vanja.io/ai-brain-rot/) and about [why the code still has to be known](https://vanja.io/know-the-code-write-the-spec/). This is the mechanism.

### Claims, not coverage

The unit is a *claim*: one sentence the owner must be able to use. For the berth planner:

**The tide is added only to charted depth, because sensor depth already contains it.**

A claim has an answer key and an anchor: the exact passage of code or document it rests on. When the anchored text changes, the claim becomes suspect and no longer counts as known. If I had to throw everything else away, I would keep this part. Study notes go stale in silence. These lose their status when the system moves.

There are at most 60 claims per project. Nobody holds every line of a large system, and pretending to would end the practice within a month. Choosing the 60 is useful work in itself: you have to say what the system could not survive you forgetting.

### Short, late, never in the way

New code, new documents and changed anchors are tracked as they land. When something important has moved, the harness says so and offers a step: three questions, about eight minutes, at most three times a day, plus one more when something critical changed. It comes after a piece of work, never in the middle of one. The timing has some support. In [a study with 15 professional developers](https://arxiv.org/abs/2601.10253?ref=vanja.io), offers after a commit were taken up 52 % of the time, while 62 % of those in mid-task were dismissed. Fifteen people is a hint, not a law.

You answer from memory, in your own words, and say how sure you are: 50, 70 or 90 %. "Wrong at 90 %" is a different finding from "wrong at 50 %". It is a false belief you would have acted on.

Then a fresh agent, which sees only the question, the key and the answer, decides four yes-or-no checks. Where a program can decide by running, the program decides. A claim climbs in four steps:

- Right once.
- Right again at least 2 days later, on a different kind of question.
- Shown in practice after 7 more days: a prediction that a run confirms, a planted fault found, a whole path traced.
- Right again after 30 days.

A failure costs one level and comes back on the next working day.

For the tide claim, the second question might be: "A survey feed reports depth from today's water line. Which path must it take, and what goes wrong on the other one?" The practical step is to predict what the planner will say about one ship at high water, and then to run it. You can recite the sentence and still fail that.

![](https://storage.ghost.io/c/fc/64/fc6494bc-dca3-43d9-aa38-8924d76cc047/content/images/2026/12/layered-ai-harness-7c82fcee798d.png)
Two ways to lose a claim: a wrong answer, or a change in the code under it.The principle under it has support, with a caveat. [A meta-analysis of 122 experiments](https://doi.org/10.1037/bul0000151?ref=vanja.io) found that recalling something from memory can carry over to new questions (d = 0.40), but often not after correction for publication bias when support such as explained answers or good first attempts is missing. Hence the explanation after every miss. There are no lectures, and that is deliberate too: across [60 studies](https://doi.org/10.1016/j.learninstruc.2025.102142?ref=vanja.io), a lot of help improved results for novices (d = +0.51) and harmed them for experts (d = -0.43). A senior engineer should get the question first, and an explanation only after a miss.

## Measured, judged, unknown

**Measured.** Layers reach the main session, its subagents and headless runs on the version I tested. One changed rule was published 4.4 seconds after the push, gate included. Two sessions already open in different projects then quoted the new wording at their next prompt. That is one run on one machine. The examiner got 40 answers whose verdicts had been written first: it passed all 20 right ones and failed all 20 wrong ones. That is a weak test. One model wrote both the answers and the verdicts, and used clear cases only. It says nothing about the half-right answer, which is where grading is hard.

**Judged.** The four levels, the budgets, the audit threshold, the 60 claims, the intervals. Each is a starting point. None is a finding.

**Unknown.** Whether layered instructions make agents more successful. Whether a senior engineer, questioned daily about their own large codebase, keeps a better grip on it. I found no controlled study of either.

## Two directions

The loops look alike. Both take small pieces, check them, and withdraw trust when something changes. They differ in one respect, and it decides how you should spend your time.

A rule has to be learned once. Put it in the right place, let it pass the gate, and every session has it at its next prompt. Lessons run downhill.

Understanding does not. No folder can be attached to you at launch. It is rebuilt by answering, predicting and being wrong, one claim at a time, and it expires when the code beneath it moves.

If [domain knowledge multiplies orchestration](https://vanja.io/the-knowledge-equation/), a harness that improves only the second factor is working on half of the product. So move one rule tomorrow, and explain one change with the file closed.

## Related Reading

- [My Self-Tuning AI Harness](https://vanja.io/the-app-i-didnt-build/) — the whole harness this article takes one slice of
- [The Knowledge Equation](https://vanja.io/the-knowledge-equation/) — why domain knowledge is the factor agents cannot supply
- [Brain Rot Is the Default Setting](https://vanja.io/ai-brain-rot/) — what happens to a skill that is always delegated
- [Who Says No Now](https://vanja.io/claude-code-best-practices-harness/) — which rules need a program that can say no

## Stay current with AI

New posts on AI — straight to your inbox.

No spam. Unsubscribe anytime.

---
原文链接：https://vanja.io/layered-ai-harness/
