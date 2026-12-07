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

const MAX_CONCURRENT_DECODES = 3;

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
  private lastScrollUpdateAt = 0;

  private targetIndex = 0;
  private presentedIndex: number | null = null;
  private scrollDirection: -1 | 0 | 1 = 1;
  private readonly inFlight = new Map<number, InFlightRequest>();
  private readonly decodingBlobs = new Set<number>();
  private readonly uniqueRequested = new Set<number>();
  private queuedIndices: number[] = [];
  private idleRefinementTimer: number | null = null;
  private isRunningIdleRefinement = false;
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
    this.compressedCache = new CompressedBlobCache(40_000_000);
    this.throughputHintMbps = initialThroughputMbps;
    this.dynamicConcurrency =
      initialThroughputMbps !== null && initialThroughputMbps < 8 ? 4 : 8;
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

  seedFrame(index: number, bitmap: ImageBitmap, byteSize: number, blob?: Blob): void {
    if (this.disposed) {
      bitmap.close();
      return;
    }
    this.uniqueRequested.add(index);
    if (blob) {
      this.compressedCache.set(index, blob, true, this.targetIndex, this.scrollDirection);
    }
    if (index <= 10) {
      this.cache.set(index, bitmap, byteSize, this.targetIndex, this.scrollDirection);
    } else {
      bitmap.close();
    }
  }

  resetTier(
    basePath: string,
    manifest: FrameManifest,
    wireBudgetBytes: number
  ): void {
    this.cancelIdleRefinement();
    this.isRunningIdleRefinement = false;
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
    const openingIndices = [0, 1, 2, 3, 4, 5, 6, 7].filter((i) => i <= maxIndex);
    const openingSet = new Set(openingIndices);

    // Progressive early S1 runway + distributed shot anchors S2..S12 (interleaved)
    // so early scroll has zero gap while dynamic HTTP/2 pipelining warms up.
    const earlyRunway = [12, 20, 32, 48, 72, 108, 160].map((src) =>
      Math.min(maxIndex, Math.max(0, Math.round(src / this.manifest.source_frame_stride)))
    );

    const shotAnchors: number[] = [];
    for (let s = 1; s < SHOT_BOUNDARIES.length - 1; s += 1) {
      const startSrc = SHOT_BOUNDARIES[s]!;
      const endSrc = SHOT_BOUNDARIES[s + 1]!;
      const midSrc = Math.round((startSrc + endSrc) * 0.5);
      const tierIdx = Math.min(
        maxIndex,
        Math.max(0, Math.round(midSrc / this.manifest.source_frame_stride))
      );
      if (!openingSet.has(tierIdx) && !shotAnchors.includes(tierIdx)) {
        shotAnchors.push(tierIdx);
      }
    }

    const interleavedShots: number[] = [];
    for (let i = 0; i < shotAnchors.length; i += 2) interleavedShots.push(shotAnchors[i]!);
    for (let i = 1; i < shotAnchors.length; i += 2) interleavedShots.push(shotAnchors[i]!);

    const anchorIndices: number[] = [];
    for (const idx of [...earlyRunway.slice(0, 3), ...interleavedShots, ...earlyRunway.slice(3)]) {
      if (!openingSet.has(idx) && !anchorIndices.includes(idx)) {
        anchorIndices.push(idx);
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
        this.compressedCache.set(idx, blob, isAnchor, 0, 1);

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

    // Launch bounded concurrent workers immediately (4 HTTP/2 streams, ~2.9 MB soft target
    // strictly under maxTotalStartupWireBytes ~5 MB and wireBudgetBytes) so opening frames + anchors load fast.
    const softStartupTargetBytes = Math.max(
      900_000,
      Math.min(2_900_000, this.wireBudgetBytes - 200_000, maxTotalStartupWireBytes - 600_000)
    );
    const remaining = [...openingIndices, ...anchorIndices];
    let cursor = 0;

    const worker = async () => {
      while (cursor < remaining.length && !this.disposed && !externalSignal.aborted) {
        const nextIdx = remaining[cursor];
        cursor += 1;
        if (nextIdx === undefined) break;

        const isOpening = openingSet.has(nextIdx);
        const snap = this.wireMonitor.snapshot();
        if (snap.wireBytes >= maxTotalStartupWireBytes && nextIdx > 0) {
          if (isOpening) continue;
          break;
        }
        if (!isOpening && snap.wireBytes >= softStartupTargetBytes) {
          break;
        }
        await fetchStartupOne(nextIdx, !isOpening);
      }
    };

    await Promise.all([worker(), worker(), worker(), worker()]);

    const openingReadyCount = openingIndices.filter((i) => this.cache.has(i)).length;
    const ready = !this.disposed && !externalSignal.aborted && this.cache.has(0) && openingReadyCount >= 2;
    if (ready) {
      this.scheduleIdleRefinement(220);
    }

    return {
      ready,
      startupBytes: this.wireMonitor.snapshot().wireBytes,
      decodedOpeningCount: decodedCount,
    };
  }

  private getEffectiveDeliveryRate(effectiveVelocityFps: number): {
    stride: number;
    leadOffset: number;
    lookaheadCount: number;
  } {
    const avgLatency = this.averageFetchMs;
    const effectiveFetchMs = Math.max(
      45,
      Math.min(
        450,
        avgLatency ??
          (this.throughputHintMbps !== null && this.throughputHintMbps >= 20
            ? 110
            : 180)
      )
    );

    if (this.throughputHintMbps !== null && this.throughputHintMbps < 8) {
      this.dynamicConcurrency = 4;
    } else if (effectiveFetchMs > 180) {
      // Saturate HTTP/2 multiplexing when origin-miss CDN TTFB is high (e.g. 250-550ms).
      this.dynamicConcurrency = 8;
    } else {
      this.dynamicConcurrency = 6;
    }

    const deliveryFps = (1000 / effectiveFetchMs) * this.dynamicConcurrency;

    if (effectiveVelocityFps <= deliveryFps * 1.15) {
      return {
        stride: 1,
        leadOffset: 0,
        lookaheadCount: 14,
      };
    }

    // Fast scrub: aim downloads at predicted arrival window with bounded even stride
    // so new frames land continuously at ~25-33 Hz instead of expiring in flight.
    const leadOffset = Math.min(
      36,
      Math.max(
        2,
        Math.round(effectiveVelocityFps * Math.min(0.24, effectiveFetchMs / 1000) * 0.42)
      )
    );
    const stride = Math.max(
      2,
      Math.min(10, Math.round(effectiveVelocityFps / Math.max(20, deliveryFps)))
    );
    return {
      stride,
      leadOffset,
      lookaheadCount: 12,
    };
  }

  private isWorthDecoding(index: number): boolean {
    const dir = this.scrollDirection === 0 ? 1 : this.scrollDirection;
    const aheadOfTarget = (index - this.targetIndex) * dir;
    if (aheadOfTarget >= -4 && aheadOfTarget <= 20) return true;
    // Also decode if this frame moves presentation strictly closer to targetIndex than what's on screen!
    if (this.presentedIndex !== null) {
      const aheadOfDrawn = (index - this.presentedIndex) * dir;
      if (aheadOfDrawn > 0 && aheadOfTarget <= 20) return true;
    }
    return false;
  }

  /**
   * Called by the rAF presentation loop without overwriting the active smoothed scroll velocity.
   */
  notifyRenderDemand(
    targetIndex: number,
    direction: -1 | 0 | 1,
    presentedIndex: number | null = null
  ): void {
    if (this.disposed || this.budgetTripped) return;
    const now = performance.now();
    if (now - this.lastScrollUpdateAt > 140) {
      this.scrollVelocityFps *= 0.5;
      if (this.scrollVelocityFps < 2) this.scrollVelocityFps = 0;
    }
    this.targetIndex = Math.min(
      this.manifest.frame_count - 1,
      Math.max(0, targetIndex)
    );
    if (presentedIndex !== null) {
      this.presentedIndex = presentedIndex;
    }
    this.scrollDirection = direction;

    this.pumpDecodeAhead();

    if (
      !this.cache.has(this.targetIndex) &&
      !this.compressedCache.has(this.targetIndex) &&
      !this.inFlight.has(this.targetIndex)
    ) {
      this.scheduleFetchQueue(this.scrollVelocityFps);
    }
  }

  requestAround(
    targetIndex: number,
    direction: -1 | 0 | 1,
    velocityFramesPerSec = 0,
    presentedIndex: number | null = null
  ): void {
    if (this.disposed || this.budgetTripped) return;

    this.cancelIdleRefinement();
    this.isRunningIdleRefinement = false;

    this.targetIndex = Math.min(
      this.manifest.frame_count - 1,
      Math.max(0, targetIndex)
    );
    if (presentedIndex !== null) {
      this.presentedIndex = presentedIndex;
    }
    this.scrollDirection = direction;
    const cappedV = Math.min(600, Math.max(0, velocityFramesPerSec));
    this.scrollVelocityFps =
      this.lastScrollUpdateAt > 0
        ? this.scrollVelocityFps * 0.55 + cappedV * 0.45
        : cappedV;
    this.lastScrollUpdateAt = performance.now();
    this.uniqueRequested.add(this.targetIndex);

    this.pumpDecodeAhead();
    this.scheduleFetchQueue(this.scrollVelocityFps);
  }

  private scheduleFetchQueue(effectiveVelocityFps: number): void {
    const dir = this.scrollDirection === 0 ? 1 : this.scrollDirection;
    const { stride, lookaheadCount } =
      this.getEffectiveDeliveryRate(effectiveVelocityFps);
    const effectiveFetchMs = Math.max(
      45,
      Math.min(
        450,
        this.averageFetchMs ??
          (this.throughputHintMbps !== null && this.throughputHintMbps >= 20
            ? 110
            : 180)
      )
    );
    const predictedLead =
      stride > 1
        ? Math.min(
            85,
            Math.max(
              stride,
              Math.round(effectiveVelocityFps * Math.min(0.4, effectiveFetchMs / 1000) * 0.72)
            )
          )
        : 0;

    // Never cancel active forward in-flight requests along the scroll corridor (-95 .. +280):
    // abort only slow (>220ms) stale requests >95 frames behind while slots are full,
    // or major direction reversals / teleports (>300 frames away).
    for (const [idx, req] of this.inFlight.entries()) {
      const elapsed = performance.now() - req.startedAt;
      const ahead = (idx - this.targetIndex) * dir;
      const stalledBehindBusy =
        ahead < -95 &&
        elapsed > 220 &&
        this.inFlight.size >= this.dynamicConcurrency;
      const farOffTrack = elapsed > 120 && (ahead < -160 || ahead > 300);
      if (idx !== this.targetIndex && (stalledBehindBusy || farOffTrack)) {
        req.controller.abort();
        this.inFlight.delete(idx);
        this.abortedCount += 1;
      }
    }

    const candidates: number[] = [];
    if (
      stride === 1 ||
      effectiveVelocityFps < 75 ||
      this.compressedCache.has(this.targetIndex)
    ) {
      candidates.push(this.targetIndex);
    }

    for (let step = 0; step < lookaheadCount; step += 1) {
      const offset = predictedLead + step * stride;
      if (offset === 0 && candidates.includes(this.targetIndex)) continue;
      candidates.push(this.targetIndex + dir * offset);
    }

    if (effectiveVelocityFps < 20) {
      candidates.push(this.targetIndex - dir);
    }

    const seen = new Set<number>();
    const nextQueue: number[] = [];
    const wireRatio = this.wireMonitor.snapshot().wireBytes / Math.max(1, this.wireBudgetBytes);
    const isProductionBudget = this.wireBudgetBytes >= 20_000_000;

    if (isProductionBudget && wireRatio >= 0.88) {
      // Conservation ceiling: preserve session playback indefinitely from the 40 MB compressed buffer
      // instead of tripping editorial fallback during repeat scrolls; allow endpoint settle & calm rests.
      const atBoundary =
        this.targetIndex <= 12 || this.targetIndex >= this.manifest.frame_count - 12;
      if (
        wireRatio < 0.95 &&
        (effectiveVelocityFps < 35 || atBoundary) &&
        !this.cache.has(this.targetIndex) &&
        !this.inFlight.has(this.targetIndex) &&
        !this.decodingBlobs.has(this.targetIndex) &&
        !this.compressedCache.has(this.targetIndex) &&
        (atBoundary || !this.hasCompressedNear(this.targetIndex, this.manifest.fps === 60 ? 20 : 12))
      ) {
        nextQueue.push(this.targetIndex);
      }
      this.queuedIndices = nextQueue;
      this.pumpQueue();
      return;
    }

    const conservationRadius =
      isProductionBudget && wireRatio >= 0.65
        ? this.manifest.fps === 60
          ? 20
          : 12
        : 0;

    for (const candidate of candidates) {
      if (
        candidate >= 0 &&
        candidate < this.manifest.frame_count &&
        !seen.has(candidate) &&
        !this.cache.has(candidate) &&
        !this.inFlight.has(candidate) &&
        !this.decodingBlobs.has(candidate) &&
        !this.compressedCache.has(candidate)
      ) {
        if (
          conservationRadius > 0 &&
          this.hasCompressedNear(candidate, conservationRadius)
        ) {
          continue;
        }
        seen.add(candidate);
        nextQueue.push(candidate);
      }
    }

    this.queuedIndices = nextQueue;
    this.pumpQueue();
    if (this.queuedIndices.length === 0) {
      this.scheduleIdleRefinement(320);
    }
  }

  private cancelIdleRefinement(): void {
    if (this.idleRefinementTimer !== null && typeof window !== "undefined") {
      window.clearTimeout(this.idleRefinementTimer);
      this.idleRefinementTimer = null;
    }
  }

  private scheduleIdleRefinement(delayMs = 280): void {
    if (
      typeof window === "undefined" ||
      this.disposed ||
      this.budgetTripped ||
      this.simulateFailure ||
      this.wireBudgetBytes < 20_000_000
    ) {
      return;
    }
    const wireRatio =
      this.wireMonitor.snapshot().wireBytes / Math.max(1, this.wireBudgetBytes);
    if (wireRatio >= 0.32) return;

    this.cancelIdleRefinement();
    this.idleRefinementTimer = window.setTimeout(() => {
      this.idleRefinementTimer = null;
      this.runIdleRefinementStep();
    }, delayMs);
  }

  private runIdleRefinementStep(): void {
    if (
      this.disposed ||
      this.budgetTripped ||
      this.simulateFailure ||
      this.wireBudgetBytes < 20_000_000
    ) {
      return;
    }
    if (this.queuedIndices.length > 0 || this.inFlight.size > 0) return;
    const wireRatio =
      this.wireMonitor.snapshot().wireBytes / Math.max(1, this.wireBudgetBytes);
    if (wireRatio >= 0.32) return;

    const dir = this.scrollDirection === 0 ? 1 : this.scrollDirection;
    const stride = this.manifest.source_frame_stride;
    const maxIdx = this.manifest.frame_count - 1;
    const sectionStep = Math.max(4, Math.round(12 / stride));
    const candidates: number[] = [];

    // 1. Direction-aware upcoming section cushion ahead of current resting position
    for (let k = 1; k <= 14; k += 1) {
      const idx = this.targetIndex + dir * k * sectionStep;
      if (idx >= 0 && idx <= maxIdx) candidates.push(idx);
    }

    // 2. Progressive timeline midpoint bisection across Shots 1..12
    const minAnchorGap = this.manifest.fps === 60 ? 50 : 28;
    const coarseStep = this.manifest.fps === 60 ? 90 : 45;
    for (let idx = coarseStep; idx < maxIdx; idx += coarseStep) {
      if (!this.hasCompressedNear(idx, Math.round(minAnchorGap * 0.5))) {
        candidates.push(idx);
      }
    }

    const batch: number[] = [];
    for (const c of candidates) {
      if (batch.length >= 3) break;
      if (
        !this.cache.has(c) &&
        !this.compressedCache.has(c) &&
        !this.inFlight.has(c) &&
        !this.decodingBlobs.has(c)
      ) {
        batch.push(c);
      }
    }

    if (batch.length === 0) return;
    this.isRunningIdleRefinement = true;
    this.queuedIndices = batch;
    this.pumpQueue();
  }

  private hasCompressedNear(index: number, radius: number): boolean {
    for (let d = 1; d <= radius; d += 1) {
      if (this.compressedCache.has(index - d) || this.compressedCache.has(index + d)) {
        return true;
      }
    }
    return false;
  }

  /**
   * Level 1 -> Level 2 proactive decode-ahead: decodes compressed blobs ahead of targetIndex
   * into ImageBitmaps before presentation needs them (zero network traffic).
   */
  private pumpDecodeAhead(): void {
    if (this.disposed || this.budgetTripped) return;
    if (this.decodingBlobs.size >= MAX_CONCURRENT_DECODES) return;

    const dir = this.scrollDirection === 0 ? 1 : this.scrollDirection;
    const decodePlan: number[] = [this.targetIndex];
    for (let s = 1; s <= 18; s += 1) {
      decodePlan.push(this.targetIndex + dir * s);
    }
    decodePlan.push(this.targetIndex - dir, this.targetIndex - dir * 2);

    for (const candidate of decodePlan) {
      if (this.decodingBlobs.size >= MAX_CONCURRENT_DECODES) break;
      if (
        candidate >= 0 &&
        candidate < this.manifest.frame_count &&
        !this.cache.has(candidate) &&
        !this.decodingBlobs.has(candidate) &&
        this.compressedCache.has(candidate)
      ) {
        void this.decodeFromCompressedCache(candidate);
      }
    }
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
      this.pumpDecodeAhead();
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
    this.cancelIdleRefinement();
    this.isRunningIdleRefinement = false;
    this.budgetTripped = true;
    this.queuedIndices = [];
    this.abortAllInFlight();
    this.callbacks.onBudgetExceeded(reason);
  }

  private pumpQueue(): void {
    if (this.disposed || this.budgetTripped) return;
    const cap = this.isRunningIdleRefinement
      ? Math.min(3, this.dynamicConcurrency)
      : this.dynamicConcurrency;
    while (
      this.inFlight.size < cap &&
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
      this.compressedCache.set(
        index,
        blob,
        false,
        this.targetIndex,
        this.scrollDirection
      );

      const postFetchSnap = this.wireMonitor.snapshot();
      if (postFetchSnap.wireBytes >= this.wireBudgetBytes) {
        this.tripBudget(
          `Session wire budget reached (${(postFetchSnap.wireBytes / 1e6).toFixed(2)} MB / ${(this.wireBudgetBytes / 1e6).toFixed(1)} MB)`
        );
        return;
      }

      this.consecutiveStalls = 0;

      // Decode immediately whenever within active window or strictly advancing presentation
      // closer to targetIndex; otherwise keep Blob warm in CompressedBlobCache.
      if (!this.isWorthDecoding(index)) {
        this.pumpDecodeAhead();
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

      this.cache.set(
        index,
        bitmap,
        blob.size,
        this.targetIndex,
        this.scrollDirection
      );
      this.callbacks.onFrameReady(index);
      this.pumpDecodeAhead();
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
      if (
        this.isRunningIdleRefinement &&
        this.inFlight.size === 0 &&
        this.queuedIndices.length === 0
      ) {
        this.isRunningIdleRefinement = false;
        this.scheduleIdleRefinement(140);
      }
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
    this.cancelIdleRefinement();
    this.isRunningIdleRefinement = false;
    this.queuedIndices = [];
    this.decodingBlobs.clear();
    this.abortAllInFlight();
    this.cache.clear();
    this.compressedCache.clear();
  }
}
