---
id: "RAW_945d40bc2d"
title: "Regolith 桌面环境"
url: "https://regolith-desktop.com/"
source: "Hacker News"
category: "Programming_Technology"
type: "ARTICLE"
published_at: "2026-12-25T14:44:12.000Z"
score: 69
read_time_min: 1
---

# Regolith 桌面环境

> Regolith 是一款基于 i3 的极简桌面环境，通过简单的命令行提供可自定义的快捷键、动态布局和主题包。

## 核心要点

- **Regolith 基于 i3-wm 构建，并会在首次登录时显示快捷键提示界面。**：提示界面列出了最重要的 i3 快捷键，用户无需离开桌面即可高效管理窗口。
- **用户可以通过 Super + Space 呼出全局应用启动器，并使用 Super + Backspace + Enter 动态切换布局。**：用户可以随时从任意位置快速启动程序，并在水平和垂直布局间切换，从而简化工作区配置。
- **窗口定位和管理可通过 Super + H/J/K/L、Super + F 和 Super + R 完成。**：这些快捷键可以精确控制窗口位置和大小，提高工作效率，并减少对鼠标的依赖。
- **GNOME Flashback 集成提供系统管理功能，例如自动挂载 USB 驱动器和连接网络，可通过 Super + C 访问。**：这项集成提供一致的系统设置，并为熟悉 GNOME 的用户带来便利，提升整体桌面使用体验。
- **用户可以通过 `regolith-look` 命令自定义主题，主题资源由软件包管理器获取。**：用户可以轻松切换到 Solarized 等视觉风格，系统只会存储所需的主题文件，因此保持轻量。

## 正文

![](https://regolith-desktop.com/images/v-tour/regolith-ilia-keybindings.png)
First Login

Upon first login, an overlay (toggled anytime via super ?) presents the most important keybindings used with i3-wm.

![](https://regolith-desktop.com/images/v-tour/regolith-floating-terminal.png)
Terminal

For those that work in the terminal, pressing super enter is all it takes to get to business.

![](https://regolith-desktop.com/images/v-tour/regolith-ilia-apps.png)
App Launcher

A single global app launcher is instantly available from anywhere to run your programs via super space.

![](https://regolith-desktop.com/images/v-tour/regolith-desktop-terminals.png)
Manage Layout

Need more terminals? Create layouts on the fly by toggling between horizontal and vertical modes with super backspace, followed by super enter. Navigate to windows positionally with super h j k l.

![](https://regolith-desktop.com/images/v-tour/regolith-floating-windows.png)
Floating Window

Toggle floating window mode with super f. Resize windows with super r and move them around with the mouse by pressing super.

![](https://regolith-desktop.com/images/v-tour/regolith-gnome-flashback.png)
Gnome System Managament

Gnome Flashback provides consistent and simple system management. Tweak your UI, auto mount your USB drives, connect to wireless networks. Launch the control panel with super c.

![](https://regolith-desktop.com/images/v-tour/regolith-screenshot-look-selector.png)
Regolith Look

Easily switch to [Solarized](https://ethanschoonover.com/solarized) or other looks with the `regolith-look` command. Because **looks** utilize the package manager, you only store theme resources that you’re using.

![](https://regolith-desktop.com/images/v-tour/regolith-ilia-windows.png)
Find and Navigate

Got a lot going on? Quickly find the window you’re looking for via super ctrl space or navigate over workspaces with super [0 - 19].

![](https://regolith-desktop.com/images/v-tour/regolith-many-windows.png)
Manage Gaps

Waste no space on frivolous UI and take advantage of every pixel without micro-managing your window layouts.

![](https://regolith-desktop.com/images/v-tour/regolith-ilia-notifications.png)
Notifications

Desktop notifications do not compete for your attention, but rather can be managed via an on-screen dialog by pressing super n.

---
原文链接：https://regolith-desktop.com/
