---
id: "RAW_1533ada9ca"
title: "C++26 草案因合同功能争议重新开放，如今再次定稿"
url: "https://www.infoq.com/news/2026/12/cpp-26-contracts-objections/"
source: "InfoQ"
category: "Programming_Technology"
type: "ARTICLE"
published_at: "2026-12-12T06:00:00.000Z"
score: 82
read_time_min: 3
---

# C++26 草案因合同功能争议重新开放，如今再次定稿

> C++26 的合同功能引发重大争议，并导致国家机构投票否决草案；ISO 委员会随后引入强制合同标签及其他改进，同时坚持将该功能纳入标准。

## 核心要点

- **C++26 合同功能导致国家机构否决草案，这是 C++ 历史上的首次。**：五个国家机构首次对合同功能提出异议，并投票表示不赞成。Herb Sutter 称其为「C++26 中最具争议的功能」。
- **ISO 委员会保留了合同功能，并采用强制合同标签以回应批评。**：委员会引入 pre<enforced>(p) 标签，确保指定合同得到强制执行；无论构建设置如何，一旦违反合同，程序都会停止执行。委员会还承诺提供详细理由和时间表。
- **C++26 的其他改进包括内存分配控制、反射优化和结构化类型。**：这些改动让 std::execution 的内存分配更加灵活，提升反射与模块的一致性，并允许 string_view、span 和 tuple 作为模板参数，以支持类型安全的字符串。
- **社区对合同功能的用途存在不同理念。**：一些人将强制执行的合同视为通用错误处理机制；另一些人则认为合同应当是可以禁用的测试工具。从安全角度看，快速失败也可能比平稳降级更可取。

## 正文

For the first time in C++ history, [the C++ 26 draft, finalized last March](https://www.infoq.com/news/2026/04/cpp-26-reflection-safety-async/), lost the national-body ballot and was sent back to theISO committee for further review. Most objections were centered on Contracts, which former C++ ISO committee chair [Herb Sutter describes as "the most controversial feature in C++26"](https://herbsutter.com/2026/11/21/c26-is-done-again-trip-report-november-2026-iso-c-standards-meeting-buzios-brazil/).

> During the ISO DIS (Draft International Standard) process, additional late concerns were raised about contracts, including from five NBs that raised contracts concerns for the first time and voted Disapprove on C++26 because of them.

The committee rejected a proposal to remove contracts from C++26, reaffirming "it wants to retain contracts in C++26" and "spent most of this meeting rehearing contracts concerns and working hard again to address them".

To address the criticism, the ISO committee adopted an extension to contracts. It also committed to provide "detailed rationale and timeline to inform national bodies of the history and process by which contracts were developed, concerns heard repeatedly, and decisions made".

The key changes incorporated into the revised C++26 draft include a [`pre (p)` label to guarantee that specific contracts are enforced](http://isocpp.org/files/papers/P4451R2.pdf), halting execution if they are violated regardless of build settings; [more flexible memory allocation control in `std::execution`](https://isocpp.org/files/papers/P4453R1.html); [reflection improvements to ensure more consistent behavior with modules](https://isocpp.org/files/papers/P4466R2.html), particularly `module std`; and a "[pragmatic approach to standard structural types]"([https://isocpp.org/files/papers/P3861R0.pdf](https://isocpp.org/files/papers/P3861R0.pdf)), enabling types such as `string_view`, `span`, and `tuple` to be used as template parameters and supporting the creation of type-safe strings at compile time.

Harry Bott, CEO of the C++ Alliance, which hosted the committee meeting, said he does not consider the rejected ballot a crisis:

> I don’t see a constitutional crisis or a failed standards process. I see a DIS that did not reach consensus on a national body level. WG21 prepared a draft, national bodies reviewed it, and the ballot did not confirm it. The ballot is a check built into the process, and now the process continues.

However, he advocated for introducing a mechanism for national bodies to give their feedback early.

Commenting on Sutter's article on Reddit, user [Ambitious-Method-961 argued](https://www.reddit.com/r/cpp/comments/1y1y10z/comment/19szxv9cdbdfn/) that

> people who want guaranteed enforced contracts are trying to use the feature for general error handling. For me, the whole point of contracts is that you use them as part of testing your program is correct using the various modes and can then shut the whole thing off outside of testing.

User Joker_vD expressed the opposite stance, emphasizing that "[it's very important to do the wrong thing very fast](https://www.reddit.com/r/cpp/comments/1y1y10z/comment/19t3j9o04s3pc/)", which can sometimes prevent attackers from getting control of a system instead, even if at the cost of a massive outage.

Similarly, [user pjmlp said](https://www.reddit.com/r/cpp/comments/1y1y10z/comment/19szhxuaznhz6/):

> Some of us consider disabling exception and RTTI is a huge mistake, and a big pain point to write C++ libraries, always having to consider which C++ dialect to support.

Whether the revised DIS will pass the upcoming national body ballots remains open, as user James20k points out, since "[we've already seen that wg21 consensus is not the same as NB consensus]"([https://www.reddit.com/r/cpp/comments/1y1y10z/comment/19sz5y47753uo/](https://www.reddit.com/r/cpp/comments/1y1y10z/comment/19sz5y47753uo/)):

> I'm not sure if this is increased consensus or not, because the number of abstains was higher. It seems potentially like the diehard anti contracts people are still voting against it.

The committee also approved several additions for C++29 including adding `.get_ptr()` to `std::optional` for direct pointer access; a `views::slice` adaptor for extracting a contiguous subrange from a sequence by specifying its starting and ending indices; and the type-erased `std::ranges::any_view` to customize "the traversal category of the view, its value type and a few other properties".

---
原文链接：https://www.infoq.com/news/2026/12/cpp-26-contracts-objections/
