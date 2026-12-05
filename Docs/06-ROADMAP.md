# Implementation Roadmap

## Phase 01 & Phase 01.1 — FINALIZED & LOCKED
- Established the editorial-first Next.js App Router shell, Tailwind design tokens (`Cobalt & Paper`), verified opening still (`public/media/stills/entrance-gate.webp`), and semantic navigation reservation.
- Integrated verified `Timeline 2.mov` (`49.45 s`, `1920×1080`, 12 shots) `1080p/60` (`2,967` WebP frames) and `1080p/30` (`1,484` WebP frames) collections.
- Audited image formats and experimental video alternatives (archived historically in `FIDELITY-INVESTIGATION-REPORT.md` and `VIDEO-RENDERING-FEASIBILITY.md`), removed experimental video renderers and dev workbenches, and locked **Canvas-based independent WebP frame rendering** paired with **Lenis** smooth desktop scrolling + **GSAP / ScrollTrigger** synchronization.
- Hardened `1024px` + fine-pointer + hover desktop eligibility (touch tablets/mobile strictly zero-request editorial), SVG/GSAP desktop loader (`5000 ms` readiness deadline, `<= 5 MB` startup budget with shot anchors), `24 MB` compressed Blob cache, directional anti-backward fallback, diagnostic wire accounting (`WireTransferMonitor`), synchronous session wire budgets (`62 MB` Premium / `48 MB` Standard), and Vercel / GitHub Pages static deployment (`GITHUB-PAGES-DEPLOYMENT.md`).
- **Gate Status:** Phase 01 is complete. Stop and await explicit owner instructions before beginning Phase 02.

## Phase 02 — Pending Owner Creative Direction
- Art direct exact per-shot typography, chapter transitions, opening line sketch/wash (if approved), caption placement, and color surfaces using verified frames from `Timeline 2.mov`.

## Phase 03 — Independent Mobile & Desktop Fallback Polish
- Refine mobile composition, editorial still gallery/story rhythm, landscape phone layouts, and non-cinematic desktop fallback accessibility.

## Phase 04 — Verified Institutional Pages
- Build verified pages (`/education`, `/heritage`, `/school-life`, `/beyond-manjurmati`, `/people`, `/admissions`, `/contact`) once school administration approves copy and consents. Reserve `/bal-vidyavesham` for post-launch follow-up.

## Phase 05 — Launch Engineering & Vercel / Production Hosting
- Final cross-device accessibility/performance audit, migrate or configure production Vercel / CDN hosting (`GITHUB_PAGES` unset), enable canonical indexing (remove temporary `noindex`), and deploy upon explicit authorization.
