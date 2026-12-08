# MANJURMATI HIGH SCHOOL — TECHNICAL SEO, METADATA, STRUCTURED DATA & ACCESSIBILITY AUDIT

**Date:** 2026-12-08  
**Verified Commit:** `6492961` (`development`) / `707c7f5` (`main`)  
**Tested Environments:**
1. Local Presentation Build (`SITE_MODE=presentation`, active default on Vercel & GitHub Pages)
2. Isolated Local Production Build (`SITE_MODE=production`, `NEXT_PUBLIC_SITE_URL=https://manjurmatihighschool.com`)
3. Live Production Deployments (`https://manjurmati-high.vercel.app/` & `https://krishna00s.github.io/Manjurmati-High/`)

---

## 1. Dual SEO Configuration Verification (`SITE_MODE=presentation` vs. `SITE_MODE=production`)

Implemented centrally in `src/lib/seo/config.ts`, `src/app/robots.ts`, `src/app/sitemap.ts`, and `src/components/seo/StructuredData.tsx`.

| Control | Presentation Mode (Active Live Default) | Production Mode (Tested Locally; Armed at Launch) |
| --- | --- | --- |
| `<meta name="robots">` | `noindex, nofollow, nocache` + `googlebot: noindex, nofollow, noimageindex` | `index, follow` (`max-image-preview: large, max-snippet: -1`) |
| HTTP `X-Robots-Tag` | `noindex, nofollow, noimageindex` (Vercel `vercel.json`) | Disabled for public HTML routes |
| `<link rel="canonical">` | Omitted (prevents cross-host staging canonicalization errors) | Exact official HTTPS domain canonical (`https://manjurmatihighschool.com/...`) |
| `/robots.txt` | `User-agent: *` / `Allow: /` (allows crawler discovery of `noindex`; omits `Sitemap:`) | `User-agent: *` / `Allow: /` + `Sitemap: https://manjurmatihighschool.com/sitemap.xml` |
| `/sitemap.xml` | Empty (`[]`) — not emitted or submitted | Lists all `6` canonical HTTP `200` routes (`/`..`/contact`) with curated `lastmod: 2026-12-08T00:00:00.000Z` |
| Deployment Lock | `.github/workflows/deploy-pages.yml` and `scripts/build-vercel.mjs` enforce `SITE_MODE="presentation"` unless explicitly overridden cleanly | Requires `SITE_MODE="production"` & confirmed `NEXT_PUBLIC_SITE_URL` |

---

## 2. Static HTML Metadata Verification (Observed Across All Six Routes)

Every route exports static Next.js App Router `metadata` rendered directly into initial server/exported HTML without client-side JS dependency:

| Route | Initial HTML `<title>` | Length | Canonical (`production` mode) | Open Graph & Twitter Image |
| --- | --- | --- | --- | --- |
| `/` | `Manjurmati High School, Lohardaga \| Since 1971` | `46` chars | `https://manjurmatihighschool.com` | `/media/stills/entrance-gate.webp` (`1920×1080`) |
| `/heritage` | `History & Heritage \| Manjurmati High School, Lohardaga` | `54` chars | `https://manjurmatihighschool.com/heritage` | `/media/editorial/banner-heritage.webp` (`1600×800`) |
| `/education` | `Education & Atal Tinkering Lab \| Manjurmati High School` | `55` chars | `https://manjurmatihighschool.com/education` | `/media/editorial/banner-education.webp` (`1600×800`) |
| `/campus-life` | `Campus Life \| Manjurmati High School, Lohardaga` | `48` chars | `https://manjurmatihighschool.com/campus-life` | `/media/editorial/banner-campus-life.webp` (`1600×800`) |
| `/admissions` | `Admissions \| Manjurmati High School, Lohardaga` | `47` chars | `https://manjurmatihighschool.com/admissions` | `/media/editorial/banner-admissions.webp` (`1600×800`) |
| `/contact` | `Contact & Visits \| Manjurmati High School, Lohardaga` | `53` chars | `https://manjurmatihighschool.com/contact` | `/media/editorial/banner-contact.webp` (`1600×800`) |

---

## 3. Structured Data (Schema.org JSON-LD) Audit

Each route embeds one server-rendered `<script type="application/ld+json">` `@graph`:
- **`School`** (`@type: "School"`, `name: "Manjurmati High School"`, `alternateName: "मंजूरमती उच्च विद्यालय, लोहरदगा"`, `foundingDate: "1971-01-17"`, `address: Mahadev Ashram, Lohardaga, JH, IN`)
- **`WebSite`** (`@type: "WebSite"`, `inLanguage: "en-IN"`, `publisher: #school`)
- **`WebPage`** (`@type: "WebPage"`, page-specific `name`, `description`, `isPartOf: #website`, `about: #school`)
- **`BreadcrumbList`** (`Home` -> route title on all `5` internal routes)

**Fabrication Check:** Zero invented coordinates, zero UDISE/board strings, zero fake telephone/email/PIN strings, zero fabricated review/rating schema. All entities reflect directly verified on-page content. *(Note: Local static JSON parse & schema structure verified cleanly; public Google Rich Results / Schema.org web validator checks remain deferred until public domain activation, and rich results are never promised.)*

---

## 4. Accessibility Audit (`axe-core` + Lighthouse)

### Baseline Issues Discovered & Resolved
1. **WCAG 1.4.3 / axe `color-contrast` (`96 -> 100`):** Footer background tonal motif `<p aria-hidden="true">` in `SiteFooter.tsx` (`#3c4559` over `#172239` = `1.65:1`) triggered a contrast failure. Replaced with an architectural inline `<svg aria-hidden="true" role="presentation">` typographic watermark preserving identical 16% white Cormorant Garamond visual styling.
2. **WCAG 2.5.3 / axe `label-content-name-mismatch` (`SiteHeader.tsx`):** Centered wordmark `<Link href="/">` used `aria-label="Manjurmati High School Home"` while enclosing visible text `"MANJURMATI HIGH SCHOOL MAHADEV ASHRAM · EST. 1971"`. Removed overriding `aria-label` on both initial and sticky header links and appended `<span className="sr-only"> — Home</span>`, aligning accessible name with visible label verbatim.

### Post-Fix Results (`axe-core` v4 + Lighthouse A11y)
- **`axe-core` Automated Scan:** `0` violations across all `6` routes (`/`, `/heritage`, `/education`, `/campus-life`, `/admissions`, `/contact`).
- **Lighthouse Accessibility Score:** **`100`** across all `36/36` optimized local presentation runs and all `12/12` isolated production SEO runs.
- **Manual / Interactive Checks Observed:** Skip link `#main-content`, drawer `Tab` focus trap & `Escape` dismissal, nested submenu `Back` focus management, reduced-motion `.hero-zoom-active` disablement, mobile `48×48` touch targets, `320px–2560px` zero horizontal overflow, and descriptive image `alt` text verified cleanly.

---

## 5. Technical SEO Lighthouse Score Comparison

| Configuration | Desktop SEO Score | Mobile SEO Score | Explaining Audit |
| --- | --- | --- | --- |
| **Baseline Presentation (`5c3ce97`)** | `63` | `63` | `is-crawlable: 0` (expected `noindex`), all other SEO audits passed (`meta-description`, link text, viewport, structured HTML) |
| **Optimized Presentation (`6492961`)** | `66` | `66` | `is-crawlable: 0` (expected intentional `noindex, nofollow` during presentation) — every other SEO audit passes |
| **Local Indexable Production (`SITE_MODE=production`)** | **`100`** (`6/6`) | **`100`** (`6/6`) | `is-crawlable: 1`, `robots.txt` valid, `canonical` valid, `meta-description` valid, HTML headings/links/alt `100/100` |
