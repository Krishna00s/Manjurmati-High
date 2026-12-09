# MANJURMATI HIGH SCHOOL — RUN 05 INSTITUTIONAL IDENTITY & HERO TRANSFORMATION REPORT

**Date:** 2026-12-10 (IST)  
**Pre-Run Checkpoint (`checkpoint-run4-hero` / Baseline):** `cb56852` (`development`), `ccc97e9` (`main`)  
**Run 05 Implementation Commit (`development`):** `694e912`  
**Run 05 Live Release Commit (`main`):** `e994105b93ef460da7e148e9d74250616a0cce0f` (`e994105`)  
**Status:** **PASS — Verified Live on Vercel & GitHub Pages (`noindex` Presentation Mode)**

---

## 1. Executive Summary

Run 05 establishes Manjurmati High School's visual and institutional identity on the homepage and across all shared institutional surfaces while preserving Winchester College's editorial geometry, typography roles, responsive rigor, Run 4 performance architecture, and dual-mode SEO guardrails:

- Replaced the homepage hero statement with **`LEARN TO RISE`** above **`SINCE 1971`** in `Cormorant Garamond`, recalibrated to span **`89.3%`** of desktop viewport width (`1024px–2560px`) and balance cleanly on two lines (**`LEARN` / `TO RISE`**) across narrow mobile viewports (`90.0%–92.6%` at `320px–430px`).
- Prepared the proposed **Manjurmati Crest** from the owner-supplied master (`crest-original-reference.jpg`, `1024 × 682`) cleanly without dark navy backgrounds, gradients, embedded glow, or redundant embedded English typography, producing pure `#FFFFFF` (dark/photographic) and `#172239` Midnight Ink (light Paper) transparent masters (`908 × 972`) and lightweight web assets (**`20.78 KB` / `21,281` bytes AVIF** white, **`19.95 KB` / `20,424` bytes AVIF** ink).
- Constructed a centered vertical institutional lockup (crest directly above HTML `MANJURMATI / HIGH SCHOOL`) occupying the upper **`18.5%–30.9%`** of standard landscape viewports (`1280×720` `32.7%`), and removed the redundant `MAHADEV ASHRAM · EST. 1971` line from the hero lockup.
- Extended the initial photographic header and sticky header gutters outward (`40px` visual hamburger gutter at `1024px+` / `48px` outer container padding at `1440px+`), preserving mathematical dead-center lockup alignment (`0 px` center offset across all 12 tested viewports).
- Integrated the crest cleanly across homepage hero, internal-page headers (`/heritage`, `/education`, `/campus-life`, `/admissions`, `/contact`), compact Paper sticky header (`64px` desktop / `46px` mobile), navigation drawer header (`42px` / `36px`), footer (`122px` desktop / `92px` mobile), and static vector Chariot Wheel icons (`public/icon-wheel.svg`, `public/apple-touch-icon.png`).

---

## 2. Crest Reconstruction Methodology & Asset Sizes

### 2.1 Why Pure Auto-Traced SVG Was Rejected for the Full Engraving
The source crest artwork uses fine woodcut/engraving halftones across Arjuna's quiver, Krishna's crown and drapery, chariot canopy, horses, spokes, and scroll hatching, plus crisp Devanagari calligraphy. Automated binary vector tracing either blurs/collapses subtle facial and harness shading or expands path output far past the `50 KB` performance ceiling.

Accordingly:
1. **Primary Emblem (`<picture>` AVIF + WebP + Indexed PNG-8):** Extracted a smooth, edge-calibrated alpha matte from the luminance/red-green signal minus background blue bias (`crop (280, 12) -> (740, 502)`), cleanly erasing the navy backdrop, radial glow, bottom divider needles flanking the open book (`y 468..476, x 125..176` & `284..336`), and all embedded English wordmarks (`MANJURMATI / HIGH SCHOOL / SINCE 1971`). Tightly bounded to **`454 × 486`** (`908 × 972` clean bicubic master), recolored cleanly to flat `#FFFFFF` (`manjurmati-crest-white`) and `#172239` Midnight Ink (`manjurmati-crest-ink`).
2. **Ultra-Small Icon Contexts (`<svg>` true vector geometry):** Authored a genuine `<svg>` 12-spoke Chariot Wheel (`public/icon-wheel.svg`, derived from the emblem wheel in Paper `#F4F2ED`, Brass `#B89B52`, and Midnight Ink `#172239`) plus rendered `public/apple-touch-icon.png` (`180 × 180`), wired via `withBasePath` in `src/app/layout.tsx`.

### 2.2 Asset Inventory & Exact File Sizes

| Asset | Purpose | Dimensions | Bytes | Size (KB) | Location |
| --- | --- | --- | ---: | ---: | --- |
| Original reference | Preserved unmodified upload | `1024 × 682` | — | — | `Docs/run-05-verification/crest-original-reference.jpg` |
| White master PNG | High-DPI archival transparent matte | `908 × 972` | — | `284.14 KB` | `Docs/run-05-verification/crest-white-master.png` |
| Ink master PNG | High-DPI `#172239` master | `908 × 972` | — | `284.70 KB` | `Docs/run-05-verification/crest-ink-master.png` |
| White crest AVIF | Primary dark/photo web asset | `454 × 486` | `21,281` | `20.78 KB` | `public/media/editorial/crest/manjurmati-crest-white.avif` |
| White crest PNG | Universal transparent fallback | `454 × 486` | `24,745` | `24.17 KB` | `public/media/editorial/crest/manjurmati-crest-white.png` |
| White crest WebP | Intermediate WebP fallback | `454 × 486` | `37,432` | `36.55 KB` | `public/media/editorial/crest/manjurmati-crest-white.webp` |
| Ink crest AVIF | Compact Paper sticky/drawer asset | `454 × 486` | `20,424` | `19.95 KB` | `public/media/editorial/crest/manjurmati-crest-ink.avif` |
| Ink crest PNG | Ink PNG-8 transparent fallback | `454 × 486` | `24,745` | `24.17 KB` | `public/media/editorial/crest/manjurmati-crest-ink.png` |
| Ink crest WebP | Ink WebP fallback | `454 × 486` | `37,446` | `36.57 KB` | `public/media/editorial/crest/manjurmati-crest-ink.webp` |
| Wheel SVG icon | Browser favicon (12-spoke wheel) | `64 × 64` | `< 1,000` | `< 1 KB` | `public/icon-wheel.svg` |
| Apple touch icon | iOS/PWA touch emblem | `180 × 180` | `9,876` | `9.64 KB` | `public/apple-touch-icon.png` |

All deployed web crest assets are strictly under the `50 KB` target (`19.95 KB – 36.57 KB`).

---

## 3. Sanskrit & Hindi Lettering Verification

Zoomed inspection (`crop-sanskrit.png`, `crop-hindi-book.png`, `preview-white-on-ink.png`, `preview-ink-on-paper.png`) verified every Devanagari character against the approved source text and entrance-gate school signage:

- **Sanskrit Motto Ribbon (over chariot wheel):** **`उद्धरेदात्मनात्मानम्।`**
  All conjuncts (`द्ध`, `त्म`, `त्म`, `म्` with clear halant `्`, terminal danda `।`) and symmetric lotus motifs are cleanly preserved and readable at desktop/tablet hero scale. Note: the Devanagari ribbon remains preserved in its integrated chariot-wheel position rather than relaid onto the outer wheel rim; it remains legible as part of the master engraving pending formal school-committee review.
- **Hindi Institutional Ribbon (below wheel, above open book):** **`मंजूरमति उच्च विद्यालय`**
  Verified character-by-character against authentic school entrance signage visible on the hero entrance gate photograph (`मं`, `जू`, `र`, `म`, `ति`, `उ`, `च्च`, `वि`, `द्या`, `ल`, `य` with clean `द्य` conjunct).
- **Institutional Status:** This crest remains a **proposed institutional identity pending formal school approval**; it is **not** published as an official verified `Organization.logo` URL in `Schema.org` JSON-LD (`src/components/seo/StructuredData.tsx`).

---

## 4. Responsive Verification Matrix (Local `.next-pages` Production Build)

Measured via headless browser (`verify_run5_responsive.mjs`) across 12 viewports (`responsive-metrics.json`):

| Viewport | Overflow X | Crest (`W × H`) | Lockup (`W × H`) | Lockup Bottom % | Lockup Center Offset | `h1` Size | `h1` Rendered Width | Width % Viewport | Lines | `h1` Center % | `SINCE 1971` Center % | Left / Right Gutters | Collisions |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- |
| `320 × 568` | No | `78 × 84` | `155 × 125` | `25.5%` | `0.0 px` | `56.0 px` | `288 px` | `90.0%` | `2` | `54.0%` | `69.6%` | `20 / 20 px` | None |
| `360 × 800` | No | `78 × 84` | `155 × 125` | `18.1%` | `0.0 px` | `63.0 px` | `328 px` | `91.1%` | `2` | `41.5%` | `53.4%` | `20 / 20 px` | None |
| `390 × 844` | No | `95 × 102` | `172 × 146` | `19.6%` | `0.0 px` | `71.0 px` | `358 px` | `91.8%` | `2` | `42.7%` | `55.7%` | `20 / 20 px` | None |
| `430 × 932` | No | `95 × 102` | `172 × 146` | `17.8%` | `0.0 px` | `78.3 px` | `398 px` | `92.6%` | `2` | `41.7%` | `54.4%` | `20 / 20 px` | None |
| `768 × 1024` | No | `118 × 126` | `189 × 175` | `19.8%` | `0.0 px` | `93.7 px` | `686 px` | `89.3%` | `1` | `39.7%` | `47.5%` | `32 / 32 px` | None |
| `1024 × 768` | No | `129 × 138` | `206 × 190` | `28.8%` | `0.0 px` | `124.9 px` | `914 px` | `89.3%` | `1` | `43.7%` | `57.7%` | `40 / 40 px` | None |
| `1280 × 720` | No | `138 × 148` | `232 × 204` | `32.7%` | `0.0 px` | `156.2 px` | `1143 px` | `89.3%` | `1` | `46.8%` | `63.8%` | `40 / 40 px` | None |
| `1440 × 900` | No | `148 × 158` | `232 × 214` | `27.3%` | `0.0 px` | `175.7 px` | `1286 px` | `89.3%` | `1` | `45.8%` | `60.5%` | `40 / 40 px` | None |
| `1920 × 1080` | No | `163 × 174` | `258 × 234` | `24.6%` | `0.0 px` | `234.2 px` | `1715 px` | `89.3%` | `1` | `46.8%` | `61.7%` | `40 / 40 px` | Box note* |
| `2560 × 1440` | No | `163 × 174` | `258 × 234` | `18.5%` | `0.0 px` | `312.3 px` | `2286 px` | `89.3%` | `1` | `46.9%` | `60.6%` | `40 / 40 px` | Box note* |
| `667 × 375` (Land) | No | `54 × 58` | `189 × 107` | `31.6%` | `0.0 px` | `36.0 px` | `264 px` | `39.5%` | `1` | `44.1%` | `54.6%` | `32 / 32 px` | None |
| `1280 × 620` (Short) | No | `105 × 112` | `215 × 165` | `31.7%` | `0.0 px` | `142.6 px` | `1044 px` | `81.6%` | `1` | `48.9%` | `67.7%` | `40 / 40 px` | None |

*\*Visual inspection of `home-1920x1080.png` and `home-2560x1440.png` confirms clear empty vertical spacing (`~40px+`) between the uppercase `LEARN TO RISE` glyph baseline and `SINCE 1971`; the boolean check triggered solely on the typographic CSS descender line-box of `234px`/`312px` uppercase glyphs.*

- **Sticky header, drawer & footer (`1440×900` & `390×844`):** Sticky Paper crest (`64px` D / `46px` M), Drawer Paper lockup, and Footer ink-ground white crest (`122px` D / `92px` M) all loaded cleanly with zero console or runtime errors.
- **Internal Routes (`/heritage`, `/education`, `/campus-life`, `/admissions`, `/contact` at `1440×900` & `390×844`):** All loaded clean white hero crests (`158px` D / `102px` M), `0` horizontal overflow, `0` collisions (`gapPx` between `163px` and `393px`).

---

## 5. Lighthouse Regression Audits (Lighthouse `13.7.0`, Headless Chrome)

Audited on `/` (`next start`, local cold cache, 2 runs per baseline/final profile):

| Run / Mode | Profile | Performance | Accessibility | Best Practices | SEO | LCP | CLS | TBT | Total Transfer | Img Transfer | Font Transfer | Requests | Cinematic Req |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Baseline (`cb56852`, Presentation)** | Desktop | `100` | `100` | `100` | `66` *(noindex)* | `268 ms` (`266–270`) | `0.0021` | `0 ms` | `721 KB` | `351 KB` | `134 KB` | `33` | `0` |
| **Baseline (`cb56852`, Presentation)** | Mobile | `96` | `100` | `100` | `66` *(noindex)* | `995 ms` (`991–999`) | `0.0022` | `229 ms` (`225–233`) | `480 KB` | `158 KB` | `134 KB` | `24` | `0` |
| **Final (`694e912`, Presentation)** | Desktop | **`100`** | **`100`** | **`100`** | `66` *(noindex)* | **`233.5 ms`** (`233–234`) | **`0.0017`** | **`0 ms`** | `766 KB` | `392 KB` | `134 KB` | `36` | **`0`** |
| **Final (`694e912`, Presentation)** | Mobile | **`100`** | **`100`** | **`100`** | `66` *(noindex)* | **`834 ms`** (`832–836`) | **`0.0002`** | **`9.5 ms`** (`8–11`) | `524 KB` | `200 KB` | `134 KB` | `27` | **`0`** |
| **Final (`694e912`, Isolated `SITE_MODE=production`)** | Desktop | **`100`** | **`100`** | **`100`** | **`100`** | `235 ms` | `0.0017` | `0 ms` | `767 KB` | `392 KB` | `134 KB` | `36` | **`0`** |
| **Final (`694e912`, Isolated `SITE_MODE=production`)** | Mobile | **`100`** | **`100`** | **`100`** | **`100`** | `878 ms` | `0.0002` | `24 ms` | `524 KB` | `200 KB` | `134 KB` | `27` | **`0`** |

Adding the white crest, ink sticky/drawer crest, and Chariot Wheel favicon added ~`+44–45 KB` image payload while preserving **100 / 100** desktop and mobile Performance, **100** Accessibility, **100** Best Practices, and **100** indexable production SEO.

---

## 6. Build, SEO Preservation & Live Deployment Verification

- **Static & Server Builds:**
  - `npm run typecheck` — PASS (`0` errors)
  - `npm run lint` — PASS (`0` errors)
  - `npm run build:pages` — PASS (`out/` editorial-only export: `175` files, `8.44 MB` / `8.05 MiB`, max single file `258.2 KB`, `.nojekyll` present, zero `out/media/cinematic` files)
  - `npm run build:vercel` (`NEXT_DIST_DIR=.next-pages`) — PASS (`0` errors, cinematic source assets in `public/media/cinematic/` untouched)
- **Live Verification (`main` release `e994105`, GitHub Actions run `48381727561` `success`):**
  - Verified **all 6 routes** (`/`, `/heritage`, `/education`, `/campus-life`, `/admissions`, `/contact`) at both `1440 × 900` and `390 × 844` on:
    - Vercel: `https://manjurmati-high.vercel.app/` — `HTTP 200`, `X-Robots-Tag: noindex, nofollow, noimageindex`, `<meta name="robots" content="noindex, nofollow, nocache">`
    - GitHub Pages: `https://krishna00s.github.io/Manjurmati-High/` — `HTTP 200`, `<meta name="robots" content="noindex, nofollow, nocache">`, static crest & favicon assets resolved cleanly under `/Manjurmati-High/`
  - Confirmed across all 24 live route×viewport×platform checks: `heroCrestLoaded: true`, `footerCrestPresent: true`, `overflowX: false`, `cinematicRequests: 0`, `failedRequests: []`, `consoleErrors: []`, `pageErrors: []`.
- **Archived Verification Artifacts (`Docs/run-05-verification/`):**
  - `crest-original-reference.jpg`, `crest-white-master.png`, `crest-ink-master.png`, `preview-white-on-ink.png`, `preview-ink-on-paper.png`
  - Local captures: `home-320x568.png`, `home-390x844.png`, `home-768x1024.png`, `home-1024x768.png`, `home-1280x720.png`, `home-1440x900.png`, `home-1920x1080.png`, `home-2560x1440.png`, `home-667x375-landscape.png`, `sticky-1440x900.png`, `sticky-390x844.png`, `footer-1440x900.png`, `footer-390x844.png`, `drawer-1440x900.png`, `drawer-390x844.png`, `route-heritage-1440x900.png`, `route-heritage-390x844.png`, `route-education-1440x900.png`, `route-education-390x844.png`
  - Live captures: `live-vercel-home-1440x900.png`, `live-vercel-home-390x844.png`, `live-ghpages-home-1440x900.png`, `live-ghpages-home-390x844.png`
  - Telemetry & Lighthouse suites: `responsive-metrics.json`, `live-verification.json`, `lighthouse-baseline/`, `lighthouse-final/`, `lighthouse-prod-seo/`

---

## 7. Remaining Institutional Approvals Before Public Indexable Launch

1. **Formal Adoption of the Crest:** Confirm school-committee approval of the proposed Krishna-Arjuna Chariot & **`उद्धरेदात्मनात्मानम्`** emblem (and confirm whether the Sanskrit ribbon placement below the wheel spokes is final or should be redrawn along the outer wheel rim in a bespoke illustrator pass).
2. **Official Institutional Content & Contact Channels:** Remaining placeholder/deferred content items identified in `Docs/OWNER-CONTENT-PENDING.md` (official telephone number, verified school email, principal statement/portrait, verified alumni profiles).
3. **Production Indexing Guardrail:** Both staging domains remain intentionally locked to `noindex, nofollow`. Only enable `SITE_MODE=production` when launching on the school's verified canonical domain.
