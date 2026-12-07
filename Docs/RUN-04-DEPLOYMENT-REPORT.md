# MANJURMATI HIGH SCHOOL — RUN 4: EDITORIAL DEPLOYMENT AND LIVE VERIFICATION REPORT

**Date:** 2026-12-08  
**Pre-Deploy Gate:** Verified `Docs/RUN-03-REFINEMENT-REPORT.md` (`PASS`, `60/60` checks) cleanly committed on `development` (`24017cc`) before touching deployment configuration.  
**Branches & Commits:**
- `development`: `24017cc` (Run 3 PASS) -> `35c7868` (Editorial-only deploy filter) -> `03f0836` (Workflow cleanup)
- `main`: `ae400a5` (Release Run 4 merge) -> `a730750` (Workflow retry merge)

**Deployment Status Summary:**
- **Vercel Production (`https://manjurmati-high.vercel.app/`): `VERIFIED LIVE — PASS`**
- **GitHub Pages (`https://krishna00s.github.io/Manjurmati-High/`): `BLOCKED BY GITHUB ACTIONS OUTAGE (LOCAL PAGES BUNDLE PASS)`**

---

## 1. Reversible Editorial-Only Deployment Optimization

All source assets — including both high-frame cinematic collections in `public/media/cinematic/` (`2,967` 60fps + `1,484` 30fps WebPs, `4,453` files, `701.47 MB`) and all `src/` cinematic modules — remain untouched in Git history and on disk.

### Mechanism & Reversibility
- **Explicit Environment Toggle:** Controlled via `EDITORIAL_ONLY_DEPLOY` (defaults to editorial-only `!== "false"` during this presentation release; pass `EDITORIAL_ONLY_DEPLOY=false` in GitHub Actions / Vercel Environment Variables to immediately restore the full cinematic asset bundle with zero source edits).
- **GitHub Pages (`scripts/build-pages.mjs` + `.github/workflows/deploy-pages.yml`):** When editorial-only mode is active, `scripts/build-pages.mjs` atomically stashes `public/media/cinematic` outside `public/` into `.pages-build-stash/cinematic-pages` during `next build` and restores it in a `finally` block (plus verifies `out/media/cinematic` does not exist in `out/`). `.github/workflows/deploy-pages.yml` sets `GITHUB_PAGES: "true"` and `EDITORIAL_ONLY_DEPLOY: "true"`.
- **Vercel (`vercel.json` + `.vercelignore` + `scripts/build-vercel.mjs` + `next.config.ts`):**
  - `.vercelignore` excludes `public/media/cinematic`, build caches, and heavy documentation media/archives from CLI uploads.
  - `vercel.json` specifies `buildCommand: "node scripts/build-vercel.mjs"` along with cache headers (`public, max-age=2592000, stale-while-revalidate=86400` for `/media/editorial/:path*` and `/media/stills/:path*`) and temporary staging headers (`X-Robots-Tag: noindex, nofollow, noimageindex`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`).
  - `scripts/build-vercel.mjs` cleanly stashes and restores `public/media/cinematic` for local verification builds, and removes `public/media/cinematic` inside Vercel's ephemeral build sandbox (`VERCEL === "1"`) before upload.
  - `next.config.ts` configures `outputFileTracingExcludes` against `./public/media/cinematic/**/*` when editorial-only mode is active, plus matching local `Cache-Control` headers.

### Measured Before vs. After Artifact Footprint (`out/` Static Export)

| Asset Category | Before Optimization | After Optimization (`editorial-only`) | Delta |
| --- | --- | --- | --- |
| **Total Files** | `4,532` files | `79` files | `-4,453` files (`-98.26%`) |
| **Total Size** | `706,027,893` bytes (`706.03 MB` / `673.32 MiB`) | `4,559,565` bytes (`4.56 MB` / `4.35 MiB`) | `-701.47 MB` (`-99.35%`) |
| **Cinematic Media (`media/cinematic/`)** | `4,453` files (`701,468,352` bytes) | `0` files (`0` bytes) | Excluded cleanly |
| **HTML (`8` files)** | `485,598` bytes | `485,598` bytes | Unchanged |
| **JavaScript (`24` files)** | `878,583` bytes | `878,583` bytes | Unchanged (`103 kB` shared first-load JS) |
| **CSS (`1` file)** | `51,539` bytes | `51,563` bytes | Static CSS |
| **Local Fonts (`11` `.woff2`)** | `249,648` bytes | `249,648` bytes | All local SIL OFL fonts intact |
| **Editorial Imagery (`28` WebPs)** | `2,766,802` bytes | `2,766,802` bytes | Unchanged |
| **Other Manifest/Static (`7` files)** | `127,371` bytes | `127,371` bytes | Includes `.nojekyll` |
| **Largest Single File** | `frame_000549.webp` (`488,286` bytes / `476.8 KB`) | `life-campus.webp` (`264,400` bytes / `258.2 KB`) | `-45.9%` |

---

## 2. Local Pre-Deployment Verification

Executed sequentially after final deployment script edits:
- `npm run typecheck`: **PASS** (exit `0`)
- `npm run lint`: **PASS** (exit `0`)
- `npm run build:pages`: **PASS** (exit `0`, `79` files, `4.56 MB`)
- `npm run build:vercel` (local stash/restore mode): **PASS** (exit `0`; verified all `4,453` cinematic files (`701,468,352` B) remained intact in `public/`)
- Local dual-server check (`http://127.0.0.1:3108` App Router + `http://127.0.0.1:3459/Manjurmati-High/` static export):
  - All `6` routes (`/`, `/heritage`, `/education`, `/campus-life`, `/admissions`, `/contact`) returned HTTP `200` on both servers with `<meta name="robots" content="noindex, nofollow, ...">` verified.
  - Editorial stills/images returned `Cache-Control: public, max-age=2592000, stale-while-revalidate=86400`.
  - `/Manjurmati-High/media/cinematic/1080p-30fps/manifest.json` returned HTTP `404`.

---

## 3. Live Verification Results

### 3.1 Vercel Production (`https://manjurmati-high.vercel.app/`) — **PASS**

Verified live via Chromium (`scratch/verify_run4_live.mjs --target=vercel`):

| Verification Area | Observed Live Result |
| --- | --- |
| **Route & Viewport Matrix** | **`30/30` PASS** (`6` routes × `5` viewports: `320×568`, `390×844`, `768×1024`, `1440×900`, `1920×1080`) |
| **Horizontal Overflows** | `0` |
| **Broken Images** | `0` (all eager & scroll-triggered lazy images loaded with `naturalWidth > 0`) |
| **Failed Requests / Console / Page Errors** | `0` (`failedRequests: []`, `consoleErrors: []`, `pageErrors: []`) |
| **Cinematic Frame Requests** | `0` (`cinematicLeaks: 0`) |
| **Cinematic Asset Exclusion Check** | `/media/cinematic/1080p-30fps/manifest.json` -> HTTP `404` |
| **Indexing Guard** | HTML `<meta name="robots">` (`noindex`, `nofollow`) = `true`; HTTP `X-Robots-Tag: noindex, nofollow, noimageindex` |
| **Editorial Asset Caching** | HTTP `200` with `Cache-Control: public, max-age=2592000, stale-while-revalidate=86400` |
| **Live Interactions & Custom 404** | Drawer navigation -> `/heritage` (`"History"`); `DiscoveryCarousel` `scrollLeft` `0 -> 435`; unknown route HTTP `404` |
| **Desktop Cold Unthrottled (`1440×900`, headless Chromium lab)** | `TTFB 42 ms`, `FCP 696 ms`, `LCP 696 ms`, `CLS 0`, `DOMContentLoaded 592 ms`, `Load 666 ms`, `33` requests, `977 KB` transferred (`JS 123 KB`, `Images 561 KB`, `Fonts 247 KB`) |
| **Mobile Cold Slow-4G (`390×844`, `1.6 Mbps / 150ms RTT`, headless Chromium lab)** | `TTFB 150 ms`, `FCP 1,392 ms`, `LCP 1,392 ms`, `CLS 0.0034`, `DOMContentLoaded 1,223 ms`, `Load 4,102 ms`, `26` requests, `743 KB` transferred (`JS 120 KB`, `Images 345 KB`, `Fonts 247 KB`) |

*Note:* The performance measurements above are clean-cache headless Chromium lab metrics (not real-world CrUX field data). Live captures are stored in `Docs/run-04-verification/`.

### 3.2 GitHub Pages (`https://krishna00s.github.io/Manjurmati-High/`) — **Blocked by GitHub Actions Service Outage**

- `main` (`ae400a5` and `a730750`) pushed cleanly to `https://github.com/Krishna00s/Manjurmati-High.git`.
- Workflow run `47900986796` (`ae400a5`) failed prior to runner execution (`conclusion: "startup_failure"`: *"An unexpected error has occurred and we've been automatically notified... request ID: E1AC:20C607:2D625:4707F:6B1708AD"*), and subsequent commit `a730750` has not yet been scheduled into `actions/runs`.
- Confirmed via `https://www.githubstatus.com/api/v2/status.json` & `/incidents/unresolved.json`: active GitHub platform incident **`"Disruption with GitHub Actions"`** (`impact: "critical"`, `"Partial System Outage"`, updated `2026-12-07T19:33:27Z`).
- Consequently, `https://krishna00s.github.io/Manjurmati-High/` is still serving the pre-Run 4 root tree (`/heritage/` `404`, old `manifest.json` `200`).
- **Action needed once GitHub resolves its Actions outage:** Open the **Actions -> Deploy Static Site to GitHub Pages** workflow on `Krishna00s/Manjurmati-High` and click **Run workflow (branch `main`)** (or re-run failed jobs), then re-run `node verify_run4_live.mjs --target=ghpages` to verify the live GitHub Pages URL cleanly.

---

## 4. Presentation Status & Safety

- Temporary `noindex, nofollow, noimageindex` protections remain enforced in both HTML `<meta>` and Vercel HTTP headers (`X-Robots-Tag`) until explicit owner approval for public indexing launch.
- Approved editorial presentation build is live on **`https://manjurmati-high.vercel.app/`** for the school review.
