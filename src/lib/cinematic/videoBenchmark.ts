import {
  getDeviceMemoryGb,
  getHardwareConcurrency,
  getNetworkInfo,
} from "./eligibility";
import type { BenchmarkMetrics, CinematicTier, VideoManifest } from "./types";
import { measureLatestResourceWireBytes } from "./wireTransfer";

const PROBE_TIMEOUT_MS = 2500;
const PROBE_RANGE_HEADER = "bytes=0-524287"; // 512 KB bounded Range probe on Standard tier

// Minimum sustained HTTP throughput to stream closed-GOP 0.5s MP4s smoothly on 4G:
// Standard (~3.74 Mbps avg) requires >= 4.5 Mbps; Premium (~6.42 Mbps avg, 60fps) requires >= 12 Mbps.
const MIN_STANDARD_MBPS = 4.5;
const MIN_PREMIUM_MBPS = 12.0;

export interface VideoBenchmarkOutcome {
  readonly metrics: BenchmarkMetrics;
  readonly selectedTier: CinematicTier | null;
}

export async function verifyVideoRangeSupport(
  assetUrl: string,
  externalSignal?: AbortSignal
): Promise<{ supported: boolean; reason: string; bytesRead: number }> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS);
  const onExternalAbort = () => controller.abort();
  externalSignal?.addEventListener("abort", onExternalAbort, { once: true });

  try {
    const res = await fetch(assetUrl, {
      headers: { Range: "bytes=0-1023" },
      signal: controller.signal,
    });
    if (res.status !== 206) {
      controller.abort();
      return {
        supported: false,
        bytesRead: 0,
        reason: `HTTP byte-range (206) unavailable (HTTP ${res.status}); using editorial fallback`,
      };
    }
    const buf = await res.arrayBuffer();
    return { supported: true, bytesRead: buf.byteLength, reason: "HTTP 206 Range verified" };
  } catch (err) {
    return {
      supported: false,
      bytesRead: 0,
      reason: err instanceof Error ? err.message : "Asset unavailable for Range probe",
    };
  } finally {
    window.clearTimeout(timeoutId);
    externalSignal?.removeEventListener("abort", onExternalAbort);
  }
}

export async function runVideoAdaptiveProbe(
  manifest: VideoManifest,
  externalSignal?: AbortSignal
): Promise<VideoBenchmarkOutcome> {
  const controller = new AbortController();
  let timedOut = false;

  const timeoutId = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, PROBE_TIMEOUT_MS);

  const onExternalAbort = () => controller.abort();
  externalSignal?.addEventListener("abort", onExternalAbort, { once: true });

  const net = getNetworkInfo();
  const deviceHints = {
    deviceMemoryGb: getDeviceMemoryGb(),
    hardwareConcurrency: getHardwareConcurrency(),
    effectiveType: typeof net?.effectiveType === "string" ? net.effectiveType : null,
    downlinkMbps:
      typeof net?.downlink === "number" && Number.isFinite(net.downlink)
        ? net.downlink
        : null,
    saveData: Boolean(net?.saveData),
  };

  // Probe ONLY the smaller standard tier's initial 512 KB moov+GOP byte range.
  // Require HTTP 206 Partial Content so non-Range hosts fall back cleanly without full downloads.
  const probeUrl = `${manifest.tiers.standard.path}`;
  const probeStart = performance.now();

  try {
    const probeVideoSupport = document.createElement("video");
    const canPlayStandard = probeVideoSupport.canPlayType(manifest.tiers.standard.mime);
    const canPlayPremium = probeVideoSupport.canPlayType(manifest.tiers.premium.mime);
    if (!canPlayStandard) {
      return {
        selectedTier: null,
        metrics: {
          completed: true,
          timedOut: false,
          selectedMode: "editorial",
          reason: "Browser reported unsupported H.264 High MP4 profile",
          sampleFramesAttempted: 1,
          sampleFramesSucceeded: 0,
          totalTransferBytes: 0,
          elapsedMs: performance.now() - probeStart,
          fetchThroughputMbps: null,
          decodeLatencyMs: { median: null, p95: null },
          drawIntervalMs: {
            median: null,
            p95: null,
            droppedOver16ms: 0,
            droppedOver33ms: 0,
          },
          deviceHints,
        },
      };
    }

    const res = await fetch(probeUrl, {
      headers: { Range: PROBE_RANGE_HEADER },
      signal: controller.signal,
    });
    if (res.status !== 206) {
      controller.abort();
      return {
        selectedTier: null,
        metrics: {
          completed: true,
          timedOut: false,
          selectedMode: "editorial",
          reason: `HTTP 206 Partial Content unavailable (HTTP ${res.status}); keeping editorial fallback`,
          sampleFramesAttempted: 1,
          sampleFramesSucceeded: 0,
          totalTransferBytes: 0,
          elapsedMs: performance.now() - probeStart,
          fetchThroughputMbps: null,
          decodeLatencyMs: { median: null, p95: null },
          drawIntervalMs: {
            median: null,
            p95: null,
            droppedOver16ms: 0,
            droppedOver33ms: 0,
          },
          deviceHints,
        },
      };
    }

    const buf = await res.arrayBuffer();
    const fetchMs = Math.max(1, performance.now() - probeStart);
    const measuredWireBytes = measureLatestResourceWireBytes(probeUrl);
    const wireBytes = measuredWireBytes !== null ? measuredWireBytes : buf.byteLength;
    const throughputMbps =
      measuredWireBytes === 0
        ? 100 // Warm HTTP cache hit on probe range
        : (buf.byteLength * 8) / (fetchMs * 1000);

    const hwCapable60 =
      Boolean(canPlayPremium) &&
      (deviceHints.deviceMemoryGb === null || deviceHints.deviceMemoryGb >= 8) &&
      (deviceHints.hardwareConcurrency === null || deviceHints.hardwareConcurrency >= 4) &&
      deviceHints.effectiveType !== "3g";

    let selectedTier: CinematicTier | null = null;
    let reason = "";

    if (throughputMbps < MIN_STANDARD_MBPS) {
      selectedTier = null;
      reason = `Measured bandwidth (${throughputMbps.toFixed(1)} Mbps) below 4.5 Mbps standard budget; keeping editorial`;
    } else if (hwCapable60 && throughputMbps >= MIN_PREMIUM_MBPS) {
      selectedTier = "60fps";
      reason = `HTTP 206 verified; bandwidth (${throughputMbps.toFixed(1)} Mbps) supports 60 FPS Premium MP4`;
    } else {
      selectedTier = "30fps";
      reason = `HTTP 206 verified; bandwidth (${throughputMbps.toFixed(1)} Mbps) matched 30 FPS Standard MP4 (Premium untouched)`;
    }

    return {
      selectedTier,
      metrics: {
        completed: true,
        timedOut: false,
        selectedMode: selectedTier ?? "editorial",
        reason,
        sampleFramesAttempted: 1,
        sampleFramesSucceeded: 1,
        totalTransferBytes: wireBytes,
        elapsedMs: fetchMs,
        fetchThroughputMbps: Number(throughputMbps.toFixed(2)),
        decodeLatencyMs: { median: null, p95: null },
        drawIntervalMs: {
          median: null,
          p95: null,
          droppedOver16ms: 0,
          droppedOver33ms: 0,
        },
        deviceHints,
      },
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Video probe failed unexpectedly";
    return {
      selectedTier: null,
      metrics: {
        completed: !timedOut,
        timedOut,
        selectedMode: "editorial",
        reason: timedOut ? "Video probe exceeded 2500ms timeout; keeping editorial" : message,
        sampleFramesAttempted: 1,
        sampleFramesSucceeded: 0,
        totalTransferBytes: 0,
        elapsedMs: performance.now() - probeStart,
        fetchThroughputMbps: null,
        decodeLatencyMs: { median: null, p95: null },
        drawIntervalMs: {
          median: null,
          p95: null,
          droppedOver16ms: 0,
          droppedOver33ms: 0,
        },
        deviceHints,
      },
    };
  } finally {
    window.clearTimeout(timeoutId);
    externalSignal?.removeEventListener("abort", onExternalAbort);
  }
}
