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
import {
  createSmoothScrollCoordinator,
  shouldEnableDesktopLenis,
  type SmoothScrollCoordinator,
} from "@/lib/cinematic/scrollController";
import type {
  BenchmarkMetrics,
  CinematicTier,
  EngineDiagnostics,
  FrameManifest,
  PresentationMode,
} from "@/lib/cinematic/types";
import { WireTransferMonitor } from "@/lib/cinematic/wireTransfer";
import { DiagnosticsPanel } from "./DiagnosticsPanel";

gsap.registerPlugin(ScrollTrigger);

const FETCH_CONCURRENCY = 3;
const SCROLL_TRACK_PX = 4900;
const TITLE_FADE_START_SEC = 2.4;
const TITLE_FADE_END_SEC = 4.6;

// Session network caps (actual wire bytes, including in-flight reservations)
const DEFAULT_WIRE_BUDGET_BYTES: Record<CinematicTier, number> = {
  "60fps": 62_000_000,
  "30fps": 48_000_000,
};

function getSessionWireBudgetBytes(tier: CinematicTier): number {
  if (typeof window !== "undefined" && process.env.NODE_ENV === "development") {
    const raw = new URLSearchParams(window.location.search).get("budgetBytes");
    if (raw) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed >= 100_000) {
        return Math.round(parsed);
      }
    }
  }
  return DEFAULT_WIRE_BUDGET_BYTES[tier];
}

function getCacheCapacityForTier(tier: CinematicTier): number {
  const mem = getDeviceMemoryGb();
  return tier === "60fps" && (mem === null || mem >= 8) ? 10 : 8;
}

function getForcedModeParam(): PresentationMode | null {
  if (typeof window === "undefined") return null;
  const val = new URLSearchParams(window.location.search).get("mode");
  if (val === "60fps" || val === "30fps" || val === "editorial") return val;
  return null;
}

function drawCoverFit(
  ctx: CanvasRenderingContext2D,
  bitmap: ImageBitmap,
  canvasWidth: number,
  canvasHeight: number
): void {
  if (bitmap.width <= 0 || bitmap.height <= 0) return;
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

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, offsetX, offsetY, drawWidth, drawHeight);
}

function percentile(values: readonly number[], p: number): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil(sorted.length * p) - 1));
  return sorted[idx] ?? null;
}

interface CinematicEngineProps {
  readonly stageId: string;
}

export default function CinematicEngine({ stageId }: CinematicEngineProps) {
  const [mode, setMode] = useState<PresentationMode>("editorial");
  const [hasDrawnFrame, setHasDrawnFrame] = useState(false);
  const [simulateFailure, setSimulateFailure] = useState(false);

  const stageElRef = useRef<HTMLElement | null>(null);
  const titleElRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const modeRef = useRef<PresentationMode>("editorial");
  const simulateFailureRef = useRef(false);
  const scrollCoordinatorRef = useRef<SmoothScrollCoordinator | null>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);

  const manifestsRef = useRef<Record<CinematicTier, FrameManifest | null>>({
    "30fps": null,
    "60fps": null,
  });

  const schedulerRef = useRef<FrameScheduler | null>(null);
  const wireMonitorRef = useRef<WireTransferMonitor | null>(null);

  const rafIdRef = useRef<number | null>(null);
  const dirtyRef = useRef(false);
  const progressRef = useRef(0);
  const directionRef = useRef<-1 | 0 | 1>(1);
  const drawnFrameRef = useRef<number | null>(null);
  const framesPresentedRef = useRef(0);
  const presentationTimestampsRef = useRef<number[]>([]);
  const lastDrawMsRef = useRef<number | null>(null);
  const drawSamplesRef = useRef<number[]>([]);
  const lastDowngradeAtRef = useRef(0);
  const budgetExceededRef = useRef(false);
  const benchmarkRef = useRef<BenchmarkMetrics | null>(null);
  const fallbackReasonRef = useRef<string | null>(null);

  const [diagnostics, setDiagnostics] = useState<EngineDiagnostics>(() => ({
    mode: "editorial",
    sourceTargetFps: 0,
    achievedPresentFps: 0,
    sourceAvailable: { "30fps": false, "60fps": false },
    lenisActive: false,
    progress: 0,
    sourceTime: 0,
    sourceFrame: 0,
    targetFrameIndex: 0,
    drawnFrameIndex: null,
    currentShot: getShotAtSourceTime(0),
    currentChapter: getChapterAtSourceTime(0),
    cacheSize: 0,
    cacheCapacity: 0,
    estimatedDecodedMiB: 0,
    memoryCacheHits: 0,
    memoryCacheMisses: 0,
    httpCacheHits: 0,
    uniqueFramesRequested: 0,
    framesPresented: 0,
    inFlightCount: 0,
    abortedCount: 0,
    evictedCount: 0,
    failedRequests: 0,
    consecutiveStalls: 0,
    wireTransferredBytes: 0,
    projectedWireBytes: 0,
    compressedProcessedBytes: 0,
    wireBudgetBytes: null,
    budgetExceeded: false,
    lastDecodeMs: null,
    p95DecodeMs: null,
    lastDrawMs: null,
    p95DrawMs: null,
    canvasResolution: { width: 0, height: 0 },
    benchmark: null,
    fallbackReason: null,
  }));

  const getActiveDuration = useCallback((): number => {
    const activeMode = modeRef.current;
    if (activeMode !== "editorial") {
      return manifestsRef.current[activeMode]?.source_duration ?? SOURCE_DURATION_SECONDS;
    }
    return SOURCE_DURATION_SECONDS;
  }, []);

  const updateTitleOpacity = useCallback((sourceTime: number) => {
    const titleEl = titleElRef.current;
    if (!titleEl) return;
    if (modeRef.current === "editorial") {
      titleEl.style.opacity = "1";
      titleEl.style.pointerEvents = "auto";
      return;
    }
    const span = TITLE_FADE_END_SEC - TITLE_FADE_START_SEC;
    const raw = (sourceTime - TITLE_FADE_START_SEC) / span;
    const opacity = Math.max(0, Math.min(1, 1 - raw));
    titleEl.style.opacity = opacity.toFixed(3);
    titleEl.style.pointerEvents = opacity < 0.05 ? "none" : "auto";
  }, []);

  const syncStageAttributes = useCallback(
    (activeMode: PresentationMode) => {
      const stageEl = stageElRef.current;
      if (!stageEl) return;

      const duration = getActiveDuration();
      const sourceTime = progressToSourceTime(progressRef.current, duration);
      const sourceFrame = sourceTimeToSourceFrame(sourceTime, duration, SOURCE_FPS, SOURCE_FRAME_COUNT);
      const wireSnap = wireMonitorRef.current?.snapshot();

      stageEl.setAttribute("data-cinematic-mode", activeMode);
      stageEl.setAttribute(
        "data-cinematic-lenis",
        scrollCoordinatorRef.current?.lenisActive && activeMode !== "editorial" ? "active" : "native"
      );
      stageEl.setAttribute("data-cinematic-progress", progressRef.current.toFixed(4));
      stageEl.setAttribute("data-cinematic-time", sourceTime.toFixed(3));
      stageEl.setAttribute("data-cinematic-frame", String(sourceFrame));
      stageEl.setAttribute(
        "data-cinematic-drawn-frame",
        drawnFrameRef.current === null ? "" : String(drawnFrameRef.current)
      );
      stageEl.setAttribute("data-cinematic-wire-bytes", String(wireSnap?.wireBytes ?? 0));
      stageEl.setAttribute(
        "data-cinematic-processed-bytes",
        String(wireSnap?.compressedProcessedBytes ?? 0)
      );

      const canvas = canvasRef.current;
      stageEl.setAttribute(
        "data-cinematic-canvas-size",
        `${canvas?.width ?? 0}x${canvas?.height ?? 0}`
      );
    },
    [getActiveDuration]
  );

  const computeAchievedPresentFps = useCallback((): number => {
    const now = performance.now();
    const recent = presentationTimestampsRef.current.filter((t) => now - t <= 1000);
    presentationTimestampsRef.current = recent;
    return recent.length;
  }, []);

  const publishDiagnostics = useCallback(() => {
    const activeMode = modeRef.current;
    const manifest = activeMode === "editorial" ? null : manifestsRef.current[activeMode];
    const duration = getActiveDuration();
    const sourceTime = progressToSourceTime(progressRef.current, duration);
    const sourceFrame = sourceTimeToSourceFrame(sourceTime, duration, SOURCE_FPS, SOURCE_FRAME_COUNT);
    const targetFrameIndex = manifest
      ? sourceTimeToFrameIndex(sourceTime, manifest.fps, manifest.frame_count, duration)
      : sourceFrame;

    const scheduler = schedulerRef.current;
    const canvas = canvasRef.current;
    const wireSnap = wireMonitorRef.current?.snapshot() ?? {
      wireBytes: 0,
      compressedProcessedBytes: 0,
      resourceRequests: 0,
      httpCacheHits: 0,
    };

    const budgetBytes =
      activeMode === "editorial" ? null : getSessionWireBudgetBytes(activeMode);

    setDiagnostics({
      mode: activeMode,
      sourceTargetFps: manifest?.fps ?? 0,
      achievedPresentFps: activeMode === "editorial" ? 0 : computeAchievedPresentFps(),
      sourceAvailable: {
        "30fps": manifestsRef.current["30fps"] !== null,
        "60fps": manifestsRef.current["60fps"] !== null,
      },
      lenisActive: Boolean(scrollCoordinatorRef.current?.lenisActive && activeMode !== "editorial"),
      progress: progressRef.current,
      sourceTime,
      sourceFrame,
      targetFrameIndex,
      drawnFrameIndex: drawnFrameRef.current,
      currentShot: getShotAtSourceTime(sourceTime),
      currentChapter: getChapterAtSourceTime(sourceTime),
      cacheSize: scheduler?.cache.size ?? 0,
      cacheCapacity: scheduler?.cache.maxCapacity ?? 0,
      estimatedDecodedMiB: scheduler?.cache.estimateDecodedMiB(1920, 1080) ?? 0,
      memoryCacheHits: scheduler?.cache.hits ?? 0,
      memoryCacheMisses: scheduler?.cache.misses ?? 0,
      httpCacheHits: wireSnap.httpCacheHits,
      uniqueFramesRequested: scheduler?.uniqueFramesRequestedCount ?? 0,
      framesPresented: framesPresentedRef.current,
      inFlightCount: scheduler?.inFlightCount ?? 0,
      abortedCount: scheduler?.abortedCount ?? 0,
      evictedCount: scheduler?.cache.evictedCount ?? 0,
      failedRequests: scheduler?.failedRequests ?? 0,
      consecutiveStalls: scheduler?.consecutiveStalls ?? 0,
      wireTransferredBytes: wireSnap.wireBytes,
      projectedWireBytes: scheduler?.projectedWireBytes ?? wireSnap.wireBytes,
      compressedProcessedBytes: wireSnap.compressedProcessedBytes,
      wireBudgetBytes: budgetBytes,
      budgetExceeded: budgetExceededRef.current || Boolean(scheduler?.isBudgetExceeded),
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
  }, [computeAchievedPresentFps, getActiveDuration]);

  const resizeCanvasForTier = useCallback((nextMode: CinematicTier | null) => {
    const canvas = canvasRef.current;
    const stage = stageElRef.current;
    if (!canvas || !stage) return;

    if (!nextMode) {
      canvas.width = 0;
      canvas.height = 0;
      return;
    }

    const manifest = manifestsRef.current[nextMode];
    if (!manifest) return;

    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const boundedDpr = Math.min(window.devicePixelRatio || 1, 2);
    const rawW = rect.width * boundedDpr;
    const rawH = rect.height * boundedDpr;
    const capScale = Math.min(1, manifest.width / rawW, manifest.height / rawH);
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

      if (nextMode !== "editorial") {
        budgetExceededRef.current = false;
      }

      modeRef.current = nextMode;
      fallbackReasonRef.current = reason;
      setMode(nextMode);

      const sourceTime = progressToSourceTime(progressRef.current, getActiveDuration());
      updateTitleOpacity(sourceTime);

      if (nextMode === "editorial") {
        schedulerRef.current?.dispose();
        schedulerRef.current = null;
        drawnFrameRef.current = null;
        setHasDrawnFrame(false);
        resizeCanvasForTier(null);
        syncStageAttributes("editorial");
        scrollCoordinatorRef.current?.refresh();
        publishDiagnostics();
        return;
      }

      const manifest = manifestsRef.current[nextMode];
      if (!manifest) return;
      const descriptor = TIER_DESCRIPTORS[nextMode];
      const budgetBytes = getSessionWireBudgetBytes(nextMode);
      const wireMonitor =
        wireMonitorRef.current ?? new WireTransferMonitor(["/media/cinematic/"]);
      wireMonitorRef.current = wireMonitor;

      resizeCanvasForTier(nextMode);
      drawnFrameRef.current = null;

      if (!schedulerRef.current) {
        schedulerRef.current = new FrameScheduler(
          descriptor.basePath,
          manifest,
          getCacheCapacityForTier(nextMode),
          FETCH_CONCURRENCY,
          wireMonitor,
          budgetBytes,
          {
            onFrameReady: () => {
              dirtyRef.current = true;
            },
            onBudgetExceeded: (budgetReason) => {
              budgetExceededRef.current = true;
              switchMode("editorial", `Network budget limit: ${budgetReason}`);
            },
            onStallThresholdReached: (stallReason) => {
              const now = performance.now();
              if (now - lastDowngradeAtRef.current < 4000) return;
              lastDowngradeAtRef.current = now;
              if (modeRef.current === "60fps" && manifestsRef.current["30fps"]) {
                switchMode("30fps", `Downgraded 60fps -> 30fps: ${stallReason}`);
              } else {
                switchMode("editorial", `Editorial fallback activated: ${stallReason}`);
              }
            },
            onStateChanged: () => {
              syncStageAttributes(modeRef.current);
              publishDiagnostics();
            },
          }
        );
      } else {
        schedulerRef.current.resetTier(descriptor.basePath, manifest, budgetBytes);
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
      scrollCoordinatorRef.current?.refresh();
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

  const handleSkipCinematic = useCallback(() => {
    scrollTriggerRef.current?.kill();
    scrollTriggerRef.current = null;
    switchMode("editorial", "Skipped cinematic sequence");
    const arrival = document.getElementById("editorial-arrival");
    if (arrival) {
      scrollCoordinatorRef.current?.scrollTo(arrival, false);
    }
  }, [switchMode]);

  useEffect(() => {
    const stageEl = document.getElementById(stageId);
    if (!stageEl) return;
    stageElRef.current = stageEl;
    titleElRef.current = stageEl.querySelector("[data-opening-typography]");

    // Track all /media/cinematic/ requests from startup (including adaptive sample probe).
    const wireMonitor = new WireTransferMonitor(["/media/cinematic/"]);
    wireMonitorRef.current = wireMonitor;

    const coordinator = createSmoothScrollCoordinator(shouldEnableDesktopLenis());
    scrollCoordinatorRef.current = coordinator;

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

              if (drawnFrameRef.current !== drawnIndex) {
                framesPresentedRef.current += 1;
                presentationTimestampsRef.current.push(performance.now());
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

        if (forcedMode === "editorial") {
          fallbackReasonRef.current = "Forced editorial via URL mode parameter";
          syncStageAttributes("editorial");
          publishDiagnostics();
          return;
        }

        const [manifest30, manifest60] = await Promise.all([
          fetchValidatedManifest(TIER_DESCRIPTORS["30fps"], initController.signal),
          fetchValidatedManifest(TIER_DESCRIPTORS["60fps"], initController.signal).catch(() => null),
        ]);

        if (disposed || initController.signal.aborted) return;
        manifestsRef.current = { "30fps": manifest30, "60fps": manifest60 };

        let selectedTier: CinematicTier | null = null;
        let seededFrames = new Map<number, { bitmap: ImageBitmap; byteSize: number }>();

        if (forcedMode === "60fps" || forcedMode === "30fps") {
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
        const budgetBytes = getSessionWireBudgetBytes(selectedTier);

        modeRef.current = selectedTier;
        setMode(selectedTier);
        resizeCanvasForTier(selectedTier);
        syncStageAttributes(selectedTier);

        const scheduler = new FrameScheduler(
          descriptor.basePath,
          selectedManifest,
          getCacheCapacityForTier(selectedTier),
          FETCH_CONCURRENCY,
          wireMonitor,
          budgetBytes,
          {
            onFrameReady: () => {
              dirtyRef.current = true;
            },
            onBudgetExceeded: (budgetReason) => {
              budgetExceededRef.current = true;
              switchMode("editorial", `Network budget limit: ${budgetReason}`);
            },
            onStallThresholdReached: (stallReason) => {
              const now = performance.now();
              if (now - lastDowngradeAtRef.current < 4000) return;
              lastDowngradeAtRef.current = now;
              if (modeRef.current === "60fps" && manifestsRef.current["30fps"]) {
                switchMode("30fps", `Downgraded 60fps -> 30fps: ${stallReason}`);
              } else {
                switchMode("editorial", `Editorial fallback activated: ${stallReason}`);
              }
            },
            onStateChanged: () => {
              syncStageAttributes(modeRef.current);
              publishDiagnostics();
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
          scrub: true, // Synchronized cleanly with Lenis without double smoothing
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const nextProgress = clampProgress(self.progress);
            directionRef.current = self.direction < 0 ? -1 : self.direction > 0 ? 1 : 0;
            progressRef.current = nextProgress;

            const activeMode = modeRef.current;
            const activeManifest =
              activeMode === "editorial" ? null : manifestsRef.current[activeMode];
            const duration = activeManifest?.source_duration ?? SOURCE_DURATION_SECONDS;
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
              schedulerRef.current.requestAround(targetIndex, directionRef.current);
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
        coordinator.refresh();
        publishDiagnostics();
        rafIdRef.current = window.requestAnimationFrame(renderTick);
      } catch (error) {
        if (disposed || initController.signal.aborted) return;
        fallbackReasonRef.current =
          error instanceof Error ? error.message : "Failed to initialize cinematic mode";
        modeRef.current = "editorial";
        setMode("editorial");
        syncStageAttributes("editorial");
        publishDiagnostics();
      }
    };

    const diagInterval = window.setInterval(() => {
      if (!disposed && modeRef.current !== "editorial") {
        syncStageAttributes(modeRef.current);
        publishDiagnostics();
      }
    }, 120);

    const resizeObserver = new ResizeObserver(() => {
      if (modeRef.current !== "editorial") {
        resizeCanvasForTier(modeRef.current);
      }
      coordinator.refresh();
    });
    resizeObserver.observe(stageEl);

    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        dirtyRef.current = false;
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    void initialize();

    return () => {
      disposed = true;
      window.clearInterval(diagInterval);
      initController.abort();
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      scrollTriggerRef.current?.kill();
      scrollTriggerRef.current = null;
      coordinator.destroy();
      scrollCoordinatorRef.current = null;
      schedulerRef.current?.dispose();
      schedulerRef.current = null;
      resizeObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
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

      {mode !== "editorial" && (
        <button
          type="button"
          data-skip-cinematic
          onClick={handleSkipCinematic}
          className="fixed left-6 top-6 z-40 border border-[var(--color-white)]/30 bg-[var(--color-ink)]/85 px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--color-paper)] backdrop-blur-sm transition-colors hover:border-[var(--color-brass)] hover:bg-[var(--color-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-white)]"
        >
          Skip Intro
        </button>
      )}

      {showDevDiagnostics && (
        <DiagnosticsPanel
          diagnostics={diagnostics}
          simulateFailure={simulateFailure}
          onSelectMode={(nextMode) =>
            switchMode(
              nextMode,
              nextMode === "editorial" ? "Manual diagnostics switch" : `Manual switch to ${nextMode}`
            )
          }
          onToggleSimulateFailure={handleToggleSimulateFailure}
        />
      )}
    </>
  );
}
