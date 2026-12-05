# Phase 01.1 — Revised Cinematic Asset Integration Report

**Status:** Integration and verification complete; production server running at `http://127.0.0.1:3000` for manual visual testing. Phase 02 has **not** been started and awaits manual visual approval.  
**Approved Source:** `Docs/Timeline 2.mov` (SHA-256 `9a262f18cd0c22f80d461c9041f0081f75670a5b3c92d37536516eb47b39bbd6`)

---

## 1. Files Changed

### Archives & Media Assets
- Renamed `Docs/timeline1-revised-1080p-60fps.zip` -> `Docs/timeline2-1080p-60fps.zip`
- Renamed `Docs/timeline1-revised-1080p-30fps.zip` -> `Docs/timeline2-1080p-30fps.zip`
- Replaced `public/media/cinematic/1080p-60fps/` (`2,967` frames + `manifest.json`)
- Replaced `public/media/cinematic/1080p-30fps/` (`1,484` frames + `manifest.json`)
- Removed obsolete `public/media/cinematic/720p-30fps/` from active delivery
- Updated `public/media/stills/entrance-gate.webp` directly from unmodified `1080p-30fps/frames/frame_000000.webp` (`255,632` bytes, `1920x1080`)
- Preserved Phase 01 rollback backup in `verification-artifacts/rollback-phase01/` and prior archives (`Docs/manjurmati-*.zip`, `Docs/timeline1-*.zip`, `Docs/Timeline 1.mov`) untouched

### Scripts & Source Code
- `scripts/validate_and_extract.py` — updated validation & extraction specs to `timeline2-1080p-60fps.zip` and `timeline2-1080p-30fps.zip` (`49.45 s`, `1920x1080`, strides `1` & `2`) and cleanup of `720p-30fps`
- `scripts/verify-phase-01.mjs` — expanded to cover forced `60fps` / `30fps` modes, DPR=2 proportional canvas scaling, aspect-ratio / CSS filter checks, all 12 shot boundaries, final frames `2966` / `1483`, slow network fallback, memory sweeps, mobile zero-request checks, and keyboard navigation
- `src/content/school.ts` — updated `heroPoster` dimensions (`1920x1080`)
- `src/lib/cinematic/types.ts` — added `estimatedDecodedMiB` to `EngineDiagnostics`
- `src/lib/cinematic/manifest.ts` — migrated canonical constants (`49.45 s`, `2,967` frames, 12 verified shot boundaries), dual-1080p `TIER_DESCRIPTORS`, terminal source-frame invariant validation, and manifest-driven duration/fps helpers
- `src/lib/cinematic/cache.ts` — added `estimateDecodedMiB(width, height)` for `~7.91 MiB`/frame tracking
- `src/lib/cinematic/scheduler.ts` — exposed `currentManifest` getter
- `src/lib/cinematic/benchmark.ts` — recalibrated probes (`[0, 353, 900]` 30fps + `[0, 1800]` 60fps), full `1920x1080` draw-interval test, dual-1080p network gates (`>= 5.0 Mbps` for 30 FPS, `>= 15.0 Mbps` for 60 FPS), and off-thread decode median/p95 gates
- `src/components/cinematic/CinematicEngine.tsx` — manifest-driven timeline mapping, dynamic cache sizing (`8` frames ≈ `63.3 MiB` for 30 FPS / `<8 GB` RAM; `10` frames ≈ `79.1 MiB` for 60 FPS), proportional DPR<=2 canvas resolution cap, `hidden` canvas in `editorial` mode, `SCROLL_TRACK_PX = 4900`, and optional `?mode=60fps|30fps|editorial` override on eligible devices
- `src/components/cinematic/DiagnosticsPanel.tsx` — added decoded RGBA MiB and benchmark decode/draw/throughput readouts

### Documentation Updated (`Docs/01-ART-DIRECTION.md` untouched)
- `Docs/00-START-HERE.md`
- `Docs/02-ARCHITECTURE.md`
- `Docs/03-CINEMATIC-TIMELINE.md`
- `Docs/04-PERFORMANCE.md`
- `Docs/05-EDITORIAL-CONTENT.md` (added `"17.01.1971"` gate board date & `"Atal Tinkering Labs"` signage to Evidence Register as unapproved verification items)
- `Docs/06-ROADMAP.md`
- `PHASE-01-ASSET-UPGRADE-REPORT.md` (this report)

---

## 2. Final Asset Specifications

| Tier | Archive | Resolution | FPS | Frames | Stride | Terminal Source Frame | ZIP Size (Bytes / Decimal MB) | Per-Frame WebP Avg / p95 / Max |
|---|---|---|---|---:|---:|---:|---|---|
| **High** | `Docs/timeline2-1080p-60fps.zip` | `1920x1080` | `60` | `2,967` | `1` | `2966` (`49.45 s`) | `405,051,298` B (`405.05 MB`) | `136.4 KB` / `218.9 KB` / `342.4 KB` |
| **Standard** | `Docs/timeline2-1080p-30fps.zip` | `1920x1080` | `30` | `1,484` | `2` | `2966` (`49.45 s`) | `296,969,112` B (`296.97 MB`) | `200.0 KB` / `319.6 KB` / `488.3 KB` |
| **Poster** | `public/media/stills/entrance-gate.webp` | `1920x1080` | — | `1` | — | `0` (`0.00 s`) | `255,632` B (`255.6 KB`) | Unmodified frame `0` from 30 FPS tier |

---

## 3. Timeline Migration

- Removed all obsolete `42.05 s`, `2,523`-frame, `1,262`-frame, `720p-30fps`, and 9-shot assumptions from active code and documentation.
- Canonical timeline is now `manifest.source_duration` (`49.45` seconds), native `60` FPS (`2,967` source frames `0..2966`).
- Verified 12-shot boundaries (`[0, 540, 706, 842, 1132, 1270, 1437, 1498, 1661, 1801, 2281, 2632, 2967]`) are derived in `src/lib/cinematic/manifest.ts`, preserving Shot 04's native `15 Hz` stepped cadence (`14.17s–18.63s`) without interpolation.
- Both `60fps` (`frame_002966.webp`) and `30fps` (`frame_001483.webp`) map to canonical `sourceTime = 49.45 s` and terminate identically on source frame `2966`.

---

## 4. Measured Performance & Network/Cache Recalibration

- **Memory footprint:** Each `1920x1080` decoded RGBA `ImageBitmap` consumes `~7.91 MiB`. Cache is bounded to `8` frames (`~63.3 MiB` RGBA) for `30fps` or `< 8 GB` RAM and `10` frames (`~79.1 MiB` RGBA) for `60fps`, with immediate `bitmap.close()` on eviction and disposal.
- **Benchmark calibration:**
  - Probes `1080p/30fps` (`[0, 353, 900]`, `~400 KB`) first, measuring fetch throughput, `createImageBitmap` latency, and `1920x1080` canvas draw intervals independently.
  - Rejects `30fps` to `editorial` when `throughput < 5.0 Mbps`, `decode median > 25 ms`, `decode p95 > 45 ms`, or `draw p95 > 35 ms`.
  - Probes `1080p/60fps` (`[0, 1800]`, `~200 KB`; combined `~600 KB <= 1 MB` cap) only when `deviceMemory >= 8` (or absent), `hardwareConcurrency >= 4` (or absent), `effectiveType !== "3g"`, and `throughput >= 15.0 Mbps`; selects `60fps` when `decode median <= 14 ms`, `decode p95 <= 24 ms`, `draw p95 <= 18.5 ms`, `droppedOver16ms <= 1`, and `throughput >= 15.0 Mbps`.
  - Stale `navigator.connection.downlink` estimates no longer override actual measured throughput; `eligibility.ts` continues enforcing `saveData`, `2g`/`slow-2g`, `prefers-reduced-motion`, mobile widths (`< 768px`), and landscape phones (`coarsePointer && min(w,h) < 600px`) with **0** cinematic JS/frame requests.

---

## 5. Verification Results (All Run After Final Edit)

| Check / Scenario | Outcome | Key Measured Figures |
|---|---|---|
| `npm run typecheck` (`tsc --noEmit`) | **Passed** | `0` errors |
| `npm run lint` (`eslint .`) | **Passed** | `0` errors, `0` warnings |
| `npm run build` (`next build`) | **Passed** | `/` Static (`2.96 kB` route, `106 kB` First Load JS) |
| Dev Diagnostics (`--mode dev`, `1440x900`) | **Passed** | Benchmark selected `30fps` (`161 ms`, `599.9 KB`, dec p95 `25.4 ms`, draw p95 `7.0 ms`, `264.7 Mbps`); title faded `opacity=0` by `9.062 s`; all 12 shots mapped cleanly (`1..12`); mode switch at `24.725 s` (`30fps` `741` -> `editorial` -> `60fps` `1483`) held `0.000 s` drift; final frame `2966` drawn (`49.45 s`); `4x` rapid sweeps (`22,567.6 KB`, `140` evictions) showed `35.29 MiB -> 37.83 MiB` heap; simulated failure downgraded `60fps -> 30fps` cleanly |
| Prod Forced 60 FPS (`/?mode=60fps`, `1920x1080`) | **Passed** | `mode=60fps`, canvas `1920x1080`, final frame `2966` drawn, LCP `80 ms`, CLS `0`, `0` console/page errors |
| Prod Forced 30 FPS (`/?mode=30fps`, `1440x900`) | **Passed** | `mode=30fps`, canvas `1440x900`, final source `2966` / tier `1483` drawn, LCP `84 ms`, CLS `0`, `0` errors |
| Prod Desktop DPR=2 (`1440x900`, `deviceScaleFactor: 2`) | **Passed** | `mode=30fps`, canvas `1728x1080` (`1.60` aspect ratio = exact DOM ratio, capped at `1080` height, zero stretching), LCP `172 ms`, CLS `0` |
| Prod Desktop Auto (`1440x900`) | **Passed** | Headless cold-decode spike triggered conservative `editorial` fallback cleanly (`5` requests, LCP `680 ms`, CLS `0`) |
| Prod Throttled `2.0 Mbps` (`150 ms` RTT) | **Passed** | Clean fallback to `editorial` (`5` requests, LCP `528 ms`, CLS `0`) |
| Prod Failed Manifest (`route.abort`) | **Passed** | Clean fallback to `editorial`, poster `1920x1080` visible, LCP `64 ms`, CLS `0` |
| Prod Mobile Portrait (`390x844`, touch) | **Passed** | `eligible=false` (`viewport-mobile`), `mode=editorial`, **0** cinematic requests, **0** canvas, LCP `80 ms`, CLS `0` |
| Prod Mobile Landscape (`844x390`, touch) | **Passed** | `eligible=false` (`coarse-pointer-phone`), `mode=editorial`, **0** cinematic requests, **0** canvas, LCP `84 ms`, CLS `0` |
| Prod Reduced Motion (`1440x900`) | **Passed** | `eligible=false` (`reduced-motion`), `mode=editorial`, **0** cinematic requests, **0** canvas, LCP `120 ms`, CLS `0` |
| Prod Save-Data (`1440x900`) | **Passed** | `eligible=false` (`save-data`), `mode=editorial`, **0** cinematic requests, **0** canvas, LCP `84 ms`, CLS `0` |
| Keyboard & Back/Forward Nav | **Passed** | `Enter`/`Escape` menu toggle, `#editorial-arrival` anchor, `goBack`/`goForward` |

- Zero requests to obsolete `720p-30fps` across all runs; zero unintended CSS filters (`filter: none`); poster `1920x1080` `object-fit: cover` verified.
- Screenshots captured in `verification-artifacts/`: `desktop-hero.png`, `desktop-mid-scroll.png`, `desktop-final-frame.png`, `mobile-portrait.png`.

---

## 6. Remaining Limitations

1. **Cold `createImageBitmap` Decode Variance:** On `1080p` WebPs (`255 KB` opening frame), cold single-shot decode latency in headless Chrome occasionally exceeds `25–30 ms` on the initial probe, which conservatively falls back to `30fps` or `editorial` (as observed in `prod-desktop-auto-1440`). Live desktop visual QA can inspect both tiers directly via `http://127.0.0.1:3000/?mode=60fps` and `http://127.0.0.1:3000/?mode=30fps`.
2. **Emulated vs. Physical Hardware:** Checks ran on headless Chrome on a 16-core/16 GB Windows machine; real 8 GB older i3/i5 integrated graphics and physical mobile devices remain to be tested in Phase 05.
3. **Phase 02 Creative Decisions Pending:** Final chapter breaks, shot overlays, fade timings, emblem artwork, and verified school records (`17.01.1971`, ATL status, address, UDISE) await owner approval before Phase 02.

---

## 7. Rollback Instructions

Until manual approval is confirmed, the working Phase 01 assets are preserved in `verification-artifacts/rollback-phase01/` and `Docs/manjurmati-*.zip`. To roll back immediately:
1. Restore `public/media/cinematic/` from `verification-artifacts/rollback-phase01/cinematic/` and `public/media/stills/entrance-gate.webp` from `verification-artifacts/rollback-phase01/entrance-gate.webp`.
2. Revert `src/lib/cinematic/`, `src/components/cinematic/`, `src/content/school.ts`, `scripts/validate_and_extract.py`, and `Docs/` to the Phase 01 `42.05 s` / `2,523`-frame definitions, then run `npm run build`.
