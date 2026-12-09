# MANJURMATI HIGH SCHOOL — RUN 06 EDITORIAL MOTION, INSTITUTIONAL VOICE & PERFORMANCE REPORT

**Date:** 2026-12-10 (IST)  
**Pre-Run Checkpoint (`checkpoint-run5-identity`):** `f89865a` (`development`), `e994105` (`main`)  
**Run 06 Implementation Commit (`development`):** `0eab287`  
**Run 06 Live Release Commit (`main`):** `bfaef95b4d02c8c45d44af8eb30adef740af6da3` (`bfaef95`)  
**Status:** **PASS — Verified Live on Vercel & GitHub Pages (`noindex` Presentation Mode)**

---

## 1. Executive Summary

Run 06 transforms Manjurmati High School's visual experience with restrained editorial motion, replaces the homepage introduction with the school's three-paragraph institutional welcome rendered in Winchester College's wide left-aligned serif typography, removes continuous hero image zooming, and preserves **100** desktop performance and **99–100** mobile performance across all six routes and both hosting platforms:

- **Homepage Introduction:** Implemented the three left-aligned institutional paragraphs on Paper (`#F4F2ED`) in `Libre Baskerville` (`23 px` at `320px`, `29 px` at `640px`, `35 px` at `768px`, `42 px` at `1024px`, `48 px` at `1440px`, `52 px` at `1920px+`) inside a wide `max-w-[1180px]` measure inside the `1280px` rail (`intro-1440x900.png`, `intro-390x844.png`).
- **Exclusive Hero Word-by-Word Reveal (`#entrance`):** `LEARN TO RISE` remains a single semantic `<h1>` whose three words emerge upward from baseline clipping masks (`900 ms`, stagger `100 / 220 / 340 ms`, easing `cubic-bezier(0.22, 1, 0.36, 1)`), coordinated cleanly with crest fade/rise (`0 ms`), `MANJURMATI / HIGH SCHOOL` settle (`80 ms`), and `SINCE 1971` upward reveal (`460 ms`). Hero entrance photography stays immediately opaque with continuous zoom removed.
- **Website-Wide Editorial Scroll Reveals:** Single shared `IntersectionObserver` (`src/components/motion/EditorialMotionObserver.tsx`) driving grouped coherent block entrances across all six routes (`/`, `/heritage`, `/education`, `/campus-life`, `/admissions`, `/contact`). Zero GSAP, zero Lenis, zero Framer Motion, and zero per-word animation outside the homepage hero.
- **Fail-Open Accessibility & No-JS:** Inline bootstrap script + `prefers-reduced-motion: reduce` overrides + `focusin`, `hashchange`, and `popstate` listeners ensure `0` stuck invisible elements across reduced motion, JavaScript disabled, hash anchor navigation, keyboard Tab navigation, and fast/reverse scrolling.

---

## 2. Institutional Content & Documentary Verification Status

The implemented homepage introduction reads verbatim:

> Welcome to Manjurmati High School. Founded in 1971, Manjurmati is one of Lohardaga’s longest-established schools.
>
> We offer English-medium education from Nursery to Class V at Bal Vidyavesham, followed by education for boys and girls from Classes VI to X at Manjurmati, with learning supported in both Hindi and English.
>
> Discipline, character and the courage to face life lie at the heart of a Manjurmati education.

### Documentary Support & Owner Sign-Off Notes
- **Supported by existing visual campus records:** Establishment year (`1971`, gate signboard `"स्थापित- 17.01.1971"`), location (`Mahadev Ashram, Lohardaga`), and co-educational boys-and-girls composition.
- **Included directly from owner's Run 06 editorial wording (flagged for formal documentary confirmation in school records prior to public launch):**
  1. `"one of Lohardaga’s longest-established schools"` — faithfully restrained without claiming *"oldest school in Lohardaga"*, pending municipal/district comparison records.
  2. Exact Nursery–Class V **Bal Vidyavesham** wing span (`English-medium`) and **Classes VI–X** secondary span (`Hindi and English`), pending formal prospectus/JAC registration citation.

---

## 3. Motion System Architecture & Calibration

Full specification documented in [EDITORIAL-MOTION-SYSTEM.md](file:///C:/Projects/Manjurmati%20High%20School/Docs/EDITORIAL-MOTION-SYSTEM.md).

- **Unified Easing:** `cubic-bezier(0.22, 1, 0.36, 1)`.
- **Observer Configuration:** One `IntersectionObserver` per active route (`rootMargin: "0px 0px -6% 0px"`, `threshold: 0.05`), unobserving each `[data-editorial-reveal]` block immediately after entrance (`once per page visit`).
- **Calibrated Mobile vs Desktop Distances:**
  - `heading`: `16 px` mobile / `26 px` desktop (`900 ms`)
  - `block`: `18 px` mobile / `30 px` desktop (`1100 ms`)
  - `photo`: `18 px` mobile / `28 px` desktop (`1150 ms`)
  - `caption`: `10 px` mobile / `14 px` desktop (`800 ms`)
- **Excluded Surfaces:** Header controls (immediately interactive), footer links, contact records table rows, and internal hero headings (single block rise, never word-split).

---

## 4. Responsive, Accessibility & Progressive Enhancement Verification

Tested across **all 12 viewports** (`320×568`, `360×800`, `390×844`, `430×932`, `768×1024`, `1024×768`, `1280×720`, `1440×900`, `1920×1080`, `2560×1440`, `667×375-landscape`, `1280×620-short`) in [motion-and-matrix.json](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-06-verification/motion-and-matrix.json):

- **Overflow & Console Hygiene:** `0` horizontal overflow before or after scroll, `0` console errors, and `0` page errors on all 12 viewports.
- **Desktop / Mobile Introduction Scale (`intro-serif-copy`):** Left-aligned `textAlign: "left"`, `3` paragraphs, scaling `23 px -> 29 px -> 35 px -> 42 px -> 48 px (1440px) -> 52 px (1920px/2560px)`.
- **All 22 Homepage `[data-editorial-reveal]` Blocks:** `0` stuck invisible elements across all 12 viewports after scrolling down and reverse-scrolling back up.
- **Reduced Motion (`prefers-reduced-motion: reduce`):** `data-editorial-motion` stays unset (`null`), `0` hidden reveal blocks and `0` hidden hero words at `80 ms`.
- **JavaScript Disabled (`javaScriptEnabled: false`):** `data-editorial-motion` stays unset (`null`), `LEARN TO RISE` and all `3` introduction paragraphs render immediately at `opacity: 1` (`0` stuck blocks out of `22`).
- **Direct Anchor (`/#admissions`), Focus Navigation & Browser History:** Direct anchor navigation reveals all sections cleanly (`0` hidden); focusing an unrevealed section link triggers immediate reveal (`focusRevealWorked: true`); `Back` navigation and all 5 internal routes (`/heritage`, `/education`, `/campus-life`, `/admissions`, `/contact`) show `0` word-masked internal headings (`heroWordMasksInInternal: 0`) and `0` stuck elements.

---

## 5. 60-FPS Screen Recordings & Chrome Performance Trace

All eight motion scenarios were captured directly from Chrome CDP compositor frames and transcoded cleanly at **60 FPS** (`H.264`, `yuv420p`) under `Docs/run-06-verification/recordings/`:

| Recording File | Resolution | Captured Frames | Compressed Size |
| --- | --- | ---: | ---: |
| `01-desktop-hero-entrance.mp4` | `1440×900` | `121` | `232.8 KB` |
| `02-desktop-slow-scroll.mp4` | `1440×900` | `278` | `752.6 KB` |
| `03-desktop-normal-scroll.mp4` | `1440×900` | `556` | `886.9 KB` |
| `04-desktop-fast-scroll.mp4` | `1440×900` | `409` | `1,101.7 KB` |
| `05-mobile-hero-entrance.mp4` | `390×844` | `128` | `78.1 KB` |
| `06-mobile-scroll.mp4` | `390×844` | `578` | `262.6 KB` |
| `07-internal-education-scroll.mp4` | `1440×900` | `219` | `521.4 KB` |
| `08-desktop-reduced-motion.mp4` | `1440×900` | `144` | `2,214.5 KB` |

- **Chrome CDP Performance Trace ([performance-trace-summary.json](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-06-verification/performance-trace-summary.json)):** Over full homepage entrance + scroll (`8,902` trace events), only **`11` Layout events (`115.19 ms` total)**, **`189` Paint events (`16.53 ms` total)**, and **`0` long main-thread tasks `> 50 ms`** were recorded. *(Laboratory limitation: mobile behavior tested using Chrome DevTools Slow 4G & 4× CPU throttling emulation and `390×844` mobile profile rather than physical Android/iOS hardware.)*

---

## 6. Lighthouse Comparison (Baseline Run 05 vs Final Run 06)

### 6.1 Local Production Server (Presentation `noindex` Mode — All 6 Routes)

| Route | Profile | Baseline (`e994105`) Perf / A11y / BP / SEO | Final (`0eab287`) Perf / A11y / BP / SEO | Baseline LCP / CLS / TBT | Final LCP / CLS / TBT | Delta Bytes |
| --- | --- | --- | --- | --- | --- | ---: |
| `/` | Desktop | `100 / 100 / 100 / 66` | **`100 / 100 / 100 / 66`** | `234 ms` / `0.0017` / `0 ms` | `275 ms` / `0.0018` / `0 ms` | `+8 KB` (`766 -> 774`) |
| `/` | Mobile | `100 / 100 / 100 / 66` | **`100 / 100 / 100 / 66`** | `837 ms` / `0.0002` / `10 ms` | `1,009 ms` / `0.0008` / `60 ms` | `+5 KB` (`524 -> 529`) |
| `/heritage` | Desktop | `100 / 100 / 100 / 66` | **`100 / 100 / 100 / 66`** | `586 ms` / `0` / `0 ms` | `591 ms` / `0` / `0 ms` | `+8 KB` |
| `/heritage` | Mobile | `99 / 100 / 100 / 66` | **`100 / 100 / 100 / 66`** | `2,183 ms` / `0` / `11 ms` | `1,806 ms` / `0` / `13 ms` | `+6 KB` |
| `/education` | Desktop | `100 / 100 / 100 / 66` | **`100 / 100 / 100 / 66`** | `366 ms` / `0` / `0 ms` | `365 ms` / `0` / `0 ms` | `+8 KB` |
| `/education` | Mobile | `100 / 100 / 100 / 66` | **`100 / 100 / 100 / 66`** | `1,431 ms` / `0` / `19 ms` | `1,430 ms` / `0` / `9 ms` | `+6 KB` |
| `/campus-life` | Desktop | `100 / 100 / 100 / 66` | **`100 / 100 / 100 / 66`** | `548 ms` / `0` / `0 ms` | `547 ms` / `0` / `0 ms` | `+8 KB` |
| `/campus-life` | Mobile | `100 / 100 / 100 / 66` | **`100 / 100 / 100 / 66`** | `1,732 ms` / `0` / `11 ms` | `1,731 ms` / `0` / `12 ms` | `+5 KB` |
| `/admissions` | Desktop | `100 / 100 / 100 / 66` | **`100 / 100 / 100 / 66`** | `445 ms` / `0` / `0 ms` | `448 ms` / `0` / `0 ms` | `+8 KB` |
| `/admissions` | Mobile | `100 / 100 / 100 / 66` | **`100 / 100 / 100 / 66`** | `1,730 ms` / `0` / `15 ms` | `1,730 ms` / `0` / `24 ms` | `+6 KB` |
| `/contact` | Desktop | `100 / 100 / 100 / 66` | **`100 / 100 / 100 / 66`** | `387 ms` / `0` / `0 ms` | `387 ms` / `0` / `0 ms` | `+8 KB` |
| `/contact` | Mobile | `100 / 100 / 100 / 66` | **`100 / 100 / 100 / 66`** | `1,506 ms` / `0` / `33 ms` | `1,130 ms` / `0` / `32 ms` | `+5 KB` |

### 6.2 Isolated Indexable Production SEO Build (`SITE_MODE=production`, `/`)
- **Desktop:** Performance **`100`**, Accessibility **`100`**, Best Practices **`100`**, SEO **`100`** (`LCP 268 ms`, `CLS 0.0018`, `TBT 0 ms`, `775 KB`)
- **Mobile:** Performance **`99`**, Accessibility **`100`**, Best Practices **`100`**, SEO **`100`** (`LCP 1,023 ms`, `CLS 0.0008`, `TBT 96 ms`, `530 KB`)

### 6.3 Live Production Lighthouse (`main` Commit `bfaef95`)
- **Vercel (`https://manjurmati-high.vercel.app/`):**
  - Desktop: **Performance `100`**, Accessibility **`100`**, Best Practices **`100`**, SEO `66` *(noindex)* | `LCP 415 ms`, `CLS 0.0018`, `TBT 0 ms`, `762 KB`
  - Mobile: **Performance `99`**, Accessibility **`100`**, Best Practices **`100`**, SEO `66` *(noindex)* | `LCP 1,556 ms`, `CLS 0`, `TBT 88 ms`, `519 KB`
- **GitHub Pages (`https://krishna00s.github.io/Manjurmati-High/`):**
  - Desktop: **Performance `100`**, Accessibility **`100`**, Best Practices **`100`**, SEO `63` *(noindex)* | `LCP 524 ms`, `CLS 0.0018`, `TBT 0 ms`, `772 KB`
  - Mobile: **Performance `99`**, Accessibility **`100`**, Best Practices **`100`**, SEO `63` *(noindex)* | `LCP 1,913 ms`, `CLS 0.0008`, `TBT 37 ms`, `528 KB`

---

## 7. Build, Bundle & Deployment Artifact Comparison

- **JavaScript Payload (`next build`):** Shared chunk bundle remained **`103 kB`** (`119 kB -> 120 kB` first-load JS for `/`, `~1 kB` delta for `EditorialMotionObserver` + inline bootstrap).
- **Static Editorial Export (`out/`):**
  - Run 04 (`8.19 MB`) -> Run 05 with crest/favicon (`8.44 MB` / `8.05 MiB`) -> Run 06 (`8.56 MB` / `8.16 MiB`, `175` files, max file `258.2 KB`, `.nojekyll` present, zero cinematic frames included). The `+0.12 MB` (`~120 KB`) growth over Run 05 stems from inline motion styles across static HTML pages, 3-paragraph introduction markup, and the `EditorialMotionObserver` client module.
- **Preserved Cinematic Repository State:** `public/media/cinematic/1080p-30fps/` and `1080p-60fps/` remain intact on disk and excluded from deployed editorial artifacts (`cinematicCount: 0` on all live and local checks).
- **Live Hosting Confirmation (`bfaef95`, GitHub Actions run `48386589191` `success`):** Verified across all 6 routes on both Vercel (`noindex, nofollow, noimageindex`) and GitHub Pages (`noindex, nofollow, nocache`), confirming all scroll-revealed elements settle at `opacity: 1` (`0` stuck visible elements after 1600 ms transition completion).

---

## 8. Owner Review Package & Rollback Checkpoint

- **Owner Review Package:** `Docs/manjurmati-run-06-review-package.zip` (reports + key screenshots + all eight 60-FPS `.mp4` motion recordings).
- **Rollback Checkpoint:** Local Git branch `checkpoint-run5-identity` (`f89865a` `development` / `e994105` `main`) preserves the clean pre-Run 06 state if rollback is ever required.
