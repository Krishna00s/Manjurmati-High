/**
 * Latest-target seek coalescer for HTMLVideoElement.
 * Prevents flooding Chrome's media pipeline with redundant overlapping seeks
 * during rapid forward/reverse scroll sweeps.
 */

export interface VideoSeekCallbacks {
  onFramePresented: (presentedTimeSec: number, seekMs: number) => void;
  onStallThresholdReached: (reason: string) => void;
}

function percentile(values: readonly number[], p: number): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil(sorted.length * p) - 1));
  return sorted[idx] ?? null;
}

export class VideoSeekController {
  private readonly video: HTMLVideoElement;
  private readonly callbacks: VideoSeekCallbacks;
  private readonly duration: number;
  private readonly fps: number;

  private pendingTargetSec: number | null = null;
  private activeSeekStartAt: number | null = null;
  private watchdogTimer: number | null = null;
  private disposed = false;

  public lastSeekMs: number | null = null;
  public consecutiveStalls = 0;
  private readonly seekSamples: number[] = [];

  private readonly onSeeked = () => {
    if (this.disposed) return;
    this.clearWatchdog();

    const seekMs =
      this.activeSeekStartAt !== null ? performance.now() - this.activeSeekStartAt : 0;
    this.activeSeekStartAt = null;
    this.lastSeekMs = seekMs;
    if (seekMs > 0) {
      this.seekSamples.push(seekMs);
      if (this.seekSamples.length > 40) {
        this.seekSamples.shift();
      }
    }
    this.consecutiveStalls = 0;

    this.callbacks.onFramePresented(this.video.currentTime, seekMs);

    if (this.pendingTargetSec !== null) {
      const nextTarget = this.pendingTargetSec;
      this.pendingTargetSec = null;
      this.dispatchSeek(nextTarget);
    }
  };

  private readonly onError = () => {
    if (this.disposed) return;
    this.clearWatchdog();
    this.consecutiveStalls += 1;
    if (this.consecutiveStalls >= 3) {
      this.callbacks.onStallThresholdReached("Video decode/network error during scrub");
    }
  };

  constructor(
    video: HTMLVideoElement,
    duration: number,
    fps: number,
    callbacks: VideoSeekCallbacks
  ) {
    this.video = video;
    this.duration = duration;
    this.fps = fps;
    this.callbacks = callbacks;

    this.video.addEventListener("seeked", this.onSeeked);
    this.video.addEventListener("error", this.onError);
  }

  get p95SeekMs(): number | null {
    return percentile(this.seekSamples, 0.95);
  }

  requestTime(rawTargetSec: number): void {
    if (this.disposed) return;
    const minStep = 1 / Math.max(30, this.fps);
    const maxSec = Math.max(0, this.duration - minStep);
    const targetSec = Math.min(maxSec, Math.max(0, rawTargetSec));

    if (!this.video.seeking && Math.abs(this.video.currentTime - targetSec) < 0.004) {
      return;
    }

    if (this.video.seeking || this.video.readyState < 1) {
      this.pendingTargetSec = targetSec;
      return;
    }

    this.dispatchSeek(targetSec);
  }

  flushPendingIfReady(): void {
    if (this.disposed) return;
    if (this.pendingTargetSec !== null && !this.video.seeking && this.video.readyState >= 1) {
      const target = this.pendingTargetSec;
      this.pendingTargetSec = null;
      this.dispatchSeek(target);
    }
  }

  private dispatchSeek(targetSec: number): void {
    if (this.disposed) return;
    this.clearWatchdog();
    this.activeSeekStartAt = performance.now();
    this.watchdogTimer = window.setTimeout(() => {
      if (this.disposed) return;
      this.consecutiveStalls += 1;
      if (this.consecutiveStalls >= 3) {
        this.callbacks.onStallThresholdReached(
          `Video seek exceeded 1500ms (${this.consecutiveStalls} consecutive stalls)`
        );
      } else if (this.pendingTargetSec !== null) {
        const next = this.pendingTargetSec;
        this.pendingTargetSec = null;
        this.dispatchSeek(next);
      }
    }, 1500);

    try {
      this.video.currentTime = targetSec;
    } catch {
      this.clearWatchdog();
    }
  }

  private clearWatchdog(): void {
    if (this.watchdogTimer !== null) {
      window.clearTimeout(this.watchdogTimer);
      this.watchdogTimer = null;
    }
  }

  dispose(): void {
    this.disposed = true;
    this.pendingTargetSec = null;
    this.clearWatchdog();
    this.video.removeEventListener("seeked", this.onSeeked);
    this.video.removeEventListener("error", this.onError);
  }
}
