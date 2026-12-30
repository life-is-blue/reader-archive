---
id: "RAW_b1a62b62ec"
title: "jina-embeddings-v5.1-omni：参数量不变，图像、音频和视频全面提分"
url: "https://mp.weixin.qq.com/s?__biz=MzkyODIxMjczMA==&mid=2247503725&idx=1&sn=756e6ec919b39636f9d3500fb1149c20"
source: "Jina AI"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-25T18:22:00.000Z"
score: 92
read_time_min: 15
---

# jina-embeddings-v5.1-omni：参数量不变，图像、音频和视频全面提分

> 文章介绍了 jina-embeddings-v5.1-omni-nano 和 small 两款模型，参数量不变但性能提升，支持多模态并实现低迁移成本。

## 核心要点

- **新发布的 jina-embeddings-v5.1-omni-nano 和 small 模型在保持相同参数量的前提下实现了显著性能提升**：在 MTEB、MIEB、MAEB、MVEB 与 MMEB-V3 五个基准上，nano 均分从 48.0 涨至 53.3，small 从 52.9 涨至 56.2，尤其是视频任务提升最大，且多语言文本和视觉文档检索保持平稳。
- **模型采用 RSI 自动化训练流程，分 20 个环节并通过验收标准自动优化超参数**：利用自动实验系统，先提速训练代码，再在低预算实验中搜索数据配比、任务目标与超参数，最终在单卡 A100 机器上完成全流程训练，确保每个环节提升至少 0.5 分。
- **API 与 HuggingFace 集成保持向后兼容，文本检索索引可直接复用，仅需重新编码多模态数据**：检索任务的文本向量与 v5-omni 完全一致，现有索引无需改动，只需对图像、音频、视频等多模态输入重新编码，便可在相同向量空间中使用。
- **量化与存储方案通过 Matryoshka 维度与低比特编码实现存储效率与检索性能平衡**：在不同维度（32‑1024）和 8‑4 比特量化下，模型性能下降极小（≤0.4 分），而每向量字节数可显著降低，尤其在视觉文档任务上表现更稳健。

## 正文

![](https://media.bestblogs.dev/20261226030001_d0a1eab.gif)

> HF 🤗: &nbsp; https://huggingface.co/jinaai/ jina-embeddings-v51-omni 魔搭 🧙: &nbsp; https://modelscope.cn/models/jinaai/ jina-embeddings-v5.1-omni-small 技术报告 📖: &nbsp; https://arxiv.org/abs/ 2612.31221

我们新发布了 jina-embeddings-v5.1-omni-nano（0.95B）和 jina-embeddings-v5.1-omni-small（1.56B），接替&nbsp;`jina-embeddings-v5-omni`。

两个模型都能把文本、图像、视觉文档、视频和音频编码进同一个向量空间，架构和参数量跟 v5-omni 完全一样。

在 MTEB Multilingual v2、MIEB、MAEB、MVEB 和 MMEB-V3 五个榜单上，nano 的均分从 48.0 涨到&nbsp;**53.3**，small 从 52.9 涨到&nbsp;**56.2**。涨得最多的是视频，nano 提高&nbsp;**12.0**&nbsp;分，small 提高&nbsp;**8.4**&nbsp;分。多语言文本和视觉文档检索没有退步，和 v5-omni 持平。

更重要的是迁移成本极低。检索用的文本向量和&nbsp;`jina-embeddings-v5-omni`、`jina-embeddings-v5-text`&nbsp;逐字节一致，所以现有的文本检索索引可以接着用，只需重新编码图像、音频和视频（以及非检索任务下的文本）。

两个模型已上架 Hugging Face，每个任务都提供 GGUF 和 MLX 版本，也可以直接调 Jina Embedding API。

下图把每个榜单的均分和激活参数量画在一起，箭头从 v5-omni 指向同尺寸的 v5.1-omni。

![](https://media.bestblogs.dev/20261226030001_3406630.jpeg)
MTEB、MIEB、MAEB 和 MVEB 上的平均任务得分与激活参数量横轴是激活参数量（对数坐标），纵轴是平均任务得分。四格分别对应文本榜 MTEB Multilingual v2（131 个任务）、图像榜 MIEB（130 个）、音频榜 MAEB（30 个）和视频榜 MVEB（23 个）。绿色虚线连着同时支持这四种模态的帕累托最优模型。视频那一格的箭头最长，进步最明显。

下表是完整得分（MMEB-V3 混合了全部模态，共 190 个任务），加粗为每列最高分。

模型

参数量

MTEB

MIEB

MAEB

MVEB

MMEB-V3

均分

jina-embeddings-v5.1-omni-small

1.56B

**67.1**60.2

55.1

55.2

43.5

56.2

jina-embeddings-v5.1-omni-nano

0.95B

65.5

55.4

53.9

49.5

42.2

53.3

jina-embeddings-v5-omni-small

1.56B

67.0

58.2

50.4

46.8

42.3

52.9

jina-embeddings-v5-omni-nano

0.95B

65.5

47.9

50.1

37.5

39.0

48.0

EmbeddingGemma 2

0.74B

60.5

60.0

49.3

54.6

42.3

53.4

BidirLM-Omni-2.5B-Embedding

2.45B

63.5

54.4

52.4

52.5

40.8

52.7

LCO-Embedding-Omni-3B

4.70B

57.4

61.7

52.3

55.6

45.2

54.4

Ovis-Omni-Embedding-3B

4.70B

60.2

60.9

**61.1****66.3****57.4****61.2**

LCO-Embedding-Omni-7B

8.93B

59.5

**63.7**53.5

58.4

46.7

56.4

e5-omni-7B

8.93B

58.1

61.6

52.5

55.5

48.0

55.1

small 在 MTEB 上拿到 67.1，是所有对比模型里多语言文本分数最高的，nano 以 65.5 排在它后面。和 0.74B 的 EmbeddingGemma 2 比，small 在 MTEB、MIEB、MAEB 和 MVEB 上都更高，nano 在 MTEB 和 MAEB 上更高。视觉文档检索也守住了，在 MMEB-V3 的 24 个 VisDoc 任务上，nano 从 72.4 微升到 72.5，small 从 71.9 涨到 73.1。

## 模型架构

v5.1-omni 沿用 v5-omni 的推理架构：视觉编码器和 Qwen2.5-Omni 音频编码器各自产出 token 序列，经过投影层送进双向 EuroBERT 文本塔，取末位 token 的隐状态做 L2 归一化。

模型提供四个任务适配器（检索、文本匹配、聚类、分类），nano 输出 768 维，small 输出 1024 维，支持 Matryoshka 截断到最低 32 维。

**两版真正的差别在于训了哪些参数。**

v5.1-omni 在此基础上放开了两层视觉投影层，把训练伸进视觉和音频编码器的 LoRA，并在部分任务里联合训练文本塔的 LoRA。因为四个任务只共享冻结的基础权重，各自训好的适配器可以合进同一个 checkpoint；推理时把当前任务的 LoRA 合并回各座塔，激活参数量不变，nano 还是 0.95B，small 还是 1.56B。

组件

`jina-embeddings-v5-omni``jina-embeddings-v5.1-omni`

文本塔 LoRA

冻结（来自 v5-text）

nano 训 2 个任务，small 训 3 个

视觉投影层（2 层 MLP）

只训第二层

两层都训

音频投影层

训练

继续训练

模态分隔 token

训练

继续训练

视觉编码器 LoRA

无

训练

音频编码器 LoRA

无

nano 训 2 个任务，small 训 4 个

特性

jina-embeddings-v5.1-omni-small

jina-embeddings-v5.1-omni-nano

基座模型

jina-embeddings-v5-omni-small

jina-embeddings-v5-omni-nano

激活参数量

1.56B

0.95B

模态

文本、图像、音频、视频、PDF

文本、图像、音频、视频、PDF

向量维度

1024

768

Matryoshka 维度

32, 64, 128, 256, 512, 768, 1024

32, 64, 128, 256, 512, 768

最大序列长度

32768 tokens

8192 tokens

文本塔

28 层，596M

12 层 EuroBERT，212M

视觉编码器

306M

88M

音频编码器

Qwen2.5-Omni，635M

Qwen2.5-Omni，635M

任务

retrieval, text-matching, clustering, classification

retrieval, text-matching, clustering, classification

文本向量与 v5-omni 一致的任务

retrieval

retrieval, clustering

池化方式

Last-token

Last-token

许可证

CC BY-NC 4.0

CC BY-NC 4.0

## 快速开始

### Jina Embedding API

请求格式和 v5-omni 一样。每条输入是一个对象，键名就是它的类型，同一个请求里可以混着发不同类型。

API 端检索任务需要写明&nbsp;`retrieval.query`&nbsp;或&nbsp;`retrieval.passage`；用 Hugging Face 时只需指定&nbsp;`retrieval`，查询和文档分别用&nbsp;`encode_query`&nbsp;和&nbsp;`encode_document`&nbsp;编码。

```
curl https://api.jina.ai/v1/embeddings \&nbsp; -H&nbsp;"Content-Type: application/json"&nbsp;\&nbsp; -H&nbsp;"Authorization: Bearer&nbsp;$JINA_API_KEY"&nbsp;\&nbsp; -d&nbsp;'{&nbsp; &nbsp; "model": "jina-embeddings-v5.1-omni-small",&nbsp; &nbsp; "task": "retrieval.passage",&nbsp; &nbsp; "dimensions": 1024,&nbsp; &nbsp; "input": [&nbsp; &nbsp; &nbsp; {"text": "A beautiful sunset over the beach"},&nbsp; &nbsp; &nbsp; {"image": "https://images.unsplash.com/photo-1460627390041-532a28402358?w=640"},&nbsp; &nbsp; &nbsp; {"audio": "https://storage.googleapis.com/jina-public/example-audio-clip.wav"},&nbsp; &nbsp; &nbsp; {"video": "https://storage.googleapis.com/jina-public/example-video-clip.mp4"}&nbsp; &nbsp; ]&nbsp; }'
```

### Hugging Face

主仓库里有全部四个任务适配器，加载时指定一个就行。也可以直接加载已经合并好的单任务仓库，比如&nbsp;`jinaai/jina-embeddings-v5.1-omni-small-retrieval`。

```
from sentence_transformers import SentenceTransformermodel = SentenceTransformer("jinaai/jina-embeddings-v5.1-omni-small",&nbsp; &nbsp; trust_remote_code=True,&nbsp; &nbsp; model_kwargs={"default_task":&nbsp;"retrieval"},)q_vec = model.encode_query("Which planet is known as the Red Planet?")d_vec = model.encode_document("Mars is often referred to as the Red Planet due to its reddish appearance.")# 图像 / 视频 / 音频均可传入 URL / 本地路径 / PIL 图像 / 数组img = model.encode_document("https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/car.jpg")vid = model.encode_document("https://huggingface.co/datasets/raushan-testing-hf/videos-test/resolve/main/sample_demo_1.mp4")aud = model.encode_document("https://huggingface.co/datasets/Narsil/asr_dummy/resolve/main/mlk.flac")print(model.similarity(q_vec, d_vec))
```

## 训练方法

放开编码器微调最大的风险是学新忘旧，比如图像和视频变强了，原本的 PDF 文档检索和文本表征却被带偏。

为此，我们是从 v5-omni 的权重接着往下训，冻结共享的基础骨干，把每个任务的训练拆成三步：先单独训视觉和音频投影层，再分别加上编码器 LoRA，最后把两条互不重叠的分支合起来，和文本 LoRA 联合训练（并在文本输入上向冻结的 v5-omni 做自蒸馏）。四个任务、每项 5 个环节，一共 20 个训练环节。

![](https://media.bestblogs.dev/20261226030001_b93be5f.jpeg)
继续训练的流程图阶段 0 用五个并行环节优化训练速度；阶段 1 到 3 先分开训视觉和音频分支，再合起来联合训练。图中灰色的是检索任务的阶段 3 环节，两个尺寸都没有保留它，因此检索任务的文本 LoRA 和 v5-omni 完全相同。

在这套 20 环节的流程里，具体怎么搜出最优配方，我们交给了一套递归自我改进（RSI）的自动化实验系统。

由我们定好流程图和验收门槛：在不到 1% 样本的快速抽样评测上，每个环节必须比起点至少涨 0.5 分，且视觉文档检索不能掉。

剩下的就让 Agent 自己改训练代码或配置，跑一轮短实验打分，达标就保留改动当下一轮起点，不达标就回滚。

整个搜索只用了一台 4 卡 A100-40GB 机器，在 nano 上跑了 1,920 组实验。前 300 组属于阶段 0，专门在不改变 loss、不存权重的前提下优化模型自身的训练代码：提前合并冻结 LoRA、缓存冻结编码器输出、给音频序列上 FlashAttention、把媒体预处理挪到 GPU 上批量做。这些改动合入统一代码库后，各环节提速 1.7 到 6.1 倍（其中阶段 3 全模型环节提速 2.0 倍）。

跑通了这套提速底座后，剩下的 1,620 组短预算实验才能快速试出每个环节的数据配比、训练目标和超参数。像合成长描述、文档选择性自蒸馏和下文要讲的两种分类 loss，也是在这套系统里试出能提分后，才正式配进对应环节的。

最终定型后，我们把批大小和步数整体翻倍，在 nano 和 small 上从头各跑完一轮正式训练（分别耗时 497 和 1,721 GPU 小时）。

small 直接复用了 nano 搜出来的配置（仅调整 Matryoshka 上限、GPU 数量和 gradient cache 分块），但仍独立按同一套规则验收筛选。结果两个尺寸都从 20 个环节里留下了 14 个，但在其中 6 个环节的取舍上并不相同（这也使得两者的最终训练组件和总 token 量略有差异；此外，针对部分任务视觉聚类仍偏弱的问题，我们在系统之外又手动补了两步投影层微调）。

下图按数据类别和模态拆分的训练数据。

![](https://media.bestblogs.dev/20261226030001_e15766b.jpeg)
按数据类别和模态划分的训练 token在超过 30B 的训练 token 里，98% 来自多模态数据，其中最大头是 15.6B 的合成长描述，是给图像、视频片段、语音、环境音和音乐写的段落级描述。

在训练目标上，有两个设计决定了最终效果：

第一个是检索用“文档选择性自蒸馏”防遗忘。

用自然照片和视频去训检索分支，普通视觉任务能大幅涨分，但视觉文档检索会从 78.9 掉到 73.9；反过来，如果让所有视觉 batch 都向冻结的 v5-omni 向量看齐，文档分守在 79.0，其余视觉任务却只有 49.4（不加约束时是 54.0）。只在视觉文档 batch 上加蒸馏约束，就能鱼与熊掌兼得。档分稳在 78.8，其余任务也保住 54.3，整体表现最高。

第二个是分类用“双对比 loss”互补：

监督对比 loss 把同一类的样本拉近，主要提升线性探测分类，在 MIEB-lite 的 8 个线性探测任务上，单用它是 68.3，只用另一种则是 64.4；后者主要提升零样本分类，在 10 个 MMEB-V3 图像分类任务上，单用它是 25.3，只用前者则只有 13.5。分类环节将两种 loss 结合使用（两类任务上分别拿到 66.5 和 24.9），整体表现最均衡。

## 截断与量化

每个训练目标都在 6 个 Matryoshka 前缀维度上分别计算再相加（32、64、128、256、512 和完整维度），另外还加了一个全局正交正则项，把向量更均匀地铺在单位球面上。这样训练完的模型，截断和低比特量化都能直接用。

下图是检索质量和每个向量所占存储的关系。

![](https://media.bestblogs.dev/20261226030001_15e208b.jpeg)
Image 4: 平均检索得分与每向量字节数nano（上）和 small（下）用检索适配器时，在五个榜单共 262 个检索任务上的平均得分。横轴是每个向量占的字节数（对数坐标），点越大，Matryoshka 维度越高。越靠左上，存得越省，分也越高。

选存储方案时有一个很反直觉但非常实用的结论：**预算固定时，多留维度、降低精度，比砍掉维度、保留全精度更准。**

不截断时，8 比特和 4 比特量化最多只掉 0.2 和 0.4 分；换成Elasticsearch 的 1 比特 BBQ 量化，配合全精度重排，损失也能压在 0.5 分以内。

举个例子，nano 的 768 维 BBQ 向量只占 96 字节，文本得分 62.1；而 256 维的浮点向量占 1,024 字节，得分却只有 61.9。

相对来说，直接砍维度对多模态（尤其是视觉文档）影响比文本大得多，但比起 v5-omni 截到 64 维时视觉文档暴跌 33.8 到 39.8 分，v5.1-omni（掉 24.7 到 27.2 分）也已经抗跌了不少。

## 结语

v5-omni 证明了在冻结的文本向量模型上接几个投影层，就能把多模态装进同一个向量空间；v5.1-omni 进一步证明，在守住文本和视觉文档效果不滑坡的前提下，把训练范围延伸到编码器和任务适配器内部，模型参数量完全不变，依然能把图像、音频和视频的表现再推高一截。

这也是 Jina 首个主要由 RSI 自动化系统跑出训练配方的模型，由人类搭好训练流程，并设定验收标准，具体优化交给 Agent，它先把训练流水线最高提速了 6.1 倍，再在 nano 上自动搜出每个阶段的数据配比、训练目标和超参数；这套配方迁移到 small 上，按同样规则筛选后也能直接奏效。

两个模型已在 Hugging Face 上线（CC BY-NC 4.0），每个任务都提供 GGUF 和 MLX 版本，也可通过 Jina Embedding API 调用。之前用 v5-text 或 v5-omni 建好的文本检索索引可以接着用；但图像、音频、视频，以及其他任务适配器下的文本需要重新编码（nano 的聚类任务除外）。

---
原文链接：https://mp.weixin.qq.com/s?__biz=MzkyODIxMjczMA==&mid=2247503725&idx=1&sn=756e6ec919b39636f9d3500fb1149c20
