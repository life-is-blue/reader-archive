---
id: "RAW_04dd8da694"
title: "最佳本地 AI 图像放大器：SeedVR2、SUPIR、Upscayl 实测"
url: "https://dev.to/furkangozukara/best-local-ai-image-upscaler-seedvr2-supir-upscayl-tested-4p08"
source: "DEV Community: machinelearning"
category: "Artificial_Intelligence"
type: "ARTICLE"
published_at: "2026-12-23T12:30:08.000Z"
score: 90
read_time_min: 11
---

# 最佳本地 AI 图像放大器：SeedVR2、SUPIR、Upscayl 实测

> 本文比较了多款本地 AI 图像放大器，并针对不同图像类型推荐了最佳工具。

## 核心要点

- **SeedVR2 7B Int8（ComfyUI）在照片处理上视觉保真度最高，能保留面部、眼镜和精细细节。**：测试显示，它最接近原图外观；处理严重受损照片时 PSNR 为 24.69 dB，处理轻度受损照片时为 27.09 dB，每次放大 4 倍耗时约 2 秒。
- **4x‑UltraSharpV2 擅长在截图中保持文字和 UI 清晰。**：它能完整保留每个字母，截图裁剪区域的 PSNR 达到 29.26 dB，也是唯一不会模糊文字的放大器。
- **Upscayl 提供简单易用的桌面应用，处理照片和文字时效果都不错，但容易平滑细节。**：其标准模型运行耗时约 2.7 秒，显存占用约 2.3 GB，无需设置节点图即可满足日常使用需求。
- **SUPIR 适用于严重受损的图像，但可能会改变眼镜框等细节。**：它可以重新绘制眼镜并修改装饰细节，处理受损图片时效果更锐利，但偶尔会产生伪影，推理时间也更长（约 15 秒）。

## 正文

> Originally published on furkangozukara.com . Filter 88+ local AI apps, installers & GPU VRAM guides in the SECourses Local AI GPU & App Finder .

For photos, the best AI image upscaler to run locally in our tests was SeedVR2 7B Int8 in ComfyUI: it kept faces, glasses and carving closest to the original. For screenshots and text, 4x-UltraSharpV2 kept every letter, while SeedVR2 and SUPIR changed some.

We ran everything on one RTX 5090: two real photos and two screenshots, a small sample with no anime, line art or old scans. Once loaded, SeedVR2 7B took 2.05 seconds per 4x upscale to 2560 x 1920, SUPIR 15.04 seconds.

## Quick answer: which upscaler for which picture

Your picturePickWhat we saw

Small or JPEG-damaged photo, facesSeedVR2 7B Int8 (ComfyUI)Closest to the original on both photos

The same on an 8 GB cardSeedVR2 3B Int8, tiled VAE5,068 MiB peak at 2560 x 1920 under a 7 GiB cap (estimate)

Screenshots, UI, text4x-UltraSharpV2Every letter right

Easiest app, no node graphUpscayl, Upscayl Standard modelEvery word right; photos painted smooth

Badly damaged picture, any plausible detail welcomeSUPIRSharp, but redraws glasses and ornament

Evidence, measurements, recordsThe untouched originalUpscalers invent pixels; a plain resize also computes new ones

Jump to [the test results](#what-the-tests-showed), [the ComfyUI steps](#how-to-run-them-free-comfyui-and-upscayl), [Upscayl](#5-upscayl-the-simple-desktop-app), [speed](#speed-and-memory-on-an-rtx-5090) or [8 GB and 12 GB cards](#smaller-cards-8-gb-and-12-gb-estimated).

## What the tests showed

Each input came from a real original, so every output can be checked against the truth. Photo 1 (4624 x 3472, a man with glasses beside a carved column) became a 640 x 480 JPEG at quality 50 (heavy damage) and a 960 x 720 one at quality 90 (light damage), with Lanczos references at 2560 x 1920 and 3840 x 2880. Photo 2, a selfie, was shrunk to 480 x 640, blurred and given noise (reference 1920 x 2560). Two screenshot crops were halved and upscaled 2x (SUPIR's dark one to 1000 x 496).

[https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Farticles%2Faeemylqpr7jo79gkvje7.webp](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Farticles%2Faeemylqpr7jo79gkvje7.webp)

[https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Farticles%2Fe2udtyngaq2bmxfb3ug1.webp](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Farticles%2Fe2udtyngaq2bmxfb3ug1.webp)

- **SeedVR2 7B** stayed closest by eye on both photos and both damage levels.
- **SeedVR2 3B** came close at light damage and on photo 2 (with smoother skin), but changed parts of the carving at heavy damage.
- **SUPIR**, with its sample caption cleared, drew a different glasses frame on both photos and a doubled iris on photo 2.
- **Upscayl Standard, Real-ESRGAN x4plus and 4x-UltraSharpV2** smoothed skin and lost the carving at heavy damage. At light damage Upscayl and UltraSharpV2 kept part of the ornament, softened.

PSNR against the reference (whole image, 8-bit RGB, first run, settings as in the method below):

PSNR (dB)Photo 1, heavyPhoto 1, lightPhoto 2

Plain Lanczos resize27.2630.8427.15

Upscayl Standard25.0026.5628.86

Real-ESRGAN x4plus24.9326.5128.87

4x-UltraSharpV225.4928.3429.26

SeedVR2 3B23.5325.4126.22

SeedVR2 7B24.6927.0926.72

SUPIR24.0428.0626.25

Squared-error PSNR can favor blur over misplaced detail: the plain resize won on the JPEG photos and the smoother models on the noisy selfie, though all looked soft or painted. It cannot see whether a feature survived: UltraSharpV2 beat SeedVR2 7B on all three yet lost the carving at heavy damage. Lanczos computes new pixels too, so keep the untouched original for evidence and measurement.

## How to run them free: ComfyUI and Upscayl

### 1. Install or update ComfyUI

No ComfyUI yet: install [Comfy Desktop](https://docs.comfy.org/installation/desktop/install) (Windows 10 or later, macOS 13 on Apple silicon, Linux) or, on Windows, the [portable build](https://github.com/Comfy-Org/ComfyUI/blob/master/docs/installation.md#windows-portable) (NVIDIA, AMD and Intel builds; we tested NVIDIA only). The SeedVR2 templates need ComfyUI 0.28.0 or newer, the SUPIR workflow 0.44.0; we tested 0.49.3 from a git clone.

Comfy Desktop: click **Update** on the build's Overview tab, as the templates' notes say (not run by us).

Windows portable, in Command Prompt from the `ComfyUI_windows_portable` folder (or double-click the file inside `update`):

```
cd update
update_comfyui_stable.bat
```

   Enter fullscreen mode Exit fullscreen mode

It keeps a backup branch, moves to the newest release and installs changed requirements; the readme's `update_comfyui.bat` takes the newest development commit instead.

Git clone, inside the ComfyUI folder with the Python environment you start ComfyUI from active:

```
git pull
python -m pip install -r requirements.txt
```

   Enter fullscreen mode Exit fullscreen mode

Check: start ComfyUI, open **Templates** and search `SeedVR2`; the 3B and 7B Int8 templates should appear. If not, ComfyUI may be too old or missing its template package ([update guide](https://docs.comfy.org/installation/update_comfyui)): check its version, update and restart.

### 2. SeedVR2: one model file plus the VAE

- Open "Image Upscale: SeedVR2 7B Int8", or the 3B template for a card under 12 GB.
- Download [the 7B Int8 file](https://huggingface.co/Comfy-Org/SeedVR2/blob/main/diffusion_models/seedvr2_7b_int8_convrot.safetensors) (7.76 GiB) or [the 3B Int8 file](https://huggingface.co/Comfy-Org/SeedVR2/blob/main/diffusion_models/seedvr2_3b_int8_convrot.safetensors) (3.22 GiB) into `models/diffusion_models`, and [the VAE](https://huggingface.co/Comfy-Org/SeedVR2/blob/main/vae/seedvr2_ema_vae_fp16.safetensors) (0.47 GiB) into `models/vae`. Or run one block inside your install's `models` folder (Desktop keeps it in its shared folder), in Windows Command Prompt or PowerShell.

SeedVR2 7B Int8 and the VAE:

```
curl.exe -L --create-dirs -o diffusion_models\seedvr2_7b_int8_convrot.safetensors https://huggingface.co/Comfy-Org/SeedVR2/resolve/main/diffusion_models/seedvr2_7b_int8_convrot.safetensors
curl.exe -L --create-dirs -o vae\seedvr2_ema_vae_fp16.safetensors https://huggingface.co/Comfy-Org/SeedVR2/resolve/main/vae/seedvr2_ema_vae_fp16.safetensors
```

   Enter fullscreen mode Exit fullscreen mode

SeedVR2 3B Int8 and the same VAE:

```
curl.exe -L --create-dirs -o diffusion_models\seedvr2_3b_int8_convrot.safetensors https://huggingface.co/Comfy-Org/SeedVR2/resolve/main/diffusion_models/seedvr2_3b_int8_convrot.safetensors
curl.exe -L --create-dirs -o vae\seedvr2_ema_vae_fp16.safetensors https://huggingface.co/Comfy-Org/SeedVR2/resolve/main/vae/seedvr2_ema_vae_fp16.safetensors
```

   Enter fullscreen mode Exit fullscreen mode

On macOS or Linux, write `curl` and forward slashes (not run by us).

- Press `r` in ComfyUI so the loaders see the new files ([ComfyUI's model guide](https://docs.comfy.org/basic-concepts/models); restart if they still do not), and pick them in the model and VAE loaders.
- Load your picture in **Load Image** and set `scale_multiplier` on the upscale node (4 = four times wider and taller).
- Leave `color_correction_method` at the template's `none` unless colors drift; then pick `lab`, which the node's tooltip calls the most faithful.
- Press **Run**.

Check: the files are 8,334,897,976 bytes (7B), 3,458,259,704 bytes (3B) and 501,324,814 bytes (VAE); if one is smaller, run its line again. The result in `output/seedvr2_after` is the input size times the multiplier.

At 3840 x 2880 the template's VAE Decode ran out of memory even on our 32 GB card, and ComfyUI retried in tiles. For big outputs or small cards, swap **VAE Encode** and **VAE Decode** inside the upscale node's subgraph for **VAE Encode (Tiled)** and **VAE Decode (Tiled)** at their defaults (tile 512, overlap 64): faster in matched repeat runs, lighter except in one capped 7B run.

### 3. Screenshots and text: UltraSharpV2 in five nodes

- Put [4x-UltraSharpV2.safetensors](https://huggingface.co/Kim2091/UltraSharpV2/blob/main/4x-UltraSharpV2.safetensors) (133 MiB) or [RealESRGAN_x4plus.safetensors](https://huggingface.co/Comfy-Org/Real-ESRGAN_repackaged/blob/main/RealESRGAN_x4plus.safetensors) (64 MiB) in `models/upscale_models` and press `r`.
- Add **Load Image**, **Load Upscale Model**, **Upscale Image (using Model)**, **Upscale Image** and **Save Image**.
- Feed the picture and the model into Upscale Image (using Model), its result into Upscale Image (lanczos, your width and height), then Save Image. The model always makes 4x; drop the Upscale Image node if 4x is what you want.

Check: the saved file has your target size, and the letters match the original at 100 % zoom.

[https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Farticles%2Fcd3kt7anyna078nqqjla.webp](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Farticles%2Fcd3kt7anyna078nqqjla.webp)

Real-ESRGAN (not shown) kept every word, with reshaped letters.

### 4. SUPIR: import the workflow and clear its sample caption

SUPIR is not in ComfyUI 0.49.3's template package. We sent its graph through the API, so these UI steps are not run by us.

- Save [utility_image_upscale_supir.json](https://raw.githubusercontent.com/Comfy-Org/workflow_templates/main/templates/utility_image_upscale_supir.json) (the raw file from Comfy-Org's templates) and drag it onto the canvas.
- Install the missing ComfyUI-KJNodes pack with ComfyUI-Manager (**Install Missing Custom Nodes**) and restart. Comfy Desktop has Manager built in. Portable: run `.\python_embeded\python.exe -m pip install -r ComfyUI\manager_requirements.txt` in the portable folder and add `--enable-manager` to the line in `run_nvidia_gpu.bat`. Git clone: run `python -m pip install -r manager_requirements.txt` and start with `--enable-manager`.
- Download the three files below. Mind two swapped labels: the box called `SUPIR_model` takes the SDXL checkpoint, and `SDXL_model` takes the SUPIR file.
- In **Load Image**, choose your picture; the workflow points to its demo file, `blurry_city_horses.png`.
- Clear `manual_image_captioning`: its demo caption (wild horses on a neon-lit street) is appended to the Qwen captioner's instruction, and in our first runs a screenshot came back captioned as galloping horses.
- Set `final_megapixels` (default 2.25): width x height / 1,048,576, so 2560 x 1920 is 4.6875. Press **Run**.

FileFolderSize

[juggernautXL_v9Rdphoto2Lightning.safetensors](https://huggingface.co/AiWise/Juggernaut-XL-V9-GE-RDPhoto2-Lightning_4S/blob/main/juggernautXL_v9Rdphoto2Lightning.safetensors)`models/checkpoints`6.62 GiB

[SUPIR-v0Q_fp16.safetensors](https://huggingface.co/Kijai/SUPIR_pruned/blob/main/SUPIR-v0Q_fp16.safetensors)`models/model_patches`2.48 GiB

[qwen3.5_4b_bf16.safetensors](https://huggingface.co/Comfy-Org/Qwen3.5/blob/main/text_encoders/qwen3.5_4b_bf16.safetensors)`models/text_encoders`8.68 GiB

Check: `output` gets `upscaled_by_supir_00001_.png` at about the megapixels you set, and the caption in the subgraph's **Preview as Text** node describes your picture; if not, redo step 5.

### 5. Upscayl: the simple desktop app

[Upscayl](https://upscayl.org/download) (v2.15.0) is a free desktop app for Windows, Linux and macOS that needs a Vulkan-compatible GPU. We ran its bundled engine with the arguments the app passes, not the app window.

- **Step 1**: Select Image, or turn on **Batch Upscayl** and Select Folder.
- **Step 2**: choose **Upscayl Standard** ("Suitable for most images"), the model we tested. Its Ultrasharp is not the UltraSharpV2 above; Digital Art targets illustrations (not tested).
- Image Scale in Settings is 4 by default; set 2 for a 2x job. Anything above 4X (except 16X Double Upscayl) only resizes.
- **Step 3**: Set Output Folder. **Step 4**: press **Upscayl**.

Check: the folder gets `_upscayl_4x_upscayl-standard-4x.png`. With several GPUs, choose the card under GPU ID in Settings. If it fails, find your GPU in the [compatibility list](https://github.com/upscayl/upscayl/wiki/Compatibility-List).

Not tested by us: [Topaz Gigapixel](https://www.topazlabs.com/gigapixel), a paid subscription app for Windows and Mac with local or cloud rendering, and [chaiNNer](https://github.com/chaiNNer-org/chaiNNer), a node-based image-processing app that runs PyTorch, NCNN, ONNX and TensorRT models on Windows, macOS and Linux.

## Speed and memory on an RTX 5090

Method: RTX 5090 (32,607 MiB, driver 617.42), Windows 11, our ComfyUI 0.49.3 clone, PyTorch 2.14.1+cu130, launch flags only `--port`, `--listen`, `--disable-auto-launch`. SeedVR2 Int8: template settings (1 step, euler, color correction none, seed 959948902156062). SUPIR: Comfy-Org's workflow as shipped, not v0F or tuned CFG (v0Q FP16, Juggernaut XL v9 Lightning, 10 steps, seed 402244474214267, Qwen captioning on, manual caption empty, `final_megapixels` at the output size). Upscayl: v2.15.0 engine, Upscayl Standard. Time: ComfyUI's job time, mean of runs 2 and 3 with the model loaded; Upscayl's whole process, loading included. Peak: whole-card nvidia-smi memory every 0.2 s, under 1,000 MiB in use before these runs. All runs 2026-12-19.

[https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Farticles%2Fxuhtkglc7ux8xaznhsq3.webp](https://media2.dev.to/dynamic/image/width=800%2Cheight=%2Cfit=scale-down%2Cgravity=auto/https%3A%2F%2Fdev-to-uploads.s3.us-east-2.amazonaws.com%2Fuploads%2Farticles%2Fxuhtkglc7ux8xaznhsq3.webp)

640 x 480 photo to 2560 x 1920 (4x):

ModelRepeat run (s)Peak on card (MiB)

Upscayl Standard (whole process)2.672,283

Real-ESRGAN x4plus0.914,448

4x-UltraSharpV24.204,746

SeedVR2 3B Int81.8812,524

SeedVR2 7B Int82.0517,068

SUPIR, 4.6875 MP15.0430,343

960 x 720 photo to 3840 x 2880 (4x):

ModelRepeat run (s)Peak on card (MiB)

Upscayl Standard (whole process)3.222,283

Real-ESRGAN x4plus1.944,844

4x-UltraSharpV29.395,100

SeedVR2 3B, tiled VAE3.887,582

SeedVR2 7B, template (tiled retry)5.5014,318

SeedVR2 7B, tiled VAE4.4812,046

SUPIR, 10.546875 MP (run 2 only)39.7131,735

ComfyUI keeps models on a big card when there is room, so these peaks show what a 32 GB card held, not what a model needs. UltraSharpV2 and Real-ESRGAN always work at 4x: a 2x job on the dark screenshot took UltraSharpV2 1.76 s, SeedVR2 7B 0.33 s (run 2 only).

## Smaller cards: 8 GB and 12 GB, estimated

We restarted ComfyUI with `--reserve-vram` and a test-only PyTorch memory cap of 7 GiB, then 11 GiB. The cap only limits PyTorch's caching allocator ([PyTorch docs](https://docs.pytorch.org/docs/stable/generated/torch.cuda.memory.set_per_process_memory_fraction.html)), so whole-card use can go above it. Added = peak minus the memory in use before the start, with ComfyUI running; two runs each.

Job (output size)CapPeak on card (MiB)Added (MiB)

SeedVR2 3B, template (2560 x 1920)7 GiB8,7788,202

SeedVR2 3B, tiled VAE (2560 x 1920)7 GiB5,0684,418

SeedVR2 3B, tiled VAE (3840 x 2880)7 GiB7,2446,592

4x-UltraSharpV2 (3840 x 2880)7 GiB5,6785,026

SUPIR (2560 x 1920)7 GiB9,5348,098

SeedVR2 7B, template (2560 x 1920)11 GiB9,8349,390

SeedVR2 3B, template (3840 x 2880)11 GiB10,2209,570

SeedVR2 7B, tiled VAE (3840 x 2880)11 GiB12,26611,822

SUPIR (2560 x 1920)11 GiB15,08614,436

Our estimate (8 GB = 8,192 MiB, 12 GB = 12,288 MiB, minus what your desktop and ComfyUI already hold):

- **8 GB:** SeedVR2 3B with tiled VAE added 4,418 MiB at 2560 x 1920 and 6,592 MiB at 3840 x 2880, leaving about 1,600 MiB of an 8 GB card; without tiled VAE it added 8,202 MiB. 4x-UltraSharpV2 added 5,026 MiB at 3840 x 2880.
- **12 GB:** SeedVR2 7B added 9,390 MiB at 2560 x 1920, but 11,822 MiB at 3840 x 2880, which leaves almost nothing; 3B (9,570 MiB) is the safer 4K pick.
- **SUPIR:** its peak followed the budget, so these runs do not show its floor.

## When it goes wrong

- **All-black SeedVR2 Int8 result:** open the saved file; [ComfyUI's SeedVR2 page](https://docs.comfy.org/tutorials/utility/seedvr2) notes that sometimes only the live preview is black. If the file is black too, start without FlashAttention (`--use-flash-attention` or a node pack), which the page reports fixed it on an RTX 3090, or check the byte sizes above.
- **Out of memory:** "Ran out of memory when regular VAE decoding, retrying with tiled VAE decoding" means ComfyUI is already retrying in tiles. A final out-of-memory error in VAE encode or decode points to the tiled nodes; in sampling, to the 3B file or a smaller multiplier.
- **Colors shifted:** set `color_correction_method` to `lab`. With the template's `none`, SeedVR2 shifted average colors up to 9.5 of 255 levels (3B on photo 2, both on the dark screenshot); others stayed within 3.2, though local colors can move more.

## Our apps: SECourses Upscaler Pro and the SUPIR app

Ours, as paid membership downloads:

- [SECourses Upscaler Pro](https://www.patreon.com/posts/150202809), a standalone app for images and videos: SeedVR2, FlashVSR+, GAN upscalers, NVIDIA RTX Super Resolution, face restoration, folder Chains and Auto Tune; installers for Windows, RunPod, Massed Compute and SimplePod.
- [The SUPIR app](https://www.patreon.com/posts/99176057), a Gradio app with Default (faithful) and Replicate (more detail) presets, face-only restoration and batch folders; 12 GB of VRAM without the LLaVA captioner, per its post. [Tutorial](https://www.youtube.com/watch?v=PqREA6-bC3w) from February 2024.

## FAQ

### Is SUPIR still worth it in 2026?

For faithful photos, mostly not: on both our photos SeedVR2 7B kept the real detail better in about a seventh of the time. SUPIR still helps on badly damaged pictures where any plausible detail beats blur.

### Can I upscale images with AI on an 8 GB GPU?

Probably, by our estimate: SeedVR2 3B Int8 with tiled VAE added 4,418 MiB at 2560 x 1920 under a 7 GiB cap; we did not run a real 8 GB card.

### Which upscaler is best for text and screenshots?

4x-UltraSharpV2 in our test: it kept every letter in both screenshots, while SeedVR2 and SUPIR wrote wrong letters.

### Should I upscale 2x or 4x?

Pick the smallest scale that reaches the size you need: a larger scale leaves more pixels for the model to fill in. It may not save time: 4x-UltraSharpV2 and Real-ESRGAN compute 4x, then shrink, and Upscayl only resizes above 4X, except 16X Double Upscayl.

## Related

- [SeedVR2 vs FlashVSR+ for video upscaling](https://furkangozukara.com/guides/seedvr2-vs-flashvsr-video-upscaling/)
- [Best local video upscaler: a Topaz Video AI alternative](https://furkangozukara.com/guides/best-local-video-upscaler-topaz-alternative/)
- [CUDA out of memory in ComfyUI: fixes by error text](https://furkangozukara.com/guides/fix-cuda-out-of-memory-comfyui-swarmui/)
- [RTX 5090 vs 4090 vs 3090 Ti: measured AI speeds](https://furkangozukara.com/guides/gpu-benchmarks-rtx-5090-4090-3090-ai-speeds/)
- [SwarmUI vs ComfyUI](https://furkangozukara.com/guides/swarmui-vs-comfyui/)

### More from Dr. Furkan Gözükara & SECourses

- **Full canonical guide & latest updates:** [Best Local AI Image Upscaler: SeedVR2, SUPIR, Upscayl Tested](https://furkangozukara.com/guides/best-ai-image-upscaler-local/)
- **Interactive GPU VRAM & App Finder:** [furkangozukara.com/finder/](https://furkangozukara.com/finder/) (also on [Hugging Face Spaces](https://huggingface.co/spaces/MonsterMMORPG/SECourses-Local-AI-Finder))
- **Archived GPU Benchmark Report (Zenodo DOI):** [10.5281/zenodo.25260853](https://doi.org/10.5281/zenodo.25260853)
- **Slide Decks:** [Speaker Deck (@furkangozukara)](https://speakerdeck.com/furkangozukara) · **YouTube (530+ videos):** [@SECourses](https://www.youtube.com/@SECourses)

---
原文链接：https://dev.to/furkangozukara/best-local-ai-image-upscaler-seedvr2-supir-upscayl-tested-4p08
