# Temporary GitHub Pages Deployment & Future Vercel Migration

## 1. Current Temporary Target
- **Repository:** `https://github.com/Krishna00s/Manjurmati-High`
- **Expected Public Preview URL:** `https://krishna00s.github.io/Manjurmati-High/`
- **GitHub Actions Workflow:** `.github/workflows/deploy-pages.yml` (runs `typecheck`, `lint`, `npm run build:pages`, uploads `out/`, and deploys via `actions/deploy-pages@v4`).

---

## 2. Environment-Dependent Static Export vs. Vercel

All GitHub Pages-specific behavior is gated strictly on `GITHUB_PAGES=true`:

| Setting | GitHub Pages (`GITHUB_PAGES=true`) | Vercel / Local Default (`GITHUB_PAGES` unset) |
|---|---|---|
| `output` | `"export"` (`out/` static bundle) | Standard Next.js App Router build |
| `basePath` | `"/Manjurmati-High"` | `""` (root `/`) |
| `trailingSlash` | `true` | Next default (`false`) |
| `NEXT_PUBLIC_BASE_PATH` | `"/Manjurmati-High"` | `""` |
| `images.unoptimized` | `true` | `true` (static-compatible) |
| `.nojekyll` | Written automatically (`out/.nojekyll`) | Not needed |
| Search Indexing | `noindex, nofollow, nocache` (temporary) | Same until Phase 05 launch approval |

All runtime media references (`heroPoster`, `TIER_DESCRIPTORS`) pass through `withBasePath()` (`src/lib/site/paths.ts`) so posters, manifests, WebP frames, CSS, JS, and fonts resolve seamlessly under `/Manjurmati-High/` and return to `/` on Vercel with zero code restructuring.

---

## 3. Published Media Bundle & GitHub Limits
- **Included production assets in Git & `out/`:**
  - `public/media/stills/entrance-gate.webp` (`0.26 MB`)
  - `public/media/cinematic/1080p-60fps/` (`2,967` WebP frames + `manifest.json` = `404.68 MB` decimal / `385.94 MiB`)
  - `public/media/cinematic/1080p-30fps/` (`1,484` WebP frames + `manifest.json` = `296.79 MB` decimal / `283.03 MiB`)
  - **Total exported bundle:** `~702 MB` (`~670 MiB`), which sits cleanly under GitHub Pages' `1 GB` (`1,073,741,824` byte) published site ceiling, with max single frame `< 500 KB` (`<< 100 MB` Git file ceiling).
- **Excluded assets:** `Docs/*.mov`, `Docs/*.zip`, `verification-artifacts/`, experimental video files, and dev routes are excluded via `.gitignore` and verified absent from `out/` by `scripts/build-pages.mjs`.
- **Fallback Safety:** Mobile viewports, reduced-motion, `Save-Data`, slow networks, unavailable assets, and budget-exceeded sessions fall back cleanly to the editorial still + content experience with zero broken canvas/frame loops.

---

## 4. Future Vercel Migration Checklist (Zero Restructuring Required)
1. **Connect Repository to Vercel** using standard Next.js preset (**do NOT set `GITHUB_PAGES`**).
2. Vercel automatically builds without `output: "export"` or `/Manjurmati-High` `basePath` and enables `next.config.ts` `Cache-Control: immutable` headers on `/media/cinematic/:path*`.
3. Evaluate external object storage / CDN hosting for the `~702 MB` WebP sequence sets in Phase 05.
4. Remove the temporary `robots` `noindex` block in `src/app/layout.tsx` only upon explicit Phase 05 launch sign-off.
