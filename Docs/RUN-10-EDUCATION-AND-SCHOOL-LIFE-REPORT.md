# Manjurmati High School — Run 10 Implementation & Verification Report

**Date:** 10 December 2026  
**Branch:** `development`  
**Scope:** Rebalance institutional presentation across Homepage, `/education`, `/campus-life`, `/admissions`, `/bal-vidyavesham`, navigation, and SEO metadata to represent Hindi and English sections, Science and Computer Laboratories, Atal Tinkering Laboratory, Library, Auditorium, annual Sports (Kabaddi & Kho-Kho), and Institutional Discipline.

---

## 1. Summary of Changes

### 1.1 Academic Breadth & Bilingual Sections (`/` & `/education`)
- **Homepage (`EducationBand` in [school.ts](file:///c:/Projects/Manjurmati%20High%20School/src/content/school.ts)):** Reframed `A MANJURMATI EDUCATION` from ATL-focused copy to cover separate Hindi and English sections across Classes VI to X alongside science observation, computer study, reading in the library, auditorium programmes, and the Atal Tinkering Lab. Swapped the top-middle collage tile from the ATL irrigation tray (`education-top-mid.webp`) to classroom wall diagrams and optical/geometric study (`feature-charts-11.webp`).
- **`Learning in a Language of Your Own` (`/education#language-sections`):** Added a dedicated editorial feature explaining Manjurmati High School's separate Hindi and English sections for Classes VI to X while clearly distinguishing them from Bal Vidyavesham's English-medium foundational education (Nursery to Class V).
- **Admissions & Junior Transition (`/admissions` & `/bal-vidyavesham`):** Updated [school.ts](file:///c:/Projects/Manjurmati%20High%20School/src/content/school.ts) (`joiningPathways`, `pages.admissions`, `pages.balVidyavesham`) and [seo/config.ts](file:///c:/Projects/Manjurmati%20High%20School/src/lib/seo/config.ts) so families clearly understand the transition from English-medium Nursery–Class V at Bal Vidyavesham to Hindi or English sections in Classes VI–X at Manjurmati High School.

### 1.2 Balanced Five-Facility Architecture (`/education#facilities`)
- Implemented `EditorialFacilitiesBand` and reusable `EditorialPhotoSlot` in [InternalPageSections.tsx](file:///c:/Projects/Manjurmati%20High%20School/src/components/editorial/InternalPageSections.tsx) and wired all five facilities on [education/page.tsx](file:///c:/Projects/Manjurmati%20High%20School/src/app/education/page.tsx) under **Beyond the Textbook**:
  1. **Science Laboratory** (`lab-bench-facility.webp`) — owner-supplied practical laboratory bench with preserved specimens, anatomical models, glassware, and charts.
  2. **Computer Laboratory** (`temp-computer-lab.webp`) — openly licensed representative photograph (`CC BY-SA 4.0`) with discreet `<figcaption>` identification.
  3. **Atal Tinkering Laboratory** (`feature-robotics-11.webp`) — questioning, building, and working prototypes, given equal visual prominence alongside the other four spaces (authentic Manjurmati photo).
  4. **Library** (`temp-library.webp`) — openly licensed representative photograph (`CC BY-SA 4.0`) of an Indian school reading room (*Vachanalaya*) with discreet `<figcaption>` identification.
  5. **Auditorium** (`temp-auditorium.webp`) — openly licensed representative photograph (`CC BY-SA 4.0`) of an Indian secondary school cultural programme with discreet `<figcaption>` identification.
- Deduplicated repeated imagery across the site by assigning 13 unique crops from the owner's uploaded Science Laboratory, Campus Wing, and Kabaddi/Sports photographs (`41` of `48` referenced assets in [school.ts](file:///c:/Projects/Manjurmati%20High%20School/src/content/school.ts) now appear strictly once).
- Reordered `Learning through Discovery` (`DiscoveryCarousel`) so `Science Classrooms`, `Geometric Models`, and `Astronomy` lead ahead of ATL Robotics, `Applied Prototyping`, and `Atal Innovation Mission`.
- Updated navigation drawer items (`navigationCategories`) and footer academic links (`footer.columns`) to highlight `Hindi & English Sections`, `Facilities Beyond the Textbook`, and `Sports & Discipline`.

### 1.3 Sports & Discipline (`/campus-life` & `/#school-life`)
- **Homepage `SchoolLifeBand`:** Updated to introduce morning assemblies, annual sports (Kabaddi and Kho-Kho on the Bal Vidyavesham grounds), and expectations of discipline and mutual respect inside the school gates.
- **`Beyond the Classroom, Onto the Field` (`/campus-life#sports`):** Upgraded to an `AsymmetricPhotoFeature` collage featuring three owner-supplied authentic Manjurmati sports photographs — outdoor athletes (`sports-boys-squad-43.webp`), the indoor Khelo Jharkhand Kabaddi competition (`sports-kabaddi-arena-11.webp`), and the Kabaddi boys squad with teachers and coaches (`sports-kabaddi-squad-11.webp`). Temporary Wikimedia sports placeholders (`temp-kabaddi`, `temp-khokho`, `temp-sports-training`) were retired and deleted.
- **`Discipline. In Conduct and Character.` (`/campus-life#discipline`):** Midnight Ink (`#172239`) feature presenting firm, respectful institutional expectations around student conduct and care for teachers, peers, and campus surroundings, paired with the authentic morning assembly courtyard photograph (`life-campus.webp`).

### 1.4 Temporary Photography Amendment & Subtle Motion
- Documented the remaining 3 Wikimedia Commons representative downloads (`temp-computer-lab`, `temp-library`, `temp-auditorium`) alongside all 13 newly integrated authentic owner assets in [TEMPORARY-PHOTOGRAPHY-REGISTER.md](file:///c:/Projects/Manjurmati%20High%20School/Docs/TEMPORARY-PHOTOGRAPHY-REGISTER.md).
- Kept principal portraits and `Where Learn to Rise Leads` alumni profiles strictly excluded from temporary photography.
- Applied `.hero-zoom-active` continuous `28s` (`scale(1)` ↔ `scale(1.045)`) motion to `EditorialPhotoSlot`, `AsymmetricPhotoFeature`, and `SchoolLifeBand` inside `overflow-hidden` containers, paused offscreen and when tabs are inactive.
- Added an auto-detaching `requestAnimationFrame`-throttled `scroll` catch-up listener in [EditorialMotionObserver.tsx](file:///c:/Projects/Manjurmati%20High%20School/src/components/motion/EditorialMotionObserver.tsx) so anchor jumps or fast scrolling through tall multi-row sections like `#facilities` never leave elements stranded below `opacity: 1`.

---

## 2. Verification Results

### 2.1 Typecheck, Lint & Production Builds
- `npm run typecheck` (`tsc --noEmit`): **PASS** (`exit 0`)
- `npm run lint` (`eslint .`): **PASS** (`exit 0`)
- `npm run build:pages` (GitHub Pages static export `out/`): **PASS** (`289` files, `14.10 MB` / `13.45 MiB`, max single file `252.4 KB`, `.nojekyll` present, zero dev/cinematic frame leakage)
- `npm run build:vercel` (`.next-pages` with `NEXT_DIST_DIR=".next-pages"`): **PASS** (`exit 0`)

### 2.2 Responsive & Visual Matrix (`Docs/run-10-verification/`)
- Executed headless Chromium suite across **28 route × viewport combinations** (`/`, `/education/`, `/campus-life/`, `/admissions/`, `/bal-vidyavesham/`, `/heritage/`, `/contact/` at `320×568`, `390×844`, `768×1024`, and `1440×900`):
  - Horizontal overflow: **`0`** across all 28 checks
  - Console / page / HTTP errors: **`0`**
  - Broken images (`naturalWidth === 0`): **`0`** across all routes
  - Unrevealed elements after scroll: **`0`**
  - Hero/editorial `.hero-zoom-active` present & active: **True** across all 7 routes (`runningHeroZoom >= 1`)
  - Cinematic network requests on editorial browsing: **`0`**
- Captured and visually inspected updated desktop (`1440×900`) and mobile (`390×844`) screenshots in [Docs/run-10-verification/](file:///c:/Projects/Manjurmati%20High%20School/Docs/run-10-verification/) (`suite-summary.json`, `home-education-*.png`, `education-languages-*.png`, `education-facilities-*.png`, `education-inquiry-desktop.png`, `campus-sports-*.png`, etc.).

### 2.3 Lighthouse Audits (`.next-pages`, 3 Runs per Route & Profile — Baseline Run 10 Amendment)

| Route | Profile | Perf (Runs) | Perf Median | A11y | Best Practices | SEO (noindex) | LCP Median | CLS Median | TBT Median |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| `/` | Desktop | `100 / 100 / 100` | **100** | **100** | **100** | 66 | 278 ms | 0.0018 | 0 ms |
| `/` | Mobile | `100 / 100 / 100` | **100** | **100** | **100** | 66 | 1046 ms | 0.0008 | 33 ms |
| `/education/` | Desktop | `100 / 100 / 100` | **100** | **100** | **100** | 66 | 408 ms | 0 | 0 ms |
| `/education/` | Mobile | `100 / 100 / 99` | **100** | **100** | **100** | 66 | 1583 ms | 0 | 61 ms |
| `/campus-life/` | Desktop | `100 / 100 / 100` | **100** | **100** | **100** | 66 | 730 ms | 0 | 0 ms |
| `/campus-life/` | Mobile | `99 / 99 / 99` | **99** | **100** | **100** | 66 | 2032 ms | 0 | 52 ms |

*(Note: SEO shows `66` because presentation-mode `noindex, nofollow` remains active until launch authorization.)*

---

## 3. Temporary Images Awaiting Authentic Manjurmati Replacement

Per the Temporary Photography Amendment, all remaining unphotographed facility slots are populated with licensed representative photographs listed in [TEMPORARY-PHOTOGRAPHY-REGISTER.md](file:///c:/Projects/Manjurmati%20High%20School/Docs/TEMPORARY-PHOTOGRAPHY-REGISTER.md). Replace these three items with authentic school photography as captured:

1. **Computer Laboratory (`/education#facilities`):** Currently `temp-computer-lab.webp` (CC BY-SA 4.0 representative image).
2. **Library (`/education#facilities`):** Currently `temp-library.webp` (CC BY-SA 4.0 representative image).
3. **Auditorium (`/education#facilities`):** Currently `temp-auditorium.webp` (CC BY-SA 4.0 representative image).
4. **Kho-Kho Match Photography (optional addition alongside Kabaddi):** Sports currently features authentic Manjurmati Kabaddi court and squad photography (`sports-kabaddi-squad-11.webp`, `sports-kabaddi-arena-11.webp`, `sports-boys-squad-43.webp`).
