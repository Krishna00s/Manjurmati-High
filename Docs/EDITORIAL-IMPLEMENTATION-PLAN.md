# Manjurmati High School — Phased Editorial & Future Cinematic Implementation Plan

**Design Study Baseline:** [WINCHESTER-REFERENCE-AUDIT.md](file:///C:/Projects/Manjurmati%20High%20School/Docs/WINCHESTER-REFERENCE-AUDIT.md)  
**Architecture Specification:** [MANJURMATI-EDITORIAL-ARCHITECTURE.md](file:///C:/Projects/Manjurmati%20High%20School/Docs/MANJURMATI-EDITORIAL-ARCHITECTURE.md)  
**Content & Asset Registers:** [MANJURMATI-CONTENT-REGISTER.md](file:///C:/Projects/Manjurmati%20High%20School/Docs/MANJURMATI-CONTENT-REGISTER.md), [MANJURMATI-ASSET-REGISTER.md](file:///C:/Projects/Manjurmati%20High%20School/Docs/MANJURMATI-ASSET-REGISTER.md)

> **Execution Guardrail:** No phase below begins before Phase 1 approval. Each phase ships incrementally on `development`, leaving production static export (`GITHUB_PAGES=true`) and Vercel builds functional at every milestone.

---

## Phase Sequence Overview

```mermaid
flowchart LR
    P1["1. Reference Research & Design Lock (Current)"] --> P2["2. Tokens, Typography & Base Layout"]
    P2 --> P3["3. Header, Nav Drawer & Hero Shell"]
    P3 --> P4["4. Editorial Homepage Bands & Footer"]
    P4 --> P5["5. Dedicated Institutional Routes"]
    P5 --> P6["6. Verified Copy & Authentic Stills Swap"]
    P6 --> P7["7. A11y, 13-Viewport & CWV Audit"]
    P7 --> P8["8. Staging Deploy & Owner Sign-Off"]
    P8 --> P9["9. Conditional Desktop Cinematic Hero + R2 Eval"]
    P9 --> P10["10. Production Launch & SEO Indexing"]
```

---

## Phase 1 — Reference Research, Responsive Measurement & Design Lock *(Current Assignment)*

- **Scope:** Complete audit of Winchester College live DOM/viewports (`320–2560px`), document reconciliation against external reference notes, architectural design, content gap audit, and media inventory without touching application code.
- **Files Affected:** Documentation only (`Docs/WINCHESTER-REFERENCE-AUDIT.md`, `Docs/REFERENCE-COMPARISON.md`, `Docs/MANJURMATI-EDITORIAL-ARCHITECTURE.md`, `Docs/MANJURMATI-CONTENT-REGISTER.md`, `Docs/MANJURMATI-ASSET-REGISTER.md`, `Docs/EDITORIAL-IMPLEMENTATION-PLAN.md`, `Docs/winchester-audit-screenshots/`).
- **Dependencies:** Live Playwright capture & contact-sheet visual audit (completed).
- **Required Content / Assets:** Existing codebase & `Timeline 2` contact sheet.
- **Implementation Approach:** Document exact measured dimensions, palette mappings, responsive grids, missing authentic copy, and photographic crop constraints honestly.
- **Acceptance Criteria:** All 6 deliverables complete, cross-linked, zero generic AI fluff, and zero edits to `src/`, `public/`, or deployment configs.
- **Verification Methods:** File existence + git cleanliness (`git status` shows only `Docs/` research files).
- **Risks:** Misreading Phase 02 scope; mitigated by keeping codebase untouched until written approval.
- **Decisions Requiring Owner Approval:**
  1. Typography Option A (`Libre Baskerville + Inter`) vs Option B (`+ Cormorant Garamond`).
  2. Band 3 blue ground (`#DCE2EE` Mist vs soft Cornflower Cobalt tint `#B9C8E4`).
  3. Confirmation to hide deferred Bands 8 (`Voices`) and 9 (`Notices`) cleanly until consented assets arrive.

---

## Phase 2 — Design Tokens, Typography System & Base Container Primitives

- **Scope:** Establish the Tailwind v4 CSS variables, responsive container rails (`max-w-[1280px]`, alternating surface utility system), self-hosted display/editorial font variables, and semantic motion utilities respecting `prefers-reduced-motion`.
- **Files Affected:** `src/app/layout.tsx`, `src/app/globals.css`, new `src/components/editorial/EditorialBand.tsx`, `src/components/editorial/EditorialPicture.tsx`.
- **Dependencies:** Phase 1 owner sign-off on Typography (`Option A` vs `Option B`) and Band 3 blue surface token.
- **Required Content / Assets:** Approved Google Font family selections (`next/font/google`).
- **Implementation Approach:** Preserve all existing Cobalt & Paper CSS custom properties (`--color-paper`, `--color-ink`, `--color-cobalt`, `--color-mist`, `--color-brass`, `--color-slate`, `--color-lab-sage`, `--color-white`), only appending approved display token additions; define `EditorialBand` spacing (`py-16 md:py-24 lg:py-28`) and shared `clamp()` type scale (`48px`->`128px` Hero, `32px`->`50px` Band H2, `18px`–`20px` reading prose).
- **Acceptance Criteria:** Fonts self-hosted (`zero` external Typekit/CDN dependency), token parity across dark/light grounds with `>= 4.5:1` contrast, `npm run build` passes cleanly under both Vercel and `GITHUB_PAGES=true`.
- **Verification Methods:** TypeScript check (`tsc --noEmit`), static export build check, computed font & hex inspection in headless browser.
- **Risks:** Loading too many font weights bloats critical path; mitigate by restricting weights to `400, 500` (and `400 italic` if Option B).
- **Decisions Requiring Owner Approval:** Final font stack confirmation (`Option A` vs `Option B`).

---

## Phase 3 — Responsive Header, Navigation Drawer & Opening Hero Shell

- **Scope:** Replace the Phase 01 stub menu with the Winchester-calibrated dual-state `SiteHeader` (transparent white bar over `#entrance`, collapsing smoothly into fixed `#F4F2ED` sticky navigation on scroll), full-screen `MenuDrawer` overlay (clean links for active routes + accessible Escape/focus trap), and refined `#entrance` HeroStage.
- **Files Affected:** `src/components/editorial/SiteHeader.tsx`, new `src/components/editorial/MenuDrawer.tsx`, `src/components/editorial/HeroStage.tsx`, `src/app/page.tsx`.
- **Dependencies:** Phase 2 tokens & container primitives.
- **Required Content / Assets:** `entrance-gate.webp` (`public/media/stills/entrance-gate.webp`), verified hero H1 + optional eyebrow text, school crest SVG (or typographic monogram fallback).
- **Implementation Approach:** Eliminate Winchester's measured `320px` header/H1 collision defect using bottom-anchored/safe-padded flex hero framing (`pt-28 pb-14` mobile clearance) and fluid `clamp(2.25rem, 8.2vw, 6.5rem)` display scale; build `SiteHeader` and `MenuDrawer` strictly with vanilla React state + clean CSS/WCAG focus management without coupling to GSAP.
- **Acceptance Criteria:** Zero overlap between center wordmark/crest and Hero H1 across all widths down to `320×568px`; keyboard `Tab`/`Escape` navigation cleanly cycles drawer & closes back to trigger; `LCP` hero poster loads immediately (`fetchPriority="high"`).
- **Verification Methods:** Playwright automated bounding-box collision check at `320px`, `390px`, `768px`, `1024px`, `1440px`, `2560px`; keyboard-only navigation pass.
- **Risks:** Mobile `100vh` browser chrome jump cutting off scroll prompt; mitigate using `100svh` with `min-h-[540px]`.
- **Decisions Requiring Owner Approval:** Approve exact Hero `H1` phrasing (`Manjurmati High School` vs two-line subtitle) and crest SVG availability.

---

## Phase 4 — Complete Editorial Homepage Bands (`Band 1–7`) & Dark Architectural Footer

- **Scope:** Implement the structured Winchester-aligned alternating bands on `src/app/page.tsx` cleanly as Server Components (with lightweight Client interaction strictly isolated to the Band 6 horizontal carousel arrows/scroll state):
  - `Band 1` (`#introduction` `#F4F2ED`)
  - `Band 2` (`#pathways` `#FFFFFF` — 3-up `1:1` grid)
  - `Band 3` (`#education` `#DCE2EE` / mist-cobalt — staggered asymmetric `1:1` + `4:3` feature)
  - `Band 4` (`#statement` `#FFFFFF` — Principal quote spotlight)
  - `Band 5` (`#atl-discovery` `#172239` — Atal Tinkering Lab dark feature)
  - `Band 6` (`#ethos-carousel` `#F4F2ED` — interactive `2:3` / `4:5` carousel with `aria-live` controls)
  - `Band 7` (`#campus-life` `#E3E6DF` — `3`-up square grid)
  - Conditional slots for `Band 8` & `Band 9` (rendering `null` unless `length >= 4` / `>= 3` validated entries exist)
  - Monumental dark `#172239` `SiteFooter` with top CTA split, subtle `"MANJURMATI HIGH SCHOOL · EST. 1971"` tonal display band, crest, 4 responsive columns (`1` col mobile -> `4` cols `>= 768px`), legal row, and smooth Back-to-Top button.
- **Files Affected:** `src/components/editorial/EditorialShell.tsx` (refactored/split into modular band components), new `src/components/editorial/PracticeCarousel.tsx`, new `src/components/editorial/SiteFooter.tsx`, `src/app/page.tsx`, `src/content/school.ts`.
- **Dependencies:** Phase 3 header & hero shell.
- **Required Content / Assets:** Structured `SCHOOL_CONTENT` slots + extracted verified `Timeline 2` stills (`f0360`, `f0721`, `f1147`, `f1285`, `f1452`, `f1513`, `f1676`, `f1816`, `f2296`, `f2647`, `f2799`). Placeholder tags retained visibly on unverified items in dev/staging until Phase 6 swap.
- **Implementation Approach:** Mirror Winchester's `1024px` (`lg:`) `1 -> 3/4` grid transition, `max-w-[1280px]` container lock on `1920–2560px`, subtle intersection `opacity/translate` reveals (disabled automatically under `prefers-reduced-motion`), and crisp rectangular framing (`0–2px` max radius, hairline `#B89B52` / `#172239/15` borders).
- **Acceptance Criteria:** Surface colors never repeat identically across adjacent bands; zero horizontal overflow (`scrollWidth <= innerWidth`) across all 13 viewports; `PracticeCarousel` works via mouse, touch swipe, and Left/Right keyboard arrows.
- **Verification Methods:** Full-page screenshot audit across `320px`, `390px`, `768px`, `1024px`, `1440px`, `2560px`; visual spacing & grid symmetry comparison against [WINCHESTER-REFERENCE-AUDIT.md](file:///C:/Projects/Manjurmati%20High%20School/Docs/WINCHESTER-REFERENCE-AUDIT.md).
- **Risks:** `16:9 -> 2:3` crop softness on Band 6 cards before new vertical photos arrive; mitigate by rendering `4:5` interim framing (`864×1080`) or clean high-sharpen WebP extraction noted for Phase 6 replacement.
- **Decisions Requiring Owner Approval:** Band 2 card framing (`3` class stages vs `3` institutional pillars) and `PracticeCarousel` temporary `4:5` vs strict `2:3` crop.

---

## Phase 5 — Dedicated Institutional Routes & Navigation Integrity

- **Scope:** Author complete responsive Server Component pages for core institutional routes aligned with static export (`output: "export"`, trailing-slash/basePath safe):
  - `/heritage`
  - `/education`
  - `/campus-life`
  - `/admissions`
  - `/contact`
  *(Keep `/bal-vidyavesham`, `/stories`, `/news` cleanly omitted from navigation until owner defines/supplies authentic material.)*
- **Files Affected:** New `src/app/heritage/page.tsx`, `src/app/education/page.tsx`, `src/app/campus-life/page.tsx`, `src/app/admissions/page.tsx`, `src/app/contact/page.tsx`, shared `src/components/editorial/PageBanner.tsx`, `src/content/school.ts`, `next.config.ts` (verify basePath/link helpers only—do not break `GITHUB_PAGES=true`).
- **Dependencies:** Phase 4 components (`SiteHeader`, `SiteFooter`, `EditorialBand`).
- **Required Content / Assets:** Structured page data models in `src/content/school.ts`, Next `<Link>` internal routing audit.
- **Implementation Approach:** Match Winchester's secondary page rhythm (`compact architectural banner -> centered prose rail max-w-[780px] -> alternating photo/fact grids -> related pathway footer CTA`); configure `<Link>` cleanly so both `/route` on Vercel and `/Manjurmati-High/route` on GitHub Pages resolve with `200 OK`.
- **Acceptance Criteria:** Zero `404` internal links across header, homepage cards, and footer on both static export (`out/`) and Node server; every subpage passes semantic `H1 -> H2 -> H3` outline validation.
- **Verification Methods:** Crawl all generated HTML files in `out/` after `GITHUB_PAGES=true npm run build`; verify link resolution and metadata (`<title>`, `<meta name="description">`) per route.
- **Risks:** Broken image/route prefix under `/Manjurmati-High` basePath; mitigate via a single audited `withBasePath()` helper for raw `public/` assets and standard `next/link` for routes.
- **Decisions Requiring Owner Approval:** Confirm final URL slug list (`/heritage`, `/education`, `/campus-life`, `/admissions`, `/contact`) and whether `Bal Vidyavesham` stays deferred.

---

## Phase 6 — Verified Institutional Copy & Authentic Static Photography Swap

- **Scope:** Replace **every** `[PLACEHOLDER — REQUIRES OWNER VERIFICATION]` string with owner-signed copy from the Phase 1 Questionnaire, extract clean responsive WebP stills (`400w / 800w / 1200w`, `~35–85 KB` each) from `Timeline 2.mov` (or newly delivered campus DSLR shoots), populate real `alt` descriptions, and enable Band 4 portrait / optional Band 8–9 sections if genuine materials arrived.
- **Files Affected:** `src/content/school.ts`, new `public/media/editorial/*.webp`, image `<picture>`/`srcset` wiring across homepage & routes.
- **Dependencies:** Phase 5 routes complete + Owner answers to `MANJURMATI-CONTENT-REGISTER.md` Section 4 + consent confirmations for assembly/portrait stills.
- **Required Content / Assets:** Completed Owner Questionnaire (`Section 4`, items `1–15`), Head of School portrait, `>= 4` vertical photos if shot, official crest SVG, school phone/email/PIN/board code.
- **Implementation Approach:** Run clean `ffmpeg`/`sharp` batch script producing `400w`, `800w`, `1200w` static WebP derivatives (strictly leaving `public/media/cinematic/` untouched); audit every string for zero prohibited marketing phrases and full accuracy against official records.
- **Acceptance Criteria:** Zero remaining placeholder tags anywhere in codebase; every photograph has descriptive, plain-English `alt` text; privacy-sensitive student/topper photos excluded unless written consent logged.
- **Verification Methods:** Repository grep check for `PLACEHOLDER` / banned phrase strings; full human read-through of rendered text across all routes; visual check of every image sharpness at `2×` DPR.
- **Risks:** Delays in receiving fresh photography or Principal portrait; mitigate by safely rendering Band 4 as a clean text-only typographic statement (`no broken avatar slot`) and keeping Band 8/9 cleanly suppressed until authentic assets arrive.
- **Decisions Requiring Owner Approval:** Written sign-off on every paragraph, contact line, statutory code, and photograph usage permission.

---

## Phase 7 — Accessibility, 13-Viewport Matrix & Baseline Performance Audit

- **Scope:** Run thorough formal quality gates on the pure editorial site (`with cinematic enhancement intentionally disabled` for baseline verification).
- **Files Affected:** Minor CSS/ARIA/HTML tuning files discovered during audit (`SiteHeader.tsx`, `MenuDrawer.tsx`, `PracticeCarousel.tsx`, `layout.tsx`).
- **Dependencies:** Phase 6 verified content & responsive WebP stills live.
- **Required Content / Assets:** Built production bundle (`npm run build`).
- **Implementation Approach & Verification Targets:**
  1. **13-Viewport Visual Matrix:** Playwright capture & manual inspection at all 13 widths (`320, 360, 375, 390, 414, 430, 768, 820, 1024, 1280, 1440, 1920, 2560`) ensuring zero horizontal overflow, zero header collisions, clean wrapping, and balanced vertical rhythm.
  2. **Accessibility (`WCAG 2.1 AA`):** Automated axe-core scan + full keyboard-only traversal (`Skip to content`, `MenuDrawer` focus trap, `Carousel` controls, `Back to top`), `4.5:1` contrast check on mist/paper/sage/ink surfaces, `prefers-reduced-motion` check.
  3. **Core Web Vitals & Transfer Budget (`300KB/400ms` discipline):** Verify under throttled Lighthouse (`Slow 4G / Moto G Power` mobile + desktop): **`LCP <= 2.5s`**, **`CLS <= 0.1`** (`target <= 0.01`), **`INP <= 200ms`**, **zero** requests to `/media/cinematic/` frames (`0 KB` cinematic transfer on mobile & first-load editorial path), total JS bundle target `< 150 KB` compressed on editorial pages.
- **Acceptance Criteria:** Zero `WCAG AA` critical/serious violations; zero horizontal overflow across `13` widths; all CWV targets verified green in production build run.
- **Verification Methods:** Lighthouse CLI reports + Playwright 13-viewport report saved to `Docs/`.
- **Risks:** Hero `entrance-gate.webp` (`255 KB`) slows mobile `3G/4G` LCP; mitigate by serving an optimized `768w` (`~65–85 KB`) portrait-safe WebP responsive source on viewports `< 768px`.
- **Decisions Requiring Owner Approval:** None required unless layout visual compromises emerge.

---

## Phase 8 — Public Staging Preview & Owner Editorial Approval

- **Scope:** Deploy the complete editorial release (`Phase 7 verified`) to preview branches on Vercel and GitHub Pages (`development`/staging check) for owner and ChatGPT side-by-side review before touching any desktop cinematic code.
- **Files Affected:** Branch deployment / preview configuration only (no breaking changes to `next.config.ts`).
- **Dependencies:** Phase 7 passing reports.
- **Required Content / Assets:** None additional.
- **Implementation Approach:** Verify live HTTPS delivery, `<meta robots="noindex, nofollow">` still guarding pre-launch indexing, font loading, and mobile UX on real smartphones over cellular network.
- **Acceptance Criteria:** Owner inspects both mobile phone and desktop browser previews and explicitly approves the complete editorial experience independently of the cinematic hero.
- **Verification Methods:** Live inspection checklist signed off by project owner.
- **Risks:** Cached old Service Worker/CDN edge assets from Phase 01 cinematic build appearing during review; mitigate by clearing old routes and checking fresh incognito/hard-reload headers.
- **Decisions Requiring Owner Approval:** Explicit **"Editorial Website Approved"** gate before Phase 9 begins.

---

## Phase 9 — Conditional Desktop Cinematic Hero Integration & Optional CDN/R2 Evaluation

- **Scope:** Re-attach the Phase 01 Canvas + independent WebP frame engine (`1080p-30fps` default, optional capability-gated `1080p-60fps`) **strictly scoped to `#entrance` (`Band 0`)** on verified capable desktops via [eligibility.ts](file:///C:/Projects/Manjurmati%20High%20School/src/lib/cinematic/eligibility.ts), after initial editorial paint completes, with zero loading blocker overlay for mobile/ineligible devices and zero disruption to native scroll across `Band 1`–`Footer`.
- **Files Affected:** `src/components/editorial/HeroStage.tsx`, `src/components/cinematic/*`, `src/lib/cinematic/*`, `src/app/page.tsx`.
- **Dependencies:** Phase 8 owner approval of pure editorial build.
- **Required Content / Assets:** Existing `public/media/cinematic/1080p-{30,60}fps/` + optional R2/Cloudflare CDN mirror evaluation if origin TTFB warrants offloading.
- **Implementation Approach:**
  1. Render instant `entrance-gate.webp` Hero Poster at `t = 0` (`no splash gate blocking editorial content!`).
  2. Idle-check `evaluateCinematicEligibility()`: if eligible (`>= 1024px`, fine pointer, hover, `saveData: false`, not `2g/slow-2g`, `!reducedMotion`, hardware concurrency/memory check), lazily hydrate cinematic bundle (`Lenis` + `GSAP ScrollTrigger` + `30fps` two-level frame scheduler) tied strictly to `#entrance` scroll window (`0..100svh`), cleanly handing off to native document scroll below `#entrance` without duplicating editorial content inside Canvas or hijacking `Band 1–Footer` readability.
  3. Benchmark whether static frame fetches over Vercel/Cloudflare R2 eliminate earlier hold spikes; keep existing verified fallback straight to static poster on network stall.
- **Acceptance Criteria:**
  - Ineligible & mobile devices incur **`0 KB`** cinematic JS/WebP network transfer.
  - Eligible desktops load full editorial page uninterrupted (`<= 2.5s LCP`), upgrade `#entrance` smoothly with `30fps` visual continuity, and exhibit zero scroll traps entering `Band 1`.
- **Verification Methods:** DevTools Network + Performance trace comparing eligible desktop vs mobile device emulation; manual visual scroll inspection across `#entrance -> #introduction`.
- **Risks:** Lenis smooth-scroll interacting unexpectedly with `MenuDrawer` lock or Band 6 carousel drag; mitigate by scoping Lenis pause hooks cleanly via a single scroll-lock API.
- **Decisions Requiring Owner Approval:** Approve R2/CDN frame asset URL migration (if evaluated beneficial) vs keeping static project media origin; confirm final `#entrance` cinematic handoff feel.

---

## Phase 10 — Production Launch, Indexing & Post-Launch Verification

- **Scope:** Promote verified `development` build to `main` (Vercel production + GitHub Pages action sync), remove `noindex, nofollow` tags in `src/app/layout.tsx`, configure `sitemap.xml`, `robots.txt`, OpenGraph/institutional JSON-LD (`EducationalOrganization` with verified address & founding date), and run live production smoke checks.
- **Files Affected:** `src/app/layout.tsx`, `src/app/sitemap.ts`, `src/app/robots.ts`, `main` branch release.
- **Dependencies:** Phase 9 owner sign-off.
- **Required Content / Assets:** Final canonical production domain (`Vercel` custom domain or confirmed host URL).
- **Implementation Approach:** Publish with clean HTTP cache headers (`public/media/editorial/*` & `public/media/cinematic/*` `immutable` max-age), verify canonical URL consistency (`no duplicate staging domain indexing`), and document baseline Core Web Vitals snapshot.
- **Acceptance Criteria:** `200 OK` across all routes on public URL, valid JSON-LD rich schema, clean Lighthouse production score (`>= 90` Performance / Accessibility / Best Practices / SEO), clean `robots.txt` + `sitemap.xml`.
- **Verification Methods:** Live `curl` header verification, Google Rich Results test / schema validator, live Playwright mobile & desktop verification.
- **Risks:** Deploying with leftover `noindex` metadata or broken `basePath` on alternate host; mitigate with an automated pre-release metadata check script in CI/verification.
- **Decisions Requiring Owner Approval:** Final public go-live domain confirmation and authorization to push `main`.
