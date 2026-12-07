# MANJURMATI HIGH SCHOOL — OFFICIAL DOMAIN & MIGRATION PLAN

**Purpose:** Document observed assets on `https://manjurmatihighschool.com/`, compare staging environments (`manjurmati-high.vercel.app`, `krishna00s.github.io/Manjurmati-High`), and define a safe zero-loss migration procedure when school leadership authorizes public launch.  
**Important Restriction:** Zero DNS, registrar, redirect, or content changes are performed on `https://manjurmatihighschool.com/` during this Run 4 presentation release.

---

## 1. Observed Current Domain Inventory

| Environment | Observed Live State (`2026-12-08`) | Key Technical Observations |
| --- | --- | --- |
| **Legacy Official Site:** `https://manjurmatihighschool.com/` | Active custom PHP application | `355`-char `<title>`, zero `og:*` tags, zero JSON-LD, missing `<link rel="canonical">`, Soft-404 catch-all returning full HTML `200` on `/robots.txt`, `/sitemap.xml`, `/sitemap_index.xml`. Navigation URLs: `index.php`, `about.php`, `junior_section.php`, `atl_lab.php`, `science_lab.php`, `library.php`, `faculty.php`, `team.php`, `admission.php`, `gallery.php`, `video.php`, `contact.php`. |
| **Staging Primary (Vercel):** `https://manjurmati-high.vercel.app/` | Active Next.js 15 App Router presentation build | Editorial-only assets; custom HTTP headers (`X-Robots-Tag: noindex, nofollow`, `Cache-Control`) active. Must remain non-indexed staging preview even after launch. |
| **Staging Mirror (GitHub Pages):** `https://krishna00s.github.io/Manjurmati-High/` | Static Next.js export under `/Manjurmati-High` basePath | No custom HTTP response header support; serves static HTML with `<meta name="robots" content="noindex, nofollow">`. Cannot serve as canonical school domain. |

---

## 2. Canonical Domain Decision & HTTPS Consistency

- **Candidate Canonical Host (Pending Confirmation):** Either `https://manjurmatihighschool.com/` (apex) or `https://www.manjurmatihighschool.com/` — select **one** single variant based on current backlinks and registrar Apex/ALIAS support, enforcing `HTTPS` everywhere and permanent `301`/`308` redirects from the alternate variant.
- **Unconfirmed Until Written Approval:** Neither `.vercel.app` nor `github.io` should ever be linked cleanly as the permanent `canonical` for search engines once the official domain goes live.

---

## 3. Legacy-to-New Permanent Redirect Map (`301` / `308`)

Implemented in `next.config.ts` / `vercel.json` **only when cutover to the official domain is approved** (requires DNS/hosting access to `manjurmatihighschool.com` and owner review of legacy routes):

| Legacy URL (`manjurmatihighschool.com`) | Destination Route | Rationale & Equity Preservation |
| --- | --- | --- |
| `/index.php` | `/` | Consolidate home duplicates to apex `/` |
| `/about.php` | `/heritage` | Institutional story & background match |
| `/atl_lab.php` | `/education#atl` *(or `/education`)* | Preserve Atal Tinkering Lab authority & links |
| `/science_lab.php` | `/education` | Academic laboratories & demonstrations |
| `/library.php` | `/education` | Until dedicated library page/content approved |
| `/admission.php` | `/admissions` | Direct parent admissions intent match |
| `/contact.php` | `/contact` | Location, directions, and office enquiries |
| `/gallery.php`, `/video.php` | `/campus-life` | Campus visual overview |
| `/junior_section.php`, `/faculty.php`, `/team.php` | `/education` *(or keep deferred until approved)* | Route safely with `301` so no crawled URLs become `404` |

---

## 4. Safe Cutover Sequence (Future Production Launch)

1. **Owner & Principal Approvals:** Confirm canonical domain choice (apex vs `www`), confirm verified phone/email/PIN/board/affiliation text, inspect domain registrar & DNS TTL (lower DNS TTL to `300s` 48 hours beforehand).
2. **Switch Deployment Config:** Set `SITE_MODE="production"` and `NEXT_PUBLIC_SITE_URL="https://<confirmed-domain>"` in production deployment environment (keep staging `.vercel.app` preview branches explicitly pinned to `noindex`).
3. **Verify Pre-Cutover:** Confirm `/robots.txt` (`Allow: /` + `Sitemap: https://<confirmed-domain>/sitemap.xml`), `/sitemap.xml` (only canonical HTTP `200` URLs), zero `noindex` headers/meta on official domain, and working `301` rules for `.php` legacy URLs.
4. **Search Console & Post-Cutover Monitoring (First 30 Days):**
   - Verify domain property in Google Search Console (DNS TXT record).
   - Submit `https://<confirmed-domain>/sitemap.xml` and request indexing for `/`.
   - Monitor Search Console *Coverage / Pages*, *404 / Soft-404* errors (confirm `robots.txt` and old `.php` paths resolve cleanly), *Core Web Vitals* field CrUX accumulation, and legacy `.php` de-indexing -> new clean URL canonical replacement.
5. **Decommission / Noindex Old Staging:** Ensure `.vercel.app` deployment URLs never outrank the official domain (`X-Robots-Tag: noindex` stays enforced on `.vercel.app` via Vercel system header / header rules).
