# Temporary Photography Register — Run 10 Amendment

**Status:** Active (Temporary Representative Photography Deployed for Missing School Facilities & Sports)  
**Policy Rule:** No temporary photography is applied to principal portraits or alumni profiles (`Where Learn to Rise Leads`). All assets below are openly licensed Wikimedia Commons photographs downloaded locally and converted into AVIF and WebP variants with metadata stripped (`-map_metadata -1`) — never hotlinked.

Each asset displays a discreet public `<figcaption>` beneath the photograph clearly identifying it as a representative placeholder alongside required author/license credit.

---

## 1. Temporary Representative Assets

| Asset Filename (`/media/editorial/*.webp`) | Aspect & Sizes | Source URL & Author | Usage Licence | Website Section | Required Authentic Replacement Photograph |
|---|---|---|---|---|---|
| `temp-computer-lab.webp` (`+ -480/-720/-960.avif/.webp`) | `16:10` (`960×600`) | [SRMPS Computer Lab](https://commons.wikimedia.org/wiki/File:SRMPS_Computer_Lab.jpg) — Sanjaynegi (Own work) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | `/education#facilities` — **Computer Laboratory** | Manjurmati High School students working at computers inside the school Computer Laboratory |
| `temp-library.webp` (`+ -480/-720/-960.avif/.webp`) | `16:10` (`960×600`) | [Government Primary School, Kharwada Amona Bicholim Goa](https://commons.wikimedia.org/wiki/File:Government_Primary_School,Kharwada_Amona_Bicholim_Goa.jpg) — Saili Chodankar (Own work) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | `/education#facilities` — **Library** | Manjurmati High School students reading in the school library / reading room |
| `temp-auditorium.webp` (`+ -480/-720/-960.avif/.webp`) | `16:10` (`960×600`) | [Chau Dance at Techno India Group Public School, Ariadaha](https://commons.wikimedia.org/wiki/File:Chau_Dance_at_Techno_India_Group_Public_School,_Ariadaha.jpg) — Rahil2306 (Own work) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | `/education#facilities` — **Auditorium** | Students gathered in the Manjurmati High School auditorium for an assembly or cultural programme |
| `temp-kabaddi.webp` (`+ -480/-720/-960.avif/.webp`) | `1:1` (`960×960`) | [Students playing kabaddi](https://commons.wikimedia.org/wiki/File:Students_playing_kabaddi.jpg) — Pratikbuttepatil52 (Own work) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) | `/campus-life#sports` (`mainSquare`) — **Sports & Physical Education** | Manjurmati High School / Bal Vidyavesham students playing Kabaddi on the Bal Vidyavesham grounds |
| `temp-khokho.webp` (`+ -480/-720.avif/.webp`) | `4:3` (`720×540`) | [Kho Kho game at a Government school in Haryana, India](https://commons.wikimedia.org/wiki/File:Kho_Kho_game_at_a_Government_school_in_Haryana,_India.jpg) — Mester Jagels (Jasper van't Veen) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) | `/campus-life#sports` (`topLeft`) — **Sports & Physical Education** | Manjurmati High School / Bal Vidyavesham students playing Kho-Kho on the Bal Vidyavesham grounds |
| `temp-sports-training.webp` (`+ -480/-720.avif/.webp`) | `1:1` (`720×720`) | [Ijspatna002](https://commons.wikimedia.org/wiki/File:Ijspatna002.jpg) — Raihanwali (Own work) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) | `/campus-life#sports` (`topMid`) — **Sports & Physical Education** | Manjurmati students in physical training, athletics drill, or annual sports day formation |

---

## 2. Preserved Authentic Manjurmati Photographs (Unchanged)

- **Science Laboratory Experiments:** `/media/editorial/education-main.webp`, `/media/editorial/feature-charts-11.webp` (authenticated Manjurmati High School photography)
- **Atal Tinkering Laboratory Projects:** `/media/editorial/feature-robotics-11.webp`, `/media/editorial/education-top-mid.webp` (authenticated Manjurmati High School ATL workbench & irrigation prototype)
- **Morning Assemblies & Discipline:** `/media/editorial/life-campus.webp` (authenticated Manjurmati High School elevated morning prayer assembly)
- **Principal Portraits & Alumni Profiles:** `/media/editorial/mmhs-principal.webp`, `/media/editorial/balvid-principal.webp`, and the four `Where Learn to Rise Leads` entries (`Sumit Rai`, `Krishna Kumar Gupta`, `Akansha Kumari`, `Vishnu Kumar Gupta`) remain strictly authentic / crest-reserved with zero temporary substitutions.

---

## 3. Clean Swap Procedure (Zero Layout/Component Changes)

1. Generate replacement WebP + AVIF files for the matching slug (or add the authentic file to `public/media/editorial/` and register in `src/lib/media/variants.ts`).
2. Update `src`, `alt` in `src/content/school.ts`, and delete the `representativeCaption` property from that `EditorialImage` object.
3. No JSX, layout grid, or CSS changes are required.
