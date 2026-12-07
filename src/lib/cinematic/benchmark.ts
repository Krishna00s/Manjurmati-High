import {
  getDeviceMemoryGb,
  getHardwareConcurrency,
  getNetworkInfo,
} from "./eligibility";
import { formatFrameUrl } from "./manifest";
import type {
  BenchmarkMetrics,
  CinematicTier,
  FrameManifest,
} from "./types";
import { measureLatestResourceTransfer } from "./wireTransfer";

const BENCHMARK_TIMEOUT_MS = 2500;
const BENCHMARK_MAX_BYTES = 1_000_000; // 1 MB provisional sample cap

// Thresholds calibrated for dual-1080p tiers (1080p/30fps ~200 KB/f, 1080p/60fps ~136 KB/f,
// 7.91 MiB decoded RGBA per frame in either tier).
const MIN_30FPS_THROUGHPUT_MBPS = 5.0;
const MIN_60FPS_THROUGHPUT_MBPS = 35.0;
// createImageBitmap runs off the main thread with bounded concurrency (3 workers).
// High-quality 1080p/30fps (~200 KB/f) is the default desktop tier; 60fps enhancement requires verified headroom.
const MAX_30FPS_DECODE_MEDIAN_MS = 25;
const MAX_30FPS_DECODE_P95_MS = 45;
const MAX_30FPS_DRAW_P95_MS = 35;
const MAX_60FPS_DECODE_MEDIAN_MS = 10;
const MAX_60FPS_DECODE_P95_MS = 18;
const MAX_60FPS_DRAW_P95_MS = 17.5;

export interface BenchmarkOutcome {
  readonly metrics: BenchmarkMetrics;
  readonly selectedTier: CinematicTier | null;
  readonly seededFrames: Map<number, { bitmap: ImageBitmap; blob: Blob; byteSize: number }>;
}

interface SampleFrameResult {
  readonly index: number;
  readonly bitmap: ImageBitmap;
  readonly blob: Blob;
  readonly byteSize: number;
  readonly fetchMs: number;
  readonly decodeMs: number;
}

function median(values: readonly number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return ((sorted[mid - 1] ?? 0) + (sorted[mid] ?? 0)) / 2;
  }
  return sorted[mid] ?? null;
}

function p95(values: readonly number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(
    sorted.length - 1,
    Math.max(0, Math.ceil(sorted.length * 0.95) - 1)
  );
  return sorted[idx] ?? null;
}

interface SampleBatchResult {
  readonly samples: SampleFrameResult[];
  readonly wallFetchMs: number;
}

async function fetchAndDecodeSample(
  basePath: string,
  manifest: FrameManifest,
  indices: readonly number[],
  signal: AbortSignal,
  runningTransferBytes: { total: number }
): Promise<SampleBatchResult> {
  const normalized = indices.map((raw) =>
    Math.min(manifest.frame_count - 1, Math.max(0, raw))
  );
  if (
    normalized.length === 0 ||
    signal.aborted ||
    runningTransferBytes.total >= BENCHMARK_MAX_BYTES
  ) {
    return { samples: [], wallFetchMs: 0 };
  }

  // Probe frames concurrently (matching FrameScheduler HTTP/2–HTTP/3 pipelining)
  // so measured throughput reflects parallel CDN delivery rather than sequential RTT.
  const batchFetchStart = performance.now();
  let maxFetchEnd = batchFetchStart;

  const settled = await Promise.all(
    normalized.map(async (index): Promise<SampleFrameResult | null> => {
      if (signal.aborted || runningTransferBytes.total >= BENCHMARK_MAX_BYTES) {
        return null;
      }
      const url = formatFrameUrl(basePath, manifest, index);
      const fetchStart = performance.now();
      const response = await fetch(url, { signal, cache: "force-cache" });
      if (!response.ok) {
        throw new Error(`Sample fetch failed (${response.status}): ${url}`);
      }
      const blob = await response.blob();
      const fetchDone = performance.now();
      if (fetchDone > maxFetchEnd) {
        maxFetchEnd = fetchDone;
      }
      const fetchMs = fetchDone - fetchStart;
      const transfer = measureLatestResourceTransfer(url);
      runningTransferBytes.total += transfer ? transfer.wireBytes : blob.size;

      const decodeStart = performance.now();
      const bitmap = await createImageBitmap(blob);
      const decodeMs = performance.now() - decodeStart;

      if (signal.aborted) {
        bitmap.close();
        return null;
      }

      return {
        index,
        bitmap,
        blob,
        byteSize: blob.size,
        fetchMs,
        decodeMs,
      };
    })
  );

  const results = settled.filter((s): s is SampleFrameResult => s !== null);
  const wallFetchMs = Math.max(1, maxFetchEnd - batchFetchStart);
  return { samples: results, wallFetchMs };
}

async function measureCanvasDrawIntervals(
  samples: readonly SampleFrameResult[],
  signal: AbortSignal
): Promise<number[]> {
  if (samples.length === 0 || signal.aborted) return [];

  // Draw at full native asset resolution (1920x1080) to measure true 1080p compositing cost.
  const canvas = document.createElement("canvas");
  canvas.width = samples[0]!.bitmap.width;
  canvas.height = samples[0]!.bitmap.height;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return [];

  return new Promise<number[]>((resolve) => {
    const intervals: number[] = [];
    let step = 0;
    let lastTimestamp = performance.now();

    const tick = (now: number) => {
      if (signal.aborted) {
        resolve(intervals);
        return;
      }
      if (step > 0) {
        intervals.push(now - lastTimestamp);
      }
      lastTimestamp = now;

      const sample = samples[step % samples.length]!;
      ctx.drawImage(sample.bitmap, 0, 0, canvas.width, canvas.height);
      step += 1;

      if (step >= 4) {
        resolve(intervals);
        return;
      }
      requestAnimationFrame(tick);
    };

    requestAnimationFrame(tick);
  });
}

function closeSampleList(samples: readonly SampleFrameResult[]): void {
  for (const s of samples) {
    s.bitmap.close();
  }
}

export async function runAdaptiveBenchmark(
  manifests: {
    "30fps": { basePath: string; manifest: FrameManifest };
    "60fps": { basePath: string; manifest: FrameManifest } | null;
  },
  externalSignal?: AbortSignal
): Promise<BenchmarkOutcome> {
  const controller = new AbortController();
  let timedOut = false;

  const timeoutId = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, BENCHMARK_TIMEOUT_MS);

  const onExternalAbort = () => controller.abort();
  externalSignal?.addEventListener("abort", onExternalAbort, { once: true });

  const net = getNetworkInfo();
  const deviceHints = {
    deviceMemoryGb: getDeviceMemoryGb(),
    hardwareConcurrency: getHardwareConcurrency(),
    effectiveType:
      typeof net?.effectiveType === "string" ? net.effectiveType : null,
    downlinkMbps:
      typeof net?.downlink === "number" && Number.isFinite(net.downlink)
        ? net.downlink
        : null,
    saveData: Boolean(net?.saveData),
  };

  const startedAt = performance.now();
  const transferTracker = { total: 0 };
  let samples30: SampleFrameResult[] = [];
  let samples60: SampleFrameResult[] = [];

  try {
    // Step 1: Probe 3 representative 1080p/30fps frames (~400 KB total) concurrently across distinct shots.
    const batch30 = await fetchAndDecodeSample(
      manifests["30fps"].basePath,
      manifests["30fps"].manifest,
      [0, 353, 900],
      controller.signal,
      transferTracker
    );
    samples30 = batch30.samples;

    if (samples30.length < 2 || controller.signal.aborted) {
      closeSampleList(samples30);
      return {
        selectedTier: null,
        seededFrames: new Map(),
        metrics: {
          completed: !timedOut,
          timedOut,
          selectedMode: "editorial",
          reason: timedOut
            ? "Benchmark timed out before 1080p sample completed"
            : "Insufficient 1080p sample frames decoded",
          sampleFramesAttempted: 3,
          sampleFramesSucceeded: samples30.length,
          totalTransferBytes: transferTracker.total,
          elapsedMs: performance.now() - startedAt,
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

    const drawIntervals30 = await measureCanvasDrawIntervals(
      samples30,
      controller.signal
    );
    const decode30 = samples30.map((s) => s.decodeMs);
    const bytes30 = samples30.reduce((sum, s) => sum + s.byteSize, 0);
    const throughput30Mbps =
      batch30.wallFetchMs > 0 ? (bytes30 * 8) / (batch30.wallFetchMs * 1000) : null;
    const decode30Median = median(decode30);
    const decode30P95 = p95(decode30);
    const draw30P95 = p95(drawIntervals30);

    const viable30 =
      (decode30Median === null || decode30Median <= MAX_30FPS_DECODE_MEDIAN_MS) &&
      (decode30P95 === null || decode30P95 <= MAX_30FPS_DECODE_P95_MS) &&
      (draw30P95 === null || draw30P95 <= MAX_30FPS_DRAW_P95_MS) &&
      (throughput30Mbps === null || throughput30Mbps >= MIN_30FPS_THROUGHPUT_MBPS);

    if (!viable30) {
      closeSampleList(samples30);
      return {
        selectedTier: null,
        seededFrames: new Map(),
        metrics: {
          completed: true,
          timedOut: false,
          selectedMode: "editorial",
          reason:
            "1080p/30 FPS decode, draw, or network budget exceeded; keeping editorial mode",
          sampleFramesAttempted: 3,
          sampleFramesSucceeded: samples30.length,
          totalTransferBytes: transferTracker.total,
          elapsedMs: performance.now() - startedAt,
          fetchThroughputMbps: throughput30Mbps,
          decodeLatencyMs: { median: median(decode30), p95: decode30P95 },
          drawIntervalMs: {
            median: median(drawIntervals30),
            p95: draw30P95,
            droppedOver16ms: drawIntervals30.filter((ms) => ms > MAX_60FPS_DRAW_P95_MS).length,
            droppedOver33ms: drawIntervals30.filter((ms) => ms > MAX_30FPS_DRAW_P95_MS).length,
          },
          deviceHints,
        },
      };
    }

    // Step 2: Retain 1080p/60fps as an optional adaptive enhancement ONLY when strict hardware
    // and sustained ultra-high bandwidth (>= 35 Mbps across 3 spread frames) justify it.
    // Otherwise high-quality 1080p/30fps remains the default desktop experience.
    const hintsAllow60 =
      manifests["60fps"] !== null &&
      (deviceHints.deviceMemoryGb === null || deviceHints.deviceMemoryGb >= 8) &&
      (deviceHints.hardwareConcurrency === null ||
        deviceHints.hardwareConcurrency >= 8) &&
      deviceHints.effectiveType !== "3g" &&
      throughput30Mbps !== null &&
      throughput30Mbps >= MIN_60FPS_THROUGHPUT_MBPS;

    if (hintsAllow60 && manifests["60fps"]) {
      const batch60 = await fetchAndDecodeSample(
        manifests["60fps"].basePath,
        manifests["60fps"].manifest,
        [0, 900, 2100],
        controller.signal,
        transferTracker
      );
      samples60 = batch60.samples;

      if (samples60.length >= 2 && !controller.signal.aborted) {
        const drawIntervals60 = await measureCanvasDrawIntervals(
          samples60,
          controller.signal
        );
        const decode60 = samples60.map((s) => s.decodeMs);
        const bytes60 = samples60.reduce((sum, s) => sum + s.byteSize, 0);
        const throughput60Mbps =
          batch60.wallFetchMs > 0 ? (bytes60 * 8) / (batch60.wallFetchMs * 1000) : null;
        const decode60Median = median(decode60);
        const decode60P95 = p95(decode60);
        const draw60P95 = p95(drawIntervals60);
        const droppedOver16 = drawIntervals60.filter(
          (ms) => ms > MAX_60FPS_DRAW_P95_MS
        ).length;

        const viable60 =
          (decode60Median === null || decode60Median <= MAX_60FPS_DECODE_MEDIAN_MS) &&
          (decode60P95 === null || decode60P95 <= MAX_60FPS_DECODE_P95_MS) &&
          (draw60P95 === null || draw60P95 <= MAX_60FPS_DRAW_P95_MS) &&
          droppedOver16 === 0 &&
          (throughput60Mbps === null || throughput60Mbps >= MIN_60FPS_THROUGHPUT_MBPS);

        if (viable60) {
          closeSampleList(samples30);
          const seeded = new Map<
            number,
            { bitmap: ImageBitmap; blob: Blob; byteSize: number }
          >();
          for (const s of samples60) {
            seeded.set(s.index, {
              bitmap: s.bitmap,
              blob: s.blob,
              byteSize: s.byteSize,
            });
          }
          return {
            selectedTier: "60fps",
            seededFrames: seeded,
            metrics: {
              completed: true,
              timedOut: false,
              selectedMode: "60fps",
              reason:
                "Sustained 1080p decode, draw interval, and network headroom verified",
              sampleFramesAttempted: 5,
              sampleFramesSucceeded: samples30.length + samples60.length,
              totalTransferBytes: transferTracker.total,
              elapsedMs: performance.now() - startedAt,
              fetchThroughputMbps: throughput60Mbps,
              decodeLatencyMs: { median: median(decode60), p95: decode60P95 },
              drawIntervalMs: {
                median: median(drawIntervals60),
                p95: draw60P95,
                droppedOver16ms: droppedOver16,
                droppedOver33ms: drawIntervals60.filter(
                  (ms) => ms > MAX_30FPS_DRAW_P95_MS
                ).length,
              },
              deviceHints,
            },
          };
        }
      }
      closeSampleList(samples60);
      samples60 = [];
    }

    const seeded30 = new Map<
      number,
      { bitmap: ImageBitmap; blob: Blob; byteSize: number }
    >();
    for (const s of samples30) {
      seeded30.set(s.index, {
        bitmap: s.bitmap,
        blob: s.blob,
        byteSize: s.byteSize,
      });
    }
    return {
      selectedTier: "30fps",
      seededFrames: seeded30,
      metrics: {
        completed: true,
        timedOut: false,
        selectedMode: "30fps",
        reason: hintsAllow60
          ? "1080p/60 FPS probe did not meet 16.67ms headroom; selected 1080p/30 FPS"
          : "Selected 1080p/30 FPS standard mode within 33.33ms budget",
        sampleFramesAttempted: hintsAllow60 ? 5 : 3,
        sampleFramesSucceeded: samples30.length,
        totalTransferBytes: transferTracker.total,
        elapsedMs: performance.now() - startedAt,
        fetchThroughputMbps: throughput30Mbps,
        decodeLatencyMs: { median: median(decode30), p95: decode30P95 },
        drawIntervalMs: {
          median: median(drawIntervals30),
          p95: draw30P95,
          droppedOver16ms: drawIntervals30.filter(
            (ms) => ms > MAX_60FPS_DRAW_P95_MS
          ).length,
          droppedOver33ms: drawIntervals30.filter(
            (ms) => ms > MAX_30FPS_DRAW_P95_MS
          ).length,
        },
        deviceHints,
      },
    };
  } catch (error) {
    closeSampleList(samples30);
    closeSampleList(samples60);
    const message =
      error instanceof Error ? error.message : "Benchmark failed unexpectedly";
    return {
      selectedTier: null,
      seededFrames: new Map(),
      metrics: {
        completed: !timedOut,
        timedOut,
        selectedMode: "editorial",
        reason: timedOut ? "Benchmark exceeded 2500ms timeout" : message,
        sampleFramesAttempted: 3,
        sampleFramesSucceeded: 0,
        totalTransferBytes: transferTracker.total,
        elapsedMs: performance.now() - startedAt,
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
