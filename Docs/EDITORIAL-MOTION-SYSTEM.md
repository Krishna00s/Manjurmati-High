# MANJURMATI HIGH SCHOOL — EDITORIAL MOTION SYSTEM (RUN 06)

## 1. Design Philosophy
Motion follows Winchester College's editorial composure: elements enter with calm architectural assurance as the visitor progresses down the page, never bouncing, flashing, hijacking native scroll, or outshining photographs and institutional writing.

---

## 2. Fail-Open Progressive Enhancement Architecture
1. **Zero Heavy Motion Libraries:** No GSAP, no Lenis, no Framer Motion, no `requestAnimationFrame` loops, and no continuous JS scroll listeners exist anywhere on editorial routes. All UI components remain Server Components except isolated existing controls (`SiteHeader`, `DiscoveryCarousel`, `SiteFooter`) and a single route-level `EditorialMotionObserver`.
2. **Synchronous Bootstrap (`layout.tsx`):** Before body content parses, an inline `< 0.4 KB` guard checks `!(prefers-reduced-motion: reduce)` and `"IntersectionObserver" in window`. Only when both hold does `<html data-editorial-motion="ready">` activate.
3. **Fail-Safe Guarantees:**
   - **JavaScript disabled / slow / failed hydration:** `data-editorial-motion` is unset (or reset by the `2000ms` bootstrap failsafe), so every SSR heading, paragraph, and photograph renders immediately at `opacity: 1; transform: none`.
   - **Reduced motion (`prefers-reduced-motion: reduce`):** CSS overrides force `opacity: 1`, `transform: none`, `animation: none`, and `transition: none`.
   - **Direct route / anchor / Back-Forward navigation:** On mount and `hashchange`, the observer immediately reveals any target already inside or above the viewport (`rect.top < window.innerHeight * 0.94`) and listens to `focusin` so keyboard navigation never lands on an invisible control.
4. **Static Image & LCP Protection:** Hero photographs (`<EditorialPicture variant="hero" priority />`) never fade from `opacity: 0` and do not run infinite scale/zoom keyframes.

---

## 3. Timing, Easing & Distance Specification

All editorial transitions share one unified deceleration curve: **`cubic-bezier(0.22, 1, 0.36, 1)`**.

### 3.1 Homepage Hero Exclusive Sequence
- **Hero Photograph:** Immediate (`opacity: 1`, static full-bleed anchor).
- **Institutional Crest:** Gentle fade & rise `10px -> 0`, `1150ms`, delay `0ms`.
- **School Name (`MANJURMATI / HIGH SCHOOL`):** Gentle fade & rise `12px -> 0`, `1150ms`, delay `100ms`.
- **Headline (`LEARN TO RISE`) — Exclusive Word-by-Word Masked Reveal:**  
  Single semantic `<h1>` split into three baseline overflow-clipping word masks emerging vertically (`translate3d(0, 108%, 0) -> 0`, keeping `opacity: 1` for instant raster paint & zero LCP penalty):
  - `LEARN`: `1300ms`, delay `80ms`
  - `TO`: `1300ms`, delay `270ms`
  - `RISE`: `1300ms`, delay `460ms`
- **Founding Year (`SINCE 1971`):** Single upward entrance `16px -> 0`, `1100ms`, delay `620ms`.

### 3.2 Editorial Scroll Reveals (All 6 Routes)
Word-by-word animation is strictly disallowed outside `#entrance`. Every content group enters once as a coherent unit via `[data-editorial-reveal]` observed by a single shared `IntersectionObserver` (`rootMargin: "0px 0px -3% 0px"`, `threshold: 0.04`):

| Role Token | Usage | Mobile Distance (`<768px`) | Desktop Distance (`>=768px`) | Duration | Easing |
| --- | --- | ---: | ---: | ---: | --- |
| `heading` | Section `<h2>`, Internal Hero `<h1>` | `16px` | `26px` | `1300ms` | `cubic-bezier(0.22, 1, 0.36, 1)` |
| `block` | Editorial paragraphs, copy groups, grids | `18px` | `30px` | `1500ms` | `cubic-bezier(0.22, 1, 0.36, 1)` |
| `photo` | Photographic frames & collage images | `18px` | `28px` | `1500ms` | `cubic-bezier(0.22, 1, 0.36, 1)` |
| `caption` | Restrained captions & secondary action links | `10px` | `14px` | `1000ms` | `cubic-bezier(0.22, 1, 0.36, 1)` |

---

## 4. Boundaries & Excluded Elements
- Navigation bar controls remain immediately interactive on arrival (`250–350ms` sticky & drawer transitions preserved).
- Individual words inside body prose and internal page headings are never split or animated per word.
- Individual footer links, contact record rows, and inline links are not micro-animated.
- Both preserved cinematic frame collections (`public/media/cinematic/`) remain dormant and excluded from editorial deployment artifacts.
