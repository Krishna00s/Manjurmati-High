"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  SHOTS,
  SOURCE_DURATION_SECONDS,
  SOURCE_FPS,
  TIER_DESCRIPTORS,
  progressToSourceTime,
  sourceTimeToFrameIndex,
} from "@/lib/cinematic/manifest";
import { createSmoothScrollCoordinator, type SmoothScrollCoordinator } from "@/lib/cinematic/scrollController";
import { VideoSeekController } from "@/lib/cinematic/videoSeekController";
import { WireTransferMonitor } from "@/lib/cinematic/wireTransfer";

gsap.registerPlugin(ScrollTrigger);

type PreviewPresetId = "video-premium" | "video-standard" | "frames-60" | "frames-30";

interface PresetSpec {
  readonly id: PreviewPresetId;
  readonly label: string;
  readonly subtitle: string;
  readonly totalAssetSize: string;
  readonly bitrateLabel: string;
  readonly fps: 30 | 60;
  readonly frameCount: number;
  readonly liveHref: string;
}

const PRESETS: readonly PresetSpec[] = [
  {
    id: "video-premium",
    label: "Premium Video (60 FPS MP4)",
    subtitle: "H.264 High CRF 25 • 0.5s closed GOP • native <video>",
    totalAssetSize: "39.69 MB",
    bitrateLabel: "6.42 Mbps avg",
    fps: 60,
    frameCount: 2967,
    liveHref: "/?renderer=video&mode=60fps",
  },
  {
    id: "video-standard",
    label: "Standard Video (30 FPS MP4)",
    subtitle: "H.264 High CRF 29 • 0.5s closed GOP • native <video>",
    totalAssetSize: "23.09 MB",
    bitrateLabel: "3.74 Mbps avg",
    fps: 30,
    frameCount: 1484,
    liveHref: "/?renderer=video&mode=30fps",
  },
  {
    id: "frames-60",
    label: "Frames Rollback (60 FPS WebP)",
    subtitle: "2,967 individual WebP frames • 2D <canvas> scheduler",
    totalAssetSize: "405.05 MB",
    bitrateLabel: "~136 KB/frame (~65.5 Mbps @60fps)",
    fps: 60,
    frameCount: 2967,
    liveHref: "/?renderer=frames&mode=60fps",
  },
  {
    id: "frames-30",
    label: "Frames Rollback (30 FPS WebP)",
    subtitle: "1,484 individual WebP frames • 2D <canvas> scheduler",
    totalAssetSize: "296.97 MB",
    bitrateLabel: "~200 KB/frame (~48.0 Mbps @30fps)",
    fps: 30,
    frameCount: 1484,
    liveHref: "/?renderer=frames&mode=30fps",
  },
];

function formatBytes(b: number): string {
  if (b >= 1024 * 1024) return `${(b / (1024 * 1024)).toFixed(2)} MB`;
  return `${(b / 1024).toFixed(1)} KB`;
}

export function Phase01Preview() {
  const [presetId, setPresetId] = useState<PreviewPresetId>("video-premium");
  const [lenisEnabled, setLenisEnabled] = useState(true);
  const [progress, setProgress] = useState(0);
  const [drawnFrame, setDrawnFrame] = useState<number | null>(null);
  const [lastSeekMs, setLastSeekMs] = useState<number | null>(null);
  const [wireBytes, setWireBytes] = useState(0);
  const [decodedBytes, setDecodedBytes] = useState(0);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const seekerRef = useRef<VideoSeekController | null>(null);
  const wireMonitorRef = useRef<WireTransferMonitor | null>(null);
  const lenisCoordRef = useRef<SmoothScrollCoordinator | null>(null);

  const activePreset = PRESETS.find((p) => p.id === presetId) ?? PRESETS[0]!;
  const isVideo = presetId === "video-premium" || presetId === "video-standard";
  const sourceTime = progressToSourceTime(progress, SOURCE_DURATION_SECONDS);
  const targetFrame = sourceTimeToFrameIndex(
    sourceTime,
    activePreset.fps,
    activePreset.frameCount,
    SOURCE_DURATION_SECONDS
  );

  const updateWireStats = useCallback(() => {
    const snap = wireMonitorRef.current?.snapshot();
    if (snap) {
      setWireBytes(snap.wireBytes);
      setDecodedBytes(snap.decodedBytes);
    }
  }, []);

  // Configure active media renderer
  useEffect(() => {
    if (!wireMonitorRef.current) {
      wireMonitorRef.current = new WireTransferMonitor([
        "/media/cinematic/",
        "/media/cinematic-video/",
      ]);
    }
    wireMonitorRef.current.reset();
    setWireBytes(0);
    setDecodedBytes(0);
    setLastSeekMs(null);
    setDrawnFrame(null);

    const video = videoRef.current;
    seekerRef.current?.dispose();
    seekerRef.current = null;

    if (isVideo && video) {
      const path =
        presetId === "video-premium"
          ? "/media/cinematic-video/timeline2-premium-60fps.mp4"
          : "/media/cinematic-video/timeline2-standard-30fps.mp4";
      const seeker = new VideoSeekController(
        video,
        SOURCE_DURATION_SECONDS,
        activePreset.fps,
        {
          onFramePresented: (presentedTime, ms) => {
            setDrawnFrame(
              sourceTimeToFrameIndex(
                presentedTime,
                activePreset.fps,
                activePreset.frameCount,
                SOURCE_DURATION_SECONDS
              )
            );
            setLastSeekMs(ms);
            updateWireStats();
          },
          onStallThresholdReached: () => {},
        }
      );
      seekerRef.current = seeker;
      video.src = path;
      video.load();
      seeker.requestTime(sourceTime);
    } else if (video && video.getAttribute("src")) {
      video.pause();
      video.removeAttribute("src");
      video.load();
    }

    return () => {
      seekerRef.current?.dispose();
      seekerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [presetId, isVideo]);

  // Update frame/video on scroll progress changes
  useEffect(() => {
    if (isVideo) {
      seekerRef.current?.requestTime(sourceTime);
    } else if (imgRef.current) {
      const t0 = performance.now();
      const base =
        presetId === "frames-60"
          ? TIER_DESCRIPTORS["60fps"].basePath
          : TIER_DESCRIPTORS["30fps"].basePath;
      const padded = String(targetFrame).padStart(6, "0");
      imgRef.current.onload = () => {
        setLastSeekMs(performance.now() - t0);
        setDrawnFrame(targetFrame);
        updateWireStats();
      };
      imgRef.current.src = `${base}/frames/frame_${padded}.webp`;
    }
  }, [isVideo, presetId, sourceTime, targetFrame, updateWireStats]);

  // Lenis + ScrollTrigger track for live scroll testing on this page
  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;
    const coord = createSmoothScrollCoordinator(lenisEnabled);
    lenisCoordRef.current = coord;

    const trigger = ScrollTrigger.create({
      trigger: stageEl,
      start: "top top",
      end: "+=3600",
      pin: true,
      scrub: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        setProgress(self.progress);
      },
    });
    coord.refresh();

    return () => {
      trigger.kill();
      coord.destroy();
      lenisCoordRef.current = null;
    };
  }, [lenisEnabled]);

  return (
    <main className="min-h-screen bg-[#0c1220] text-[#eef2f8]">
      <div ref={stageRef} className="relative h-screen w-full overflow-hidden">
        {/* Background Stage Viewport */}
        <video
          ref={videoRef}
          muted
          playsInline
          preload="metadata"
          onLoadedData={() => {
            if (videoRef.current) {
              setDrawnFrame(targetFrame);
              updateWireStats();
            }
          }}
          className={`absolute inset-0 h-full w-full object-cover ${isVideo ? "block" : "hidden"}`}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={imgRef}
          src="/media/stills/entrance-gate.webp"
          alt="Frame sequence comparison view"
          className={`absolute inset-0 h-full w-full object-cover ${!isVideo ? "block" : "hidden"}`}
        />

        {/* Top Control HUD */}
        <div className="relative z-20 mx-auto max-w-7xl px-4 pt-4">
          <div className="rounded-lg border border-white/15 bg-[#0e1526]/90 p-3.5 backdrop-blur-md">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-[0.22em] text-amber-300">
                  Phase 01 Verification Preview
                </p>
                <h1 className="text-base font-medium text-white">
                  {activePreset.label} — {activePreset.subtitle}
                </h1>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setLenisEnabled((v) => !v)}
                  className={`rounded border px-3 py-1.5 font-medium ${
                    lenisEnabled
                      ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                      : "border-white/25 text-slate-300"
                  }`}
                >
                  Lenis Scroll: {lenisEnabled ? "ON" : "Native"}
                </button>
                <Link
                  href={activePreset.liveHref}
                  className="rounded border border-sky-400/50 bg-sky-500/20 px-3 py-1.5 font-medium text-sky-100 hover:bg-sky-500/30"
                >
                  Open on `/` Route →
                </Link>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPresetId(p.id)}
                  className={`rounded border px-3 py-1.5 text-left text-xs transition ${
                    presetId === p.id
                      ? "border-amber-400 bg-amber-400/20 text-white"
                      : "border-white/15 bg-black/25 text-slate-300 hover:border-white/35"
                  }`}
                >
                  <div className="font-semibold">{p.label}</div>
                  <div className="font-mono text-[10px] text-slate-300">
                    {p.totalAssetSize} ({p.bitrateLabel})
                  </div>
                </button>
              ))}
            </div>

            {/* Shot Boundary Jump Strip & Metrics */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-2.5 text-[11px]">
              <div className="flex flex-wrap gap-1">
                {SHOTS.map((shot) => (
                  <button
                    key={shot.shot}
                    type="button"
                    onClick={() => {
                      const p = shot.sourceStartFrame / (SOURCE_FPS * SOURCE_DURATION_SECONDS);
                      setProgress(Math.min(1, p));
                    }}
                    className="rounded border border-white/15 px-1.5 py-0.5 font-mono text-slate-200 hover:bg-white/10"
                    title={shot.subject}
                  >
                    S{shot.shot}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-4 font-mono text-slate-200">
                <span>Time: {sourceTime.toFixed(2)}s</span>
                <span>Target/Drawn: {targetFrame}/{drawnFrame ?? "—"}</span>
                <span>Seek/Load: {lastSeekMs !== null ? `${lastSeekMs.toFixed(1)} ms` : "—"}</span>
                <span>Wire: {formatBytes(wireBytes)}</span>
                <span>Decoded: {formatBytes(decodedBytes)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center">
          <div className="rounded-full border border-white/20 bg-black/65 px-4 py-1.5 text-xs text-slate-200">
            Scroll mouse wheel to scrub 49.45s timeline with {lenisEnabled ? "Lenis smooth" : "native"} scroll
          </div>
        </div>
      </div>

      <section className="mx-auto max-w-5xl px-6 py-16 text-sm text-slate-300">
        <h2 className="text-lg font-medium text-white">Scroll Release Verified</h2>
        <p className="mt-2">
          Pinning released cleanly after the 49.45s sequence. Open the live homepage links above to inspect adaptive network probing, Save-Data gating, and reduced-motion editorial fallback directly on `/`.
        </p>
      </section>
    </main>
  );
}
