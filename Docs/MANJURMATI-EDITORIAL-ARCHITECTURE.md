# Manjurmati High School — Editorial & Future Cinematic Architecture

**Reference Basis:** Measured Winchester College DOM/Responsive Study ([WINCHESTER-REFERENCE-AUDIT.md](file:///C:/Projects/Manjurmati%20High%20School/Docs/WINCHESTER-REFERENCE-AUDIT.md))  
**Existing Foundation:** Next.js 15 App Router (`next ^15.2.4`), React 19, Tailwind CSS v4 (`@tailwindcss/postcss`), TypeScript 5.8 (`static export` compatible via `GITHUB_PAGES=true`).

---

## 1. Core Architectural Principle

- **Editorial-First Primary Website:** Every visitor on mobile, tablet, laptop, desktop, ultrawide, reduced-motion, or metered connections receives a complete, fast, zero-loader, natively scrolled institutional website built with Server Components.
- **Conditional Cinematic Enhancement (Deferred Integration Phase):** The validated `Timeline 2` WebP Canvas + Lenis + GSAP ScrollTrigger engine (`1080p-30fps` default, optional gated `1080p-60fps`) attaches *only* to the opening Hero (`#entrance`) on capable desktop hardware, without duplicating page content or replacing scrolled editorial bands mid-browse.

---

## 2. Design Token & Typography Evaluation (Section 9)

### 2.1 Colour & Surface System Comparison

Existing Manjurmati palette in [src/app/globals.css](file:///C:/Projects/Manjurmati%20High%20School/src/app/globals.css) aligns remarkably closely with Winchester's structural palette while honoring Manjurmati's authentic blue-and-brass iron entrance gate, cream plaster walls, and ATL greenery:

| Role | Existing Manjurmati Token | Hex Value | Winchester Equivalent | Fit & Recommendation |
| --- | --- | --- | --- | --- |
| Primary Warm Canvas | `--color-paper` | `#F4F2ED` | `#f3f2f0` (`bg-offwhitelighter`) | **Keep untouched.** Warm natural paper ground; pairs cleanly across intro, news, and carousel bands. |
| Contrast Ground | `--color-white` | `#FFFFFF` | `#ffffff` (`bg-white`) | **Keep untouched.** Alternating crisp contrast band (`Admissions` / `Pathways` / `Quotes`). |
| Primary Dark Ink & Footer | `--color-ink` | `#172239` | `#172238` (`bg-primary`) | **Keep untouched.** Virtually identical deep indigo-navy for primary text, dark feature band, and footer. |
| School Signature Accent | `--color-cobalt` | `#405BAD` | `#84a5d7` (`bg-cornflowerblue`) + `#f05a24` accent | **Keep `--color-cobalt` untouched.** For large background surfaces like Band 3 (where `#405BAD` full-bleed is too dark for dark ink), use `--color-mist` (`#DCE2EE`) with `#405BAD` CTAs/borders, OR request owner approval for a soft Cornflower Cobalt Tint `#B9C8E4` if richer blue ground parity is desired. |
| Atmospheric Mist Surface | `--color-mist` | `#DCE2EE` | `#d4dddf` (`bg-fourth`) | **Keep untouched.** Soft cool daylight blue-mist band (`Hero` transition / `Pathways`). |
| Institutional Brass Accent | `--color-brass` | `#B89B52` | `#f05a24` (circle CTAs) | **Keep `--color-brass` as primary rule/hairline & dark-ground accent.** Optionally use `--color-cobalt` `#405BAD` or `--color-brass` for circular CTA arrow buttons (no unapproved neon orange). |
| Secondary Body / Meta Ink | `--color-slate` | `#5D6472` | `rgb(128,128,128)` / `#454e60` | **Keep untouched.** Used strictly on muted metadata/captions where contrast >= `4.5:1` on `#F4F2ED`/`#FFFFFF`. |
| Laboratory / Campus Foliage Tint | `--color-lab-sage` | `#E3E6DF` | `#f3f8ec` / `#e0dfd9` | **Keep untouched.** Ideal surface for ATL / Science experimentation and Extra-curricular sections without needing warm pink-stone `#d6cac6`. |

> **Token Lock Policy:** Zero design tokens in `globals.css` will be altered without explicit owner approval. Any additional subtle surface step (such as `#EBE7DF` warm sandstone matching entrance boundary plaster) will be proposed separately before Phase 02.

### 2.2 Typography Comparison & Assessment

- **Winchester:** `lebeaunenew` (proprietary tall uppercase display serif) + `Calluna` (Adobe Typekit humanist editorial serif) + `Avenir` (clean humanist geometric UI/body sans).
- **Manjurmati Current (`src/app/layout.tsx`):** `Libre Baskerville` (`400, 700, normal/italic`) + `Inter` (`400, 500, 600`).

**Honest Architectural Assessment:**
- `Libre Baskerville` is a **wide, thick-stroke reading serif** designed primarily for 16px body prose—when scaled to `65–140px` uppercase (like Winchester's `lebeaunenew`), its wide letterforms wrap onto 3 lines at mobile widths and feel heavy compared to crisp editorial display lettering. Meanwhile `Inter` cleanly replaces `Avenir` for crisp geometric `18–20px` UI & body copy with **zero** Adobe Typekit cost/dependency.
- **Two Paths Forward (Owner Decision Required Before Phase 02):**
  1. **Option A (Zero Token Change):** Retain `Libre Baskerville` (with refined tight tracking `-0.02em`, weight `400`, sentence/title case instead of wide all-caps at large sizes) + `Inter` (`400, 500`, generous line-height `1.45`).
  2. **Option B (Recommended Winchester Display Parity — Free SIL OFL, Zero External License Fee):** Add **Cormorant Garamond** or **Cinzel** (specifically `Cormorant Garamond` `300/400/500/italic` via `next/font/google`, self-hosted WOFF2) for `65–120px` uppercase display headings & italic editorial eyebrows, paired with `Libre Baskerville` (intro quotes) + `Inter` (clean body `18–20px`). Wait: test byte budget (`~35 KB` WOFF2 subset) carefully in Phase 02 if approved.

---

## 3. Proposed Manjurmati Homepage Composition (`Band 0` – `Footer`)

Grounded strictly in verified school identity (Mahadev Ashram, Lohardaga; Est. `17.01.1971`; Atal Tinkering Lab; classroom & courtyard campus life) — **avoiding unsupported British boarding bands** and omitting empty sections (`News` / `Alumni`) until authentic copy & photos are supplied:

| Order | Manjurmati Section ID | Authentic Institutional Role | Surface Alternation | Layout Proportions (`Desktop 1440px` -> `Mobile <1024px`) |
| --- | --- | --- | --- | --- |
| **Header** | `SiteHeader` | Persistent institutional bar + fullscreen drawer | Transparent `#FFFFFF` ink over Hero -> fixed `72–88px` `#F4F2ED` bar on scroll | Left: Menu + quick anchor (`Admissions` / `Visit` on `>=1024px`); Center: Institution Title/Crest SVG (when supplied); Right: `Search` (or `Contact` + `ATL` jump) collapsing to Hamburger + Phone at `<768px`. |
| **Band 0** | `#entrance` (`HeroStage`) | Arrival at Mahadev Ashram entrance gate | `#172239` + `entrance-gate.webp` + top/bottom dark gradient scrim | `100svh` (`min-h-[540px]` mobile, capped cleanly so fluid `clamp(2.25rem, 6.2vw, 6rem)` heading NEVER collides with header at `320px`). Scroll prompt (`Explore with us` + brass vertical rule). Eligible desktops receive smooth `Timeline 2` canvas overlay once ready. |
| **Band 1** | `#introduction` | Founding recognition, place & character (Orientation) | `#F4F2ED` (`--color-paper`) | Centered/contained `max-w-[1280px]` editorial statement (`1–2` crisp serif sentences: Est. `17 January 1971`, Mahadev Ashram, Lohardaga; `0` CTA distractions, matching Winchester Band 1 stillness). |
| **Band 2** | `#pathways` | Academic Stages / Joining Manjurmati (`3`-up Grid) | `#FFFFFF` (`--color-white`) | `H2` `"Joining Manjurmati"` + `3` equal `1:1` (`400×400px` @ `1440px`, `gap-10`, stacked `<1024px`) photographic cards representing core school stages *(exact class divisions e.g. Middle / Secondary / Senior Secondary awaiting owner confirmation)* + circular `#405BAD` / `#B89B52` arrow CTAs. |
| **Band 3** | `#education` | Classroom Study & Daily Learning (`Asymmetric Feature`) | `#DCE2EE` (`--color-mist`) | Mirrors Winchester's signature Band 3: left staggered detail photo (`4:3`) + top reading/classroom detail (`1:1`), editorial column (`max-w-[520px]`, italic subheading + `3–4` tight `18–25` word paragraphs) paired on right with `600×600` (`1:1`) classroom/corridor photograph framed by solid `#172239` architectural backing offset. |
| **Band 4** | `#statement` | Head / Institutional Principle Spotlight (`Quote`) | `#FFFFFF` (`--color-white`) | Single-statement editorial spotlight (`45–56px` serif quote anchored by small `256×216` factual portrait once supplied by owner — pending owner-written quote). |
| **Band 5** | `#atl-discovery` | Atal Tinkering Lab & Practical Experimentation (`Dark Ground`) | `#172239` (`--color-ink`, text `#F4F2ED`) | Mirrors Winchester Band 5 dark contrast band cleanly: `"Learning through Discovery"` / Atal Tinkering Lab feature (`600×600` `1:1` Robotics/Irrigation lab frame + `3` factual paragraphs on working models, telescope/solids study, robotics) + links to `/learning` & `/atl`. |
| **Band 6** | `#ethos-carousel` | School Practices & Campus Programmes (`2:3 Carousel`) | `#F4F2ED` (`--color-paper`) | Horizontal scroll/arrow track of **`2:3` vertical cards** (`max 395×593` portrait crop or `4:3` fallback until portrait photography is shot) highlighting documented areas: Practical Science, Morning Assembly, Bal Vidyavesham *(when scoped)*, Courtyard Study. Includes accessible left/right arrow controls & keyboard scroll. |
| **Band 7** | `#campus-life` | Everyday School Life & Activities (`3`-up Grid) | `#E3E6DF` (`--color-lab-sage`) | `3` equal `1:1` square cards (`Morning Assembly`, `Laboratory & Models`, `Courtyard & Campus`) matching Winchester Band 7 on soft sage surface. |
| **Band 8** | `#voices` *(Staged / Hidden until consented portraits exist)* | Student & Alumni Reflections (`4`-up Grid) | `#FFFFFF` | Follows exact `4 × 290px` `1:1` card grid (`grid-cols-1 lg:grid-cols-4`, `gap-10`). **Deferred/hidden cleanly until real, consented alumni & student stories + portraits exist.** |
| **Band 9** | `#news` *(Staged / Hidden until verified updates exist)* | School Notices & Dates (`Horizontal Feed`) | `#F4F2ED` | Horizontal `296×300` square card slider (`DD.MM.YYYY Title`). **Deferred until real dated notices exist.** |
| **Footer** | `SiteFooter` | Institutional Navigation & Practical Contact | `#172239` (`--color-ink`) | Top twin action row (`Admissions Enquiry`, `Visit Mahadev Ashram`) -> muted giant tonal motif (`"MANJURMATI HIGH SCHOOL · EST. 1971"`, `~72–110px`, `rgba(244,242,237,0.12)` replacing Latin/English Winchester motto) -> crest mark + 4 responsive columns (`grid-cols-1 md:grid-cols-4`: `Contact`, `Academics`, `Campus`, `Information`) -> clean hairline bar + copyright + Back to Top button. |

---

## 4. Dedicated Institutional Routes (Multi-Page Architecture)

Keeping single Next.js App Router codebase (`output: "export"` compatible):
- `/` — Complete Editorial Homepage
- `/heritage` — History Since 17.01.1971 & Campus Overview
- `/education` — Classroom Learning, Subjects & Atal Tinkering Lab
- `/campus-life` — Daily Assembly, Courtyards, Safety & School Life
- `/admissions` — Enrolment Process, Documents & Open Visits
- `/contact` — Mahadev Ashram, Lohardaga Address, Enquiries & Timings
- *(Staged for post-approval/content readiness: `/stories`, `/news`, `/bal-vidyavesham`)*

---

## 5. Primary Responsive Architecture & Breakpoint System

Aligning with our 13-viewport findings and eliminating Winchester's `320px` collision defect:

| Range | Breakpoint Token | Container & Gutter | Grid Columns (`Cards` / `Footer`) | Header Layout | Hero Scale |
| --- | --- | --- | --- | --- | --- |
| `320px – 479px` | Base (`< sm`) | `100%` minus `20px` side padding (`px-5`) | `1` col / `1` col | `68px` height (`Menu` left, `Wordmark` center, `Call` right) | Fluid `clamp(2.2rem, 8.5vw, 3.2rem)`, safe gap below header (`no overlap at 320px!`) |
| `480px – 767px` | `sm` (`>= 480/640px`) | `px-6` (`24px` gutters) | `1` col / `1` col | `72px` height | Fluid scaling `~52px` (`1-2` lines) |
| `768px – 1023px` | `md` (`>= 768px`) | `px-8` (`32px`), reading max `680px` | Cards stay **`1` col** (`~640px` centered); Footer -> **`4` cols** | `76px` (`Menu`, `Wordmark`, `Contact + Info`) | `64px / 72px` single line |
| `1024px – 1279px` | `lg` (`>= 1024px`) | `max-w-[960px]`, `px-10` (`40px`) | Cards -> **`3` cols** & **`4` cols** (`gap-8`); Footer `4` cols | Left quick links + right links appear (`~88px` sticky) | `72px` display |
| `1280px – 1535px` | `xl` (`>= 1280px`) | **`max-w-[1280px]`**, `px-10` | `400px × 3` / `290px × 4` (`gap-10` = `40px`) | Expansive over-hero top nav collapsing cleanly to `84–96px` fixed `#F4F2ED` on scroll | `84px / 88px` display |
| `1920px – 2560px` | Ultrawide (`>= 1920px`) | **Locked `max-w-[1280px]` centered** (`px-0` inner) | `400px × 3` / `290px × 4` locked | Full span container edge anchors | Hero visual full-bleed edge-to-edge; H1 steps cleanly to `112–128px` |

---

## 6. Component Architecture Proposal (Section 14)

| Component | Server / Client | Purpose & Reference Equivalent | Existing Asset / Code Reuse | Relationship to Future Cinematic Hero |
| --- | --- | --- | --- | --- |
| `SectionContainer` / `EditorialBand` | **Server** | Shared `max-w-[1280px]` horizontal grid container + surface alternation wrapper (`paper`, `white`, `mist`, `lab-sage`, `ink`). | Evolves [EditorialShell.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/editorial/EditorialShell.tsx) | Completely decoupled from Canvas engine |
| `SiteHeader` & `NavigationDrawer` | **Client** (small UI toggle) | Dual-state transparent/fixed `#F4F2ED` bar + full-height slide drawer with keyboard Escape, focus trap, `"Back"` nested navigation on narrow viewports. | Replaces basic menu inside [SiteHeader.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/editorial/SiteHeader.tsx) | Always rendered cleanly at `z-40`; shares Skip link & accessibility semantics |
| `EditorialHero` | **Server** | Immediate LCP hero with `entrance-gate.webp` (`fetchPriority="high"`), dark radial/linear gradient scrims, fluid heading, and `#introduction` anchor cue. | Preserves `#entrance` structure in [src/app/page.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/app/page.tsx) | Hosts `<CinematicGate />` overlay **strictly as an optional child enhancement** |
| `StatementBand` | **Server** | Band 1 spacious two-sentence serif orientation (zero JS, zero images). | New pure RSC primitive | Visually anchors the landing reveal right below `#entrance` |
| `MediaCardGrid` | **Server** | Modular `1`-col mobile -> `3`-col (`Band 2, 7`) / `4`-col (`Band 8`) square `1:1` photography grid with `ResponsivePicture` + `CircleCtaButton`. | New pure RSC primitive | Zero cinematic dependencies |
| `AsymmetricFeatureBand` | **Server** | Band 3 & Band 5 asymmetric editorial copy (`max-w-[520px]`) + staggered collage / single `600×600` feature with ink backing block. | New pure RSC primitive | Static responsive `<picture>` |
| `QuoteSpotlight` | **Server** | Band 4 crisp serif blockquote + factual small portrait (`256×216`). | New pure RSC primitive | Independent |
| `HorizontalCardCarousel` | **Client** (lightweight buttons + scroll-snap) | Band 6 (`2:3` cards) & Band 9 (`News`) using **CSS `scroll-snap-type: x mandatory`** + lightweight prev/next button scroll (`0` heavy carousel library like Swiper/Splide!). | New minimal Client island | Zero cinematic dependencies |
| `InstitutionalFooter` | **Server** | Band 10 monumental footer (`signposts`, subtle background motto, 4-column `md:grid-cols-4` nav, copyright, smooth top anchor). | Replaces Phase 01 stub footer in [EditorialShell.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/editorial/EditorialShell.tsx) | Independent |
| `CinematicGate` & `CinematicEngine` | **Client** (`ssr: false` dynamic) | Preserved conditional desktop `Timeline 2` canvas layer (`1080p-30fps` baseline). | Preserved in [src/components/cinematic/](file:///C:/Projects/Manjurmati%20High%20School/src/components/cinematic/CinematicEngine.tsx) | Only mounts if visitor is still near top of hero AND passes all capability gates |

---

## 7. Future Conditional Cinematic Integration Architecture (Section 12)

To guarantee that the full editorial website works cleanly for every user while preserving our Phase 01 cinematic investment:

1. **Strict Multi-Factor Activation Gate (Not Just Viewport Size):**
   All of the following must hold simultaneously:
   - `viewportWidth >= 1024px` (`DESKTOP_MIN_WIDTH_PX`) AND `(pointer: fine)` AND `(hover: hover)` AND `!coarsePointer`
   - `!prefersReducedMotion` AND `!saveData` AND `effectiveType` not `slow-2g`/`2g`
   - Measured startup probe passes (`1080p-30fps` first-class baseline: `>= 5 Mbps` parallel batch throughput, median decode `<= 25ms`, draw p95 `<= 35ms`; `60fps` ONLY if `>= 35 Mbps` + `>= 8` cores + `>= 8 GB` RAM + zero >`17.5ms` draw intervals)
   - Startup readiness completes within `5000ms` and `<= 5 MB`
2. **Preventing Mid-Browse Layout Disruption (Critical Improvement):**
   - **Rule:** If a desktop user scrolls down past the Hero (`window.scrollY > window.innerHeight * 0.35`) *before* the async loader/benchmark finishes, or clicks **any** navigation link cleanly, the cinematic attachment **cancels and cleans up silently** so GSAP ScrollTrigger pinning **never** snatches or shifts scroll position underneath an actively reading visitor!
   - When active on initial visit, GSAP `ScrollTrigger` pins ONLY `#entrance` cleanly (`EditorialHero` -> `StatementBand` arrival stays identical DOM flow, zero content duplication!).
3. **Editorial Visitors Never Initialize Cinematic Code:**
   - Because `CinematicGate` evaluates eligibility *before* calling `dynamic(() => import("./CinematicEngine"))`, ineligible phones, tablets, reduced-motion devices, and `Save-Data` browsers download **0 bytes** of GSAP, Lenis, Canvas scheduler, or `.webp` frames (`0` cinematic requests verified).

---

## 8. Editorial Performance Architecture (Section 13 Targets)

| Target Metric | Goal | Architectural Strategy (Learning from Winchester's Mistakes) |
| --- | --- | --- |
| **LCP** | `<= 2.5s` | Hero `<img fetchPriority="high">` + static pre-sized `entrance-gate.webp` (`<= 250 KB` desktop, `<= 120 KB` mobile via `<picture>` `srcset`), zero loader blocking HTML paint (`Winchester` measured `2.80s` due to `2560px` hero + Typekit + JS queue). |
| **CLS** | `<= 0.1` (`target < 0.01`) | Strict `aspect-[1/1]`, `aspect-[4/3]`, `aspect-[2/3]` & explicit `width`/`height` on every `<img>`; sticky header overlay does not push document flow (`matches Winchester's 0.000034`). |
| **INP** | `<= 200ms` (`target < 50ms`) | Static Server Components render bands `1..5, 7..10` with **zero client JS** (`<< 100 KB` initial bundle vs Winchester's `720 KB` / `25` scripts). |
| **Fonts** | Zero blocking FOUT | Self-host `next/font/google` (`font-display: swap`) in static `_next/static/media/*.woff2`; zero external Typekit origin handshakes. |
| **Images** | WebP `<picture>` / responsive widths | Multi-width `.webp` exports (`480w`, `800w`, `1200w`, `1920w`) tailored cleanly (`loading="lazy"` below fold, `decoding="async"`). |
