import { withBasePath } from "../site/paths";
import { SOURCE_DURATION_SECONDS, SOURCE_FPS, SOURCE_FRAME_COUNT } from "./manifest";
import type { VideoManifest, VideoTierSpec } from "./types";

export const VIDEO_MANIFEST_URL = withBasePath("/media/cinematic-video/manifest.json");

function validateTierSpec(raw: unknown, expectedTier: "premium" | "standard"): VideoTierSpec {
  if (typeof raw !== "object" || raw === null) {
    throw new Error(`Invalid video tier spec for ${expectedTier}`);
  }
  const r = raw as Record<string, unknown>;
  const expectedFps = expectedTier === "premium" ? 60 : 30;
  const expectedCount = expectedTier === "premium" ? 2967 : 1484;

  if (r.fps !== expectedFps) {
    throw new Error(`Video tier ${expectedTier} fps mismatch: ${String(r.fps)}`);
  }
  if (r.width !== 1920 || r.height !== 1080) {
    throw new Error(`Video tier ${expectedTier} dimensions invalid`);
  }
  if (r.frame_count !== expectedCount) {
    throw new Error(`Video tier ${expectedTier} frame_count mismatch`);
  }
  if (typeof r.path !== "string" || !r.path.startsWith("/media/cinematic-video/")) {
    throw new Error(`Video tier ${expectedTier} invalid path`);
  }

  return {
    ...(raw as VideoTierSpec),
    path: withBasePath(r.path),
  };
}

export async function fetchValidatedVideoManifest(
  signal?: AbortSignal
): Promise<VideoManifest> {
  const response = await fetch(VIDEO_MANIFEST_URL, {
    signal,
    cache: "force-cache",
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch video manifest (${response.status})`);
  }
  const raw: unknown = await response.json();
  if (typeof raw !== "object" || raw === null) {
    throw new Error("Invalid video manifest root object");
  }
  const r = raw as Record<string, unknown>;
  if (
    typeof r.source_duration !== "number" ||
    Math.abs(r.source_duration - SOURCE_DURATION_SECONDS) > 0.001 ||
    r.source_fps !== SOURCE_FPS ||
    r.source_frames !== SOURCE_FRAME_COUNT
  ) {
    throw new Error("Video manifest canonical source metadata mismatch");
  }
  const tiers = r.tiers as Record<string, unknown> | undefined;
  if (!tiers) {
    throw new Error("Video manifest missing tiers");
  }

  return {
    source: String(r.source ?? "Docs/Timeline 2.mov"),
    source_duration: r.source_duration,
    source_fps: SOURCE_FPS,
    source_frames: SOURCE_FRAME_COUNT,
    shot_boundaries: Array.isArray(r.shot_boundaries)
      ? (r.shot_boundaries as number[])
      : [],
    tiers: {
      premium: validateTierSpec(tiers.premium, "premium"),
      standard: validateTierSpec(tiers.standard, "standard"),
    },
  };
}
