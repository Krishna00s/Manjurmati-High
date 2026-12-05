# Cinematic Rendering — Video-Based Feasibility Report

**Status:** Feasibility investigation complete; isolated `/dev/video-fidelity` workbench running at `http://127.0.0.1:3000/dev/video-fidelity`. No production cinematic engine files (`src/components/cinematic/`, `src/lib/cinematic/`) or approved assets (`public/media/`) were modified, and Phase 02 has not started.  
**Source Analyzed:** `Docs/Timeline 2.mov` (`1920x1080`, native `60 FPS`, `49.45 s`, `2,967` source frames, `yuv420p` `bt709`).

---

## 1. Executive Summary

Scroll-driven **video** (`H.264` CRF 12 with `0.25s–0.50s` GOP) reduces total 60 FPS storage from **`~1,145 MB`** (`JPEG Q92` extrapolated sequence) down to **`334–364 MB`** while preserving near-reference BT.709 visual fidelity (`SSIM 0.9911`, `PSNR 44.8–44.9 dB`). However, standard **`HTMLVideoElement` (`<video>.currentTime`)** and **`Video-to-Canvas`** fail interactive scroll scrubbing requirements due to `~27–153 ms` median seek latency, dropped frames during rapid 60 Hz scroll bursts (`2–19` of `25` seeks presented), and **frame inaccuracy (`53.1%–78.1%` exact frames, `±1` frame jitter)** on every inter-frame GOP stream.

By contrast, **WebCodecs (`VideoDecoder`) with ISO BMFF Range-GOP seeking** achieves **`100.0%` exact frame accuracy** on both inter-frame GOP streams and All-Intra streams:
- **`H.264 60 FPS (0.25s GOP / 15f)`** (`363.64 MB`, `SSIM 0.991104`): `9.9 ms` median (`26.1 ms` p95) decode-only, `25.4 ms` median incl. `1.46 MB` HTTP Range fetch.
- **`H.264 60 FPS All-Intra`** (`702.79 MB`, `SSIM 0.981037`): `11.8 ms` median (`14.6 ms` p95) decode-only, `25.2 ms` median incl. `253 KB` HTTP Range fetch, **`100%` exact frame accuracy** in both WebCodecs and `HTMLVideoElement`.
- **`AV1 30 FPS (0.50s GOP / 15f)`** (`140.64 MB`): `17.2 ms` median (`21.5 ms` p95) WebCodecs decode-only, **`140.64 MB`** total footprint, though slightly softer fine leaf texture (`SSIM 0.983835`, `42.29 dB`).

Because WebCodecs random GOP decoding costs **`1.46–2.53 MB` per jump** (re-decoding ~10–21 frames per uncached GOP) and cannot rival single-frame `10.8 ms` stateless `JPEG Q92` cache hits without adding a custom MP4 demuxer + decoded GPU frame LRU cache (~200–400 MB VRAM budget if decoded textures are pinned), **video should not be dropped in via `<video>`**, and adopting **WebCodecs GOP/All-Intra vs `JPEG Q92` vs BT.709-fixed `WebP q90`** is a deliberate architectural trade-off documented in Section 7.

---

## 2. Controlled Video Encodings (`Timeline 2.mov`, 1920×1080, BT.709)

All **12** variants were encoded directly from `Docs/Timeline 2.mov` with explicit BT.709 metadata (`-pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709`), `-an -dn`, `-vf framestep=2` for exact `30 FPS` (`stride 2`, `1,484` frames) without interpolation, B-frames disabled (`-bf 0`) on H.264 for deterministic monotonic decode order, and zero smoothing/sharpening. Sample fidelity (`SSIM`/`PSNR`) was measured against exact `bt709 rgb24` PNG references across **5** representative source frames (`0, 556, 1286, 2040, 2800`).

| Variant ID | Codec & Profile | FPS | Frames | Keyframes | File Size (MB / MiB) | Avg Bitrate | Mean SSIM | Mean PSNR |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| `h264_60fps_gop025` | H.264 High (`crf 12`, `-g 15`, `0.25s`) | 60 | 2,967 | 198 | **363.64 MB** (346.79 MiB) | 58.83 Mbps | 0.991104 | 44.82 dB |
| `h264_60fps_gop050` | H.264 High (`crf 12`, `-g 30`, `0.50s`) | 60 | 2,967 | 99 | **334.33 MB** (318.84 MiB) | 54.09 Mbps | **0.991112** | **44.90 dB** |
| `h264_60fps_gop100` | H.264 High (`crf 12`, `-g 60`, `1.00s`) | 60 | 2,967 | 50 | **318.68 MB** (303.92 MiB) | 51.56 Mbps | 0.991054 | **44.90 dB** |
| `h264_60fps_allintra` | H.264 High (`crf 12`, `-g 1`, All-Intra) | 60 | 2,967 | 2,967 | 702.79 MB (670.23 MiB) | 113.70 Mbps | 0.981037 | 41.92 dB |
| `h264_30fps_gop025` | H.264 High (`crf 12`, `-g 8`, `0.27s`) | 30 | 1,484 | 186 | 304.23 MB (290.14 MiB) | 49.22 Mbps | 0.991607 | 45.35 dB |
| `h264_30fps_gop050` | H.264 High (`crf 12`, `-g 15`, `0.50s`) | 30 | 1,484 | 99 | 279.53 MB (266.58 MiB) | 45.22 Mbps | **0.992778** | 46.00 dB |
| `h264_30fps_gop100` | H.264 High (`crf 12`, `-g 30`, `1.00s`) | 30 | 1,484 | 50 | 264.08 MB (251.84 MiB) | 42.72 Mbps | 0.992773 | **46.03 dB** |
| `h264_30fps_allintra` | H.264 High (`crf 12`, `-g 1`, All-Intra) | 30 | 1,484 | 1,484 | 436.69 MB (416.46 MiB) | 70.65 Mbps | 0.986445 | 43.28 dB |
| `vp9_60fps_gop050` | VP9 (`crf 18`, `-g 30`, `0.50s`) | 60 | 2,967 | 99 | **187.42 MB** (178.74 MiB) | 30.32 Mbps | 0.987105 | 44.22 dB |
| `vp9_30fps_gop050` | VP9 (`crf 18`, `-g 15`, `0.50s`) | 30 | 1,484 | 99 | **155.36 MB** (148.17 MiB) | 25.13 Mbps | 0.986411 | 43.84 dB |
| `av1_60fps_gop050` | SVT-AV1 (`crf 12`, `-g 30`, `preset 8`) | 60 | 2,967 | 99 | 239.53 MB (228.43 MiB) | 38.75 Mbps | 0.986770 | 43.43 dB |
| `av1_30fps_gop050` | SVT-AV1 (`crf 12`, `-g 15`, `preset 8`) | 30 | 1,484 | 99 | **140.64 MB** (134.13 MiB) | 22.75 Mbps | 0.983835 | 42.29 dB |

*(Note: At fixed `-crf 12`, H.264 All-Intra allocates significantly higher quantizer QP per macroblock than P-frames, scoring lower SSIM (`0.981` vs `0.991`) despite a `2.1x` larger file (`702.79 MB` vs `334.33 MB`).)*

---

## 3. Experimental Renderer Results (Headless Chrome)

All benchmarks were executed against the live development server (`http://127.0.0.1:3000/dev/video-fidelity` and `/api/dev/video-asset` with real HTTP `206 Partial Content` streaming, separated into `cold` `no-store` vs `warm` `public, max-age=3600` cache modes).

### A. Browser Codec & Hardware Decode Capabilities

Measured via `<video>.canPlayType`, `navigator.mediaCapabilities.decodingInfo({ type: "file", 1920x1080, 60fps })`, and `VideoDecoder.isConfigSupported`:

| Codec | `<video>.canPlayType` | `mediaCapabilities` (`supported` / `smooth` / `powerEfficient`) | WebCodecs HW | WebCodecs SW |
|---|---|---|---:|---:|
| H.264 High L5.0 (`avc1.640032`) | `probably` | `true` / `true` / `true` | **Yes** | **Yes** |
| VP9 Profile 0 (`vp09.00.41.08`) | `probably` | `true` / `true` / `true` | **Yes** | **Yes** |
| AV1 Main (`av01.0.08M.08`) | `probably` | `true` / `true` / `true` | **Yes** | **Yes** |

*(External OS-level GPU/CPU telemetry percentage was not sampled separately; WebCodecs runs with `hardwareAcceleration: "prefer-hardware"` confirmed supported on the local Chrome GPU decode pipeline.)*

### B. `HTMLVideoElement` & `Video-to-Canvas` Seek Benchmarks

Each run executed 12 forward seeks, 12 reverse seeks, 8 random seeks, and a 25-step 16 ms rapid scroll burst, measuring `requestVideoFrameCallback` media timestamps, `ctx.drawImage(video, 0, 0, 1920, 1080)` upload cost, `PerformanceResourceTiming.transferSize` wire bytes, and `performance.memory.usedJSHeapSize` deltas:

| Variant | Cache | `loadedData` | Fwd Med / p95 | Rev Med / p95 | Rand Med / p95 | Exact Frame % | Max Delta | Burst25 Presented | Canvas Draw Med | Wire Bytes (MB) | JS Heap Delta |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `h264_60fps_gop025` | warm | 58.4 ms | 38.0 / 50.8 ms | 27.5 / 61.8 ms | 39.1 / 66.6 ms | 78.1% | 1 f | 7 / 25 | 0.2 ms | 0.48 MB | -1,677.0 KB |
| `h264_60fps_gop050` | cold | 57.7 ms | 48.1 / 88.3 ms | 39.9 / 58.2 ms | 40.9 / 93.6 ms | 78.1% | 1 f | 10 / 25 | 0.3 ms | 2.44 MB | +53.6 KB |
| `h264_60fps_gop050` | warm | 34.2 ms | 44.3 / 81.6 ms | 42.6 / 59.7 ms | 35.6 / 88.1 ms | 78.1% | 1 f | 8 / 25 | 0.3 ms | 5.29 MB | -326.5 KB |
| `h264_60fps_gop100` | warm | 56.8 ms | 54.5 / 104.4 ms | 63.0 / 106.8 ms | 67.4 / 86.0 ms | 78.1% | 1 f | 14 / 25 | 0.2 ms | 170.15 MB | -143.8 KB |
| `h264_60fps_allintra` | cold | 46.8 ms | 29.9 / 46.4 ms | **6.6 / 13.6 ms** | 40.0 / 71.4 ms | **100.0%** | **0 f** | 2 / 25 | 0.3 ms | 0.32 MB | +50.5 KB |
| `h264_60fps_allintra` | warm | 63.0 ms | 33.4 / 77.4 ms | **6.9 / 20.4 ms** | 56.6 / 116.1 ms | **100.0%** | **0 f** | 2 / 25 | 0.3 ms | 0.05 MB | +43.1 KB |
| `h264_30fps_gop050` | warm | 103.4 ms | 152.5 / 717.6 ms | 40.5 / 62.7 ms | 148.6 / 293.1 ms | 53.1% | 1 f | 3 / 25 | 0.3 ms | 1.80 MB | +225.4 KB |
| `vp9_60fps_gop050` | cold | 94.5 ms | 143.4 / 506.6 ms | 80.9 / 329.1 ms | 96.0 / 413.0 ms | 78.1% | 1 f | 9 / 25 | 0.3 ms | 1.36 MB | -161.4 KB |
| `vp9_60fps_gop050` | warm | 182.6 ms | 56.4 / 276.3 ms | 38.9 / 207.8 ms | 37.3 / 72.0 ms | 78.1% | 1 f | 8 / 25 | 0.2 ms | 41.56 MB | -145.9 KB |
| `vp9_30fps_gop050` | warm | 50.6 ms | 36.5 / 57.2 ms | 27.5 / 75.0 ms | 43.6 / 68.3 ms | 53.1% | 1 f | 19 / 25 | 0.3 ms | 49.53 MB | +48.2 KB |
| `av1_60fps_gop050` | cold | 120.4 ms | 38.3 / 80.1 ms | 43.1 / 64.6 ms | 40.1 / 55.3 ms | 78.1% | 1 f | 12 / 25 | 0.3 ms | 142.37 MB | -325.1 KB |
| `av1_60fps_gop050` | warm | 50.8 ms | 36.4 / 60.1 ms | 38.6 / 85.4 ms | 41.3 / 85.6 ms | 78.1% | 1 f | 19 / 25 | 0.3 ms | 259.55 MB | -150.9 KB |
| `av1_30fps_gop050` | warm | 54.8 ms | 36.4 / 62.2 ms | 26.6 / 65.8 ms | 21.1 / 148.1 ms | 53.1% | 1 f | 12 / 25 | 0.2 ms | 1.39 MB | +47.5 KB |

**Key `HTMLVideoElement` & `Video-to-Canvas` Findings:**
1. **`Video-to-Canvas` GPU blit is negligible (`0.2–0.3 ms`)**, so nearly all lag originates inside the browser media pipeline's demuxer/seek queue, not canvas rendering.
2. **Rapid scroll bursts stall `HTMLVideoElement`:** Firing 25 seeks at 16 ms intervals causes Chrome to coalesce/drop `24%–92%` of intermediate frames (`h264_60fps_allintra` presented only `2 / 25` frames despite fast single reverse seeks).
3. **Inter-frame GOP streams miss exact requested frames (`53.1%–78.1%` exact)** due to floating-point/timescale quantization between requested seconds and media presentation timestamps (`mediaTime` often slips by `1` frame). Only All-Intra (`100.0%`) hit zero delta.
4. **Unpredictable browser read-ahead:** On warm-cached `av1_60fps_gop050` and `h264_60fps_gop100`, Chrome eagerly buffered **`170–260 MB`** of Range blocks during 32 seeks, whereas `h264_60fps_allintra` transferred only **`0.05–0.32 MB`** for sparse seeks.

### C. WebCodecs (`VideoDecoder` + ISO BMFF Range-GOP) Benchmarks

Each MP4 track's `moov` index (`avcC`/`av1C`, `stss`, `stco`/`co64`, `stsz`, `stts`) was parsed once from the initial `512 KB` byte range (`14.2–34.0 ms`), then **10** random scroll targets (`90%, 4%, 66%, 21%, 99%, 35%, 50%, 8%, 78%, 14%`) fetched exact keyframe-to-target HTTP Range slices (`cold` `no-store`) and decoded to `<canvas>` via `VideoDecoder`:

| Variant | `moov` Fetch | Decode-Only Med / p95 | Total Range+Decode Med / p95 | Avg GOP Frames | Avg Range Slice | Exact Frame % |
|---|---:|---:|---:|---:|---:|---:|
| `h264_60fps_gop025` | 28.4 ms | **9.9 / 26.1 ms** | **25.4 / 68.0 ms** | 10.6 f | 1,455.3 KB | **100.0%** |
| `h264_60fps_gop050` | 17.5 ms | 20.3 / 28.6 ms | 43.2 / 48.1 ms | 21.1 f | 2,525.1 KB | **100.0%** |
| `h264_60fps_gop100` | 18.3 ms | 45.3 / 76.1 ms | 71.8 / 113.7 ms | 42.1 f | 4,861.9 KB | **100.0%** |
| `h264_60fps_allintra` | 16.0 ms | **11.8 / 14.6 ms** | **25.2 / 28.8 ms** | **1.0 f** | **253.0 KB** | **100.0%** |
| `h264_30fps_gop050` | 34.0 ms | 19.2 / 25.6 ms | 39.4 / 45.4 ms | 9.7 f | 2,050.9 KB | **100.0%** |
| `av1_60fps_gop050` | 28.6 ms | 25.5 / 37.4 ms | 52.3 / 72.1 ms | 21.1 f | 2,380.6 KB | **100.0%** |
| `av1_30fps_gop050` | 14.2 ms | **17.2 / 21.5 ms** | **35.1 / 63.1 ms** | 9.7 f | 1,386.1 KB | **100.0%** |

---

## 4. Visual Fidelity Comparison (vs. PNG Reference & JPEG Q92)

Visual inspection was performed via `/dev/video-fidelity` (`verification-artifacts/dev-video-fidelity.png` split slider at `frame 0`) and 1:1 native pixel crops (`verification-artifacts/video-study/visual-crop-comparison.png` at dense courtyard tree foliage `frame 2040`):

- **Devanagari Signage, Gate & Masonry (`frame 0`):** With explicit BT.709 signalling preserved end-to-end, `H.264 60 FPS (0.50s GOP)` rendered onto `1920x1080` `<canvas>` displays zero colour-matrix shift across the `50%` split against `JPEG Q92` and keeps crisp thin Devanagari strokes and metallic gate rings.
- **Dense Foliage & Micro-Textures (`frame 2040`):**
  - `H.264 CRF 12 (0.25s–0.50s GOP)` (`SSIM 0.9911`, `44.8–44.9 dB`) closely approaches `JPEG Q92` (`SSIM 0.99227`, `46.80 dB`) without the blockiness or foliage smearing seen in `Existing WebP q63` (`SSIM 0.97605`, `40.35 dB`).
  - `VP9 CRF 18` (`187.42 MB` @ 60fps, `SSIM 0.9871`) and `SVT-AV1 CRF 12 preset 8` (`239.53 MB` @ 60fps, `SSIM 0.9868`) preserve clean global contours at `~44–56%` smaller file size, with mild fine-leaf grain softening inside dark foliage shadows.

---

## 5. Comprehensive Comparison: Video vs. Image Sequences

| Approach | Storage (60 / 30 FPS) | Seek Latency (Med / p95) | Random Request Size | Exact Frame Accuracy | Reverse Scrubbing | Compatibility & Engineering Risk |
|---|---|---|---|---|---|---|
| **WebCodecs H.264 `0.25s GOP`** | **363.6 MB** / ~304 MB | 9.9 / 26.1 ms decode (+Range fetch) | **~1.46 MB / GOP** | **100.0%** | Requires GOP frame-buffer LRU (memory-heavy) | WebCodecs unsupported in older Safari/Firefox variants; requires ISO BMFF parser + fallback |
| **WebCodecs H.264 All-Intra** | 702.8 MB / 436.7 MB | 11.8 / 14.6 ms decode (+Range fetch) | **253 KB / frame** | **100.0%** | **Clean (1 frame/seek)** | Largest video storage (`703 MB`); WebCodecs fallback still needed |
| **WebCodecs AV1 `0.50s GOP` (30fps)** | 239.5 MB / **140.6 MB** | 17.2 / 21.5 ms decode (+Range fetch) | ~1.39 MB / GOP | **100.0%** | Requires GOP frame-buffer LRU | Lowest hardware AV1 coverage on older mobile/laptops |
| **`HTMLVideoElement` / Video-to-Canvas** | 141–703 MB | 36–153 ms med, burst drops 68–92% | Unpredictable (0.3–260 MB) | **53.1%–78.1%** (inter) | Unstable / stalls on bursts | **Rejected** — violates responsive frame-accurate scroll contract |
| **Image Sequence: `JPEG Q92`** | ~1,145 MB / ~573 MB (est.) | **10.8 / 19.5 ms decode** | **~386 KB / frame** | **100.0%** | Instant from browser HTTP cache / `ImageBitmap` LRU | Highest storage & CDN bandwidth (`~92–185 Mbps`), zero colour bugs, universal support |
| **Image Sequence: `WebP q90` (`bt709` fixed)** | ~745 MB / ~373 MB (est.) | 27.6 / 41.2 ms decode | ~251 KB / frame | **100.0%** | Tight @ 60fps (`27.6 ms` > 16.7 ms); smooth @ 30fps | Good quality/size balance once encoded via `rgb24` (`bt709` fixed) |
| **Current `Existing WebP q63 / q81`** | 405 MB / 297 MB | 16.9 / 20.6 ms decode | ~107–158 KB / frame | 100.0% | Smooth @ 30fps | Visible `q63` foliage smearing + BT.709->BT.601 colour shift |

### Advantages & Disadvantages Summary
- **Video-Based Rendering (`WebCodecs` + Short GOP H.264):**
  - *Advantages:* **`~3.1x` smaller 60 FPS storage** (`363.6 MB` vs `~1,145 MB` JPEG Q92), true `100%` frame accuracy, hardware-accelerated decode (`9.9 ms` median at `0.25s GOP`), and `1` asset file instead of `2,967` HTTP object files.
  - *Disadvantages:* Requires ~`1.46 MB` byte-range fetches + decoding `~10.6` intermediate frames per uncached GOP jump; reverse-scrubbing seamlessly requires caching decoded `VideoFrame`/`ImageBitmap` objects per active GOP (high GPU RAM if unpruned); lacks universal browser WebCodecs H.264 consistency across legacy browsers without maintaining a dual fallback renderer.
- **Video-Based Rendering (`HTMLVideoElement` / `Video-to-Canvas`):**
  - *Disadvantages outweigh benefits:* Browser seek coalescing, `±1` frame timing drift on inter-frame streams, multi-hundred-millisecond seek tails (`207–718 ms` p95), and unpredictable background buffering make it unsuitable for choreography-pinned scroll cinema.
- **Image Sequences (`JPEG Q92` or `bt709`-fixed `WebP q90`):**
  - *Advantages:* Every frame is an autonomous O(1) random-access unit (`386 KB` for JPEG Q92 or `251 KB` for WebP q90), `JPEG Q92` decodes in **`10.8 ms`** (`100%` deterministic), works identically in every browser with zero MSE/WebCodecs risk, and already matches `CinematicEngine`.
  - *Disadvantages:* `~1.15 GB` (`60 FPS JPEG Q92`) or `~745 MB` (`60 FPS WebP q90`) asset footprint and `~3,000` individual files.

---

## 6. Previously Identified Production Engine & Asset Issues (Documented Only — Untouched)

Per instructions, existing production files (`src/components/cinematic/`, `src/lib/cinematic/`, `public/media/`) were **not** modified during this investigation. When proceeding to asset/engine hardening, the following 3 documented fixes apply:
1. **Fix WebP BT.709 -> BT.601 Colour-Matrix Shift (`+4.18 dB` PSNR):** Lossy WebP carries no colour-matrix flag and browsers assume BT.601. If retaining WebP sequences, convert `bt709` YUV sources cleanly to `rgb24` (`scale=in_color_matrix=bt709:flags=accurate_rnd+full_chroma_int`) before `libwebp` encoding.
2. **Canvas Downscaling Crispness (`CinematicEngine`):** On `< 1920px` `DPR=1` viewports (e.g., `1440x900`), set `ctx.imageSmoothingQuality = "high"` instead of Chrome's default `"low"` bilinear downscale to preserve high-frequency grilles and foliage.
3. **Diagnostics Transfer Counter (`src/lib/cinematic/scheduler.ts`):** `totalTransferredBytes` currently adds `blob.size` on every `force-cache` read (inflating `3.71 MB` wire transfers to `10.97 MB` reported, `2.96x`). Separate true network `PerformanceResourceTiming.transferSize > 0` from local HTTP cache hits (`transferSize === 0`).

---

## 7. Architectural Verdict & Verification Workbench

1. **Do NOT use `HTMLVideoElement` (`<video>.currentTime`) or `Video-to-Canvas`** for scroll-driven cinema; burst frame drops (`2–19 / 25`) and `53%–78%` frame accuracy fail visual and interactive requirements.
2. **Recommended Decision Options for Visual Approval:**
   - **Option A (Lowest Risk, Highest Fidelity, Fast 60 FPS Decode):** Production **Image Sequence (`JPEG Q92` for 60 FPS, `JPEG Q90/Q92` or `bt709`-fixed `WebP q90` for 30 FPS)** paired with the 3 documented renderer fixes (`imageSmoothingQuality="high"` + diagnostics wire counter). Best if ~`570 MB–1.15 GB` CDN storage is acceptable.
   - **Option B (Strict Storage Budget ~`364 MB` @ 60 FPS):** **WebCodecs (`H.264 0.25s GOP`, `363.64 MB`, `SSIM 0.9911`)** with a local decoded-GOP ring cache for reverse scroll and an image-sequence fallback for unsupported browsers.
   - **Option C (Middle Ground Video):** **WebCodecs `H.264 30 FPS All-Intra` (`436.69 MB`)** or **`AV1 30 FPS 0.5s GOP` (`140.64 MB`)** for fallback/low-bandwidth tiers, at slightly softer micro-texture (`42.3–43.3 dB`).

- **Live Workbench URL:** `http://127.0.0.1:3000/dev/video-fidelity` (switches live between `<video>`, `Video-to-Canvas`, and `WebCodecs`, `cold`/`warm` cache simulation, split slider vs `JPEG Q92`/`PNG Reference`, 100%/200% zoom, and live capability/latency readouts).
