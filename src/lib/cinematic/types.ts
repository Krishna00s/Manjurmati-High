export type PresentationMode = "editorial" | "30fps" | "60fps";
export type CinematicTier = "30fps" | "60fps";
export type LoaderStage = "assessing" | "buffering" | "ready" | "fallback";

export interface FrameManifest {
  readonly fps: 30 | 60;
  readonly width: number;
  readonly height: number;
  readonly frame_count: number;
  readonly source_duration: number;
  readonly source_fps: number;
  readonly source_frame_stride: 1 | 2;
  readonly first_index: number;
  readonly pattern: string;
}

export interface TierDescriptor {
  readonly tier: CinematicTier;
  readonly basePath: string;
  readonly manifestUrl: string;
  readonly expectedFps: 30 | 60;
  readonly expectedWidth: number;
  readonly expectedHeight: number;
  readonly expectedCount: number;
  readonly expectedStride: 1 | 2;
}

export interface ShotSegment {
  readonly shot: number;
  readonly sourceStartFrame: number;
  readonly sourceEndFrame: number;
  readonly timeStart: number;
  readonly timeEnd: number;
  readonly subject: string;
}

export interface ChapterDefinition {
  readonly id: string;
  readonly title: string;
  readonly timeStart: number;
  readonly timeEnd: number;
  readonly surfaceToken: "paper" | "mist" | "lab-sage" | "ink";
  readonly inkToken: "ink" | "paper";
  readonly allowOverlay: boolean;
}

export interface EligibilityReport {
  readonly eligible: boolean;
  readonly reason:
    | "ok"
    | "viewport-below-desktop"
    | "coarse-or-no-fine-pointer"
    | "no-hover-capability"
    | "reduced-motion"
    | "save-data"
    | "slow-connection"
    | "no-image-bitmap";
  readonly minDesktopWidthPx: number;
  readonly viewportWidth: number;
  readonly viewportHeight: number;
  readonly finePointer: boolean;
  readonly coarsePointer: boolean;
  readonly canHover: boolean;
  readonly reducedMotion: boolean;
  readonly saveData: boolean;
  readonly effectiveType: string | null;
}

export interface BenchmarkMetrics {
  readonly completed: boolean;
  readonly timedOut: boolean;
  readonly selectedMode: PresentationMode;
  readonly reason: string;
  readonly sampleFramesAttempted: number;
  readonly sampleFramesSucceeded: number;
  readonly totalTransferBytes: number;
  readonly elapsedMs: number;
  readonly fetchThroughputMbps: number | null;
  readonly decodeLatencyMs: {
    readonly median: number | null;
    readonly p95: number | null;
  };
  readonly drawIntervalMs: {
    readonly median: number | null;
    readonly p95: number | null;
    readonly droppedOver16ms: number;
    readonly droppedOver33ms: number;
  };
  readonly deviceHints: {
    readonly deviceMemoryGb: number | null;
    readonly hardwareConcurrency: number | null;
    readonly effectiveType: string | null;
    readonly downlinkMbps: number | null;
    readonly saveData: boolean;
  };
}

export interface LoaderTelemetry {
  readonly stage: LoaderStage;
  readonly message: string;
  readonly decodedStartupFrames: number;
  readonly targetStartupFrames: number;
  readonly startupBytes: number;
  readonly startupMs: number | null;
}

export interface EngineDiagnostics {
  readonly renderer: "canvas-webp";
  readonly mode: PresentationMode;
  readonly sourceTargetFps: 0 | 30 | 60;
  readonly achievedPresentFps: number;
  readonly sourceAvailable: {
    readonly "30fps": boolean;
    readonly "60fps": boolean;
  };
  readonly lenisActive: boolean;
  readonly progress: number;
  readonly sourceTime: number;
  readonly sourceFrame: number;
  readonly targetFrameIndex: number;
  readonly drawnFrameIndex: number | null;
  readonly frameLag: number | null;
  readonly currentShot: ShotSegment;
  readonly currentChapter: ChapterDefinition;
  readonly cacheSize: number;
  readonly cacheCapacity: number;
  readonly compressedCacheCount: number;
  readonly compressedCacheMB: number;
  readonly anchorCount: number;
  readonly estimatedDecodedMiB: number;
  readonly memoryCacheHits: number;
  readonly memoryCacheMisses: number;
  readonly compressedCacheHits: number;
  readonly httpCacheHits: number;
  readonly uniqueFramesRequested: number;
  readonly framesPresented: number;
  readonly inFlightCount: number;
  readonly abortedCount: number;
  readonly evictedCount: number;
  readonly failedRequests: number;
  readonly consecutiveStalls: number;
  readonly wireTransferredBytes: number;
  readonly projectedWireBytes: number;
  readonly compressedProcessedBytes: number;
  readonly wireBudgetBytes: number | null;
  readonly remainingBudgetBytes: number | null;
  readonly budgetExceeded: boolean;
  readonly throughputMbps: number | null;
  readonly lastDecodeMs: number | null;
  readonly p95DecodeMs: number | null;
  readonly lastDrawMs: number | null;
  readonly p95DrawMs: number | null;
  readonly canvasResolution: { readonly width: number; readonly height: number };
  readonly loader: LoaderTelemetry;
  readonly benchmark: BenchmarkMetrics | null;
  readonly fallbackReason: string | null;
}
