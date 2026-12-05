export type PresentationMode = "editorial" | "30fps" | "60fps";
export type CinematicTier = "30fps" | "60fps";
export type RendererKind = "video" | "video-canvas" | "frames";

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

export interface VideoTierSpec {
  readonly tier: "premium" | "standard";
  readonly filename: string;
  readonly path: string;
  readonly fps: 30 | 60;
  readonly width: number;
  readonly height: number;
  readonly frame_count: number;
  readonly source_duration: number;
  readonly source_fps: number;
  readonly source_frame_stride: 1 | 2;
  readonly gop_seconds: number;
  readonly gop_frames: number;
  readonly keyframe_count: number;
  readonly closed_gop: boolean;
  readonly crf: number;
  readonly mime: string;
  readonly color_space: string;
  readonly size_bytes: number;
  readonly size_mb: number;
  readonly avg_mbps: number;
  readonly sample_ssim: number | null;
  readonly sample_psnr: number | null;
}

export interface VideoManifest {
  readonly source: string;
  readonly source_duration: number;
  readonly source_fps: number;
  readonly source_frames: number;
  readonly shot_boundaries: readonly number[];
  readonly tiers: {
    readonly premium: VideoTierSpec;
    readonly standard: VideoTierSpec;
  };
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
    | "viewport-mobile"
    | "coarse-pointer-phone"
    | "reduced-motion"
    | "save-data"
    | "slow-connection"
    | "no-image-bitmap";
  readonly viewportWidth: number;
  readonly viewportHeight: number;
  readonly coarsePointer: boolean;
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

export interface EngineDiagnostics {
  readonly renderer: RendererKind;
  readonly mode: PresentationMode;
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
  readonly currentShot: ShotSegment;
  readonly currentChapter: ChapterDefinition;
  readonly cacheSize: number;
  readonly cacheCapacity: number;
  readonly estimatedDecodedMiB: number;
  readonly cacheHits: number;
  readonly cacheMisses: number;
  readonly inFlightCount: number;
  readonly abortedCount: number;
  readonly evictedCount: number;
  readonly failedRequests: number;
  readonly consecutiveStalls: number;
  readonly totalTransferredBytes: number;
  readonly wireTransferredBytes: number;
  readonly decodedPayloadBytes: number;
  readonly cachedHitCount: number;
  readonly budgetLimitBytes: number | null;
  readonly budgetExceeded: boolean;
  readonly lastDecodeMs: number | null;
  readonly p95DecodeMs: number | null;
  readonly lastDrawMs: number | null;
  readonly p95DrawMs: number | null;
  readonly lastSeekMs: number | null;
  readonly p95SeekMs: number | null;
  readonly canvasResolution: { readonly width: number; readonly height: number };
  readonly benchmark: BenchmarkMetrics | null;
  readonly fallbackReason: string | null;
}
