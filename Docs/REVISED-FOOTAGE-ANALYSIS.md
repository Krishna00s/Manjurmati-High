# Revised Source Footage Analysis — `Timeline 2.mov`

**Status:** Technical & visual footage inspection complete; narrative chapters, typography placements, and transitions are intentionally **not** finalized here and await owner review.  
**Source File:** `Docs/Timeline 2.mov`  
**Contact Sheet:** ![Timeline 2 Timestamped Contact Sheet](./timeline2-contact-sheet.png)

---

## 1. Source Video Properties & Comparison

| Property | Previous (`Docs/Timeline 1.mov`) | Revised (`Docs/Timeline 2.mov`) |
|---|---|---|
| File size (bytes) | 455,992,364 (455.99 MB decimal) | 501,531,487 (501.53 MB decimal / 478.30 MiB) |
| SHA-256 | `54b65e97029f588ac11a1745d83db5cc91849efff5419be99b562a7dcc9c7edf` | `9a262f18cd0c22f80d461c9041f0081f75670a5b3c92d37536516eb47b39bbd6` |
| Codec / Profile | H.264 / AVC Main L5.0 (`avc1`) | H.264 / AVC Main L5.0 (`avc1`) |
| Encoder | Blackmagic Design DaVinci Resolve | Blackmagic Design DaVinci Resolve |
| Resolution / Aspect | `1920x1080`, `SAR 1:1`, `DAR 16:9` | `1920x1080`, `SAR 1:1`, `DAR 16:9` |
| Pixel Format / Color | `yuv420p`, `bt709`, progressive (`unknown` range) | `yuv420p`, `bt709`, progressive (`unknown` range) |
| Native Frame Rate | `60/1` FPS (`r_frame_rate` & `avg_frame_rate`) | `60/1` FPS (`r_frame_rate` & `avg_frame_rate`) |
| Duration | `42.050000` s | `49.450000` s (`+7.40` s) |
| Exact Frame Count (60 FPS) | `2,523` (`0`–`2522`) | `2,967` (`0`–`2966`, `+444` frames) |
| Exact Frame Count (30 FPS, stride 2) | `1,262` (`0`–`1261`, last source `2522`) | `1,484` (`0`–`1483`, last source `2966`) |
| Video Stream Bitrate | 84,442,781 bps | 78,828,013 bps |
| Full-Stream Decode Check | Passed | Passed (`ffmpeg -v error -i ... -f null -` exit `0`) |

---

## 2. Shot Boundaries, Transitions & Visual Notes

All 11 cut boundaries detected via FFmpeg `scdet` (`score 9.82–18.98`) and visually verified across extracted frames are **single-frame hard cuts**; `blackdetect` recorded zero fades to black and zero multi-frame dissolves were observed.

| Shot | Source Frames (inclusive) | Time Start–End (s) | Duration (s) | Transition In | Subject & Camera Movement | Lighting / Colour (`YAVG` / `SATAVG`) | Negative Space / Composition Notes |
|---|---|---|---|---|---|---|---|
| 1 | `0–539` | `0.0000–9.0000` | 9.00 | Start of edit | Cobalt-and-brass entrance gate; forward push-in; gate doors begin parting around `~5.0s` (`f300`), revealing courtyard depth | Daylight exterior; highest saturation (`YAVG 106.6`, `SATAVG 21.8`) | Centered gate panels/sky early (`0–240`); avoid covering signboard at top center or gate opening after `~5s` |
| 2 | `540–705` | `9.0000–11.7667` | 2.77 | Hard cut (`scdet 14.28`) | Academic achievement board (`2025–26` Madhyamik results, student portraits & names); steady hold / subtle push | Bright daylight (`YAVG 118.1`, `SATAVG 18.4`) | Board fills frame with portraits and Hindi text; **no** suitable negative space for overlays |
| 3 | `706–841` | `11.7667–14.0333` | 2.27 | Hard cut (`scdet 14.82`) | Ground-floor shaded corridor; forward dolly with sunlit courtyard on left and sage/white wall + window grilles on right | Shaded interior/exterior contrast (`YAVG 109.6`, `SATAVG 11.8`) | Smooth dark polished floor (bottom center) and shaded upper ceiling perspective |
| 4 | `842–1131` | `14.0333–18.8667` | 4.83 | Hard cut (`scdet 15.22`) | Interior sage wall & circular iron grille panning rightward onto exterior trees and blue-trimmed block (`scdet` shows periodic 4-frame step cadence `14.17s–18.63s`) | Cool wall-to-daylight shift (`YAVG 114.3`, `SATAVG 11.5`) | Smooth left plaster/sage wall in early frames (`f0857`); quiet grey parapet foreground later (`f0986`) |
| 5 | `1132–1269` | `18.8667–21.1667` | 2.30 | Hard cut (`scdet 14.36`) | Exterior **Atal Tinkering Labs** black-and-gold plaque (`ATAL MANJURMATI HIGH SCHOOL, MAHADEV ASHRAM, LOHARDAGA`); near-static hold | Even shaded daylight (`YAVG 100.3`, `SATAVG 10.9`) | Dense plaque text fills frame; avoid typography over plaque |
| 6 | `1270–1436` | `21.1667–23.9500` | 2.78 | Hard cut (`scdet 18.98`) | Student working models (`Water Irrigation System` bed and road/solar bridge display) in lab; slow rightward drift | Darkest interior exposure (`YAVG 89.9`, `SATAVG 12.5`) | Upper-left plain sage/white wall strip (`f1285`); foreground table occupies lower frame |
| 7 | `1437–1497` | `23.9500–24.9667` | 1.02 | Hard cut (`scdet 11.94`) | Close-up on robotic arm and wheeled sensor rover on bright blue lab workbench; brief glide | Saturated blue tabletop (`YAVG 97.0`, `SATAVG 18.9`) | Very short (`1.02s`) transitional insert; avoid heavy overlays |
| 8 | `1498–1660` | `24.9667–27.6833` | 2.72 | Hard cut (`scdet 13.15`) | Wide lab interior pan rightward showing cobalt curtains, AIM charts, clock, projector, telescope, and equipment tables | Even bright interior (`YAVG 119.8`, `SATAVG 9.5`) | Smooth upper ceiling beam (top left/center) and clean glossy tile floor (bottom left) |
| 9 | `1661–1800` | `27.6833–30.0167` | 2.33 | Hard cut (`scdet 9.82`) | Lab equipment tables (telescope on tripod, instrument boxes, wooden 3D geometric solids); steady rightward pan | Even interior (`YAVG 117.7`, `SATAVG 10.2`) | Unobstructed upper-middle sage wall above tabletop instruments |
| 10 | `1801–2280` | `30.0167–38.0167` | 8.00 | Hard cut (`scdet 15.35`) | Elevated high-angle view of morning student assembly in courtyard; slow drift | Balanced daylight (`YAVG 105.9`, `SATAVG 11.6`) | Upper-left blue/white balcony masonry is quietest; students occupy center/right — keep students unobstructed |
| 11 | `2281–2631` | `38.0167–43.8667` | 5.85 | Hard cut (`scdet 15.38`) | Upper-floor concrete terrace and grille verandah panning rightward toward stairwell & palm canopy | Brightest daylight exterior (`YAVG 120.8`, `SATAVG 10.5`) | Broad flat grey concrete terrace at bottom-left/center and pale overcast sky upper-right |
| 12 | `2632–2966` | `43.8667–49.4500` | 5.58 | Hard cut (`scdet 12.46`) | Forward walk down central campus walkway between foliage (left), tall palms (center), and classroom facade (right) | Soft overcast daylight (`YAVG 106.8`, `SATAVG 8.7`) | Wide unobstructed concrete walkway (lower center) and open sky V-gap (top center) |

---

## 3. Technical & Visual Observations for Phase 02 Review

1. **Structural expansion vs. `Timeline 1.mov`:** `Timeline 2.mov` keeps the opening sequence cadence (`Shots 1–4`), inserts three new Atal Tinkering Lab / student project shots (`Shot 5` plaque, `Shot 6` irrigation/road model, `Shot 7` robotics rover/arm) between `18.87s` and `24.97s`, and extends to `49.45s` (`2,967` frames).
2. **Signage visibly captured in footage:**
   - Main gate board (`Shot 1`, `f0000`): `"स्थापित- 17.01.1971"`, `"मंजूरमती उच्च विद्यालय, महादेव आश्रम, लोहरदगा"`.
   - Exterior plaque (`Shot 5`, `f1147`): `"Atal Tinkering Labs — ATAL MANJURMATI HIGH SCHOOL, MAHADEV ASHRAM, LOHARDAGA"`.
   - *(Note: per `00-START-HERE.md` and `05-EDITORIAL-CONTENT.md`, school copy and historical dates remain governed by formal editorial verification and are not modified in Phase 01.)*
3. **Shot 04 motion cadence:** Between `14.17s` and `18.63s` (`f850–f1118`), `scdet` detected periodic frame steps every `4` source frames (`15 Hz` step cadence inside the `60 FPS` edit). Preserving native frames without interpolation maintains source fidelity.
4. **Exposure & palette range:** Interior lab shots (`Shots 6–7`, `YAVG 89.9–97.0`) are noticeably darker than exterior courtyard/terrace shots (`Shot 11`, `YAVG 120.8`), while `Shot 1` (`SATAVG 21.8`) and `Shot 7` (`SATAVG 18.9`) carry the strongest cobalt/amber saturation.
5. **Timeline constant impact (deferred until approval):** When these revised archives are integrated after owner approval, `SOURCE_DURATION_SECONDS` (`42.05` -> `49.45`), `SOURCE_FRAME_COUNT` (`2523` -> `2967`), `TIER_DESCRIPTORS`, and `SHOTS` in `src/lib/cinematic/manifest.ts` will need corresponding updates. No engine or website files were modified now.
