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
  1. **Science Laboratory** (`education-main.webp`) — practical experiments and observation.
  2. **Computer Laboratory** (crest-watermarked `16:10` architectural plate; authentic photo pending) — introduction to computers and digital literacy.
  3. **Atal Tinkering Laboratory** (`feature-robotics-11.webp`) — questioning, building, and working prototypes, given equal visual prominence alongside the other four spaces.
  4. **Library** (crest-watermarked `16:10` architectural plate; authentic photo pending) — quiet reading and exploration beyond the prescribed curriculum.
  5. **Auditorium** (crest-watermarked `16:10` architectural plate; authentic photo pending) — school programmes, performances, and shared occasions.
- Reordered `Learning through Discovery` (`DiscoveryCarousel`) so `Science Classrooms`, `Geometric Models`, and `Astronomy` lead ahead of ATL Robotics, `Applied Prototyping`, and `Atal Innovation Mission`.
- Updated navigation drawer items (`navigationCategories`) and footer academic links (`footer.columns`) to highlight `Hindi & English Sections`, `Facilities Beyond the Textbook`, and `Sports & Discipline`.

### 1.3 Sports & Discipline (`/campus-life` & `/#school-life`)
- **Homepage `SchoolLifeBand`:** Updated to introduce morning assemblies, annual sports (Kabaddi and Kho-Kho on the Bal Vidyavesham grounds), and expectations of discipline and mutual respect inside the school gates.
- **`Beyond the Classroom, Onto the Field` (`/campus-life#sports`):** Dedicated sports and physical education section on [campus-life/page.tsx](file:///c:/Projects/Manjurmati%20High%20School/src/app/campus-life/page.tsx) communicating annual school sports activities on the Bal Vidyavesham grounds, physical exercise/training, Kabaddi and Kho-Kho, and district- to state-level participation without fabricating unverified tournament names, dates, or medal claims.
- **`Discipline. In Conduct and Character.` (`/campus-life#discipline`):** Midnight Ink (`#172239`) feature presenting firm, respectful institutional expectations around student conduct and care for teachers, peers, and campus surroundings, paired with the ordered morning assembly courtyard photograph (`life-campus.webp`).

### 1.4 Motion & Progressive Reveal Reliability
- Added an auto-detaching `requestAnimationFrame`-throttled `scroll` catch-up listener in [EditorialMotionObserver.tsx](file:///c:/Projects/Manjurmati%20High%20School/src/components/motion/EditorialMotionObserver.tsx) so anchor jumps or fast scrolling through tall multi-row sections like `#facilities` never leave elements stranded below `opacity: 1`.
- Preserved `.hero-zoom-active` subtle `28s` (`scale(1)` ↔ `scale(1.045)`) photographic motion with viewport/tab-visibility pausing and `prefers-reduced-motion` support, alongside existing hero wording, Principal sections, `Joining Manjurmati`, `Where Learn to Rise Leads`, and preserved cinematic assets.

---

## 2. Verification Results

### 2.1 Typecheck, Lint & Production Builds
- `npm run typecheck` (`tsc --noEmit`): **PASS** (`exit 0`)
- `npm run lint` (`eslint .`): **PASS** (`exit 0`)
- `npm run build:pages` (GitHub Pages static export `out/`): **PASS** (`219` files, `11.50 MB`, max single file `251.3 KB`, `.nojekyll` present, zero dev/cinematic frame leakage)
- `npm run build:vercel` (`.next-pages` with `NEXT_DIST_DIR=".next-pages"`): **PASS** (`exit 0`)

### 2.2 Responsive & Visual Matrix (`Docs/run-10-verification/`)
- Executed headless Chromium suite across **28 route × viewport combinations** (`/`, `/education/`, `/campus-life/`, `/admissions/`, `/bal-vidyavesham/`, `/heritage/`, `/contact/` at `320×568`, `390×844`, `768×1024`, and `1440×900`):
  - Horizontal overflow: **`0`** across all 28 checks
  - Console / page / HTTP errors: **`0`**
  - Unrevealed elements after scroll: **`0`**
  - Hero zoom class present & active: **True** across all 7 routes
  - Cinematic network requests on editorial browsing: **`0`**
- Captured and inspected desktop (`1440×900`) and mobile (`390×844`) section screenshots in [Docs/run-10-verification/](file:///c:/Projects/Manjurmati%20High%20School/Docs/run-10-verification/) (`suite-summary.json`, `home-education-*.png`, `home-school-life-*.png`, `home-discovery-*.png`, `education-languages-*.png`, `education-facilities-*.png`, `education-inquiry-desktop.png`, `campus-sports-*.png`, `campus-discipline-*.png`, `admissions-guidance-*.png`).

### 2.3 Lighthouse Audits (`.next-pages`, 3 Runs per Route & Profile)

| Route | Profile | Perf (Runs) | Perf Median | A11y | Best Practices | SEO (noindex) | LCP Median | CLS Median | TBT Median |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| `/` | Desktop | `100 / 100 / 100` | **100** | **100** | **100** | 66 | 320 ms | 0.0018 | 0 ms |
| `/` | Mobile | `97 / 100 / 100` | **100** | **100** | **100** | 66 | 1175 ms | 0.0008 | 66 ms |
| `/education` | Desktop | `100 / 100 / 100` | **100** | **100** | **100** | 66 | 380 ms | 0 | 0 ms |
| `/education` | Mobile | `95 / 97 / 100` | **97** | **100** | **100** | 66 | 1451 ms | 0 | 183 ms |
| `/campus-life` | Desktop | `100 / 100 / 100` | **100** | **100** | **100** | 66 | 689 ms | 0 | 0 ms |
| `/campus-life` | Mobile | `100 / 100 / 98` | **100** | **100** | **100** | 66 | 1882 ms | 0 | 57 ms |

*(Note: SEO shows `66` because presentation-mode `noindex, nofollow` remains active until launch authorization.)*

---

## 3. Outstanding Photographic Assets Needed

Authentic photography for the following subjects does not yet exist in `Timeline 1`, `Timeline 2`, or supplied Bal Vidyavesham stills. Layouts render dignified `16:10` or `1:1` Manjurmati crest plates rather than using stock imagery or mislabelling unrelated rooms:

1. **Computer Laboratory (`/education#facilities`):** Desktop terminals, student workstations, or instructor-led computer lab session (`16:10` landscape / `>= 1200 px` wide).
2. **Library (`/education#facilities`):** Reading tables, bookshelves, and reference volumes (`16:10` landscape / `>= 1200 px` wide).
3. **Auditorium (`/education#facilities`):** Shared hall seating, stage, cultural gathering, or school programme (`16:10` landscape / `>= 1200 px` wide).
4. **Sports & Playground (`/campus-life#sports`):** Kabaddi, Kho-Kho, physical exercise, or open playground view on the Bal Vidyavesham grounds (`1:1` square or `4:3` / `16:10`, with publication consent where identifiable students appear).
5. **Hindi & English Section Classrooms (`/education#language-sections`, optional upgrade):** Active classroom teaching photos representing the senior Hindi and English sections cleanly without reusing corridor stills.
6. **Science Laboratory Practical Session (optional upgrade):** Students conducting physics, chemistry, or biology practical experiments in the Science Laboratory (with consent).
