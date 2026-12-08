# MANJURMATI HIGH SCHOOL — RUN 4: PERFORMANCE & CORE WEB VITALS REPORT

**Date:** 2026-12-08  
**Tooling & Methodology:** Lighthouse `13.7.0` (`Chromium headless`), Desktop preset (`1350×940`) & Mobile Slow-4G emulation (`1.6 Mbps`, `150ms RTT`, `4×` CPU slowdown), `axe-core` v4, and headless Chromium Playwright telemetry (`run4_live_metrics.json`). Note: Total Blocking Time (`TBT`) and DOM interaction frame measurements are laboratory metrics — not real-world CrUX field INP data (`PageSpeed Insights` anonymous quota returned HTTP `429`, so CrUX field records were not retrieved).

---

## 1. Root Bottlenecks Identified in Baseline (`5c3ce97`)

1. **Mobile Internal-Page Hero Payloads (`250 KB` & `213 KB` WebP banners -> `3.83–4.50s` LCP):** `/heritage`, `/campus-life`, `/admissions`, `/contact`, and `/education` downloaded `1600×800` desktop banners (`banner-heritage.webp` = `250,526 B`; `banner-campus-life.webp` = `213,292 B`) onto `390–412px` mobile screens without mobile crops or AVIF sources, resulting in `84–89` mobile performance scores.
2. **Oversized Below-the-Fold Square/Portrait Card Images:** Cards inside 3-column desktop grids (`~400px` display width) downloaded native `960×960` / `800×800` WebPs (`life-campus.webp` `264 KB`, `feature-shrine-11.webp` `200 KB`, `admissions-visit.webp` `166 KB`), wasting `~170–731 KiB` per route per `image-delivery-insight`.
3. **Font Swap CLS on Wrapped Internal Display Headlines (`contact` Desktop `CLS = 0.0536`):** `max-w-[18ch]` in `InstitutionalPageHero` expanded/contracted in physical pixels when `Cormorant Garamond` swapped over `Times New Roman`, causing `"CONTACT & VISITS"` to shift vertically.
4. **Unused Local Font Variants (`250 KB` -> `136 KB`):** Out of `11` `.woff2` font files in `src/fonts/`, `5` weights/styles (`Cormorant` `300`, `400-italic`, `600`; `Libre Baskerville` `700`; `Inter` `600`) had `0` usages across `src/`.
5. **Render-Blocking Stylesheet (`10.2 KB` CSS):** External stylesheet blocked initial mobile Slow-4G paint (`~80–150 ms` per `render-blocking-insight`).

---

## 2. Targeted Optimizations Implemented (`6492961` / `707c7f5`)

1. **Responsive `<EditorialPicture>` with AVIF (`libaom-av1` crf `30`) & WebP (`srcSet`/`sizes` + Mobile Art-Directed Crops):**
   - Generated `88` responsive variants in `public/media/editorial/responsive/` (`2.41 MB` total across all variants, indexed in `src/lib/media/variants.ts`, `scripts/generate-responsive-media.mjs`).
   - Added center-cropped `640×640` mobile `.avif` (`~35–44 KB` vs `250 KB`!) & `960×480` tablet variants + `1600×800` desktop AVIF for all `5` internal hero banners, plus `480w` and native AVIF/WebP `srcSet` on editorial cards.
   - Preserved all original `.webp` assets (`entrance-gate.webp`, `hero-gate-960.webp`, all `editorial/*.webp`) and all `4,453` cinematic frames cleanly untouched.
2. **Inline Critical CSS (`next.config.ts` -> `experimental: { inlineCss: true }`):** Eliminated the `10.2 KB` render-blocking CSS waterfall cleanly across both dynamic Next.js and `output: "export"` static builds.
3. **Font Weight Trimming (`src/app/layout.tsx`):** Reduced `localFont` declarations to the exact `6` active `.woff2` faces (`135,796` bytes total), cutting font download weight by **`45.6%` (`250 KB -> 136 KB`)** while preserving visual typography (`Cormorant Garamond`, `Libre Baskerville`, `Inter`) and offline independence.
4. **Headline Container Stabilization (`InternalPageSections.tsx`):** Replaced font-metric-dependent `max-w-[18ch]` with explicit pixel max-widths (`max-w-[320px]..xl:max-w-[900px]`), slashing `/contact` desktop CLS from `0.0536` down to **`0.0001`** (`-99.8%`).

---

## 3. Baseline vs. Optimized Local & Live Metrics Comparison

| Metric | Baseline Local Range | Optimized Local Range | Live Vercel (`707c7f5`) Range | Live GitHub Pages (`707c7f5`) Range |
| --- | ---: | ---: | ---: | ---: |
| **Desktop Performance** | `99–100` | **`100` (`18/18` runs)** | **`100` (`12/12` runs)** | **`100` (`12/12` runs)** |
| **Mobile Performance** | `84–100` | **`100` (`18/18` runs)** | **`99–100` (`99.5–100` med.)** | **`99–100` (`99.5–100` med.)** |
| **Accessibility** | `96` (`2` axe violations) | **`100` (`0` axe violations)** | **`100` (`24/24` runs)** | **`100` (`24/24` runs)** |
| **Best Practices** | `100` | **`100`** | **`100` (`24/24` runs)** | **`100` (`24/24` runs)** |
| **Desktop LCP (median)** | `205–886 ms` | `231–546 ms` | `316.5–488.5 ms` | `397–524 ms` |
| **Mobile LCP (Slow-4G median)** | `755–3,831 ms` *(max `4,504 ms`)* | **`837–1,730 ms`** | **`1,025–1,755 ms`** | **`909–1,915.5 ms`** |
| **CLS (all routes)** | `0.0005–0.0536` | **`0.0001–0.0016`** | **`0.0000–0.0006`** | **`0.0000–0.0016`** |
| **Total Blocking Time (TBT)** | `0 ms` D / `8–11 ms` M | `0 ms` D / `10–43 ms` M | `0 ms` D / `9.5–26 ms` M | `0 ms` D / `9–25 ms` M |
| **Transfer Weight (Desktop / Mobile)** | `589–1,378 KB` / `681–1,269 KB` | `413–720 KB` / `429–640 KB` | `425–709 KB` / `430–649 KB` | `434–719 KB` / `438–657 KB` |
| **Cinematic Bundle Requests** | `0` | `0` | `0` | `0` |

### Lab Interaction Frame Timing (Local Chromium Production Build)
- Open Navigation Drawer: **`9.9 ms`**
- Nested Submenu Transition (`History`): **`12.6 ms`**
- Discovery Carousel Next Control: **`12.0 ms`**
- Mobile Footer Accordion Toggle: **`2.0 ms`**

### Hosting Comparison (`manjurmati-high.vercel.app` vs. `krishna00s.github.io/Manjurmati-High`)
- **Vercel** provides lower median TTFB on Lighthouse Desktop (`44–78 ms` vs. `151.5–171 ms` on GitHub Pages), full custom HTTP response header support (`X-Robots-Tag`, `X-Content-Type-Options`, `Referrer-Policy`, `Cache-Control: public, max-age=2592000, stale-while-revalidate=86400`), root-path clean URLs (`/`), and `301` redirect readiness for future domain cutover — making **Vercel the stronger primary hosting platform**.
- **GitHub Pages** serves static assets reliably under `/Manjurmati-High/` with `99.5–100` mobile / `100` desktop performance, but enforces fixed `max-age=600` caching without custom security/robots response headers.
