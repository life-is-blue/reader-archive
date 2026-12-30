---
id: "RAW_f7c1730eb2"
title: "SonoForge：由心脏科医生打造的开源超声心动图平台"
url: "https://dev.to/areatu/sonoforge-an-open-source-echocardiography-platform-built-by-a-cardiologist-425d"
source: "DEV Community: machinelearning"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-20T05:19:01.000Z"
score: 90
read_time_min: 5
---

# SonoForge：由心脏科医生打造的开源超声心动图平台

> 一位心脏科医生创建了 SonoForge，这是一个开源桌面超声心动图平台，支持查看、测量、生成报告和 AI 辅助，同时保护隐私。

## 核心要点

- **SonoForge 是一款由心脏科医生打造的开源超声心动图桌面平台。**：它提供查看、测量、生成报告和 AI 辅助功能，同时保护隐私，弥补现有 DICOM 查看器的不足。
- **平台支持 DICOM、MP4、JPEG 和 PACS 集成，并内置测量工具和正常范围参考。**：临床医生可以直接在本地设备上进行常规超声心动图测量，并生成结构化报告。
- **AI 辅助功能包括自动切面识别，以及使用本地运行的 ONNX 模型一键计算双平面 EF。**：模型为可选项，经过 SHA-256 校验；在将结果纳入报告前，用户还须确认，从而在保护隐私的同时实现自动化。
- **作者邀请社区协助提供未标注的 DICOM 片段、测试 UI 和标注轮廓，并计划在未来加入应变和负荷超声心动图功能。**：社区参与将有助于扩大数据多样性、提升跨平台可靠性，并加快高级功能的验证。

## 正文

**TL;DR:** I'm a cardiologist. I built SonoForge, a free, open-source desktop workstation for echocardiography, and I use it every working day. It works well on the scanners I have access to. For everything else I'm blind, and that's where I'm looking for people: unlabelled ultrasound clips from other vendors, UI testing on other machines, and conversations with anyone who finds the idea useful.

👉 **GitHub:** [github.com/areatu/SonoForge](https://github.com/areatu/SonoForge) · **Download:** [latest release](https://github.com/areatu/SonoForge/releases/latest)

## Who's writing this

I do echocardiograms for a living, 5–8 studies a day. For the past few months the measurements and reports for those studies have been done in software I wrote myself.

This is not a launch post. I'm not selling anything, and there's no company behind the project. I'm looking for a few people where medicine and software overlap: clinicians who code, developers working in healthcare, and ML people curious about ultrasound. If the ideas below are useful to you, I'd like to hear from you.

## Why build yet another DICOM viewer?

Because none of the tools I had fit how I actually work:

- **Vendor workstations** are tied to one scanner, one licence and one room.
- **General DICOM viewers** like Weasis, OHIF and Horos are excellent at *viewing*. But they don't know what LVEDV in A4C is, which ASE normal range applies, or what goes into an echo report.
- **I wanted something simple:** open a folder or pull a study from Orthanc, measure, get a report, and have nothing leave my computer.

So I started building it in the evenings. SonoForge is the result.

[https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Farticles%2Fzx522k960y906f8xcaf0.png](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Farticles%2Fzx522k960y906f8xcaf0.png)

## What it does today

- **Viewing:** cine playback, study tabs, gallery, side-by-side comparison. It reads DICOM, MP4 and JPEG from a local folder, or loads studies from PACS (Orthanc/DICOMweb, DIMSE).
- **Measurements:** linear calipers, Simpson biplane, M-mode, Doppler velocities and VTI, calculators. Normal ranges are based on ASE guidelines.
- **Reports:** an echo report with norms highlighted, a phrase library, and export to PDF, CSV and JSON.
- **Assistive ML:** auto view recognition (A4C, A2C, A3C, PLAX, PSAX) and one-click biplane auto-EF. The models are ONNX and run on the CPU.
- Downloading them is optional, and each file is checked against its SHA-256.
- Every automatic contour has to be confirmed before it reaches the report.

- **Privacy by default:** no cloud, no telemetry;
- saved measurements are encrypted at rest (AES-256-GCM, key in the OS keychain);
- de-identified export includes a DICOM PS3.15 "dataset transfer" profile.

[https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Farticles%2Fq3j8tf780kzt15r5qahl.png](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto%2Cformat=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Farticles%2Fq3j8tf780kzt15r5qahl.png)

**Still in development:** myocardial strain and myocardial work, stress echo, semi-automatic carotid IMT, and paediatric and fetal Z-scores. They stay hidden in release builds until there's enough data to validate and calibrate them, which brings me to the point of this post.

## How it's built

- **Python 3.11+**, **PySide6 (Qt)**, **pydicom**, **NumPy/SciPy**, **ONNX Runtime**.
- **A Qt-free domain layer.** Measurement maths, calibration and cardiac-phase logic don't import Qt, so they're tested headless on every pull request. CI ratchets enforce layer direction, function length, class size and strict mypy, which keeps a one-person codebase from rotting.
- **Releases:** installers for Windows, macOS (Apple Silicon) and Linux (.deb);
- GPG-signed checksums, SBOMs and build-provenance attestations.

- **Licence:** GPL-3.0; archived on Zenodo with a DOI.

## The engineering problems I'd most like to discuss

### 1. Every vendor writes DICOM a little differently

Physical calibration lives in `SequenceOfUltrasoundRegions`. Each region (2D sector, Doppler strip, M-mode) has its own mm-per-pixel or cm/s-per-pixel, plus a baseline. In theory that's enough. In practice I've checked Doppler calibration on files from four or five scanner models, and one of them needed an extra calibration step before velocities came out right. Every new scanner can bring a new surprise, and I simply don't have access to most of them.

### 2. The patient's name is burned into the pixels

Cleaning DICOM tags isn't enough. Most scanners print the name, ID and date in a banner at the top of the image. SonoForge masks that area per vendor:

- **Samsung:** top ~12% of the frame, ~14% on portrait 1080×1920 screens;
- **Philips and GE:** the banner sits outside the image region;
- **Unknown vendor:** 10% by default.

With masking on, I haven't seen identifying text survive an export. But "I haven't seen" rests on a handful of vendors.

### 3. Labelled frames are useless for training

You'd think a hospital archive full of measured studies would be a goldmine. It isn't. Once someone measures on the scanner, the calipers and contours are burned into the image. A segmentation model trained on that learns to find the yellow dots, not the endocardium. I need **raw, unmeasured clips**, and I label them myself.

### 4. A small, honest validation set

The view classifier reaches top-1 accuracy of 0.95 on 63 held-out clips from my own corpus. That sounds good until you see the details: A3C recall is 0.5, and performance on other vendors is simply unknown.

### 5. What I trust, and what I don't claim

- **Daily use:** linear and contour measurements have matched the scanner in my daily use (5–8 studies a day for at least four months).
- **Doppler:** calibration has been checked on four or five scanner models.
- **No clinical claims:** I'm not asking anyone to validate measurements clinically. SonoForge is a research and teaching tool, **not a certified medical device**.

## Where I need help

### 1. Unlabelled DICOM clips from scanners I don't have

**Vendors:** GE, Philips, Siemens, Canon, Mindray, Esaote, SonoScape, anything except Samsung.

**What's useful:**

- standard views: A4C, A2C, A3C, PLAX, PSAX; RV-focused A4C is especially scarce;
- good image quality;
- **no measurements or contours burned in**;
- de-identified;
- even 5–20 clips from one scanner make a difference.

**Before sending anything:**

- Please read [Sharing DICOM without PHI](https://github.com/areatu/SonoForge/discussions/751) and **don't attach files anywhere public**.
- **Data policy:** raw clips stay private. They're never published or committed to git. Only trained weights and a model card with aggregate metrics are released, and you can ask for your clips to be deleted at any time.
- **Exporting with SonoForge:** use the PS3.15 profile and leave "burn measurements into frames" **off**.

**Can't share files at all?** Hospitals can run the model on their own data from a source checkout and send back only aggregate numbers. See [`docs/model_to_data.md`](https://github.com/areatu/SonoForge/blob/main/docs/model_to_data.md).

### 2. UI testing on your machine

Windows 11 snap layouts, resizing, keyboard-only navigation, HiDPI scaling, macOS, Linux. No medical knowledge needed. The checklist is in [#714](https://github.com/areatu/SonoForge/issues/714). Please report findings as separate issues with your OS, display scaling and resolution.

### 3. Contours, maybe

If you're a sonographer or cardiologist and would consider tracing LV, LA or RV contours on a few clips, let's talk. This is the slowest part of the work.

And if you just have an idea for a feature, there's a thread for that: [Feature ideas](https://github.com/areatu/SonoForge/discussions/753).

## Try it

- **Installers:** [latest release](https://github.com/areatu/SonoForge/releases/latest) for Windows (setup or portable), macOS (Apple Silicon) and Linux (.deb).
- **No DICOM at hand?** Five de-identified sample files from Samsung, Philips and GE scanners are in the [sample-data release](https://github.com/areatu/SonoForge/releases/tag/sample-data-v1) (CC BY 4.0).
- **Source:** [github.com/areatu/SonoForge](https://github.com/areatu/SonoForge)
- **Say hello:** [Welcome thread](https://github.com/areatu/SonoForge/discussions/750). English or Russian are both fine.

I'd love to hear how other people handle vendor DICOM quirks, burned-in PHI, or validating models on data you can't move. Comments here or in Discussions are both welcome.

---
原文链接：https://dev.to/areatu/sonoforge-an-open-source-echocardiography-platform-built-by-a-cardiologist-425d
