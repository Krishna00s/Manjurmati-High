# Manjurmati High School — Run 1 Reference Fidelity Report

**Reference Site:** `https://www.winchestercollege.org/` ([winchester-audit-screenshots](file:///C:/Projects/Manjurmati%20High%20School/Docs/winchester-audit-screenshots))  
**Run 1 Verification Screenshots:** [run-01-verification](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-01-verification)

---

## 1. Side-by-Side Architecture Comparison (`1440×900` Desktop Baseline + Responsive)

### 1. Initial Hero & Institutional Header
- **Screenshots:** Reference [win-1440x900-hero.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/winchester-audit-screenshots/win-1440x900-hero.png) vs Manjurmati [manj-1440x900-hero.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-01-verification/manj-1440x900-hero.png)
- **Measured Dimensions:**
  - Header Height: Reference `275px` (`>=1440px`), `248px` (`1280px`), `206px` (`1024px`), `213px` (`768–820px`) vs Manjurmati **`275px`** (`>=1440px`), **`248px`** (`1280px`), **`206px`** (`1024px`), **`213px`** (`768–820px`), **`176px`** (`<=639px`).
  - Hero Height: `900px` (`100svh`) on both at `1440×900`.
- **Typography & Spacing:** Reference `lebeaunenew` uppercase `85px / 88px` vs Manjurmati `Cormorant Garamond` lining numerals `85px / 88.4px` (`clamp(37.6px..136px)` across mobile to ultrawide). Hero copy follows the locked 3-line composition (`WHERE WE BECOME / WHO WE ARE / SINCE 1971`) with zero extra slogans or hero CTA clutter.
- **Intentional Deviation & Reason:** Manjurmati displays a clean replaceable typographic lockup (`MANJURMATI / HIGH SCHOOL / LOHARDAGA · EST. 1971`) rather than an SVG heraldic crest (`emblemAvailable: false`) and adds an upper gradient scrim (`rgba(23,34,57,0.72)`) + subtle text shadow so white lettering stays legible above the blue campus signboard.

### 2. Scrolled Sticky Header
- **Screenshots:** Reference top bar in [win-1440x900-admissions.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/winchester-audit-screenshots/win-1440x900-admissions.png) vs Manjurmati [manj-1440x900-sticky-header.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-01-verification/manj-1440x900-sticky-header.png)
- **Comparison:** Fixed top bar at `106px` desktop height (`82px` mobile), `#F4F2ED` Paper surface, `#172239` Midnight Ink foreground, left Hamburger + uppercase quick links (`ADMISSIONS – EDUCATION`), centered compact wordmark, right Phone & Campus utility icons. Added `scroll-mt-[82px] lg:scroll-mt-[106px]` on every band so section headings land cleanly below the bar.

### 3. Navigation Drawer
- **Screenshots:** [manj-1440x900-drawer.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-01-verification/manj-1440x900-drawer.png)
- **Comparison:** Full-height sliding Paper drawer with `300ms` fade backdrop (`bg-[var(--color-ink)]/60`) and `400ms cubic-bezier(0.33, 1, 0.68, 1)` panel transition, `Back` submenu navigation, `Escape` dismissal, and keyboard focus trap. Categories strictly fit Manjurmati (`Home`, `About Manjurmati`, `History`, `Admissions`, `Education`, `School Life`, `Extra-curricular`, `Contact`, `Bal Vidyavesham` staged)—no boarding houses or pupil portals.

### 4. Institutional Introduction (`Band 1`)
- **Screenshots:** [manj-1440x900-intro.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-01-verification/manj-1440x900-intro.png)
- **Dimensions & Surface:** Reference `596px` on `#f3f2f0` vs Manjurmati `560px` (`596px` min-height `>=1440px`) on `#F4F2ED` Paper.
- **Typography:** Reference `Calluna` `55px` vs Manjurmati `Libre Baskerville` `48px` (`1024+`), `42px` (`768px`), `27px` (`320–430px`) tuned optically for Libre Baskerville's wider character width. Pure centered factual statement (`17 January 1971 at Mahadev Ashram, Lohardaga`), zero buttons/icons.

### 5. Admissions Grid (`Band 2`)
- **Screenshots:** [manj-1440x900-admissions.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-01-verification/manj-1440x900-admissions.png), [manj-390x844-admissions.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-01-verification/manj-390x844-admissions.png), [manj-1024x768-admissions.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-01-verification/manj-1024x768-admissions.png)
- **Dimensions & Grid:** Surface `#FFFFFF` (`934px` @ `1440`). Strictly single-column `< 1024px` -> `3` columns `>= 1024px` with `40px` (`gap-10`) gutter inside `1280px` interior rail (`400×400px` square images at `1440px+`!).
- **Composition & Color Adjustment:** Circular Cobalt `#405BAD` directional arrows (instead of Winchester vermilion `#f05a24`) align horizontally across all 3 columns; genuine destinations (`Admissions Information`, `Visiting the School`, `Admissions Enquiries`) avoid unverified age tiers or ATL mislabeling.

### 6. Asymmetric Academic Feature (`Band 3 — A MANJURMATI EDUCATION`)
- **Screenshots:** Reference [win-1440x900-admissions.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/winchester-audit-screenshots/win-1440x900-admissions.png) & [win-390x844-admissions.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/winchester-audit-screenshots/win-390x844-admissions.png) vs Manjurmati [manj-1440x900-education.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-01-verification/manj-1440x900-education.png) & [manj-390x844-education.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-01-verification/manj-390x844-education.png)
- **Dimensions & Surface:** Surface `#B9C8E4` Cornflower (`1212px` @ `1440`, vs reference `1386px` `#84a5d7`).
- **Staggered Composition:** Top-left flush `360×270` (`4:3`) laboratory benches still + upper-mid `288×288` (`1:1`) Water Irrigation model still + left `520px` copy rail (`A MANJURMATI EDUCATION`, italic `Libre Baskerville` subhead, factual prose, Cobalt CTA) + right `600×600` (`1:1`) classroom interior anchored over a solid `#172239` Midnight Ink architectural backing slab.
- **Intentional Deviation & Reason:** Removed Winchester's `slide-out-in` vertical mask clip that caught their heading half-hidden mid-scroll ([win-1440x900-admissions.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/winchester-audit-screenshots/win-1440x900-admissions.png)).

### 7. Dark Community Feature (`Band 5 — LIFE AT MANJURMATI`)
- **Screenshots:** [manj-1440x900-life.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-01-verification/manj-1440x900-life.png)
- **Comparison:** `#172239` Midnight Ink (`834px` @ `1440` vs reference `812px`), `600×600` square photograph (`life-campus.webp` — authentic courtyard bicycles frame), `520px` white/paper prose column (`LIFE AT MANJURMATI`), dual light-outline circular destination links. Kept Band 4 (`Quote`) cleanly unpublished (`null`) until a verified Principal quote & portrait arrive.

### 8. Portrait Carousel (`Band 6 — Learning through Discovery`)
- **Screenshots:** Reference [win-1440x900-ethos.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/winchester-audit-screenshots/win-1440x900-ethos.png) vs Manjurmati [manj-1440x900-ethos.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-01-verification/manj-1440x900-ethos.png)
- **Dimensions & Behavior:** `#F4F2ED` Paper (`985px` @ `1440` vs reference `1009px`), `395×593px` (`2:3` ratio) desktop cards extending smoothly across the right viewport bleed, native CSS `scroll-snap-type: x mandatory`, `gap-10`, tactile swipe + arrow keyboard step, circular left-aligned Prev/Next buttons. Cards document real campus subjects (`Atal Tinkering Lab`, `Robotics`, `Irrigation Models`, `Astronomy`, `Geometric Models`, `Science Classrooms`).
- **Source Resolution Caveat:** Native crops are `720×1080` WebPs directly extracted from `1920×1080` `.mov` masters (clean `1.8×` vertical clarity for `395×593` `1×`, awaiting a native portrait camera shoot for full `2×` Retina sharpness).

### 9. Institutional Footer (`Band 10`)
- **Screenshots:** Reference [win-1440x900-footer.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/winchester-audit-screenshots/win-1440x900-footer.png) & [win-390x844-footer.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/winchester-audit-screenshots/win-390x844-footer.png) vs Manjurmati [manj-1440x900-footer.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-01-verification/manj-1440x900-footer.png) & [manj-390x844-footer.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-01-verification/manj-390x844-footer.png)
- **Dimensions & Grid:** `#172239` Midnight Ink (`1113px` @ `1440` vs reference `1275px`), twin top bordered boxes (`Admissions | Visit Manjurmati`), oversized low-contrast tonal display motif (`MANJURMATI HIGH SCHOOL · SINCE 1971`), centered `InstitutionalMark`, `<768px` accordion toggles switching cleanly to `4` columns at `768px+`, legal copyright record, and working Back-to-Top circle button.

### 10. Mobile & Tablet Portrait Composition (`320×568` – `820×1180`)
- **Screenshots:** Reference [win-320x568-hero.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/winchester-audit-screenshots/win-320x568-hero.png) & [win-390x844-hero.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/winchester-audit-screenshots/win-390x844-hero.png) vs Manjurmati [manj-320x568-hero.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-01-verification/manj-320x568-hero.png), [manj-390x844-hero.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-01-verification/manj-390x844-hero.png), [manj-768x1024-hero.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-01-verification/manj-768x1024-hero.png), [manj-667x375-landscape-hero.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-01-verification/manj-667x375-landscape-hero.png)
- **Improvement Over Reference:** Corrected Winchester's measured `320×568` crest/H1 overlap defect (`322px` in `320px`). Manjurmati maintains a **`+164px` vertical clearance** between the header mark (`y=94px`) and hero H1 (`y=258px`, `37.6px` fluid size) with `0px` horizontal overflow across `320`, `360`, `375`, `390`, `414`, `430`, `768`, `820`, and `667×375` landscape. Admissions cleanly holds `1` column through `820px` and Footer switches to `4` columns at `768px`.

### 11. Ultrawide Composition (`1920×1080` & `2560×1440`)
- **Screenshots:** Reference [win-2560x1440-hero.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/winchester-audit-screenshots/win-2560x1440-hero.png) vs Manjurmati [manj-1920x1080-hero.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-01-verification/manj-1920x1080-hero.png) & [manj-2560x1440-hero.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/run-01-verification/manj-2560x1440-hero.png)
- **Comparison:** Hero background spans edge-to-edge (`1920px` / `2560px`), H1 steps up to **`136px`** (`140.08px` line-height vs Winchester `140px` / `148px`), while all editorial content & card grids lock cleanly at `1280px` (`400px` 3-up cards) with generous symmetrical margins.

---

## 2. Full 15-Viewport Telemetry Matrix (Measured Live vs Run 1 Build)

| Viewport | Overflow | Header H | Hero Gap (Mark -> H1) | Hero H1 Size / LH | Intro Size | Admissions Card (`W×H`) | Discovery Card (`W×H`) | Footer H | Total H |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `320 × 568` | `false` | `176px` | `+164px` (`0` overlap) | `37.6px / 39.9px` | `27px` | `280 × 280` (`1 col`) | `237 × 355` | `1,115px` | `7,199px` |
| `360 × 800` | `false` | `176px` | `+280px` | `37.6px / 39.9px` | `27px` | `320 × 320` (`1 col`) | `266 × 400` | `1,050px` | `7,408px` |
| `375 × 812` | `false` | `176px` | `+286px` | `37.6px / 39.9px` | `27px` | `335 × 335` (`1 col`) | `278 × 416` | `1,050px` | `7,409px` |
| `390 × 844` | `false` | `176px` | `+302px` | `37.6px / 39.9px` | `27px` | `350 × 350` (`1 col`) | `289 × 433` | `1,082px` | `7,547px` |
| `414 × 896` | `false` | `176px` | `+328px` | `37.6px / 39.9px` | `27px` | `374 × 374` (`1 col`) | `306 × 460` | `1,047px` | `7,692px` |
| `430 × 932` | `false` | `176px` | `+366px` | `37.6px / 39.9px` | `27px` | `390 × 390` (`1 col`) | `318 × 477` | `1,047px` | `7,756px` |
| `768 × 1024` | `false` | `213px` | `+397px` | `55.3px / 58.6px` | `42px` | `728 × 728` (`1 col`) | `330 × 495` | `965px` (`4 col`) | `9,479px` |
| `820 × 1180` | `false` | `213px` | `+469px` | `59.0px / 62.6px` | `42px` | `780 × 780` (`1 col`) | `330 × 495` | `947px` (`4 col`) | `9,851px` |
| `1024 × 768` | `false` | `206px` | `+245px` | `66.4px / 70.4px` | `48px` | `288 × 288` (`3 col`) | `395 × 593` | `1,111px` | `6,632px` |
| `1280 × 800` | `false` | `248px` | `+241px` | `85.0px / 88.4px` | `48px` | `373 × 373` (`3 col`) | `395 × 593` | `1,108px` | `6,496px` |
| `1440 × 900` | `false` | `275px` | `+291px` | `85.0px / 88.4px` | `48px` | `400 × 400` (`3 col`) | `395 × 593` | `1,113px` | `6,537px` |
| `1920 × 1080` | `false` | `275px` | `+322px` | `136.0px / 140.1px` | `48px` | `400 × 400` (`3 col`) | `395 × 593` | `1,125px` | `6,729px` |
| `2560 × 1440` | `false` | `275px` | `+502px` | `136.0px / 140.1px` | `48px` | `400 × 400` (`3 col`) | `395 × 593` | `1,125px` | `7,089px` |
| `667 × 375` *(Landscape)* | `false` | `213px` | `+67px` | `36.0px / 37.8px` | `34px` | `627 × 627` | `330 × 495` | `1,108px` | `8,519px` |
| `1280 × 640` *(Short)* | `false` | `248px` | `+161px` | `85.0px / 88.4px` | `48px` | `373 × 373` | `395 × 593` | `1,108px` | `6,336px` |
