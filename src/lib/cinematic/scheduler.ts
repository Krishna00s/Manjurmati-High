import { FrameCache } from "./cache";
import { formatFrameUrl } from "./manifest";
import type { FrameManifest } from "./types";
import { measureLatestResourceWireBytes } from "./wireTransfer";

interface InFlightRequest {
  readonly index: number;
  readonly controller: AbortController;
}

export interface SchedulerCallbacks {
  onFrameReady: (index: number) => void;
  onStallThresholdReached: (reason: string) => void;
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

  private targetIndex = 0;
  private scrollDirection: -1 | 0 | 1 = 1;
  private readonly inFlight = new Map<number, InFlightRequest>();
  private queuedIndices: number[] = [];
  private disposed = false;
  private simulateFailure = false;

  public abortedCount = 0;
  public failedRequests = 0;
  public consecutiveStalls = 0;
  public totalTransferredBytes = 0;
  public wireTransferredBytes = 0;
  public decodedPayloadBytes = 0;
  public cachedHitCount = 0;
  public lastDecodeMs: number | null = null;
  private readonly decodeSamples: number[] = [];

  constructor(
    basePath: string,
    manifest: FrameManifest,
    cacheCapacity: number,
    maxConcurrency: number,
    callbacks: SchedulerCallbacks
  ) {
    this.basePath = basePath;
    this.manifest = manifest;
    this.cache = new FrameCache(cacheCapacity);
    this.maxConcurrency = Math.max(2, Math.min(4, maxConcurrency));
    this.callbacks = callbacks;
  }

  get currentManifest(): FrameManifest {
    return this.manifest;
  }

  setSimulateFailure(enabled: boolean): void {
    this.simulateFailure = enabled;
  }

  get inFlightCount(): number {
    return this.inFlight.size;
  }

  get p95DecodeMs(): number | null {
    return percentile(this.decodeSamples, 0.95);
  }

  seedFrame(index: number, bitmap: ImageBitmap, byteSize: number): void {
    if (this.disposed) {
      bitmap.close();
      return;
    }
    this.cache.set(index, bitmap, byteSize, this.targetIndex, this.scrollDirection);
  }

  resetTier(basePath: string, manifest: FrameManifest): void {
    this.abortAllInFlight();
    this.queuedIndices = [];
    this.cache.clear();
    this.basePath = basePath;
    this.manifest = manifest;
    this.consecutiveStalls = 0;
  }

  requestAround(targetIndex: number, direction: -1 | 0 | 1): void {
    if (this.disposed) return;

    this.targetIndex = Math.min(
      this.manifest.frame_count - 1,
      Math.max(0, targetIndex)
    );
    this.scrollDirection = direction;

    // Cancel stale requests far from the active target when rapidly scrubbing.
    const staleThreshold = this.manifest.fps === 60 ? 20 : 12;
    for (const [idx, req] of this.inFlight.entries()) {
      if (idx !== this.targetIndex && Math.abs(idx - this.targetIndex) > staleThreshold) {
        req.controller.abort();
        this.inFlight.delete(idx);
        this.abortedCount += 1;
      }
    }

    const dir = direction === 0 ? 1 : direction;
    const candidates = [
      this.targetIndex,
      this.targetIndex + dir,
      this.targetIndex + dir * 2,
      this.targetIndex + dir * 3,
      this.targetIndex - dir,
      this.targetIndex + dir * 4,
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

  private pumpQueue(): void {
    if (this.disposed) return;
    while (
      this.inFlight.size < this.maxConcurrency &&
      this.queuedIndices.length > 0
    ) {
      const nextIndex = this.queuedIndices.shift();
      if (nextIndex === undefined) break;
      if (this.cache.has(nextIndex) || this.inFlight.has(nextIndex)) continue;
      void this.loadFrame(nextIndex);
    }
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

      const decodeStart = performance.now();
      const bitmap = await createImageBitmap(blob);
      const decodeMs = performance.now() - decodeStart;

      if (controller.signal.aborted || this.disposed) {
        bitmap.close();
        return;
      }

      this.decodedPayloadBytes += blob.size;
      const latestWire = measureLatestResourceWireBytes(url);
      if (latestWire === 0) {
        this.cachedHitCount += 1;
      } else {
        this.wireTransferredBytes += latestWire ?? blob.size;
      }
      this.totalTransferredBytes = this.wireTransferredBytes;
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
