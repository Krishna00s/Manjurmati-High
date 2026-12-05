import { withBasePath } from "../site/paths";
import type {
  ChapterDefinition,
  CinematicTier,
  FrameManifest,
  ShotSegment,
  TierDescriptor,
} from "./types";

export const SOURCE_DURATION_SECONDS = 49.45;
export const SOURCE_FPS = 60;
export const SOURCE_FRAME_COUNT = 2967;

// Verified inclusive-start / exclusive-end source-frame boundaries from Timeline 2.mov
export const SHOT_BOUNDARIES = [
  0, 540, 706, 842, 1132, 1270, 1437, 1498, 1661, 1801, 2281, 2632, 2967,
] as const;

const SHOT_SUBJECTS = [
  "Gate approach/opening",
  "Achievement board",
  "Corridor",
  "Window grille/exterior",
  "Atal Tinkering Labs plaque",
  "Water irrigation and bridge models",
  "Robotic arm and sensor rover",
  "Lab wide pan",
  "Telescope and geometric solids",
  "Students in courtyard",
  "Upper-floor terrace architecture",
  "Campus walkway",
] as const;

export const TIER_DESCRIPTORS: Record<CinematicTier, TierDescriptor> = {
  "30fps": {
    tier: "30fps",
    basePath: withBasePath("/media/cinematic/1080p-30fps"),
    manifestUrl: withBasePath("/media/cinematic/1080p-30fps/manifest.json"),
    expectedFps: 30,
    expectedWidth: 1920,
    expectedHeight: 1080,
    expectedCount: 1484,
    expectedStride: 2,
  },
  "60fps": {
    tier: "60fps",
    basePath: withBasePath("/media/cinematic/1080p-60fps"),
    manifestUrl: withBasePath("/media/cinematic/1080p-60fps/manifest.json"),
    expectedFps: 60,
    expectedWidth: 1920,
    expectedHeight: 1080,
    expectedCount: 2967,
    expectedStride: 1,
  },
};

export const SHOTS: readonly ShotSegment[] = SHOT_SUBJECTS.map((subject, idx) => {
  const start = SHOT_BOUNDARIES[idx]!;
  const endExclusive = SHOT_BOUNDARIES[idx + 1]!;
  return {
    shot: idx + 1,
    sourceStartFrame: start,
    sourceEndFrame: endExclusive - 1,
    timeStart: start / SOURCE_FPS,
    timeEnd: endExclusive / SOURCE_FPS,
    subject,
  };
});

// Provisional diagnostic groupings pending Phase 02 art-direction approval.
export const CHAPTERS: readonly ChapterDefinition[] = [
  {
    id: "gate",
    title: "Gate Entrance (Provisional)",
    timeStart: 0,
    timeEnd: 9,
    surfaceToken: "paper",
    inkToken: "ink",
    allowOverlay: true,
  },
  {
    id: "corridor-and-campus",
    title: "Corridor & Signage (Provisional)",
    timeStart: 9,
    timeEnd: 18.8667,
    surfaceToken: "mist",
    inkToken: "ink",
    allowOverlay: false,
  },
  {
    id: "discovery-lab",
    title: "Tinkering & Laboratory (Provisional)",
    timeStart: 18.8667,
    timeEnd: 30.0167,
    surfaceToken: "lab-sage",
    inkToken: "ink",
    allowOverlay: false,
  },
  {
    id: "courtyard-life",
    title: "Courtyard Assembly (Provisional)",
    timeStart: 30.0167,
    timeEnd: 38.0167,
    surfaceToken: "paper",
    inkToken: "ink",
    allowOverlay: false,
  },
  {
    id: "architecture-walkway",
    title: "Upper Terrace & Walkway (Provisional)",
    timeStart: 38.0167,
    timeEnd: SOURCE_DURATION_SECONDS,
    surfaceToken: "ink",
    inkToken: "paper",
    allowOverlay: false,
  },
];

export function clampProgress(progress: number): number {
  if (!Number.isFinite(progress)) return 0;
  return Math.min(1, Math.max(0, progress));
}

export function progressToSourceTime(
  progress: number,
  sourceDuration = SOURCE_DURATION_SECONDS
): number {
  return clampProgress(progress) * sourceDuration;
}

export function sourceTimeToSourceFrame(
  sourceTime: number,
  sourceDuration = SOURCE_DURATION_SECONDS,
  sourceFps = SOURCE_FPS,
  sourceFrameCount = SOURCE_FRAME_COUNT
): number {
  const clampedTime = Math.min(sourceDuration, Math.max(0, sourceTime));
  return Math.min(
    sourceFrameCount - 1,
    Math.max(0, Math.floor(clampedTime * sourceFps))
  );
}

export function sourceTimeToFrameIndex(
  sourceTime: number,
  fps: number,
  frameCount: number,
  sourceDuration = SOURCE_DURATION_SECONDS
): number {
  const clampedTime = Math.min(sourceDuration, Math.max(0, sourceTime));
  return Math.min(frameCount - 1, Math.max(0, Math.floor(clampedTime * fps)));
}

export function getShotAtSourceTime(sourceTime: number): ShotSegment {
  for (const shot of SHOTS) {
    if (sourceTime < shot.timeEnd) {
      return shot;
    }
  }
  return SHOTS[SHOTS.length - 1]!;
}

export function getChapterAtSourceTime(sourceTime: number): ChapterDefinition {
  for (const chapter of CHAPTERS) {
    if (sourceTime < chapter.timeEnd) {
      return chapter;
    }
  }
  return CHAPTERS[CHAPTERS.length - 1]!;
}

export function formatFrameUrl(
  basePath: string,
  manifest: FrameManifest,
  index: number
): string {
  const safeIndex = Math.min(
    manifest.frame_count - 1,
    Math.max(manifest.first_index, index)
  );
  const padded = String(safeIndex).padStart(6, "0");
  const relative = manifest.pattern.replace("%06d", padded);
  return `${basePath}/${relative}`;
}

export function validateManifest(
  raw: unknown,
  descriptor: TierDescriptor
): FrameManifest {
  if (typeof raw !== "object" || raw === null) {
    throw new Error(`Invalid manifest payload for ${descriptor.tier}`);
  }
  const record = raw as Record<string, unknown>;
  const fps = record.fps;
  const width = record.width;
  const height = record.height;
  const frameCount = record.frame_count;
  const sourceDuration = record.source_duration;
  const sourceFps = record.source_fps;
  const stride = record.source_frame_stride;
  const firstIndex = record.first_index;
  const pattern = record.pattern;

  if (fps !== descriptor.expectedFps) {
    throw new Error(
      `Manifest fps mismatch for ${descriptor.tier}: expected ${descriptor.expectedFps}, got ${String(fps)}`
    );
  }
  if (width !== descriptor.expectedWidth || height !== descriptor.expectedHeight) {
    throw new Error(
      `Manifest dimensions mismatch for ${descriptor.tier}: got ${String(width)}x${String(height)}`
    );
  }
  if (typeof frameCount !== "number" || frameCount !== descriptor.expectedCount) {
    throw new Error(
      `Manifest frame_count mismatch for ${descriptor.tier}: expected ${descriptor.expectedCount}, got ${String(frameCount)}`
    );
  }
  if (
    typeof sourceDuration !== "number" ||
    Math.abs(sourceDuration - SOURCE_DURATION_SECONDS) > 0.001
  ) {
    throw new Error(
      `Manifest source_duration mismatch for ${descriptor.tier}: got ${String(sourceDuration)}`
    );
  }
  if (sourceFps !== SOURCE_FPS) {
    throw new Error(
      `Manifest source_fps mismatch for ${descriptor.tier}: got ${String(sourceFps)}`
    );
  }
  if (typeof stride !== "number" || stride !== descriptor.expectedStride) {
    throw new Error(
      `Manifest source_frame_stride mismatch for ${descriptor.tier}: got ${String(stride)}`
    );
  }
  if ((frameCount - 1) * stride !== SOURCE_FRAME_COUNT - 1) {
    throw new Error(
      `Manifest terminal source-frame mapping mismatch for ${descriptor.tier}`
    );
  }
  if (firstIndex !== 0) {
    throw new Error(
      `Manifest first_index mismatch for ${descriptor.tier}: got ${String(firstIndex)}`
    );
  }
  if (typeof pattern !== "string" || !pattern.includes("%06d")) {
    throw new Error(
      `Manifest pattern invalid for ${descriptor.tier}: got ${String(pattern)}`
    );
  }

  return {
    fps: descriptor.expectedFps,
    width: descriptor.expectedWidth,
    height: descriptor.expectedHeight,
    frame_count: descriptor.expectedCount,
    source_duration: sourceDuration,
    source_fps: SOURCE_FPS,
    source_frame_stride: descriptor.expectedStride,
    first_index: 0,
    pattern,
  };
}

export async function fetchValidatedManifest(
  descriptor: TierDescriptor,
  signal?: AbortSignal
): Promise<FrameManifest> {
  const response = await fetch(descriptor.manifestUrl, {
    signal,
    cache: "force-cache",
  });
  if (!response.ok) {
    throw new Error(
      `Failed to fetch manifest ${descriptor.manifestUrl}: HTTP ${response.status}`
    );
  }
  const raw: unknown = await response.json();
  return validateManifest(raw, descriptor);
}
