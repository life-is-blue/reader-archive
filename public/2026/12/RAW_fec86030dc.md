---
id: "RAW_fec86030dc"
title: "Rust 1.101.0 发布 | Rust 博客"
url: "https://blog.rust-lang.org/2026/12/24/Rust-1.101.0/"
source: "Hacker News"
category: "Programming_Technology"
type: "ARTICLE"
published_at: "2026-12-24T22:10:34.000Z"
score: 88
read_time_min: 4
---

# Rust 1.101.0 发布 | Rust 博客

> Rust 1.101.0 正式发布，新增可配置的默认编译配置文件、按函数设置的优化属性、用于可复现构建的 Cargo trim-paths、基于 git 的依赖获取方式，以及用于安全共享内部可变值的 SyncView 封装类型。

## 核心要点

- **在 Cargo 中配置默认编译配置文件**：Rust 1.101 新增 `build.profile`，用于为大多数构建命令选择默认配置文件；新增 `install.profile`，用于配置 `cargo install` 的默认配置文件。目前团队还在持续改进 `dev` 配置文件，通过减少 debuginfo 来提升构建速度。
- **按函数配置优化策略**：`#[optimize(size)]`、`#[optimize(speed)]` 和 `#[optimize(none)]` 属性现已稳定，可按函数指定优化提示。这些属性仅影响优化构建，让开发者能够更精细地权衡代码体积与运行速度。
- **通过 Cargo trim-paths 提升隐私保护和可复现性**：Cargo 稳定了 `trim-paths` 配置文件设置，可清理构建产物中的绝对路径，避免泄露用户名或主目录路径，并帮助实现可复现构建。
- **Cargo 默认使用 git 命令行工具获取内容**：获取 Git 依赖项时，只要系统中已安装 `git`，Cargo 现在就会使用 `git` 命令行工具，并遵循 SSH 配置和身份验证设置。未来计划要求必须依赖 `git`。
- **用于安全共享内部可变值的 SyncView 封装类型**：SyncView 允许在线程间共享具有内部可变性的类型，且无需运行时同步；读取或修改数据时，编译器会保证访问具有唯一性。

## 正文

The Rust team is happy to announce a new version of Rust, 1.101.0. Rust is a programming language empowering everyone to build reliable and efficient software.

If you have a previous version of Rust installed via `rustup`, you can get 1.101.0 with:

```
$ rustup update stable
```

    If you don't have it already, you can get [`rustup`](https://www.rust-lang.org/install.html) from the appropriate page on our website, and check out the [detailed release notes for 1.101.0](https://doc.rust-lang.org/stable/releases.html#version-11010-2026-12-24).

If you'd like to help us out by testing future releases, you might consider updating locally to use the beta channel (`rustup default beta`) or the nightly channel (`rustup default nightly`). Please [report](https://github.com/rust-lang/rust/issues/new/choose) any bugs you might come across!

## What's in 1.101.0 stable

### Configurable default compilation profiles in Cargo

Rust 1.101 adds the [`build.profile`](https://doc.rust-lang.org/stable/cargo/reference/config.html#buildprofile) setting to choose the default profile for most build commands, and [`install.profile`](https://doc.rust-lang.org/stable/cargo/reference/config.html#installprofile) for `cargo install`.

We are [exploring ways](https://github.com/rust-lang/cargo/issues/15931) to make the `dev` profile faster to build, such as generating less debuginfo by default. If you rely on a debugger, you can set `build.profile` to `"debug"` in `.cargo/config.toml` to keep full debugger support as we evolve the `dev` profile in future releases.

### Per-function configurable optimizations

Rust 1.101.0 stabilizes per-function controls on optimization strategy. This attribute currently comes in three forms: `#[optimize(size)]`, `#[optimize(speed)]` and `#[optimize(none)]`.

In their current implementation, these attributes *only* affect optimized builds, and have no effect if optimizations are disabled (i.e. on `-C opt-level=0`).

Like most optimization-related attributes and controls, these are hints to the compiler, and any specific results are not guaranteed by the language. For example, a speed-optimized function may sometimes be smaller than the same function marked for size optimization.

```
#[optimize(size)]
fn make_me_small() {
  // This function will be optimized to minimize code size, even if the program is optimized for speed.
  // Useful for rarely called functions in performance-sensitive programs.
}

#[optimize(speed)]
fn go_fast() {
  // This function will be optimized to maximize speed, even if the program is optimized for size.
  // Useful for very frequently called functions in otherwise size-constrained situations.
}

#[optimize(none)]
fn debug_me() {
  // This function will avoid most optimizations being applied.
  // Useful to ease debugging of individual functions without slowing down the rest of the program.
}
```

### Cargo `trim-paths` for better privacy and reproducibility

Nearly a decade after [the first request](https://github.com/rust-lang/rust/issues/40552), Cargo can now sanitize absolute paths in your build outputs. These paths may leak details like your username or home directory, and get in the way of reproducible builds.

Rust 1.101 stabilizes the [`trim-paths`](https://doc.rust-lang.org/stable/cargo/reference/profiles.html#trim-paths) Cargo profile setting from [RFC 3127](https://rust-lang.github.io/rfcs/3127-trim-paths.html). For example, to opt in for release builds:

```
[profile.release]
trim-paths = "object"
```

    We are considering making `"object"` the default for some built-in profiles in a future release. If a debugger, profiler, crash reporter, or coverage tool doesn't work well with trimmed paths, please report in [this issue](https://github.com/rust-lang/cargo/issues/17586).

See the [documentation](https://doc.rust-lang.org/stable/cargo/reference/profiles.html#trim-paths) for other options, debugger support, and platform caveats.

### Cargo fetches with the `git` CLI by default

When fetching git dependencies, Cargo now uses the `git` CLI if it is installed, and falls back to the built-in git support if not. This means fetches respect more of your git setup, such as SSH configuration and authentication.

Cargo plans to require `git` for git fetches in a future release. If you run into problems with this new default, you can temporarily switch back via [`net.git-fetch-with-cli=false`](https://doc.rust-lang.org/stable/cargo/reference/config.html#netgit-fetch-with-cli), and please report in [this issue](https://github.com/rust-lang/cargo/issues/17227).

### `SyncView` wrapper

Rust's borrow checker helps prevent (among other things) data races by requiring references to be either *unique* (`&mut T`) or *shared* (`&T`). Shared references can be copied any number of times, since the view of the data will always be consistent if it doesn't change. Mutable references, on the other hand, require uniqueness to ensure that only one thing can modify the data at a time.

However, this becomes a problem with certain types with *interior mutability*, where mutation is allowed regardless of whether references are unique or not.

For single threaded code, [`std::cell`](https://doc.rust-lang.org/stable/std/cell/index.html) provides abstractions for safe interior mutability. For multi threaded code, Rust requires that the [`Sync`](https://doc.rust-lang.org/stable/std/marker/trait.Sync.html) trait is implemented in order to share a value across threads. This trait is unsafe to implement and requires the type to guarantee it prevents data races when shared (`&T`) across threads.

Normally, sharing interior-mutable values across threads requires atomics or mutexes, but these all have a runtime cost, and sometimes, we can genuinely avoid this cost. For example, what if we just "disabled" access to the non-`Sync` fields unless we actually had unique access? This is exactly what `SyncView` does:

```
use std::sync::SyncView;
use std::sync::mpsc::{self, Receiver};
use std::thread;

struct Inbox {
    name: &'static str,
    receiver: SyncView>,
}

impl Inbox {
    fn name(&self) -> &'static str {
        self.name
    }

    fn recv(&mut self) -> u32 {
        self.receiver.as_mut().recv().unwrap()
    }
}
```

    Here, we have an `Inbox` whose name can be shared (`&Inbox`) across threads, but whose actual messages cannot be read without a compile-time guarantee that only one thread is accessing the `Inbox`. For example, with `thread::scope` we can guarantee all the threads which had a reference to the inbox joined before a new thread can actually read the messages:

```
let (sender, receiver) = mpsc::channel();
let mut inbox = Inbox { name: "jobs", receiver: SyncView::new(receiver) };
sender.send(42).unwrap();
drop(sender);

thread::scope(|scope| {
    let reader = scope.spawn(|| inbox.name());
    assert_eq!(inbox.name(), "jobs");
    assert_eq!(reader.join().unwrap(), "jobs");
});

let message = thread::spawn(move || inbox.recv()).join().unwrap();
assert_eq!(message, 42);
println!("Shared Inbox across threads, then moved it to a worker and received 42");
```

    Here, no runtime cost is required to ensure that the messages are received from only one thread, because the compiler proves this at compile time.

### Stabilized APIs

These previously stable APIs are now stable in const contexts:

### Other changes

Check out everything that changed in [Rust](https://github.com/rust-lang/rust/releases/tag/1.101.0), [Cargo](https://doc.rust-lang.org/nightly/cargo/CHANGELOG.html#cargo-1101-2026-12-24), and [Clippy](https://github.com/rust-lang/rust-clippy/blob/master/CHANGELOG.md#rust-1101).

## Contributors to 1.101.0

Many people came together to create Rust 1.101.0. We couldn't have done it without all of you. [Thanks!](https://thanks.rust-lang.org/rust/1.101.0/)

---
原文链接：https://blog.rust-lang.org/2026/12/24/Rust-1.101.0/
