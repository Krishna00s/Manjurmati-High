# Performance Contract (Locked Phase 01)

## Approved Production Media
Both active delivery tiers serve extracted `1920×1080` WebP sequences from `Docs/Timeline 2.mov` (`49.45 s`) preserving original visual fidelity without recompression or smoothing:
- **Premium (`1080p/60`):** `2,967` WebP frames + manifest (`404,683,324` bytes / `404.68 MB` decimal; ZIP `405,051,298` B; avg `~136.4 KB`/frame, p95 `~218.9 KB`, max `~342.4 KB`).
- **Standard (`1080p/30`):** `1,484` WebP frames + manifest (`296,785,028` bytes / `296.79 MB` decimal; ZIP `296,969,112` B; avg `~200.0 KB`/frame, p95 `~319.6 KB`, max `~488.3 KB`).

## Adaptive Probe & Tier Selection
Editorial poster loads immediately. No full-sequence preload occurs. On eligible desktop viewports:
1. Validate tier manifests and run bounded sample probe (`<= 1 MB` transfer, `<= 2500 ms` timeout) measuring real fetch throughput, `createImageBitmap` decode latency, and `1080p` `<canvas>` draw intervals. Treat `deviceMemory`, `hardwareConcurrency`, and `NetworkInformation` as advisory hints only.
2. **Select `60fps`** only when hints (`deviceMemory >= 8`, `hardwareConcurrency >= 4`, not `3g` when available) and measured capability meet `>= 15 Mbps`, median decode `<= 14 ms` (`p95 <= 24 ms`), and draw intervals stay within `16.67 ms` (`p95 <= 18.5 ms`).
3. **Select `30fps`** when `60fps` is unsuitable but measured throughput `>= 5 Mbps`, median decode `<= 25 ms` (`p95 <= 45 ms`), and draw intervals `<= 35 ms` p95 pass.
4. **Stay Editorial** on probe timeout, failed threshold, or asset unavailability (`404`). Reuse decoded sample frames cleanly in the selected scheduler cache.

## Bounded Memory, Scheduling & Network Budgets
- **Decoded Memory Cap:** Each `1920×1080` RGBA bitmap consumes `~7.91 MiB`. Keep LRU cache bounded (`10` frames `≈ 79.1 MiB` on `60fps` `>= 8 GB` hosts; `8` frames `≈ 63.3 MiB` otherwise), evicting and explicitly calling `.close()` on stale bitmaps.
- **Direction-Aware Scheduler:** Fetch concurrency bounded (`default 3`), latest requested frame prioritized first, stale requests far from cursor (`> 12f` @ `60fps`, `> 8f` @ `30fps`) aborted immediately. Once target is cached, speculative lookahead tightens to 1 frame (`target + dir`) to keep typical desktop session wire consumption near **`25–40 MB`**.
- **Session Wire Budgets (Synchronous Pre-Fetch Enforcement):**
  - **Premium (`60fps`) session cap:** **`62.0 MB` (`62,000,000` bytes)**
  - **Standard (`30fps`) session cap:** **`48.0 MB` (`48,000,000` bytes)**
  Budget checks add `wireTransferredBytes` (`PerformanceResourceTiming.transferSize`) plus conservative outstanding reservations (`inFlightCount * estimatedBytesPerFrame`) before starting any new `fetch()`. Exceeding budget or suffering `>= 3` consecutive fetch/decode stalls transitions cleanly to editorial fallback (`4000 ms` downgrade cooldown).

## Accurate Diagnostic Accounting
Development diagnostics (`DiagnosticsPanel.tsx`) distinguish separately:
- Actual network wire transfer (`PerformanceResourceTiming.transferSize`) vs. total compressed media processed.
- HTTP memory/disk cache hits (`transferSize === 0`) vs. in-memory `ImageBitmap` LRU cache hits/misses.
- Unique frames requested vs. actual frames presented to `<canvas>` vs. live `achievedPresentFps` (never reporting tier source FPS as achieved FPS).
- Live `createImageBitmap` decode vs. `ctx.drawImage` p95 latencies.

## Temporary vs. Final Hosting
Temporary preview hosting uses GitHub Pages static export (`Docs/GITHUB-PAGES-DEPLOYMENT.md`), packaging `out/` with both WebP collections (`~702 MB < 1 GB` GitHub Pages limit). Final production CDN/Vercel static hosting, HTTP/2/3 cache tuning, and launch SEO removal remain scheduled for Phase 05.
