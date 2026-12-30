---
id: "RAW_8fe2abdb57"
title: "多奖励强化学习，一定要加权求和吗？Harmony：和而不同"
url: "https://mp.weixin.qq.com/s?__biz=MzI1MzEwMzIwOQ==&mid=2247522040&idx=2&sn=fe239fbf66c417507da06fcffe8a7851"
source: "青稞AI"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-16T00:00:00.000Z"
score: 91
read_time_min: 17
---

# 多奖励强化学习，一定要加权求和吗？Harmony：和而不同

> 本文提出了一种无需权重的多奖励强化学习方法 Harmony，通过组内百分位、百分位相乘和正态分数三步计算 advantage，避免加权求和的固定汇率假设，并在文生图和语言模型实验中验证了其优越性。

## 核心要点

- **加权求和的固定汇率假设不成立**：不同 reward 量纲、分布和相关性各异，线性加权允许强弱项互相补偿，导致落后 reward 难以追赶，且训练偏向容易 hack 的 reward。
- **Harmony 三步计算 advantage，无需权重**：先在组内将每个 reward 转为百分位消除量纲，再将百分位相乘实现弱项感知（最弱项提升更值钱），最后映射为正态分数保持对称性，整个过程只需 K+1 次排序，无超参数。
- **Harmony-λ 用拉格朗日约束设定硬目标**：对于 OCR 准确率或安全回答等硬性要求，不再手动调权重，而是通过拉格朗日乘子 λ 调整该 reward 在乘积中的指数（议价权），未达标时 λ 上升，达标后回落，advantage 尺度不变。
- **实验验证 Harmony 在多任务中优于基线**：在 SD3.5-M 文生图（DiffusionNFT、Flow-GRPO-Fast）和 Safe RLHF 语言模型上实验，Harmony 在全部 4 个设置中最后 5 次评测平均排名第一，且最弱 reward 进度显著高于加权求和和 CorrGRPO。

## 正文

青稞AI 2026-12-16 00:00 河北

![](https://media.bestblogs.dev/20261216050448_b2dbe69.jpeg)

现在训一个模型，常常要同时满足好几个 reward。文生图里，字要写对，图要好看，还要和 prompt 对得上；LLM 里，回答要有用，也要安全。最常见的做法，是把这些 reward 归一化后加权求和，变成一个 reward 来训。

[https://mp.weixin.qq.com/mp/appmsgalbum?__biz=MzI1MzEwMzIwOQ==&action=getalbum&album_id=3475098552496275465#wechat_redirect](https://mp.weixin.qq.com/mp/appmsgalbum?__biz=MzI1MzEwMzIwOQ==&action=getalbum&album_id=3475098552496275465#wechat_redirect)

*主页：[http://qingkeai.online/](http://qingkeai.online/)*

作者：Xu Ma
[https://zhuanlan.zhihu.com/p/2114709031029952733](https://zhuanlan.zhihu.com/p/2114709031029952733)

![](https://media.bestblogs.dev/20261216050448_2790a0e.jpeg)
**论文：**&nbsp;Harmony without Uniformity: Towards Weight-Free Multi-Reward Reinforcement Learning
**论文：**&nbsp;[https://arxiv.org/abs/2612.11922](https://arxiv.org/abs/2612.11922)
**代码：**&nbsp;[https://github.com/ma-xu/Harmony](https://github.com/ma-xu/Harmony)
**主页：**&nbsp;[https://ma-xu.github.io/Harmony/](https://ma-xu.github.io/Harmony/)
**模型：**&nbsp;[https://huggingface.co/ma-xu](https://huggingface.co/ma-xu)
**作者：**&nbsp;Xu Ma, Yitian Zhang, Xiaohang Zhan, Yilin Wang, Ding Liu, Yuqian Zhou, Difan Liu, Yiqun Mei, Zihan Wang, Songtao Xu, Yun Fu
**单位：**&nbsp;Adobe，Northeastern University，Abaka AI

# 写在前面

现在训一个模型，常常要同时满足好几个 reward。文生图里，字要写对，图要好看，还要和 prompt 对得上；LLM 里，回答要有用，也要安全。最常见的做法，是把这些 reward 归一化后加权求和，变成一个 reward 来训。

简单分享一下我们最近的一个小工作。我们想说的是：加权求和背后藏着一个假设，而这个假设并不总成立。为此我们提出了 Harmony，一种不需要权重的多 reward advantage 计算方法：

• 三步：组内百分位、百分位相乘、正态分数。没有权重，也没有超参数；

• 每个样本主要看它最弱的那几个 reward，落后的 reward 不容易被冷落；

• 某个 reward 有硬要求时（比如图里的字必须写对，回答必须安全），Harmony-λ 用拉格朗日约束直接给它设一个目标，不用手调权重；

• 在文生图（SD3.5-M，DiffusionNFT 和 Flow-GRPO-Fast）和 LLM（Safe RLHF）上都做了实验。

一句话：Rewards can harmonize without uniformity，君子和而不同。

# 一、加权求和的隐含假设：reward 之间有固定的“汇率”

GRPO 一类的方法处理多个 reward 时，通常先把 K 个 reward 合成一个分数 Ri，再在组内归一化得到 advantage。加权求和、GDPO、CorrGRPO 都是线性规则：

![](https://media.bestblogs.dev/20261216050448_086720a.png)
线性规则其实定下了一个固定的汇率：reward l 涨一个单位，等于 reward k 涨 cl/ck 个单位。权重就是汇率。可 reward 之间真的能这样兑换吗？我们觉得不太能。

**第一，reward 不是同一种货币。**&nbsp;有些 reward 测的是毫不相关的东西，比如 OCR 准确率和美感，加在一起的数没有明确含义。它们的量纲不同，分布形状也不同，简单归一化对不齐。不同 reward 两两之间的相关性也差别很大（下图），想找到一组合理的权重并不容易。

![](https://media.bestblogs.dev/20261216050448_bc47821.jpeg)
不同 reward 两两之间的 Spearman 相关系数（4,000 个 prompt × 8 个样本）。换一组 prompt 或换一个模型，相关性都会变。

**第二，不同rewards之间不是交易。**&nbsp;加权求和允许 reward 之间互相补偿：一个偏科的样本，和一个各项都不错的样本，可以拿到一样的总分。比如在 DiffusionNFT 文字渲染任务上，CorrGRPO w/ norm. 的 OCR 最高（0.942），但 PickScore（22.64 vs 23.75）和 ImageReward（1.19 vs 1.37）都不如 GDPO。我们希望的是所有 reward 一起变好，而不是拿一个去换另一个。

**第三，统一的汇率反而破坏和谐。**&nbsp;按原始单位相加，训练会偏向容易涨、或者容易被 hack 的 reward，其余的就停住了。我们发现所有方法都是 HPSv3 先涨：在 DiffusionNFT 文字渲染上，前 20 个 iteration 就拿到了最终 HPSv3 增益的 84%–89%，OCR 只有 59%–66%。

真正的区别在于，落后的 reward 后面能不能追上来。加权求和与 CorrGRPO w/ norm. 只把最弱的训练 reward 拉到最好水平的 0.72 和 0.67，Harmony 拉到 0.93。

所以问题不只是权重没调好，而是线性规则按 reward 的原始单位定死了汇率。

# 二、Harmony：三步，不要权重

Harmony 只替换 RL 算法里“多个 reward 怎么变成 advantage”这一步，和底层的 RL 算法正交。三步各对应一个我们想要的性质。

![](https://media.bestblogs.dev/20261216050448_03bb3ea.jpeg)
Harmony 总览。一组样本被 K 个 reward 各自打分；Harmony 在组内给每个 reward 排名，把百分位相乘得到“占优体积”，再把体积的排名映射成正态分数，作为 advantage 交给任意 group-based RL 算法。最下面三行是同一组样本在三种规则下的排序。
### 第一步：组内百分位 → unit-free

reward 的绝对数值不太可靠，组内的相对顺序更可靠。所以我们把每个 reward 换成它在组内的百分位：

![](https://media.bestblogs.dev/20261216050448_83dbc4d.jpeg)
这样不管 reward 经过什么单调递增变换（比如取 exp），advantage 都不变。和 GRPO 的组内归一化一样，它也去掉了 prompt 难度的影响，不需要外部参考。GDPO 按组内标准差缩放，但保留了分布的形状：OCR 这种大多数样本都写对的偏态 reward，少数失败样本归一化后的值，会远大于钟形分布的 reward。

### 第二步：百分位相乘 → weak-aware

百分位去掉了量纲。但如果把百分位再加起来，汇率又回来了。Harmony 改成相乘，实现上是取 log 再求和：

![](https://media.bestblogs.dev/20261216050448_e93b7f2.jpeg)
它有一个直观的几何意义：在 [0,1]K 的排名空间里，∏k uik 是样本 xi 占优的那块体积；各 reward 相互独立时，它也是 xi 在每个 reward 上都赢过组内随机一个样本的概率。这和 Nash bargaining 的乘积形式也有联系。

乘积的特点是：只要有一个 reward 排名很低，体积就会大幅缩小，哪怕其他 reward 都很高。于是同样的提升，放在弱项上比放在强项上更值钱。下图 (d) 里，平均百分位相近的样本中，Harmony 的 advantage 随最弱百分位变化了 0.97，大约是 GDPO 的两倍、加权求和的三倍。

### 第三步：正态分数 → symmetric

log 在 0 附近很陡，在 1 附近很平，直接用 Si 当分数，advantage 会严重偏斜：文字渲染上有 4.3% 的样本 advantage 低于 −2，却没有一个高于 +2。策略因此逐渐偏离自己的样本分布，到参考模型的 KL 从 0.095 涨到 0.257，而 Harmony 一直在 0.08 左右。所以我们只保留 Si 的顺序，把数值换成正态分数：

![](https://media.bestblogs.dev/20261216050448_2ccbe5f.png)
其中 mi 是 Si 在组内的排名。这样组内第 m 好和第 m 差的样本，advantage 大小相等、符号相反，不论 reward 的分布长什么样。乘积决定排名，正态分数决定大小。

![](https://media.bestblogs.dev/20261216050448_12b9427.jpeg)
DiffusionNFT 文字渲染任务。(a) 各方法最弱训练 reward 的进度；(b) 到参考模型的 KL；(c) 按组内排名的平均 advantage；(d) 平均百分位相近的样本，按最弱百分位分组后的平均 advantage。整个过程每组只做 K+1 次排序，不需要权重、超参数或参考样本。代码是一个只依赖 numpy 的文件，接到自己的 trainer 里只需替换 advantage 这一步：

   `from harmony import MultiRewardAdvantage, PRESETSrewards = ["ocr", "pickscore", "hpsv3", "clipscore"]est = MultiRewardAdvantage(PRESETS["harmony"], rewards=rewards)adv, info = est(prompts, scores) # prompts: 每个样本的组 id; scores: {reward: 分数}# Harmony-λ: rollout 的平均 OCR 准确率 >= 0.92est = MultiRewardAdvantage(PRESETS["harmony_lambda_ocr"], rewards=rewards)adv, info = est(prompts, scores) # info["lambda/ocr"] 是当前的 λ`

# 三、Harmony-λ：给 reward 设目标，而不是设权重

Harmony 平等地对待所有 reward。但真实应用里常常有明确的要求：海报上的字必须写对，聊天机器人的回答必须安全。这种要求很难用权重表达，因为要让 OCR 达到某个分数需要多大的权重，既取决于 RL 算法，也取决于其他 reward。调权重往往只是在 trade-off 曲线上挪位置。

更自然的说法是直接给目标，比如“OCR 平均准确率至少 0.92”。这是一个约束优化问题：

![](https://media.bestblogs.dev/20261216050448_1f8462f.png)
我们用拉格朗日松弛来解，每个目标对应一个乘子 λk ≥ 0。但精确的内层最大化会把 λkrik 加到分数里，汇率又回来了。所以我们保留 Harmony 的排序形式，让 λ 去调这个 reward 在乘积里的指数，可以理解为它的“议价权”：

![](https://media.bestblogs.dev/20261216050448_a251ad0.jpeg)
λk = 0 时就是 Harmony。每个 iteration 计算 advantage 之前，先对 λ 做一步投影的对偶更新：

![](https://media.bestblogs.dev/20261216050448_9f02c25.jpeg)
没达标，λ 上升，这个 reward 在排序里的分量变大；达标之后，λ 回落。因为输出仍是正态分数，λ 只改变样本的排序，不改变 advantage 的尺度。我们也试过把 λ 乘上被约束的 reward 直接加到 advantage 上：两次实验里 advantage 的 std 被放大到 1.25 和 1.67，其中一次训练崩掉了。

![](https://media.bestblogs.dev/20261216050448_d4b1f9a.jpeg)
(a, b) 文字渲染任务上，OCR 与其他三个训练 reward 的平均进度，箭头从等权重指向调过的权重；绿线连接 Harmony 和不同上限的 Harmony-λ（目标 0.92），空心圆是目标 0.95。(c) 训练中 λ 的变化。- • DiffusionNFT 上，把加权求和的权重调过之后，OCR 从 0.903 涨到 0.937，但其他 reward 从最好进度的 0.86 掉到 0.77。Harmony-λ 的 OCR 到 0.916，高于加权求和的 0.903，同时其他 reward 保持在 0.92。
- • Flow-GRPO-Fast 上，目标设为 0.95 时 OCR 到 0.927，其他 reward 保持在 0.92（CorrGRPO w/ norm. 的 OCR 为 0.923，其他 reward 只有 0.85）。
- • 试过的 12 组目标和上限，Harmony-λ 的 OCR 全部高于 Harmony。
- • λ 跟着约束的违反程度走：DiffusionNFT 的 rollout 一直在目标附近，λ 停在上限附近（最后是 3.67）；Flow-GRPO-Fast 达标之后，λ 降到 0.35。

# 四、实验

### 文生图

基座是 SD3.5-M，LoRA 微调，RL 算法用 DiffusionNFT 和 Flow-GRPO-Fast。每个 iteration 48 个 prompt，每个 prompt 24 张图，训练 500 个 iteration。两个任务：文字渲染用 OCR、PickScore、HPSv3、CLIPScore 训练；通用 prompt 用 PickScore、HPSv3、CLIPScore 训练。

另外有 5 个不参与训练的 reward 用来评测：更严格的 OCR-VL、ImageReward、Aesthetic、UnifiedReward 和它的对齐分数。对比方法是加权求和、GDPO、CorrGRPO（含 batch-std 版本）和 Pareto，所有方法只有 advantage 的算法不同。

**主要结果。**&nbsp;不设任何权重，Harmony 在全部 4 个设置里，最后 5 次评测的平均排名都是第一。GDPO 是很强的 baseline，排名紧随其后，单项上两者各有高低。

**分数涨了，图真的变好了吗？**&nbsp;分数高不一定代表图更好，所以我们也看了 reward 之外的证据。图片经过缩放和 JPEG 压缩后，Harmony 在 4 个设置中的 3 个上 HPSv3 仍高于 GDPO，说明增益不是来自 HPSv3 特有的瑕疵。

用 GPT-4.1 当裁判（两种图片顺序都评，避免位置偏差），Harmony 在 4 个设置上对加权求和的胜率是 61.8%–75.3%，整体偏好上也从不输给 GDPO。

![](https://media.bestblogs.dev/20261216050448_5ac10cb.jpeg)
可视化对比。文字渲染两行挑的是 Harmony 写对、baseline 写错的 prompt；同一行的图都从同一个初始噪声出发。均匀抽取 prompt 的随机样本见论文附录。
### 语言模型：Safe RLHF

为了看 Harmony 是否只适用于文生图，我们在 Safe RLHF 上做了实验。策略是 Alpaca-7B 的 SFT 复现，两个 reward 分别是有用性的 reward model 和有害性的 cost model，两者经常冲突。训练用 verl。

- • Harmony 训出了最有用的模型：GPT-4o 评有用性时，对 SFT 的胜率是 75.3%，三个训练 seed 下都比所有 baseline 更有用。训练更久时一些 baseline 会大量拒答，过一遍数据后，加权求和的过度拒答是 60.0%，CorrGRPO 是 98.4%，Harmony 只有 1.2%。
- • 但单独的 Harmony 只把安全当作 reward 之一，安全回答的比例只有 73.5%。安全是硬要求时，就该 Harmony-λ 上场了：要求至少 90% 的 rollout 安全，Harmony-λ 的安全回答比例是 96.6%，和加权求和（96.4%）相当，有用性高 4.0 个点（95% CI [0.9, 7.0]）。
- • 附录里还有一个英译中任务：BLEURT 会奖励重复的译文，所有方法最后都学会了这个 hack，但 Harmony 学得最晚（155–201 个 iteration，baseline 是 94–122）。

# 五、总结

Simple not trivial, harmony without uniformity.

我们质疑了多 reward RL 里一个常见的隐含假设：不同的 reward 可以按固定的汇率交换。Harmony 在组内给每个 reward 排名，把百分位相乘，再把排名映射成正态分数，不需要任何权重。需要满足明确要求时，Harmony-λ 用拉格朗日约束设目标，而不是手调权重。实现上，它只是 advantage 这一步的一个替换，欢迎大家试用、提 issue、一起讨论。

感谢所有合作者的支持和讨论：Yitian Zhang、Xiaohang Zhan、Yilin Wang、Ding Liu、Yuqian Zhou、Difan Liu、Yiqun Mei、Zihan Wang、Songtao Xu、Yun Fu。

**往期推荐**

![](https://media.bestblogs.dev/20260718142047_468f7b1.webp)

*[让 AI 编程工具做出专业数据动画！港科广开源 DataMagic：144 种动画配方，换上数据就出片](https://mp.weixin.qq.com/s?__biz=MzI1MzEwMzIwOQ==&mid=2247522023&idx=1&sn=df0239ae76921b09ee2d3c1111986dde&scene=21#wechat_redirect)*

*
![](https://media.bestblogs.dev/20260718142047_468f7b1.webp)
*

*[M4 作者解读｜MiniMax Sparse Attention 2：从硬件第一性原理到超长上下文训推与 Agent RL 系统](https://mp.weixin.qq.com/s?__biz=MzI1MzEwMzIwOQ==&mid=2247521949&idx=1&sn=547936bacb31fe46f4bac09927875e39&scene=21#wechat_redirect)*

*
![](https://media.bestblogs.dev/20260718142047_468f7b1.webp)
*

*[Jiayi Pan：假如 AGI 终结了所有脑力工作？一些在 LLM 时代读博的思考](https://mp.weixin.qq.com/s?__biz=MzI1MzEwMzIwOQ==&mid=2247521883&idx=1&sn=3a5ba4764cd104a8637bf7b37975bdc5&scene=21#wechat_redirect)*

*
![](https://media.bestblogs.dev/20260718142047_468f7b1.webp)
*

*[为什么 FP8 训不了 Gated DeltaNet？](https://mp.weixin.qq.com/s?__biz=MzI1MzEwMzIwOQ==&mid=2247521876&idx=1&sn=4ce5d660ee73c27232c3e90ba11852c1&scene=21#wechat_redirect)*

都看到这了，点个关注再走吧🧐～

---
原文链接：https://mp.weixin.qq.com/s?__biz=MzI1MzEwMzIwOQ==&mid=2247522040&idx=2&sn=fe239fbf66c417507da06fcffe8a7851
