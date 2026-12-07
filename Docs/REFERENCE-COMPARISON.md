# Winchester Homepage Investigation vs. Preliminary Reference Breakdown

**Reference Compared:** Live `https://www.winchestercollege.org/` DOM audit (`2026-12-07T09:53:45Z`) vs. ChatGPT's preliminary 11-item structural outline.

---

## 1. Side-by-Side Comparison Table

| # | ChatGPT Preliminary Architecture | Live Winchester DOM (`1440×900`) | Alignment Status | Supporting Live Observation |
| --- | --- | --- | --- | --- |
| 1 | Institutional philosophy and heritage | **Band 0:** Full-bleed Hero (`ORIGINAL THINKING / SINCE 1382`, `900px`) | **Agreement** | Full-bleed photograph with `85px` `lebeaunenew` philosophy headline and founding year (`H3`). |
| 2 | Brief institutional introduction | **Band 1:** Calluna Intro (`#f3f2f0`, `596px`) | **Agreement** | Two `55px` `Calluna` sentences (`30` total words) stating founding year (`1382`) and boarding/day span (`zero` clutter or CTAs). |
| 3 | Admissions pathways | **Band 2:** Admissions 3-Column Grid (`#ffffff`, `1016px`) | **Agreement** | Three equal `400×400` square photo cards (`11+`, `13+`, `16+`), 18–19w copy each + orange circle arrows. |
| 4 | Educational philosophy | **Band 3:** Asymmetric `A Winchester Education` (`#84a5d7`, `1386px`) | **Agreement** | Signature `#84a5d7` band with `3` staggered photos (`4:3` + two `1:1`s), italic Calluna subheading, `4` paragraphs highlighting `Div`. |
| 5 | Institutional editorial statement | **Band 4:** Quote Spotlight (`#ffffff`, `856px`) | **Partial Agreement (Visual detail omitted in outline)** | Live DOM includes a `256×216` portrait crop alongside the `65px` `Calluna` pull-quote carousel (`wp-block-acf-quote-carousel`). |
| 6 | School life and community | **Band 5:** Dark Ink Community Feature (`#172238`, `812px`) | **Agreement** | `"A home as well as a house"` (`600×600` square photo + `87` total body words across `3` paragraphs + `2` destination links). |
| 7 | Educational practices | **Band 6:** `Our ethos in practice` Portrait Carousel (`#f3f2f0`, `1009px`) | **Omission of Format in Preliminary List** | Live component is a horizontal swipe/arrow carousel (`9` portrait `2:3` cards, `395×593px`) of editorial essays (*Approach to Devices*, *AI in education*, *Free Enquiry*). |
| 8 | Extra-curricular activities | **Band 7:** Extra-curricular 3-Column Grid (`#d6cac6`, `1044px`) | **Agreement** | Warm stone (`#d6cac6`) 3-up `400×400` grid (`Music`, `Sport`, `The Arts`) mirroring Band 2 symmetry cleanly. |
| 9 | Student and alumni stories | **Band 8:** `Where original thinking leads` 4-Col Grid (`#ffffff`, `1034px`) | **Agreement** | Four equal `290×290` square portrait cards (`290px × 4`) with 13–19 word direct quotes and `"Read More"`. |
| 10 | Latest news | **Band 9:** `Latest News` Horizontal Feed (`#f3f2f0`, `834px`) | **Agreement** | `"Latest News"` (`40px`) + `"Discover more"` link + square (`296×300px`) date-prefixed cards (`DD.MM.YYYY Title`). |
| 11 | Institutional footer | **Footer (`1440×1275`, `#172238`)** | **Partial Agreement (Structural richness under-described)** | Not merely a link footer: opens with oversized `13+ Admissions` / `16+ Admissions` signposts, centered `110px` watermark `"MANNERS MAKYTH MAN"`, crest SVG, then 4 columns. |

---

## 2. Agreements, Omissions, Discrepancies & Unsupported Assumptions

### Agreements
- **Band Sequence 1:1 Confirmed:** ChatGPT's 11-item top-to-bottom sequence matches the exact live DOM order (`Band 0` through `Footer`). No sections were out of order.
- **Role Specialization Between Bands:** Band 1 establishes factual orientation (`0` links), Bands 2 and 7 serve as 3-up structured navigation gateways, Bands 3 and 5 carry long-form asymmetric editorial voice, and Bands 8 and 9 deliver social/institutional proof via concise quotes and chronological updates.

### Important Omissions in Preliminary List
1. **Header State & Navigation System:** Completely omitted from the 11-band page list. Winchester uses a **dual-state header** (`275px` transparent white-on-hero initially -> `106px` fixed `#f3f2f0` sticky bar on scroll), flanked left (`Admissions` + `13+ Open Events`) and right (`Contact`, `Search`, `Portals`), collapsing progressively below `1024px` (`left text hidden`) and `768px` (`only menu + phone remain`).
2. **Signature Surface Alternation System:** No Adjacent Bands Share Color. Specifically `#84a5d7` (Cornflower Blue, Band 3), `#172238` (Dark Ink, Band 5), and `#d6cac6` (Warm Stone, Band 7) intentionally punctuate the neutral `#f3f2f0` / `#ffffff` alternation.
3. **Band 6 Aspect & Carousel Mechanics:** Listed simply as "Educational practices", missing that it uses a distinct **tall vertical `2:3` card proportion (`395×593`)** inside a horizontal track with circular directional arrow controls (`#f05a24` accent circle).
4. **Ultrawide vs. Small Mobile Behaviour (`320px` & `1920–2560px`):** Grid breakpoints wait until `1024px` (`lg`) rather than splitting into `2` columns at `768px`; meanwhile at `320px` Winchester itself exhibits a heading/crest collision bug we must fix proactively.

### Discrepancies & Cautions for Manjurmati Adaptation
- **Do NOT Assume Video Hero on Live Default:** Despite CSS class `.video-page-hero` (`hero` wrapper), live anonymous first-paint on `2026-12-07` renders an `<img src="...webp">` with a slow CSS zoom (`@keyframes slowZoom`) behind cookie consent—not an auto-playing background video (`videoCount: 0`). For Manjurmati, rendering the primary `entrance-gate.webp` hero photograph by default and isolating the `Timeline 2` WebP scroll canvas as a conditional desktop enhancement guarantees reliable LCP (`<= 2.5s`) matching and improving upon Winchester (`2,796ms`).
- **Institutional Scope Warning:** Winchester's portal bar (`Pupil/Parent/Staff iSAMS`), Charity No., `"Full boarding"`, `"11+/13+/16+"`, and `"Manners Makyth Man"` are institution-specific. Manjurmati should mirror the **structural restraint and geometric composition**, never those British boarding categories.
- **Header Wordmark Scale Correction:** Winchester centers a large white `176×227px` crest inside a `275px` header above center-aligned hero text—causing crest/H1 overlap at `320px` and pushing hero text down on `390px`. For Manjurmati (and while emblem artwork is pending), a lighter `~64–88px` sticky/top bar + balanced vertical safe padding prevents collisions across all 13 viewports.

---

## 3. Recommended Corrections for Manjurmati Architecture
1. Mirror Winchester's **9-to-10-band visual pacing and alternating surfaces**, omitting bands whose institutional content does not yet exist safely behind verified content gates (specifically Bands 8 *Alumni Stories* and 9 *News* only publish once authentic consented photography and verified records exist—or are held out of production rollout until Phase 06 verification).
2. Keep tablet portrait (`768px–820px`) cleanly **single-column on large photographic card tracks** (matching Winchester's intentional whitespace parity) and switch 3-up/4-up grids cleanly at **`1024px`** while letting the Footer step to `4` columns at `768px`.
3. Replace Winchester's Typekit `Calluna` + custom `lebeaunenew` licensing dependency carefully in architecture review (`Docs/MANJURMATI-EDITORIAL-ARCHITECTURE.md` compares keeping `Libre Baskerville` + `Inter` vs self-hosted Google alternatives).
