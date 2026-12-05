/**
 * Tracks actual HTTP wire transfers via PerformanceResourceTiming rather than
 * summing compressed blob sizes on 0-byte browser memory/disk cache hits.
 */

export interface WireTransferSnapshot {
  readonly wireBytes: number;
  readonly compressedProcessedBytes: number;
  readonly resourceRequests: number;
  readonly httpCacheHits: number;
}

export class WireTransferMonitor {
  private readonly pathPrefixes: readonly string[];
  private processedCount = 0;
  private wireBytes = 0;
  private compressedProcessedBytes = 0;
  private resourceRequests = 0;
  private httpCacheHits = 0;

  constructor(pathPrefixes: readonly string[]) {
    this.pathPrefixes = pathPrefixes;
    this.syncBaseline();
  }

  private getResourceEntries(): PerformanceResourceTiming[] {
    if (
      typeof performance === "undefined" ||
      typeof performance.getEntriesByType !== "function"
    ) {
      return [];
    }
    return performance.getEntriesByType("resource") as PerformanceResourceTiming[];
  }

  private matches(url: string): boolean {
    return this.pathPrefixes.some((prefix) => url.includes(prefix));
  }

  private ingestNewEntries(): void {
    const entries = this.getResourceEntries();
    if (entries.length < this.processedCount) {
      this.processedCount = 0;
    }

    for (let i = this.processedCount; i < entries.length; i += 1) {
      const entry = entries[i];
      if (!entry || !this.matches(entry.name)) continue;

      this.resourceRequests += 1;
      const transfer = typeof entry.transferSize === "number" ? entry.transferSize : 0;
      const decoded =
        typeof entry.decodedBodySize === "number" ? entry.decodedBodySize : 0;

      this.wireBytes += transfer;
      this.compressedProcessedBytes += decoded;
      if (transfer === 0 && decoded > 0) {
        this.httpCacheHits += 1;
      }
    }

    this.processedCount = entries.length;
  }

  syncBaseline(): void {
    const entries = this.getResourceEntries();
    this.processedCount = entries.length;
  }

  reset(): void {
    this.wireBytes = 0;
    this.compressedProcessedBytes = 0;
    this.resourceRequests = 0;
    this.httpCacheHits = 0;
    this.syncBaseline();
  }

  snapshot(): WireTransferSnapshot {
    this.ingestNewEntries();
    return {
      wireBytes: this.wireBytes,
      compressedProcessedBytes: this.compressedProcessedBytes,
      resourceRequests: this.resourceRequests,
      httpCacheHits: this.httpCacheHits,
    };
  }
}

export function measureLatestResourceTransfer(
  urlFragment: string
): { wireBytes: number; isCacheHit: boolean } | null {
  if (
    typeof performance === "undefined" ||
    typeof performance.getEntriesByType !== "function"
  ) {
    return null;
  }
  const entries = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
  for (let i = entries.length - 1; i >= 0; i -= 1) {
    const entry = entries[i];
    if (entry && entry.name.includes(urlFragment)) {
      const transfer = typeof entry.transferSize === "number" ? entry.transferSize : 0;
      const decoded =
        typeof entry.decodedBodySize === "number" ? entry.decodedBodySize : 0;
      return {
        wireBytes: transfer,
        isCacheHit: transfer === 0 && decoded > 0,
      };
    }
  }
  return null;
}
