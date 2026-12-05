import { FrameCache } from "./cache";
import { formatFrameUrl } from "./manifest";
import type { FrameManifest } from "./types";
import type { WireTransferMonitor } from "./wireTransfer";

interface InFlightRequest {
  readonly index: number;
  readonly controller: AbortController;
}

export interface SchedulerCallbacks {
  onFrameReady: (index: number) => void;
  onStallThresholdReached: (reason: string) => void;
  onBudgetExceeded: (reason: string) => void;
  onStateChanged?: () => void;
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
  private basePath: string;
  private manifest: FrameManifest;
  private readonly maxConcurrency: number;
  private readonly callbacks: SchedulerCallbacks;
  private readonly wireMonitor: WireTransferMonitor;
  private wireBudgetBytes: number;

  private targetIndex = 0;
  private scrollDirection: -1 | 0 | 1 = 1;
  private readonly inFlight = new Map<number, InFlightRequest>();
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

  constructor(
    basePath: string,
    manifest: FrameManifest,
    cacheCapacity: number,
    maxConcurrency: number,
    wireMonitor: WireTransferMonitor,
    wireBudgetBytes: number,
    callbacks: SchedulerCallbacks
  ) {
    this.basePath = basePath;
    this.manifest = manifest;
    this.cache = new FrameCache(cacheCapacity);
    this.maxConcurrency = Math.max(2, Math.min(4, maxConcurrency));
    this.wireMonitor = wireMonitor;
    this.wireBudgetBytes = wireBudgetBytes;
    this.callbacks = callbacks;
  }

  get currentManifest(): FrameManifest {
    return this.manifest;
  }

  get inFlightCount(): number {
    return this.inFlight.size;
  }

  get uniqueFramesRequestedCount(): number {
    return this.uniqueRequested.size;
  }

  get estimatedBytesPerFrame(): number {
    // 1080p WebP averages ~136 KB (60fps) and ~200 KB (30fps); reserve safely per in-flight fetch.
    return this.manifest.fps === 60 ? 150_000 : 220_000;
  }

  get projectedWireBytes(): number {
    const snap = this.wireMonitor.snapshot();
    return snap.wireBytes + this.inFlight.size * this.estimatedBytesPerFrame;
  }

  get isBudgetExceeded(): boolean {
    return this.budgetTripped;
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

  resetTier(basePath: string, manifest: FrameManifest, wireBudgetBytes: number): void {
    this.abortAllInFlight();
    this.queuedIndices = [];
    this.cache.clear();
    this.basePath = basePath;
    this.manifest = manifest;
    this.wireBudgetBytes = wireBudgetBytes;
    this.consecutiveStalls = 0;
    this.budgetTripped = false;
  }

  requestAround(targetIndex: number, direction: -1 | 0 | 1): void {
    if (this.disposed || this.budgetTripped) return;

    this.targetIndex = Math.min(
      this.manifest.frame_count - 1,
      Math.max(0, targetIndex)
    );
    this.scrollDirection = direction;
    this.uniqueRequested.add(this.targetIndex);

    // Abort obsolete in-flight requests outside the active scrub neighborhood.
    const staleThreshold = this.manifest.fps === 60 ? 12 : 8;
    for (const [idx, req] of this.inFlight.entries()) {
      if (idx !== this.targetIndex && Math.abs(idx - this.targetIndex) > staleThreshold) {
        req.controller.abort();
        this.inFlight.delete(idx);
        this.abortedCount += 1;
      }
    }

    const dir = direction === 0 ? 1 : direction;
    const targetAlreadyCached = this.cache.has(this.targetIndex);
    // Prioritize latest requested frame; bound lookahead so ordinary visits stay ~25-40 MB.
    const candidates = targetAlreadyCached
      ? [this.targetIndex + dir]
      : [
          this.targetIndex,
          this.targetIndex + dir,
          this.targetIndex + dir * 2,
        ];

    const seen = new Set<number>();
    const nextQueue: number[] = [];
    for (const candidate of candidates) {
      if (
        candidate >= 0 &&
        candidate < this.manifest.frame_count &&
        !seen.has(candidate) &&
        !this.cache.has(candidate) &&
        !this.inFlight.has(candidate)
      ) {
        seen.add(candidate);
        nextQueue.push(candidate);
      }
    }

    this.queuedIndices = nextQueue;
    this.pumpQueue();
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
      // Reserve remaining headroom strictly for active uncached target or trigger fallback when exhausted.
      if (requestedIndex !== this.targetIndex) {
        return false;
      }
      if (!this.cache.has(this.targetIndex) && this.inFlight.size === 0) {
        this.tripBudget(
          `Projected wire exposure exceeded budget (${(projected / 1e6).toFixed(2)} MB / ${(this.wireBudgetBytes / 1e6).toFixed(1)} MB)`
        );
        return false;
      }
      if (projected >= this.wireBudgetBytes) {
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
      this.inFlight.size < this.maxConcurrency &&
      this.queuedIndices.length > 0 &&
      !this.budgetTripped
    ) {
      const nextIndex = this.queuedIndices.shift();
      if (nextIndex === undefined) break;
      if (this.cache.has(nextIndex) || this.inFlight.has(nextIndex)) continue;
      if (!this.checkAndHandleBudgetBeforeFetch(nextIndex)) break;
      this.uniqueRequested.add(nextIndex);
      void this.loadFrame(nextIndex);
    }
    this.callbacks.onStateChanged?.();
  }

  private async loadFrame(index: number): Promise<void> {
    const controller = new AbortController();
    this.inFlight.set(index, { index, controller });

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
      if (controller.signal.aborted || this.disposed) return;

      // Immediately update wire stats as soon as network/cache transfer completes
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
    this.abortAllInFlight();
    this.cache.clear();
  }
}
