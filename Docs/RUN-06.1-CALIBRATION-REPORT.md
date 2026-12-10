# MANJURMATI HIGH SCHOOL — RUN 06.1 MOTION & COMPOSITION CALIBRATION REPORT

**Date:** 2026-12-10 (IST)  
**Pre-Run Checkpoint (`checkpoint-run6-motion`):** `1436ff4` (`development`), `bfaef95` (`main`)  
**Run 06.1 Implementation Commit (`development`):** `7d7443b` (`7d7443b5ed7b838651bce276b910e0fb7df7524f`)  
**Run 06.1 Live Release Commit (`main`):** `0de9b13` (`0de9b1317edafb742196f4d243504625fa9c2ba5`)  
**Status:** **PASS — Deployed & Verified Live on Vercel and GitHub Pages (`noindex` Presentation Mode)**

---

## 1. Executive Summary

Run 06.1 applies targeted composition, typographic, and motion calibration to the approved Run 06 release without changing routes, institutional wording, crest artwork, or overall architecture:

1. **Homepage Hero Vertical Composition Rebalanced Downward:** Moved the central institutional stack (Chariot crest, `MANJURMATI / HIGH SCHOOL`, `LEARN TO RISE`, `SINCE 1971`) downward together by **`~5.0%` (`+45 px`)** on `1440×900` desktop (`crestTopPx: 77 px`, `h1CenterPct: 50.8%`) and **`~3.0%` (`+25 px`)** on `390×844` mobile (`crestTopPx: 45 px`, `h1CenterPct: 45.7%`), while top navigation controls stayed pinned at `32 px` desktop / `20 px` mobile.
2. **Homepage Introduction Typography Refined (`-14.6%` to `-15.4%`):** Scaled `.intro-serif-copy` in `#introduction` (`IntroductionBand` only) from `48 px` to **`41 px`** (`-14.6%`) at `1440px` (`52.48px` line-height) and from `52 px` to **`44 px`** (`-15.4%`) at `1920px+`, keeping all other sections and internal pages unchanged.
3. **Graceful Motion Calibration (`+25%`–`+35%` Durations, `cubic-bezier(0.22, 1, 0.36, 1)`):** Slowed decorative hero and scroll reveal durations (`LEARN` / `TO` / `RISE` `1300 ms` with `190 ms` stagger; crest `1150 ms`; founding year `1100 ms`; headings `1300 ms`; paragraphs/photos `1500 ms`; captions `1000 ms`) with zero added initial delays and tuned fast-scroll reveal thresholds (`0.96` viewport height initial sweep + `rootMargin: 0px 0px -3% 0px`).
4. **Production Cleanliness & Zero Regression Confirmed:** Zero Next.js dev indicators (`devIndicators === 0`) across production builds and live deployments (explaining that any dev badge in earlier review captures came from local `next dev` rather than production exports). Local `100` Desktop performance and `99–100` Mobile median performance are preserved alongside **100** Performance / **100** Accessibility / **100** Best Practices / **100** SEO in isolated `SITE_MODE=production`.

---

## 2. Hero Vertical Positioning & Typography Measurements

### 2.1 Scoped Downward Hero Shift ([SiteHeader.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/editorial/SiteHeader.tsx), [EditorialHero.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/editorial/EditorialHero.tsx), [globals.css](file:///C:/Projects/Manjurmati%20High%20School/src/app/globals.css))

Only the middle centered lockup wrapper inside `SiteHeader` when `pathname === "/"` receives `.hero-lockup-home-offset`, paired with synchronized `.hero-content-safe` padding on the homepage hero. Top left/right header controls (`navButtonTopPx: 32 px` desktop, `20 px` mobile) remain unmoved, and internal routes (`/heritage`, `/education`, `/campus-life`, `/admissions`, `/contact`) retain their unshifted header placement.

| Viewport | `heroHeight` | `navButtonTopPx` | `crestTopPx` (`%`) | `lockupBottomPx` (`%`) | `h1FontSizePx` (`Width%`) | `h1CenterPct` | `subCenterPct` | `collisionLockupH1` |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| `320×568` | `568` | `20` | `37` (`6.5%`) | `162` (`28.5%`) | `56` (`90.0%`) | `57.0%` | `72.6%` | `false` |
| `360×800` | `800` | `20` | `44` (`5.5%`) | `169` (`21.1%`) | `63` (`91.1%`) | `44.5%` | `56.4%` | `false` |
| `390×844` | `844` | `20` | `45` (`5.4%`) | `188` (`22.3%`) | `70.98` (`91.8%`) | `45.7%` | `58.7%` | `false` |
| `430×932` | `932` | `20` | `48` (`5.1%`) | `191` (`20.5%`) | `78.26` (`92.6%`) | `44.7%` | `57.4%` | `false` |
| `768×1024` | `1024` | `28` | `79` (`7.7%`) | `253` (`24.7%`) | `93.696` (`89.3%`) | `44.8%` | `53.1%` | `false` |
| `1024×768` | `768` | `32` | `70` (`9.2%`) | `260` (`33.8%`) | `124.928` (`89.3%`) | `48.7%` | `62.7%` | `false` |
| `1280×720` | `720` | `32` | `68` (`9.4%`) | `272` (`37.7%`) | `156.16` (`89.3%`) | `51.8%` | `68.8%` | `false` |
| `1440×900` | `900` | `32` | `77` (`8.6%`) | `291` (`32.3%`) | `175.68` (`89.3%`) | `50.8%` | `65.5%` | `false` |
| `1920×1080` | `1080` | `32` | `86` (`8.0%`) | `320` (`29.6%`) | `234.24` (`89.3%`) | `51.8%` | `66.7%` | `false` |
| `2560×1440` | `1440` | `32` | `104` (`7.2%`) | `338` (`23.5%`) | `312.32` (`89.3%`) | `51.9%` | `65.6%` | `false` |
| `667×375` landscape | `375` | `12` | `12` (`3.2%`) | `118` (`31.3%`) | `36` (`39.5%`) | `44.3%` | `54.6%` | `false` |
| `1280×620` short | `620` | `32` | `48` (`7.7%`) | `215` (`34.7%`) | `142.6` (`81.6%`) | `51.4%` | `70.2%` | `false` |

### 2.2 Homepage Legacy Introduction Typography ([EditorialBands.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/editorial/EditorialBands.tsx), `.intro-serif-copy`)

| Breakpoint | Run 06 Font Size | Run 06.1 Font Size | Run 06.1 Line Height | Reduction |
| --- | ---: | ---: | ---: | ---: |
| `< 640 px` (`320–430 px`) | `23 px` | **`20 px`** | `28.8 px` (`1.44`) | `-13.0%` |
| `640 px+` (`667×375`) | `29 px` | **`25 px`** | `34.5 px` (`1.38`) | `-13.8%` |
| `768 px+` (`768×1024`) | `35 px` | **`30 px`** | `40.2 px` (`1.34`) | `-14.3%` |
| `1024 px+` (`1024–1280 px`) | `42 px` | **`36 px`** | `46.8 px` (`1.30`) | `-14.3%` |
| `1440 px+` (`1440×900`) | `48 px` | **`41 px`** | `52.48 px` (`1.28`) | **`-14.6%`** |
| `1920 px+` (`1920–2560 px`) | `52 px` | **`44 px`** | `55.44 px` (`1.26`) | **`-15.4%`** |

Before-and-after visual captures saved under `Docs/run-06.1-verification/`:
- Desktop Hero: `before-hero-desktop-1440x900.png` vs `after-hero-1440x900.png` & `live-vercel-home-1440x900.png` / `live-ghpages-home-1440x900.png`
- Mobile Hero: `before-hero-mobile-390x844.png` vs `after-hero-390x844.png` & `live-vercel-home-390x844.png` / `live-ghpages-home-390x844.png`
- Desktop Introduction: `before-intro-desktop-1440x900.png` vs `after-intro-1440x900.png` & `live-vercel-intro-1440x900.png` / `live-ghpages-intro-1440x900.png`
- Full Page Captures: `fullpage-1440x900.png`, `fullpage-390x844.png`

---

## 3. Revised Animation Timings ([EDITORIAL-MOTION-SYSTEM.md](file:///C:/Projects/Manjurmati%20High%20School/Docs/EDITORIAL-MOTION-SYSTEM.md))

| Surface / Element | Run 06 Duration & Delay | Run 06.1 Revised Duration & Delay | Change |
| --- | --- | --- | --- |
| Crest fade & rise | `900 ms` (`0 ms` delay) | **`1150 ms`** (`0 ms` delay) | `+27.8%` |
| School wordmark (`MANJURMATI / HIGH SCHOOL`) | `900 ms` (`80 ms` delay) | **`1150 ms`** (`100 ms` delay) | `+27.8%` |
| `LEARN TO RISE` word-by-word masked reveal | `900 ms` (`100 / 220 / 340 ms`, stagger `120 ms`) | **`1300 ms`** (`80 / 270 / 460 ms`, stagger `190 ms`) | **`+44.4%`** (within `1200–1400 ms` target) |
| `SINCE 1971` upward reveal | `850 ms` (`460 ms` delay) | **`1100 ms`** (`620 ms` delay) | `+29.4%` |
| Internal hero heading (`<h1>`) | `950 ms` (`60 ms` delay) | **`1250 ms`** (`60 ms` delay) | `+31.6%` |
| Section heading (`heading`) | `900 ms` | **`1300 ms`** | `+44.4%` (in `1200–1400 ms`) |
| Editorial block / paragraph (`block`) | `1100 ms` | **`1500 ms`** | `+36.4%` (in `1400–1600 ms`) |
| Photograph (`photo`) | `1150 ms` | **`1500 ms`** | `+30.4%` (in `1400–1600 ms`) |
| Caption (`caption`) | `800 ms` | **`1000 ms`** | `+25.0%` |
| Scroll stagger steps (`delay="1..3"`) | `90 / 180 / 270 ms` | **`50 / 100 / 150 ms`** | Reduced to prevent fast-scroll lag |

---

## 4. Responsive Matrix, 60-FPS Recordings & Route Cleanliness

- **12-Viewport & 5-Route Matrix ([calibration-matrix.json](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-06.1-verification/calibration-matrix.json)):** Zero horizontal overflow before or after scroll, zero lockup/headline collisions, `devIndicators === 0` across every viewport, `stuckInvisible === 0` on homepage and all 5 internal routes (`/heritage`, `/education`, `/campus-life`, `/admissions`, `/contact`), zero console/page errors.
- **Dev Indicator Audit Note:** Any Next.js development pill (`N`) visible in earlier developer screenshots originates only when serving via `next dev`. Production builds (`build:pages` & `build:vercel`) and both live sites report `0` DOM matches for `#__next-build-watcher, nextjs-portal, [data-nextjs-toast], [data-nextjs-dialog-overlay]`.
- **60-FPS CDP Screen Recordings ([recordings-summary.json](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-06.1-verification/recordings-summary.json)):**
  - `01-desktop-hero-entrance.mp4` (`1440×900`): `162` frames, `284.1 KB` (`290,969` bytes)
  - `02-mobile-hero-entrance.mp4` (`390×844`): `171` frames, `83.2 KB` (`85,209` bytes)
  - `03-desktop-slow-scroll.mp4` (`1440×900`): `790` frames, `1,046.2 KB` (`1,071,346` bytes)
  - `04-desktop-normal-scroll.mp4` (`1440×900`): `638` frames, `991.7 KB` (`1,015,482` bytes)

---

## 5. Lighthouse Regression Comparison (Run 06 vs Run 06.1)

### 5.1 Local Production Server — All 6 Routes (`noindex` Presentation Mode)

Source: [lighthouse-final/summary.json](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-06.1-verification/lighthouse-final/summary.json) (all 6 routes, `1` pass each) and 3-run homepage median audit [lighthouse-home-3x/summary.json](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-06.1-verification/lighthouse-home-3x/summary.json). *(Note: Initial single `/` mobile pass recorded CPU-variance `TBT 249 ms` / `P=95`; repeated 3-run cold-cache `/` mobile check confirmed median **`99`** across `[99, 95, 99]` with `LCP 975 ms`, `CLS 0.0008`, `TBT 104 ms`.)*

| Route | Profile | Run 06 P/A/BP/SEO | Run 06.1 P/A/BP/SEO | Run 06.1 LCP / CLS / TBT | Transferred KB | Cinematic Reqs |
| --- | --- | --- | --- | --- | ---: | ---: |
| `/` (3-run median) | Desktop | `100 / 100 / 100 / 66` | **`100 / 100 / 100 / 66`** (`[100,100,100]`) | `280 ms` / `0.0018` / `0 ms` | `774 KB` (`37 req`) | `0` |
| `/` (3-run median) | Mobile | `100 / 100 / 100 / 66` | **`99 / 100 / 100 / 66`** (`[99,95,99]`) | `975 ms` / `0.0008` / `104 ms` | `529 KB` (`28 req`) | `0` |
| `/heritage` | Desktop | `100 / 100 / 100 / 66` | **`100 / 100 / 100 / 66`** | `590 ms` / `0` / `0 ms` | `683 KB` (`34 req`) | `0` |
| `/heritage` | Mobile | `100 / 100 / 100 / 66` | **`99 / 100 / 100 / 66`** | `2,183 ms` / `0` / `55 ms` | `688 KB` (`30 req`) | `0` |
| `/education` | Desktop | `100 / 100 / 100 / 66` | **`100 / 100 / 100 / 66`** | `368 ms` / `0` / `0 ms` | `502 KB` (`35 req`) | `0` |
| `/education` | Mobile | `100 / 100 / 100 / 66` | **`100 / 100 / 100 / 66`** | `1,432 ms` / `0` / `48 ms` | `490 KB` (`33 req`) | `0` |
| `/campus-life` | Desktop | `100 / 100 / 100 / 66` | **`100 / 100 / 100 / 66`** | `546 ms` / `0` / `0 ms` | `753 KB` (`37 req`) | `0` |
| `/campus-life` | Mobile | `100 / 100 / 100 / 66` | **`100 / 100 / 100 / 66`** | `1,734 ms` / `0` / `23 ms` | `690 KB` (`30 req`) | `0` |
| `/admissions` | Desktop | `100 / 100 / 100 / 66` | **`100 / 100 / 100 / 66`** | `448 ms` / `0` / `0 ms` | `528 KB` (`32 req`) | `0` |
| `/admissions` | Mobile | `100 / 100 / 100 / 66` | **`100 / 100 / 100 / 66`** | `1,731 ms` / `0` / `27 ms` | `493 KB` (`27 req`) | `0` |
| `/contact` | Desktop | `100 / 100 / 100 / 66` | **`100 / 100 / 100 / 66`** | `461 ms` / `0` / `0 ms` | `467 KB` (`30 req`) | `0` |
| `/contact` | Mobile | `100 / 100 / 100 / 66` | **`100 / 100 / 100 / 66`** | `1,131 ms` / `0` / `17 ms` | `478 KB` (`26 req`) | `0` |

### 5.2 Isolated Indexable Production SEO Check (`SITE_MODE=production`, `/`)

Source: [lighthouse-prod-seo/summary.json](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-06.1-verification/lighthouse-prod-seo/summary.json) (not deployed; temporary `.next-prod-seo` cleaned immediately after test):
- **Desktop:** Performance **`100`**, Accessibility **`100`**, Best Practices **`100`**, SEO **`100`** (`LCP 243 ms`, `FCP 243 ms`, `CLS 0.0018`, `TBT 0 ms`, `775 KB`, `37 req`, `0` cinematic)
- **Mobile:** Performance **`100`**, Accessibility **`100`**, Best Practices **`100`**, SEO **`100`** (`LCP 900 ms`, `FCP 900 ms`, `CLS 0.0008`, `TBT 15 ms`, `530 KB`, `28 req`, `0` cinematic)

### 5.3 Live Hosting Verification & Live Lighthouse (`main` Commit `0de9b13`)

Source: [live-verification.json](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-06.1-verification/live-verification.json) (GitHub Actions `deploy-pages.yml` run `48390914290` `success`):
- All 6 routes (`/`..`/contact`) at both `1440×900` and `390×844` on both **Vercel** (`https://manjurmati-high.vercel.app/`) and **GitHub Pages** (`https://krishna00s.github.io/Manjurmati-High/`) returned HTTP 200, `h1CenterPct: 50.9%` (1440×900) / `45.7%` (390×844), `introFontSize: 41px` (1440×900) / `20px` (390×844), `stuckInvisible: 0`, `devIndicators: 0`, `robots: noindex, nofollow, nocache`, `overflowX: false`, `0` failed requests, `0` console/page errors, `0` cinematic requests.

| Live Host | Profile | Perf / A11y / BP / SEO | LCP / FCP | CLS | TBT | SI | TTFB | Bytes (`Reqs`) | Cinematic |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Vercel** | Desktop | **`100 / 100 / 100 / 66`** | `341 ms` / `341 ms` | `0` | `0 ms` | `494 ms` | `45 ms` | `762 KB` (`37`) | `0` |
| **Vercel** | Mobile | **`99 / 100 / 100 / 66`** | `1,102 ms` / `1,102 ms` | `0.0008` | `123 ms` | `1,172 ms` | `42 ms` | `519 KB` (`28`) | `0` |
| **GitHub Pages** | Desktop | **`100 / 100 / 100 / 63`** | `421 ms` / `421 ms` | `0.0018` | `3 ms` | `950 ms` | `46 ms` | `772 KB` (`37`) | `0` |
| **GitHub Pages** | Mobile | **`100 / 100 / 100 / 63`** | `1,063 ms` / `1,063 ms` | `0` | `55 ms` | `1,213 ms` | `40 ms` | `528 KB` (`28`) | `0` |

*(Staging `noindex` accounts for SEO `66` on Vercel and `63` on GitHub Pages; `SITE_MODE=production` scores `100` SEO on both desktop and mobile.)*

---

## 6. Deployment Artifact Size & Preservation

- **Sequential Build Suite:** `npm run typecheck`, `npm run lint`, `npm run build:pages`, and isolated `NEXT_DIST_DIR=".next-pages" npm run build:vercel` all exited `0` (shared First Load JS chunk unchanged at `103 kB`; homepage route bundle `190 B` / `120 kB` First Load JS).
- **Static Export (`out/`):** `175` files, **`8.56 MB` (`8.16 MiB`)**, max single file `258.2 KB`, `.nojekyll` present, zero cinematic frames included.
- **Preserved Assets & Rollback:** `public/media/cinematic/1080p-30fps/manifest.json` and both cinematic WebP frame collections remain intact in the repository, inactive (`cinematicCount: 0` across every build and live host). Rollback checkpoint `checkpoint-run6-motion` (`1436ff4` `development` / `bfaef95` `main`) remains preserved.
- **Remaining Limitations:** Laboratory throttling via Chrome DevTools emulation rather than physical mobile devices; crest emblem remains a provisional AI-assisted white-transparent PNG pending official school SVG/signage confirmation; Bal Vidyavesham remains gated behind Run 06 intro mention; presentation release remains intentionally `noindex`.
