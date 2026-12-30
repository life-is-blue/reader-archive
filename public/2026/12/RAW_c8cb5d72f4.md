---
id: "RAW_c8cb5d72f4"
title: "机器如何学习：神经网络、梯度下降与反向传播详解"
url: "https://dev.to/rodgerslabs/how-machines-learn-neural-networks-gradient-descent-and-backpropagation-explained-1dn1"
source: "DEV Community: machinelearning"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-12T04:00:00.000Z"
score: 88
read_time_min: 13
---

# 机器如何学习：神经网络、梯度下降与反向传播详解

> 本文通过面包店的类比，解释神经网络训练的基本机制——梯度下降与反向传播，并说明机器如何从带标签的示例中学习识别过敏相关查询等模式。

## 核心要点

- **神经网络训练通过梯度下降和反向传播反复调整权重，以尽量减少预测误差。**：模型从随机权重开始，处理带标签的示例，计算损失，通过反向传播计算梯度，再利用学习率更新权重。这个循环会持续进行多个训练轮次，同时监测验证集表现，以避免过拟合。
- **平方误差和对数损失等损失函数用于量化预测错误；对数损失更能反映错误预测的置信度。**：平方误差对较大的偏差惩罚重于较小的偏差；对数损失没有上限，因此对充满信心却错误的预测会施加极高惩罚，促使模型既准确又校准良好。
- **反向传播通过沿网络层反向应用链式法则，高效计算所有权重的梯度。**：反向传播会复用后续层传回的误差信号，而不是逐个扰动每个权重，因此能够为拥有数百万个参数的网络切实可行地计算梯度。
- **过拟合是指模型记住了训练数据，而没有学会可泛化的模式；训练准确率与验证准确率之间的差距可以帮助发现这一问题。**：如果模型在训练数据上的准确率达到 100%，但在新消息上的准确率只有 79%，就说明它可能已经过拟合。解决方法包括正则化、提前停止训练，或使用更多样化的训练示例。
- **从简单分类器到大型语言模型，基本训练循环始终一致，只是网络架构、损失函数和优化技术有所不同。**：这一迭代过程适用于各种 AI 应用，核心步骤包括前向传播、计算损失、反向传播和更新权重。

## 正文

Picture a small online bakery. A customer writes: "Is the walnut loaf safe for my son?" The bakery's help desk assistant has to see that this is an allergy question, and it has to do it even though no rule it was given ever mentions walnuts.

Nobody wrote that behaviour. The assistant learned it from thousands of messages that a person had labelled as allergy, delivery or order, by nudging its own numbers until its mistakes shrank. Those numbers are called weights, and even a small assistant has a hundred thousand of them. At the start every one is random, and nobody can set them by hand.

So how does a pile of random numbers become an assistant that gets the walnut loaf right? We will take it in five parts: the neural network, measuring mistakes, walking downhill, sharing the blame, and learning rather than memorising. Then we will run the whole thing once.

## What "learning" means for a machine

For a machine, learning has a plain meaning. It is called **training**: changing the model's numbers, a little at a time, until its guesses match thousands of examples. Here the examples are the bakery's past messages, each labelled by a person.

It helps to picture the bakery's kitchen as a line. The baker makes the sponge, the icing station decorates it, and out comes a cake. Every station has dials: how much sugar, how hot the oven, how thick the icing. A model's numbers are dials like these, and it has thousands, even billions, of them.

When a cake comes out wrong, three things have to happen:

- Someone has to say **how wrong** it is.
- The complaint has to **travel back** down the line.
- Each station has to **turn its dials** a little, the right way.

Each of those is one part of what follows.

## The neural network

A neural network is built from one small piece, the neuron, and a neuron is just a small sum.

### One neuron

A neuron takes in numbers, one for each word it watches for. For the walnut loaf message, "walnut" is present, so that input is 1. "Delivery" is not, so that input is 0.

Each input is multiplied by a **weight**, which says how much it counts. Say the walnut weight is 3, because nuts point to allergies, and the delivery weight is -2, because delivery points to an order question. The neuron adds the results to one more number of its own, the **bias**, here -1:

PartWorkingResult

Walnut1 × 33

Delivery0 × -20

Bias-1-1

Total3 + 0 - 12

Then the neuron bends the total. Anything below zero becomes zero, so the neuron only speaks up when the clues add up. That bend is called an **activation function**, and this common one is called **ReLU**, short for rectified linear unit. In the kitchen, a neuron is one station, and its weights and bias are its dials. (This is a toy. A real neuron works the same way, with far more inputs.)

### Layers

One neuron is a weak guess. It knows "walnut" but misses pecan and almond. So a network uses many neurons, arranged in **layers**.

Each neuron in the first layer watches for something small: a nut of any kind, a question about safety, a child. The last layer weighs their outputs and gives a score for each kind of message. A final step called **softmax** turns those scores into chances that add up to a hundred percent. For the walnut loaf, that comes out as ninety percent allergy.

Stack many layers, each building on the last, and that is **deep learning**.

Two details are worth holding on to:

- The layers only help because of the bend. Without it, any stack of layers works out to one plain sum, no smarter than a single layer.
- In a real network, nobody picks what each neuron watches for. Training decides, which is why it is so hard to say afterwards what any one neuron does.

### How many dials

Say the assistant watches for a thousand words, and its first layer has a hundred neurons. Each neuron has a weight for every word, so that is a hundred thousand weights before the next layer adds its own. A large language model has billions.

And at the start, every one of them is random, so the first guesses are nonsense. Before the model can get better, it needs a way to tell how bad it is.

## Measuring mistakes

Early in training, the model reads the walnut loaf message and guesses sixty percent allergy. A person labelled it allergy, so the right answer is known. But how wrong is sixty percent? In the kitchen, this is tasting the cake against what was ordered and giving it a score.

### The loss function

That score comes from a **loss function**. It marks the guess against the right answer, like marking a test, except that zero is perfect and bigger is worse.

Count the right answer as 1 and the guess as 0.6. The simplest mark is the gap between them: 0.4. Square that gap and you get **squared error**, 0.16. Squaring makes big misses count far more than small ones.

For sorting messages into kinds, models more often use **log loss**, also called **cross entropy**. It looks only at the chance the guess gave to the right answer, sixty percent here, and marks it about 0.5.

### Why log loss for sorting

Why bother with log loss? Compare three guesses at the same message, where the right answer is allergy:

Guess for allergySquared errorLog loss

90 percent0.010.1

60 percent0.16about 0.5

1 percentjust under 14.6

At ninety percent, both marks are small. But guess one percent, sure the message is not about allergies, and squared error stops short of one while log loss jumps to 4.6. It has no ceiling, so being confident and wrong costs the most. That is the behaviour you want from a marker.

### One number to push down

The loss is worked out for every labelled message, then averaged into one number for the whole model. Training has one job: push that number down.

Why not just count right answers? Because a tiny nudge to one weight almost never flips an answer from wrong to right. The count stays put, so it cannot say whether the nudge helped. The loss moves with every nudge: sixty percent becoming sixty-one shows up at once. So a model is **judged** on how many it gets right, but **trained** on its loss.

### What the model chases

The model chases that number and nothing else. If the loss misses what matters, so does the model.

Most of the bakery's messages are about delivery. Mark every miss the same, and the few allergy questions barely move the average. So teams weight the loss: missing an allergy question counts far more than missing a delivery one.

Now the bakery knows how bad its model is. But one number cannot say which of a hundred thousand dials to turn, or which way.

## Walking downhill

The kitchen runs out of use here, so picture a landscape instead. Every possible setting of the dials is a spot on it, and the height is the loss. Training wants the lowest valley.

But nobody can see the whole landscape. It is like a hiker in thick fog, who can still feel which way the ground tilts underfoot. So they take a small step downhill, feel again, and step again.

### The gradient

For the model, that tilt is the **gradient**. For every weight, it says which way, and how steeply, the loss changes as that weight moves. **Descent** is the walk: nudge every weight a little downhill. Together, that is **gradient descent**.

### One weight, in code

Try it on one weight: the walnut weight from our neuron. Say its loss is a valley, lowest at 3: the weight minus 3, squared. Start the weight at 0, where the loss is 9.

Each step moves the weight by a fraction of the slope. That fraction is called the **learning rate**, and here it is a quarter. Four times over, find the slope (twice the distance from 3), then step downhill by the learning rate times the slope.

```
let weight = 0;
const rate = 0.25;
for (let i = 0; i Enter fullscreen mode Exit fullscreen mode

It prints the loss after each step:

```
2.25
0.56
0.14
0.04
```

   Enter fullscreen mode Exit fullscreen mode

The loss falls from 9 to 2.25, then 0.56, 0.14 and 0.04, and the weight closes in on 3. Near the bottom the slope is gentler, so the steps shrink on their own.

Now change only the learning rate:

RateLoss after each of four stepsWhat happens

0.252.25, 0.56, 0.14, 0.04Closes in on the bottom

1.112.96, 18.66, 26.87, 38.70Leaps over the valley, the loss climbs

0.018.64, 8.30, 7.97, 7.66Crawls, still far from the bottom

Too big and the weight overshoots. Too small and it barely moves. Picking the learning rate is one of the first things a team tunes.

### Real models

A real model takes that step for every weight at once, all hundred thousand of them. Measuring the slope on every message for every step would be slow, so each step usually uses a small **batch**, say thirty-two messages. That is called **mini-batch stochastic gradient descent**. Stochastic just means random, as each batch is picked at random.

One pass through every labelled message is called an **epoch**, and training usually runs many.

A real loss landscape also has many dips, so the walk finds a low point, not always the lowest. In practice, a good low point is usually enough.

The one weight had a slope anyone could work out. With a hundred thousand, how does the model find the slope for every one?

## Sharing the blame

Back in the kitchen, a cake comes out wrong, and the complaint reaches the icing station first, the last to touch it. It works out its own share, then passes the complaint back to the baker, scaled by how much the baker's work shaped its own. Nobody has to bake a fresh cake for every dial to find out. One complaint, passed back once, reaches every station.

In a network, that is **backpropagation**, short for the backward propagation of errors: each weight's share of the blame, worked out from the answer back. Each share is a slope, which way and how much the loss moves when that weight moves. Together, they are the gradient that gradient descent needs.

### Forwards

To see it, shrink the network to two weights. The message has the word walnut, so that input is 1. A weight of 0.5 carries it to a nut neuron, and a weight of 0.4 carries that on to the answer.

Forwards, the nut neuron gets 0.5, and the answer comes out at 0.2. It should be 1, so it misses by 0.8, and the loss, the squared miss, is 0.64.

### Backwards

Now go backwards, starting from what the forward pass gave: the nut neuron's 0.5, the answer's 0.2, and the 0.4 weight between them.

- The blame starts at the answer as twice the miss, because of the squaring: -1.6.
- The last weight's share is that blame times what flowed through it, the nut neuron's 0.5: -0.8.
- The blame passes back to the nut neuron, times the 0.4 weight that joins them: -0.64. That is the complaint going back down the line.
- The first weight's share is that blame times its input, the walnut's 1: -0.64.

Both shares are negative, so raising either weight lowers the loss.

### Then one step

Backpropagation only finds the blame. Gradient descent then steps each weight against it. With a learning rate of a quarter, the weights grow to 0.66 and 0.6, and the loss drops from 0.64 to 0.36 in one step.

### Why backwards

The obvious way to find each share is to nudge a weight, run the network again, and see whether the loss fell. With millions of weights, that is millions of runs for one step. Going back, each layer reuses the blame already worked out for the layer after it, so one trip back gives every weight its share. In calculus, that is the chain rule.

The idea was made famous in 1986, in a paper by David Rumelhart, Geoffrey Hinton and Ronald Williams, and it still trains almost every neural network today.

### Fading blame

There is a catch in going back through many layers: at every layer, the blame is multiplied again. An older bend, called the **sigmoid**, passes back a quarter of the blame at most. Through ten layers, a quarter of a quarter of a quarter, ten times over, leaves less than a millionth for the first layer.

So the first layers barely learn. That is called the **vanishing gradient**, and it is a big part of why deep networks were so hard to train for so long. Two fixes changed that:

- **The ReLU bend** from earlier passes the blame back whole, wherever its neuron was switched on.
- **Shortcut connections** add each layer's input straight to its output, so blame can skip back past layers to the early ones.

Now the blame reaches every weight, and the model can learn. But a model can learn too much, as well as too little.

## Learning, not memorising

Say the bakery trains on five hundred labelled messages. That is the model's practice test. But its real job is new messages. So the team keeps a hundred labelled ones back, never trains on them, and scores the model on those. They are called a **validation set**.

The model can fail that check in two opposite ways.

### Underfitting

Underfitting is the student who did not learn enough. Make the model too simple, or stop training too soon, and all it picks up is: if a message mentions nuts, it is about allergies. So a message asking to swap the nuts for raisins on an order gets sorted as allergy. It gets about sixty percent of its practice messages right, and on new messages, about the same. Low on both: it never found the pattern.

### Overfitting

Overfitting is the student who memorised the practice test. Make the model big and train it too long, and it learns the five hundred messages themselves, not the pattern. By chance, most of the allergy messages ended with "thanks". So the model learns that too: thanks means allergy.

Now it gets every practice message right, which looks like a win, but it is a warning. A new message asks, "When does my order arrive, thanks," and it is sorted as allergy. On new messages, the model scores only seventy-nine percent.

### Two scores

Watch both scores as training goes on:

RoundPractice messagesNew messagesVerdict

1about 55 percentabout 55 percentUnderfitting

20about 90 percentabout 90 percentFound the pattern

100100 percent79 percentOverfitting

That growing gap at the end is overfitting. The two scores side by side tell you which problem you have, and each needs a different cure:

- **Underfitting needs more:** a bigger model, or more training.
- **Overfitting needs less memorising:** more varied messages, stopping where new messages scored best, or **regularisation**, a penalty in the loss for being too complex.

### One more set

Choosing when to stop used the validation messages, so the team has quietly tuned the model to them too. So a third set, the **test set**, is locked away until the very end and used once, for an honest score on messages nothing was ever tuned to.

## Putting it together

Here is the assistant's whole training, start to finish.

- It begins as a hundred thousand random weights.
- A small batch of labelled messages comes in, the walnut loaf among them. Each passes forward through the layers, neuron by neuron, and comes out as a guess, at first a poor one.
- The loss function scores every miss and averages them into one number.
- Backpropagation carries the blame from the answer back through every layer, giving each weight its share.
- Gradient descent steps every weight a little downhill, by the learning rate.
- Then the next batch, and the next, epoch after epoch, while the validation score is watched.
- Training stops where that score was best, and the test set gives the final, honest score.

The core of this loop, guess, score, share the blame, step, trains a spam filter, a photo search, and the largest language models too. The tools around it change, but the loop is what stays true.

### A few things people get wrong

- **A neural network does not work like a brain.** It was loosely inspired by one, but inside, it is multiplying and adding.
- **Nobody sets its weights.** Engineers choose the shape, the loss and the learning rate, and training finds the weights.
- **A perfect score on practice examples is not good news.** It is often the first sign of memorising.

## Back to the bakery

So, the question we started with. Nobody set the walnut weight to 3. It started random, and the blame from thousands of misses walked it there, a small step at a time. Now the walnut loaf question comes back ninety percent allergy, and so does a message about pecans it never saw.

A machine learns by guessing, scoring how wrong it was, sharing the blame back through every layer, and stepping every weight a little downhill, again and again. And it has only learned if it gets right the messages it never saw.

That covers how the numbers get their values. The next article in the series opens up a large language model: how text is cut into tokens, how attention lets each word look at the others, and how transformers put it together.

## Watch the full episode

This article comes from an episode of the How AI Actually Works series from Rodgers Labs. The episode walks through the same ideas step by step: [https://youtu.be/b-mDEwDPj4M](https://youtu.be/b-mDEwDPj4M)

The whole series, in order, is in this playlist: [https://www.youtube.com/playlist?list=PLLENvZ6l1OfY](https://www.youtube.com/playlist?list=PLLENvZ6l1OfY)

Further reading:

- [Linear regression: Gradient descent, Machine Learning Crash Course, Google for Developers](https://developers.google.com/machine-learning/crash-course/linear-regression/gradient-descent)
- [Neural networks: Training using backpropagation, Machine Learning Crash Course, Google for Developers](https://developers.google.com/machine-learning/crash-course/neural-networks/backpropagation)
- [Overfitting, Machine Learning Crash Course, Google for Developers](https://developers.google.com/machine-learning/crash-course/overfitting/overfitting)
- [Learning representations by back-propagating errors, Nature](https://www.nature.com/articles/323533a0)
- [Deep Residual Learning for Image Recognition, He, Zhang, Ren and Sun, arXiv](https://arxiv.org/abs/1512.03385)

---
原文链接：https://dev.to/rodgerslabs/how-machines-learn-neural-networks-gradient-descent-and-backpropagation-explained-1dn1
