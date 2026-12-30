---
id: "RAW_dee45e11e2"
title: "只要把所有东西都判成猫，未经训练的分类器也能得 50%"
url: "https://towardsdatascience.com/why-untrained-neural-networks-favor-one-class-even-on-balanced-data/"
source: "Towards Data Science"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-17T20:00:00.000Z"
score: 91
read_time_min: 7
---

# 只要把所有东西都判成猫，未经训练的分类器也能得 50%

> 本文揭示了初始猜测偏差（IGB）：未经训练的神经网络即使面对类别均衡的数据集，也会系统性地偏向某些类别，这挑战了随机初始化会产生中性预测这一假设。

## 核心要点

- **未经训练的神经网络会表现出初始猜测偏差（IGB），即使数据集类别均衡，也会系统性地偏向某些类别。**：随机初始化并不会产生中性预测；相反，由于 ReLU 激活和网络结构带来的架构偏差，未经训练的模型往往会把几乎所有样本都分到同一类。
- **单次初始化会打破类别对称性，但对随机种子取平均后，对称性会恢复。**：单个网络可能会强烈偏向猫或狗，但在多次随机初始化中，模型偏好的类别分布仍然对称。这意味着偏差取决于随机种子，而非问题本身固有的属性。
- **最有利于训练的初始化条件（混沌边缘）往往也与强烈的偏置阶段同时出现。**：有利于深层网络训练时梯度稳定性的初始化方式，也可能带来非常强的 IGB。这意味着网络起初可以带有强烈偏差，同时仍具备良好的学习能力并克服这种偏差。
- **架构选择可以调节模型偏差的程度。**：最大池化、归一化层（BatchNorm、LayerNorm）以及激活函数（ReLU 或 tanh）等因素，都可能放大、减轻或抑制 IGB，让从业者能够调整初始偏差的程度。
- **IGB 可能扭曲训练初期的表现，并影响超参数调优。**：在类别均衡的数据集上，如果分类器把所有样本都预测为同一类，就能达到 50% 的准确率，但这掩盖了模型在偏好的类别上准确率为 100%、在另一类别上准确率为 0% 的事实，可能误导训练初期的评估指标。

## 正文

[Deep Learning](https://towardsdatascience.com/category/artificial-intelligence/deep-learning/)

# Why Untrained Neural Networks Favor One Class Even on Balanced Data

ReLU, max pooling, and norm placement set how biased a fresh model is, and the edge-of-chaos initializations that train best sit inside biased phases.

[Marco Baity-Jesi](https://towardsdatascience.com/author/marco.baity-jesi/)December 17, 20267 min read

[Prefer us on Google](https://www.google.com/preferences/source?q=towardsdatascience.com)

![](https://assets.insightmediagroup.io/media/1797442305223_tivqdg.jpg)

[Image](https://www.pexels.com/photo/human-shape-blocks-on-wooden-seesaw-6990404/) from Pexels

## A Failing Sanity&nbsp;Check

Imagine you are training your neural network to classify cats and dogs. Yes, cats and dogs again. But bear with me: this time, something strange happens before training even begins.

You randomly initialized your model’s weights and now run a simple sanity check. You let your model label the whole dataset, 5000 images of cats and 5000 of dogs. Since the model has no idea yet of what a cat and a dog look like, you expect the random initialization to yield a 50:50 cat:dog proportion.&nbsp;

Instead, your untrained model labels almost every image as a *cat*.&nbsp;

You reinitialize, now the model overwhelmingly says *dog*.&nbsp;

Where’s the bug? Maybe there isn’t one, you might just be seeing a phenomenon we found, called *Initial Guessing Bias* (IGB) [1].

Learn this step by step with the interactive [Machine Learning](https://roadmap.sh/machine-learning?utm_source=towards+data+science&utm_medium=referral&utm_campaign=roadmap-inline&utm_content=why-untrained-neural-networks-favor-one-class-even-on-balanced-data) roadmap.

## Initial Guessing Bias: Random doesn’t mean&nbsp;neutral

Initial Guessing Bias (IGB) goes beyond simple binary classification, but it is easiest to understand it in this context. The root of the phenomenon is that many **untrained networks systematically favor a subset of classes**. In the most extreme cases, the untrained classifier can assign every single example to the same class. *But what about class symmetry,* you may say, *aren’t labels supposed to be swappable in a model which hasn’t seen any data?*

Here comes the beauty. Class symmetry is broken within a single initialization, but it is restored when we average over random initialization seeds. That is, if an untrained network says 99% of the images are dogs, with another seed it might say that 99% are cats. Since, however, a model is typically only trained on a single weight initialization, class symmetry is indeed broken. Instead of being *Neutral* between the two outcomes, your model has a *Prejudice* toward either cats or dogs.

The following figure shows the possible scenarios that can occur when dealing with two classes.&nbsp;

![](https://cdn-images-1.medium.com/max/1600/1*pBLQABj6CH7hpOELPnnnag.png)

Initial Guessing Bias (IGB) across random initializations. With a single initialization, an untrained model may classify most examples into a single class. With many random initializations, the distribution of preferred classes remains symmetric around 1/{number of classes}, even though individual networks may be heavily biased. Figure by and published with the consent of E.&nbsp;FrancaziSo, untrained deep neural networks exhibit an initialization bias, which we call *prejudice*. This is distinct from the usual discussion on inductive biases, because IGB concerns the distribution of class guesses before learning, rather than the general assumptions enabling a model to learn.

## Where does Initial Guessing Bias come&nbsp;from?

The mechanism underlying IGB is simple. When signals travel through a deep network, ReLU activations filter negative signals. Therefore, signals which are centered around zero acquire a positive mean, contributing to a shared component in the representations of different inputs. This introduces a correlation in the final predictions, allowing one class to dominate over the other. *Does this mean that an activation that keeps the signals centered around zero does not cause IGB?* That’s correct!¹ For example, if we replace ReLU with tanh, we obtain a neutral model:

![](https://cdn-images-1.medium.com/max/1600/1*ChlZ45C2mE0seSZT0euSdg.png)

A tanh and a ReLU network have different initial guessing distributions. Data here are the cat and dog categories from CIFAR10. Image from&nbsp;[1].As a matter of fact, by making tiny changes in the model architecture, we can tune a model toward *prejudice* or *neutrality*.

## How can we control how biased a network&nbsp;is?

Many architectural decisions we make can influence IGB, either reducing or increasing it. Architectural choices such as max pooling can induce or amplify prejudice. Model depth increases prejudice if it is already there (*e.g.* if the activations are ReLU), but it does not influence it if the base architecture is neutral (*e.g.* tanh activations) [1]. Depending on whether they are placed before or after the activation, normalization layers such as BatchNorm and LayerNorm can either completely suppress IGB, partly suppress it, or have no effect on it [2].

**We can therefore select the elements of our architecture to choose the desired amount of model prejudice**. *Why would we care?* Well, if class A is *favored* and class B is *unfavored* by a prejudiced model, the way each of the two is initially learned can be quite different, even if both are equally represented in the dataset.

![](https://cdn-images-1.medium.com/max/1600/1*WbZwOTdZhJYn0rHP3VvbFw.png)

Class-specific learning dynamics under different initializations. Models with strong IGB (red) begin with a large accuracy gap between the favored and unfavored classes, whereas more neutral initializations (blue) produce much more balanced early behavior. The difference can remain visible over several training steps. Adapted from&nbsp;[2].So, if IGB can influence the dynamics and we know how to tune it, should we simply try to eliminate IGB?

Surprisingly, eliminating IGB is not necessarily the best choice. In fact, some of the initial conditions most favorable for training deep networks are themselves strongly prejudiced.

## The surprising connection between bias and trainability

The way signals propagate through a deep neural network is connected to how gradients do it. Ideally, we want gradients to remain stable through depth: they should neither *vanish* nor *explode*. This stability property is called *trainability,* since it is crucial for a deep model to learn [3].&nbsp;

In theoretical studies of neural networks, this favorable condition is often associated with the *edge of chaos*, a regime in which information can propagate efficiently through many layers.

Here’s the surprising part: **the initialization conditions that optimize trainability can also produce very strong Initial Guessing Bias** [4].

![](https://cdn-images-1.medium.com/max/1600/1*d0gM_PaDAWp0nAZ8Exr_mQ.png)

Phase diagrams of biases as a function of the magnitude of weights and biases at initialization, in two different architectures. The edge of chaos (optimal trainability), shown in red, always lies within prejudiced phases. Figure adapted from&nbsp;[4].This could sound contradictory. How can a network that assigns nearly everything to one class be especially well suited to learning?

The crucial distinction is between initial prejudice and the ability to overcome that prejudice. At the edge of chaos, gradients remain well behaved, allowing the network to rapidly correct its initial preferences as training proceeds.

In other words, **a network can begin strongly biased and still be particularly well equipped to learn**.

This doesn’t mean that more prejudice always leads to better training. Some biased regimes can remain prejudiced for much longer and be difficult to train. The favorable condition is one of transient deep prejudice: the bias is initially strong, but the network can quickly overcome it.

## Why all this is&nbsp;relevant

While I explained IGB in the context of binary classification, initialization biases are also present in multiclass problems. Recent research has even identified strong preferences for particular tokens in randomly initialized language models [5].

IGB tells us that, even in a balanced dataset, even when all the classes are equivalent, untrained models can produce strongly imbalanced initial predictions. These differences are random and depend on the specific seed chosen to initialize your network.&nbsp;

Especially in early stages of training, looking at the aggregate accuracy may hide model preferences among classes. On a balanced binary dataset, a classifier that predicts everything as *cat* will achieve 50% overall accuracy. But this number hides a striking asymmetry: 100% accuracy on cats and 0% on dogs. In short runs, such as in hyperparameter tuning, this might distort the apparent early performance of the model.

#### Future opportunities

While the downstream effects of IGB on fully trained models are still to be understood, knowledge of IGB can help us control class-specific learning dynamics by informing choices on architecture and initialization. IGB could potentially also be exploited in tasks involving class imbalance.&nbsp;

One practical recommendation you can implement right now: **inspect the class distribution of predictions** before training and monitor per-class behavior during the first training epochs. Even when the entire dataset is balanced, the initial model predictions might not be. This inexpensive check can reveal behavior otherwise hidden by aggregate metrics.

## A final thought on&nbsp;biases

Initial Guessing Bias challenges a deceptively simple assumption: that random initialization implies neutral predictions.

It also challenges the idea that every bias is necessarily a problem to eliminate. Some initial preferences can interfere with learning, while others emerge under conditions that make learning particularly effective.

Perhaps the right question is not simply how to remove these biases, but how to understand, control, and eventually exploit them.

After all, if we know how a model is born, we may be better equipped to understand how it learns.

···

## References

[1] [Initial Guessing Bias: How Untrained Networks Favor Some Classes](https://raw.githubusercontent.com/mlresearch/v235/main/assets/francazi24a/francazi24a.pdf), Emanuele Francazi, Aurelien Lucchi, Marco Baity-Jesi — ICML 2024

[2] [Where You Place the Norm Matters: From Prejudiced to Neutral Initializations](https://raw.githubusercontent.com/mlresearch/v300/main/assets/francazi26a/francazi26a.pdf), Emanuele Francazi, Francesco Pinto, Aurelien Lucchi, Marco Baity-Jesi — AISTATS 2026

[3] [Deep Information Propagation](https://openreview.net/pdf?id=H1W1UN9gg), Samuel S. Schoenholz, Justin Gilmer, Surya Ganguli, Jascha Sohl-Dickstein— ICLR 2017

[4] [When Bias Meets Trainability: Connecting Theories of Initialization](https://proceedings.iclr.cc/paper_files/paper/2026/file/42fe68e77bcb0cefad50263468ca5c07-Paper-Conference.pdf), Alberto Bassi, Marco Baity-Jesi, Carlo Albert, Aurelien Lucchi, Emanuele Francazi — ICLR 2026

[5] [Transformers are born biased: Structural inductive biases at random initialization and their practical consequences](https://arxiv.org/pdf/2602.05927). Li, S., Tong, Y., Wang, H., & Hu, T., arXiv:2602.05927.

···

### Footnotes

- This is correct in the following sense: ReLU causes IGB, and tanh does not. However, other factors, such as other architectural elements or a non-centered data distribution may themselves cause IGB even in the presence of tanh activations.

![](https://assets.insightmediagroup.io/media/1787657707091_izh6qi.jpeg)
Written By

## Marco Baity-Jesi

Group Leader (Machine Learning) at ETH Eawag

I am a machine learning scientist in the ETH domain, in Switzerland. My work bridges theory and application of machine learning, with a specific interest into how biases affect learning systems. My passion outside of work is about understanding how AI impacts our society.

[https://www.linkedin.com/in/marco-baity-jesi](https://www.linkedin.com/in/marco-baity-jesi)[https://marcobaityjesi.com](https://marcobaityjesi.com)

[See all from Marco Baity-Jesi](https://towardsdatascience.com/author/marco.baity-jesi/)

[Editor's Picks](https://towardsdatascience.com/tag/editors-pick/)[Ai Research](https://towardsdatascience.com/tag/ai-research/)[Classification Algorithms](https://towardsdatascience.com/tag/classification-algorithms/)[Machine Learning](https://towardsdatascience.com/tag/machine-learning/)[Neural Networks](https://towardsdatascience.com/tag/neural-networks/)

Share This Article

- [https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Ftowardsdatascience.com%2Fwhy-untrained-neural-networks-favor-one-class-even-on-balanced-data%2F&title=Why%20Untrained%20Neural%20Networks%20Favor%20One%20Class%20Even%20on%20Balanced%20Data](https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Ftowardsdatascience.com%2Fwhy-untrained-neural-networks-favor-one-class-even-on-balanced-data%2F&title=Why%20Untrained%20Neural%20Networks%20Favor%20One%20Class%20Even%20on%20Balanced%20Data)
- [https://www.linkedin.com/shareArticle?mini=true&url=https%3A%2F%2Ftowardsdatascience.com%2Fwhy-untrained-neural-networks-favor-one-class-even-on-balanced-data%2F&title=Why%20Untrained%20Neural%20Networks%20Favor%20One%20Class%20Even%20on%20Balanced%20Data](https://www.linkedin.com/shareArticle?mini=true&url=https%3A%2F%2Ftowardsdatascience.com%2Fwhy-untrained-neural-networks-favor-one-class-even-on-balanced-data%2F&title=Why%20Untrained%20Neural%20Networks%20Favor%20One%20Class%20Even%20on%20Balanced%20Data)
- [https://x.com/share?url=https%3A%2F%2Ftowardsdatascience.com%2Fwhy-untrained-neural-networks-favor-one-class-even-on-balanced-data%2F&text=Why%20Untrained%20Neural%20Networks%20Favor%20One%20Class%20Even%20on%20Balanced%20Data](https://x.com/share?url=https%3A%2F%2Ftowardsdatascience.com%2Fwhy-untrained-neural-networks-favor-one-class-even-on-balanced-data%2F&text=Why%20Untrained%20Neural%20Networks%20Favor%20One%20Class%20Even%20on%20Balanced%20Data)

Towards Data Science is a community publication. Submit your insights to reach our global audience and earn through the TDS Author Payment Program.

[Write for TDS](https://towardsdatascience.com/submissions/)

---
原文链接：https://towardsdatascience.com/why-untrained-neural-networks-favor-one-class-even-on-balanced-data/
