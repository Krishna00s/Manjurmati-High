# MANJURMATI HIGH SCHOOL — RUN 3: FINAL CREATIVE REFINEMENT REPORT

**Overall Verification Verdict:** **`PASS`**  
**Branch:** `development`  
**Run 2 Recoverable Checkpoint:** `409abc7` (`feat(editorial): checkpoint verified Run 2 five institutional routes and visual captures`)  
**Date:** 2026-12-08  
**Scope:** Creative refinement only — mobile internal-page arrival height, homepage mobile H1 composition, internal-page H1 tracking/scaling, neutral hero/card gradient scrims, classroom photograph deduplication, and editorial heading/copy simplification across all six routes. Run 4 deployment optimization was deliberately deferred out of Run 3.

---

## 1. Executive Summary

Run 3 resolved every targeted visual and editorial discrepancy identified in the post-Run 2 review against the cookie-dismissed Winchester College reference captures (`Docs/winchester-audit-screenshots/win-clean-*.png` and `Docs/run-02-verification/`):

1. **Mobile Internal-Page Hero Arrival (`~640px` at `390×844`):** Replaced the cramped `480px` internal hero height with `.internal-hero-shell` (`76svh`, clamped `min-height: 454px; max-height: 640px` on phone, `74svh / max 740px` on `md`, `720px` on `1024–1440px`, `840px` on `1920px+`, and `100svh / min-height: 300px` in short landscape `@media (max-height: 460px)`).
2. **Homepage Mobile Hero Composition (`390×844`):** Shifted the home hero text block to higher optical framing (`pt-[218px] min-[390px]:pt-[248px]` matching Winchester `h1Top: 252px`), increased phone display typography (`36px` at `320px`, `41px` at `375px`, `43px` at `390px`, `48px` at `430px`) with a `20px` (`mt-5`) gap above `SINCE 1971` (`28px` at `390px`), keeping ≥`122px` separation below `InstitutionalMark`.
3. **Internal-Page Typography Matching (`src/components/editorial/InternalPageSections.tsx`):** Matched Winchester's measured scale and neutral tracking (`45px / 1.07` at `390px`, `78px / 1.07` at `768px`, `90px / 1.07` at `1024px`, `100px / 1.08` at `1440px+`, `tracking-[0.025em]` `= 2.5px` at `100px`). Preserved the locked 3-font system (`Cormorant Garamond`, `Libre Baskerville`, `Inter`).
4. **Natural Photography & Neutral Edge Scrims:** Removed the full-frame cool cobalt-blue tint from `EditorialHero`, `InstitutionalPageHero`, and `DiscoveryCarousel` in favor of pure neutral black top/bottom edge scrims (`rgba(0,0,0,0.56)` top -> `rgba(0,0,0,0.14)` center -> `rgba(0,0,0,0.54)` bottom on Home; `0.52 -> 0 -> 0.72` on internal pages), keeping daylight gate blue, courtyard palms, and cream wall plaster true to the campus footage. Extracted an unused classroom detail frame (`public/media/editorial/feature-charts-11.webp`, `960×960`, `45,080` bytes from `Timeline 2.mov @ 27.2s`) to eliminate classroom photo repetition on `/education`.
5. **Restrained Editorial Headings & Copy (`src/content/school.ts`, `src/app/contact/page.tsx`):** Simplified over-literal headings (`Since 1971`, `Classrooms`, `School Life`, `Contact`), removed `"Study rooms across two floors"` and repetitive `"Mahadev Ashram, Lohardaga — Est. 1971"` badge padding, while keeping owner-gated sections unpublished.

---

## 2. Measured Before vs. After Comparison (Run 2 -> Run 3 vs. Clean Winchester Reference)

### 2.1 Homepage (`/`)

| Viewport | Run 2 Hero / H1 / Gap | Run 3 Hero / H1 / Gap | Winchester Reference (Clean) |
| --- | --- | --- | --- |
| `320×568` | `568px` / `37.6px` / mark gap `N/R` | `568px` / `36px` (`38.16px` LH) / `h1Top 218px`, `markGap 122px`, `sinceGap 20px` (`25px`) | `h1Top 127px`, `65px`, `sinceGap 20px` (`30px`) |
| `390×844` | `844px` / `37.6px` | `844px` / `43px` (`45.58px` LH) / `h1Top 248px`, `markGap 152px`, `sinceGap 20px` (`28px`) | `h1Top 252px`, `65px`, `sinceGap 20px` (`30px`) |
| `768×1024` | `1024px` / `55.3px` | `1024px` / `66px` (`69.96px` LH) / `h1Top 487px`, `markGap 379px`, `sinceGap 20px` (`42px`) | `h1Top 359px`, `65px`, `sinceGap 20px` (`45px`) |
| `1024×768` | `768px` / `66.4px` | `768px` / `76px` (`80.56px` LH) / `h1Top 351px`, `markGap 232px`, `sinceGap 20px` (`48px`) | — |
| `1440×900` | `900px` / `85px` | `900px` / `85px` (`88.4px` LH, `2.125px` trk) / `h1Top 418px`, `markGap 299px`, `sinceGap 20px` (`52px`) | `h1Top 359px`, `85.008px / 88px` (`2.1252px` trk), `sinceGap 20px` (`55px`) |
| `1920×1080` | `1080px` / `136px` | `1080px` / `85px` (`88.4px` LH, `2.125px` trk) / `h1Top 504px`, `markGap 385px`, `sinceGap 28px` (`52px`) | — |
| `667×375` (landscape) | `375px` / `36px` | `375px` / `34px` (`35.7px` LH) / `h1Top 172px`, `markGap 64px`, `sinceGap 20px` (`36px`) | Safe above fold |
| `1280×640` (short) | `640px` / `85px` | `640px` / `85px` (`88.4px` LH) / `h1Top 288px`, `markGap 169px`, `sinceGap 20px` (`52px`) | Safe above fold |

*Intentional mobile scaling note:* Unlike Winchester's 2-word `"ORIGINAL / THINKING"`, Manjurmati's hero title `"WHERE WE BECOME / WHO WE ARE"` spans 5 words across 3 lines on `320–430px` phones. At `390×844`, `43px` (`48px` at `430px`) fills the width proportionally between the gate pillars without touching horizontal edges or wrapping `"BECOME"` onto a fourth line.

### 2.2 Five Internal Institutional Routes (`/heritage`, `/education`, `/campus-life`, `/admissions`, `/contact`)

| Viewport | Run 2 Hero / H1 | Run 3 Hero / H1 / Tracking / Bottom Offset | Winchester Internal Reference |
| --- | --- | --- | --- |
| `320×568` | `480px` / `40px` | `454px` / `42px` (`44.52px` LH) / `1.05px` trk / `32px` offset | `454px` / `45px` (`48px` LH) / `1.125px` trk / `32px` offset |
| `390×844` | `480px` / `40px` | `640px` / `45px` (`48.15px` LH) / `1.125px` trk / `36px` offset | `675px` / `45px` (`48px` LH) / `1.125px` trk / `32px` offset |
| `768×1024` | `540px` / `59.9px` | `740px` / `78px` (`83.46px` LH) / `1.95px` trk / `56px` offset | `819px` / `85px` (`93px` LH) / `2.125px` trk / `64px` offset |
| `1024×768` | `720px` / `84px` | `720px` / `90px` (`96.3px` LH) / `2.25px` trk / `96px` offset | `h-[80vh]` / `90–100px` |
| `1440×900` | `720px` / `100px` | `720px` / `100px` (`108px` LH) / `2.5px` trk / `96px` offset | `720px` / `100px` (`108px` LH) / `2.5px` trk / `96px` offset |
| `1920×1080` | `720px` / `100px` | `840px` / `100px` (`108px` LH) / `2.5px` trk / `96px` offset | `h-[80vh]` (`864px`) |
| `667×375` (landscape) | `540px` / `52px` | `375px` / `62px` (`66.34px` LH) / `1.55px` trk / `24px` offset | Fits inside landscape screen |
| `1280×640` (short) | `720px` / `100px` | `720px` / `100px` / `96px` offset | `h-[80vh]` |

---

## 3. Build, Bundle & Playwright Verification Results

All build and browser checks were executed **after** the final Run 3 edits:

| Check | Result | Notes |
| --- | --- | --- |
| `npm run typecheck` (`tsc --noEmit`) | **PASS** (exit 0) | Zero type errors |
| `npm run lint` (`eslint .`) | **PASS** (exit 0) | Zero lint errors or warnings |
| `npm run build:pages` | **PASS** (exit 0) | `out/` static export verified cleanly (`4,532` files, `706.03 MB` / `673.32 MiB`; cinematic frame collections retained intact pending Run 4 optimization; `.nojekyll` present, zero dev files, `noindex/nofollow` verified) |
| Clean `npm run build` | **PASS** (exit 0) | Root App Router build (`103 kB` shared JS, `/` `1.72 kB`, `/education` `1.72 kB`, internal routes `183–190 B`) |
| Playwright Matrix (`60` checks) | **PASS** (`60/60`) | `/` across 15 viewports (`320`–`2560` + `667×375` landscape + `1280×640` short); all 5 internal routes across 9 viewports each. `0` overflows, `0` hero/mark overlaps, `0` broken images, `0` >=400 HTTP failures, `0` console/page errors, `0` Next.js dev toasts, `0` `/media/cinematic/` requests, `0` banned/staging text leaks. |
| Interactive, A11y & Edge Cases | **PASS** | Sticky header transition verified (`initialStickyHidden: true`, `scrolledStickyVisible: true`); `DiscoveryCarousel` prev/next (`scrollLeft` `0 -> 435`); drawer `Tab` focus trap stayed strictly inside `#manjurmati-navigation-drawer`; nested drawer `History` -> `Back` -> `Escape` dismissal verified; multi-page client nav + reload + `goBack()`/`goForward()` verified; `/nonexistent-test-route` returned HTTP `404` with `"Page Not Found"`; mobile `390×844` footer accordion (`false -> true`) & Back-to-Top (`scrollY === 0`); `prefers-reduced-motion: reduce` disables `.hero-zoom-active` animation (`"none"`); `/Manjurmati-High/` static export navigation verified cleanly (`0` HTTP errors). |

Visual verification captures inspected and saved under `Docs/run-03-verification/` (paired alongside `Docs/run-02-verification/` and `Docs/winchester-audit-screenshots/win-clean-*`).

---

## 4. Modified & Added Files in Run 3

- `src/app/globals.css` — `.internal-hero-shell` responsive heights + `@media (max-height: 460px)` landscape hero protection.
- `src/components/editorial/EditorialHero.tsx` — Mobile top-aligned hero composition, larger phone H1 scale, `20px` subline spacing, neutral edge gradient scrim.
- `src/components/editorial/InternalPageSections.tsx` — `.internal-hero-shell`, neutral black gradient overlay, Winchester-matched bottom padding, `45px -> 78px -> 90px -> 100px` H1 scale and `0.025em` tracking.
- `src/components/editorial/DiscoveryCarousel.tsx` — Neutral black card bottom scrim (`from-black/72 via-black/28 to-transparent`).
- `src/content/school.ts` — Simplified editorial headings (`Since 1971`, `Classrooms`, `School Life`), removed subheading bloat & repetitive badges, wired `/media/editorial/feature-charts-11.webp` on `/education`.
- `src/app/contact/page.tsx` — Simplified directory band heading (`Contact`).
- `public/media/editorial/feature-charts-11.webp` — New classroom detail photograph (`960×960`, `45,080` bytes).
- `Docs/run-03-verification/` & `Docs/RUN-03-REFINEMENT-REPORT.md`.

---

## 5. Remaining Owner-Pending Content

Tracked unchanged in `Docs/OWNER-CONTENT-PENDING.md`: official principal attribution quote, school crest artwork (if any), fee/admissions brochure or dates, external academic board/alumni figures, and official phone/email contact details once approved for public release.

---

**RUN 3 STATUS:** **`PASS`** — Authorized to proceed to **RUN 4: EDITORIAL DEPLOYMENT AND LIVE VERIFICATION** upon commit to `development`.
