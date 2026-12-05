import { CompressedBlobCache, FrameCache } from "./cache";
import { SHOT_BOUNDARIES, formatFrameUrl } from "./manifest";
import type { FrameManifest } from "./types";
import type { WireTransferMonitor } from "./wireTransfer";

interface InFlightRequest {
  readonly index: number;
  readonly controller: AbortController;
  readonly startedAt: number;
}

export interface SchedulerCallbacks {
  onFrameReady: (index: number) => void;
  onStallThresholdReached: (reason: string) => void;
  onBudgetExceeded: (reason: string) => void;
  onStateChanged?: () => void;
}

export interface StartupPreloadProgress {
  readonly decodedCount: number;
  readonly downloadedCount: number;
  readonly targetCount: number;
  readonly startupBytes: number;
}

function percentile(values: readonly number[], p: number): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(
    sorted.length - 1,
    Math.max(0, Math.ceil(sorted.length * p) - 1)
  );
  return sorted[idx] ?? null;
}

export class FrameScheduler {
  public readonly cache: FrameCache;
  public readonly compressedCache: CompressedBlobCache;
  private basePath: string;
  private manifest: FrameManifest;
  private readonly callbacks: SchedulerCallbacks;
  private readonly wireMonitor: WireTransferMonitor;
  private wireBudgetBytes: number;

  private dynamicConcurrency: number;
  private throughputHintMbps: number | null;
  private scrollVelocityFps = 0;

  private targetIndex = 0;
  private scrollDirection: -1 | 0 | 1 = 1;
  private readonly inFlight = new Map<number, InFlightRequest>();
  private readonly decodingBlobs = new Set<number>();
  private readonly uniqueRequested = new Set<number>();
  private queuedIndices: number[] = [];
  private disposed = false;
  private simulateFailure = false;
  private budgetTripped = false;

  public abortedCount = 0;
  public failedRequests = 0;
  public consecutiveStalls = 0;
  public lastDecodeMs: number | null = null;
  private readonly decodeSamples: number[] = [];
  private readonly fetchLatenciesMs: number[] = [];

  constructor(
    basePath: string,
    manifest: FrameManifest,
    cacheCapacity: number,
    initialThroughputMbps: number | null,
    wireMonitor: WireTransferMonitor,
    wireBudgetBytes: number,
    callbacks: SchedulerCallbacks
  ) {
    this.basePath = basePath;
    this.manifest = manifest;
    this.cache = new FrameCache(cacheCapacity);
    this.compressedCache = new CompressedBlobCache(24_000_000);
    this.throughputHintMbps = initialThroughputMbps;
    this.dynamicConcurrency =
      initialThroughputMbps !== null && initialThroughputMbps < 12 ? 2 : 3;
    this.wireMonitor = wireMonitor;
    this.wireBudgetBytes = wireBudgetBytes;
    this.callbacks = callbacks;
  }

  get currentManifest(): FrameManifest {
    return this.manifest;
  }

  get inFlightCount(): number {
    return this.inFlight.size + this.decodingBlobs.size;
  }

  get uniqueFramesRequestedCount(): number {
    return this.uniqueRequested.size;
  }

  get estimatedBytesPerFrame(): number {
    return this.manifest.fps === 60 ? 150_000 : 220_000;
  }

  get projectedWireBytes(): number {
    const snap = this.wireMonitor.snapshot();
    return snap.wireBytes + this.inFlight.size * this.estimatedBytesPerFrame;
  }

  get isBudgetExceeded(): boolean {
    return this.budgetTripped;
  }

  get averageFetchMs(): number | null {
    if (this.fetchLatenciesMs.length === 0) return null;
    const sum = this.fetchLatenciesMs.reduce((a, b) => a + b, 0);
    return sum / this.fetchLatenciesMs.length;
  }

  setSimulateFailure(enabled: boolean): void {
    this.simulateFailure = enabled;
  }

  get p95DecodeMs(): number | null {
    return percentile(this.decodeSamples, 0.95);
  }

  seedFrame(index: number, bitmap: ImageBitmap, byteSize: number): void {
    if (this.disposed) {
      bitmap.close();
      return;
    }
    this.uniqueRequested.add(index);
    this.cache.set(index, bitmap, byteSize, this.targetIndex, this.scrollDirection);
  }

  resetTier(
    basePath: string,
    manifest: FrameManifest,
    wireBudgetBytes: number
  ): void {
    this.abortAllInFlight();
    this.queuedIndices = [];
    this.decodingBlobs.clear();
    this.cache.clear();
    this.compressedCache.clear();
    this.basePath = basePath;
    this.manifest = manifest;
    this.wireBudgetBytes = wireBudgetBytes;
    this.consecutiveStalls = 0;
    this.budgetTripped = false;
  }

  /**
   * Builds startup frame priority list (~2-4 MB target):
   * - Frame 0 + opening frames (0..5) decoded into ImageBitmap cache immediately
   * - Distributed timeline anchors across remaining shots staged in CompressedBlobCache
   */
  getStartupPlanIndices(): {
    readonly openingIndices: number[];
    readonly anchorIndices: number[];
  } {
    const maxIndex = this.manifest.frame_count - 1;
    const openingIndices = [0, 1, 2, 3, 4, 5].filter((i) => i <= maxIndex);
    const openingSet = new Set(openingIndices);
    const anchorIndices: number[] = [];

    for (let s = 1; s < SHOT_BOUNDARIES.length - 1; s += 1) {
      const startSrc = SHOT_BOUNDARIES[s]!;
      const endSrc = SHOT_BOUNDARIES[s + 1]!;
      const midSrc = Math.round((startSrc + endSrc) * 0.5);
      const tierIdx = Math.min(
        maxIndex,
        Math.max(0, Math.round(midSrc / this.manifest.source_frame_stride))
      );
      if (!openingSet.has(tierIdx) && !anchorIndices.includes(tierIdx)) {
        anchorIndices.push(tierIdx);
      }
    }

    return { openingIndices, anchorIndices };
  }

  /**
   * Preloads opening frames and shot anchors bounded cleanly by maxTotalWireBytes (~5 MB incl. probe)
   * and an external 5s AbortSignal deadline. Guarantees frame 0 readiness first.
   */
  async preloadStartupBuffer(
    maxTotalStartupWireBytes: number,
    externalSignal: AbortSignal,
    onProgress: (progress: StartupPreloadProgress) => void
  ): Promise<{ ready: boolean; startupBytes: number; decodedOpeningCount: number }> {
    const { openingIndices, anchorIndices } = this.getStartupPlanIndices();
    const startupStartWire = this.wireMonitor.snapshot().wireBytes;
    const allTargets = [...openingIndices, ...anchorIndices];
    const openingSet = new Set(openingIndices);

    let downloadedCount = 0;
    let decodedCount = 0;

    const emit = () => {
      onProgress({
        decodedCount,
        downloadedCount,
        targetCount: allTargets.length,
        startupBytes: Math.max(0, this.wireMonitor.snapshot().wireBytes),
      });
    };

    emit();

    const fetchStartupOne = async (idx: number, isAnchor: boolean): Promise<boolean> => {
      if (this.disposed || externalSignal.aborted) return false;
      const snap = this.wireMonitor.snapshot();
      if (snap.wireBytes >= maxTotalStartupWireBytes && snap.wireBytes > startupStartWire && idx > 0) {
        return false;
      }

      if (this.cache.has(idx)) {
        downloadedCount += 1;
        decodedCount += 1;
        emit();
        return true;
      }

      const url = formatFrameUrl(this.basePath, this.manifest, idx);
      this.uniqueRequested.add(idx);

      try {
        if (this.simulateFailure) throw new Error("Simulated frame fetch failure");
        const res = await fetch(url, { signal: externalSignal, cache: "force-cache" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const blob = await res.blob();
        if (this.disposed || externalSignal.aborted) return false;

        downloadedCount += 1;
        this.compressedCache.set(idx, blob, isAnchor);

        if (openingSet.has(idx) || idx === 0) {
          const tDec = performance.now();
          const bitmap = await createImageBitmap(blob);
          const decodeMs = performance.now() - tDec;
          if (this.disposed || externalSignal.aborted) {
            bitmap.close();
            return false;
          }
          this.lastDecodeMs = decodeMs;
          this.decodeSamples.push(decodeMs);
          if (this.decodeSamples.length > 40) this.decodeSamples.shift();
          this.cache.set(idx, bitmap, blob.size, 0, 1);
          decodedCount += 1;
          this.callbacks.onFrameReady(idx);
        } else {
          // Anchor staged in compressed cache; counts toward startup buffer readiness
          decodedCount += 1;
        }
        emit();
        return true;
      } catch {
        return false;
      }
    };

    // Step 1: Frame 0 must succeed first before declaring entrance readiness.
    const f0Ok = await fetchStartupOne(0, false);
    if (!f0Ok || this.disposed || externalSignal.aborted) {
      return {
        ready: false,
        startupBytes: this.wireMonitor.snapshot().wireBytes,
        decodedOpeningCount: decodedCount,
      };
    }

    // Step 2: Load remaining opening frames cleanly with bounded concurrency (max 3),
    // targeting ~2-4 MB total while strictly staying under maxTotalStartupWireBytes (~5 MB).
    const softStartupTargetBytes = Math.min(3_800_000, maxTotalStartupWireBytes - 600_000);
    const remaining = [...openingIndices.filter((i) => i !== 0), ...anchorIndices];
    let cursor = 0;

    const worker = async () => {
      while (cursor < remaining.length && !this.disposed && !externalSignal.aborted) {
        const snap = this.wireMonitor.snapshot();
        const mustFinishOpening = cursor < openingIndices.length - 1;
        if (!mustFinishOpening && snap.wireBytes >= softStartupTargetBytes) {
          break;
        }
        if (snap.wireBytes >= maxTotalStartupWireBytes) {
          break;
        }
        const nextIdx = remaining[cursor];
        cursor += 1;
        if (nextIdx === undefined) break;
        await fetchStartupOne(nextIdx, !openingSet.has(nextIdx));
      }
    };

    await Promise.all([worker(), worker(), worker()]);

    const openingReadyCount = openingIndices.filter((i) => this.cache.has(i)).length;
    const ready = !this.disposed && !externalSignal.aborted && this.cache.has(0) && openingReadyCount >= 2;

    return {
      ready,
      startupBytes: this.wireMonitor.snapshot().wireBytes,
      decodedOpeningCount: decodedCount,
    };
  }

  requestAround(
    targetIndex: number,
    direction: -1 | 0 | 1,
    velocityFramesPerSec = 0
  ): void {
    if (this.disposed || this.budgetTripped) return;

    this.targetIndex = Math.min(
      this.manifest.frame_count - 1,
      Math.max(0, targetIndex)
    );
    this.scrollDirection = direction;
    this.scrollVelocityFps = velocityFramesPerSec;
    this.uniqueRequested.add(this.targetIndex);

    // If compressed Blob cache already has the target frame, decode locally immediately (0 wire bytes)
    if (!this.cache.has(this.targetIndex) && this.compressedCache.has(this.targetIndex)) {
      void this.decodeFromCompressedCache(this.targetIndex);
    }

    // Adapt concurrency based on measured latency & scroll velocity
    const avgLatency = this.averageFetchMs;
    if (avgLatency !== null && avgLatency > 140) {
      this.dynamicConcurrency = 2;
    } else if (
      this.scrollVelocityFps > 35 &&
      (this.throughputHintMbps === null || this.throughputHintMbps >= 20)
    ) {
      this.dynamicConcurrency = 4;
    } else {
      this.dynamicConcurrency = 3;
    }

    // Generous hysteresis window prevents scheduler starvation from overly eager aborts
    const staleThreshold = this.manifest.fps === 60 ? 28 : 16;
    for (const [idx, req] of this.inFlight.entries()) {
      const elapsed = performance.now() - req.startedAt;
      if (
        idx !== this.targetIndex &&
        Math.abs(idx - this.targetIndex) > staleThreshold &&
        elapsed > 30
      ) {
        req.controller.abort();
        this.inFlight.delete(idx);
        this.abortedCount += 1;
      }
    }

    const dir = direction === 0 ? 1 : direction;
    const lookaheadDepth =
      avgLatency !== null && avgLatency > 140
        ? 2
        : this.scrollVelocityFps > 35
          ? 4
          : 2;

    const candidates: number[] = [];
    if (!this.cache.has(this.targetIndex)) {
      candidates.push(this.targetIndex);
    }
    for (let step = 1; step <= lookaheadDepth; step += 1) {
      candidates.push(this.targetIndex + dir * step);
    }
    // Keep 1 opposite-direction frame only when stationary or slow reverse
    if (this.scrollVelocityFps < 15) {
      candidates.push(this.targetIndex - dir);
    }

    const seen = new Set<number>();
    const nextQueue: number[] = [];
    for (const candidate of candidates) {
      if (
        candidate >= 0 &&
        candidate < this.manifest.frame_count &&
        !seen.has(candidate) &&
        !this.cache.has(candidate) &&
        !this.inFlight.has(candidate) &&
        !this.decodingBlobs.has(candidate)
      ) {
        seen.add(candidate);
        if (this.compressedCache.has(candidate)) {
          void this.decodeFromCompressedCache(candidate);
        } else {
          nextQueue.push(candidate);
        }
      }
    }

    this.queuedIndices = nextQueue;
    this.pumpQueue();
  }

  private async decodeFromCompressedCache(index: number): Promise<void> {
    if (this.disposed || this.decodingBlobs.has(index) || this.cache.has(index)) return;
    const blob = this.compressedCache.get(index);
    if (!blob) return;

    this.decodingBlobs.add(index);
    try {
      const t0 = performance.now();
      const bitmap = await createImageBitmap(blob);
      const decodeMs = performance.now() - t0;
      if (this.disposed || this.budgetTripped) {
        bitmap.close();
        return;
      }
      this.lastDecodeMs = decodeMs;
      this.decodeSamples.push(decodeMs);
      if (this.decodeSamples.length > 40) this.decodeSamples.shift();
      this.cache.set(index, bitmap, blob.size, this.targetIndex, this.scrollDirection);
      this.callbacks.onFrameReady(index);
      this.callbacks.onStateChanged?.();
    } finally {
      this.decodingBlobs.delete(index);
    }
  }

  private checkAndHandleBudgetBeforeFetch(requestedIndex: number): boolean {
    if (this.budgetTripped || this.disposed) return false;
    const snap = this.wireMonitor.snapshot();
    const projected = snap.wireBytes + this.inFlight.size * this.estimatedBytesPerFrame;

    if (snap.wireBytes >= this.wireBudgetBytes) {
      this.tripBudget(
        `Session wire budget reached (${(snap.wireBytes / 1e6).toFixed(2)} MB / ${(this.wireBudgetBytes / 1e6).toFixed(1)} MB)`
      );
      return false;
    }

    if (projected + this.estimatedBytesPerFrame > this.wireBudgetBytes) {
      if (requestedIndex !== this.targetIndex) {
        return false;
      }
      if (!this.cache.has(this.targetIndex) && projected >= this.wireBudgetBytes) {
        this.tripBudget(
          `Outstanding wire reservation exhausted budget (${(projected / 1e6).toFixed(2)} MB / ${(this.wireBudgetBytes / 1e6).toFixed(1)} MB)`
        );
        return false;
      }
    }

    return true;
  }

  private tripBudget(reason: string): void {
    if (this.budgetTripped || this.disposed) return;
    this.budgetTripped = true;
    this.queuedIndices = [];
    this.abortAllInFlight();
    this.callbacks.onBudgetExceeded(reason);
  }

  private pumpQueue(): void {
    if (this.disposed || this.budgetTripped) return;
    while (
      this.inFlight.size < this.dynamicConcurrency &&
      this.queuedIndices.length > 0 &&
      !this.budgetTripped
    ) {
      const nextIndex = this.queuedIndices.shift();
      if (nextIndex === undefined) break;
      if (
        this.cache.has(nextIndex) ||
        this.inFlight.has(nextIndex) ||
        this.decodingBlobs.has(nextIndex)
      ) {
        continue;
      }
      if (!this.checkAndHandleBudgetBeforeFetch(nextIndex)) break;
      this.uniqueRequested.add(nextIndex);
      void this.loadFrame(nextIndex);
    }
    this.callbacks.onStateChanged?.();
  }

  private async loadFrame(index: number): Promise<void> {
    const controller = new AbortController();
    const startedAt = performance.now();
    this.inFlight.set(index, { index, controller, startedAt });

    const url = formatFrameUrl(this.basePath, this.manifest, index);
    try {
      if (this.simulateFailure) {
        throw new Error("Simulated frame fetch failure");
      }

      const response = await fetch(url, {
        signal: controller.signal,
        cache: "force-cache",
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} fetching ${url}`);
      }

      const blob = await response.blob();
      const fetchElapsed = performance.now() - startedAt;
      if (controller.signal.aborted || this.disposed) return;

      this.fetchLatenciesMs.push(fetchElapsed);
      if (this.fetchLatenciesMs.length > 24) this.fetchLatenciesMs.shift();
      this.compressedCache.set(index, blob, false);

      const postFetchSnap = this.wireMonitor.snapshot();
      if (postFetchSnap.wireBytes >= this.wireBudgetBytes) {
        this.tripBudget(
          `Session wire budget reached (${(postFetchSnap.wireBytes / 1e6).toFixed(2)} MB / ${(this.wireBudgetBytes / 1e6).toFixed(1)} MB)`
        );
        return;
      }

      const decodeStart = performance.now();
      const bitmap = await createImageBitmap(blob);
      const decodeMs = performance.now() - decodeStart;

      if (controller.signal.aborted || this.disposed || this.budgetTripped) {
        bitmap.close();
        return;
      }

      this.lastDecodeMs = decodeMs;
      this.decodeSamples.push(decodeMs);
      if (this.decodeSamples.length > 40) {
        this.decodeSamples.shift();
      }
      this.consecutiveStalls = 0;

      this.cache.set(
        index,
        bitmap,
        blob.size,
        this.targetIndex,
        this.scrollDirection
      );
      this.callbacks.onFrameReady(index);
    } catch (error) {
      if (
        controller.signal.aborted ||
        (error instanceof DOMException && error.name === "AbortError")
      ) {
        return;
      }
      this.failedRequests += 1;
      this.consecutiveStalls += 1;

      if (this.consecutiveStalls >= 3) {
        this.callbacks.onStallThresholdReached(
          `Sustained frame load failures (${this.consecutiveStalls} consecutive)`
        );
      }
    } finally {
      const active = this.inFlight.get(index);
      if (active?.controller === controller) {
        this.inFlight.delete(index);
      }
      this.pumpQueue();
    }
  }

  private abortAllInFlight(): void {
    for (const req of this.inFlight.values()) {
      req.controller.abort();
      this.abortedCount += 1;
    }
    this.inFlight.clear();
  }

  dispose(): void {
    this.disposed = true;
    this.queuedIndices = [];
    this.decodingBlobs.clear();
    this.abortAllInFlight();
    this.cache.clear();
    this.compressedCache.clear();
  }
}
