# Winchester College Reference Design Audit

**Inspection Date:** 2026-12-07 (UTC `2026-12-07T09:53:45Z`)  
**Primary Reference URL:** `https://www.winchestercollege.org/`  
**Purpose:** Independent browser measurement, DOM/CSS inspection, responsive layout study across 13 viewports, and visual verification prior to designing and planning the Manjurmati High School editorial website.

> [!NOTE]
> All telemetry, styles, dimensions, word counts, and image metrics in this report were measured directly in headless Chromium (`1440×900` primary baseline plus 12 additional viewport widths) against the live Winchester College website. Where design intent is inferred from measured rules, it is explicitly labeled as inferred.

---

## 1. Existing Manjurmati Project Preservation Baseline

Before evaluating external changes, the current project state (`C:\Projects\Manjurmati High School`) was verified:
- **Git Branches & Tree:** `development` at `557ea45` and `main` at `2e4e98d` (clean working tree prior to writing these planning deliverables; zero active background dev servers or subagents running).
- **Approved Tokens (`src/app/globals.css`):** Paper `#F4F2ED`, Midnight Ink `#172239`, Cobalt `#405BAD`, Mist `#DCE2EE`, Brass `#B89B52`, Slate `#5D6472`, Lab Sage `#E3E6DF`, White `#FFFFFF`.
- **Typography (`src/app/layout.tsx`):** `Libre Baskerville` (`400`, `700`, `normal`/`italic`) via `--font-serif` and `Inter` (`400`, `500`, `600`) via `--font-sans`.
- **Approved Media & Cinematic Engine (Preserved Untouched):** `public/media/stills/entrance-gate.webp` (`1920×1080`, `249.6 KB`), `public/media/cinematic/1080p-30fps/` (`1,484` WebP frames, default desktop tier), `public/media/cinematic/1080p-60fps/` (`2,967` WebP frames, gated enhancement), `Docs/Timeline 1.mov`, `Docs/Timeline 2.mov`, `CinematicEngine.tsx`, `CinematicGate.tsx`, `CinematicLoader.tsx`, `scrollController.ts` (Lenis + GSAP ScrollTrigger), `scheduler.ts`, `cache.ts`, `eligibility.ts` (`>= 1024px`, `pointer: fine`, `hover: hover`, `!reducedMotion`, `!saveData`).

---

## 2. Exact URLs Inspected

| Page / Role | Inspected URL | HTTP Status | Hero / Structure Observed |
| --- | --- | --- | --- |
| Homepage | `https://www.winchestercollege.org/` | `200` | Full-viewport hero (`900px` @ `1440×900`) + 9 editorial bands + Footer (`10,746px` total scroll height) |
| Why Winchester College | `https://www.winchestercollege.org/welcome/why-winchester-college/` | `200` | `1440×720` (`2:1`) banner, `lebeaunenew` `80px` H1, mixed multi-surface alternating bands (`19` images) |
| History | `https://www.winchestercollege.org/welcome/history/` | `200` | `1440×720` banner, `lebeaunenew` `100px` H1, `Avenir` `20px` concise historical paragraphs (`18–46` words) |
| Admissions | `https://www.winchestercollege.org/admissions/` | `200` | `1440×720` banner, `100px` H1, `354×354` + `400×400` square entry cards |
| Learning | `https://www.winchestercollege.org/learning/` | `200` | `1440×720` banner, `100px` H1, `600×600` alternating feature blocks |
| Div (Curriculum essay) | `https://www.winchestercollege.org/learning/div/` | `200` | `1440×720` banner, `100px` H1, `1440×675` full-width band + `256×216` quote portrait |
| Music (Extra-curricular) | `https://www.winchestercollege.org/extra-curricular/music/` | `200` | `100px` H1, `589×589`, `360×270`, `288×288` collage compositions |
| Boarding & Houses | `https://www.winchestercollege.org/school-life/boarding/` | `200` | `80px` H1, `1440×720` banner, `600×600` feature + `256×216` quote + `354×354` house tiles |
| Alumni / Student Story | `https://www.winchestercollege.org/news-diary/news/news/empowering-rural-farmers-in-india/` | `200` | Editorial article template: `Calluna` `45.008px` H1, `1280×550` banner, vertical `~504–666×700` gallery images |
| News Archive | `https://www.winchestercollege.org/news-diary/news/` | `200` | `140px` `lebeaunenew` H1, `707×639` featured cards + `316×300` square archive grid |
| General Enquiries (Contact) | `https://www.winchestercollege.org/general-enquiries/` | `200` | `1440×720` banner, `100px` H1, concise contact lines (`Avenir` `20px`) + `400×600` `2:3` cards |

---

## 3. Measured Visual System

### 3.1 Typography

Winchester uses **three distinct typefaces**, not a two-font serif/sans stack:

| Role | Measured Family | Delivery Source | Measured Sizes (`390px` -> `768px` -> `1024px` -> `1440px` -> `1920px+`) | Weight / Line Height / Case / Tracking |
| --- | --- | --- | --- | --- |
| Display / Structural Headings | `lebeaunenew` (`lebeaunenew.otf`) | Self-hosted theme asset (`25.2 KB`) | **Hero H1:** `65.008px` (`<1280px`) -> `85.008px` (`1280–1440px`) -> `140px` (`1920px+`) | `500` (`100` on light subheadings), `73px -> 88px -> 148px`, `uppercase`, `+2.1252px` tracking on H1 |
| Editorial / Quote Serif | `Calluna` | Adobe Typekit (`use.typekit.net`) | **Intro H3:** `30px` -> `45.008px` -> `55.008px`<br>**Quote H2:** `30px` -> `45.008px` (`1024px`) -> `65.008px` (`1280px+`) | `300` / `100`, `36px -> 56px -> 64px` (Intro), `38px -> 56px -> 73px` (Quote); italic variant loaded for eyebrows (`Encouraging Original Thought`) |
| UI & Prose Body Sans | `Avenir` (`Inter` / `InterVariable` declared in stylesheet but **unloaded**) | Loaded UI sans stack | **Cards / Features:** `20px / 28px` (`504–520px` reading measure); **Cookie / Small:** `14px / 21–22.4px`; **Footer cols:** `18px / 24px` | `400` / `300`, sentence case, restrained paragraph length (`18–45` words) |
| Top Bar Text Links | `lebeaunenew` | Self-hosted | `20px` (hidden `<1024px`) | `uppercase`, `#FFFFFF` over hero / `#172238` in sticky bar |

### 3.2 Colours & Surface Alternation

CSS custom properties extracted from `:root`:
- `--wp--preset--color--bg-primary-style` / `--site-accent`: `#172238` (`rgb(23, 34, 56)`) — Primary dark navy ink & footer/dark-band ground
- `--wp--preset--color--bg-offwhitelighter-style`: `#f3f2f0` (`rgb(243, 242, 240)`) — Warm off-white intro, sticky header, carousel bands
- `--wp--preset--color--bg-white-style`: `#ffffff` — Clean editorial contrast bands (Admissions, Quote, Stories)
- `--wp--preset--color--bg-cornflowerblue-style`: `#84a5d7` (`rgb(132, 165, 215)`) — Cornflower blue signature feature surface (`A Winchester Education`)
- `--wp--preset--color--bg-secondary-style`: `#d6cac6` (`rgb(214, 202, 198)`) — Warm stone/sandstone surface (`Extra-curricular` & slide-out nav overlay)
- `--wp--preset--color--bg-tertiary-style` / `--btn-primary-circle`: `#f05a24` (`rgb(240, 90, 36)`) — Vivid vermilion CTA circle button fill with `#ffffff` arrow
- Supporting subpage surfaces: `#e0dfd9` (darker stone), `#d4dddf` (cool slate-mist), `#7d6257` (heritage warm brown), `#a4cf62` / `#f3f8ec` (sixth form green tints), footer watermark `#454e60` (`rgb(69, 78, 96)`).

**Pacing rule:** Adjacent homepage bands **never share the same background color** (`Black/Photo -> #f3f2f0 -> #ffffff -> #84a5d7 -> #ffffff -> #172238 -> #f3f2f0 -> #d6cac6 -> #ffffff -> #f3f2f0 -> Footer #172238`).

### 3.3 Layout Grid & Container System

- **Outer Content Cap:** `1280px` (`max-w-7xl` / `max-w-8xl`) centered on desktop; side gutters grow only outside `1280px` (`320px` each side at `1920px`, `640px` at `2560px`). Full-bleed photographic bands (`Hero`, `Educational Feature`, `Carousel` right bleed) span edge-to-edge (`100vw`).
- **Mobile Horizontal Margin:** `20px` left/right (`px-5`, so content width = `viewportWidth - 40px` across `320px–820px`), switching cleanly to `40px` (`px-10` / `lg`) at `>=1024px`.
- **Standard Grid Proportions:**
  - **3-Column Grid (`Admissions`, `Extra-curricular`):** `grid-cols-1 lg:grid-cols-3`, `40px` (`gap-10`) gutter -> at `1440px`: `400px + 40px + 400px + 40px + 400px = 1280px`.
  - **4-Column Grid (`Original Thinking Stories`, `Footer`):** Stories switch `1 -> 4` at `1024px` (`216px` @ `1024` -> `290px × 4` + `40px` gaps @ `1440+`). Footer switches `1 -> 4` at **`768px`** (`md:grid-cols-4`).
- **Vertical Rhythm:** `80px–96px` (`py-20` / `xl:py-24`) top/bottom band padding on desktop, compressing cleanly to `40px` (`py-10`) on mobile.

### 3.4 Header & Navigation

- **Initial Over-Hero Header:** Relative (`275px` tall @ `1440–2560px`, `248px` @ `1280px`, `206px` @ `1024px`, `213px` @ `<=820px`). Centered white SVG crest (`176×227px` at `>=1440px`, `123×158px` at `1024px`, `128×165px` at `<=820px`). Top-left `60×60px` hamburger toggle + desktop quick links (`ADMISSIONS - 13+ OPEN EVENTS`). Right utility icons (`Phone` on all widths; `Search` + `Portals` icons appear at `>=768px`, full `Pupil/Parent/Staff Portal` links at desktop).
- **Sticky Scrolled Header (`>= scroll threshold`):** Transitions into `.is-sticky` (`position: fixed; top: 0; height: 106px; background: #f3f2f0`), swapping crest from white to blue outline SVG (`#172238`).
- **Navigation Drawer:** Clicking the hamburger activates a `#d6cac6` (`bg-secondary`) backdrop fade (`opacity 0.3s ease-in-out`) plus sliding panel `.menus` (`0.4s cubic-bezier(0.33, 1, 0.68, 1)`). Contains 9 top-level items: `Home`, `Welcome` (12 nested links incl. Why Winchester, Headmaster's Welcome, History, Location, Community), `Admissions` (11 sub-links), `Learning` (4 sub-links incl. Div & Curriculum), `Extra-curricular` (5 sub-links), `School Life & Boarding` (5 sub-links incl. Safeguarding), `Employment`, `News`, and `Contact Us` (4 sub-links), each sub-panel navigated cleanly with an explicit `"Back"` trigger on narrow screens. Search opens `.search-overlay` centered input with vermilion right-arrow submit button.

### 3.5 Photography & Scrims

- **Delivery & Formats:** Modern `WebP` (`28` WebP vs `4` SVG on homepage), WordPress resized responsive `srcset` (`2560px` hero, `1600px` features, `1000×1000` square cards, `1600×1400`/`640×640` slider items).
- **Crops & Ratios:**
  - Opening hero: `16:10`–`16:9` full-bleed (`object-fit: cover; object-position: 50% 50%`), dark top + bottom linear-gradient scrims (`rgba(0,0,0,0.5)` top + `0.25` gradient bands) so `#FFFFFF` uppercase `lebeaunenew` headline remains legible over foliage and cloister stone.
  - 3-up & 4-up CTA/Story grids: strict **`1:1` squares** (`400×400` and `290×290`).
  - Asymmetric features (`Bands 3 & 5`): mixing **`1:1` (`600×600`, `288×288`)** and **`4:3` (`360×270`)** anchors with clean architectural negative space around a `~504–520px` copy column.
  - Horizontal carousel (`Band 6`): uniform **`2:3` portrait** (`395×593px`, `ar=0.67`).
  - Quote spotlight (`Band 4`): small landscape crop (`256×216px`, `ar=1.19`).

### 3.6 Motion Inventory

- `@keyframes slowZoom`: gentle continuous photographic zoom on hero image (`optional`).
- `@keyframes slowFade`: opacity entrance on paragraphs/links on intersection (`optional`; becomes problematic if delayed).
- `@keyframes slide-out-in`: vertical line-by-line mask reveal on uppercase headings (`optional`; caught half-clipped at intermediate scroll positions on `1024px`/`1440px` captures — keep minimal or avoid overflow-clipping lag).
- **Drawer / Overlay transitions (`essential`):** Overlay fade `0.3s ease-in-out`; `.menus` panel `0.4s cubic-bezier(0.33, 1, 0.68, 1)`.
- **Hover interactions:** Circular `#f05a24` arrow buttons & directional carousel controls.

---

## 4. Responsive Viewport Study (13 Widths Measured Live)

| Viewport (`W × H`) | Scroll Height | Header H / Left Links / Right Icons | Crest (`W×H`) | Hero H1 (`Size / LH`) | Admissions / Stories Cols | Container W | Footer Cols | Horizontal Overflow |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `320 × 568` | `16,030px` | `213px` / Hidden / `1` (`Phone`) | `128×165` | `65.0px / 73px` (2 lines, overlaps crest!) | `1` col (`320px`) / `1` col | `280px` | `1` (`272px`) | `false` |
| `360 × 800` | `16,195px` | `213px` / Hidden / `1` | `128×165` | `65.0px / 73px` (2 lines) | `1` col (`360px`) / `1` col | `320px` | `1` | `false` |
| `375 × 812` | `16,184px` | `213px` / Hidden / `1` | `128×165` | `65.0px / 73px` (2 lines) | `1` col (`375px`) / `1` col | `335px` | `1` | `false` |
| `390 × 844` | `16,352px` | `213px` / Hidden / `1` | `128×165` | `65.0px / 73px` (2 lines) | `1` col (`390px`) / `1` col | `350px` | `1` | `false` |
| `414 × 896` | `16,532px` | `213px` / Hidden / `1` | `128×165` | `65.0px / 73px` (2 lines) | `1` col (`414px`) / `1` col | `374px` | `1` | `false` |
| `430 × 932` | `16,613px` | `213px` / Hidden / `1` | `128×165` | `65.0px / 73px` (2 lines) | `1` col (`430px`) / `1` col | `390px` | `1` | `false` |
| `768 × 1024` | `18,874px` | `213px` / Hidden / `5` (+Search/Portals) | `128×165` | `65.0px / 73px` (1 line!) | `1` col (`728px`) / `1` col | `728px` | **`4`** (`180px`) | `false` |
| `820 × 1180` | `19,805px` | `213px` / Hidden / `5` | `128×165` | `65.0px / 73px` (1 line) | `1` col (`780px`) / `1` col | `780px` | `4` (`193px`) | `false` |
| `1024 × 768` | `10,040px` | `206px` / **Visible** / `5` | `123×158` | `65.0px / 73px` | **`3` cols** (`301px`) / **`4` cols** (`216px`) | `944px` | `4` (`240px`) | `false` |
| `1280 × 800` | `10,696px` | `248px` / Visible / `5` | `156×200` | **`85.0px / 88px`** | `3` cols (`387px`) / `4` cols (`280px`) | `1200px` | `4` (`304px`) | `false` |
| `1440 × 900` | `10,746px` | `275px` / Visible / `5` | `176×227` | `85.0px / 88px` | `3` cols (`400px`) / `4` cols (`290px`) | **`1280px`** | `4` (`304px`) | `false` |
| `1920 × 1080` | `11,173px` | `275px` / Visible / `5` | `176×227` | **`140px / 148px`** | `3` cols (`400px`) / `4` cols (`290px`) | `1280px` | `4` (`304px`) | `false` |
| `2560 × 1440` | `11,620px` | `275px` / Visible / `5` | `176×227` | `140px / 148px` | `3` cols (`400px`) / `4` cols (`290px`) | `1280px` | `4` (`304px`) | `false` |

### Key Composition Shifts & Reference Issues Observed
1. **No Naive 2-Column Tablet Grid:** Winchester deliberately holds `Admissions`, `Extra-curricular`, and `Stories` at `1` full column at `768–820px` (`max-w` single stack), switching to `3`/`4` columns cleanly at `1024px` (`lg:`). Only the `Footer` link tree shifts to `4` columns at `768px` (`md:`).
2. **Ultrawide Restraint (`1920–2560px`):** Only full-bleed photographic containers and Hero H1 (`140px`) expand beyond `1440px`. All reading blocks and card grids lock strictly at **`1280px`**, preserving typographic line lengths.
3. **Observed Reference Defect at `320×568` (Do Not Reproduce):** Fixed `65.008px` H1 overlaps the `165px`-tall crest logo (`ORIGINAL` collides with `WINCHESTER COLLEGE`) and slightly exceeds viewport width (`322px` in `320px`). Manjurmati **must** use fluid `clamp(...)` hero sizing (`~36px` at `320px` scaling cleanly to `85–112px+`) so header and display title never overlap.
4. **Observed Reveal Clipping Defect (`1024px` / `1440px`):** Mask-based heading reveal (`slide-out-in`) occasionally clips half-lines mid-scroll (`win-1024x768-admissions.png`). Manjurmati should render editorial headings immediately readable without scroll-blocked opacity/clipping.

### Annotated Reference Screenshots
- Mobile Hero (`320×568` — crest/H1 overlap defect): [win-320x568-hero.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/winchester-audit-screenshots/win-320x568-hero.png)
- Mobile Hero (`390×844` — compact header + 2-line stacked uppercase H1): [win-390x844-hero.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/winchester-audit-screenshots/win-390x844-hero.png)
- Mobile Stacked Feature (`390×844` — `#84a5d7` stacked single-column composition): [win-390x844-admissions.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/winchester-audit-screenshots/win-390x844-admissions.png)
- Tablet Portrait (`768×1024` — single-line H1, expanded right utility icons): [win-768x1024-hero.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/winchester-audit-screenshots/win-768x1024-hero.png)
- Desktop Baseline (`1440×900` — full crest, quick links, asymmetric collage, carousel, footer): [win-1440x900-hero.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/winchester-audit-screenshots/win-1440x900-hero.png), [win-1440x900-admissions.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/winchester-audit-screenshots/win-1440x900-admissions.png), [win-1440x900-ethos.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/winchester-audit-screenshots/win-1440x900-ethos.png), [win-1440x900-footer.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/winchester-audit-screenshots/win-1440x900-footer.png)
- Ultrawide (`2560×1440` — full-bleed hero expansion with `140px` H1): [win-2560x1440-hero.png](file:///C:/Projects/Manjurmati%20High%20School/Docs/winchester-audit-screenshots/win-2560x1440-hero.png)

---

## 5. Observed Public Performance Characteristics (`1440×900`)

- **LCP (`2,796 ms` measured cold):** Driven by high-resolution `2560×1707` WebP hero banner (without client-side Canvas blocker).
- **CLS (`0.000034`):** Exceptional visual stability via explicit aspect containers (`1:1`, `4:3`, `2:3`, fixed hero height).
- **JS / CSS Weight:** **`~720 KB` across `25` script requests** (WordPress theme + carousel/cookie/analytics bundles — unnecessary weight Manjurmati will avoid via Server Components).
- **Fonts:** Self-hosted light `.otf` (`25.2 KB`) + external Adobe Typekit `calluna` subset requests. Manjurmati should **self-host** all font weights/files locally via `next/font` / static WOFF2 to eliminate external Typekit dependency and FOUT.

---

## 6. Actual Live Homepage Section Order (`Band 0` – `Footer`)

1. **Band 0 — Full-Bleed Institutional Hero (`1440×900`, `#000000` + `WebP` scrim):** `H1` `"ORIGINAL THINKING"` + `H3` `"SINCE 1382"` beneath transparent over-hero header.
2. **Band 1 — Brief Editorial Introduction (`1440×596`, `#f3f2f0`):** Two calm `Calluna` `55px` statements introducing founding date (`1382`), boarding/day model, and age span (`no CTA, pure orientation`).
3. **Band 2 — Admissions Pathways (`1440×1016`, `#ffffff`):** `H3` `"Admissions"` + 3 equal square-photo columns (`11+ via Pilgrims’`, `13+ Entry`, `16+ Entry`) with `~18`-word factual descriptions and vermilion circle CTAs.
4. **Band 3 — Educational Philosophy Asymmetric Feature (`1440×1386`, `#84a5d7`):** `H4` `"A WINCHESTER EDUCATION"` + italic Calluna eyebrow `"Encouraging Original Thought"` + `4` concise `18–23`-word paragraphs explaining `Div`, framed by 3 staggered photos (`360×270`, `288×288`, `600×600` + dark navy offset block).
5. **Band 4 — Institutional Statement / Quote Spotlight (`1440×856`, `#ffffff`):** `H2` `65px` `Calluna` quote + `256×216` portrait crop cleanly separating educational philosophy from residential life.
6. **Band 5 — Community & Pastoral Feature (`1440×812`, `#172238` dark ground):** `H4` `"A HOME AS WELL AS A HOUSE"` + 3 concise paragraphs (`22–42` words) + `600×600` photo + 2 inline destination links (`Boarding & Houses`, `Pastoral Care`).
7. **Band 6 — Educational Practice & Essays Carousel (`1440×1009`, `#f3f2f0`):** `H4` `"Our ethos in practice"` + horizontal sliding track of 9 vertical `2:3` (`395×593px`) cards linking to institutional articles/PDFs (*Teaching life skills*, *Approach to Devices*, *AI in education*, etc.).
8. **Band 7 — Extra-Curricular Pathways (`1440×1044`, `#d6cac6`):** `H3` `"Extra-curricular"` + 3 equal square-photo columns (`Music`, `Sport`, `The Arts`) matching Band 2's modular 3-up pattern.
9. **Band 8 — Pupil & Alumni Voices (`1440×1034`, `#ffffff`):** `H3` `"Where original thinking leads"` + 4 equal square-photo columns (`Yash Sawhney`, `Prof. Paul Elkington`, `Michelle Meitiner`, `Tom Pakenham`) with concise 13–19 word pull-quotes + `"Read More"`.
10. **Band 9 — Latest News (`1440×834`, `#f3f2f0`):** `H3` `"Latest News"` + `"Discover more"` + horizontal square-thumbnail feed (`296×300px`) with `DD.MM.YYYY Title` cards.
11. **Band 10 — Architectural Institutional Footer (`1440×1275`, `#172238`):** Twin large Admissions quick-links (`13+` / `16+`), giant tonal motto (`"MANNERS MAKYTH MAN"` `110px`), white crest, 4 grouped link lists (`Contact`, `Diaries`, `Portals`, `For the Public`), social links, Back-to-Top, and charity line.
