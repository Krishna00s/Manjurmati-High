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
  RendererKind,
  VideoManifest,
} from "@/lib/cinematic/types";
import { fetchValidatedVideoManifest } from "@/lib/cinematic/videoManifest";
import {
  runVideoAdaptiveProbe,
  verifyVideoRangeSupport,
} from "@/lib/cinematic/videoBenchmark";
import { VideoSeekController } from "@/lib/cinematic/videoSeekController";
import { WireTransferMonitor } from "@/lib/cinematic/wireTransfer";
import { DiagnosticsPanel } from "./DiagnosticsPanel";

gsap.registerPlugin(ScrollTrigger);

const FETCH_CONCURRENCY = 3;
const SCROLL_TRACK_PX = 4900;
const TITLE_FADE_START_SEC = 2.4;
const TITLE_FADE_END_SEC = 4.6;

const WIRE_BUDGET_BYTES: Record<RendererKind, Record<CinematicTier, number>> = {
  video: { "30fps": 28_000_000, "60fps": 46_000_000 },
  "video-canvas": { "30fps": 28_000_000, "60fps": 46_000_000 },
  frames: { "30fps": 45_000_000, "60fps": 65_000_000 },
};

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

function getForcedRendererParam(): RendererKind {
  if (typeof window === "undefined") return "video";
  const val = new URLSearchParams(window.location.search).get("renderer");
  if (val === "frames" || val === "video-canvas" || val === "video") return val;
  return "video";
}

function drawCoverFit(
  ctx: CanvasRenderingContext2D,
  source: ImageBitmap | HTMLVideoElement,
  srcW: number,
  srcH: number,
  canvasWidth: number,
  canvasHeight: number
): void {
  if (srcW <= 0 || srcH <= 0) return;
  const srcRatio = srcW / srcH;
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
  ctx.drawImage(source, offsetX, offsetY, drawWidth, drawHeight);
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
  const [renderer, setRenderer] = useState<RendererKind>(() => getForcedRendererParam());
  const [mode, setMode] = useState<PresentationMode>("editorial");
  const [hasPaintedVideo, setHasPaintedVideo] = useState(false);
  const [hasDrawnCanvas, setHasDrawnCanvas] = useState(false);
  const [simulateFailure, setSimulateFailure] = useState(false);

  const stageElRef = useRef<HTMLElement | null>(null);
  const titleElRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const rendererRef = useRef<RendererKind>(renderer);
  const modeRef = useRef<PresentationMode>("editorial");
  const simulateFailureRef = useRef(false);
  const scrollCoordinatorRef = useRef<SmoothScrollCoordinator | null>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);

  const videoManifestRef = useRef<VideoManifest | null>(null);
  const frameManifestsRef = useRef<Record<CinematicTier, FrameManifest | null>>({
    "30fps": null,
    "60fps": null,
  });

  const videoSeekerRef = useRef<VideoSeekController | null>(null);
  const schedulerRef = useRef<FrameScheduler | null>(null);
  const wireMonitorRef = useRef<WireTransferMonitor | null>(null);

  const rafIdRef = useRef<number | null>(null);
  const dirtyCanvasRef = useRef(false);
  const progressRef = useRef(0);
  const directionRef = useRef<-1 | 0 | 1>(1);
  const drawnFrameRef = useRef<number | null>(null);
  const lastDrawMsRef = useRef<number | null>(null);
  const drawSamplesRef = useRef<number[]>([]);
  const lastDowngradeAtRef = useRef(0);
  const budgetExceededRef = useRef(false);
  const benchmarkRef = useRef<BenchmarkMetrics | null>(null);
  const fallbackReasonRef = useRef<string | null>(null);

  const [diagnostics, setDiagnostics] = useState<EngineDiagnostics>(() => ({
    renderer,
    mode: "editorial",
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
    cacheHits: 0,
    cacheMisses: 0,
    inFlightCount: 0,
    abortedCount: 0,
    evictedCount: 0,
    failedRequests: 0,
    consecutiveStalls: 0,
    totalTransferredBytes: 0,
    wireTransferredBytes: 0,
    decodedPayloadBytes: 0,
    cachedHitCount: 0,
    budgetLimitBytes: null,
    budgetExceeded: false,
    lastDecodeMs: null,
    p95DecodeMs: null,
    lastDrawMs: null,
    p95DrawMs: null,
    lastSeekMs: null,
    p95SeekMs: null,
    canvasResolution: { width: 0, height: 0 },
    benchmark: null,
    fallbackReason: null,
  }));

  const getActiveDuration = useCallback((): number => {
    const activeMode = modeRef.current;
    if (rendererRef.current === "frames" && activeMode !== "editorial") {
      return frameManifestsRef.current[activeMode]?.source_duration ?? SOURCE_DURATION_SECONDS;
    }
    return videoManifestRef.current?.source_duration ?? SOURCE_DURATION_SECONDS;
  }, []);

  const getActiveFps = useCallback((): number => {
    const activeMode = modeRef.current;
    if (activeMode === "editorial") return SOURCE_FPS;
    if (rendererRef.current === "frames") {
      return frameManifestsRef.current[activeMode]?.fps ?? (activeMode === "60fps" ? 60 : 30);
    }
    const spec =
      activeMode === "60fps"
        ? videoManifestRef.current?.tiers.premium
        : videoManifestRef.current?.tiers.standard;
    return spec?.fps ?? (activeMode === "60fps" ? 60 : 30);
  }, []);

  const getActiveFrameCount = useCallback((): number => {
    const activeMode = modeRef.current;
    if (activeMode === "editorial") return SOURCE_FRAME_COUNT;
    if (rendererRef.current === "frames") {
      return frameManifestsRef.current[activeMode]?.frame_count ?? SOURCE_FRAME_COUNT;
    }
    const spec =
      activeMode === "60fps"
        ? videoManifestRef.current?.tiers.premium
        : videoManifestRef.current?.tiers.standard;
    return spec?.frame_count ?? (activeMode === "60fps" ? 2967 : 1484);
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
      const activeRenderer = rendererRef.current;
      const wireSnap = wireMonitorRef.current?.snapshot();

      stageEl.setAttribute("data-cinematic-mode", activeMode);
      stageEl.setAttribute("data-cinematic-renderer", activeRenderer);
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

      const canvas = canvasRef.current;
      const video = videoRef.current;
      const resW = activeRenderer === "video" ? (video?.videoWidth ?? 1920) : (canvas?.width ?? 0);
      const resH = activeRenderer === "video" ? (video?.videoHeight ?? 1080) : (canvas?.height ?? 0);
      stageEl.setAttribute("data-cinematic-canvas-size", `${resW}x${resH}`);
    },
    [getActiveDuration]
  );

  const publishDiagnostics = useCallback(() => {
    const activeMode = modeRef.current;
    const activeRenderer = rendererRef.current;
    const duration = getActiveDuration();
    const sourceTime = progressToSourceTime(progressRef.current, duration);
    const sourceFrame = sourceTimeToSourceFrame(sourceTime, duration, SOURCE_FPS, SOURCE_FRAME_COUNT);
    const targetFrameIndex =
      activeMode === "editorial"
        ? sourceFrame
        : sourceTimeToFrameIndex(sourceTime, getActiveFps(), getActiveFrameCount(), duration);

    const scheduler = schedulerRef.current;
    const seeker = videoSeekerRef.current;
    const canvas = canvasRef.current;
    const video = videoRef.current;
    const wireSnap = wireMonitorRef.current?.snapshot() ?? {
      wireBytes: 0,
      decodedBytes: 0,
      resourceRequests: 0,
      cacheHits: 0,
    };

    const budgetLimitBytes =
      activeMode === "editorial" ? null : WIRE_BUDGET_BYTES[activeRenderer][activeMode];

    const available30 =
      activeRenderer === "frames"
        ? frameManifestsRef.current["30fps"] !== null
        : videoManifestRef.current !== null;
    const available60 =
      activeRenderer === "frames"
        ? frameManifestsRef.current["60fps"] !== null
        : videoManifestRef.current !== null;

    setDiagnostics({
      renderer: activeRenderer,
      mode: activeMode,
      sourceAvailable: { "30fps": available30, "60fps": available60 },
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
      estimatedDecodedMiB:
        activeRenderer === "frames"
          ? (scheduler?.cache.estimateDecodedMiB(1920, 1080) ?? 0)
          : 0,
      cacheHits: scheduler?.cache.hits ?? 0,
      cacheMisses: scheduler?.cache.misses ?? 0,
      inFlightCount: scheduler?.inFlightCount ?? 0,
      abortedCount: scheduler?.abortedCount ?? 0,
      evictedCount: scheduler?.cache.evictedCount ?? 0,
      failedRequests: scheduler?.failedRequests ?? 0,
      consecutiveStalls:
        activeRenderer === "frames"
          ? (scheduler?.consecutiveStalls ?? 0)
          : (seeker?.consecutiveStalls ?? 0),
      totalTransferredBytes: wireSnap.wireBytes,
      wireTransferredBytes: wireSnap.wireBytes,
      decodedPayloadBytes: wireSnap.decodedBytes,
      cachedHitCount: activeRenderer === "frames" ? (scheduler?.cachedHitCount ?? 0) : wireSnap.cacheHits,
      budgetLimitBytes,
      budgetExceeded: budgetExceededRef.current,
      lastDecodeMs: scheduler?.lastDecodeMs ?? null,
      p95DecodeMs: scheduler?.p95DecodeMs ?? null,
      lastDrawMs: lastDrawMsRef.current,
      p95DrawMs: percentile(drawSamplesRef.current, 0.95),
      lastSeekMs: seeker?.lastSeekMs ?? null,
      p95SeekMs: seeker?.p95SeekMs ?? null,
      canvasResolution:
        activeRenderer === "video"
          ? { width: video?.videoWidth ?? 0, height: video?.videoHeight ?? 0 }
          : { width: canvas?.width ?? 0, height: canvas?.height ?? 0 },
      benchmark: benchmarkRef.current,
      fallbackReason: fallbackReasonRef.current,
    });
  }, [getActiveDuration, getActiveFps, getActiveFrameCount]);

  const resizeCanvas = useCallback((enabled: boolean, width = 1920, height = 1080) => {
    const canvas = canvasRef.current;
    const stage = stageElRef.current;
    if (!canvas || !stage) return;

    if (!enabled) {
      canvas.width = 0;
      canvas.height = 0;
      return;
    }

    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const boundedDpr = Math.min(window.devicePixelRatio || 1, 2);
    const rawW = rect.width * boundedDpr;
    const rawH = rect.height * boundedDpr;
    const capScale = Math.min(1, width / rawW, height / rawH);
    const targetW = Math.max(1, Math.round(rawW * capScale));
    const targetH = Math.max(1, Math.round(rawH * capScale));

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
      dirtyCanvasRef.current = true;
    }
  }, []);

  const detachActiveMedia = useCallback(() => {
    videoSeekerRef.current?.dispose();
    videoSeekerRef.current = null;
    schedulerRef.current?.dispose();
    schedulerRef.current = null;

    const video = videoRef.current;
    if (video && video.getAttribute("src")) {
      video.pause();
      video.removeAttribute("src");
      video.load();
    }
    setHasPaintedVideo(false);
    setHasDrawnCanvas(false);
    drawnFrameRef.current = null;
  }, []);

  const activateVideoTier = useCallback(
    (nextMode: CinematicTier, nextRenderer: "video" | "video-canvas", reason: string | null) => {
      const manifest = videoManifestRef.current;
      const video = videoRef.current;
      if (!manifest || !video) return;

      detachActiveMedia();
      modeRef.current = nextMode;
      rendererRef.current = nextRenderer;
      fallbackReasonRef.current = reason;
      setMode(nextMode);
      setRenderer(nextRenderer);

      resizeCanvas(nextRenderer === "video-canvas", 1920, 1080);

      const tierSpec = nextMode === "60fps" ? manifest.tiers.premium : manifest.tiers.standard;
      if (simulateFailureRef.current) {
        modeRef.current = "editorial";
        setMode("editorial");
        fallbackReasonRef.current = "Simulated media failure active";
        syncStageAttributes("editorial");
        publishDiagnostics();
        return;
      }

      const seeker = new VideoSeekController(
        video,
        tierSpec.source_duration,
        tierSpec.fps,
        {
          onFramePresented: (presentedTimeSec) => {
            drawnFrameRef.current = sourceTimeToFrameIndex(
              presentedTimeSec,
              tierSpec.fps,
              tierSpec.frame_count,
              tierSpec.source_duration
            );
            setHasPaintedVideo(true);

            if (rendererRef.current === "video-canvas") {
              const canvas = canvasRef.current;
              const ctx = canvas?.getContext("2d", { alpha: false });
              if (canvas && ctx && canvas.width > 0 && canvas.height > 0 && video.readyState >= 2) {
                const tDraw0 = performance.now();
                drawCoverFit(
                  ctx,
                  video,
                  video.videoWidth || 1920,
                  video.videoHeight || 1080,
                  canvas.width,
                  canvas.height
                );
                const drawMs = performance.now() - tDraw0;
                lastDrawMsRef.current = drawMs;
                drawSamplesRef.current.push(drawMs);
                if (drawSamplesRef.current.length > 40) drawSamplesRef.current.shift();
                setHasDrawnCanvas(true);
              }
            }

            // Bounded data-budget guard across active 4G session
            const wire = wireMonitorRef.current?.snapshot().wireBytes ?? 0;
            const cap = WIRE_BUDGET_BYTES[rendererRef.current][nextMode];
            if (wire > cap && !budgetExceededRef.current) {
              budgetExceededRef.current = true;
              detachActiveMedia();
              modeRef.current = "editorial";
              setMode("editorial");
              fallbackReasonRef.current = `Bounded cinematic wire budget exceeded (${(wire / 1e6).toFixed(1)} MB > ${(cap / 1e6).toFixed(0)} MB)`;
            }

            syncStageAttributes(modeRef.current);
            publishDiagnostics();
          },
          onStallThresholdReached: (stallReason) => {
            const now = performance.now();
            if (now - lastDowngradeAtRef.current < 4000) return;
            lastDowngradeAtRef.current = now;
            if (modeRef.current === "60fps") {
              activateVideoTier(
                "30fps",
                nextRenderer,
                `Downgraded 60fps -> 30fps: ${stallReason}`
              );
            } else {
              detachActiveMedia();
              modeRef.current = "editorial";
              setMode("editorial");
              fallbackReasonRef.current = `Editorial fallback activated: ${stallReason}`;
              syncStageAttributes("editorial");
              publishDiagnostics();
            }
          },
        }
      );

      videoSeekerRef.current = seeker;
      video.src = tierSpec.path;
      video.load();

      const targetTime = progressToSourceTime(progressRef.current, tierSpec.source_duration);
      updateTitleOpacity(targetTime);
      seeker.requestTime(targetTime);
      syncStageAttributes(nextMode);
      scrollCoordinatorRef.current?.refresh();
      publishDiagnostics();
    },
    [detachActiveMedia, publishDiagnostics, resizeCanvas, syncStageAttributes, updateTitleOpacity]
  );

  const activateFramesTier = useCallback(
    async (nextMode: CinematicTier, reason: string | null) => {
      detachActiveMedia();
      rendererRef.current = "frames";
      setRenderer("frames");

      if (!frameManifestsRef.current["30fps"]) {
        try {
          const [m30, m60] = await Promise.all([
            fetchValidatedManifest(TIER_DESCRIPTORS["30fps"]),
            fetchValidatedManifest(TIER_DESCRIPTORS["60fps"]).catch(() => null),
          ]);
          frameManifestsRef.current = { "30fps": m30, "60fps": m60 };
        } catch (err) {
          modeRef.current = "editorial";
          setMode("editorial");
          fallbackReasonRef.current =
            err instanceof Error ? err.message : "Frame manifest load failed";
          syncStageAttributes("editorial");
          publishDiagnostics();
          return;
        }
      }

      const manifest = frameManifestsRef.current[nextMode];
      if (!manifest) return;
      const descriptor = TIER_DESCRIPTORS[nextMode];

      modeRef.current = nextMode;
      fallbackReasonRef.current = reason;
      setMode(nextMode);
      resizeCanvas(true, manifest.width, manifest.height);

      const scheduler = new FrameScheduler(
        descriptor.basePath,
        manifest,
        getCacheCapacityForTier(nextMode),
        FETCH_CONCURRENCY,
        {
          onFrameReady: () => {
            dirtyCanvasRef.current = true;
          },
          onStallThresholdReached: (stallReason) => {
            const now = performance.now();
            if (now - lastDowngradeAtRef.current < 4000) return;
            lastDowngradeAtRef.current = now;
            if (modeRef.current === "60fps" && frameManifestsRef.current["30fps"]) {
              void activateFramesTier("30fps", `Downgraded 60fps -> 30fps: ${stallReason}`);
            } else {
              detachActiveMedia();
              modeRef.current = "editorial";
              setMode("editorial");
              fallbackReasonRef.current = `Editorial fallback activated: ${stallReason}`;
              syncStageAttributes("editorial");
              publishDiagnostics();
            }
          },
        }
      );

      scheduler.setSimulateFailure(simulateFailureRef.current);
      schedulerRef.current = scheduler;

      const sourceTime = progressToSourceTime(progressRef.current, manifest.source_duration);
      updateTitleOpacity(sourceTime);
      scheduler.requestAround(
        sourceTimeToFrameIndex(sourceTime, manifest.fps, manifest.frame_count, manifest.source_duration),
        directionRef.current
      );
      dirtyCanvasRef.current = true;
      syncStageAttributes(nextMode);
      scrollCoordinatorRef.current?.refresh();
      publishDiagnostics();
    },
    [detachActiveMedia, publishDiagnostics, resizeCanvas, syncStageAttributes, updateTitleOpacity]
  );

  const switchMode = useCallback(
    (nextMode: PresentationMode, reason: string | null = null) => {
      budgetExceededRef.current = false;
      if (nextMode === "editorial") {
        detachActiveMedia();
        modeRef.current = "editorial";
        fallbackReasonRef.current = reason;
        setMode("editorial");
        resizeCanvas(false);
        updateTitleOpacity(0);
        syncStageAttributes("editorial");
        scrollCoordinatorRef.current?.refresh();
        publishDiagnostics();
        return;
      }

      const activeRenderer = rendererRef.current;
      if (activeRenderer === "frames") {
        void activateFramesTier(nextMode, reason);
      } else {
        activateVideoTier(nextMode, activeRenderer, reason);
      }
    },
    [
      activateFramesTier,
      activateVideoTier,
      detachActiveMedia,
      publishDiagnostics,
      resizeCanvas,
      syncStageAttributes,
      updateTitleOpacity,
    ]
  );

  const switchRenderer = useCallback(
    (nextRenderer: RendererKind) => {
      rendererRef.current = nextRenderer;
      setRenderer(nextRenderer);
      const currentMode = modeRef.current === "editorial" ? "60fps" : modeRef.current;
      if (nextRenderer === "frames") {
        void activateFramesTier(currentMode, `Switched renderer -> frames (${currentMode})`);
      } else {
        activateVideoTier(currentMode, nextRenderer, `Switched renderer -> ${nextRenderer} (${currentMode})`);
      }
    },
    [activateFramesTier, activateVideoTier]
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

    const wireMonitor = new WireTransferMonitor(["/media/cinematic/", "/media/cinematic-video/"]);
    wireMonitorRef.current = wireMonitor;

    const coordinator = createSmoothScrollCoordinator(shouldEnableDesktopLenis());
    scrollCoordinatorRef.current = coordinator;

    const initController = new AbortController();
    let disposed = false;

    const renderCanvasLoop = () => {
      if (disposed) return;
      if (
        rendererRef.current === "frames" &&
        modeRef.current !== "editorial" &&
        dirtyCanvasRef.current
      ) {
        dirtyCanvasRef.current = false;
        const manifest = frameManifestsRef.current[modeRef.current];
        const scheduler = schedulerRef.current;
        const canvas = canvasRef.current;
        if (manifest && scheduler && canvas && canvas.width > 0 && canvas.height > 0) {
          const sourceTime = progressToSourceTime(progressRef.current, manifest.source_duration);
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
              const t0 = performance.now();
              drawCoverFit(ctx, bitmap, bitmap.width, bitmap.height, canvas.width, canvas.height);
              const drawMs = performance.now() - t0;
              lastDrawMsRef.current = drawMs;
              drawSamplesRef.current.push(drawMs);
              if (drawSamplesRef.current.length > 40) drawSamplesRef.current.shift();
              drawnFrameRef.current = drawnIndex;
              setHasDrawnCanvas(true);
            }
          }
          syncStageAttributes(modeRef.current);
          publishDiagnostics();
        }
      }
      rafIdRef.current = window.requestAnimationFrame(renderCanvasLoop);
    };

    const initialize = async () => {
      try {
        const forcedMode = getForcedModeParam();
        const initialRenderer = getForcedRendererParam();
        rendererRef.current = initialRenderer;
        setRenderer(initialRenderer);

        if (forcedMode === "editorial") {
          fallbackReasonRef.current = "Forced editorial via URL mode parameter";
          syncStageAttributes("editorial");
          publishDiagnostics();
          return;
        }

        if (initialRenderer === "frames") {
          const [m30, m60] = await Promise.all([
            fetchValidatedManifest(TIER_DESCRIPTORS["30fps"], initController.signal),
            fetchValidatedManifest(TIER_DESCRIPTORS["60fps"], initController.signal).catch(() => null),
          ]);
          if (disposed || initController.signal.aborted) return;
          frameManifestsRef.current = { "30fps": m30, "60fps": m60 };

          let tier: CinematicTier | null = null;
          if (forcedMode === "60fps" || forcedMode === "30fps") {
            tier = frameManifestsRef.current[forcedMode] ? forcedMode : "30fps";
            fallbackReasonRef.current = `Forced ${tier} frames rollback via URL`;
          } else {
            const outcome = await runAdaptiveBenchmark(
              {
                "30fps": { basePath: TIER_DESCRIPTORS["30fps"].basePath, manifest: m30 },
                "60fps": m60 ? { basePath: TIER_DESCRIPTORS["60fps"].basePath, manifest: m60 } : null,
              },
              initController.signal
            );
            if (disposed || initController.signal.aborted) {
              for (const item of outcome.seededFrames.values()) item.bitmap.close();
              return;
            }
            benchmarkRef.current = outcome.metrics;
            tier = outcome.selectedTier;
            for (const item of outcome.seededFrames.values()) item.bitmap.close();
            if (!tier) fallbackReasonRef.current = outcome.metrics.reason;
          }

          if (!tier) {
            syncStageAttributes("editorial");
            publishDiagnostics();
            return;
          }
          await activateFramesTier(tier, fallbackReasonRef.current);
        } else {
          const vManifest = await fetchValidatedVideoManifest(initController.signal);
          if (disposed || initController.signal.aborted) return;
          videoManifestRef.current = vManifest;

          let tier: CinematicTier | null = null;
          if (forcedMode === "60fps" || forcedMode === "30fps") {
            const spec = forcedMode === "60fps" ? vManifest.tiers.premium : vManifest.tiers.standard;
            const rangeCheck = await verifyVideoRangeSupport(spec.path, initController.signal);
            if (disposed || initController.signal.aborted) return;
            if (rangeCheck.supported) {
              tier = forcedMode;
              fallbackReasonRef.current = `Forced ${tier} via URL mode parameter (HTTP 206 verified)`;
            } else {
              tier = null;
              fallbackReasonRef.current = rangeCheck.reason;
            }
          } else {
            const outcome = await runVideoAdaptiveProbe(vManifest, initController.signal);
            if (disposed || initController.signal.aborted) return;
            benchmarkRef.current = outcome.metrics;
            tier = outcome.selectedTier;
            if (!tier) fallbackReasonRef.current = outcome.metrics.reason;
          }

          if (!tier) {
            syncStageAttributes("editorial");
            publishDiagnostics();
            return;
          }
          activateVideoTier(tier, initialRenderer, fallbackReasonRef.current);
        }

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
            const duration = getActiveDuration();
            const sourceTime = progressToSourceTime(nextProgress, duration);
            updateTitleOpacity(sourceTime);
            syncStageAttributes(activeMode);

            if (activeMode === "editorial") return;

            if (rendererRef.current === "frames") {
              const manifest = frameManifestsRef.current[activeMode];
              if (manifest && schedulerRef.current) {
                const targetIndex = sourceTimeToFrameIndex(
                  sourceTime,
                  manifest.fps,
                  manifest.frame_count,
                  duration
                );
                schedulerRef.current.requestAround(targetIndex, directionRef.current);
                dirtyCanvasRef.current = true;
              }
            } else {
              videoSeekerRef.current?.requestTime(sourceTime);
            }
          },
        });

        coordinator.refresh();
        rafIdRef.current = window.requestAnimationFrame(renderCanvasLoop);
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

    const resizeObserver = new ResizeObserver(() => {
      if (modeRef.current !== "editorial" && rendererRef.current !== "video") {
        resizeCanvas(true, 1920, 1080);
      }
      coordinator.refresh();
    });
    resizeObserver.observe(stageEl);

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
      coordinator.destroy();
      scrollCoordinatorRef.current = null;
      detachActiveMedia();
      resizeObserver.disconnect();
      if (titleElRef.current) {
        titleElRef.current.style.opacity = "1";
        titleElRef.current.style.pointerEvents = "auto";
      }
    };
  }, [
    activateFramesTier,
    activateVideoTier,
    detachActiveMedia,
    getActiveDuration,
    publishDiagnostics,
    resizeCanvas,
    stageId,
    syncStageAttributes,
    updateTitleOpacity,
  ]);

  const handleVideoReady = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.readyState >= 2) {
      setHasPaintedVideo(true);
      if (drawnFrameRef.current === null) {
        drawnFrameRef.current = sourceTimeToFrameIndex(
          video.currentTime,
          getActiveFps(),
          getActiveFrameCount(),
          getActiveDuration()
        );
      }
      if (rendererRef.current === "video-canvas") {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext("2d", { alpha: false });
        if (canvas && ctx && canvas.width > 0 && canvas.height > 0) {
          drawCoverFit(
            ctx,
            video,
            video.videoWidth || 1920,
            video.videoHeight || 1080,
            canvas.width,
            canvas.height
          );
          setHasDrawnCanvas(true);
        }
      }
      syncStageAttributes(modeRef.current);
      publishDiagnostics();
    }
    videoSeekerRef.current?.flushPendingIfReady();
  }, [getActiveDuration, getActiveFps, getActiveFrameCount, publishDiagnostics, syncStageAttributes]);

  const handleToggleSimulateFailure = useCallback(() => {
    setSimulateFailure((prev) => {
      const next = !prev;
      simulateFailureRef.current = next;
      schedulerRef.current?.setSimulateFailure(next);
      if (next && modeRef.current !== "editorial" && rendererRef.current !== "frames") {
        detachActiveMedia();
        modeRef.current = "editorial";
        setMode("editorial");
        fallbackReasonRef.current = "Simulated media failure active";
        syncStageAttributes("editorial");
        publishDiagnostics();
      }
      return next;
    });
  }, [detachActiveMedia, publishDiagnostics, syncStageAttributes]);

  const showDevDiagnostics = process.env.NODE_ENV === "development";

  return (
    <>
      {/* Native GPU-composited HTMLVideoElement (active for "video"; hidden source for "video-canvas") */}
      <video
        ref={videoRef}
        aria-hidden="true"
        muted
        playsInline
        preload="metadata"
        disablePictureInPicture
        onLoadedMetadata={handleVideoReady}
        onLoadedData={handleVideoReady}
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-200 ${
          mode === "editorial" || renderer === "frames"
            ? "hidden"
            : renderer === "video" && hasPaintedVideo
              ? "opacity-100"
              : "opacity-0"
        }`}
      />

      {/* Canvas layer used only for video-canvas diagnostic comparison or WebP frames rollback */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 h-full w-full object-cover transition-opacity duration-200 ${
          mode === "editorial" || renderer === "video"
            ? "hidden"
            : hasDrawnCanvas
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
          onSelectRenderer={switchRenderer}
          onToggleSimulateFailure={handleToggleSimulateFailure}
        />
      )}
    </>
  );
}
