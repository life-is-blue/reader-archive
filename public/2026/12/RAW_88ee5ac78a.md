---
id: "RAW_88ee5ac78a"
title: "系统冲击"
url: "https://aresluna.org/system-shock"
source: "Aresluna · Marcin Wichary"
category: "Product_Development"
type: "ARTICLE"
published_at: "2026-12-26T11:02:01.000Z"
score: 90
read_time_min: 5
---

# 系统冲击

> Medium 在 2015 年改用系统字体时，因 CSS 中一个试验性的 system 关键字意外唤醒了 Windows 1990 年的点阵字体 System，导致页面出现像素化；作者认为，这件事可能还推动了浏览器改用 system-ui。

## 核心要点

- **一个为将来预留的 CSS 关键字，意外引发线上字体故障。**：Medium 的字体栈把 system 放在最前面，期望浏览器将来实现后即可生效；但 Windows 里恰好存在名为 System 的旧字体，CSS 回退机制匹配到了它，于是用户界面被渲染成 1990 年的点阵字形。
- **故障只在很窄的条件下出现，并在当天修复。**：据更新说明，只有部分 Windows 版本、部分浏览器，以及走 GDI 而非 DirectWrite 的情况下才受影响；作者当天从字体栈中移除 system 就完成了修复。
- **Windows 的向后兼容文化，让一份旧字体和渲染例程长期保留在系统中。**：System 是与 Windows 3.0 同期的点阵字体，早已被矢量字体取代；但微软长期坚持兼容旧软件（文中引用 Raymond Chen 的 The Old New Thing 系列作佐证），使它仍潜伏在现代系统中，等待被 CSS 唤起。
- **作者把这次事故转化为字体史与设计美学的再发现。**：文章对比了 System 与其同代对手 Apple Chicago，认为缺点明显的旧字体反而比 Roboto/San Francisco/Segoe UI 的相似而专业更可亲；他把 System 重制为现代矢量格式供下载，并做了可进入的复古版 Medium 彩蛋。
- **作者推测这次事故影响了 Web 标准的关键字命名。**：2026 年的补充说明称，浏览器后来采用 system-ui 而不是 system，可能正是由于这篇文章；但作者明确表示，原来的确凿证据已丢失，只能算推测。

## 正文

Marcin Wichary

21&nbsp;October&nbsp;2015&nbsp;/ 1,100&nbsp;words

Originally published on [Medium Design](https://medium.design/)

## A story of a 25-year-old font coming back with a vengeance

Recently, our design team here at Medium performed an experiment. As part of our [typography refresh](https://medium.com/designing-medium/project-tnt-4b9b4ea97cda), we decided that our user interface should be rendered by system fonts.

In between [Roboto](https://fonts.google.com/specimen/Roboto) on Android, [San Francisco](https://developer.apple.com/fonts/) on iPhones and Macs, and [Segoe UI](https://learn.microsoft.com/en-us/typography/font-list/segoe-ui) on Windows, today’s system fonts on today’s rich displays look amazing. However, relying on them to portray interfaces is much more common in native smartphone apps, but less so on the web. The reactions to our switch were — with some exceptions — positive:

> “I really dig that @Medium is using system fonts on mobile platforms.” —&nbsp; Ian&nbsp;Patrick&nbsp;Hines

> “Using system fonts for UI in web design. I get the logic, but the visual effect is jarring, at least on OS X.” —&nbsp; Martin&nbsp;Wright

> “I have deep love for the idea that an OS update can change a website’s fonts.(…) Makes it feel native to the device.” —&nbsp; Joshua&nbsp;Benton

Joshua! I don’t know you, but your tweet was prescient. I bet, however, that you didn’t expect that an OS update would come… from the past.

The obvious way to use system fonts in CSS is to… just list all of the ones you can imagine by name:

    font-family: "San Francisco", "Roboto", "Segoe UI";
    (The way CSS works, if the first font is not present, the second one will be tried, and so on. Since it’s not common for an operating system to have more than one of these fonts installed, only one will be selected.)

We also need to take care of the older systems, including a fallback to use a generic sans serif font if nothing matches before:

    font-family: "San Francisco", "Roboto", "Segoe UI", "Helvetica Neue", "Lucida Grande", sans-serif;
    However, turns out San Francisco is a bit of a magical font. It’s not installed the usual way, instead having a “secret” name. That name is:

    font-family: ".SFNSText-Regular", "San Francisco", "Roboto", "Segoe UI", "Helvetica Neue", "Lucida Grande", sans-serif;
    [Craig Hockenberry did some research](http://furbo.org/2015/07/09/i-left-my-system-fonts-in-san-francisco/) and discovered that Apple very recently implemented a generic “just give me a system font” expression, so we added that, too:

    font-family: -apple-system, ".SFNSText-Regular", "San Francisco", "Roboto", "Segoe UI", "Helvetica Neue", "Lucida Grande", sans-serif;
    And, since `–apple–` is a typical [vendor prefix](https://developer.mozilla.org/en-US/docs/Glossary/Vendor_Prefix) for an experimental feature, we included a more future-proof `system` as the first entry:

    font-family: system, -apple-system, ".SFNSText-Regular", "San Francisco", "Roboto", "Segoe UI", "Helvetica Neue", "Lucida Grande", sans-serif;
    Eventually, in the future, if other browsers implement the feature, a simple `font-family: system` will take care of everything, but in the interim, this should do.

We felt pretty good about all this and on October 7, we launched [Medium 2.0](https://medium.com/the-story/taking-medium-to-the-next-level-cb7f223fad86) which included this change.

Starting a few hours after launch, we began getting incidental reports about our fonts looking… “Pixellated.” “Blocky.” “Retro.” “Kinda awk, but mb i can get used to it.” “What.”

I looked again at all the system fonts and none seemed to match any of the descriptions. What was going on? I started asking for screenshots, and eventually a few trickled in.

One of them looked like this:

![](https://aresluna.org/images/system-shock/medium-system/stats.avif)
Someone else shared something like this:

![](https://aresluna.org/images/system-shock/medium-system/editor.avif)
And, suddenly, I realized I know this font. It was a font I saw on my first PC.

It was 1990.

That PC was running [Windows 3.0](http://www.guidebookgallery.org/screenshots/win30).

And the font was called… [System](https://en.wikipedia.org/wiki/System_%28typeface%29).

![](https://aresluna.org/images/system-shock/windows/win31.avif)
It was not even a vector font… most personal computers couldn’t use vector fonts yet. It was barely proportional — the first font of such kind on Windows.

Looking at it today, System feels a bit awkward. Just look at that sprawling “W,” the “R” with a little crutch, the cut-off “C,” the quasimodo-like “a.” System’s main competition — Chicago employed by Apple’s [Mac OS](http://www.guidebookgallery.org/screenshots/macos11) — had a head-start of six years, and was still much more elegant, although with tons of personality of its own:

Both System and Chicago were bitmapped, and eventually superseded by nicer vector typefaces, rendered better and better by increasingly bigger displays with increasingly smaller pixels.

But, things don’t die on Windows. Windows has a strong “let’s maintain everything forever” slant. (Raymond Chen has a wonderful blog, [The Old New Thing](http://blogs.msdn.com/b/oldnewthing/), documenting the lengths Microsoft goes to provide backwards compatibility. [Here’s a story](https://web.archive.org/web/20110618131536/http://blogs.msdn.com/b/oldnewthing/archive/2003/11/03/55532.aspx). [Here’s another one](https://web.archive.org/web/20100924052409/http://blogs.msdn.com/b/oldnewthing/archive/2004/10/28/249044.aspx). [Here’s a great one about fonts, actually](https://web.archive.org/web/20100530072323/http://blogs.msdn.com/b/oldnewthing/archive/2006/05/23/604741.aspx).)

And, somewhere within the depths of modern versions of Windows, there lay, dormant, an old-fashioned System font from 1990 — alongside some vintage software routines necessary to render it.

Dormant, that is, unless someone asked for it with CSS. Which we, inadvertently, did. And, to many people running modern Windows, Medium started looking like this:

![](https://aresluna.org/images/system-shock/medium-system/profile.avif)
And, perhaps most amazingly, this:

![](https://aresluna.org/images/system-shock/medium-system/homepage.avif)
A humble pixel font from decades ago found a way to have its moment of 7-kilobyte glory, for perhaps the last time ever.

The fix was trivial. The same day I simply removed `system` from the font CSS list:

    font-family: -apple-system, ".SFNSText-Regular", "San Francisco", "Roboto", "Segoe UI", "Helvetica Neue", "Lucida Grande", sans-serif;
    Bugs like this happen — this wasn’t very far away from our [story of a disappearing Polish S](https://aresluna.org/the-curious-case-of-the-disappearing-polish-s/) — but I found this one delightful for a number of reasons:

Given all the context today, System doesn’t feel nearly as awkward. There’s some nostalgia mixed into all this, of course, but the quirkiness of the font is welcome after the boring professionalism and similarity of Roboto/San Francisco/Segoe UI. Plus, there’s newfound appreciation for the enormous feat of squeezing so much out of such a limited canvas:

Or, maybe I simply just like flawed, vintage fonts (my other favourite is [Toronto Subway](https://medium.com/the-rectangle-behind-you/the-rectangle-behind-you-experiments-in-typography-9849dab1b9dc)). Either way, I couldn’t let the forgotten System stay there, forgotten.

![](https://aresluna.org/images/system-shock/glyphs.avif)
So, I recreated System in a modern vector format, so you can [download it and play with it](https://aresluna.org/vgasys.zip).

And also, I created a secret version of Medium so any of you can see what Medium looked like for those few last week. To turn on the special version of Medium, go to the homepage or search page, search for C:\WINDOWS (all uppercase!), and press Enter. (Update: This doesn’t work anymore, gone with a recent Medium redesign in October 2017.)

There’s something delightful in perusing Medium this way: the awkwardness with which the modern retina pixels need to accommodate the blocky, jagged font… and the unusual coexistence of rich [contemporary vector fonts](https://medium.com/@mwichary/cast-of-characters-17eaa82755cf) with 1,000+ glyphs, and a tiny pixellated throwback from when not just smartphones, but even *mobile phones* didn’t truly exist.

I hope you enjoy it as much as I did.

(And for those Mac OS aficionados snickering about Windows’s sad, awkward past, don’t forget that San Francisco once looked like this:

Yes, indeed. Today’s San Francisco is [not the first font called by that name](https://en.wikipedia.org/wiki/San_Francisco_%281984_typeface%29). And, despite all the font nostalgia and appreciation to Susan Kare, holy crap, no way I’d want to bring *that* font back.)

Update 1 (2015): If you’re interested in using system UI fonts on your website, [I wrote another article that goes into more technical details](http://www.smashingmagazine.com/2015/11/using-system-ui-fonts-practical-guide/).

Update 2 (2015): The System issue only manifests itself on certain versions of Windows, certain browsers, and under certain conditions (GDI rather than DirectWrite). [Dan Pupius, Medium’s CTO, wrote a bit more about this bug and testing](https://medium.com/@dpup/on-quality-control-and-continuous-delivery-18b355fa5e0).

Update 3 (2026): I lost solid evidence if I ever had it, but I believe this essay was originally why browsers moved to use [`system-ui`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/font-family) instead of `system`.

---
原文链接：https://aresluna.org/system-shock
