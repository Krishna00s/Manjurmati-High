interface CacheEntry {
  readonly index: number;
  readonly bitmap: ImageBitmap;
  readonly byteSize: number;
  lastUsedAt: number;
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

  findNearest(targetIndex: number): { index: number; bitmap: ImageBitmap } | null {
    let best: CacheEntry | null = null;
    let bestDistance = Infinity;
    for (const entry of this.entries.values()) {
      const distance = Math.abs(entry.index - targetIndex);
      if (distance < bestDistance) {
        bestDistance = distance;
        best = entry;
      }
    }
    return best ? { index: best.index, bitmap: best.bitmap } : null;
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
      // Prefer evicting frames behind the scroll direction and farther from target.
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
