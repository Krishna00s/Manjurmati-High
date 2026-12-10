# Manjurmati High School — Run 08 Implementation & Verification Report
**Scope:** Bal Vidyavesham (`/bal-vidyavesham`), Homepage Principal Section, Corrected Photographic Asset Register, Individualized Photo Enhancement, & Local Preview Verification  
**Branch:** `development` (checkpointed at `checkpoint-run6.4-intro` / `18bdd15`)  
**Public Branches / Hosting:** `main` and `origin/main` untouched at `0de9b13`; **NOT pushed or deployed publicly** pending written publication and guardian photo permissions.  
**Date:** 2026-12-10  

---

## 1. Executive Summary

Run 08 implements the dedicated editorial experience for **Bal Vidyavesham** (the English-medium junior section of Manjurmati High School, Nursery to Class V) at `/bal-vidyavesham`, corrects all photographic institutional assignments across both schools, adds distinct leadership sections for the **Principal of Bal Vidyavesham** and the **Principal of Manjurmati High School**, and integrates `/bal-vidyavesham` into the homepage **Joining Manjurmati** cards, navigation drawer, footer, related pages, and XML sitemap.

- **Build & Static Checks:** `npm run typecheck`, `npm run lint`, `npm run build:pages` (`out/` editorial-only export: **215 files**, **11.11 MB / 10.60 MiB**, largest file **258.2 KB**, `.nojekyll` present), and isolated `npm run build:vercel` (`NEXT_DIST_DIR=".next-pages"`) all exited `0`.
- **Responsive & Functional Playwright Suite:** 13 viewports (`320×568` to `2560×1440` plus `667×375` landscape and `1280×620` short-height desktop) passed on `/bal-vidyavesham` with **0 horizontal overflow**, **0 broken images**, **0 stuck-invisible elements**, and **0 cinematic asset requests**; reduced-motion (`0` stuck), no-JS (`0` stuck), card navigation (`/` → `/bal-vidyavesham` → browser Back `/`), and navigation drawer checks all passed cleanly.
- **Lighthouse Performance (Cold-Cache Production `next start`, 3 runs per profile):**
  - `/` Desktop median: **P=100, A=100, BP=100**, LCP **285 ms**, CLS **0.0018**, TBT **0 ms** (`SEO=66` due to intentional presentation-mode `noindex`).
  - `/` Mobile median: **P=98** (`96/98/100`), **A=100, BP=100**, LCP **1028 ms**, CLS **0.0008**, TBT **169 ms**, Img **242 KB**.
  - `/bal-vidyavesham` Desktop median: **P=100, A=100, BP=100**, LCP **649 ms**, CLS **0**, TBT **0 ms**, Img **430 KB**.
  - `/bal-vidyavesham` Mobile median: **P=96** (`95/96/97`), **A=100, BP=100**, LCP **2557 ms** (improved from 2859 ms via `480w`/`720w` responsive tiers; Img transfer reduced from `490 KB` to **`277 KB`**), CLS **0**, TBT **130 ms**.
  - **Isolated Indexable SEO Verification (`SITE_MODE=production`):** **P=100 / A=100 / BP=100 / SEO=100** on `/` (Desktop & Mobile) and `/bal-vidyavesham` (Desktop; Mobile **P=98 / A=100 / BP=100 / SEO=100**), with canonical URL and `<loc>https://manjurmatihighschool.com/bal-vidyavesham</loc>` verified in generated HTML and `sitemap.xml.body`.

---

## 2. Corrected Photographic Asset Register & Enhancement Log

Per Section 02 of the Run 08 brief, all previous Run 07 assumptions were superseded by the owner's confirmed attachment order:

- **Private Originals (gitignored at [`Docs/private-originals/run-08/`](file:///c:/Projects/Manjurmati%20High%20School/Docs/private-originals/run-08)):** Preserved untouched; excluded from Git via [`.gitignore`](file:///c:/Projects/Manjurmati%20High%20School/.gitignore).
- **Web Derivatives ([`public/media/editorial/`](file:///c:/Projects/Manjurmati%20High%20School/public/media/editorial) & [`responsive/`](file:///c:/Projects/Manjurmati%20High%20School/public/media/editorial/responsive)):** Stripped of EXIF metadata (`-map_metadata -1`), encoded to WebP (`800–1024w` fallback) and responsive AVIF/WebP tiers (`480w`, `720w`, full width, and mobile `437×437` hero crop), registered in [`src/lib/media/variants.ts`](file:///c:/Projects/Manjurmati%20High%20School/src/lib/media/variants.ts).

| # | Attachment & Role | Original File (Bytes) | Web Derivative(s) & Dimensions | Optimized Bytes (WebP / AVIF / Responsive AVIF) | Enhancement Applied | Route Placement | Privacy / Clearance Status |
|---|---|---|---|---|---|---|---|
| 01 | Bal Vidyavesham Classroom (`ea8f1d89.jpg`) | `01-balvid-classroom-orig.jpg` (`168,161 B`, `1024×437`) | `balvid-classroom.webp` (`1024×437`) | `122,258 B` WebP / `66,427 B` AVIF (`480w`: `14,418 B`, `720w`: `28,021 B`) | Shadow lift on students/desks, gentle highlight retention on windows, warm natural neutralization | `/bal-vidyavesham` Section 03 Primary | **Pending** — identifiable pupils |
| 02 | Bal Vidyavesham Signboard Building (`e4eb6422.jpg`) | `02-balvid-building-orig.jpg` (`169,346 B`, `1024×437`) | `balvid-building.webp` (`1008×424`) | `102,564 B` WebP / `46,981 B` AVIF (`480w`: `10,220 B`, `720w`: `20,426 B`) | `-0.35°` plumb straighten + crop preserving full `"Junior Section M.M. HIGH SCHOOL BAL VIDYAVESHAM"` lettering | `/bal-vidyavesham` Section 03 Secondary | Safe architectural exterior; no faces |
| 03 | Bal Vidyavesham Veranda & Courtyard (`25a88f9d.jpg`) | `03-balvid-veranda-orig.jpg` (`225,250 B`, `1024×437`) | `balvid-veranda.webp` (`1024×437`) + `balvid-card.webp` (`437×437`) + `balvid-veranda-mobile-437.*` | Hero/Life: `194,684 B` WebP / `124,105 B` AVIF (`480w`: `20,499 B`, `720w`: `47,668 B`, mobile `437`: `63,352 B` AVIF); Card: `88,212 B` WebP / `57,774 B` AVIF | White-balance warming on plaster walls, foliage shadow recovery, natural coral flower tone | `/` Joining Card 01; `/bal-vidyavesham` Hero & Section 04 Secondary | Architectural & foliage crop (`x=0..437` card, full width hero shows one distant back-turned uniform figure) |
| 04 | Bal Vidyavesham Morning Assembly (`9d7d9f24.jpg`) | `04-balvid-assembly-orig.jpg` (`218,936 B`, `1024×437`) | `balvid-assembly.webp` (`984×436`) | `168,938 B` WebP / `99,516 B` AVIF (`480w`: `18,996 B`, `720w`: `42,192 B`) | Trimmed partial cropped arm on left edge (`x=40`), gentle overhead sky-fill lift & natural uniform contrast | `/bal-vidyavesham` Section 04 Primary | **Pending** — identifiable pupils & teacher |
| 05 | Principal, Bal Vidyavesham (`8315b504.jpg`) | `05-balvid-principal-orig.jpg` (`65,453 B`, `607×449`) | `balvid-principal.webp` (`552×414`, `4:3`) | `45,916 B` WebP / `23,590 B` AVIF | Tightened `4:3` architectural framing (`-0.25°`), subtle non-destructive denoise & warm skin-tone balance; zero AI upscaling | `/bal-vidyavesham` Section 05 (`From the Principal`) | **Pending** — staff portrait confirmation |
| 06 | Principal, Manjurmati High School (`89eb2e76.jpg`) | `06-mmhs-principal-orig.jpg` (`344,891 B`, `1024×576`) | `mmhs-principal.webp` (`920×576`, `16:10`) | `123,020 B` WebP / `57,386 B` AVIF (`480w`: `16,966 B`, `720w`: `30,702 B`) | **Zero color, tonal, or facial processing** per Run 08 §03 (already externally enhanced); `920×576` crop & WebP/AVIF encode only | `/` Band 4 (`From the Principal`) | **Pending** — staff confirmation + owner review against pre-enhancement original (unavailable in workspace) |

> [!IMPORTANT]
> **Signboard Framing Decision (`02-balvid-building`):** Measuring the source pixels showed `"Junior Section M.M. HIGH SCHOOL / BAL VIDYAVESHAM"` spans ~`555 px` horizontally (`x = 210..765`), which cannot fit inside a `437×437` `1:1` homepage card without slicing letters. Accordingly, `03-balvid-veranda` provides the non-identifiable architectural `1:1` Homepage Card 01 (`balvid-card.webp`) and `/bal-vidyavesham` Hero (`balvid-veranda.webp`), while the complete straightened signboard appears unclipped inside Section 03 (`The Early Years`).

> [!NOTE]
> **High-Zoom Privacy Crop Check:** Inspected 2x crops of classroom notebooks (`01`), assembly student ID badges (`04`), and both principals' desks and cabinet certificates (`05`, `06`). No personal names, telephone numbers, or printed records are legible at the supplied `≤ 1024 px` resolutions.

---

## 3. Architectural & Editorial Changes Implemented

- **New Route [`src/app/bal-vidyavesham/page.tsx`](file:///c:/Projects/Manjurmati%20High%20School/src/app/bal-vidyavesham/page.tsx):** Implements Sections 01–08 (Hero on courtyard photography, compact 84%-width editorial serif introduction, *The Early Years*, *Life at Bal Vidyavesham* on Mist surface, *From the Principal* on Paper surface, *The Years Ahead* progression bridge to Manjurmati on Cornflower surface, *Joining Bal Vidyavesham* admissions links on Paper, and shared institutional footer on Midnight Ink).
- **Homepage Updates ([`src/components/editorial/EditorialBands.tsx`](file:///c:/Projects/Manjurmati%20High%20School/src/components/editorial/EditorialBands.tsx), [`src/content/school.ts`](file:///c:/Projects/Manjurmati%20High%20School/src/content/school.ts)):**
  - Updated `#admissions` section (**Joining Manjurmati**) to the approved 3-card structure: `BAL VIDYAVESHAM` (*Nursery – Class V*), `MANJURMATI HIGH SCHOOL` (*Classes VI – X*), and `ADMISSIONS`.
  - Enabled `#principal` (**From the Principal — Principal, Manjurmati High School**) in Band 4 between *A Manjurmati Education* and *Life at Manjurmati*.
- **Shared Section Components ([`src/components/editorial/InternalPageSections.tsx`](file:///c:/Projects/Manjurmati%20High%20School/src/components/editorial/InternalPageSections.tsx)):**
  - Added `PrincipalLeadershipSection` (supports portrait-safe `object-top`, Mist/Cobalt offset backing block, uppercase institutional role line, and optional editorial quote when later supplied — no quote/name fabricated).
  - Added `LandscapeEditorialFeature` (explicit intrinsic `aspectRatio` containers preventing layout shift, high-contrast `text-[var(--color-ink)]/80` captions on Paper and Mist surfaces).
  - Extended `EditorialIntroduction` with `wideParagraphs` reusing the approved 84% width / 8% horizontal gutter / 400-weight typography system, `InstitutionalPageHero` with `subtitle`, and `PhotographicGrid` with `subtitle`.
- **Site Navigation, Cross-Links & SEO ([`src/lib/seo/config.ts`](file:///c:/Projects/Manjurmati%20High%20School/src/lib/seo/config.ts), [`src/app/education/page.tsx`](file:///c:/Projects/Manjurmati%20High%20School/src/app/education/page.tsx), [`src/app/admissions/page.tsx`](file:///c:/Projects/Manjurmati%20High%20School/src/app/admissions/page.tsx)):**
  - Added Bal Vidyavesham to header drawer navigation, Education submenu, Footer *School* column, and Education/Admissions pages.
  - Configured exact `<title>`: `"Bal Vidyavesham | Junior School of Manjurmati High School, Lohardaga"`, meta description, canonical `/bal-vidyavesham`, `School` JSON-LD `subOrganization` / linkage context, and dynamic sitemap route entry.

---

## 4. Verification Summary

### A. Responsive & Cross-Route Playwright Matrix ([`run8-matrix-and-routes.json`](file:///c:/Projects/Manjurmati%20High%20School/Docs/run-08-verification/run8-matrix-and-routes.json))

- **13-Viewport `/bal-vidyavesham` Matrix (`320×568`, `360×800`, `375×812`, `390×844`, `430×932`, `768×1024`, `1024×768`, `1280×720`, `1440×900`, `1920×1080`, `2560×1440`, `667×375` landscape, `1280×620` short desktop):**
  - Horizontal overflow (`ox`): `false` on **13/13** viewports.
  - Broken visible images: `0` on **13/13** viewports.
  - Stuck invisible `[data-editorial-reveal]` elements: `0` on **13/13** viewports.
  - Cinematic asset requests: `0` on **13/13** viewports.
  - Intro stack measured width: `84%` desktop (`1024–2560px`), `87.5%–89.6%` mobile/tablet.
- **7-Route Institutional Audit (`/`, `/bal-vidyavesham`, `/heritage`, `/education`, `/campus-life`, `/admissions`, `/contact` at `1440×900`):**
  - **0 console errors, 0 page errors, 0 overflow, 0 stuck reveals** across all 7 routes.
  - Photo separation verified programmatically: `mmhs-principal` appears ONLY on `/`; `balvid-principal`, `balvid-classroom`, `balvid-assembly`, and `balvid-building` appear ONLY on `/bal-vidyavesham` (with `balvid-card` veranda thumbnail on `/` Card 01 and `/admissions` & `/education` related cards).
  - `/education` logged `2` off-screen horizontal carousel slides (`discovery-atl-plaque.webp`, `discovery-robotics.webp`) unloaded until scrolled horizontally because the carousel ID differs from `/` (`broken: 0` on `/` after horizontal carousel scroll and `broken: 0` across all 6 primary routes).
- **Interaction & Resilience Checks:** `/` Card 01 → `/bal-vidyavesham` navigation & browser Back → `/`, drawer link presence + `Escape` close, `prefers-reduced-motion: reduce` (`0` stuck), `javaScriptEnabled: false` (`0` stuck), and GitHub Pages static `out/bal-vidyavesham/index.html` existence all verified passing.

### B. Lighthouse Benchmarks ([`lighthouse/summary.json`](file:///c:/Projects/Manjurmati%20High%20School/Docs/run-08-verification/lighthouse/summary.json) & [`lighthouse-prod-seo/summary.json`](file:///c:/Projects/Manjurmati%20High%20School/Docs/run-08-verification/lighthouse-prod-seo/summary.json))

| Route & Profile | Runs | Median Perf | A11y | Best Practices | SEO (Staging / `SITE_MODE=production`) | Median LCP | Median CLS | Median TBT | Img Transfer | Total Transfer |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `/` Desktop | 3 (+1 SEO) | **100** | **100** | **100** | `66` (`noindex`) / **100** | `285 ms` (`276 ms`) | `0.0018` | `0 ms` | `337 KB` | `743 KB` |
| `/` Mobile | 3 (+1 SEO) | **98** (`96/98/100`) | **100** | **100** | `66` (`noindex`) / **100** | `1028 ms` (`1017 ms`) | `0.0008` | `169 ms` (`94 ms`) | `242 KB` | `594 KB` |
| `/bal-vidyavesham` Desktop | 3 (+1 SEO) | **100** | **100** | **100** | `66` (`noindex`) / **100** | `649 ms` | `0` | `0 ms` | `430 KB` | `812 KB` |
| `/bal-vidyavesham` Mobile | 3 (+1 SEO) | **96** (`95/96/97`, `98` prod) | **100** | **100** | `66` (`noindex`) / **100** | `2557 ms` (`2481 ms`) | `0` | `130 ms` (`33 ms`) | `277 KB` | `605 KB` |

### C. Preserved Cinematic & Legacy Assets

- Verified [`public/media/cinematic/1080p-30fps/manifest.json`](file:///c:/Projects/Manjurmati%20High%20School/public/media/cinematic/1080p-30fps/manifest.json) remains present and unmodified (`Test-Path` = `True`), and excluded cleanly from static editorial deployment artifacts via `scripts/build-pages.mjs` & `next.config.ts`.

---

## 5. Pending Owner Confirmation (Before Public Deployment)

1. Written publication / guardian consent confirmation for identifiable students and staff in [`01-balvid-classroom`](file:///c:/Projects/Manjurmati%20High%20School/Docs/private-originals/run-08/01-balvid-classroom-orig.jpg), [`04-balvid-assembly`](file:///c:/Projects/Manjurmati%20High%20School/Docs/private-originals/run-08/04-balvid-assembly-orig.jpg), [`05-balvid-principal`](file:///c:/Projects/Manjurmati%20High%20School/Docs/private-originals/run-08/05-balvid-principal-orig.jpg), and [`06-mmhs-principal`](file:///c:/Projects/Manjurmati%20High%20School/Docs/private-originals/run-08/06-mmhs-principal-orig.jpg).
2. Owner visual comparison of `06-mmhs-principal` against the pre-enhancement original camera file prior to public rollout.
3. Optional principal names and brief statements for both leadership sections (`PrincipalLeadershipSection` currently omits unconfirmed copy cleanly without placeholders).
