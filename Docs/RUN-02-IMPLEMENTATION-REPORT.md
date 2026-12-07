# Manjurmati High School — Run 2 Implementation Report

**Branch:** `development` (Pre-Run-2 checkpoint commit `03a4151`; Run 2 changes staged in working tree ready for owner inspection; **not merged into `main` or deployed**)  
**Companion Fidelity Report:** [RUN-02-REFERENCE-FIDELITY-REPORT.md](file:///C:/Projects/Manjurmati%20High%20School/Docs/RUN-02-REFERENCE-FIDELITY-REPORT.md)  
**Consolidated Owner Checklist:** [OWNER-CONTENT-PENDING.md](file:///C:/Projects/Manjurmati%20High%20School/Docs/OWNER-CONTENT-PENDING.md)

---

## 1. Run 2 Summary & Institutional Integration

Run 2 completes the five core institutional App Router routes using Winchester College's measured internal-page architecture alongside limited Run 1 homepage refinements, shared editorial primitives, local offline font hosting, and static-export (`GITHUB_PAGES=true`) + root Vercel compatibility.

### Completed Institutional Routes
1. **`/` (`Home`)** — Preserved Run 1 hero, palette, dual-state header, carousel, and footer while applying all mandatory corrections:
   - Enlarged central `InstitutionalMark` (`40px` `MANJURMATI` / `18px` `HIGH SCHOOL` at `1440px+`, `21px` / `12px` at `320px`) while preserving safe clearance above `WHERE WE BECOME / WHO WE ARE` (`+174px` at `320×568`, `+294px` at `1440×900`).
   - Eliminated duplicate wide lab room imagery in Band 3 (`EducationBand`) by introducing the distinct wrought-iron courtyard window grille view (`feature-window-43.webp`) alongside the Water Irrigation model and science laboratory interior.
   - Purged all internal staging/development copy from public sections (`Band 5`, Navigation Drawer footer, and `SiteFooter`).
   - Wired header, drawer, card grids, and footer links cleanly into the five live multi-page routes.
2. **`/heritage` (`History`)** — `History | Manjurmati High School` ([src/app/heritage/page.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/app/heritage/page.tsx))
3. **`/education` (`A Manjurmati Education`)** — `A Manjurmati Education | Manjurmati High School` ([src/app/education/page.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/app/education/page.tsx))
4. **`/campus-life` (`Life at Manjurmati`)** — `Life at Manjurmati | Manjurmati High School` ([src/app/campus-life/page.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/app/campus-life/page.tsx))
5. **`/admissions` (`Admissions`)** — `Admissions | Manjurmati High School` ([src/app/admissions/page.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/app/admissions/page.tsx))
6. **`/contact` (`Contact & Visits`)** — `Contact & Visits | Manjurmati High School` ([src/app/contact/page.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/app/contact/page.tsx))
7. **`not-found.tsx`** — Custom Cobalt & Paper `404` boundary ([src/app/not-found.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/app/not-found.tsx)) aligned with the shared header/footer shell.

---

## 2. Shared Editorial Components & Local Font Reliability

- **Shared Internal-Page Templates ([InternalPageSections.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/editorial/InternalPageSections.tsx)):** Implements `InstitutionalPageHero` (`2:1`, `1440×720px` desktop), `EditorialIntroduction` (left-aligned Paper `Libre Baskerville`), `EditorialTextBlock`, `SquareFeature`, `AsymmetricPhotoFeature`, `InstitutionalQuote` (ready, gated off while quote pending), `PhotographicGrid`, `RelatedPages`, and `InstitutionalPageFooter`. Homepage `AdmissionsBand`, `EducationBand`, and `QuoteSpotlightBand` in [EditorialBands.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/editorial/EditorialBands.tsx) reuse these identical templates so visual spacing, grid widths, and card rules stay 100% consistent across all six pages.
- **Offline Build-Reliable Font Hosting (`next/font/local`):** Switched [layout.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/app/layout.tsx) from remote build-time Google Font fetches to `11` SIL OFL `.woff2` files stored directly under `src/fonts/` (`Cormorant Garamond` `300, 400, 400i, 500, 600`; `Libre Baskerville` `400, 400i, 700`; `Inter` `400, 500, 600`). Builds now require zero outbound font network access.
- **Preserved Cinematic Architecture & Staging Protection:** Zero cinematic code, scripts, manifests, or frames initialize on `/` or any internal route (`cinematicLeaks: 0`), `<meta name="robots" content="noindex, nofollow">` stays intact until launch authorization, and `Bal Vidyavesham` remains cleanly reserved without exposing unfinished placeholder links.

---

## 3. Authentic Extracted Media (`public/media/editorial/`)

Added `11` distinct stills extracted from `Docs/Timeline 1.mov` and `Docs/Timeline 2.mov` using clean `ffmpeg` + `Pillow` `LANCZOS` WebP processing:
- Five distinct `1600×800` (`2:1`) page hero banners: `banner-heritage.webp`, `banner-education.webp`, `banner-campus-life.webp`, `banner-admissions.webp`, `banner-contact.webp`.
- Supporting feature & detail stills: `feature-window-43.webp` (`720×540`), `feature-plaque-11.webp` (`800×800`), `feature-shrine-11.webp` (`960×960`), `feature-terrace-11.webp` (`960×960`), `feature-astronomy-11.webp` (`800×800`), `feature-robotics-11.webp` (`960×960`).

---

## 4. Build, Export & Multi-Route Verification Results

- **`npm run typecheck`:** Passed (`0` errors).
- **`npm run lint`:** Passed (`0` errors, `0` warnings).
- **`npm run build:pages`:** Passed sequentially — verified static export `out/` (`4,531` files, `705.99 MB` / `673.28 MiB`, max file `476.8 KB`, `.nojekyll` present, zero dev/experimental files).
- **Clean Root `npm run build`:** Passed (`9/9` static pages built, root preview bundle left ready):
  - `/` (`1.72 kB`, `118 kB` First Load JS)
  - `/education` (`1.72 kB`, `118 kB`)
  - `/heritage`, `/admissions`, `/contact` (`190 B` each, `116 kB`)
  - `/campus-life` (`183 B`, `116 kB`)
- **Playwright Browser & Path Verification:**
  - Verified `/` across all **13 reference viewports** plus `667×375` mobile landscape and `1280×640` short desktop (`15` viewports total), and all **5 internal routes** across `320×568`, `390×844`, `768×1024`, `1024×768`, `1440×900`, `1920×1080`, `2560×1440`, `667×375`, and `1280×640` (`60` route/viewport checks total).
  - **`overflows: []`**, **`overlaps: []`**, **`brokenImages: []`**, **`cinematicLeaks: 0`**, **`bannedLeaks: []`**.
  - Verified multi-page navigation (`/` -> Header `Admissions` -> reload confirming `Admissions | Manjurmati High School` -> Drawer `History` submenu -> `/heritage` -> Browser `Back` returning cleanly to `/admissions`), and served static `out/` under `/Manjurmati-High/` confirming zero `404` responses (`pagesErrors: []`) and working `<Link>` transitions to `/Manjurmati-High/education`.

---

## 5. Files Created & Modified in Run 2

### Created Files
- `src/fonts/*.woff2` (`11` self-hosted local font files)
- [src/components/editorial/InternalPageSections.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/editorial/InternalPageSections.tsx)
- [src/app/heritage/page.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/app/heritage/page.tsx)
- [src/app/education/page.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/app/education/page.tsx)
- [src/app/campus-life/page.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/app/campus-life/page.tsx)
- [src/app/admissions/page.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/app/admissions/page.tsx)
- [src/app/contact/page.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/app/contact/page.tsx)
- [src/app/not-found.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/app/not-found.tsx)
- `public/media/editorial/banner-*.webp` (`5` banners) & `public/media/editorial/feature-*.webp` (`6` feature stills)
- [RUN-02-IMPLEMENTATION-REPORT.md](file:///C:/Projects/Manjurmati%20High%20School/Docs/RUN-02-IMPLEMENTATION-REPORT.md), [RUN-02-REFERENCE-FIDELITY-REPORT.md](file:///C:/Projects/Manjurmati%20High%20School/Docs/RUN-02-REFERENCE-FIDELITY-REPORT.md), [OWNER-CONTENT-PENDING.md](file:///C:/Projects/Manjurmati%20High%20School/Docs/OWNER-CONTENT-PENDING.md)
- `Docs/run-02-verification/*.png` (`27` PNGs) & `Docs/winchester-audit-screenshots/win-ref-*.png` (`15` internal page reference PNGs)

### Modified Files
- [layout.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/app/layout.tsx), [globals.css](file:///C:/Projects/Manjurmati%20High%20School/src/app/globals.css), [school.ts](file:///C:/Projects/Manjurmati%20High%20School/src/content/school.ts), [InstitutionalMark.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/editorial/InstitutionalMark.tsx), [SiteHeader.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/editorial/SiteHeader.tsx), [EditorialHero.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/editorial/EditorialHero.tsx), [EditorialBands.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/editorial/EditorialBands.tsx), [DiscoveryCarousel.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/editorial/DiscoveryCarousel.tsx), [SiteFooter.tsx](file:///C:/Projects/Manjurmati%20High%20School/src/components/editorial/SiteFooter.tsx)
