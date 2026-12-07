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
  LoaderTelemetry,
  PresentationMode,
} from "@/lib/cinematic/types";
import { WireTransferMonitor } from "@/lib/cinematic/wireTransfer";
import { CinematicLoader } from "./CinematicLoader";
import { DiagnosticsPanel } from "./DiagnosticsPanel";

gsap.registerPlugin(ScrollTrigger);

const SCROLL_TRACK_PX = 4900;
const TITLE_FADE_START_SEC = 2.4;
const TITLE_FADE_END_SEC = 4.6;
const DEFAULT_STARTUP_DEADLINE_MS = 5000;
const MAX_STARTUP_WIRE_BYTES = 5_000_000; // <= 5 MB total startup preload incl. probe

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

function getStartupDeadlineMs(): number {
  if (typeof window !== "undefined" && process.env.NODE_ENV === "development") {
    const raw = new URLSearchParams(window.location.search).get("startupTimeoutMs");
    if (raw) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed >= 50) {
        return Math.round(parsed);
      }
    }
  }
  return DEFAULT_STARTUP_DEADLINE_MS;
}

function getCacheCapacityForTier(tier: CinematicTier): number {
  const mem = getDeviceMemoryGb();
  const hasHeadroom = mem === null || mem >= 8;
  return tier === "60fps" ? (hasHeadroom ? 18 : 14) : hasHeadroom ? 14 : 10;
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

  const initialForcedEditorial = getForcedModeParam() === "editorial";
  const [loaderVisible, setLoaderVisible] = useState(!initialForcedEditorial);
  const [loaderTelemetry, setLoaderTelemetry] = useState<LoaderTelemetry>({
    stage: initialForcedEditorial ? "fallback" : "assessing",
    message: initialForcedEditorial
      ? "Editorial presentation selected"
      : "Assessing connection and display readiness",
    decodedStartupFrames: 0,
    targetStartupFrames: 0,
    startupBytes: 0,
    startupMs: null,
  });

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
  const loaderRef = useRef<LoaderTelemetry>(loaderTelemetry);
  const startupControllerRef = useRef<AbortController | null>(null);

  const rafIdRef = useRef<number | null>(null);
  const dirtyRef = useRef(false);
  const progressRef = useRef(0);
  const directionRef = useRef<-1 | 0 | 1>(1);
  const lastUpdateAtRef = useRef(0);
  const lastTargetIndexRef = useRef(0);
  const drawnFrameRef = useRef<number | null>(null);
  const framesPresentedRef = useRef(0);
  const presentationTimestampsRef = useRef<number[]>([]);
  const lastDrawMsRef = useRef<number | null>(null);
  const drawSamplesRef = useRef<number[]>([]);
  const lastDowngradeAtRef = useRef(0);
  const lastDiagPublishedAtRef = useRef(0);
  const canvasNeedsRedrawRef = useRef(true);
  const budgetExceededRef = useRef(false);
  const benchmarkRef = useRef<BenchmarkMetrics | null>(null);
  const fallbackReasonRef = useRef<string | null>(null);

  const [diagnostics, setDiagnostics] = useState<EngineDiagnostics>(() => ({
    renderer: "canvas-webp",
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
    frameLag: null,
    currentShot: getShotAtSourceTime(0),
    currentChapter: getChapterAtSourceTime(0),
    cacheSize: 0,
    cacheCapacity: 0,
    compressedCacheCount: 0,
    compressedCacheMB: 0,
    anchorCount: 0,
    estimatedDecodedMiB: 0,
    memoryCacheHits: 0,
    memoryCacheMisses: 0,
    compressedCacheHits: 0,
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
    remainingBudgetBytes: null,
    budgetExceeded: false,
    throughputMbps: null,
    lastDecodeMs: null,
    p95DecodeMs: null,
    lastDrawMs: null,
    p95DrawMs: null,
    canvasResolution: { width: 0, height: 0 },
    loader: loaderTelemetry,
    benchmark: null,
    fallbackReason: null,
  }));

  const updateLoaderState = useCallback((next: LoaderTelemetry) => {
    loaderRef.current = next;
    setLoaderTelemetry(next);
  }, []);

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

      const manifest = activeMode === "editorial" ? null : manifestsRef.current[activeMode];
      const targetFrameIndex = manifest
        ? sourceTimeToFrameIndex(sourceTime, manifest.fps, manifest.frame_count, duration)
        : sourceFrame;
      const scheduler = schedulerRef.current;

      stageEl.setAttribute("data-cinematic-mode", activeMode);
      stageEl.setAttribute("data-cinematic-loader-stage", loaderRef.current.stage);
      stageEl.setAttribute(
        "data-cinematic-lenis",
        scrollCoordinatorRef.current?.lenisActive && activeMode !== "editorial" ? "active" : "native"
      );
      stageEl.setAttribute("data-cinematic-progress", progressRef.current.toFixed(4));
      stageEl.setAttribute("data-cinematic-time", sourceTime.toFixed(3));
      stageEl.setAttribute("data-cinematic-frame", String(sourceFrame));
      stageEl.setAttribute("data-cinematic-target-frame", String(targetFrameIndex));
      stageEl.setAttribute(
        "data-cinematic-drawn-frame",
        drawnFrameRef.current === null ? "" : String(drawnFrameRef.current)
      );
      stageEl.setAttribute("data-cinematic-cache-size", String(scheduler?.cache.size ?? 0));
      stageEl.setAttribute(
        "data-cinematic-compressed-count",
        String(scheduler?.compressedCache.size ?? 0)
      );
      stageEl.setAttribute("data-cinematic-aborted", String(scheduler?.abortedCount ?? 0));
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

  const publishDiagnostics = useCallback(
    (force = false) => {
      if (process.env.NODE_ENV !== "development") return;
      const now = performance.now();
      if (!force && now - lastDiagPublishedAtRef.current < 90) return;
      lastDiagPublishedAtRef.current = now;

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
    const remainingBudgetBytes =
      budgetBytes === null ? null : Math.max(0, budgetBytes - wireSnap.wireBytes);
    const drawn = drawnFrameRef.current;

    setDiagnostics({
      renderer: "canvas-webp",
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
      drawnFrameIndex: drawn,
      frameLag:
        drawn === null || activeMode === "editorial"
          ? null
          : Math.abs(targetFrameIndex - drawn),
      currentShot: getShotAtSourceTime(sourceTime),
      currentChapter: getChapterAtSourceTime(sourceTime),
      cacheSize: scheduler?.cache.size ?? 0,
      cacheCapacity: scheduler?.cache.maxCapacity ?? 0,
      compressedCacheCount: scheduler?.compressedCache.size ?? 0,
      compressedCacheMB: scheduler ? scheduler.compressedCache.bytes / 1_000_000 : 0,
      anchorCount: scheduler?.compressedCache.anchorCount ?? 0,
      estimatedDecodedMiB: scheduler?.cache.estimateDecodedMiB(1920, 1080) ?? 0,
      memoryCacheHits: scheduler?.cache.hits ?? 0,
      memoryCacheMisses: scheduler?.cache.misses ?? 0,
      compressedCacheHits: scheduler?.compressedCache.hits ?? 0,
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
      remainingBudgetBytes,
      budgetExceeded: budgetExceededRef.current || Boolean(scheduler?.isBudgetExceeded),
      throughputMbps: benchmarkRef.current?.fetchThroughputMbps ?? null,
      lastDecodeMs: scheduler?.lastDecodeMs ?? null,
      p95DecodeMs: scheduler?.p95DecodeMs ?? null,
      lastDrawMs: lastDrawMsRef.current,
      p95DrawMs: percentile(drawSamplesRef.current, 0.95),
      canvasResolution: {
        width: canvas?.width ?? 0,
        height: canvas?.height ?? 0,
      },
      loader: loaderRef.current,
      benchmark: benchmarkRef.current,
      fallbackReason: fallbackReasonRef.current,
    });
    },
    [computeAchievedPresentFps, getActiveDuration]
  );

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
      canvasNeedsRedrawRef.current = true;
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
          benchmarkRef.current?.fetchThroughputMbps ?? null,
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
      schedulerRef.current.requestAround(targetIndex, directionRef.current, 0);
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
    startupControllerRef.current?.abort();
    scrollTriggerRef.current?.kill();
    scrollTriggerRef.current = null;

    updateLoaderState({
      ...loaderRef.current,
      stage: "fallback",
      message: "Continuing without cinematic animation",
    });
    setLoaderVisible(false);
    switchMode("editorial", "Skipped cinematic sequence");

    const arrival = document.getElementById("editorial-arrival");
    if (arrival) {
      scrollCoordinatorRef.current?.scrollTo(arrival, false);
      arrival.focus({ preventScroll: true });
    }
  }, [switchMode, updateLoaderState]);

  useEffect(() => {
    const stageEl = document.getElementById(stageId);
    if (!stageEl) return;
    stageElRef.current = stageEl;
    titleElRef.current = stageEl.querySelector("[data-opening-typography]");

    const wireMonitor = new WireTransferMonitor(["/media/cinematic/"]);
    wireMonitorRef.current = wireMonitor;

    const coordinator = createSmoothScrollCoordinator(shouldEnableDesktopLenis());
    scrollCoordinatorRef.current = coordinator;

    const initController = new AbortController();
    startupControllerRef.current = initController;
    let disposed = false;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && loaderVisible) {
        handleSkipCinematic();
      }
    };
    window.addEventListener("keydown", onKeyDown);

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
            scheduler.notifyRenderDemand(
              targetIndex,
              directionRef.current,
              drawnFrameRef.current
            );
            const nearest = scheduler.cache.findNearest(
              targetIndex,
              directionRef.current,
              drawnFrameRef.current
            );
            if (nearest) {
              bitmap = nearest.bitmap;
              drawnIndex = nearest.index;
            }
          } else {
            scheduler.notifyRenderDemand(
              targetIndex,
              directionRef.current,
              drawnIndex
            );
          }

          if (
            bitmap &&
            (drawnFrameRef.current !== drawnIndex || canvasNeedsRedrawRef.current)
          ) {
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
              canvasNeedsRedrawRef.current = false;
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
      const startupStartedAt = performance.now();
      const startupDeadlineMs = getStartupDeadlineMs();
      const deadlineTimer = window.setTimeout(() => {
        if (!disposed) {
          fallbackReasonRef.current = `Startup exceeded ${startupDeadlineMs}ms readiness deadline; keeping editorial`;
          initController.abort();
          updateLoaderState({
            ...loaderRef.current,
            stage: "fallback",
            message: "Network timeout; continuing in editorial view",
            startupMs: Math.round(performance.now() - startupStartedAt),
          });
          setLoaderVisible(false);
          modeRef.current = "editorial";
          setMode("editorial");
          syncStageAttributes("editorial");
          publishDiagnostics();
        }
      }, startupDeadlineMs);

      try {
        const forcedMode = getForcedModeParam();

        if (forcedMode === "editorial") {
          window.clearTimeout(deadlineTimer);
          fallbackReasonRef.current = "Forced editorial via URL mode parameter";
          updateLoaderState({
            stage: "fallback",
            message: "Editorial presentation selected",
            decodedStartupFrames: 0,
            targetStartupFrames: 0,
            startupBytes: 0,
            startupMs: 0,
          });
          setLoaderVisible(false);
          syncStageAttributes("editorial");
          publishDiagnostics();
          return;
        }

        // Stages 3-4: Honest indeterminate assessment during manifest + bounded probe
        updateLoaderState({
          stage: "assessing",
          message: "Assessing connection and display readiness",
          decodedStartupFrames: 0,
          targetStartupFrames: 0,
          startupBytes: 0,
          startupMs: null,
        });
        syncStageAttributes("editorial");

        const [manifest30, manifest60] = await Promise.all([
          fetchValidatedManifest(TIER_DESCRIPTORS["30fps"], initController.signal),
          fetchValidatedManifest(TIER_DESCRIPTORS["60fps"], initController.signal).catch(() => null),
        ]);

        if (disposed || initController.signal.aborted) return;
        manifestsRef.current = { "30fps": manifest30, "60fps": manifest60 };

        let selectedTier: CinematicTier | null = null;
        let seededFrames = new Map<
          number,
          { bitmap: ImageBitmap; blob: Blob; byteSize: number }
        >();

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
          window.clearTimeout(deadlineTimer);
          updateLoaderState({
            stage: "fallback",
            message: fallbackReasonRef.current ?? "Editorial presentation active",
            decodedStartupFrames: 0,
            targetStartupFrames: 0,
            startupBytes: wireMonitor.snapshot().wireBytes,
            startupMs: Math.round(performance.now() - startupStartedAt),
          });
          setLoaderVisible(false);
          syncStageAttributes("editorial");
          publishDiagnostics();
          return;
        }

        // Stages 5-8: Single tier selected -> priority startup frames + distributed anchors (<= 5 MB incl. probe)
        const selectedManifest = manifestsRef.current[selectedTier]!;
        const descriptor = TIER_DESCRIPTORS[selectedTier];
        const budgetBytes = getSessionWireBudgetBytes(selectedTier);

        const scheduler = new FrameScheduler(
          descriptor.basePath,
          selectedManifest,
          getCacheCapacityForTier(selectedTier),
          benchmarkRef.current?.fetchThroughputMbps ?? null,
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
          scheduler.seedFrame(idx, item.bitmap, item.byteSize, item.blob);
        }
        schedulerRef.current = scheduler;

        const preloadOutcome = await scheduler.preloadStartupBuffer(
          MAX_STARTUP_WIRE_BYTES,
          initController.signal,
          (prog) => {
            if (disposed || initController.signal.aborted) return;
            updateLoaderState({
              stage: "buffering",
              message: `Buffering opening sequence (${prog.decodedCount}/${prog.targetCount} startup frames)`,
              decodedStartupFrames: prog.decodedCount,
              targetStartupFrames: prog.targetCount,
              startupBytes: prog.startupBytes,
              startupMs: null,
            });
          }
        );

        window.clearTimeout(deadlineTimer);

        if (!preloadOutcome.ready || disposed || initController.signal.aborted) {
          scheduler.dispose();
          schedulerRef.current = null;
          if (!disposed) {
            fallbackReasonRef.current = "Startup buffer failed to confirm readiness within deadline";
            updateLoaderState({
              stage: "fallback",
              message: "Continuing in editorial view",
              decodedStartupFrames: preloadOutcome.decodedOpeningCount,
              targetStartupFrames: 0,
              startupBytes: preloadOutcome.startupBytes,
              startupMs: Math.round(performance.now() - startupStartedAt),
            });
            setLoaderVisible(false);
            modeRef.current = "editorial";
            setMode("editorial");
            syncStageAttributes("editorial");
            publishDiagnostics();
          }
          return;
        }

        // Draw frame 0 onto canvas synchronously BEFORE revealing cinematic hero (no blank canvas)
        modeRef.current = selectedTier;
        setMode(selectedTier);
        resizeCanvasForTier(selectedTier);

        const canvas = canvasRef.current;
        const frameZero = scheduler.cache.get(0);
        if (canvas && frameZero && canvas.width > 0 && canvas.height > 0) {
          const ctx = canvas.getContext("2d", { alpha: false });
          if (ctx) {
            const drawStart = performance.now();
            drawCoverFit(ctx, frameZero, canvas.width, canvas.height);
            const drawMs = performance.now() - drawStart;
            lastDrawMsRef.current = drawMs;
            drawSamplesRef.current.push(drawMs);
            framesPresentedRef.current += 1;
            presentationTimestampsRef.current.push(performance.now());
            drawnFrameRef.current = 0;
            setHasDrawnFrame(true);
          }
        }

        const totalStartupMs = Math.round(performance.now() - startupStartedAt);
        updateLoaderState({
          stage: "ready",
          message: `Opening buffer ready (${selectedTier})`,
          decodedStartupFrames: preloadOutcome.decodedOpeningCount,
          targetStartupFrames: preloadOutcome.decodedOpeningCount,
          startupBytes: preloadOutcome.startupBytes,
          startupMs: totalStartupMs,
        });

        // Stage 9: Seamless fade-out into active hero + synchronized ScrollTrigger
        setLoaderVisible(false);

        scrollTriggerRef.current = ScrollTrigger.create({
          trigger: stageEl,
          start: "top top",
          end: `+=${SCROLL_TRACK_PX}`,
          pin: true,
          scrub: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const now = performance.now();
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
              const dtSec = Math.max(0.016, (now - lastUpdateAtRef.current) / 1000);
              const velocity =
                lastUpdateAtRef.current > 0
                  ? Math.abs(targetIndex - lastTargetIndexRef.current) / dtSec
                  : 0;
              lastUpdateAtRef.current = now;
              lastTargetIndexRef.current = targetIndex;

              schedulerRef.current.requestAround(
                targetIndex,
                directionRef.current,
                velocity,
                drawnFrameRef.current
              );
              dirtyRef.current = true;
            }
          },
        });

        syncStageAttributes(selectedTier);
        coordinator.refresh();
        publishDiagnostics();
        rafIdRef.current = window.requestAnimationFrame(renderTick);
      } catch (error) {
        window.clearTimeout(deadlineTimer);
        if (disposed || initController.signal.aborted) return;
        fallbackReasonRef.current =
          error instanceof Error ? error.message : "Failed to initialize cinematic mode";
        updateLoaderState({
          stage: "fallback",
          message: fallbackReasonRef.current,
          decodedStartupFrames: 0,
          targetStartupFrames: 0,
          startupBytes: wireMonitor.snapshot().wireBytes,
          startupMs: Math.round(performance.now() - startupStartedAt),
        });
        setLoaderVisible(false);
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
      window.removeEventListener("keydown", onKeyDown);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stageId]);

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
      <CinematicLoader
        telemetry={loaderTelemetry}
        visible={loaderVisible}
        onSkip={handleSkipCinematic}
      />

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

      {mode !== "editorial" && !loaderVisible && (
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
