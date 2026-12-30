---
id: "RAW_86edffa131"
title: "DCEVM：更改类，保持进程运行 - JetBrains 博客"
url: "https://blog.jetbrains.com/idea/2026/12/dcevm-change-the-class-keep-the-process/"
source: "The IntelliJ IDEA Blog"
category: "Programming_Technology"
type: "ARTICLE"
published_at: "2026-12-21T23:29:30.000Z"
score: 90
read_time_min: 4
---

# DCEVM：更改类，保持进程运行 - JetBrains 博客

> DCEVM 扩展了 HotSwap，支持在运行时对类进行结构性修改，让开发者无需重启 JVM 即可添加字段或方法。

## 核心要点

- **DCEVM 支持在进程持续运行时对类进行结构性重定义。**：它扩展了 HotSpot 的类重定义能力，允许添加或删除字段和方法，甚至更改类层次结构，而标准 HotSwap 无法处理这些操作。
- **标准 JDK 会拒绝影响对象布局的类结构变更，而 DCEVM 支持此类修改。**：DCEVM 构建于增强版 JVM 之上，能够接受结构性编辑；标准 JDK 则只允许替换方法体。
- **开发者可以通过 IDE 的「编译并重新加载已修改的文件」操作，在运行中的 JVM 里重新加载已修改的类。**：配置好启用了 -XX:+AllowEnhancedClassRedefinition 标志的 JBR JDK 后，调试器会将新的类字节码发送给虚拟机，由虚拟机应用更改，而无需重启进程。
- **DCEVM 对某些修改有所限制，例如更改超类，或进行影响 GC 元数据的布局修改。**：这些限制源于维护对象偏移量、GC 元数据和类分派一致性的需要，因此必须谨慎处理。

## 正文

In a previous article about [IntelliJ IDEA’s debug agent](https://blog.jetbrains.com/idea/2026/12/your-agent-s-agent/), we looked at how it bakes the logpoints into the executable code to make them fast and spare you and your agent long compilations and deployments.

However, this leaves a broader question: How much of the code can change while the application keeps running? Those of you who have used HotSwap know that this is possible, and what its limitations are. In this article, we’ll quickly recap the basics and look at the Dynamic Code Evolution Virtual Machine (DCEVM), the technology behind extended HotSwap in [JetBrains Runtime (JBR)](https://blog.jetbrains.com/idea/2024/05/java-runtimes-insights-from-the-spring-boot-point-of-view/).

## From an edit to a running JVM

When people mention HotSwap, they usually refer to the ideal scenario. You fix a method and reload the class in the debugger. The next request runs the new code without another application startup. Under the hood, it works like this:

First, source code becomes bytecode. IntelliJ IDEA or the build tool compiles the changed source into .class files. Next, the debugger finds the corresponding classes already loaded in the target process and sends their new class bytes to its [JDWP agent](https://blog.jetbrains.com/idea/2026/12/your-agent-s-agent/). The agent calls the JVM’s class redefinition machinery through JVMTI. HotSpot validates the replacement definitions and coordinates the change with running threads.

## HotSwap limitations

There are other types of edits, though. You add a field or change a method signature, and the reload fails.

Suppose a server has thousands of live Session objects, and you add a long lastAccessTime field. Each Session object has been allocated with the old layout. There might or might not be enough room to add the [required bytes](https://blog.jetbrains.com/idea/2026/11/where-did-the-saved-bytes-go-compact-object-headers-in-intellij-idea/) in place. The VM also has to account for field offsets, compiled code, garbage collector metadata, and so on. And if you’re changing a superclass or interface, things get more complicated, because this affects method dispatch and type checks.

DCEVM makes many of those edits possible.

## Meet DCEVM

DCEVM is built on top of HotSpot’s standard class redefinition machinery. It allows structural changes, including adding and removing fields and methods, and in certain builds, changes to interfaces or the class hierarchy.

It uses the same route as the regular HotSwap. The difference is what the target VM is prepared to accept. So, instead of inventing a new protocol, DCEVM extends the VM side of that interaction.

JBR, JetBrains’ fork of OpenJDK, incorporates and maintains DCEVM patches in its HotSpot build. JetBrains IDE plugins run on JBR, so this support is already useful during plugin development. When your own application runs on JBR, the debugger’s reload request reaches a VM that can accept the same structural changes. [Compose Hot Reload](https://blog.jetbrains.com/kotlin/2026/01/the-journey-to-compose-hot-reload-1-0-0/) is another use of the same machinery: it runs the app on JBR, reloads changed classes through a Java agent, and refreshes the UI.

## How it works

To continue the layout example, consider a small class before a reload:

   class Counter {
    int count = 10;

    String render() {
        return "count=" + count;
    }
}

    Now add a field and method while an instance already exists:

   class Counter {
    int count = 10;
    int added = 99;

    String render() {
        return "count=" + count + ", added=" + added;
    }

    int total() {
        return count + added;
    }
}

   After redefinition, the existing Counter is still the same object. Its count remains 10, and it can call total(). But its new added field is 0, so total() returns 10. A Counter constructed after the reload has added == 99 and returns 109. An active method frame can still complete using the old method body.

The standard JDK rejects this schema change, whereas DCEVM supports it.

The Counter example covers one case: An existing object gains a field and a method. Changes to method signatures, interfaces, or a class hierarchy can also affect method dispatch and type checks. DCEVM updates those relationships and invalidates affected compiled code so later calls use the new definitions.

## Why isn’t every JVM using it?

Enhanced redefinition requires a runtime built with the necessary HotSpot changes, and those changes need maintenance as OpenJDK evolves. More kinds of edits mean more VM work and sometimes a noticeable pause. Support can also vary by garbage collector and JDK version. For example, [JBR’s ZGC support work](https://youtrack.jetbrains.com/issue/JBR-10831) describes why changing instance layout is difficult without a compacting full collection.

## A practical development loop

If you’ve written plugins for JetBrains IDEs, you’ve already had extended HotSwap at your disposal. You can use it in your own Java project, too.

In *Project Settings*, download or select a JBR build with DCEVM support as your project JDK, and make sure your [Run/Debug configuration](https://www.jetbrains.com/help/idea/run-debug-configuration.html) uses it:

![](https://blog.jetbrains.com/wp-content/uploads/2026/12/image-64.png)
Add -XX:+AllowEnhancedClassRedefinition to that configuration’s VM options, then start the app in *Debug* mode. After an edit, right-click in the editor and choose [Compile and Reload Modified Files](https://www.jetbrains.com/help/idea/altering-the-program-s-execution-flow.html#reload_classes). The debugger sends the new class to JBR, which can accept supported structural changes without restarting the process.

AI agents launched from JetBrains Air or the IDE’s terminal can use the same JBR setup when they run your project. With agents, the feature gets another chance to shine: Plenty of developers knew DCEVM existed but assumed there was a learning curve (there isn’t). Agents don’t mind a learning curve anyway, so once configured, DCEVM/JBR becomes a free speedup for your development process.

Outside the development stage, run your tests and build the project with your usual JDK, and use the time you saved waiting for feedback to do something better.

[#](#)

---
原文链接：https://blog.jetbrains.com/idea/2026/12/dcevm-change-the-class-keep-the-process/
