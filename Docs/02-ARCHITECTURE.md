# Technical Architecture (Locked Phase 01)

Use Next.js App Router, React 19, TypeScript strict mode, Tailwind CSS v4, **Lenis** smooth desktop scrolling, and **GSAP / ScrollTrigger**. Architecture supports static-compatible builds (`output: "export"` under `GITHUB_PAGES=true` with `basePath: "/Manjurmati-High"`) cleanly alongside zero-config Vercel deployment (when `GITHUB_PAGES` is unset). No backend is required for Phase 01.

## Active Repository Layout
- `src/app/`: routes, root layout metadata (including temporary preview `noindex` guard), typography (`Libre Baskerville` & `Inter`), global styles.
- `src/components/editorial/`: semantic editorial fallback (`EditorialShell`, `SiteHeader`).
- `src/components/cinematic/`: client-only dynamically imported `CinematicGate`, `CinematicEngine` (`<canvas>` WebP renderer + `Skip Intro`), `CinematicLoader` (desktop-only `#F4F2ED`/`#172239`/`#405BAD`/`#B89B52` SVG architectural line + GSAP opening loader), and `DiagnosticsPanel` (development-only).
- `src/lib/cinematic/`: manifest validation (`manifest.ts`), desktop-only eligibility gates (`eligibility.ts`), startup probe (`benchmark.ts`), velocity/latency-aware scheduler with shot anchors (`scheduler.ts`), bounded decoded bitmap LRU & compressed blob cache (`cache.ts`), wire-transfer monitor (`wireTransfer.ts`), Lenis coordinator (`scrollController.ts`), and strict types (`types.ts`).
- `src/lib/site/paths.ts`: `withBasePath()` helper ensuring posters, manifests, and frame URLs resolve identically at `/` (Vercel / local) and `/Manjurmati-High/` (GitHub Pages).
- `src/content/`: typed institutional content and reserved navigation metadata (`school.ts`).
- `public/media/`: approved entrance still (`stills/entrance-gate.webp`) and both extracted `1080p` WebP frame collections (`cinematic/1080p-60fps/`, `cinematic/1080p-30fps/`).
- `Docs/`: source footage/archives (gitignored), governing specifications (`00`–`06`), deployment docs (`GITHUB-PAGES-DEPLOYMENT.md`), and historical R&D reports.

## Rendering & Accessibility Contract
- **Locked Cinematic Renderer:** Canvas-based independent WebP frame rendering ONLY (`ctx.imageSmoothingQuality = "high"`). Experimental video/codec renderers and comparison routes were audited in historical studies and removed from runtime.
- **One Semantic HTML Tree:** Render shared headings, accessible links, and `Skip Intro` controls outside `<canvas>`. `<canvas>` is decorative (`aria-hidden="true"`); never draw essential text inside `<canvas>`.
- **Editorial-First & Desktop-Only Zero-Request Rule:** Initial SSR/static HTML renders the lightweight entrance still (`entrance-gate.webp`). Before importing cinematic code or mounting the loader, `CinematicGate` checks `viewportWidth >= DESKTOP_MIN_WIDTH_PX` (`1024 CSS px`), `(pointer: fine)`, `(hover: hover)`, not `(pointer: coarse)`, `prefers-reduced-motion`, `Save-Data`, connection class, and `createImageBitmap`. Mobile, landscape phones, touch-first tablets, reduced-motion, and Save-Data devices stay on the independent editorial website with zero cinematic runtime, loader, or frame requests.
- **Desktop Loader & Scroll Coordination:** Eligible desktops show the `CinematicLoader` (`<= 5 MB` startup budget target `2–4 MB`, `5000 ms` readiness deadline, honest buffer count, `Continue Without Animation` skip control), reveal Frame `0` seamlessly on Canvas, and coordinate Lenis (`autoRaf: false`, `gsap.ticker`, `gsap.ticker.lagSmoothing(0)`, restrained `lerp: 0.14`, `syncTouch: false`) with `ScrollTrigger` (`scrub: true`, `pin: true`, `+4900px` track).
- **Lifecycle Cleanup:** Timeline progress maps strictly to `manifest.source_duration` (`49.45 s`). On `Skip Intro`, downgrade, or unmount, abort active fetches, kill ScrollTrigger pin, destroy Lenis cleanly, clear `ImageBitmap` references, and release focus to `#editorial-arrival`.
- **Reserved Future Routes (Phase 04+):** `/education`, `/heritage`, `/school-life`, `/beyond-manjurmati`, `/people`, `/admissions`, `/contact`, `/bal-vidyavesham`. Metadata reserved only; never expose dead links.
