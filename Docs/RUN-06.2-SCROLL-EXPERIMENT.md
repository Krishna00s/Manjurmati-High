# MANJURMATI HIGH SCHOOL — RUN 06.2 ADAPTIVE SMOOTH SCROLLING EXPERIMENT

**Date:** 2026-12-10 (IST)  
**Branch:** `development` *(experimental A/B implementation only — **not merged into `main` or deployed publicly**)*  
**Production Baseline Preserved on `main`:** `0de9b13` (Run 06.1 — Native Scrolling)  
**Experiment Scope:** Variant A (`?scroll=native`, default) vs Variant B (`?scroll=lenis&lerp=0.08|0.10|0.12`)

---

## 1. Architecture & Isolation Design

To evaluate desktop wheel/trackpad smoothing cleanly without risking mobile payloads, regressions, or continuous idle CPU usage, the experiment introduces an isolated controller ([EditorialScrollExperiment.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/motion/EditorialScrollExperiment.tsx)) mounted alongside [EditorialMotionObserver.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/motion/EditorialMotionObserver.tsx) in [layout.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/app/layout.tsx), plus scoped CSS rules in [globals.css](file:///C:/Projects/Manjurmati%20High%20School/src/app/globals.css) and `scrollToTop` coordination in [SiteFooter.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/editorial/SiteFooter.tsx):

- **Variant A — Control (Default & `?scroll=native`):** Native browser scrolling and CSS `scroll-behavior: smooth`. Zero Lenis code is fetched or executed (`lenis` is isolated behind an explicit dynamic `import("lenis")`).
- **Variant B — Adaptive Lenis (`?scroll=lenis&lerp=0.08|0.10|0.12`):**
  - **Local Development-Only Gate:** Runs only on local hosts (`localhost` / `127.0.0.1` / `[::1]` / non-production) when `?scroll=lenis` is explicitly passed.
  - **Strict Desktop Pointer Eligibility Before Dynamic Import:** Requires viewport `>= 1024 px`, `(pointer: fine)`, `!(pointer: coarse)`, `(hover: hover)`, `!prefers-reduced-motion: reduce`, `!navigator.connection.saveData`, and connection faster than `2g`/`slow-2g` **before** calling `import("lenis")`.
  - **Interaction & Power Discipline:** Configures `lenis@1.3.30` with `autoRaf: true` (automatically halts `requestAnimationFrame` when inertia finishes), `smoothWheel: true`, `syncTouch: false` (preserving native touch physics), `anchors: true` (respecting `scroll-margin-top`), `allowNestedScroll: true`, `stopInertiaOnNavigate: true`, `respectReducedMotion: true`, `prevent` exclusion on `#manjurmati-navigation-drawer` and `[aria-roledescription='carousel']`, `MutationObserver` stopping/starting Lenis with the drawer body scroll lock, and automatic instance destruction if viewport shrinks `< 1024 px` or reduced motion is enabled.

### Build Verification (`next build` — `.next-pages`)
- `npm run typecheck` (`tsc --noEmit`): exit `0`
- `npm run lint` (`eslint .`): exit `0`
- `First Load JS` on `/` remained unchanged at **`120 kB`** (`103 kB` shared chunk). `lenis` (`21.76 KB` uncompressed async chunk `691.1c3ae3bb82f87653.js`) is emitted separately and never bundled into shared chunks.

---

## 2. Gating & Dynamic Payload Verification

Measured via Playwright Chromium against the local production server ([ab-scroll-benchmark.json](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-06.2-verification/ab-scroll-benchmark.json)):

| Test Case | Resulting `data-editorial-scroll` | Reason Attribute | JS Files Loaded | Total Uncompressed JS | Async Lenis Chunk Loaded? |
| --- | --- | --- | ---: | ---: | --- |
| `desktop-native-switch` (`1440×900`, `/?scroll=native`) | `native` | `ab-switch-native` | `14` | `413.95 KB` | **No** (`0 B`) |
| `desktop-lenis-enabled` (`1440×900`, `/?scroll=lenis&lerp=0.10`) | `lenis` | `ok` (`lerp="0.1"`) | `15` | `435.72 KB` | **Yes** (`21.76 KB` / `+7 KB` gzipped transfer) |
| `mobile-lenis-blocked` (`390×844`, touch, `/?scroll=lenis`) | `native` | `viewport-below-desktop` | `11` | `413.11 KB` | **No** (`0 B`) |
| `desktop-reduced-motion-blocked` (`1440×900`, `reduce`) | `native` | `reduced-motion` | `14` | `413.95 KB` | **No** (`0 B`) |
| `desktop-resize-teardown` (`1440×900 -> 900×800`) | `lenis` -> `native` | `viewport-below-desktop` | — | — | Destroyed cleanly (`__editorialLenis: false`, `.lenis` class removed) |

---

## 3. Lighthouse A/B Comparison (3 Cold-Cache Runs Each, Local Production Server)

Source: [lighthouse-ab-summary.json](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-06.2-verification/lighthouse-ab/lighthouse-ab-summary.json) (`noindex` staging header causes expected `SEO: 66` across all variants).

| Variant & Profile | Median Perf / A11y / BP / SEO | Run Perf Scores | Median LCP / FCP | Median CLS | Median TBT | Main Thread / JS Bootup | Total KB (`JS KB` / Reqs) |
| --- | --- | --- | --- | ---: | ---: | --- | ---: |
| **Variant A Desktop** (`/?scroll=native`) | **`100 / 100 / 100 / 66`** | `[100, 100, 100]` | `266 ms` / `266 ms` | `0.0018` | **`0 ms`** | `340 ms` / `59 ms` | `776 KB` (`126 KB` JS / `37` req) |
| **Variant B Desktop** (`/?scroll=lenis&lerp=0.10`) | **`100 / 100 / 100 / 66`** | `[100, 100, 100]` | `258 ms` / `258 ms` | `0.0018` | **`0 ms`** | `345 ms` / `78 ms` | `783 KB` (`133 KB` JS / `38` req) |
| **Variant A Mobile** (`/?scroll=native`) | **`100 / 100 / 100 / 66`** | `[100, 100, 94]` | `1,020 ms` / `1,020 ms` | `0.0008` | `90 ms` | `1,419 ms` / `335 ms` | `531 KB` (`124 KB` JS / `28` req) |
| **Variant B Mobile** (`/?scroll=lenis&lerp=0.10`) | **`100 / 100 / 100 / 66`** | `[100, 100, 100]` | `886 ms` / `886 ms` | `0.0008` | `17 ms` | `781 ms` / `165 ms` | `531 KB` (`124 KB` JS / `28` req) |

**Lighthouse Delta Summary:**
- Desktop Performance remains **100**, TBT remains **`0 ms`**, CLS remains **`0.0018`**, Accessibility/Best Practices remain **100**; compressed transfer delta on desktop is **`+7 KB`** (`126 KB -> 133 KB` JS, `37 -> 38` requests).
- Mobile visitors receive **zero** additional JS (`124 KB` identical JS across both variants, `28` identical requests).

---

## 4. Scroll Physics, Frame Consistency, CPU Usage & Idle Telemetry

Tested via Chrome DevTools Protocol (`Tracing` + per-frame `requestAnimationFrame` sampling) on desktop `1440×900` under both **`1x` normal CPU** and **`4x` CPU throttling** across `native`, `lenis (0.08)`, `lenis (0.10)`, and `lenis (0.12)` ([ab-scroll-benchmark.json](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-06.2-verification/ab-scroll-benchmark.json)):

### 4.1 Stepped Mouse-Wheel Input (`16 × 120 px` notches at `85 ms` intervals = `1,920 px`)

| Arm & CPU Profile | Moving Frames | Median / Max Step (`px`) | Median / p95 / Max Frame (`ms`) | Dropped (`>20 ms` / `>33 ms`) | First Response / Tail Settle (`ms`) | CDP `RunTask` / Script (`ms`) | Long Tasks (`>50 ms`) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `native` (`1x`) | `16` | `120` / `120` | `6.9` / `7.8` / `28.3` | `1` / `0` | `18.4` / `0` | `4,108.4` / `235.9` | `0` |
| `lenis-0.08` (`1x`) | `327` | `7` / `10` | `7.0` / `7.9` / `9.3` | **`0`** / `0` | `23.3` / `1,005.4` | `4,392.9` / `290.4` | `0` |
| `lenis-0.10` (`1x`) | `309` | `7` / `11` | `6.9` / `7.9` / `9.0` | **`0`** / `0` | `22.4` / `943.0` | `4,259.3` / `263.3` | `0` |
| `lenis-0.12` (`1x`) | `302` | `6` / `14` | `6.9` / `7.6` / `8.7` | **`0`** / `0` | `29.2` / `756.0` | `4,196.7` / `235.2` | `0` |
| `native` (`4x` CPU) | `16` | `120` / `120` | `7.1` / `15.6` / `33.3` | `9` / `1` | `32.6` / `0` | `5,286.3` / `847.9` | `0` |
| `lenis-0.08` (`4x` CPU) | `287` | `6` / `27` | `7.5` / `13.9` / `32.6` | `3` / `0` | `37.9` / `991.9` | `6,354.2` / `1,115.7` | `0` |
| `lenis-0.10` (`4x` CPU) | `278` | `6` / `32` | `7.2` / `13.6` / `27.5` | `4` / `0` | `30.7` / `916.9` | `5,826.9` / `940.4` | `0` |
| `lenis-0.12` (`4x` CPU) | `302` | `6` / `18` | **`7.0` / `10.7` / `19.4`** | **`0` / `0`** | `26.3` / `749.2` | `5,403.2` / `869.5` | `0` |

### 4.2 Fine-Delta Trackpad Input (`75 × 24 px` at `16 ms` intervals) & Pure Idle Window (`2,500 ms`)

| Arm & CPU Profile | Trackpad Moving Frames | Trackpad Max Step (`px`) | Trackpad p95 Frame (`ms`) | Trackpad Dropped (`>20 ms`) | Idle `2.5s` `rAF` Count | Idle `2.5s` Script (`ms`) | Idle `RunTask` (`ms`) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `native` (`1x`) | `75` | `24` | `7.9` | `0` | **`0`** | `0` | `3.9` |
| `lenis-0.08` (`1x`) | `451` | `6` | `7.5` | `0` | **`0`** | `0` | `8.18` |
| `lenis-0.10` (`1x`) | `437` | `6` | `7.4` | `0` | **`0`** | `0` | `8.74` |
| `lenis-0.12` (`1x`) | `425` | `6` | `7.4` | `0` | **`0`** | `0` | `6.36` |
| `native` (`4x` CPU) | `75` | `24` | `12.0` | `0` | **`0`** | `0` | `6.28` |
| `lenis-0.12` (`4x` CPU) | `479` | `9` | `9.7` | `0` | **`0`** | `0` | `7.66` |

**Key Telemetry Findings:**
1. **Zero Idle Polling Confirmed:** In all four arms (`native`, `0.08`, `0.10`, `0.12`), idle `2.5s` traces show **`rafCount: 0`** and **`scriptMs: 0`**, proving Lenis `autoRaf: true` completely suspends frame callbacks when not actively scrolling.
2. **Mouse-Wheel Smoothness (`lerp` Sensitivity):**
   - `native` moves in `16` instantaneous `120 px` stair-steps.
   - `0.08` lingers for `1,005 ms` after final wheel input and adds `+20.2%` CPU `RunTask` work under `4x` CPU throttling.
   - `0.10` lingers `943 ms` (`+10.2%` `4x` CPU overhead, `4` frames `>20 ms` under `4x`).
   - **`0.12`** achieves continuous motion (`medianStepPx: 6 px`, `maxStepPx: 14 px` at `1x`), crisp responsiveness (`756 ms` settle), **`0` dropped frames `> 20 ms` on both `1x` and `4x` CPU** (`maxFrameMs: 19.4 ms`), and minimal CPU overhead (`+2.2%` `RunTask` vs native on both `1x` and `4x`).

---

## 5. Interactive Parity & Comparative 60-FPS Recordings

All interactive systems were verified under Variant B (`?scroll=lenis&lerp=0.10`, [ab-parity-followup.json](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-06.2-verification/ab-parity-followup.json) & [ab-scroll-benchmark.json](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-06.2-verification/ab-scroll-benchmark.json)):
- **Drawer Scroll Lock:** Opening the navigation drawer stops Lenis (`lenis.isStopped: true`), locking background wheel scroll (`delta: 0 px` at `1,680 px` offset), and `Escape` restores `isStopped: false`.
- **Horizontal Carousel Snap:** Clicking `"Next discovery item"` advances `scrollLeft` (`0 -> 435 px`) identically with native CSS scroll-snap preserved.
- **Anchors, Keyboard, Back-to-Top & History:** Same-page `#admissions` anchor lands at exact `scroll-margin-top` offset (`scrollY: 1,567`, `admissionsTop: 106 px`), `PageDown` scrolls `+787 px`, Footer Back-to-Top settles cleanly at `scrollY: 0`, cross-route navigation (`/` -> `/admissions` -> browser `Back`) produces `0` console errors and `0` page errors.
- **Note on Hardware Inputs:** Stepped wheel (`mouse.wheel`), high-frequency trackpad deltas, and CDP synthetic touch gestures (`Input.synthesizeScrollGesture`) were executed via headless Chromium emulation rather than physical mouse/trackpad hardware; touch hardware inertia feel could not be tested physically in this environment.

Comparative **60 FPS** compositor recordings saved under `Docs/run-06.2-verification/recordings/` ([recordings-summary.json](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-06.2-verification/recordings-summary.json)):
- `01-variant-a-native-wheel.mp4` (`1440×900`, `307` frames, `1,107.0 KB`)
- `02-variant-b-lenis-0.08-wheel.mp4` (`1440×900`, `267` frames, `2,077.9 KB`)
- `03-variant-b-lenis-0.10-wheel.mp4` (`1440×900`, `258` frames, `2,035.9 KB`)
- `04-variant-b-lenis-0.12-wheel.mp4` (`1440×900`, `280` frames, `2,120.5 KB`)
- `05-mobile-native-touch-390x844.mp4` (`390×844` touch fallback, `381` frames, `884.5 KB`, `scrollY: 1680`, `scrollAttr: "native"`)

---

## 6. Acceptance Criteria Assessment & Recommendation

| Acceptance Criterion | Status | Observed Evidence |
| --- | --- | --- |
| Noticeable visual improvement over native mouse wheel | **Pass** | Eliminates `120 px` wheel stair-stepping (`maxStepPx: 14 px` at `0.12`, `302` interpolated frames vs `16`) |
| Responsive without sluggish inertia | **Pass (`0.12`)** | `0.12` settles in `756 ms` (vs `1,005 ms` for `0.08` and `943 ms` for `0.10`) |
| No meaningful performance regression | **Pass (`0.12`)** | `0` long tasks, `+2.2%` CPU `RunTask`, `+7 KB` async desktop JS |
| Accessibility & `prefers-reduced-motion` intact | **Pass** | Lighthouse A11y **100**; reduced-motion skips Lenis download completely |
| Drawer, sticky header, carousel, anchors, keyboard, history intact | **Pass** | Full behavioral parity verified in automated tests |
| Zero Lenis payload sent to mobile visitors | **Pass** | Mobile Lighthouse (`100` Perf) & Playwright confirm `0 B` Lenis JS loaded |
| Desktop Performance remains at or near 100 | **Pass** | Median Desktop Performance **`100`** (`TBT 0 ms`) across 3 cold-cache runs |
| SEO architecture unaffected | **Pass** | Zero changes to metadata, canonical/robots, sitemap, or structured data |

### Recommendation

1. **Public Production (`main`):** **Retain Variant A (Native Scrolling)** as live on `main` (`0de9b13`) until the project owner personally inspects the local A/B switch (`?scroll=native` vs `?scroll=lenis&lerp=0.12`) and comparative `.mp4` recordings.
2. **Next Release Decision (If Approved):** **Enable Variant B using `lerp: 0.12`** (not `0.08` or `0.10`) gated identically to our desktop fine-pointer/hover + reduced-motion + save-data checks via dynamic `import("lenis")` and `autoRaf: true`. Among the tested curves, `0.12` delivered the cleanest visual smoothing without lingering tail lag (`756 ms`), the lowest CPU delta (`+2.2%`), and **`0` dropped frames (`> 20 ms`)** even under `4x` CPU throttling.
