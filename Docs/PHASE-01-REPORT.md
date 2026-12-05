# Phase 01 Implementation Report — Manjurmati High School

**Status:** Phase 01 complete; awaiting owner review and Phase 02 approval.  
**Scope:** Foundation, archive validation and extraction, editorial-first shell, shared design tokens, typed manifest and timeline mapping, dynamically loaded adaptive cinematic engine, dev-only diagnostics, and verification. No full website, fabricated institutional claims, or future route implementations were introduced.

---

## 1. Initial Workspace Inspection & Archive Validation

### Workspace State Before Implementation
Before Phase 01 changes, `C:\Projects\Manjurmati High School` contained only the `Docs/` directory with `00-START-HERE.md` through `07-ANTIGRAVITY-PHASE-01.md` and the two source ZIP archives. No `package.json`, `src/`, `public/`, or `.git` repository existed.

### Source Archive Validation Results
Both archives in `Docs/` were preserved unmodified and validated for ZIP CRC integrity (`zipfile.testzip()`), path traversal safety, `manifest.json` schema, sequential frame filenames, WebP header dimensions, and byte sizes:

| Metric | `Docs/manjurmati-1080p-60fps.zip` | `Docs/manjurmati-720p-30fps.zip` |
|---|---|---|
| Archive size (bytes) | 191,875,284 (191.88 MB decimal / 182.99 MiB) | 47,647,221 (47.65 MB decimal / 45.44 MiB) |
| Hard archive budget (`04-PERFORMANCE.md`) | <= 200 MB decimal (Pass) | <= 50 MB decimal (Pass) |
| ZIP CRC check (`testzip`) | `None` (0 corrupt entries) | `None` (0 corrupt entries) |
| Unsafe paths | None (`[]`) | None (`[]`) |
| Frame count | 2,523 (`frame_000000.webp` .. `frame_002522.webp`) | 1,262 (`frame_000000.webp` .. `frame_001261.webp`) |
| Sequential naming valid | Yes | Yes |
| Verified WebP dimensions (all frames) | `1920x1080` (0 mismatches) | `1280x720` (0 mismatches) |
| Uncompressed WebP total (bytes) | 191,562,120 | 47,490,422 |
| Frame size min / max / avg (bytes) | 72,242 / 77,500 / 75,926.3 | 35,986 / 38,500 / 37,631.1 |

### Manifest Schemas Observed
- `public/media/cinematic/1080p-60fps/manifest.json`:
  `{"fps": 60, "width": 1920, "height": 1080, "frame_count": 2523, "source_duration": 42.05, "source_fps": 60, "source_frame_stride": 1, "first_index": 0, "pattern": "frames/frame_%06d.webp"}`
- `public/media/cinematic/720p-30fps/manifest.json`:
  `{"fps": 30, "width": 1280, "height": 720, "frame_count": 1262, "source_duration": 42.05, "source_fps": 60, "source_frame_stride": 2, "first_index": 0, "pattern": "frames/frame_%06d.webp"}`

### Discrepancies & Visual Frame Inspection
- No manifest or archive discrepancies against `03-CINEMATIC-TIMELINE.md` and `04-PERFORMANCE.md`.
- End-of-timeline alignment: `clamp(1, 0, 1) * 42.05 = 42.05`. `min(2522, floor(42.05 * 60)) = 2522` (60 FPS) and `min(1261, floor(42.05 * 30)) = 1261` (30 FPS, source frame `1261 * 2 = 2522`), so both tiers terminate on the exact same source frame.
- Visual inspection of extracted frames confirmed:
  - `frame_000000.webp` (0.0s): closed cobalt-and-brass entrance gate with school signboard above. Copied directly (36,826 bytes) to `public/media/stills/entrance-gate.webp` as the lightweight editorial poster.
  - `frame_000150.webp` at 30 FPS (`5.0s`, source frame 300): gate begins parting; opening typography fades smoothly across `2.4s–4.6s` so it is gone (`opacity: 0`) before the gate opens.
  - `frame_000269.webp` -> `frame_000270.webp` (`9.0s`, source frame 540): exact cut from gate reveal to achievement board.

---

## 2. Extraction & Deployment Strategy

- **Local Extraction:** `scripts/validate_and_extract.py` (invoked via `npm run extract:frames`) performs CRC validation, path-traversal checks, manifest validation, and WebP dimension verification before extracting into:
  - `public/media/cinematic/1080p-60fps/`
  - `public/media/cinematic/720p-30fps/`
- **Git Exclusion:** `.gitignore` excludes `Docs/*.zip`, `public/media/cinematic/`, `node_modules/`, `.next/`, `out/`, and `verification-artifacts/` so large binary archives and extracted frame sets are never committed to Git.
- **Caching & Hosting:** `next.config.ts` sets `Cache-Control: public, max-age=31536000, immutable` on `/media/cinematic/:path*` and keeps `images: { unoptimized: true }` for static-compatible portability. Static export (`output: "export"`) vs CDN bucket hosting for the ~239 MB extracted frame assets is intentionally deferred to Phase 05 after verifying hosting provider file-count/size limits and egress rules.

---

## 3. Architecture Overview

- **Editorial-First Shell (`src/app/page.tsx`, `src/app/layout.tsx`, `src/components/editorial/SiteHeader.tsx`, `src/components/editorial/EditorialShell.tsx`):**
  - Renders static HTML immediately with the genuine entrance gate poster (`public/media/stills/entrance-gate.webp`, 36.8 KB), self-hosted `Libre Baskerville` + `Inter` (`next/font/google`), Cobalt & Paper CSS tokens (`src/app/globals.css`), single `<h1>`, upper-right `Menu` drawer (page anchors + non-interactive reserved chapter names only), and minimal Phase 01 arrival section (`#editorial-arrival`).
  - Browser `/favicon.ico` 404s are avoided via `icons: { icon: "data:," }` in metadata without inventing an unapproved school crest.
- **Content Separation (`src/content/school.ts`):**
  - Holds provisional opening copy (`"Welcome to"`, `"Manjurmati High School"`, `"Explore with us"`), `emblemAvailable: false`, poster metadata, and typed `reservedRoutes` metadata (`/education`, `/heritage`, `/school-life`, `/beyond-manjurmati`, `/people`, `/admissions`, `/contact`, `/bal-vidyavesham`) without exposing dead routes.
- **Eligibility & Dynamic Import Gate (`src/lib/cinematic/eligibility.ts`, `src/components/cinematic/CinematicGate.tsx`):**
  - Evaluates viewport width (`>= 768px`), coarse-pointer landscape phone guard (`coarsePointer && min(width, height) < 600`), `prefers-reduced-motion: reduce`, `navigator.connection.saveData`, `2g`/`slow-2g`, and `createImageBitmap` support *before* dynamically importing `CinematicEngine`.
  - Ineligible sessions never load `gsap`, `ScrollTrigger`, `CinematicEngine`, manifests, or WebP frames.
- **Manifest & Canonical Timeline (`src/lib/cinematic/manifest.ts`, `src/lib/cinematic/types.ts`):**
  - Validates fetched manifests at runtime and maps canonical normalized scroll progress `[0, 1]` -> `sourceTime = progress * 42.05` -> tier frame index `min(frame_count - 1, floor(sourceTime * fps))`.
- **Bounded Cache, Scheduler & Scroll Engine (`src/lib/cinematic/cache.ts`, `src/lib/cinematic/scheduler.ts`, `src/components/cinematic/CinematicEngine.tsx`):**
  - `FrameCache`: capacity `10` decoded `ImageBitmap`s (within 8–12 target), prioritizing current target + scroll direction and calling `bitmap.close()` immediately on eviction or disposal.
  - `FrameScheduler`: bounded concurrency `3` (within 2–4 target), forward/reverse lookahead, automatic `AbortController` cancellation for stale requests (`distance > 12` at 30 FPS / `> 20` at 60 FPS), and stall tracking (`>= 3` consecutive failures triggers downgrade).
  - `CinematicEngine`: GSAP `ScrollTrigger` (`pin: true`, `scrub: true`, `end: "+=4200"`, `anticipatePin: 1`) updates target progress only; `requestAnimationFrame` draws only when dirty, caps canvas backing resolution to the selected tier and `min(devicePixelRatio, 2)`, falls back to nearest cached bitmap (never black flashes), and cleans up triggers, rAF, listeners, and bitmaps on unmount.
- **Development-Only Diagnostics (`src/components/cinematic/DiagnosticsPanel.tsx`):**
  - Rendered only when `process.env.NODE_ENV === "development"`; excluded from production builds (`hasDiagPanel: false` verified). Supports manual `editorial` / `30fps` / `60fps` switching at preserved progress and simulated fetch failure testing.

---

## 4. Mode Selection Thresholds & Fallback Rules (`src/lib/cinematic/benchmark.ts`)

1. **Eligibility Gate (Pre-JS):**
   - `editorial` immediately (zero cinematic JS/media) if `prefers-reduced-motion: reduce`, `saveData === true`, `effectiveType` in `["slow-2g", "2g"]`, `viewportWidth < 768`, or `coarsePointer && min(viewportWidth, viewportHeight) < 600`.
2. **Progressive Benchmark Probe (<= 1 MB cap, <= 2500 ms timeout):**
   - Step 1 fetches & decodes 3 representative 720p frames (`[0, 150, 300]`, ~110.2 KB) and measures 4-step `requestAnimationFrame` canvas draw intervals; decoded `ImageBitmap`s are seeded directly into `FrameCache` if 30 FPS is selected.
   - **Editorial fallback** if timeout (`> 2500 ms`), `< 2` decoded frames, `decode p95 > 22 ms`, `draw p95 > 35 ms`, or measured fetch throughput `< 2.5 Mbps`.
   - Step 2 probes 2 frames of 1080p (`[0, 300]`) only when optional device/network hints permit (`deviceMemory >= 8` or absent, `hardwareConcurrency >= 4` or absent, `effectiveType === "4g"` or absent, `downlink >= 10` or absent, and 720p throughput `>= 12 Mbps`).
   - **60 FPS (`1920x1080`)** selected only if 1080p probe achieves `decode p95 <= 11 ms`, `draw p95 <= 18.5 ms`, `<= 1` frame over `18.5 ms`, and throughput `>= 12 Mbps`.
   - **30 FPS (`1280x720`)** selected otherwise when Step 1 meets the `33.33 ms` budget.
3. **Runtime Downgrade Hysteresis:**
   - `>= 3` consecutive fetch/decode failures trigger a downgrade (`60fps -> 30fps -> editorial`) with a `4000 ms` cooldown and no automatic upgrade during active scroll.

---

## 5. Files Created

- `.gitignore`
- `package.json`, `package-lock.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`
- `scripts/validate_and_extract.py`
- `scripts/verify-phase-01.mjs`
- `public/media/stills/entrance-gate.webp`
- `src/app/globals.css`, `src/app/layout.tsx`, `src/app/page.tsx`
- `src/content/school.ts`
- `src/components/editorial/SiteHeader.tsx`, `src/components/editorial/EditorialShell.tsx`
- `src/lib/cinematic/types.ts`, `src/lib/cinematic/manifest.ts`, `src/lib/cinematic/eligibility.ts`, `src/lib/cinematic/cache.ts`, `src/lib/cinematic/scheduler.ts`, `src/lib/cinematic/benchmark.ts`
- `src/components/cinematic/CinematicGate.tsx`, `src/components/cinematic/CinematicEngine.tsx`, `src/components/cinematic/DiagnosticsPanel.tsx`
- `Docs/PHASE-01-REPORT.md`

---

## 6. Commands & Verification Results

All build and browser checks below were re-run after the final code edit (`DiagnosticsPanel.tsx` positioning) and passed with exit code `0`:

| Check | Command | Result |
|---|---|---|
| TypeScript check | `npm run typecheck` (`tsc --noEmit`) | Passed (0 errors) |
| ESLint check | `npm run lint` (`eslint .`) | Passed (0 errors, 0 warnings) |
| Production build | `npm run build` (`next build`) | Passed (`/` static, 2.96 kB route, 106 kB First Load JS) |
| Dev browser suite | `node scripts/verify-phase-01.mjs --mode dev` (against `next dev` on `:3000`) | Passed (scroll forward/reverse, title fade before 5s, mode switching preserving `24.609s`, simulated failure downgrade, 3x sweep memory check) |
| Prod browser suite | `node scripts/verify-phase-01.mjs --mode prod` (against `next start` on `:3001`) | Passed (desktop, mobile portrait/landscape, reduced motion, Save-Data, 1.5 Mbps throttled, failed manifest abort, keyboard + back/forward) |

---

## 7. Measured Network, Timing, and Memory Observations

Captured via headless Google Chrome (`Playwright-core`, `--enable-precise-memory-info`) on this Windows host (`16` logical cores, `deviceMemory: 16` reported; results are local host/emulated measurements, not field RUM):

| Scenario | Mode Selected | Eligible / Reason | Cinematic Requests | Initial LCP (ms) | CLS | Console / Page Errors |
|---|---|---|---|---|---|---|
| Prod Desktop `1440x900` | `30fps` | `true` / `ok` | 9 (2 manifests + sample/viewport frames) | 380 | 0 | 0 / 0 |
| Prod Mobile Portrait `390x844` (touch) | `editorial` | `false` / `viewport-mobile` | **0** | 64 | 0 | 0 / 0 |
| Prod Mobile Landscape `844x390` (touch) | `editorial` | `false` / `coarse-pointer-phone` | **0** | 56 | 0 | 0 / 0 |
| Prod Reduced Motion `1440x900` | `editorial` | `false` / `reduced-motion` | **0** | 60 | 0 | 0 / 0 |
| Prod Save-Data `1440x900` | `editorial` | `false` / `save-data` | **0** | 56 | 0 | 0 / 0 |
| Prod Throttled `1.5 Mbps`, `150 ms` RTT | `editorial` (timeout fallback) | `true` / `ok` | 5 (aborted at 2.5s cap) | 532 | 0 | 0 / 0 |
| Prod Failed Manifest (`route.abort`) | `editorial` | `true` / `ok` | 2 (aborted) | 64 | 0 | 0 / 0 |

### Engine & Memory Measurements (Dev Diagnostics Session)
- **Benchmark:** Completed in `48 ms`, transferring `110.2 KB` (720p sample `[0, 150, 300]`). Selected `30fps` automatically because Chromium's `navigator.connection.downlink` estimator reported `1.65` Mbps (`< 10` Mbps threshold). Initial 30 FPS decode p95: `6.4 ms`, draw p95: `0.1 ms`, total initial transfer `256.0 KB`.
- **Title Fade & Pin Release:** At `progress = 0.2926` (`12.305 s`, frame `369`), opening title opacity measured `0`; at `progress = 1.0`, pinning released cleanly into `#editorial-arrival` (`arrivalTop = 185 px`).
- **Mode Switching at Fixed Progress (`progress = 0.5852`, `sourceTime = 24.609 s`):**
  - `30fps` (`frame 738`) -> `editorial` (`time 24.609 s`) -> `60fps` (`frame 1476`, `time 24.609 s`). Zero progress drift across switches.
- **Repeated Scroll Sweeps (3x full forward/reverse sweeps in `60fps`):**
  - Cache stayed strictly bounded at `10/10` (`47` hits / `23` misses, `100` frames evicted and closed).
  - Total transferred across benchmark + sweeps: `8,278.3 KB`; `60fps` decode p95: `12.2 ms`, draw p95: `0.1 ms`.
  - Chrome `usedJSHeapSize`: `36,894,415` bytes (`35.19 MiB`) before sweeps -> `37,206,326` bytes (`35.48 MiB`) after sweeps (`+311.9 KB` delta, confirming bounded heap with no `ImageBitmap` leak).
- **Simulated Failure:** Toggling `Fail: ON` and scrolling triggered `Downgraded 60fps -> 30fps: Sustained frame load failures (3 consecutive)` cleanly with 0 uncaught errors.
- **Screenshots Saved (local `verification-artifacts/`):** `desktop-hero.png`, `desktop-mid-scroll.png`, `desktop-arrival.png`, `mobile-portrait.png`.

---

## 8. Known Limitations & Next Steps

### Known Limitations
1. **Network Information `downlink` Hint Sensitivity:** Chromium reported `navigator.connection.downlink = 1.65` on localhost, causing the conservative `downlinkMbps >= 10` pre-probe gate to select `30fps` without probing `1080p/60fps`. In Phase 02/05 we can evaluate relaxing the `downlink` pre-gate when `127.0.0.1` or measured 720p throughput is high, while keeping real throughput measurement authoritative.
2. **Physical Hardware Not Tested:** Measurements were recorded on a 16-core/16 GB Windows machine with Chrome headless emulation; physical 8 GB older i3/i5 integrated-graphics hardware and real mobile devices remain to be tested in Phase 05.
3. **Unverified School Metadata & Emblem:** Emblem artwork, verified founding year, address, UDISE, staff/alumni content, and future route copy remain intentionally omitted pending school verification.
4. **Asset Hosting:** Extracted frames (`~239 MB` combined) are currently served locally from `public/media/cinematic/`; final CDN/static hosting architecture will be decided in Phase 05.

### Next Steps (Awaiting Approval for Phase 02)
- Review Phase 01 report and visual screenshots (`desktop-hero.png`, `desktop-mid-scroll.png`, `desktop-arrival.png`, `mobile-portrait.png`).
- Upon Phase 02 authorization: inspect representative frames across all 9 shots (`03-CINEMATIC-TIMELINE.md`) and art-direct exact shot overlays, chapter colour transitions, typography legibility, and opening composition refinements.
