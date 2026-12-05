/**
 * Measures actual HTTP wire transfers via PerformanceResourceTiming rather than
 * summing decoded blob lengths on 0-byte browser memory/disk cache hits.
 */

export interface WireTransferSnapshot {
  readonly wireBytes: number;
  readonly decodedBytes: number;
  readonly resourceRequests: number;
  readonly cacheHits: number;
}

export class WireTransferMonitor {
  private readonly pathPrefixes: readonly string[];
  private processedCount = 0;
  private wireBytes = 0;
  private decodedBytes = 0;
  private resourceRequests = 0;
  private cacheHits = 0;

  constructor(pathPrefixes: readonly string[]) {
    this.pathPrefixes = pathPrefixes;
    // Establish baseline after prior resources so session accounting starts from 0.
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
      // Resource buffer cleared externally; reset pointer safely.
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
      this.decodedBytes += decoded;
      if (transfer === 0 && decoded > 0) {
        this.cacheHits += 1;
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
    this.decodedBytes = 0;
    this.resourceRequests = 0;
    this.cacheHits = 0;
    this.syncBaseline();
  }

  snapshot(): WireTransferSnapshot {
    this.ingestNewEntries();
    return {
      wireBytes: this.wireBytes,
      decodedBytes: this.decodedBytes,
      resourceRequests: this.resourceRequests,
      cacheHits: this.cacheHits,
    };
  }
}

export function measureLatestResourceWireBytes(urlFragment: string): number | null {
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
      return typeof entry.transferSize === "number" ? entry.transferSize : null;
    }
  }
  return null;
}
