# MANJURMATI HIGH SCHOOL — RUN 4: DEPLOYMENT & LIVE VERIFICATION REPORT

**Date:** 2026-12-08  
**Pre-Deploy Gate:** Verified `Docs/RUN-03-REFINEMENT-REPORT.md` (`PASS`, `60/60` checks) committed cleanly at `24017cc` on `development`.  
**Final Deployed Release Commit:** `707c7f5` (`main`) merged cleanly from `development` (`6492961`).

**Live Environments Status (Verified on Commit `707c7f5`):**
- **Vercel Production (`https://manjurmati-high.vercel.app/`): `VERIFIED LIVE — PASS`**
- **GitHub Pages Mirror (`https://krishna00s.github.io/Manjurmati-High/`): `VERIFIED LIVE — PASS`** *(Actions run `47909596299` succeeded cleanly after GitHub resolved its brief Actions startup outage.)*

---

## 1. Reversible Editorial-Only Deployment Filtering & Artifact Footprint

All source assets remain untouched in Git (`public/media/cinematic/` holds `4,453` frames totaling `701,468,352` bytes / `701.47 MB`). Explicit reversible filtering relies on:
- **`EDITORIAL_ONLY_DEPLOY` (`!== "false"` default):** Pinning `EDITORIAL_ONLY_DEPLOY="true"` in `.github/workflows/deploy-pages.yml` and `scripts/build-vercel.mjs` (plus `.vercelignore`) atomically stashes/excludes `public/media/cinematic/` during production exports. Reversing this requires setting `EDITORIAL_ONLY_DEPLOY=false` and removing `.vercelignore` exclusion lines.

### Measured Before vs. After Export Artifact Footprint (`out/`)

| Metric | Run 3 Baseline (`out/`) | Run 4 Final Editorial + Responsive AVIF (`out/`) | Delta |
| --- | --- | --- | --- |
| **Total Files** | `4,532` files | `167` files | `-4,365` files (`-96.32%`) |
| **Total Export Size** | `706,027,893` bytes (`706.03 MB` / `673.32 MiB`) | `8,189,398` bytes (`8.19 MB` / `7.81 MiB`) | **`-697.84 MB` (`-98.84%`)** |
| **Cinematic Media (`media/cinematic/`)** | `4,453` files (`701,468,352` bytes) | **`0` files (`0` bytes)** | `100%` excluded |
| **Font Files (`src/fonts/` -> static)** | `11` `.woff2` (`249,648` bytes) | `6` `.woff2` (`135,796` bytes) | `-45.6%` |
| **Editorial Photography + Responsive Variants** | `28` WebPs (`2,766,802` bytes) | `58` WebP (`3,648,000` B) + `58` AVIF (`1,526,928` B) | Responsive mobile & card AVIF |
| **JS Bundles** | `24` files (`878,583` bytes) | `27` files (`885,525` bytes) | `103 kB` shared first-load JS |
| **Largest Single File** | `frame_000549.webp` (`488,286` bytes) | `life-campus.webp` (`264,400` bytes / `258.2 KB`) | `-45.9%` |

---

## 2. Live Verification Matrix (`60/60` Browser Checks + `48` Live Lighthouse Audits)

Executed via Playwright (`scratch/verify_run4_live.mjs`) and Lighthouse `13.7.0` (`scratch/run_lighthouse_suite.mjs`) directly against both live origins on commit `707c7f5`:

| Check Category | Vercel (`manjurmati-high.vercel.app`) | GitHub Pages (`krishna00s.github.io/Manjurmati-High`) |
| --- | --- | --- |
| **Route & Viewport Matrix** (`6` routes × `5` viewports: `320`, `390`, `768`, `1440`, `1920`) | **`30/30` PASS** | **`30/30` PASS** |
| **Horizontal Overflows / Broken Images / Console & Page Errors** | `0` / `0` / `0` | `0` / `0` / `0` |
| **Cinematic Media Exclusion Check** (`/media/cinematic/1080p-30fps/manifest.json`) | HTTP **`404`** (`0` cinematic reqs) | HTTP **`404`** (`0` cinematic reqs) |
| **Presentation Indexing Guard (`noindex, nofollow`)** | HTML `<meta>` = `true` + HTTP `X-Robots-Tag: noindex, nofollow, noimageindex` | HTML `<meta>` = `true` (`X-Robots-Tag` unsupported on GH Pages) |
| **Editorial Image Cache Headers** | `public, max-age=2592000, stale-while-revalidate=86400` | `max-age=600` (fixed GH Pages CDN default) |
| **Live Interactions (Drawer, Carousel, Reload, Browser Back, Sticky Header, Mobile Accordion, 404)** | All **PASS** (`carouselScrolled: 435`, `notFoundStatus: 404`) | All **PASS** (`carouselScrolled: 435`, `notFoundStatus: 404`) |
| **Cold Desktop Playwright Lab (`1440×900`)** | `TTFB 59ms`, `LCP 404ms`, `CLS 0.0016`, `534 KB` | `TTFB 40ms`, `LCP 284ms`, `CLS 0`, `543 KB` |
| **Cold Mobile Slow-4G Playwright Lab (`390×844`)** | `TTFB 150ms`, `LCP 548ms`, `CLS 0.0011`, `391 KB` | `TTFB 150ms`, `LCP 516ms`, `CLS 0.0011`, `399 KB` |
| **Live Lighthouse (`24` runs/host)** | Desktop **`100/100/100`** / Mobile **`99–100 / 100 / 100`** | Desktop **`100/100/100`** / Mobile **`99–100 / 100 / 100`** |

Visual parity captures across `320×568`, `390×844`, and `1440×900` for both live hosts are stored under `Docs/run-04-verification/`, alongside raw Lighthouse JSON/HTML reports in `Docs/run-04-verification/lighthouse-baseline/`, `lighthouse-optimized/`, `lighthouse-production-seo-test/`, `lighthouse-live-vercel/`, and `lighthouse-live-ghpages/`.

---

## 3. Rollback & Cinematic Restoration Instructions

- **Instant Git/Hosting Rollback:** Revert `main` cleanly (`git revert -m 1 707c7f5`) or promote prior Run 3 deployment inside the Vercel Dashboard / re-run Pages build on prior commit (`a730750` or `2e4e98d`).
- **Restore Full Cinematic Experience (Future Phase 2):**
  1. Set `EDITORIAL_ONLY_DEPLOY=false` in GitHub Actions (`deploy-pages.yml`) and Vercel Environment Variables, and remove `public/media/cinematic` from `.vercelignore`.
  2. Re-enable cinematic canvas entry in `EditorialHero` cleanly once mobile bandwidth budget gating is approved.
- **Public Search Indexing Activation (`SITE_MODE=production`):** Follow [SEO-LAUNCH-CHECKLIST.md](file:///C:/Projects/Manjurmati%20High%20School/Docs/SEO-LAUNCH-CHECKLIST.md) and [DOMAIN-MIGRATION-PLAN.md](file:///C:/Projects/Manjurmati%20High%20School/Docs/DOMAIN-MIGRATION-PLAN.md) **only after explicit owner sign-off** and `manjurmatihighschool.com` cutover.
