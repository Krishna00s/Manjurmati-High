# MANJURMATI HIGH SCHOOL — SEO LAUNCH & GOOGLE BUSINESS PROFILE CHECKLIST

**Status:** Presentation Stage (`SITE_MODE=presentation`, `noindex/nofollow` ENFORCED).  
**Rule:** Do **not** submit sitemaps, request Google indexing, alter `manjurmatihighschool.com`, or modify Google Business Profile without formal written authorization from school management.

---

## 1. Local Search & Google Business Profile Readiness Checklist (Read-Only Prep)

Verify consistency across **Official Website**, **Google Business Profile (GBP)**, **NITI Aayog AIM ATL Records**, and state/board directories before requesting public visibility:

- [ ] **Exact Official Name:** `Manjurmati High School` (consistent everywhere; record `मंजूरमती उच्च विद्यालय` Hindi signboard script as secondary official script, avoid `Manjur Mati` spacing splits).
- [ ] **Verified Physical Address & Map Pin:** Confirm exact Google Maps pin placement at Mahadev Ashram, Lohardaga and verify official postal block / post office / PIN (`P.O. Badla`, `Block & P.S. Senha`, `Lohardaga 835302`, Jharkhand) with school records before publishing full postal address.
- [ ] **Primary Category (GBP):** `High school` (or `School` / `Secondary school`). Do not attach commercial categories.
- [ ] **Verified Contact Details:** Confirm single authoritative office telephone number and official email address with Principal/Management (reconcile public discrepancies: `+91-7004299290`, `+91-8340469822`, `+91-9304544100`, `mmhs66535@gmail.com`).
- [ ] **Official Website Link (GBP):** Point GBP website field to the confirmed official canonical HTTPS domain (never `.vercel.app` or `github.io`).
- [ ] **Ownership & Verification:** Confirm whether school administration currently owns/controls the existing GBP listing on Google Maps (never create a duplicate pin).
- [ ] **Genuine Photography:** Upload clear campus gate, courtyard, and Atal Tinkering Lab exterior/classroom stills (avoid third-party stock photos or watermarks).

---

## 2. Owner-Required Editorial Facts for Future Indexable Copy (`Docs/OWNER-CONTENT-PENDING.md` Alignment)

Search visibility improves sustainably when genuine prospective parent questions are answered truthfully (never invented by AI):
- [ ] **Classes / Grades Offered:** Confirm exact grade span (e.g., primary/junior wing + secondary high school classes, and whether `Bal Vidyavesham` is a separate section/page).
- [ ] **Board Affiliation & Recognition Year:** Confirm JAC / Jharkhand board affiliation details and 17 January 1971 vs 1972 recognition distinction.
- [ ] **Medium of Instruction:** Resolve Hindi vs English medium discrepancy before publishing.
- [ ] **Admissions Timeline & Procedure:** Confirm academic session start, age criteria, and required documents.
- [ ] **Verified Principal Quote / Message & Official Emblem/Crest SVG/PNG (if available).**

---

## 3. Technical Pre-Launch Production Mode Switch (`SITE_MODE=production`)

Execute cleanly **only when authorized to launch publicly**:
1. Confirm official domain `NEXT_PUBLIC_SITE_URL` (`https://...`) and hosting platform (`vercel` vs static).
2. Set `SITE_MODE="production"` in production environment (keep preview/staging `.vercel.app` & GitHub Pages strictly in `presentation` mode).
3. Verify `/robots.txt` serves `Allow: /` and `Sitemap: <canonical>/sitemap.xml` cleanly (no accidental `noindex`).
4. Verify `/sitemap.xml` lists all `6` canonical HTTP `200` routes (`/` through `/contact`) with real last-modified dates and zero staging/cinematic URLs.
5. Verify Google Rich Results Test & Schema.org Validator pass on rendered production HTML (`School`, `WebSite`, `WebPage`, `BreadcrumbList` containing verified phone/email/PIN once authorized).
6. Submit sitemap in Google Search Console, implement legacy `.php` `301` redirects (`Docs/DOMAIN-MIGRATION-PLAN.md`), and monitor indexing coverage for 30 days.
