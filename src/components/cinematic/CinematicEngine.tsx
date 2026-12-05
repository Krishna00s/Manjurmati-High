"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCallback, useEffect, useRef, useState } from "react";
import { runAdaptiveBenchmark } from "@/lib/cinematic/benchmark";
import { getDeviceMemoryGb } from "@/lib/cinematic/eligibility";
import {
  SOURCE_DURATION_SECONDS,
  SOURCE_FPS,
  SOURCE_FRAME_COUNT,
  TIER_DESCRIPTORS,
  clampProgress,
  fetchValidatedManifest,
  getChapterAtSourceTime,
  getShotAtSourceTime,
  progressToSourceTime,
  sourceTimeToFrameIndex,
  sourceTimeToSourceFrame,
} from "@/lib/cinematic/manifest";
import { FrameScheduler } from "@/lib/cinematic/scheduler";
import type {
  BenchmarkMetrics,
  CinematicTier,
  EngineDiagnostics,
  FrameManifest,
  PresentationMode,
} from "@/lib/cinematic/types";
import { DiagnosticsPanel } from "./DiagnosticsPanel";

gsap.registerPlugin(ScrollTrigger);

const FETCH_CONCURRENCY = 3;
const SCROLL_TRACK_PX = 4900;
const TITLE_FADE_START_SEC = 2.4;
const TITLE_FADE_END_SEC = 4.6;

function getCacheCapacityForTier(tier: CinematicTier): number {
  const mem = getDeviceMemoryGb();
  if (tier === "60fps" && (mem === null || mem >= 8)) {
    return 10; // ~79.1 MiB RGBA at 1080p
  }
  return 8; // ~63.3 MiB RGBA at 1080p
}

function getForcedModeParam(): PresentationMode | null {
  if (typeof window === "undefined") return null;
  const val = new URLSearchParams(window.location.search).get("mode");
  if (val === "60fps" || val === "30fps" || val === "editorial") {
    return val;
  }
  return null;
}

interface CinematicEngineProps {
  readonly stageId: string;
}

function drawCoverFit(
  ctx: CanvasRenderingContext2D,
  bitmap: ImageBitmap,
  canvasWidth: number,
  canvasHeight: number
): void {
  const srcRatio = bitmap.width / bitmap.height;
  const dstRatio = canvasWidth / canvasHeight;

  let drawWidth = canvasWidth;
  let drawHeight = canvasHeight;
  let offsetX = 0;
  let offsetY = 0;

  if (srcRatio > dstRatio) {
    drawWidth = canvasHeight * srcRatio;
    offsetX = (canvasWidth - drawWidth) * 0.5;
  } else {
    drawHeight = canvasWidth / srcRatio;
    offsetY = (canvasHeight - drawHeight) * 0.5;
  }

  ctx.drawImage(bitmap, offsetX, offsetY, drawWidth, drawHeight);
}

function percentile(values: readonly number[], p: number): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(
    sorted.length - 1,
    Math.max(0, Math.ceil(sorted.length * p) - 1)
  );
  return sorted[idx] ?? null;
}

export default function CinematicEngine({ stageId }: CinematicEngineProps) {
  const [mode, setMode] = useState<PresentationMode>("editorial");
  const [hasDrawnFrame, setHasDrawnFrame] = useState(false);
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [diagnostics, setDiagnostics] = useState<EngineDiagnostics>(() => {
    const initialShot = getShotAtSourceTime(0);
    const initialChapter = getChapterAtSourceTime(0);
    return {
      mode: "editorial",
      sourceAvailable: { "30fps": false, "60fps": false },
      progress: 0,
      sourceTime: 0,
      sourceFrame: 0,
      targetFrameIndex: 0,
      drawnFrameIndex: null,
      currentShot: initialShot,
      currentChapter: initialChapter,
      cacheSize: 0,
      cacheCapacity: 8,
      estimatedDecodedMiB: 0,
      cacheHits: 0,
      cacheMisses: 0,
      inFlightCount: 0,
      abortedCount: 0,
      evictedCount: 0,
      failedRequests: 0,
      consecutiveStalls: 0,
      totalTransferredBytes: 0,
      lastDecodeMs: null,
      p95DecodeMs: null,
      lastDrawMs: null,
      p95DrawMs: null,
      canvasResolution: { width: 0, height: 0 },
      benchmark: null,
      fallbackReason: null,
    };
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageElRef = useRef<HTMLElement | null>(null);
  const titleElRef = useRef<HTMLElement | null>(null);

  const manifestsRef = useRef<{
    "30fps": FrameManifest | null;
    "60fps": FrameManifest | null;
  }>({ "30fps": null, "60fps": null });

  const schedulerRef = useRef<FrameScheduler | null>(null);
  const modeRef = useRef<PresentationMode>("editorial");
  const progressRef = useRef<number>(0);
  const directionRef = useRef<-1 | 0 | 1>(1);
  const drawnFrameRef = useRef<number | null>(null);
  const dirtyRef = useRef<boolean>(false);
  const rafIdRef = useRef<number | null>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const benchmarkRef = useRef<BenchmarkMetrics | null>(null);
  const fallbackReasonRef = useRef<string | null>(null);
  const lastDowngradeAtRef = useRef<number>(0);
  const drawSamplesRef = useRef<number[]>([]);
  const lastDrawMsRef = useRef<number | null>(null);
  const simulateFailureRef = useRef<boolean>(false);

  const getActiveDuration = useCallback((): number => {
    const activeMode = modeRef.current;
    const manifest =
      activeMode === "editorial"
        ? (manifestsRef.current["30fps"] ?? manifestsRef.current["60fps"])
        : manifestsRef.current[activeMode];
    return manifest?.source_duration ?? SOURCE_DURATION_SECONDS;
  }, []);

  const syncStageAttributes = useCallback(
    (nextMode: PresentationMode) => {
      const stage = stageElRef.current;
      if (!stage) return;
      const progress = progressRef.current;
      const activeManifest =
        nextMode === "editorial" ? null : manifestsRef.current[nextMode];
      const duration =
        activeManifest?.source_duration ?? SOURCE_DURATION_SECONDS;
      const sourceTime = progressToSourceTime(progress, duration);
      const sourceFps = activeManifest?.source_fps ?? SOURCE_FPS;
      const sourceFrame = sourceTimeToSourceFrame(
        sourceTime,
        duration,
        sourceFps,
        SOURCE_FRAME_COUNT
      );
      const targetFrameIndex = activeManifest
        ? sourceTimeToFrameIndex(
            sourceTime,
            activeManifest.fps,
            activeManifest.frame_count,
            duration
          )
        : sourceFrame;

      const canvas = canvasRef.current;
      stage.setAttribute("data-cinematic-mode", nextMode);
      stage.setAttribute("data-cinematic-progress", progress.toFixed(4));
      stage.setAttribute("data-cinematic-time", sourceTime.toFixed(3));
      stage.setAttribute("data-cinematic-source-frame", String(sourceFrame));
      stage.setAttribute("data-cinematic-frame", String(targetFrameIndex));
      stage.setAttribute(
        "data-cinematic-drawn-frame",
        drawnFrameRef.current === null ? "" : String(drawnFrameRef.current)
      );
      stage.setAttribute(
        "data-cinematic-canvas-size",
        canvas ? `${canvas.width}x${canvas.height}` : "0x0"
      );
    },
    []
  );

  const updateTitleOpacity = useCallback((sourceTime: number) => {
    const titleEl = titleElRef.current;
    if (!titleEl) return;

    if (modeRef.current === "editorial") {
      titleEl.style.opacity = "1";
      titleEl.style.pointerEvents = "auto";
      return;
    }

    let opacity = 1;
    if (sourceTime >= TITLE_FADE_END_SEC) {
      opacity = 0;
    } else if (sourceTime > TITLE_FADE_START_SEC) {
      opacity =
        1 -
        (sourceTime - TITLE_FADE_START_SEC) /
          (TITLE_FADE_END_SEC - TITLE_FADE_START_SEC);
    }

    titleEl.style.opacity = opacity.toFixed(3);
    titleEl.style.pointerEvents = opacity < 0.08 ? "none" : "auto";
  }, []);

  const publishDiagnostics = useCallback(() => {
    const progress = progressRef.current;
    const activeMode = modeRef.current;
    const activeManifest =
      activeMode === "editorial" ? null : manifestsRef.current[activeMode];
    const duration =
      activeManifest?.source_duration ?? SOURCE_DURATION_SECONDS;
    const sourceTime = progressToSourceTime(progress, duration);
    const sourceFps = activeManifest?.source_fps ?? SOURCE_FPS;
    const sourceFrame = sourceTimeToSourceFrame(
      sourceTime,
      duration,
      sourceFps,
      SOURCE_FRAME_COUNT
    );
    const targetFrameIndex = activeManifest
      ? sourceTimeToFrameIndex(
          sourceTime,
          activeManifest.fps,
          activeManifest.frame_count,
          duration
        )
      : sourceFrame;

    const scheduler = schedulerRef.current;
    const canvas = canvasRef.current;
    const cacheWidth = activeManifest?.width ?? 1920;
    const cacheHeight = activeManifest?.height ?? 1080;

    setDiagnostics({
      mode: activeMode,
      sourceAvailable: {
        "30fps": manifestsRef.current["30fps"] !== null,
        "60fps": manifestsRef.current["60fps"] !== null,
      },
      progress,
      sourceTime,
      sourceFrame,
      targetFrameIndex,
      drawnFrameIndex: drawnFrameRef.current,
      currentShot: getShotAtSourceTime(sourceTime),
      currentChapter: getChapterAtSourceTime(sourceTime),
      cacheSize: scheduler?.cache.size ?? 0,
      cacheCapacity: scheduler?.cache.maxCapacity ?? 8,
      estimatedDecodedMiB:
        scheduler?.cache.estimateDecodedMiB(cacheWidth, cacheHeight) ?? 0,
      cacheHits: scheduler?.cache.hits ?? 0,
      cacheMisses: scheduler?.cache.misses ?? 0,
      inFlightCount: scheduler?.inFlightCount ?? 0,
      abortedCount: scheduler?.abortedCount ?? 0,
      evictedCount: scheduler?.cache.evictedCount ?? 0,
      failedRequests: scheduler?.failedRequests ?? 0,
      consecutiveStalls: scheduler?.consecutiveStalls ?? 0,
      totalTransferredBytes:
        (scheduler?.totalTransferredBytes ?? 0) +
        (benchmarkRef.current?.totalTransferBytes ?? 0),
      lastDecodeMs: scheduler?.lastDecodeMs ?? null,
      p95DecodeMs: scheduler?.p95DecodeMs ?? null,
      lastDrawMs: lastDrawMsRef.current,
      p95DrawMs: percentile(drawSamplesRef.current, 0.95),
      canvasResolution: {
        width: canvas?.width ?? 0,
        height: canvas?.height ?? 0,
      },
      benchmark: benchmarkRef.current,
      fallbackReason: fallbackReasonRef.current,
    });
  }, []);

  const resizeCanvasForTier = useCallback((tier: CinematicTier | null) => {
    const canvas = canvasRef.current;
    const stage = stageElRef.current;
    if (!canvas || !stage) return;

    if (!tier) {
      canvas.width = 0;
      canvas.height = 0;
      return;
    }

    const manifest = manifestsRef.current[tier];
    if (!manifest) return;

    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const boundedDpr = Math.min(window.devicePixelRatio || 1, 2);
    const rawW = rect.width * boundedDpr;
    const rawH = rect.height * boundedDpr;
    // Scale uniformly so the canvas backing store stays within manifest bounds
    // while matching the exact viewport aspect ratio (preventing stretching).
    const capScale = Math.min(
      1,
      manifest.width / rawW,
      manifest.height / rawH
    );
    const targetW = Math.max(1, Math.round(rawW * capScale));
    const targetH = Math.max(1, Math.round(rawH * capScale));

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
      dirtyRef.current = true;
    }
  }, []);

  const switchMode = useCallback(
    (nextMode: PresentationMode, reason: string | null = null) => {
      if (nextMode !== "editorial" && !manifestsRef.current[nextMode]) {
        return;
      }

      modeRef.current = nextMode;
      fallbackReasonRef.current = reason;
      setMode(nextMode);

      const sourceTime = progressToSourceTime(
        progressRef.current,
        getActiveDuration()
      );
      updateTitleOpacity(sourceTime);

      if (nextMode === "editorial") {
        schedulerRef.current?.dispose();
        schedulerRef.current = null;
        drawnFrameRef.current = null;
        setHasDrawnFrame(false);
        resizeCanvasForTier(null);
        syncStageAttributes("editorial");
        scrollTriggerRef.current?.refresh();
        publishDiagnostics();
        return;
      }

      const manifest = manifestsRef.current[nextMode];
      if (!manifest) return;
      const descriptor = TIER_DESCRIPTORS[nextMode];

      resizeCanvasForTier(nextMode);
      drawnFrameRef.current = null;

      if (!schedulerRef.current) {
        schedulerRef.current = new FrameScheduler(
          descriptor.basePath,
          manifest,
          getCacheCapacityForTier(nextMode),
          FETCH_CONCURRENCY,
          {
            onFrameReady: () => {
              dirtyRef.current = true;
            },
            onStallThresholdReached: (stallReason) => {
              const now = performance.now();
              if (now - lastDowngradeAtRef.current < 4000) return;
              lastDowngradeAtRef.current = now;

              if (modeRef.current === "60fps" && manifestsRef.current["30fps"]) {
                switchMode(
                  "30fps",
                  `Downgraded 60fps -> 30fps: ${stallReason}`
                );
              } else {
                switchMode(
                  "editorial",
                  `Editorial fallback activated: ${stallReason}`
                );
              }
            },
          }
        );
      } else {
        schedulerRef.current.resetTier(descriptor.basePath, manifest);
      }

      schedulerRef.current.setSimulateFailure(simulateFailureRef.current);

      const targetIndex = sourceTimeToFrameIndex(
        sourceTime,
        manifest.fps,
        manifest.frame_count,
        manifest.source_duration
      );
      schedulerRef.current.requestAround(targetIndex, directionRef.current);
      dirtyRef.current = true;
      syncStageAttributes(nextMode);
      scrollTriggerRef.current?.refresh();
      publishDiagnostics();
    },
    [
      getActiveDuration,
      publishDiagnostics,
      resizeCanvasForTier,
      syncStageAttributes,
      updateTitleOpacity,
    ]
  );

  useEffect(() => {
    const stageEl = document.getElementById(stageId);
    if (!stageEl) return;
    stageElRef.current = stageEl;
    titleElRef.current = stageEl.querySelector("[data-opening-typography]");

    const initController = new AbortController();
    let disposed = false;

    const renderTick = () => {
      if (disposed) return;

      const activeMode = modeRef.current;
      if (activeMode !== "editorial" && dirtyRef.current) {
        dirtyRef.current = false;
        const manifest = manifestsRef.current[activeMode];
        const scheduler = schedulerRef.current;
        const canvas = canvasRef.current;

        if (
          manifest &&
          scheduler &&
          canvas &&
          canvas.width > 0 &&
          canvas.height > 0
        ) {
          const sourceTime = progressToSourceTime(
            progressRef.current,
            manifest.source_duration
          );
          const targetIndex = sourceTimeToFrameIndex(
            sourceTime,
            manifest.fps,
            manifest.frame_count,
            manifest.source_duration
          );

          let bitmap = scheduler.cache.get(targetIndex);
          let drawnIndex = targetIndex;

          if (!bitmap) {
            scheduler.requestAround(targetIndex, directionRef.current);
            const nearest = scheduler.cache.findNearest(targetIndex);
            if (nearest) {
              bitmap = nearest.bitmap;
              drawnIndex = nearest.index;
            }
          }

          if (bitmap) {
            const ctx = canvas.getContext("2d", { alpha: false });
            if (ctx) {
              const drawStart = performance.now();
              drawCoverFit(ctx, bitmap, canvas.width, canvas.height);
              const drawMs = performance.now() - drawStart;
              lastDrawMsRef.current = drawMs;
              drawSamplesRef.current.push(drawMs);
              if (drawSamplesRef.current.length > 40) {
                drawSamplesRef.current.shift();
              }
              drawnFrameRef.current = drawnIndex;
              setHasDrawnFrame(true);
            }
          }

          syncStageAttributes(activeMode);
          publishDiagnostics();
        }
      }

      rafIdRef.current = window.requestAnimationFrame(renderTick);
    };

    const initialize = async () => {
      try {
        const forcedMode = getForcedModeParam();

        const [manifest30, manifest60] = await Promise.all([
          fetchValidatedManifest(
            TIER_DESCRIPTORS["30fps"],
            initController.signal
          ),
          fetchValidatedManifest(
            TIER_DESCRIPTORS["60fps"],
            initController.signal
          ).catch(() => null),
        ]);

        if (disposed || initController.signal.aborted) return;
        manifestsRef.current = { "30fps": manifest30, "60fps": manifest60 };

        let selectedTier: CinematicTier | null = null;
        let seededFrames = new Map<
          number,
          { bitmap: ImageBitmap; byteSize: number }
        >();

        if (forcedMode === "editorial") {
          fallbackReasonRef.current = "Forced editorial via URL mode parameter";
        } else if (
          forcedMode === "60fps" ||
          forcedMode === "30fps"
        ) {
          selectedTier = manifestsRef.current[forcedMode] ? forcedMode : "30fps";
          fallbackReasonRef.current = `Forced ${selectedTier} via URL mode parameter`;
        } else {
          const outcome = await runAdaptiveBenchmark(
            {
              "30fps": {
                basePath: TIER_DESCRIPTORS["30fps"].basePath,
                manifest: manifest30,
              },
              "60fps": manifest60
                ? {
                    basePath: TIER_DESCRIPTORS["60fps"].basePath,
                    manifest: manifest60,
                  }
                : null,
            },
            initController.signal
          );

          if (disposed || initController.signal.aborted) {
            for (const entry of outcome.seededFrames.values()) {
              entry.bitmap.close();
            }
            return;
          }

          benchmarkRef.current = outcome.metrics;
          selectedTier = outcome.selectedTier;
          seededFrames = outcome.seededFrames;
          if (!selectedTier) {
            fallbackReasonRef.current = outcome.metrics.reason;
          }
        }

        if (!selectedTier) {
          syncStageAttributes("editorial");
          publishDiagnostics();
          return;
        }

        const selectedManifest = manifestsRef.current[selectedTier]!;
        const descriptor = TIER_DESCRIPTORS[selectedTier];

        modeRef.current = selectedTier;
        setMode(selectedTier);
        resizeCanvasForTier(selectedTier);
        syncStageAttributes(selectedTier);

        const scheduler = new FrameScheduler(
          descriptor.basePath,
          selectedManifest,
          getCacheCapacityForTier(selectedTier),
          FETCH_CONCURRENCY,
          {
            onFrameReady: () => {
              dirtyRef.current = true;
            },
            onStallThresholdReached: (stallReason) => {
              const now = performance.now();
              if (now - lastDowngradeAtRef.current < 4000) return;
              lastDowngradeAtRef.current = now;

              if (modeRef.current === "60fps" && manifestsRef.current["30fps"]) {
                switchMode(
                  "30fps",
                  `Downgraded 60fps -> 30fps: ${stallReason}`
                );
              } else {
                switchMode(
                  "editorial",
                  `Editorial fallback activated: ${stallReason}`
                );
              }
            },
          }
        );

        for (const [idx, item] of seededFrames.entries()) {
          scheduler.seedFrame(idx, item.bitmap, item.byteSize);
        }

        schedulerRef.current = scheduler;

        scrollTriggerRef.current = ScrollTrigger.create({
          trigger: stageEl,
          start: "top top",
          end: `+=${SCROLL_TRACK_PX}`,
          pin: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const nextProgress = clampProgress(self.progress);
            directionRef.current =
              self.direction < 0 ? -1 : self.direction > 0 ? 1 : 0;
            progressRef.current = nextProgress;

            const activeMode = modeRef.current;
            const activeManifest =
              activeMode === "editorial"
                ? null
                : manifestsRef.current[activeMode];
            const duration =
              activeManifest?.source_duration ?? SOURCE_DURATION_SECONDS;
            const sourceTime = progressToSourceTime(nextProgress, duration);
            updateTitleOpacity(sourceTime);
            syncStageAttributes(activeMode);

            if (activeMode !== "editorial" && activeManifest && schedulerRef.current) {
              const targetIndex = sourceTimeToFrameIndex(
                sourceTime,
                activeManifest.fps,
                activeManifest.frame_count,
                duration
              );
              schedulerRef.current.requestAround(
                targetIndex,
                directionRef.current
              );
              dirtyRef.current = true;
            }
          },
        });

        const initialSourceTime = progressToSourceTime(
          progressRef.current,
          selectedManifest.source_duration
        );
        const initialTarget = sourceTimeToFrameIndex(
          initialSourceTime,
          selectedManifest.fps,
          selectedManifest.frame_count,
          selectedManifest.source_duration
        );
        scheduler.requestAround(initialTarget, 1);
        dirtyRef.current = true;
        publishDiagnostics();
        rafIdRef.current = window.requestAnimationFrame(renderTick);
      } catch (error) {
        if (disposed || initController.signal.aborted) return;
        fallbackReasonRef.current =
          error instanceof Error
            ? error.message
            : "Failed to initialize cinematic mode";
        modeRef.current = "editorial";
        setMode("editorial");
        syncStageAttributes("editorial");
        publishDiagnostics();
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      if (modeRef.current !== "editorial") {
        resizeCanvasForTier(modeRef.current);
      }
      ScrollTrigger.refresh();
    });
    resizeObserver.observe(stageEl);

    const onVisibilityOrPageHide = () => {
      if (document.visibilityState === "hidden") {
        dirtyRef.current = false;
      }
    };
    document.addEventListener("visibilitychange", onVisibilityOrPageHide);

    void initialize();

    return () => {
      disposed = true;
      initController.abort();
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      scrollTriggerRef.current?.kill();
      scrollTriggerRef.current = null;
      schedulerRef.current?.dispose();
      schedulerRef.current = null;
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityOrPageHide);
      if (titleElRef.current) {
        titleElRef.current.style.opacity = "1";
        titleElRef.current.style.pointerEvents = "auto";
      }
    };
  }, [
    publishDiagnostics,
    resizeCanvasForTier,
    stageId,
    switchMode,
    syncStageAttributes,
    updateTitleOpacity,
  ]);

  const handleToggleSimulateFailure = useCallback(() => {
    setSimulateFailure((prev) => {
      const next = !prev;
      simulateFailureRef.current = next;
      schedulerRef.current?.setSimulateFailure(next);
      return next;
    });
  }, []);

  const showDevDiagnostics = process.env.NODE_ENV === "development";

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-200 ${
          mode === "editorial"
            ? "hidden"
            : hasDrawnFrame
              ? "opacity-100"
              : "opacity-0"
        }`}
      />

      {showDevDiagnostics && (
        <DiagnosticsPanel
          diagnostics={diagnostics}
          simulateFailure={simulateFailure}
          onSelectMode={(nextMode) =>
            switchMode(
              nextMode,
              nextMode === "editorial" ? "Manual diagnostics switch" : null
            )
          }
          onToggleSimulateFailure={handleToggleSimulateFailure}
        />
      )}
    </>
  );
}
