---
id: "RAW_85bfcf97f3"
title: "react-native-learnkit v1 今日发布：在 React Native 中运行 scikit-learn 模型，输出与 Python 一致"
url: "https://dev.to/benjamin_rose/react-native-learnkit-v1-dropped-today-scikit-learn-models-in-react-native-with-the-same-outputs-293g"
source: "DEV Community: machinelearning"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-21T00:54:22.000Z"
score: 90
read_time_min: 6
---

# react-native-learnkit v1 今日发布：在 React Native 中运行 scikit-learn 模型，输出与 Python 一致

> 项目作者发布 react-native-learnkit v1，在 React Native 设备端运行已训练的 scikit-learn 流水线。作者在示例中记录了预处理逐位一致和预测的数值容差，并指出依赖 BLAS 或迭代求解器的模型有单独的容差边界。

## 核心要点

- **react-native-learnkit 可在 React Native 中于设备端推理 scikit-learn 模型，输出与 Python 一致。**：该库可将训练完成的流水线导出为 JSON 或二进制文件，并通过 C++ 运行时精确复现 scikit-learn 的算术运算；在可行时实现逐位一致，否则将相对误差控制在 1e-9 以内。
- **与 ONNX 转换相比，该方案在数值准确性和应用体积方面表现更优。**：ONNX Runtime 与 scikit-learn 的概率结果最多相差 0.015，且会增加 36.3MB 原生代码；learnkit 仅占用 2.0MB 原生代码，预测耗时为微秒级，同时能得到一致的结果。
- **支持 196 个 scikit-learn 估算器，以及 XGBoost、LightGBM 和 CatBoost，并能处理完整的流水线预处理流程。**：该库支持 ColumnTransformer、缺失值填补器、缩放器、编码器、TF-IDF 等预处理步骤；输入数据按特征名称组织为普通对象，并支持类别、文本和缺失值。
- **提供同步与异步 API，适用于不同场景。**：同步调用可在 JS 线程上以微秒级耗时完成实时评分；异步方法则通过原生线程池处理批量任务，支持在输入或滚动时实时预测。

## 正文

Your team has a model. It predicts churn, or flags fraud, or ranks a feed, or routes support messages, and it was trained in scikit-learn because that is where most tabular machine learning lives. Now the app wants that prediction: while the user types, while they scroll, on a plane with no signal.

react-native-learnkit 1.0 came out today. You export the fitted pipeline in Python, import the file in a React Native app, and score rows on the device, with scikit-learn's outputs. This post is about why that last part is harder than it sounds, and how the library does it.

## The two usual routes

**Call a server.** Keep the pickled model behind an API and send each row over the network. Nothing to convert, and the answers are exactly scikit-learn's. But every prediction costs a round trip, nothing works offline, and anything you'd want to score on every keystroke or frame is off the table.

**Convert to ONNX.** Turn the pipeline into an ONNX graph with skl2onnx and run it with onnxruntime-react-native. It runs on the device, but two things come with it:

- **Different answers.** ONNX Runtime computes in float32, where scikit-learn uses float64. On a ColumnTransformer and random forest churn pipeline, its probabilities differ from scikit-learn's by up to 0.015, and on a Pixel 7, 971 of 1,000 test rows differ by more than 1e-9. Near a decision threshold, that changes the prediction.
- **Size.** ONNX Runtime adds 36.3 MB of native code on arm64.

## The approach: repeat the arithmetic

react-native-learnkit takes a third route. An exporter reads the fitted objects in Python and writes their parameters to a file. A C++ runtime with no dependencies reads that file inside the app and does what scikit-learn does, operation for operation.

In Python:

```
from learnkit_export import export

pipeline = make_pipeline(
    ColumnTransformer([
        ("category", OneHotEncoder(handle_unknown="ignore"), ["plan", "device"]),
        ("number", make_pipeline(SimpleImputer(), StandardScaler()),
         ["tenure_months", "monthly_spend", "support_tickets"]),
    ]),
    RandomForestClassifier(n_estimators=100),
).fit(X_train, y_train)

export(pipeline, "churn.lk.json", sample=X_test[:50])
```

   Enter fullscreen mode Exit fullscreen mode

In the app:

```
import { Text } from 'react-native';
import { useModel, type Row } from 'react-native-learnkit';
import churnFile from './churn.lk.json';

function ChurnBadge({ subscriber }: { subscriber: Row }) {
  const { model } = useModel(churnFile);
  if (!model) return null;
  const [pChurn] = model.predictProbaOne(subscriber);
  return {Math.round(pChurn * 100)}% likely to churn;
}
```

   Enter fullscreen mode Exit fullscreen mode

Rows are plain objects keyed by the column names you trained on: strings for categories, `null` for a missing value, which the pipeline's imputer fills just as it does in Python. The whole pipeline comes along: ColumnTransformer, imputers, scalers, encoders, TF-IDF and the rest.

The exporter never pickles anything, and the runtime reads only plain numbers and strings. A model ships as JSON you import like any other file, or as a binary `.lkb` file for large ensembles: a 400-tree forest of 2.2 million nodes loads in 69 ms instead of 283 ms on a Mac, and a 75-tree forest from a 6.4 MB binary file loads in 42 ms on a Pixel 7.

## Keeping parity

"Same outputs" is a promise with rules behind it:

- **The same operations, in the same order.** A scaler computes `x -= mean; x /= scale`, not a multiply by the reciprocal. The C++ is compiled with fused multiply-add turned off, because a fused operation rounds differently.
- **numpy's summation order.** Where scikit-learn sums with `np.sum`, the runtime uses numpy's pairwise order, not a plain loop.
- **float32 only where scikit-learn uses it.** Trees see float32 input because scikit-learn casts to float32 before it walks them. XGBoost's arithmetic runs in float32 as XGBoost does it, and LightGBM's in double.
- **Text the way Python reads it.** `str.lower()` and the default token pattern depend on Python's Unicode version, so the text vectorizers carry tables for Python 3.10 to 3.14.
- **Threads split by rows.** A row gives the same bits alone, in a batch or in an async call.

Transforms match bit for bit, and predictions within 1e-9 relative. A few families can't be exact. Models that go through BLAS, like PCA and k-means, depend on the BLAS library's summation order, and iterative solvers like NMF stop at their own tolerance. Those match within a stated tolerance instead, and the docs give it.

It's tested on every change:

- parity fixtures for every supported estimator, against scikit-learn 1.6 to 1.10;
- files written by every released version of the exporter, which must keep loading;
- a fuzzed loader, because a model may come from a download.

When the exporter meets something the runtime can't reproduce, it raises `UnsupportedStepError` naming the step and the reason. It never writes a file that would give different answers.

The `sample=` rows go into the file with scikit-learn's outputs for them. On the phone, `model.selfTest()` scores them again and compares, so you can check on a real device, in a release build, that it matches your notebook.

## The numbers

The same churn pipeline, through learnkit and through onnxruntime-react-native, in release builds:

react-native-learnkitONNX Runtime

Matches scikit-learnidenticaloff by up to 0.015

One prediction, Pixel 75.8 µs589 µs

One prediction, iPhone 171.7 µs49 µs

Native code on arm642.0 MB36.3 MB

A sync call takes microseconds on the JS thread, so live scoring as the user types is no problem. For big batches, every method has an `*Async` version that runs on a native thread pool and leaves the JS thread free.

## What runs

- 196 of the 209 estimators scikit-learn lists, from linear models and trees to SVMs, naive Bayes, neighbours, Gaussian processes, MLPs, clustering and decomposition. The other 13 have nothing to predict for new rows (TSNE and DBSCAN, for example), and the docs list each with its reason.
- XGBoost, LightGBM and CatBoost models.
- iOS, Android and the web: the same C++ is built to WebAssembly for react-native-web.
- Expo apps, in a development build.
- Worklets: score a gesture on the UI thread, or camera frames in a VisionCamera frame processor, without a trip back to JavaScript.

It doesn't train on the device, and it doesn't run neural networks beyond scikit-learn's own MLPs. For those, ONNX and ExecuTorch are the right tools.

## What 1.0 means

1.0 is a promise about change. The API and the error codes follow semantic versioning. Every model file any release has written keeps loading in later releases, and a test holds each release's files to that. Parity is part of the contract, not a best effort.

## Try it

```
npm install react-native-learnkit
pip install learnkit-export
```

   Enter fullscreen mode Exit fullscreen mode

The quick start takes you from a fitted pipeline to a prediction on the phone in five steps:

- Docs: [https://benjaminharringtonrose.github.io/react-native-learnkit/](https://benjaminharringtonrose.github.io/react-native-learnkit/)
- Repo: [https://github.com/benjaminharringtonrose/react-native-learnkit](https://github.com/benjaminharringtonrose/react-native-learnkit)

## benjaminharringtonrose / react-native-learnkit

### On-device inference for React Native of models trained with scikit-learn, preprocessing included, in C++ over JSI.

[https://github.com/benjaminharringtonrose/react-native-learnkit/.github/hero.jpg](https://github.com/benjaminharringtonrose/react-native-learnkit/.github/hero.jpg)

Run fitted scikit-learn models and pipelines inside React Native apps, on the device, with the same outputs as Python. Every scikit-learn estimator that can work on new data is supported: 196 of the 209 in scikit-learn 1.10 plus XGBoost, LightGBM and CatBoost.

- **React Native first.** A pure C++ TurboModule over JSI, for the New Architecture. Autolinks on iOS and Android; works in Expo development builds and, as WebAssembly, on react-native-web.
- **Same numbers as Python.** Every supported model is checked against scikit-learn 1.6 to 1.10 in CI, bit for bit wherever scikit-learn's own arithmetic allows, and `selfTest()` checks a model on the device.
- **The whole pipeline comes along.** Preprocessing, feature selection text vectorizers, `ColumnTransformer`, `FeatureUnion`, grid searches and nested ensembles run on the device exactly as they were fitted. Rows are plain objects keyed by feature name, category strings and text included.
- **Off the JS thread.** Every method…

[View on GitHub](https://github.com/benjaminharringtonrose/react-native-learnkit)

If you ship scikit-learn models and a React Native app, I'd love to hear how it goes, and which estimators or features you'd want next. And if you like what I'm doing, a star on the repo means a lot.

---
原文链接：https://dev.to/benjamin_rose/react-native-learnkit-v1-dropped-today-scikit-learn-models-in-react-native-with-the-same-outputs-293g
