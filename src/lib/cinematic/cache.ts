interface CacheEntry {
  readonly index: number;
  readonly bitmap: ImageBitmap;
  readonly byteSize: number;
  lastUsedAt: number;
}

interface CompressedEntry {
  readonly index: number;
  readonly blob: Blob;
  readonly byteSize: number;
  readonly isAnchor: boolean;
  lastUsedAt: number;
}

export class CompressedBlobCache {
  private readonly entries = new Map<number, CompressedEntry>();
  private readonly maxBytes: number;
  private totalBytes = 0;
  private accessTick = 0;

  public hits = 0;
  public misses = 0;

  constructor(maxBytes = 24_000_000) {
    this.maxBytes = maxBytes;
  }

  get size(): number {
    return this.entries.size;
  }

  get bytes(): number {
    return this.totalBytes;
  }

  get anchorCount(): number {
    let count = 0;
    for (const e of this.entries.values()) {
      if (e.isAnchor) count += 1;
    }
    return count;
  }

  has(index: number): boolean {
    return this.entries.has(index);
  }

  get(index: number): Blob | null {
    const entry = this.entries.get(index);
    if (!entry) {
      this.misses += 1;
      return null;
    }
    this.hits += 1;
    this.accessTick += 1;
    entry.lastUsedAt = this.accessTick;
    return entry.blob;
  }

  set(index: number, blob: Blob, isAnchor = false): void {
    const existing = this.entries.get(index);
    if (existing) {
      this.accessTick += 1;
      this.entries.set(index, {
        index,
        blob,
        byteSize: blob.size,
        isAnchor: existing.isAnchor || isAnchor,
        lastUsedAt: this.accessTick,
      });
      return;
    }

    while (this.totalBytes + blob.size > this.maxBytes && this.entries.size > 0) {
      if (!this.evictOldestNonAnchor()) {
        this.evictOldestAny();
      }
    }

    if (blob.size <= this.maxBytes) {
      this.accessTick += 1;
      this.totalBytes += blob.size;
      this.entries.set(index, {
        index,
        blob,
        byteSize: blob.size,
        isAnchor,
        lastUsedAt: this.accessTick,
      });
    }
  }

  private evictOldestNonAnchor(): boolean {
    let oldest: CompressedEntry | null = null;
    for (const entry of this.entries.values()) {
      if (entry.isAnchor) continue;
      if (!oldest || entry.lastUsedAt < oldest.lastUsedAt) {
        oldest = entry;
      }
    }
    if (!oldest) return false;
    this.entries.delete(oldest.index);
    this.totalBytes = Math.max(0, this.totalBytes - oldest.byteSize);
    return true;
  }

  private evictOldestAny(): void {
    let oldest: CompressedEntry | null = null;
    for (const entry of this.entries.values()) {
      if (!oldest || entry.lastUsedAt < oldest.lastUsedAt) {
        oldest = entry;
      }
    }
    if (oldest) {
      this.entries.delete(oldest.index);
      this.totalBytes = Math.max(0, this.totalBytes - oldest.byteSize);
    }
  }

  clear(): void {
    this.entries.clear();
    this.totalBytes = 0;
  }
}

export class FrameCache {
  private readonly entries = new Map<number, CacheEntry>();
  private readonly capacity: number;
  private accessTick = 0;

  public hits = 0;
  public misses = 0;
  public evictedCount = 0;

  constructor(capacity = 10) {
    this.capacity = Math.max(4, Math.min(12, capacity));
  }

  get maxCapacity(): number {
    return this.capacity;
  }

  get size(): number {
    return this.entries.size;
  }

  estimateDecodedMiB(width: number, height: number): number {
    const bytesPerFrame = width * height * 4;
    return (this.entries.size * bytesPerFrame) / (1024 * 1024);
  }

  has(index: number): boolean {
    return this.entries.has(index);
  }

  get(index: number): ImageBitmap | null {
    const entry = this.entries.get(index);
    if (!entry) {
      this.misses += 1;
      return null;
    }
    this.hits += 1;
    this.accessTick += 1;
    entry.lastUsedAt = this.accessTick;
    return entry.bitmap;
  }

  peek(index: number): ImageBitmap | null {
    return this.entries.get(index)?.bitmap ?? null;
  }

  set(
    index: number,
    bitmap: ImageBitmap,
    byteSize: number,
    targetIndex: number,
    scrollDirection: -1 | 0 | 1
  ): void {
    const existing = this.entries.get(index);
    if (existing) {
      if (existing.bitmap !== bitmap) {
        existing.bitmap.close();
      }
      this.accessTick += 1;
      this.entries.set(index, {
        index,
        bitmap,
        byteSize,
        lastUsedAt: this.accessTick,
      });
      return;
    }

    while (this.entries.size >= this.capacity) {
      this.evictOne(targetIndex, scrollDirection);
    }

    this.accessTick += 1;
    this.entries.set(index, {
      index,
      bitmap,
      byteSize,
      lastUsedAt: this.accessTick,
    });
  }

  /**
   * Finds nearest decoded fallback frame while avoiding unintended backward visual jumps
   * during forward scrolling (and vice versa during reverse scrolling).
   */
  findNearest(
    targetIndex: number,
    direction: -1 | 0 | 1 = 0,
    currentDrawnIndex: number | null = null
  ): { index: number; bitmap: ImageBitmap } | null {
    let bestMonotonic: CacheEntry | null = null;
    let bestMonotonicDist = Infinity;

    let bestAny: CacheEntry | null = null;
    let bestAnyDist = Infinity;

    for (const entry of this.entries.values()) {
      const distance = Math.abs(entry.index - targetIndex);
      if (distance < bestAnyDist) {
        bestAnyDist = distance;
        bestAny = entry;
      }

      const respectsDirection =
        currentDrawnIndex === null ||
        direction === 0 ||
        (direction > 0 && targetIndex >= currentDrawnIndex && entry.index >= currentDrawnIndex) ||
        (direction < 0 && targetIndex <= currentDrawnIndex && entry.index <= currentDrawnIndex);

      if (respectsDirection && distance < bestMonotonicDist) {
        bestMonotonicDist = distance;
        bestMonotonic = entry;
      }
    }

    const chosen = bestMonotonic ?? bestAny;
    return chosen ? { index: chosen.index, bitmap: chosen.bitmap } : null;
  }

  private evictOne(targetIndex: number, scrollDirection: -1 | 0 | 1): void {
    let victim: CacheEntry | null = null;
    let highestEvictScore = -Infinity;

    for (const entry of this.entries.values()) {
      if (entry.index === targetIndex) {
        continue;
      }
      const delta = entry.index - targetIndex;
      const distance = Math.abs(delta);
      const isBehindScroll =
        scrollDirection !== 0 && Math.sign(delta) !== scrollDirection;
      const directionPenalty = isBehindScroll ? 200 : 0;
      const recencyPenalty = (this.accessTick - entry.lastUsedAt) * 0.5;
      const score = distance + directionPenalty + recencyPenalty;

      if (score > highestEvictScore) {
        highestEvictScore = score;
        victim = entry;
      }
    }

    if (!victim) {
      const first = this.entries.values().next().value;
      victim = first ?? null;
    }

    if (victim) {
      this.entries.delete(victim.index);
      victim.bitmap.close();
      this.evictedCount += 1;
    }
  }

  clear(): void {
    for (const entry of this.entries.values()) {
      entry.bitmap.close();
    }
    this.entries.clear();
  }
}
