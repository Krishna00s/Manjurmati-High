# Technical architecture
Use Next.js App Router, TypeScript strict mode, Tailwind CSS, GSAP/ScrollTrigger only for the cinematic enhancement. Prefer static generation and static-compatible architecture; verify hosting constraints before committing to export settings. No backend needed for Phase 01.
Suggested layout (adapt to existing repository):
- `src/app/`: routes, shared layout, metadata.
- `src/components/editorial/`: static presentation and fallback.
- `src/components/cinematic/`: client-only dynamically imported engine, canvas, overlay.
- `src/lib/cinematic/`: manifest validation, timeline mapping, benchmark, scheduler, cache, diagnostics.
- `src/content/`: typed shared institutional content and navigation.
- `public/media/`: approved stills and deployable assets or manifest references.
- `Docs/`: source archives and project reference documents; exclude large source archives from git.
One semantic HTML content model; render shared headings and accessible links outside canvas. Avoid duplicate visible content, duplicate IDs and conflicting accessibility trees. Canvas is decorative, aria-hidden; provide meaningful stills and equivalent editorial content. No essential text in canvas. Keep navigation usable before enhancement and on failure.
Start with editorial HTML and a lightweight poster. Use CSS and client media checks before importing cinematic code; all mobile widths use editorial presentation. Define phone/tablet boundary provisionally (e.g. 768px plus coarse-pointer/phone checks); test landscape phones and tablets, do not rely on UA alone. Reduced motion and Save-Data default to editorial. No hydration mismatch. Do not request frame assets or cinematic JS on mobile.
Use a single canonical normalized scroll progress and source time (manifest-driven `source_duration`, currently `49.45` seconds for `Timeline 2`); derive both quality frame indices from source time. ScrollTrigger updates target; requestAnimationFrame draws only when needed. Never autoplay the 49.45-second sequence or trap scrolling. Pinning must cleanly release; refresh on layout changes; preserve progress during quality changes. On route change abort requests, kill triggers, close bitmaps, release references and listeners.
Future routes (not authorized for implementation now): /education, /heritage, /school-life, /beyond-manjurmati, /people, /admissions, /contact, /bal-vidyavesham. Names provisional. Reserve navigation metadata without exposing dead links. Shared content and metadata must support future pages.
