# Temporary GitHub Pages Deployment & Future Vercel Migration

## 1. Current Temporary Target
- **Repository:** `https://github.com/Krishna00s/Manjurmati-High`
- **Expected Public Preview URL:** `https://krishna00s.github.io/Manjurmati-High/`
- **GitHub Actions Workflow:** `.github/workflows/deploy-pages.yml` (deploys automatically from `main` via `actions/configure-pages@v5`, `actions/upload-pages-artifact@v3`, and `actions/deploy-pages@v4`).

---

## 2. How Environment-Dependent Configuration Works

All GitHub Pages-specific behavior is gated on `GITHUB_PAGES=true`:

| Setting | GitHub Pages (`GITHUB_PAGES=true`) | Vercel / Local Default (`GITHUB_PAGES` unset) |
|---|---|---|
| `output` | `"export"` (`out/` static directory) | Standard Next.js App Router build |
| `basePath` | `"/Manjurmati-High"` | `""` (root `/`) |
| `trailingSlash` | `true` | Next default (`false`) |
| `NEXT_PUBLIC_BASE_PATH` | `"/Manjurmati-High"` | `""` |
| `images.unoptimized` | `true` | `true` (static-compatible) |
| `.nojekyll` | Generated automatically at `out/.nojekyll` | Not needed |
| Dev Routes (`/dev/*`, `/api/dev/*`) | Excluded before `next build` by `scripts/build-pages.mjs` | Active locally in `next dev`; `404` outside dev |

Every runtime media path (`heroPoster`, `videoManifest`, `frameManifest` descriptors) uses `withBasePath` (`src/lib/site/paths.ts`) so images, manifests, videos, CSS, JS, and fonts resolve seamlessly under `/Manjurmati-High/` and revert automatically to `/` on Vercel with zero code refactoring.

---

## 3. Media Delivery, Byte-Range Gating & Fallback
- Only approved web-delivery assets are tracked and exported (`public/media/stills/entrance-gate.webp`, `public/media/cinematic-video/timeline2-premium-60fps.mp4` at `39.69 MB`, `timeline2-standard-30fps.mp4` at `23.09 MB`, and `manifest.json`).
- Raw `.mov` footage (`Docs/*.mov`), `.zip` archives (`Docs/*.zip`), `public/media/cinematic/` WebP frame sequences, and `verification-artifacts/` are excluded via `.gitignore` and omitted from `out/`.
- **Runtime Byte-Range Guard:** Before mounting a `<video src>` in `src/lib/cinematic/videoBenchmark.ts`, `runVideoAdaptiveProbe` (and `verifyVideoRangeSupport`) strictly asserts **HTTP `206 Partial Content`** on a bounded `512 KB` byte range. If approved assets are missing (`404`) or the host returns `200 OK` without byte-range slicing, the engine aborts cleanly and remains in **editorial fallback** with zero broken players.
- Mobile viewports (`< 768px`), coarse-pointer landscape phones, `prefers-reduced-motion: reduce`, `Save-Data`, and `2g`/`slow-2g` remain **editorial with zero cinematic media requests**.

---

## 4. Temporary `noindex` Guard
- `src/app/layout.tsx` currently emits `robots: { index: false, follow: false, nocache: true }` (`noindex, nofollow, nocache`) because GitHub Pages hosts a pre-launch development preview.

---

## 5. Future Vercel Migration Checklist (Zero Restructuring Required)
1. **Connect Repository to Vercel** using standard Next.js preset (`Framework Preset: Next.js`, **do NOT set `GITHUB_PAGES`**).
2. Vercel builds automatically without `output: "export"` and without `/Manjurmati-High` `basePath`, restoring `next.config.ts` `Cache-Control: immutable` headers on `/media/cinematic-video/*.mp4`.
3. **(Optional) Remove temporary SEO guard at launch:** Delete or conditionalize the `robots` `noindex` block in `src/app/layout.tsx` only when Phase 05 production launch is approved.
4. **(Optional) Disable GitHub Pages** in Repository Settings (`Settings -> Pages`) once custom domain / Vercel deployment goes live.
