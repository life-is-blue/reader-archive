---
id: "RAW_0f2f26cc0d"
title: "Safari 27.3 中的线程化动画"
url: "https://webkit.org/blog/18684/threaded-animations-in-safari-27-3/"
source: "WebKit"
category: "Programming_Technology"
type: "ARTICLE"
published_at: "2026-12-17T21:00:44.000Z"
score: 90
read_time_min: 6
---

# Safari 27.3 中的线程化动画

> Safari 27.3 引入了线程化动画，这套新系统可加速 CSS 动画、CSS 过渡和 Web Animations API，并支持 offset 属性、自定义播放速率和复杂缓动函数等高级功能，即使 JavaScript 活动繁忙，动画也能保持流畅。

## 核心要点

- **线程化动画系统取代了将加速动画交由 Core Animation 处理的方式**：WebKit 现在会为每个图层维护自己的加速动画栈，类似于 Web Animations 的效果栈。这样既能完整支持基于时间和由滚动驱动的动画，功能也与之完全一致，同时仍利用 Core Animation 进行合成。
- **此前不受支持的动画功能现在也能在 GPU 上流畅运行**：针对 offset 属性、使用非标准播放速率、采用复合操作（add/accumulate），以及使用取值超出 [0-1] 范围的 cubic-bezier 缓动函数的动画，现在都能获得硬件加速，从而避免掉帧和卡顿。
- **同一元素现在可以同时使用由滚动驱动和基于时间的动画**：统一后的动画系统使 WebKit 即使在同一元素上同时应用由滚动驱动和基于时间的动画时，也能为动画提供加速，消除了以往 Core Animation 方案的一项关键限制。
- **Safari Technology Preview 将加速支持扩展到 linear() 和 steps() 缓动函数**：Safari 27.3 支持取值超出范围的 cubic-bezier 缓动函数，而 STP 259 进一步消除了限制，可为使用 linear() 和 steps() 缓动函数的动画提供加速。此前，这些动画只能在主线程上运行。
- **动画性能提升的同时，也能保持能效并节省电池**：通过妥善管理图层，让动画持续在 GPU 上运行并避免主线程争用，线程化动画在处理更复杂场景时，仍能保留加速动画带来的能效优势。

## 正文

Dec 17, 2026

by Antoine Quint

Safari 27.3 changes how WebKit runs [CSS Animations](https://drafts.csswg.org/css-animations-2), [CSS Transitions](https://drafts.csswg.org/css-transitions-1/) and the [Web Animations API](https://drafts.csswg.org/web-animations-1/). The result is that more of your animations stay smooth, even when the page is busy.

For years, WebKit has run animations of properties like `transform` and `opacity` in a separate process so they keep moving smoothly even when JavaScript or layout puts demands on the browser. But newer animation features need powers the original approach couldn’t handle, and so certain animations fell back to the main thread, leaving users to sometimes experience dropped frames or stuttering.

In Safari 27.3, a new system called Threaded Animations removes these limits. Here’s how it works, and what it means for your animations.

## How WebKit ran animations

Before we get to what is new, let’s look back at how animations have been working in WebKit up to this day. Ever since Apple introduced [CSS Animations](https://webkit.org/blog/324/css-animation-2/) and [CSS Transitions](https://webkit.org/blog/138/css-animation/) in iPhone OS 2.0 in 2008 (yes, *18* years ago), WebKit has run animations targeting CSS properties in two different ways.

Many CSS properties affect layout. While an animation of one of these properties runs, WebKit schedules page rendering updates repeatedly. During each update, the animation’s current time advances and style resolution includes the animation when computing the targeted element’s style. This entire process occurs on the main thread of the web process, the process uniquely responsible for this web page’s content, where all the layout and styling data structures are available. This first mode is typically referred to as **main-thread animations**.

But some CSS properties don’t affect layout. These include long-available properties such as `transform`, `opacity` and `filter`, as well as more modern properties like `backdrop-filter`, `rotate`, `scale`, `translate` and `offset`. If an element has an animation targeting one of those properties, WebKit will create a *layer* for that element, a graphical representation of the element and its subtree, which will efficiently compose with the rest of the web page’s content without requiring the entire style and layout machinery. Those layers are hosted in what WebKit calls the *remote layer tree*, living in the shared UI process, which in the case of Safari is the Safari application process itself. This second mode is typically referred to as **accelerated animations**.

There are several benefits to running accelerated animations. Because they skip the complex process of resolving style and laying out the web page’s content for each page rendering update, accelerated animations can be applied in a more streamlined system which is more power-efficient and can yield substantial battery life savings. Additionally, accelerated animations run independently from the web process’s main thread, which means that they can continue running uninterrupted if JavaScript activity causes the web page to become unresponsive otherwise. Finally, while the Web process’s main thread schedules page rendering updates, and thus animation updates, at 60Hz in Safari, accelerated animations can take advantage of the higher refresh rate of ProMotion displays and update at 120Hz when warranted, offering even smoother rendering (Animations on visionOS always run at 90Hz).

## Why WebKit needed a new approach

For the past 18 years, accelerated animations in Safari have been delegated to [Core Animation](https://developer.apple.com/documentation/quartzcore), Apple’s high-performance compositing and animations framework, using the [CAAnimation](https://developer.apple.com/documentation/quartzcore/caanimation) subclasses. This approach has served WebKit and web developers well for much of this time, but in recent years the web platform has evolved in ways that have challenged WebKit’s approach to accelerated animations, including [control of the playback rate](https://drafts.csswg.org/web-animations-1/#speed-control) and [composition](https://drafts.csswg.org/web-animations-1/#effect-composition) as well as the addition of the [offset](https://drafts.csswg.org/motion-1/#offset-shorthand) property for motion paths. While Core Animation supports many of those features, the way they are specified for the web platform brought all kinds of subtle differences that made it hard to map directly to Core Animation’s representation of those concepts.

Easing functions also provided their own set of challenges. Functions such as [linear()](https://drafts.csswg.org/css-easing-2/#the-linear-easing-function) and [steps()](https://drafts.csswg.org/css-easing-2/#step-easing-functions) do not have a direct equivalent in Core Animation, and the [cubic-bezier()](https://drafts.csswg.org/css-easing-1/#cubic-bezier-easing-functions) function supports values outside the [0-1] range while Core Animation restricts values to that range. Those difficulties made WebKit opt *not* to accelerate animations using such easing functions either.

But more recently, the emergence of [Scroll-driven Animations](https://drafts.csswg.org/scroll-animations-1/) created a whole new set of much deeper and harder challenges. By design, Core Animation leaves scrolling to higher-level frameworks such as AppKit, UIKit and SwiftUI. Its animation model is also time-based, so an animation’s current time always moves forward in step with real-world time. So to accelerate scroll-driven animations of the same CSS properties WebKit has accelerated for time-based animations for over a decade, it needed a new approach.

## Introducing Threaded Animations

Accounting for all these new requirements, the WebKit team at Apple designed a new system where the remote layer tree no longer delegates animations to Core Animation and instead keeps an accelerated animation stack for each layer that is analogous to the [Web Animations effect stack](https://drafts.csswg.org/web-animations-1/#the-effect-stack). This new system allows the expression of all the subtleties of the Web Animations model while accounting for both time-based and scroll-driven animations. It still relies on Core Animation to set layer properties and harness its high-performance compositing model, but the computation of animated properties is now entirely performed by WebKit in a UI process thread, sharing code with the web process to have 1:1 support for Web Animations features. We call this new approach **Threaded Animations**.

The web compatibility considerations when changing the implementation of any web technology as popular and established as CSS Animations or CSS Transitions are daunting. Not only was it of paramount importance that no functional regressions were introduced, it was just as crucial to retain the performance and power efficiency that the Core Animation approach offered. So we opted for a two-step process to ship Threaded Animations.

First, we enabled the new system *only* for scroll-driven animations, a relatively new technology on the web platform. During this period, time-based animations still used the previous system. While this meant we couldn’t use the Threaded Animations system for elements that had both scroll-driven and time-based animations that could be accelerated, it still allowed us to enable it for the bulk of the web content using scroll-driven animations. We took this first step towards Threaded Animations in March of this year when [Safari 26.4](https://webkit.org/blog/17862/webkit-features-for-safari-26-4/) shipped.

Since then, we’ve refined the system for both scroll-driven and time-based animations, allowing us to take our second and final step towards shipping the new Threaded Animations system for all accelerated animations in Safari 27.3.

## What’s newly accelerated

Thanks to Threaded Animations, and with no changes to your website’s code, WebKit in Safari 27.3 now accelerates animations that:

- target an element that uses the `offset` property,
- use a [playbackRate](https://drafts.csswg.org/web-animations-1/#dom-animation-playbackrate) other than 1,
- use a [composite operation](https://drafts.csswg.org/web-animations-1/#composite-operation) set to [add](https://drafts.csswg.org/web-animations-1/#composite-operation-add) or [accumulate](https://drafts.csswg.org/web-animations-1/#composite-operation-accumulate),
- use `cubic-bezier()` easing with values outside the [0-1] range.

Safari Technology Preview further lifts limitations, accelerating animations that:

- use `linear()` easing,
- use `steps()` easing.

Additionally, WebKit now accelerates animations even when scroll-driven and time-based animations are mixed for the same element.

While great care has been taken to ensure web content using animation only changes for the better in Safari 27.3, now is a good time to check that *your* content works as you expect, and if not, to [file bugs](https://bugs.webkit.org/enter_bug.cgi?product=WebKit&component=Animations).

## A new foundation

Adding accelerated support for scroll-driven animations while lifting the historical restrictions on accelerated time-based animations has been a tremendous improvement. It also now gives WebKit complete control over accelerated animations and unifies the logic between main-thread and accelerated animations. This makes changes to animation-related web technologies easier than ever and more robust across animation types — whether the change is a small update or a brand-new technology.

[Next Release Notes for Safari Technology Preview&nbsp;259 Learn more](https://webkit.org/blog/18688/release-notes-for-safari-technology-preview-259/)

[Previously WebKit Features for Safari 27.3 Learn more](https://webkit.org/blog/18661/webkit-features-for-safari-27-3/)

---
原文链接：https://webkit.org/blog/18684/threaded-animations-in-safari-27-3/
