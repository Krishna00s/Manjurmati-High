# Cinematic Source Timeline

Canonical source (`Docs/Timeline 2.mov`, SHA-256 `9a262f18cd0c22f80d461c9041f0081f75670a5b3c92d37536516eb47b39bbd6`): `1920×1080`, native `60` FPS, `2,967` frames (`0`–`2966`), `49.45` seconds.

Production delivery assets (Canvas-based independent WebP sequences):
- **Premium Tier (`1080p/60`):** `public/media/cinematic/1080p-60fps/` (`2,967` frames, stride `1`, `404,683,324` bytes / `405,051,298`-byte ZIP `Docs/timeline2-1080p-60fps.zip`).
- **Standard Tier (`1080p/30`):** `public/media/cinematic/1080p-30fps/` (`1,484` frames, stride `2`, source indices `0, 2, ..., 2966`, `296,785,028` bytes / `296,969,112`-byte ZIP `Docs/timeline2-1080p-30fps.zip`).

Both sequences terminate identically on source frame `2966` and map monotonically to `manifest.source_duration` (`49.45` seconds).

| Shot | Source frames inclusive | Time start–end (s) | Observed subject |
|---|---|---|---|
| 1 | 0–539 | 0–9.0000 | Gate approach/opening |
| 2 | 540–705 | 9.0000–11.7667 | Achievement board |
| 3 | 706–841 | 11.7667–14.0333 | Corridor |
| 4 | 842–1131 | 14.0333–18.8667 | Window grille/exterior (`15 Hz` native stepped motion `14.17s–18.63s`; do not interpolate) |
| 5 | 1132–1269 | 18.8667–21.1667 | Atal Tinkering Labs plaque |
| 6 | 1270–1436 | 21.1667–23.9500 | Water irrigation and bridge models |
| 7 | 1437–1497 | 23.9500–24.9667 | Robotic arm and sensor rover |
| 8 | 1498–1660 | 24.9667–27.6833 | Lab wide pan |
| 9 | 1661–1800 | 27.6833–30.0167 | Telescope and geometric solids |
| 10 | 1801–2280 | 30.0167–38.0167 | Students in courtyard |
| 11 | 2281–2631 | 38.0167–43.8667 | Upper-floor terrace architecture |
| 12 | 2632–2966 | 43.8667–49.4500 | Campus walkway |

All 11 cut boundaries (`540, 706, 842, 1132, 1270, 1437, 1498, 1661, 1801, 2281, 2632`) are single-frame hard cuts verified from `Timeline 2.mov` (`Docs/REVISED-FOOTAGE-ANALYSIS.md`). Do not interpolate across cuts or alter Shot 04's native stepped cadence.

## Phase 02 Chapters (Pending Owner Review)
Narrative chapter groupings, typography overlays, fade windows, and surface choreography across the 12-shot `49.45 s` timeline will be authored in Phase 02 once the owner provides creative instructions.

**Canonical mapping:** `t = clamp(progress, 0, 1) * manifest.source_duration`; `index = min(manifest.frame_count - 1, floor(t * manifest.fps))`. Chapter and title timings always derive from canonical `sourceTime`, never downloaded frame count.
