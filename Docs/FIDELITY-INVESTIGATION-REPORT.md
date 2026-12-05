# Cinematic Image Fidelity Investigation Report

**Status:** Investigation complete; development server running at `http://127.0.0.1:3000/dev/fidelity` for manual visual approval. No production assets were replaced and Phase 02 has not started.  
**Source Analyzed:** `Docs/Timeline 2.mov` (`1920x1080`, native `60` FPS, `2,967` frames, `49.45 s`, `yuv420p` `bt709`).

---

## 1. Controlled Comparison Dataset (25 Source Frames × 14 Variants)

Selected **25** even source-frame indices across all **12** shots (`0, 180, 360, 556, 650, 722, 790, 858, 986, 1148, 1200, 1286, 1360, 1452, 1480, 1514, 1580, 1676, 1750, 1816, 2040, 2296, 2456, 2648, 2800`), covering dense foliage, motorcycles/metallic grilles, masonry/plaster, school signage, lab equipment, student assembly, dark interiors, and bright exteriors.

All new variants were generated from exact `bt709`-accurate `rgb24` lossless PNG references (`scale=in_color_matrix=bt709:flags=accurate_rnd+full_chroma_int`) with **zero** smoothing, denoising, sharpening, grading, or resizing. `Existing WebP q63` and `Existing WebP q81` were copied directly from `public/media/cinematic/`.

### Aggregate Comparison Matrix (25 Frames, Live Chrome Measurements)

| Variant | Avg Size | p95 Size | Max Size | Mean SSIM | Mean PSNR | Chrome `createImageBitmap` Med / p95 | Chrome `img.decode()` Med / p95 | Est. 60fps (`2,967f`) | Est. 30fps (`1,484f`) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| **Lossless PNG Ref** | 2,062.3 KB | 3,174.4 KB | 3,207.9 KB | 1.00000 | Lossless | 30.3 / 43.5 ms | 32.5 / 46.6 ms | 6,118.9 MB | 3,060.5 MB |
| **Lossless WebP** | 1,349.6 KB | 2,047.2 KB | 2,049.4 KB | 1.00000 | Lossless | 43.3 / 64.1 ms | 52.2 / 71.4 ms | 4,004.3 MB | 2,002.8 MB |
| **Existing WebP q63 (60fps)** | 107.4 KB | 213.2 KB | 218.4 KB | 0.97605 | 40.35 dB | 16.9 / 24.9 ms | 15.3 / 24.1 ms | 318.5 MB | 159.3 MB |
| **Existing WebP q81 (30fps)** | 157.9 KB | 308.5 KB | 327.0 KB | 0.98536 | 42.13 dB | 20.6 / 34.4 ms | 17.4 / 34.6 ms | 468.6 MB | 234.4 MB |
| **WebP q85** (`bt709` RGB) | 188.9 KB | 366.8 KB | 390.4 KB | 0.98892 | 45.75 dB | 22.3 / 32.0 ms | 22.4 / 31.6 ms | 560.5 MB | 280.3 MB |
| **WebP q90** (`bt709` RGB) | 251.2 KB | 469.4 KB | 499.2 KB | 0.99274 | 47.85 dB | 27.6 / 41.2 ms | 24.3 / 41.0 ms | 745.3 MB | 372.8 MB |
| **WebP q95** (`bt709` RGB) | 364.6 KB | 652.5 KB | 683.7 KB | 0.99587 | 50.81 dB | 30.8 / 51.9 ms | 26.9 / 51.6 ms | 1,081.9 MB | 541.1 MB |
| **WebP q100** (`bt709` RGB) | 501.9 KB | 874.8 KB | 896.4 KB | 0.99728 | 53.32 dB | 41.0 / 78.1 ms | 38.6 / 64.7 ms | 1,489.1 MB | 744.8 MB |
| **JPEG Q85** (`4:2:0`) | 279.9 KB | 456.9 KB | 462.3 KB | 0.98740 | 44.36 dB | **9.8 / 16.7 ms** | 9.4 / 15.2 ms | 830.4 MB | 415.4 MB |
| **JPEG Q92** (`4:2:0`) | 386.1 KB | 629.4 KB | 634.7 KB | 0.99227 | 46.80 dB | **10.8 / 19.5 ms** | 10.1 / 15.9 ms | 1,145.4 MB | 572.9 MB |
| **JPEG Q95** (`4:2:0`) | 503.5 KB | 803.9 KB | 809.2 KB | 0.99468 | 48.60 dB | **10.8 / 19.9 ms** | 11.4 / 19.6 ms | 1,493.7 MB | 747.1 MB |
| **JPEG Q98** (`4:2:0`) | 712.6 KB | 1,106.5 KB | 1,112.8 KB | 0.99723 | 51.64 dB | 14.5 / 19.5 ms | 14.1 / 17.3 ms | 2,114.3 MB | 1,057.5 MB |
| **AVIF CRF 16** (`bt709`) | 144.1 KB | 296.2 KB | 323.5 KB | 0.98953 | 46.56 dB | 21.9 / 40.4 ms | 24.7 / 43.0 ms | 427.4 MB | 213.8 MB |
| **AVIF CRF 22** (`bt709`) | 113.9 KB | 234.6 KB | 258.6 KB | 0.98583 | 44.99 dB | 21.7 / 43.9 ms | 21.5 / 42.7 ms | 337.9 MB | 169.0 MB |

*(Note: `est60fpsMB` and `est30fpsMB` extrapolate linearly from the 25-frame sample average; across all 2,967 frames of `Timeline 2.mov`, existing WebP `q63` measured `404.7 MB` and `q81` measured `296.8 MB` because interior/static frames vary in density.)*

---

## 2. Root-Cause Findings: Visual Fidelity & Colour Accuracy

1. **Why `Existing WebP q63` looked smeared and blocky:**
   - VP8 lossy WebP applies an aggressive in-loop deblocking filter whose strength increases rapidly below `q80`. On high-frequency natural textures (leaves, tree bark, concrete plaster, wire grilles), `-q:v 63` erases fine texture into flat patches and introduces visible macroblock softening.
   - At **`WebP q90–q95`**, **`JPEG Q92–Q95`**, or **`AVIF CRF 16`**, 1:1 native crops confirm leaves, bark ridges, masonry pores, and small Devanagari/English signage match the lossless PNG reference closely.
2. **Discovered BT.709 -> BT.601 Colour-Matrix Mismatch in Existing WebPs:**
   - `Timeline 2.mov` is `bt709` `yuv420p`. Lossy WebP (VP8) carries **no colour-matrix flag**, so browsers decode lossy WebP as **BT.601**.
   - Feeding raw `bt709` `yuv420p` directly into `libwebp` (as done in `q63` and `q81`) caused a measurable BT.709/BT.601 hue/luma shift: on frame `0` at `-q:v 95`, direct `yuv420p -> libwebp` scored **`46.65 dB` PSNR**, whereas converting `bt709 -> rgb24 -> libwebp` scored **`50.83 dB` PSNR (`+4.18 dB`)**.
   - Notice in the table above: `Existing WebP q81` (`157.9 KB`) scored `42.13 dB` PSNR, whereas `bt709`-corrected `WebP q85` (`188.9 KB`) jumped to `45.75 dB` (`+3.62 dB`).

---

## 3. Browser Decoding Latency vs. Fidelity Trade-off

- **High-quality JPEG (`Q92` / `Q95`) decodes ~2.5×–3× faster in Chrome than high-quality WebP (`q90–q95`) and ~2× faster than AVIF (`CRF 16`):**
  - `JPEG Q92` (`SSIM 0.99227`, `46.80 dB`): **`10.8 ms` median / `19.5 ms` p95** `createImageBitmap` decode.
  - `JPEG Q95` (`SSIM 0.99468`, `48.60 dB`): **`10.8 ms` median / `19.9 ms` p95**.
  - `WebP q90` (`SSIM 0.99274`, `47.85 dB`): **`27.6 ms` median / `41.2 ms` p95**.
  - `WebP q95` (`SSIM 0.99587`, `50.81 dB`): **`30.8 ms` median / `51.9 ms` p95**.
  - `AVIF CRF 16` (`SSIM 0.98953`, `46.56 dB`): **`21.9 ms` median / `40.4 ms` p95** (smallest files at ~`427 MB` est. 60fps, but `2×` slower decode than JPEG and slightly softer dark-foliage micro-grain).
- **Network vs. Decode Implication:**
  - If visual fidelity and `60 FPS` decode responsiveness are top priority (relaxing the 400 MB archive constraint): **`JPEG Q92`** (`~386 KB/f`, `~573 MB` @ 30fps / `~1.15 GB` @ 60fps) or **`JPEG Q95`** (`~504 KB/f`, `~747 MB` @ 30fps / `~1.49 GB` @ 60fps) delivers near-reference detail with `~10.8 ms` decode latency (`~93` frames/s single-thread, `>200` frames/s with 3 concurrent decoders). Note network bandwidth for `JPEG Q92` @ 30fps sequential scrub is `~92 Mbps` (`~185 Mbps` @ 60fps).
  - If **storage/CDN transfer** must remain moderate (~`370–560 MB` @ 30fps) while eliminating `q63`/`q81` smearing and fixing BT.709 color: **`WebP q90`** (`bt709`-corrected RGB, `~251 KB/f`, `47.85 dB`, `~373 MB` @ 30fps / `~745 MB` @ 60fps) or **`WebP q85`** (`~189 KB/f`, `45.75 dB`, `~280 MB` @ 30fps / `~561 MB` @ 60fps) offers clean foliage/signage, though `WebP q90` requires `~27.6 ms` decode (suited to `30 FPS`, tight for `60 FPS`).
  - **Hybrid option worth reviewing visually:** `JPEG Q92` (or `Q90`) for maximum texture fidelity + ultra-fast `~10.8 ms` decode when CDN bandwidth supports it, OR `bt709`-corrected `WebP q90` for `30 FPS` / `JPEG Q92` for `60 FPS` (or `JPEG Q92` across both tiers).

---

## 4. Canvas Pipeline Investigation

1. **Direct `<img>` vs. `2D <canvas>` parity (`1920x1080`):**
   - Pixel-by-pixel comparison of `webp_q95` frame `0` rendered via `<img>` vs `createImageBitmap()` -> `ctx.drawImage()` at `1920x1080` showed **`maxDiff = 2 / 255` (`< 0.8%`)** — negligible YUV/alpha rounding only, zero structural blur or degradation.
   - CSS filters (`filter: none`), `alpha: false`, and proportional `DPR <= 2` backing-store sizing (`1728x1080` at `1440x900 DPR=2`) introduce zero stretching.
2. **One minor canvas downscaling improvement identified:**
   - When the viewport is `< 1920px` wide at `DPR=1` (e.g., `1440x900`), `CinematicEngine` draws `1920x1080` into a `1440x900` canvas using Chrome's default `ctx.imageSmoothingQuality = "low"` (bilinear downscale), which is slightly softer on high-frequency grilles/foliage than `ctx.imageSmoothingQuality = "high"` (bicubic/Lanczos-like).
   - Also note: the opening typography scrim (`radial-gradient(...)` in `src/app/page.tsx`) sits over the canvas during `0–4.6 s`, fading completely (`opacity: 0`) before the gate opens.

---

## 5. Diagnostics Transfer & Eviction Investigation

Measured on `http://127.0.0.1:3000/?mode=60fps` across 3 rapid back-and-forth scroll sweeps (`0–900 px`):

| Metric | Observed Value |
|---|---|
| Resource Timing entries (`/media/cinematic/`) | `95` total (`29` wire transfers, `66` HTTP cache hits with `transferSize === 0`) |
| **Actual network wire bytes (`transferSize > 0`)** | **`3,711,114` bytes (`3.54 MiB` / `3.71 MB`)** |
| Decoded HTTP body sum (`decodedBodySize`) | `11,237,440` bytes (`11.24 MB`) |
| **Reported by Dev Diagnostics (`Transfer`)** | **`10,973.7 KB`** (inflated **`2.96×`** over actual wire transfer!) |
| Cache evictions (`Evict`) | `81` |

**Exact Root Causes Found in `src/lib/cinematic/scheduler.ts` & `CinematicEngine.tsx`:**
1. **`totalTransferredBytes` counts browser HTTP cache hits as network transfer:** `scheduler.ts` executes `this.totalTransferredBytes += blob.size` on every `fetch(url, { cache: "force-cache" })`, including all `66` `0`-byte HTTP memory/disk cache hits.
2. **Small `ImageBitmap` memory cache (`8–10` frames) triggers frequent re-decodes on reverse scrubbing:** Scrubbing >10 frames past and back evicts frames (`bitmap.close()`), causing `scheduler.ts` to re-`fetch()` from the browser HTTP cache (`transferSize === 0`) and re-count `blob.size` in `totalTransferredBytes`.
3. **Mode switching (`30fps -> 60fps`) preserves cumulative counters:** `scheduler.resetTier()` resets `consecutiveStalls` and clears the cache, but does not separate wire `PerformanceResourceTiming.transferSize` from browser-cache reads or reset per-session diagnostic counters.

---

## 6. Browser Comparison Tool Ready for Your Inspection

- **URL:** `http://127.0.0.1:3000/dev/fidelity` (development server live; returns `404` outside development)
- **Tools included:** Original PNG reference, all 14 variants across 25 frames (all 12 shots), Before/After interactive slider, Side-by-Side view, Direct `<img>` vs `<canvas>` parity view, `Fit` / `100% Native (1920x1080)` / `200% Zoom` (with nearest-neighbor pixel toggle), per-frame file size, live browser `createImageBitmap` decode latency, PSNR/SSIM, and estimated 60/30 FPS sequence sizes.
- **Suggested frames to inspect first:**
  - `S01 | f0000` (gate signage, tree bark, foliage, motorcycles, ATL plaque)
  - `S02 | f0556` (achievement board Devanagari text & portraits)
  - `S10 | f2040` (dense courtyard tree leaves & student uniforms)
  - `S11 | f2456` (bright exterior terrace, metal diamond grille, palm fronds)

Stopped here with existing website assets untouched, awaiting your visual approval and selection of the preferred format/quality settings.
