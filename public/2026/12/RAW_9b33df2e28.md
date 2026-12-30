---
id: "RAW_9b33df2e28"
title: "Roboflow 的 UI 为何如此精致：用心与设计"
url: "https://roboflow.com/blog/roboflow-ui-design"
source: "Roboflow Blog"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-24T13:39:48.000Z"
score: 90
read_time_min: 4
---

# Roboflow 的 UI 为何如此精致：用心与设计

> Roboflow 展示了 15 处 UI 精细设计，提升了智能体聊天和标注界面的用户体验。

## 核心要点

- **Roboflow 的设计团队专注于 15 处细微的 UI 改进，以提升产品的整体体验。**：这些循序渐进的改动，包括优化附件界面、让上下文提示更清晰，以及统一加载状态，共同提升了易用性和用户满意度。
- **智能体聊天界面新增了 @ 附件自动补全、支持附加项目和统一搜索结果高亮等功能。**：这些更新让用户无需离开键盘就能附加项目和资源，也让相关内容更容易被发现。
- **标注和审核页面经过精简，针对不同图像状态设置了专属标签页，提供更清晰的批量操作确认提示，并用不同颜色区分批准和拒绝按钮。**：新的布局降低了认知负担，避免误操作，也让导航更加直观。
- **加载和占位状态经过重新设计，与应用的视觉风格保持一致。**：与 UI 其他部分风格相符的骨架屏，既维持了视觉协调，也降低了用户对等待时间的感知。

## 正文

![](https://media.bestblogs.dev/20261224230200_roboflow_blog-cover_ui-design_20261223.png)

[Jessica Chen](https://roboflow.com/blog/author/jessica)Published Dec 23, 2026

5 min read

A lot of software is turning into a chat box. Ours has one too, and we love it: tell Roboflow Agent what you're building and it gets to work.

But we don't think you should have to have a conversation every time you want to get something done. Sometimes you want to click the obvious button, see where you are, and trust that the screen is telling you the truth. That only works if someone cares about the interface itself.

I'm on the design team at Roboflow, and a good share of my last five weeks went to exactly that: small things. None of these would make a launch post on its own. Together they're the difference between an app that works and an app that feels good to work in.

Here are 15 of them.

## In the Agent chat

Yes, even the conversation has UI worth polishing.

### 1. Type @ to attach anything

Type **@** in the Agent composer and a typeahead searches your workspace's projects, models and Workflows, so you can attach one without taking your hands off the keyboard.

![](https://media.bestblogs.dev/20261224230200_roboflow-agent-at-typeahead.png)

### 2. Attach a project, even one with no model yet

The picker used to say "Attach External Asset," which sounded like something outside Roboflow; it's now just **Attach Asset**, with a **Projects** tab so you can attach a project before it has a trained model.

![](https://media.bestblogs.dev/20261224230200_roboflow-agent-attach-project.png)

### 3. A context ring that looks like a ring

The context usage indicator in the composer drew its unused track in white, so only a stray arc showed; the track is now light gray, and the whole thing reads as progress.

![](https://media.bestblogs.dev/20261224230200_roboflow-agent-context-ring-light.png)

### 4. See what the Agent is working with

**Assets in This Chat** now shows each asset the Agent can inspect and modify as a chip with its kind icon, in the same style as the chat's other notices.

![](https://media.bestblogs.dev/20261224230200_roboflow-agent-assets-in-chat.png)

### 5. Search highlights that match, everywhere

Search matches used to be bold in some places and filled in others; now every search in the app highlights the same way, and it highlights every occurrence, not only the first.

![](https://media.bestblogs.dev/20261224230200_roboflow-search-highlight.png)

## On the Annotate and review pages

Where the clicks add up fastest.

### 6. One tab per image state

Review jobs had a combined "To Do" tab that stacked two grids with two sets of pagination; now each image state gets its own tab with a count, and the image list has a filename search.

![](https://media.bestblogs.dev/20261224230200_roboflow-review-job-before-after.jpg)

### 7. Confirmations that tell you the stakes

Job-wide bulk actions now ask first, say exactly how many images they touch, and tell you whether you can undo them.

![](https://media.bestblogs.dev/20261224230200_roboflow-bulk-confirmation.png)

### 8. The ⋮ menu, wherever you are

Job and batch pages now have the same three-dot actions as the board cards, and the job page's breadcrumb tells you which column the job is in.

![](https://media.bestblogs.dev/20261224230200_roboflow-job-actions-menu.png)

### 9. Approve All, spelled out

Approving is usually the next step in a review, but **Approve All** was an icon-only thumbs-up that was easy to miss; now it has a label.

![](https://media.bestblogs.dev/20261224230200_roboflow-approve-all-label-light.png)

### 10. Approve and Reject, in the right colors

The **Approve** and **Reject** buttons in the annotation editor used washed-out, hand-mixed tints; they now use the same success and danger colors as the rest of the app.

![](https://media.bestblogs.dev/20261224230200_roboflow-approve-reject-colors.png)

### 11. Review a clip without the clutter

On the video review grid, full-width Approve and Reject buttons overflowed every card; now they're icon buttons beside the clip name that appear on hover or keyboard focus, and always on touch.

![](https://media.bestblogs.dev/20261224230200_roboflow-video-review-grid.jpg)

### 12. One card, one set of states

Job image grids and unassigned video batches each styled their cards differently; they now share one card with a faint ring at rest, a brighter image on hover and a primary ring when selected.

![](https://media.bestblogs.dev/20261224230200_roboflow-image-card.png)

### 13. Breadcrumbs with one way back

Some breadcrumb trails showed a back arrow and a first crumb that went to the same place; they're now one link.

![](https://media.bestblogs.dev/20261224230200_roboflow-breadcrumb.png)

### 14. A split pill that keeps up

Move an image from Valid to Test and the pill changed its text but kept the old split's color until you reopened the image; now the color changes as soon as the move succeeds.

![](https://media.bestblogs.dev/20261224230200_roboflow-split-pill.png)

## While things load

The states you only notice when they're wrong.

### 15. A loading state that looks like loading

While the Workflows page loaded, each placeholder card drew its node shapes near-black; now they match the rest of the skeleton.

![](https://media.bestblogs.dev/20261224230200_roboflow-workflows-skeleton.jpg)

## Why bother?

Because the small things are the product. Nobody opens Roboflow to admire a breadcrumb. You open it to label a batch, review a job or ship a Workflow, and every one of these details is a moment where the app either gets out of your way or doesn't.

An agent can do a lot of the work for you. When you want to do it yourself, the buttons should be where you expect them, say what they do and look like they were made by someone who cared. We do.

Spotted a detail that bugs you? Tell us. There's a good chance it ends up on the next list.

[Get started with Roboflow](https://app.roboflow.com/?ref=blog.roboflow.com) or [view the docs](https://docs.roboflow.com/?ref=blog.roboflow.com).

---
原文链接：https://roboflow.com/blog/roboflow-ui-design
