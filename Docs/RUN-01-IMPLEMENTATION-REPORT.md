# Manjurmati High School — Run 1 Implementation Report

**Branch:** `development` (Pre-implementation checkpoint: commit `209a87c`; uncommitted Run 1 working changes ready for owner review; **not merged into `main` or deployed**)  
**Reference Specification:** `https://www.winchestercollege.org/` ([WINCHESTER-REFERENCE-AUDIT.md](file:///C:/Projects/Manjurmati%20High%20School/Docs/WINCHESTER-REFERENCE-AUDIT.md))  
**Side-by-Side Comparison:** [RUN-01-REFERENCE-FIDELITY-REPORT.md](file:///C:/Projects/Manjurmati%20High%20School/Docs/RUN-01-REFERENCE-FIDELITY-REPORT.md)

---

## 1. Run 1 Scope & Architectural Outcome

Run 1 delivers a complete, responsive, server-rendered **editorial homepage** anchored on `Manjurmati High School`'s authentic visual records, founding date (`17 January 1971`), location (`Mahadev Ashram, Lohardaga`), and Atal Tinkering Lab (`AIM / NITI Aayog`), closely mirroring Winchester College's measured architectural system.

- **Editorial-First Rendering:** Built primarily with React Server Components inside Next.js 15 App Router, isolating light interactive state strictly to `SiteHeader`, `DiscoveryCarousel`, and `SiteFooter` mobile accordions.
- **Preserved Cinematic System (`Decoupled for Run 1`):** [page.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/app/page.tsx) intentionally omits `<CinematicGate />` during Run 1. Zero cinematic JS (`GSAP`/`Lenis`/`Canvas`), manifests, or WebP animation frames download on load (`0` cinematic requests verified across all viewports), and native browser scrolling runs cleanly. All existing cinematic components (`src/components/cinematic/*`), utilities (`src/lib/cinematic/*`), WebP frame sets (`1080p-30fps` & `1080p-60fps`), and `.mov` masters remain intact for post-Run-1 re-integration.
- **Typography (`Self-Hosted via next/font/google`):**
  1. Institutional display (`--font-display`): `Cormorant Garamond` (`300`, `400`, `500`, `600`, normal/italic, `lining-nums` enforced for numerals such as `SINCE 1971`).
  2. Editorial serif (`--font-serif`): `Libre Baskerville` (`400`, `700`, normal/italic).
  3. Functional sans-serif (`--font-sans`): `Inter` (`400`, `500`, `600`).
- **Colour System (`Cobalt & Paper + Cornflower`):** Retains all 8 tokens (`#F4F2ED`, `#172239`, `#405BAD`, `#DCE2EE`, `#B89B52`, `#5D6472`, `#E3E6DF`, `#FFFFFF`) and adds `--color-cornflower: #B9C8E4` for Band 3 (`A MANJURMATI EDUCATION`), with `--color-cobalt` (`#405BAD`) used for circular CTA arrow buttons.

---

## 2. Implemented Homepage Composition & Content Gating

| Band | Surface | Implementation Status | Component | Authentic Data / Gating Applied |
| --- | --- | --- | --- | --- |
| **Header & Drawer** | Transparent overlay -> Paper `#F4F2ED` sticky (`106px` desktop) | **Active** | [SiteHeader.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/editorial/SiteHeader.tsx), [InstitutionalMark.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/editorial/InstitutionalMark.tsx) | Exact `176px -> 213px -> 206px -> 248px -> 275px` initial header heights; swappable typeset wordmark (no fabricated crest SVG); full-height sliding drawer with submenu `< Back`, `Escape` dismissal, focus trap, and `Bal Vidyavesham` / `Extra-curricular` marked clearly as Run 2 staged. |
| **Band 0: Hero** (`#entrance`) | Midnight Ink + Gate still | **Active** | [EditorialHero.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/editorial/EditorialHero.tsx) | Full-viewport authentic entrance photograph (`entrance-gate.webp` desktop, `hero-gate-960.webp` `<640px`), dual protective gradient scrims, subtle motion-safe zoom, and locked wording: **`WHERE WE BECOME / WHO WE ARE / SINCE 1971`**. Zero marketing clutter or buttons. |
| **Band 1: Introduction** (`#introduction`) | Paper `#F4F2ED` | **Active** | [EditorialBands.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/editorial/EditorialBands.tsx) | Centered `Libre Baskerville` (`27px` -> `42px` -> `48px`) factual opening sentence (`Est. 17 January 1971 at Mahadev Ashram, Lohardaga`). Zero icons or CTAs. |
| **Band 2: Admissions** (`#admissions`) | White `#FFFFFF` | **Active** | `AdmissionsBand` in [EditorialBands.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/editorial/EditorialBands.tsx) | `3`-column square (`1:1`, `400×400px` @ `1440px`) grid: `Admissions Information`, `Visiting the School`, `Admissions Enquiries` with authentic gate, walkway, and veranda photography. Zero invented class spans, dates, or fee numbers. |
| **Band 3: A Manjurmati Education** (`#education`) | Cornflower `#B9C8E4` | **Active** | `EducationBand` in [EditorialBands.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/editorial/EditorialBands.tsx) | Staggered asymmetric desktop layout (`360×270` top-left bleed + `288×288` inset + `520px` reading measure + `600×600` primary room image over offset `#172239` Midnight Ink architectural slab); clean stacked mobile lead layout below `1024px`. |
| **Band 4: Statement** (`#statement`) | White `#FFFFFF` | **Implemented & Unpublished** | `QuoteSpotlightBand` | Returns `null` while `SCHOOL_CONTENT.institutionalStatement === null` (`Principal name, quote, and portrait awaited`). |
| **Band 5: Life at Manjurmati** (`#school-life`) | Midnight Ink `#172239` | **Active** | `SchoolLifeBand` in [EditorialBands.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/editorial/EditorialBands.tsx) | Dark institutional community band (`LIFE AT MANJURMATI`) anchored by `600×600` courtyard bicycles photograph (`Timeline 1`, zero uncleared student faces), restrained factual prose, and destination links. |
| **Band 6: Learning through Discovery** (`#discovery`) | Paper `#F4F2ED` | **Active** | [DiscoveryCarousel.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/editorial/DiscoveryCarousel.tsx) | Horizontal right-bleed carousel of `6` tall `2:3` (`395×593` desktop) portrait cards (`Atal Tinkering Lab`, `Robotics`, `Irrigation Models`, `Astronomy`, `Geometric Models`, `Science Classrooms`) with native CSS scroll-snap, touch swipe, keyboard arrows, and Cobalt/Paper circle buttons. |
| **Band 7: Extra-curricular** (`#extra-curricular`) | Lab Sage `#E3E6DF` | **Implemented & Unpublished** | `ExtraCurricularBand` | Returns `null` while `extraCurricular.items` is empty (`verified sports/arts/club programmes awaited`). |
| **Band 8: Alumni** (`#alumni`) | White `#FFFFFF` | **Implemented & Unpublished** | `AlumniVoicesBand` | Returns `null` while `alumniVoices.items` is empty (`4` consented portraits + stories awaited). |
| **Band 9: Latest News** (`#news`) | Paper `#F4F2ED` | **Implemented & Unpublished** | `LatestNewsBand` | Returns `null` while `latestNews.items` is empty (`dated school notices awaited`). |
| **Band 10: Footer** (`#footer-contact`) | Midnight Ink `#172239` | **Active** | [SiteFooter.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/editorial/SiteFooter.tsx) | Twin top boxed signposts (`Admissions` | `Visit Manjurmati`), oversized tonal display motif (`MANJURMATI HIGH SCHOOL · SINCE 1971`), centered `InstitutionalMark`, `<768px` bordered accordions with `+`/`-` toggles transitioning cleanly into `4` columns `>=768px`, legal record, and working Back-to-Top button. |

---

## 3. Build, Bundle & Lab Performance Verification

> **Important Measurement Caveat:** All performance numbers below are **local headless Chromium laboratory measurements** against the production `next build` server (`http://127.0.0.1:3105`). Real-world field Core Web Vitals (`LCP`, `CLS`, `INP` across rural Jharkhand mobile networks and end-user hardware) are **not verified** by Lighthouse or headless lab instrumentation alone and require post-staging field measurement.

### 3.1 Build & Static Export Checks
- `npm run typecheck` (`tsc --noEmit`): **Passed (0 errors)**
- `npm run lint` (`eslint .`): **Passed (0 errors, 0 warnings)**
- `npm run build` (`next build`): **Passed** — `/` route size **`8.69 kB`**, First Load JS **`111 kB`** (`103 kB` shared). Zero cinematic scripts in editorial bundle.
- `npm run build:pages` (`node scripts/build-pages.mjs`): **Passed** — verified static `out/` bundle (`4,513` files, `704.59 MB` / `671.95 MiB`, `.nojekyll` present, `/Manjurmati-High` basePath resolved, both `1080p-30fps` and `1080p-60fps` collections preserved, `noindex, nofollow` metadata intact). *(Rebuilt standard `.next` afterward via `npm run build` so local root preview renders `/` cleanly.)*

### 3.2 Headless Browser Telemetry & Functional Results
- **Desktop (`1440×900`, unthrottled local server):** `lcpMs = 108 ms`, `cls = 0.001313`, `0` broken images across `17` `<img>` tags, `0` missing `alt` attributes, `1` `<h1>`, `1` `<main>`, `1` `<footer>`, `0` cinematic requests.
- **Mobile (`390×844`, Chrome DevTools Slow 4G emulation ~`1.6 Mbps`, `150 ms` RTT, cleared cache):** `lcpMs = 604 ms`, `cls = 0.000476`, mobile hero still (`hero-gate-960.webp`) transfer **`91,998 B` (~89.8 KB)**, `0` cinematic requests.
- **15-Viewport Matrix (`320×568` through `2560×1440`, plus `667×375` mobile landscape & `1280×640` short desktop):**
  - Horizontal overflow: **`0 / 15`** (`scrollWidth === innerWidth` on all 15 viewports).
  - Header/H1 collision: **`0 / 15`** (`heroIdentityGapPx` measured `+164 px` at `320×568`, `+291 px` at `1440×900`, `+502 px` at `2560×1440`, `+67 px` at `667×375` landscape).
- **Interactive Controls Verified in Playwright:**
  - `SiteHeader` transitions to visible `#F4F2ED` `106px` fixed sticky header on scroll (`stickyVisible: true`).
  - Navigation Drawer opens, opens nested `Admissions` panel (`Back` button functional), and closes on `Escape` restoring trigger focus (`submenuVisible: true`, `drawerClosed: true`).
  - `DiscoveryCarousel` `Next` button advances scroll track smoothly by `435 px` (`carouselScrolledPx: 435`).
  - Mobile `<768px` footer accordion toggles open cleanly (`footerAccordionOpened: true`).
  - Footer `Top` button scrolls smoothly back to `y = 0` (`scrollTopAfterBackToTop: 0`).

---

## 4. Missing Owner Content & Authentic Photography (Required Before Content Lock / Run 2)

1. **Official Contact Block:** School phone number(s), email address, complete PIN code, and school office hours.
2. **Academic & Regulatory Details:** Active class range (e.g., Nursery–10, 6–10, or 1–12), examining board (`JAC` / `CBSE`), medium(s) of instruction, and whether UDISE/affiliation code should appear in the footer.
3. **Institutional Identity Assets:** Vector `.svg` or high-resolution scan of official Manjurmati crest/seal (`emblemAvailable: false` until supplied); clarification of `/bal-vidyavesham` scope.
4. **Principal / Head of School Statement (`Band 4`):** Full name, designation, verified short statement (`20–35` words), and an authentic portrait photograph.
5. **High-Resolution Static Campus Photography (`DSLR / native 2:3 & 1:1`, >= `1200 px`):** Native vertical `2:3` scenes (current `720×1080` Band 6 frames are direct lossless-cropped WebP derivatives from `1920×1080` masters; `Timeline 1.mov` and `Timeline 2.mov` both top out at `1920×1080` `60fps`, so native `2×` Retina portrait stills await a campus camera shoot).
6. **Extra-curricular (`Band 7`), Alumni Voices (`Band 8`), Latest Notices (`Band 9`):** Verified student programmes, `>= 4` consented alumni stories with portraits (including the owner's own alumnus account if desired), and dated official notices.
7. **Publications Clearance Policy:** Confirm policy for distant morning assembly frames and academic toppers display boards before enabling student-facing bands.

---

## 5. Files Created & Modified

### Created Code & Assets
- [InstitutionalMark.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/editorial/InstitutionalMark.tsx)
- [EditorialHero.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/editorial/EditorialHero.tsx)
- [CircleArrow.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/editorial/CircleArrow.tsx)
- [EditorialBands.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/editorial/EditorialBands.tsx)
- [DiscoveryCarousel.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/editorial/DiscoveryCarousel.tsx)
- [SiteFooter.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/editorial/SiteFooter.tsx)
- `public/media/editorial/*.webp` (`14` authentic cropped stills extracted cleanly from `Timeline 1.mov`, `Timeline 2.mov`, and `entrance-gate.webp`)
- `Docs/RUN-01-IMPLEMENTATION-REPORT.md`, `Docs/RUN-01-REFERENCE-FIDELITY-REPORT.md`, and `Docs/run-01-verification/*.png` (`25` verification screenshots)

### Modified Code Files
- [layout.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/app/layout.tsx)
- [globals.css](file:///C:/Projects/Manjurmati%20High%20School/src/app/globals.css)
- [page.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/app/page.tsx)
- [school.ts](file:///C:/Projects/Manjurmati%20High%20School/src/content/school.ts)
- [SiteHeader.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/editorial/SiteHeader.tsx)
- [EditorialShell.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/editorial/EditorialShell.tsx)

### Preserved Untouched
- `src/components/cinematic/*`, `src/lib/cinematic/*`, `public/media/cinematic/*`, `public/media/stills/entrance-gate.webp`, `next.config.ts`, `scripts/build-pages.mjs`, `.github/workflows/deploy-pages.yml`, `Docs/Timeline 1.mov`, `Docs/Timeline 2.mov`.
