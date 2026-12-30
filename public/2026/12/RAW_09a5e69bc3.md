---
id: "RAW_09a5e69bc3"
title: "我们让 26 个 AI 智能体在真实网站上工作，结果这些地方出了问题"
url: "https://www.unite.ai/running-26-ai-agents-in-production/"
source: "Unite.AI"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-11T22:01:08.000Z"
score: 90
read_time_min: 8
---

# 我们让 26 个 AI 智能体在真实网站上工作，结果这些地方出了问题

> 在一个线上多语言活动网站上运行 26 个 AI 智能体后，我们发现协作失灵、合并门禁存在问题以及智能体缺乏记忆，导致包含 404 错误的分支进入 main；这次经历表明，生产环境中的智能体系统需要严格隔离、经过测试的合并门禁、文件所有权规则、单次运行限制，以及将拒绝操作转化为记忆的机制。

## 核心要点

- **智能体协作需要明确规则，而不只是提示词**：缺乏协作规则时，99 次合并拒绝中有 64 次是自动变基遇到冲突所致。智能体因为不了解近期改动，反复修复相同问题，例如测试、指南和报告，因此需要制定编辑前先检查的规则和文件所有权边界。
- **合并门禁必须达到生产级基础设施标准**：合并脚本失效了两次：一次是并发构建导致输出损坏，后来通过构建槽锁解决；另一次是缺少已构建产物，造成测试误报。这些事件表明，控制哪些内容能够进入 main 的门禁，必须像智能体本身一样接受严格测试。
- **智能体需要记住过去被拒绝的操作，避免重蹈覆辙**：起初，智能体不会记住被拒绝的操作，因此会反复尝试受阻的行为。解决办法是将每次拒绝转化为一条简短经验，记录日期、文件名和具体操作，并存入智能体专属文件，供其在每次运行前读取。此举将每日拒绝次数从 35 次降至 1-3 次，同时维持每天 20 次合并。
- **内容质量需要超越语法检查的数据校验**：构建成功只能证明技术层面正确，无法证明内容对读者有价值。为此，团队增加了内容门禁，要求指南达到最低篇幅，并使用活动数据库中的真实记录，以避免生成通过校验却毫无价值、充斥垃圾内容的自动页面。
- **单次运行限制能避免代价高昂的问题悄然发生**：每月预算上限无法及时发现失控的运行会话。为每次运行设置时间和成本限制，可以让故障立即显现，避免成本不断累积，最终产生意外账单；现在，每次运行还必须留下记录，说明是否采取了行动。

## 正文

###

Most AI agent demos end when the task is complete. The browser opens, the form is submitted, the code runs, and everyone moves on.

Our problems started after that point — when one run began colliding with work from earlier runs.

For the past three weeks, my team has used 26 AI agents to handle most of the work on a real events website for Bali. The site contains more than 4,000 events, runs in 11 languages, and has more than 13,000 generated pages. The agents collect and clean data, write guides, translate them, repair broken pages, check search performance, and prepare a report every morning.

Since mid-November, 404 agent branches have made it into the main branch. Yes, 404. A fitting number for a website project.

That number sounds good, but the failed work taught us more. We began recording merge-gate refusals on November 22. Since then, the gate has rejected or partially trimmed 87 branches. The log contains 99 individual refusals across those branches.

This wasn’t a story about a model going rogue. We ran into file ownership, stale plans, process cleanup, bad assumptions in tests, and agents repeating work that another agent had already done. These were normal engineering problems — only happening faster.

## What the System Actually Looks Like

There is no magic swarm. There are 26 scheduled roles with written instructions: writers, translators, fixers, link checkers, a coordinator, and a few more specialized jobs.

Each role runs once or twice a day. Heavy code and content work happen mainly at night; lighter analysis runs during the day. Depending on the role, each run has a hard time limit of 45 to 60 minutes and a budget of $3–$4.

Every agent works in its own branch and its own repository copy using [git worktrees](https://git-scm.com/docs/git-worktree). It cannot write to the live site. A separate merge script decides what, if anything, reaches the main branch.

The design follows the basic idea in Anthropic’s guide to [building effective agents](https://www.anthropic.com/engineering/building-effective-agents): start with simple, composable parts, and add complexity only when it solves a problem you actually have.

We kept the design simple. That did not prevent failures.

## 1. Agents Kept Fixing the Same Problem

Of the 99 refusal events we logged, 64 were caused by an automatic rebase hitting a conflict it could not resolve.

The reason was usually boring. One fixer found a broken test and repaired it. Two hours later, a second run saw the same test still failing because the first branch had not been merged yet. It wrote another fix, often in a different way.

The same thing happened outside code. A writer and a translator edited one guide at the same time. Three runs rewrote the same growth report in a single day. During one ten-day period, one agent alone hit 22 conflicts, mostly in a small set of shared data and test files.

People solve this with a two-line message in a team chat. Agents need the same coordination turned into rules.

The first rule was simple: **look before editing**. Every agent must now check the recent history of a file on the main branch. If another run has already made the fix, the agent rebases instead of producing a second version.

The second rule was ownership. Critical files — robots rules, the sitemap, build configuration — have one designated owner. If another role edits one of them, the merge script removes that file from the branch and keeps any unrelated valid changes. Similar boundaries protect translation files, tests, and the instruction files used by other agents.

The filter trimmed 16 branches, but four of those trims were false positives. It blocked harmless research notes simply because the filenames contained “sitemap” or “robots.” We were matching words instead of exact file paths. That check still needs fixing.

The third rule was a tiny shared message board. When an agent closes a problem, it leaves one line for the next run. Every agent reads the board before it starts.

None of this is new. Martin Fowler’s article on [continuous integration](https://martinfowler.com/articles/continuousIntegration.html) explains why teams integrate frequently: conflicts become more expensive the longer separate work continues. The same applies to agents, except they can create conflicts much faster.

## 2. The Gate Guarding the Main Branch Broke Too

The merge script has more authority than any individual agent, so we treat it as part of the production system.

For normal code or content work, the gate runs a full site build, the test suite, an internal-link check, and file-size limits. Notes and reports take a shorter path with tests only. Rebuilding more than 13,000 pages for a documentation change would waste too much time.

That gate failed twice in two days.

On November 21, a full build reached its time limit but did not stop. It kept writing to the output directory. The next gate run started another build in the same place. We now had two full site builds changing one folder at the same time, which meant the result of either run could not be trusted.

The fix was a machine-wide build slot. Only one full build can run on the computer at any moment. If it times out, the system kills the parent process and every child process it started.

On November 22, the coordinator reported that the main branch was broken. It wasn’t.

Several tests expected a built version of the site to be present. A fresh worktree did not have one, so the tests failed with nothing valid to inspect. They should have [skipped themselves](https://docs.pytest.org/en/stable/how-to/skipping.html) when that input was missing.

One decorator on each affected test fixed the immediate issue. We also changed the coordinator’s instructions: before waking up a human over a red build, check whether the failure is real or whether the test simply has no input.

Both incidents came from ordinary Python and process-management mistakes. The models had done more or less what we asked. The unreliable part was the machinery around them.

## 3. “The Agent Ran” Did Not Mean Anything Useful Happened

Crashes are visible. A scheduled run that quietly produces nothing is easier to miss.

On November 19 and 20, the coordinator ran for long sessions, cost about 20 cents per run, and merged no branches. The main branch was red, and its instructions did not say what to do in that situation. It simply stopped. Its daily plan then remained a full day out of date because nothing told the coordinator to refresh the plan before skipping work.

On November 18, another run failed before the agent even started. The command-line launcher returned an `exec format error`.

From the outside, all three appeared to have “run.” That status was almost useless.

We changed three things:

- **Every run must leave a trace.** If an agent decides that no action is needed, it writes one line explaining why. Silence is now distinguishable from “nothing to do.”
- **The morning report uses counts.** It shows the number of runs, merges, and refusals, plus the reason for each refusal. A person can scan it in about two minutes.
- **Limits apply to each run.** Time and spending are capped per run, not just per month. A bad loop becomes a small incident we can see immediately instead of a surprise at the end of the billing cycle.

Twenty cents is not a disaster. But a process that can spend money while doing nothing — and report no difference between success and failure — becomes expensive when repeated across 26 roles.

## 4. Without Memory, Agents Repeated the Same Mistakes

During the first week, agents repeated the same mistakes on consecutive runs. One branch would be rejected for touching the sitemap. The same role would wake up the next night with no memory of the rejection and try again.

Now every rejection creates a short lesson.

When the merge gate refuses or trims a branch, it appends a note to that agent’s lesson file: what was blocked, which file was involved, why it happened, and what to do differently next time. The agent reads its own file at the start of every run.

Over three weeks, these files have grown to about 480 lines across all roles. On the worst day in late November, the system recorded 35 refusals. Since December 2, it has recorded between one and three per day while continuing to merge roughly 20 branches a day.

The idea is close to the [blameless postmortem](https://sre.google/sre-book/postmortem-culture/) practice described in Google’s SRE book, adapted for software that wakes up without remembering yesterday.

Short lessons worked best: a date, a filename, and one specific sentence. Long general guidance disappeared into the background. Models are not very different from people in that respect.

## 5. A Page Can Pass Every Test and Still Be Useless

A green build proves that the system accepts a page. It does not prove that a reader needs it.

Agents can produce thousands of valid pages with correct markup and working links that say almost nothing. Google’s [spam policies](https://developers.google.com/search/docs/essentials/spam-policies) are explicit about scaled content created mainly to influence rankings, no matter whether a human or a machine produced it.

So our content gate checks the source of the information, not only the syntax.

Guides have minimum length requirements and must use actual records from the events database. Numbers come from the latest data export, never from the model’s memory. If we cannot support a page type with real data, we do not generate it. The link checker also verifies that every new page can be reached from somewhere else on the site.

A mid-November run checked 12,133 pages and found no orphan pages and no broken internal links. The same check now runs on every merge that includes a full build.

This does not guarantee that every article is good. It does stop us from confusing “technically publishable” with “worth publishing.”

## The Rules I Would Keep If We Started Again Tomorrow

- **Isolate every agent.** Give it a separate branch and working copy, with no direct access to production. Merging should be a separate controlled step.
- **Keep the merge gate strict — and test the gate itself.** Builds, tests, link checks, and file limits are only useful if the process running them is reliable.
- **Give critical files one owner.** Most files can be shared. A small set of sensitive files should have a single owner.
- **Cap every run by time and cost.** A monthly cap will not stop one runaway session soon enough.
- **Turn refusals into memory.** Write one concrete lesson and make the relevant agent read it before the next run.
- **Read the numbers every morning.** Runs, merges, refusals, reasons. Two minutes is usually enough to catch trouble before users do.

The hard part of a multi-agent system has not been prompt engineering. It has been the same work software teams have always needed: small changes, frequent integration, clear ownership, strict release checks, useful logs, and honest postmortems.

Agents do not replace that discipline. They make the cost of skipping it arrive much faster.

---
原文链接：https://www.unite.ai/running-26-ai-agents-in-production/
