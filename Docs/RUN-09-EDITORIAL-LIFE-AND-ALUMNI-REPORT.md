# Manjurmati High School — Run 09 Editorial Life & Alumni Report
**Scope:** People-First Redesign of `/campus-life` (*Life at Manjurmati*) & 4-Column Homepage Alumni Section (*Where Learn to Rise Leads*)  
**Branch:** `development` (synced with `main`)  
**Public Branches / Hosting:** **Publication Clearance Confirmed (2026-12-10)** — Run 08/09 publication hold lifted; merged into `main` and deployed live on Vercel and GitHub Pages (`noindex` presentation mode preserved until explicit indexing authorization).  
**Date:** 2026-12-10  

---

## 1. Executive Summary

Run 09 shifts the editorial voice of **Life at Manjurmati** from campus infrastructure toward the lived human experience of students growing up at Manjurmati High School, and expands Homepage Band 08 into an equal-weight four-column alumni section (**Where Learn to Rise Leads**).

- **Builds & Validation (`exit 0`):** `npm run typecheck`, `npm run lint`, `npm run build:pages` (`out/`: **219 files**, **11.45 MB / 10.92 MiB**, max single file **249.6 KB**, `.nojekyll` present), and isolated `npm run build:vercel` (`NEXT_DIST_DIR=".next-pages"`) all passed cleanly.
- **Responsive Matrix & Sequence Checks ([`run9-verification.json`](file:///c:/Projects/Manjurmati%20High%20School/Docs/run-09-verification/run9-verification.json)):**
  - Verified **28 / 28** viewport/route checks (`14` viewports × `/` & `/campus-life`) with **0 failures** (`0` horizontal overflows, `0` broken visible images across carousel & grids, `0` console/page errors, `0` stuck reveals in normal, `prefers-reduced-motion: reduce`, and `javaScriptEnabled: false` modes, `0` cinematic requests).
  - Verified exact DOM order and equal card widths (`1440×900`: 4 columns of `293 px`; `768×1024`: 2 columns of `348 px`; `390×844`: 1 column of `350 px`) for **Sumit Rai → Krishna Kumar Gupta → Akansha Kumari → Vishnu Kumar Gupta**, with `hasQuotes: false` and `linkOrButtonCount: 0` (zero Read More buttons, arrows, rankings, or exam percentages).
- **Lighthouse Performance (Cold-Cache `next start`, 3 runs per profile):**
  - `/` Desktop median (post-correction): **P=100, A=100, BP=100**, LCP **279 ms** (`275 ms` prod), CLS **0.0018**, TBT **0 ms** (`SEO=66` `noindex` / **100** `production`).
  - `/` Mobile median (post-correction): **P=100** (`100/100/100`; `100` prod), **A=100, BP=100**, LCP **1037 ms** (`1015 ms` prod), CLS **0.0008**, TBT **49 ms**, Img **242 KB**.
  - `/campus-life` Desktop median (prior unchanged route run): **P=100, A=100, BP=100**, LCP **689 ms**, CLS **0**, TBT **0 ms** (`SEO=66` / **100** `production`).
  - `/campus-life` Mobile median (prior unchanged route run): **P=100** (`100/100/100`; `99` prod), **A=100, BP=100**, LCP **1882 ms**, CLS **0**, TBT **48 ms**, Img **388 KB**.

---

## 2. Life at Manjurmati (`/campus-life`) — Editorial & Photographic Update

Updated [`src/content/school.ts`](file:///c:/Projects/Manjurmati%20High%20School/src/content/school.ts) and [`src/lib/seo/config.ts`](file:///c:/Projects/Manjurmati%20High%20School/src/lib/seo/config.ts) using [`src/app/campus-life/page.tsx`](file:///c:/Projects/Manjurmati%20High%20School/src/app/campus-life/page.tsx):

- **Introduction:** *"Much of what we remember about school happens beyond the classroom. The friendships we make, the mistakes we learn from and the responsibilities we gradually come to understand stay with us long after we leave."*
- **Section 1 — Growing Up at Manjurmati (`SquareFeature`):** *"School is where we begin to discover who we are. Not every day is easy, nor every lesson found in a textbook. Through successes and setbacks, we learn to take responsibility for ourselves and those around us."* — Paired with the elevated morning prayer courtyard photograph (`life-campus.webp`, `960×960`).
- **Section 2 — Beyond the Classroom (`AsymmetricPhotoFeature`):** *"Morning assemblies, conversations between lessons, friendships and ordinary school days often become the memories we cherish most."* — Replaced all empty-balcony/empty-corridor shots (`campus-terrace-43.webp`, `admissions-enquiries.webp`, `feature-terrace-11.webp`) on this route with:
  - Hero Banner (`banner-campus-life.webp`, `1600×800` + `960w`/`640w` responsive WebP & AVIF): Students arriving and gathering in the main morning courtyard before assembly (extracted from `Timeline 2.mov`, `~7.5s`).
  - `topLeft` (`campus-morning-43.webp`, `720×540` + `480w` WebP & AVIF): Groups of students conversing in the morning courtyard (`Timeline 2.mov`, `~7.5s` crop excluding edge clipping).
  - `topMid` (`admissions-visit.webp`, `800×800`): Students and staff walking along the shaded palm path toward the main wing.
  - `mainSquare` (`feature-charts-11.webp`, `960×960`): Classroom desks, curtains, and subject diagrams where everyday school days unfold.

---

## 3. Homepage Band 08 — *Where Learn to Rise Leads*

Updated [`src/components/editorial/EditorialBands.tsx`](file:///c:/Projects/Manjurmati%20High%20School/src/components/editorial/EditorialBands.tsx) (`AlumniVoicesBand`) and `SCHOOL_CONTENT.alumniVoices` in [`src/content/school.ts`](file:///c:/Projects/Manjurmati%20High%20School/src/content/school.ts):

- **Placement & Palette:** White (`#FFFFFF`) surface directly after *Learning through Discovery* (`#discovery`) and before `SiteFooter` (or future `LatestNewsBand`).
- **Responsive Layout (`4 → 2 → 1`):** `lg:grid-cols-4` on desktop, `sm:grid-cols-2` on tablet, `grid-cols-1` on mobile (`gap-y-14`, `gap-x-8`/`9`).
- **Profile Order & Equal Weight:**
  1. **Sumit Rai** — *Former Student*
  2. **Krishna Kumar Gupta** — *Computer Science Student · Entrepreneur*
  3. **Akansha Kumari** — *Teacher · Bal Vidyavesham*
  4. **Vishnu Kumar Gupta** — *Aspiring Entrepreneur* (independent profile; zero cross-references to Krishna or shared academic comparisons)
- **Typographic & Link Restraint (§04–§05 & Final Content Correction):**
  - Narratives rendered directly on the homepage as complete `Libre Baskerville` editorial prose without quotation marks (`hasQuotes: false`), examination percentages, or rankings.
  - Removed all `Read More` buttons, arrow controls, and dedicated profile links (`linkOrButtonCount: 0`).
  - Restrained square (`aspect-square`) institutional plates with faint crest mark (`opacity-[0.14]`) reserve exact portrait proportions until genuine photographs are provided, preventing layout shifts (`CLS 0.0018`).

---

## 4. Lighthouse Benchmarks Summary

Raw JSON/HTML reports saved in [`Docs/run-09-verification/lighthouse/`](file:///c:/Projects/Manjurmati%20High%20School/Docs/run-09-verification/lighthouse) and [`lighthouse-prod-seo/`](file:///c:/Projects/Manjurmati%20High%20School/Docs/run-09-verification/lighthouse-prod-seo).

| Route & Profile | Runs | Median Perf | A11y | Best Practices | SEO (Staging `noindex` / `SITE_MODE=production`) | Median LCP | Median CLS | Median TBT | Img Transfer | Total Transfer |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `/` Desktop | 3 (+1 prod) | **100** | **100** | **100** | `66` / **100** | `279 ms` (`275 ms`) | `0.0018` | `0 ms` | `337 KB` | `746 KB` |
| `/` Mobile | 3 (+1 prod) | **100** (`100` prod) | **100** | **100** | `66` / **100** | `1037 ms` (`1015 ms`) | `0.0008` | `49 ms` | `242 KB` | `597 KB` |
| `/campus-life` Desktop (prior pass) | 3 (+1 prod) | **100** | **100** | **100** | `66` / **100** | `689 ms` | `0` | `0 ms` | `487 KB` | `871 KB` |
| `/campus-life` Mobile (prior pass) | 3 (+1 prod) | **100** (`99` prod) | **100** | **100** | `66` / **100** | `1882 ms` (`1881 ms`) | `0` | `48 ms` | `388 KB` | `718 KB` |

---

## 5. Alumni Portrait & Content Approval Register

Publication consents confirmed by project owner (`2026-12-10`) for all live alumni profiles and photographs; individual `1:1` portraits will replace the neutral crest plates once supplied separately:

| # | Alumnus / Alumna | Designation | Square `1:1` Portrait Status | Wording Approval |
|---|---|---|---|---|
| 01 | **Sumit Rai** | `Former Student` | Portrait awaited (neutral crest plate cleared & live) | **Cleared & Published** (`2026-12-10`) |
| 02 | **Krishna Kumar Gupta** | `Computer Science Student · Entrepreneur` | Portrait awaited (neutral crest plate cleared & live) | **Cleared & Published** (`2026-12-10`) |
| 03 | **Akansha Kumari** | `Teacher · Bal Vidyavesham` | Portrait awaited (neutral crest plate cleared & live) | **Cleared & Published** (`2026-12-10`) |
| 04 | **Vishnu Kumar Gupta** | `Aspiring Entrepreneur` | Portrait awaited (neutral crest plate cleared & live) | **Cleared & Published** (`2026-12-10`) |

---

## 6. Preserved Cinematic Archive & Publication Status

- Verified [`public/media/cinematic/1080p-30fps/manifest.json`](file:///c:/Projects/Manjurmati%20High%20School/public/media/cinematic/1080p-30fps/manifest.json) remains present and excluded cleanly from static editorial builds (`out/`).
- Publication hold officially lifted (`2026-12-10`); `main` and `development` synchronized on GitHub and deployed live while preserving presentation-mode `noindex`.
