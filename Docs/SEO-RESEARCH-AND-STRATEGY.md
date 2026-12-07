# MANJURMATI HIGH SCHOOL — INDEPENDENT TECHNICAL, PERFORMANCE & LOCAL SEO RESEARCH AND STRATEGY

**Date:** 2026-12-08  
**Scope:** Run 4 Technical Performance, Core Web Vitals, Technical SEO, and Local Search Strategy for **Manjurmati High School, Mahadev Ashram, Lohardaga, Jharkhand** (observed during presentation stage; public indexing remains intentionally disabled via `noindex`/`nofollow`).  
**Locations & Tool Assumptions:** Local Windows Chromium verification + public HTTP search/crawl queries (`2026-12-08`). No paid SEO tools were used; no search volumes, keyword difficulty scores, or traffic estimates are invented.

---

## 1. Authoritative Technical Sources Consulted

| Domain | Source Consulted | Key Verified Principle Applied to This Repository |
| --- | --- | --- |
| **Lighthouse & Lab Scoring** | Chrome Developers (`developer.chrome.com/docs/lighthouse/`) | Lighthouse 13 measures lab performance (`FCP 10%`, `Speed Index 10%`, `LCP 25%`, `TBT 30%`, `CLS 25%`). Mobile emulation uses throttled `1.6 Mbps` / `150ms RTT` and `4×` CPU slowdown; TBT is a lab proxy, **not** field INP. |
| **Core Web Vitals** | `web.dev/articles/vitals`, `optimize-lcp`, `optimize-cls`, `optimize-inp` | Good thresholds: `LCP <= 2.5s`, `CLS <= 0.1`, `INP <= 200ms`. Hero LCP `<img>` must never use `loading="lazy"`, should be directly discoverable in initial static HTML, carry explicit `width`/`height` + `fetchPriority="high"`, and avoid unconditional dual preloads for both mobile & desktop crops. |
| **SEO Fundamentals** | Google Search Central SEO Starter Guide & Developers Guide | Clean unique `<title>`, accurate `<meta description>`, descriptive `alt` text on HTML `<img>` elements, semantic headings, and crawlable `<a href>` links rendered in initial server/static HTML. |
| **Indexing & Blocking** | Google Search Central (`block-indexing`, `sitemaps/overview`) | Presentation staging must rely on `<meta name="robots" content="noindex, nofollow">` / `X-Robots-Tag` rather than blanket `robots.txt: Disallow: /` alone (since bots must crawl a page to observe `noindex`). XML sitemaps must list **only** canonical, HTTP 200, indexable URLs with verifiable real `lastmod` dates (never daily fake timestamps). |
| **Structured Data** | Google Search Central (`structured-data/organization`) & `schema.org/School` | Use specific `School` (`<= EducationalOrganization <= Organization`), `WebSite`, `WebPage`, and truthful `BreadcrumbList` in JSON-LD inside static HTML `<script type="application/ld+json">`. Only include verified facts matching visible page copy — never fabricate ratings, reviews, coordinates, or affiliations. |
| **Image SEO & Canonicalization** | Google Search Central (`google-images`, `consolidate-duplicate-urls`) | Descriptive filenames, real scene-accurate `alt` copy, standard `<img>`/`<picture>` markup, strict `<link rel="canonical">` once an official domain is confirmed, and zero cinematic frame indexing. |
| **Next.js 15 App Router** | Official Next.js 15 Metadata & `output: "export"` Docs | Native `generateMetadata`, `metadataBase`, build-time `sitemap.ts` / `robots.ts` (when exportable/conditional), and Server Components default so interactive UI stays confined to minimal Client Components. |
| **Hosting Platforms** | Vercel & GitHub Pages Docs | **Vercel** supports custom response headers (`Cache-Control`, `X-Robots-Tag`, `X-Content-Type-Options`, `Referrer-Policy`) and `301`/`308` redirects. **GitHub Pages** does **not** support custom HTTP headers (`_headers`/`vercel.json`), applies a fixed short default CDN TTL (`~10 minutes`), and publishes under `/Manjurmati-High/` sub-path via static `out/`. |

---

## 2. Independent Local Search & Entity Research (2026-12-08)

### 2.1 Existing Official School Domain & Public Search Footprint

Direct inspection of `https://manjurmatihighschool.com/` and public web search queries for `Manjurmati High School`, `Manjurmati High School Lohardaga`, `Manjurmati High School admission`, `Manjurmati High School contact`, `Schools in Lohardaga`, `High schools in Lohardaga`, `Schools in Senha`, `Atal Tinkering Lab Lohardaga`, and `मंजूरमती उच्च विद्यालय लोहरदगा` revealed the following verified facts and inconsistencies:

1. **Legacy Official Site (`https://manjurmatihighschool.com/`):**
   - Active legacy PHP website (`index.php`, `about.php`, `junior_section.php`, `atl_lab.php`, `science_lab.php`, `library.php`, `faculty.php`, `team.php`, `admission.php`, `gallery.php`, `video.php`, `contact.php`).
   - Severe technical SEO defects observed on the live homepage HTML: a `355`-character `<title>` (`"MANJURMATI HIGH SCHOOL MAHADEV ASHRAM LOHARDAGA - At Manjurmati High School, we believe in empowering students..."`), zero Open Graph tags (`og:* = 0`), zero JSON-LD structured data (`hasLdJson = false`), missing `<link rel="canonical">`, and Soft-404 catch-all behavior where `/robots.txt`, `/sitemap.xml`, and `/sitemap_index.xml` all return HTTP `200` with the HTML homepage document instead of plain text/XML.
   - Public phone (`+91-8340469822`, `+91-9304544100`), email (`mmhs66535@gmail.com`, `shivayashivi@gmail.com`), faculty names, and PIN `835302` / `P.O. Badla, Block & P.S. Senha` appear on third-party directories and/or legacy site markup.

2. **Public Directory & Institutional Inconsistencies Observed:**
   - **Establishment Year Conflict:** The painted signboard on the campus entrance gate (`entrance-gate.webp`) states **`स्थापित- 17.01.1971`** (*Established 17 January 1971*), whereas public aggregators (`schools.org.in`, `admissiontree.in`, `icbse.com`) list `1972`. We retain **17 January 1971** (matching direct photographic evidence and owner guidance).
   - **Block / Locality Conflict:** `schools.org.in` and `admissiontree.in` cite **P.O. Badla, Block & P.S. Senha, Lohardaga 835302** (`Mahadev Ashram` / `Mahadeotoli`), while a search summary referencing `justdial.com` mentions **Kisko, Lohardaga**. Until the school office gives exact written confirmation of postal PIN, block, and phone/email, public copy stays restricted to **`Mahadev Ashram, Lohardaga, Jharkhand, India`**.
   - **Medium & Affiliation Conflict:** Legacy site metadata claims English medium, whereas directory listings (`admissiontree.in` / `schools.org.in`) claim **Hindi medium** and **Jharkhand Academic Council (JAC)** affiliation for Classes 1–10 (plus **Bal Vidyavesham** junior wing and NITI Aayog **Atal Tinkering Lab** UID `881919766`). Per owner policy, medium, JAC board affiliation, UDISE code, and phone numbers remain **content-gated** until directly verified by the owner (`Docs/OWNER-CONTENT-PENDING.md`).
   - **Hindi Spelling Variants:** Physical campus signage establishes **`मंजूरमती उच्च विद्यालय`** (*Manjurmati Uchch Vidyalaya, Mahadev Ashram, Lohardaga*); directories and news (`Live Hindustan` ATL recognition) also use **`मंजूरमती हाई स्कूल`**.

3. **Local Competitor Landscape & Query Intent:**
   - Comparable schools appearing for Lohardaga secondary school searches include `Chunnilal High School, Lohardaga`, `Govt. Nadia Hindu High School, Lohardaga`, `Ursuline Convent Girls High School, Lohardaga`, `Govt. Girls High School, Lohardaga`, and `KGBV Kuru (ATL)` (per `lohardaga.nic.in` and district directory listings).
   - **Observed Information Gaps Across Local Competitors:** Most local school listings rely on thin third-party aggregator profiles (`schools.org.in`, `icbse.com`, `justdial.com`) with missing structured data, inconsistent addresses, slow PHP/WordPress pages, and poor mobile layout.
   - **Four Qualitative Search Intents:**
     1. *Navigational / Institutional Brand:* `Manjurmati High School`, `Manjurmati High School Lohardaga`, `मंजूरमती उच्च विद्यालय लोहरदगा` -> Expect authentic identity, founding date (`1971`), official location, and clear internal pathways.
     2. *Academic / Facility Verification:* `Manjurmati High School ATL lab`, `Atal Tinkering Lab Lohardaga` -> Expect authentic classrooms and NITI Aayog Atal Tinkering Lab photography and curriculum context.
     3. *Admissions & Prospective Parent Exploration:* `Manjurmati High School admission`, `High schools in Lohardaga` -> Expect clear co-educational day school overview, admissions process guidance, and campus environment.
     4. *Campus Visit & Directions:* `Manjurmati High School contact`, `Mahadev Ashram Lohardaga school` -> Expect unambiguous Mahadev Ashram, Lohardaga directions and verified office contact channel (when authorized).

---

## 3. Dual-Mode Architecture (`SITE_MODE=presentation` vs. `SITE_MODE=production`)

| Dimension | `presentation` (Default / Active for Run 4 Deploy) | `production` (Built & Locally Verified; Armed Only Upon Owner Approval) |
| --- | --- | --- |
| **HTML Robots Meta** | `noindex, nofollow, noimageindex, nocache` | `index, follow` (clean `max-image-preview:large, max-snippet:-1`) |
| **HTTP `X-Robots-Tag` (Vercel)** | `noindex, nofollow, noimageindex` | Omitted on public HTML routes |
| **Canonical URL** | Self-referential deployment URL or omitted staging canonical to avoid cross-domain conflicts | Confirmed official production origin (`NEXT_PUBLIC_SITE_URL`, e.g. `https://manjurmatihighschool.com`) |
| **`/robots.txt`** | `User-agent: *` / `Allow: /` (so crawlers see `noindex` reliably!) without `Sitemap:` reference | `User-agent: *` / `Allow: /` + `Sitemap: https://<official-domain>/sitemap.xml` |
| **`/sitemap.xml`** | Not submitted / staging mode disables sitemap emission | Includes exclusively the `6` verified canonical HTTP 200 HTML routes with explicit curated `lastmod` timestamps (no `404`, no cinematic frames) |
| **Structured Data JSON-LD** | Valid Schema.org `School`, `WebSite`, `WebPage`, `BreadcrumbList` using only verified properties (no unverified phone/email/PIN/UDISE) | Same verified graph bound to official canonical domain `@id` entities |
| **Safety Guard Against Accidental Indexing** | Vercel & GitHub Pages workflows explicitly pin `SITE_MODE="presentation"` and `EDITORIAL_ONLY_DEPLOY="true"` | Requires explicit owner sign-off, confirmed domain ownership, and deliberate release toggle |
