# Temporary Photography Register — Run 10 Amendment (Updated Post-Upload)

**Status:** Active for Remaining Unphotographed Rooms (`Computer Laboratory`, `Library`, `Auditorium`)  
**Resolved by Owner Uploads:** **Sports & Physical Education** (`/campus-life#sports`) and extended **Science Laboratory / Campus Architecture** sections now use 100% authentic Manjurmati High School photographs supplied by the project owner — all temporary sports placeholders (`temp-kabaddi`, `temp-khokho`, `temp-sports-training`) have been retired from the codebase and `public/media/editorial/`.

All remaining temporary assets below are openly licensed Wikimedia Commons photographs downloaded locally and converted into AVIF and WebP variants with metadata stripped (`-map_metadata -1`) — never hotlinked. Each displays a discreet public `<figcaption>` beneath the photograph clearly identifying it as a representative placeholder alongside required author/license credit.

---

## 1. Active Temporary Representative Assets

| Asset Filename (`/media/editorial/*.webp`) | Aspect & Sizes | Source URL & Author | Usage Licence | Website Section | Required Authentic Replacement Photograph |
|---|---|---|---|---|---|
| `temp-computer-lab.webp` (`+ -480/-720/-960.avif/.webp`) | `16:10` (`960×600`) | [SRMPS Computer Lab](https://commons.wikimedia.org/wiki/File:SRMPS_Computer_Lab.jpg) — Sanjaynegi (Own work) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | `/education#facilities` — **Computer Laboratory** | Manjurmati High School students working at computers inside the school Computer Laboratory |
| `temp-library.webp` (`+ -480/-720/-960.avif/.webp`) | `16:10` (`960×600`) | [Government Primary School, Kharwada Amona Bicholim Goa](https://commons.wikimedia.org/wiki/File:Government_Primary_School,Kharwada_Amona_Bicholim_Goa.jpg) — Saili Chodankar (Own work) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | `/education#facilities` — **Library** | Manjurmati High School students reading in the school library / reading room |
| `temp-auditorium.webp` (`+ -480/-720/-960.avif/.webp`) | `16:10` (`960×600`) | [Chau Dance at Techno India Group Public School, Ariadaha](https://commons.wikimedia.org/wiki/File:Chau_Dance_at_Techno_India_Group_Public_School,_Ariadaha.jpg) — Rahil2306 (Own work) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | `/education#facilities` — **Auditorium** | Students gathered in the Manjurmati High School auditorium for an assembly or cultural programme |

---

## 2. Newly Integrated Authentic Owner Photographs (Dec 2026)

- `/campus-life#sports` (`Beyond the Classroom, Onto the Field`):
  - `sports-boys-squad-43.webp` (student athletes outdoors on competition day)
  - `sports-kabaddi-arena-11.webp` (indoor Khelo Jharkhand Kabaddi court competition)
  - `sports-kabaddi-squad-11.webp` (Manjurmati Kabaddi squad with teachers/coaches)
- `/education#facilities` (`Science Laboratory`): `lab-bench-facility.webp`
- `/education#language-sections`: `campus-portico-11.webp`
- `/education#practical-inquiry`: `lab-optics-girls-43.webp`, `lab-chemistry-11.webp`
- `/#education` (`educationFeature.topLeft`): `lab-teacher-tubes-43.webp`
- `/campus-life` (`communityFeature` & `groundsFeature.topMid`): `lab-experiment-group-11.webp`, `lab-microscope-group-11.webp`
- `/heritage` (`buildingFeature.mainSquare`): `campus-wings-11.webp`
- `/bal-vidyavesham#years-ahead`: `lab-telescopes-11.webp`
- `relatedDestinations.education`: `lab-overview-11.webp`

*(Excluded: lower-resolution duplicate indoor screenshot `#1` and screenshot `#14` bearing a third-party `AI-generated content` phone watermark.)*

---

## 3. Clean Swap Procedure for Remaining 3 Temporary Assets

1. Generate replacement WebP + AVIF files for the matching slug and register in `src/lib/media/variants.ts`.
2. Update `src` and `alt` in `src/content/school.ts`, and delete `representativeCaption` from that `EditorialImage` object.
3. No JSX, layout grid, or CSS changes are required.
