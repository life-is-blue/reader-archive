---
id: "RAW_48ecee1c66"
title: "[缺陷修复][核心] 恢复看门狗超时时的终止堆栈转储 … · vllm-project/vllm@5ca80d1"
url: "https://github.com/vllm-project/vllm/commit/5ca80d17a83b107cbe2da0ccfecb733c503e70e9"
source: "vLLM 主线提交"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-28T20:04:55.000Z"
score: 80
read_time_min: 2
---

# [缺陷修复][核心] 恢复看门狗超时时的终止堆栈转储 … · vllm-project/vllm@5ca80d1

> 该提交通过启用 faulthandler 并添加全面测试，恢复了看门狗超时时的终止堆栈转储功能。

## 核心要点

- **新增覆盖看门狗 enable、dump_on_termination 和 dump_dir 的参数化测试矩阵**：测试组合了 enable、dump_on_termination 和 dump_dir 的不同取值，以验证只有当 dump_on_termination 为 True 时才会调用 faulthandler，并确认 ThreadedWatchDog 线程能正确启用或禁用。
- **确保看门狗线程的运行状态与 enable 标志相符，且主线程 ID 匹配**：测试断言 ThreadedWatchDog.thread.is_alive() 的结果与 enable 标志相符，并验证 wd.main_thread_id 等于当前线程标识符。
- **验证只有设置 dump_dir 且线程已安装时才会创建堆栈转储文件**：测试检查仅当 has_dump_dir 为 True 且看门狗线程已安装时，转储文件才会存在，从而确认转储行为受条件控制。
- **重构 start_watch_dog，使 dump_on_termination 和 enable 分别控制不同功能**：代码更改将这两个标志分开处理：仅需要转储时，可以启用 faulthandler，而不启动超时检测线程，从而明确了各自的职责。

## 正文

[Skip to content](#start-of-content)

{{ message }}

- tests/utils_ [test_watch_dog.py](#diff-14a575827b13463b34f78cee2cbe910f2592e26c8712f53e138907374a512f15)

- vllm/utils [watch_dog.py](#diff-191bc8e7fed8c16ee6a4fa8298d328475e0718ef02eefe56337889078c336e5f)

### `‎tests/utils_/test_watch_dog.py‎`

`@@ -1,6 +1,7 @@`

`1``1``# SPDX-License-Identifier: Apache-2.0`

`2``2``# SPDX-FileCopyrightText: Copyright contributors to the vLLM project`

`3``3``import os`

```4``+import threading`

`4``5``import time`

`5``6``from unittest.mock import MagicMock, patch`

`6``7```

`@@ -372,3 +373,52 @@ def worker():`

`372``373```

`373``374``all_tids = set(re.findall(r"--- (?:\(Main\))?thread (\d+) ---", content))`

`374``375``assert len(all_tids) >= 2, "expected at least the main thread plus a worker"`

```376``+`

```377``+`

```378``+@pytest.mark.parametrize("enable", [False, True])`

```379``+@pytest.mark.parametrize("dump_on_termination", [False, True])`

```380``+@pytest.mark.parametrize("has_dump_dir", [False, True])`

```381``+def test_start_watch_dog_enable_and_dump_on_termination_matrix(`

```382``+tmp_path, enable, dump_on_termination, has_dump_dir`

```383``+):`

```384``+dump_dir = str(tmp_path) if has_dump_dir else ""`

```385``+config = WatchdogConfig(`

```386``+enable=enable, dump_dir=dump_dir, dump_on_termination=dump_on_termination`

```387``+)`

```388``+with patch("faulthandler.enable") as faulthandler_enable:`

```389``+start_watch_dog("engine_0", config, MagicMock())`

```390``+if dump_on_termination:`

```391``+faulthandler_enable.assert_called_once_with(all_threads=True)`

```392``+else:`

```393``+faulthandler_enable.assert_not_called()`

```394``+`

```395``+wd = get_watch_dog()`

```396``+installed = isinstance(wd, ThreadedWatchDog)`

```397``+assert installed == (enable or dump_on_termination)`

```398``+wd.handle_failure("SIGTERM")`

```399``+dump_file = tmp_path / f"VLLM_STACK_DUMP_for_engine_0_{os.getpid()}.log"`

```400``+try:`

```401``+if installed:`

```402``+assert (wd.thread is not None) == enable`

```403``+if enable:`

```404``+assert wd.thread.is_alive()`

```405``+assert wd.main_thread_id == threading.get_ident()`

```406``+assert os.path.exists(dump_file) == (has_dump_dir and installed)`

```407``+finally:`

```408``+if installed:`

```409``+wd.stop()`

```410``+`

```411``+`

```412``+def test_start_watch_dog_dump_only_invokes_registered_handlers(tmp_path):`

```413``+handler = MagicMock()`

```414``+ThreadedWatchDog.register_handler(handler)`

```415``+config = WatchdogConfig(`

```416``+enable=False, dump_dir=str(tmp_path), dump_on_termination=True`

```417``+)`

```418``+with patch("faulthandler.enable"):`

```419``+start_watch_dog("engine_0", config, MagicMock())`

```420``+wd = get_watch_dog()`

```421``+assert isinstance(wd, ThreadedWatchDog)`

```422``+assert wd.thread is None`

```423``+wd.handle_failure("SIGTERM")`

```424``+handler.assert_called_once_with("SIGTERM")`

### `‎vllm/utils/watch_dog.py‎`

`@@ -214,15 +214,21 @@ def start_watch_dog(`

`214``214``):`

`215``215``"""Enable termination stack dumps and start the process-wide watchdog.`

`216``216```

`217````- `dump_on_termination` enables faulthandler; `enable` starts timeout`

`218````- detection. Stack dumps are only written when `dump_dir` is set.`

```217``+ `dump_on_termination` and `enable` are independent: the former enables`

```218``+ faulthandler and installs a `ThreadedWatchDog` (without starting its`

```219``+ timeout-detection thread) so that `handle_failure()` writes stack dumps`

```220``+ and invokes registered handlers; the latter starts the timeout-detection`

```221``+ thread. Stack dumps are only written when `dump_dir` is set.`

`219``222``"""`

`220``223``if watchdog_config.dump_on_termination:`

`221``224``faulthandler.enable(all_threads=True)`

`222````-if not watchdog_config.enable:`

```225``+if not (watchdog_config.enable or watchdog_config.dump_on_termination):`

`223``226``return`

`224``227```

`225``228``logger.info("[Watchdog]Start with config: %s", watchdog_config)`

`226``229``global _watch_dog`

`227``230``_watch_dog = ThreadedWatchDog(name, watchdog_config, logger)`

`228````-_watch_dog.start()`

```231``+if watchdog_config.enable:`

```232``+_watch_dog.start()`

```233``+else:`

```234``+_watch_dog.main_thread_id = threading.get_ident()`

---
原文链接：https://github.com/vllm-project/vllm/commit/5ca80d17a83b107cbe2da0ccfecb733c503e70e9
