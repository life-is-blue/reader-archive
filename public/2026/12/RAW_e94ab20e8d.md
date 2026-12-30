---
id: "RAW_e94ab20e8d"
title: "折间偏移表：在交叉验证中如何拟合缩放器"
url: "https://dev.to/devlab_1905/the-fold-shift-table-where-you-fit-a-scaler-inside-cross-validation-393k"
source: "DEV Community: machinelearning"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-13T13:58:31.000Z"
score: 84
read_time_min: 6
---

# 折间偏移表：在交叉验证中如何拟合缩放器

> 本文通过一个可手工核算的算术示例，演示了在交叉验证前对全体数据拟合缩放器（而不是在每一折内分别拟合）会如何造成信息泄漏，并以不均匀的方式改变验证集取值，从而扭曲模型选择。

## 核心要点

- **在交叉验证前全局拟合缩放器，会将验证折的信息泄漏到训练过程中。**：scikit-learn 的常见陷阱文档建议「先划分数据，再在训练数据上拟合预处理步骤」。应用于 K 折交叉验证时，这意味着缩放器必须仅使用每折的训练行重新拟合；一次全局拟合会让验证行影响学到的中心值和尺度。
- **泄漏会以非恒定幅度改变标准化值，具体取决于各折的统计量。**：在示例中，偏移幅度从 +1.67 到 −1.67 不等。第 2 折的均值与全局表格相同，但标准差更大，因此远离中心的数值会进一步扩大——这证明泄漏并非只是将数值压向全局均值。
- **只需改变一个数值，就可能让验证行标准化输入的正负号翻转。**：将第 2 行的 12 改为 16 后，全局均值变为 15.67。按逐折拟合时，验证值 16 的标准化结果为 −0.45；按全局拟合时则为 +0.11。因此，模型收到的方向相反的信号取决于拟合位置。
- **5 种常见失误可能掩盖或误判这种泄漏。**：只检查一折或只看均值，会遗漏由离散程度造成的偏移；混用 n 与 n−1 作为分母，会产生类似泄漏的效果；当各折统计量恰好与全局统计量一致时，可能出现零偏移；推理时重新拟合会重现问题；不同折中存在重复行，则需要单独检查分组与重复情况。
- **算术示例展示了泄漏机制，但无法量化它对已报告模型分数的影响。**：要判断这些偏移是否改变了报告的指标，需要在相同折、模型和随机种子的条件下，对两种拟合位置进行受控的重新运行；本文并未进行这项实验。真正留出的测试集不会受到这种折内拟合泄漏的污染。

## 正文

Fitting a scaler before splitting rows is a well-known mistake. The same mistake hides inside cross-validation when the scaler is fitted once on the full training table and each validation fold then inherits statistics it should not have seen. This article uses a small table to show how far a validation row's standardized value moves when the fit position is wrong. The data are hypothetical, the arithmetic is hand-checkable, and no code was executed.

## The documented rule

The scikit-learn pitfalls note says: "Learning preprocessing parameters or selecting features using the held-out data leaks information about that set." It then prescribes: "Split first, fit preprocessing on training data, and apply that fitted transformation to the test set" ([https://scikit-learn.org/stable/common_pitfalls.html](https://scikit-learn.org/stable/common_pitfalls.html)).

That statement is about held-out data generally. Applying it to a validation fold inside K-fold cross-validation is a direct reading of the same split-first rule, not a separate claim in the document. The narrow question here is: where does the fit step sit relative to the fold boundary?

## Scope and assumptions

This is a scoped check, not a library audit. It looks at one numeric column and one stateful transform: standardization. There is no model, no accuracy comparison, and no feature selection. Only the fit position varies; the fold assignment, row order, and arithmetic stay fixed.

All arithmetic assumes standardization subtracts the column mean and divides by the population standard deviation (divide by n). If a pipeline divides by n−1, every standardized value changes and must be recomputed; the shift reasoning still applies by the same rule. The six values are invented for this example.

## Worked example

Step 1 — data and folds. Six hypothetical values: 10, 12, 14, 16, 18, 20. No shuffle. Folds are contiguous pairs: fold 1 validates rows 1–2 and trains on rows 3–6; fold 2 validates rows 3–4 and trains on rows 1–2 and 5–6; fold 3 validates rows 5–6 and trains on rows 1–4.

Step 2 — global fit, the leaky baseline. Across all six rows: mean = 15; variance = 70/6 = 11.6667; population standard deviation = 3.4157.

Step 3 — per-fold fit. For each fold, recompute mean and population standard deviation from that fold's four training rows only.

Step 4 — apply both fit positions to each validation row. The table has six cases, two per fold. The shift column is leaky minus correct.

FoldValidation rowFold-train mean / sdCorrect valueLeaky valueShift

11017 / 2.2361(10−17)/2.2361 = −3.1305(10−15)/3.4157 = −1.4639+1.6666

11217 / 2.2361−2.2361−0.8783+1.3578

21415 / 4.1231−0.2425−0.2928−0.0503

21615 / 4.1231+0.2425+0.2928+0.0503

31813 / 2.2361+2.2361+0.8783−1.3578

32013 / 2.2361+3.1305+1.4639−1.6666

All values above are calculated expectations, not observations from a run.

## What the table shows

The leak is not a constant offset, and it does not always compress standardized values toward the global mean. In fold 2, the fold-training mean happens to equal the global mean (15), but the fold-training standard deviation (4.1231) is larger than the global one (3.4157). The leaky values for rows 14 and 16 are −0.2928 and +0.2928, while the correct values are −0.2425 and +0.2425. The magnitudes expand away from 15; the shift is small but nonzero.

Folds 1 and 3 are mirror images: same training spread (sd 2.2361), means 17 and 13 sitting symmetrically around 15, shifts of equal magnitude and opposite sign. A check that inspected only fold 2, or only the fold means, could easily miss those larger mirror shifts.

The practical consequence: the leak can change both the center and the scale that a validation row sees. Its size depends on the gap between the fold-training center and the global center, and on the ratio of the fold-training spread to the global spread. It is not a subtraction you can undo with one constant.

## Counterexample: one input changed

Change one value — row 2 from 12 to 16 — and hold the fold assignment and the rest of the arithmetic fixed. Fold 1 now validates {10, 16} against training rows {14, 16, 18, 20} (mean 17, sd 2.2361). The global table is now 10, 16, 14, 16, 18, 20: mean = 94/6 = 15.6667; variance = 59.3333/6 = 9.8889; population sd = 3.1447.

The counterexample table has two cases.

Validation rowCorrect valueLeaky valueShift

10(10−17)/2.2361 = −3.1305(10−15.6667)/3.1447 = −1.8020+1.3285

16(16−17)/2.2361 = −0.4472(16−15.6667)/3.1447 = +0.1060+0.5532

The changed row (16) moves from below its fold-training mean to above the global mean. Under the per-fold fit the model receives a negative standardized input; under the global fit it receives a positive one. This table recomputes only fold 1; it does not claim the other folds stay fixed.

## Observation-based test (not run)

Here are five check steps for one column. They are proposed observations, not a report of an executed test.

- Fix the row IDs for each fold before fitting anything.
- Record the rows used to fit each stateful transform. For a standardization step, also record the learned center and scale.
- Compute the fold-training mean and population standard deviation by hand from those row IDs.
- Compare the learned center and scale for the fold with the hand-computed values. Expected under the split-first rule: they match the fold-training rows, not all rows. In the example, fold 1 should use 17 and 2.2361, not 15 and 3.4157.
- Apply the fitted transform to the validation rows and compare with the correct column in the table. A nonzero shift shows that the fit position changes the value the model sees. A zero shift does not prove the transform is stateless; balanced folds can make fold statistics equal global statistics. To test statelessness separately, inspect the transform's definition; if it has learned parameters, vary one row inside the fit set and see whether those parameters change.

If the learned center equals the all-rows mean rather than the fold-training mean, the fit position is wrong. If transformed validation values match the leaky column, the global fit was used; if they match the correct column, the per-fold fit was used. If they match neither, check the arithmetic and the sample-versus-population convention before drawing a conclusion.

## Five failure modes

- Single-fold or mean-only inspection. Fold 2 has the same mean as the global table but still shifts because its spread differs; checking one fold or one statistic can miss that.
- Sample versus population spread. Mixing n and n−1 across comparisons can look like leakage but is arithmetic drift.
- Zero shift read as statelessness. An all-zero column can occur when fold statistics coincide with global statistics; it does not by itself identify a row-wise transform.
- Refit at inference. A deployment pipeline that refits a scaler on incoming rows repeats the same data-dependence problem after deployment; no fold is involved, but the fit-position rule is analogous.
- Duplicate rows across folds. The shift table measures parameter reuse, not row duplication; identical rows in train and validation require a separate group or duplicate check.

## What the arithmetic cannot settle

Whether these shifts change a reported score is unknown from the table alone. Settling it would require a controlled rerun: same folds, same model, same seed schedule, both fit positions, and the score difference reported with variance across seeds. That experiment was not run here, and no accuracy claim is made.

## When this check does not apply

A genuinely held-out test set that was never used for any fit is not contaminated by this particular fold-fit leak, even if the cross-validation number used for model selection was inflated. The leak can damage the selection signal; it does not retroactively change an untouched holdout. For a truly row-wise stateless transform, the shift table is zero by construction and the check is unnecessary.

AI assistance was used to draft this article. No code was executed; all numeric values are hand-checkable arithmetic on invented data. A human should verify the claims, the arithmetic, and DEV's current AI-content policy before publishing.

This article was created with AI assistance.

---
原文链接：https://dev.to/devlab_1905/the-fold-shift-table-where-you-fit-a-scaler-inside-cross-validation-393k
