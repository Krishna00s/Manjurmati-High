"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { parseMp4VideoTrack, type DemuxedVideoTrack } from "@/lib/dev/mp4Demuxer";

interface VideoVariant {
  readonly id: string;
  readonly label: string;
  readonly codec: string;
  readonly mime: string;
  readonly fps: number;
  readonly stride: number;
  readonly gopSeconds: number;
  readonly ext: string;
  readonly settings: string;
  readonly encodeSeconds: number;
  readonly sizeBytes: number;
  readonly sizeMB: number;
  readonly avgMbps: number;
  readonly frameCount: number;
  readonly keyframeCount: number;
  readonly colorSpace: string;
  readonly sampleSsim: number | null;
  readonly samplePsnr: number | null;
}

interface VideoManifest {
  readonly sourceDuration: number;
  readonly sourceFrames: number;
  readonly variants: readonly VideoVariant[];
}

interface CodecSupportRow {
  readonly codec: string;
  readonly hwSupported: boolean;
  readonly swSupported: boolean;
  readonly powerEfficientHw: boolean | null;
}

const STUDY_SOURCE_FRAMES = [
  0, 180, 360, 556, 650, 722, 790, 858, 986, 1148, 1200, 1286, 1360, 1452,
  1480, 1514, 1580, 1676, 1750, 1816, 2040, 2296, 2456, 2648, 2800,
];

function videoUrl(v: VideoVariant, cacheMode: "cold" | "warm"): string {
  return `/api/dev/video-asset?id=${encodeURIComponent(v.id)}&ext=${v.ext}&cache=${cacheMode}`;
}

function jpegBaselineUrl(srcFrame: number): string {
  return `/api/dev/fidelity-asset?variant=jpeg_q92&frame=${srcFrame}&ext=jpg`;
}

function pngRefUrl(srcFrame: number): string {
  return `/api/dev/fidelity-asset?variant=png_ref&frame=${srcFrame}&ext=png`;
}

export function VideoFidelityWorkbench() {
  const [manifest, setManifest] = useState<VideoManifest | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string>("h264_60fps_gop050");
  const [rendererMode, setRendererMode] = useState<
    "video-element" | "video-canvas" | "webcodecs"
  >("video-canvas");
  const [baselineKind, setBaselineKind] = useState<"jpeg_q92" | "png_ref">("jpeg_q92");
  const [sourceFrame, setSourceFrame] = useState<number>(0);
  const [splitPct, setSplitPct] = useState<number>(50);
  const [cacheMode, setCacheMode] = useState<"cold" | "warm">("warm");

  const [codecSupport, setCodecSupport] = useState<CodecSupportRow[]>([]);
  const [telemetry, setTelemetry] = useState<{
    seekLatencyMs: number | null;
    presentLatencyMs: number | null;
    requestedFrame: number;
    displayedMediaTime: number | null;
    displayedTierFrame: number | null;
    frameDelta: number | null;
    webcodecsDecodeMs: number | null;
    webcodecsGopFrames: number | null;
    webcodecsMode: string | null;
  }>({
    seekLatencyMs: null,
    presentLatencyMs: null,
    requestedFrame: 0,
    displayedMediaTime: null,
    displayedTierFrame: null,
    frameDelta: null,
    webcodecsDecodeMs: null,
    webcodecsGopFrames: null,
    webcodecsMode: null,
  });

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const videoCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const webcodecsCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const demuxedCacheRef = useRef<
    Map<string, { buffer: ArrayBuffer; track: DemuxedVideoTrack }>
  >(new Map());
  const pendingSeekCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    (window as Window & { __parseMp4VideoTrack?: typeof parseMp4VideoTrack }).__parseMp4VideoTrack =
      parseMp4VideoTrack;
    fetch("/api/dev/video-asset?manifest=1", { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<VideoManifest>;
      })
      .then(setManifest)
      .catch((err) => setError(err instanceof Error ? err.message : String(err)));
  }, []);

  useEffect(() => {
    if (typeof VideoDecoder === "undefined") return;
    const probeCodecs = [
      { label: "H.264 High L5.0 (avc1.640032)", codec: "avc1.640032" },
      { label: "VP9 Profile 0 (vp09.00.41.08)", codec: "vp09.00.41.08" },
      { label: "AV1 Main L4.0 (av01.0.08M.08)", codec: "av01.0.08M.08" },
    ];
    Promise.all(
      probeCodecs.map(async (item) => {
        const hw = await VideoDecoder.isConfigSupported({
          codec: item.codec,
          codedWidth: 1920,
          codedHeight: 1080,
          hardwareAcceleration: "prefer-hardware",
        }).catch(() => ({ supported: false }));
        const sw = await VideoDecoder.isConfigSupported({
          codec: item.codec,
          codedWidth: 1920,
          codedHeight: 1080,
          hardwareAcceleration: "prefer-software",
        }).catch(() => ({ supported: false }));
        return {
          codec: item.label,
          hwSupported: Boolean(hw.supported),
          swSupported: Boolean(sw.supported),
          powerEfficientHw: null,
        };
      })
    ).then(setCodecSupport);
  }, []);

  const activeVariant = useMemo(
    () => manifest?.variants.find((v) => v.id === selectedId) ?? null,
    [manifest, selectedId]
  );

  // Seek HTMLVideoElement and optionally draw to 1920x1080 canvas
  const seekHtmlVideo = useCallback(
    (v: VideoVariant, targetSourceFrame: number) => {
      const video = videoRef.current;
      if (!video) return;

      pendingSeekCleanupRef.current?.();
      pendingSeekCleanupRef.current = null;

      // Wait for HAVE_CURRENT_DATA before drawing or seeking frame 0
      if (video.readyState < 2) return;

      const tierFrame = Math.min(
        v.frameCount - 1,
        Math.floor(targetSourceFrame / v.stride)
      );
      const targetTime = tierFrame / v.fps;
      const t0 = performance.now();

      const paintAndTelemetry = (seekMs: number) => {
        const drawStart = performance.now();

        if (rendererMode === "video-canvas" && videoCanvasRef.current && video.readyState >= 2) {
          const canvas = videoCanvasRef.current;
          if (canvas.width !== 1920 || canvas.height !== 1080) {
            canvas.width = 1920;
            canvas.height = 1080;
          }
          const ctx = canvas.getContext("2d", { alpha: false });
          if (ctx) {
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = "high";
            ctx.drawImage(video, 0, 0, 1920, 1080);
          }
        }
        const presentMs = performance.now() - drawStart;
        const actualFrame = Math.round(video.currentTime * v.fps);

        setTelemetry((prev) => ({
          ...prev,
          seekLatencyMs: seekMs,
          presentLatencyMs: presentMs,
          requestedFrame: tierFrame,
          displayedMediaTime: video.currentTime,
          displayedTierFrame: actualFrame,
          frameDelta: actualFrame - tierFrame,
        }));
      };

      // If already decoded at the target timestamp (e.g. frame 0 on loadeddata or renderer toggle),
      // paint directly because assigning an identical currentTime does not fire "seeked".
      if (Math.abs(video.currentTime - targetTime) < 0.002) {
        paintAndTelemetry(0);
        return;
      }

      const onSeeked = () => {
        pendingSeekCleanupRef.current = null;
        paintAndTelemetry(performance.now() - t0);
      };

      video.addEventListener("seeked", onSeeked, { once: true });
      pendingSeekCleanupRef.current = () => {
        video.removeEventListener("seeked", onSeeked);
      };
      video.currentTime = targetTime === 0 ? 0 : targetTime + 0.0001;
    },
    [rendererMode]
  );

  // WebCodecs GOP decode to 1920x1080 canvas
  const seekWebCodecs = useCallback(
    async (v: VideoVariant, targetSourceFrame: number) => {
      if (v.ext !== "mp4" || typeof VideoDecoder === "undefined") {
        setTelemetry((prev) => ({
          ...prev,
          webcodecsMode: v.ext !== "mp4" ? "MP4 demuxer only (H.264/AV1)" : "WebCodecs unsupported",
        }));
        return;
      }

      const tierFrame = Math.min(
        v.frameCount - 1,
        Math.floor(targetSourceFrame / v.stride)
      );

      let cached = demuxedCacheRef.current.get(v.id);
      if (!cached) {
        const res = await fetch(videoUrl(v, cacheMode), {
          cache: cacheMode === "warm" ? "force-cache" : "no-store",
        });
        const buffer = await res.arrayBuffer();
        const track = parseMp4VideoTrack(buffer);
        cached = { buffer, track };
        demuxedCacheRef.current.set(v.id, cached);
      }

      const { buffer, track } = cached;
      const targetSample = track.samples[tierFrame]!;
      const kfIdx = targetSample.keyframeIndex;
      const gopLen = tierFrame - kfIdx + 1;

      const t0 = performance.now();
      let decodedFrame: VideoFrame | null = null;

      await new Promise<void>((resolve, reject) => {
        const decoder = new VideoDecoder({
          output: (frame) => {
            if (Math.abs(frame.timestamp - targetSample.timestampUs) <= 500 || decodedFrame === null) {
              decodedFrame?.close();
              decodedFrame = frame;
            } else {
              frame.close();
            }
          },
          error: (err) => reject(err),
        });

        decoder.configure({
          codec: track.codec,
          codedWidth: track.codedWidth,
          codedHeight: track.codedHeight,
          description: track.description.byteLength > 0 ? track.description : undefined,
          hardwareAcceleration: "prefer-hardware",
        });

        for (let i = kfIdx; i <= tierFrame; i += 1) {
          const s = track.samples[i]!;
          decoder.decode(
            new EncodedVideoChunk({
              type: s.isKeyframe ? "key" : "delta",
              timestamp: s.timestampUs,
              duration: s.durationUs,
              data: new Uint8Array(buffer, s.offset, s.size),
            })
          );
        }

        decoder
          .flush()
          .then(() => {
            decoder.close();
            resolve();
          })
          .catch(reject);
      });

      const decodeMs = performance.now() - t0;
      if (decodedFrame && webcodecsCanvasRef.current) {
        const canvas = webcodecsCanvasRef.current;
        if (canvas.width !== 1920 || canvas.height !== 1080) {
          canvas.width = 1920;
          canvas.height = 1080;
        }
        const ctx = canvas.getContext("2d", { alpha: false });
        if (ctx) {
          ctx.drawImage(decodedFrame, 0, 0, 1920, 1080);
        }
        (decodedFrame as VideoFrame).close();
      }

      setTelemetry((prev) => ({
        ...prev,
        requestedFrame: tierFrame,
        displayedTierFrame: tierFrame,
        frameDelta: 0,
        webcodecsDecodeMs: decodeMs,
        webcodecsGopFrames: gopLen,
        webcodecsMode: `Decoded GOP [${kfIdx}..${tierFrame}] (${track.codec})`,
      }));
    },
    [cacheMode]
  );

  useEffect(() => {
    if (!activeVariant) return;
    if (rendererMode === "webcodecs") {
      void seekWebCodecs(activeVariant, sourceFrame);
    } else {
      seekHtmlVideo(activeVariant, sourceFrame);
    }
  }, [activeVariant, sourceFrame, rendererMode, seekHtmlVideo, seekWebCodecs]);

  const nearestStudyFrame = useMemo(() => {
    return STUDY_SOURCE_FRAMES.reduce((best, cur) =>
      Math.abs(cur - sourceFrame) < Math.abs(best - sourceFrame) ? cur : best
    );
  }, [sourceFrame]);

  if (error) {
    return (
      <main className="min-h-screen bg-[#172239] p-10 text-white">
        <h1 className="font-editorial-serif text-2xl">Video Feasibility Error</h1>
        <p className="mt-2 text-sm text-amber-300">{error}</p>
      </main>
    );
  }

  if (!manifest || !activeVariant) {
    return (
      <main className="min-h-screen bg-[#172239] p-10 text-white">
        <p className="text-sm">Loading video study manifest...</p>
      </main>
    );
  }

  const activeSrc = videoUrl(activeVariant, cacheMode);
  const baselineSrc =
    baselineKind === "jpeg_q92"
      ? jpegBaselineUrl(nearestStudyFrame)
      : pngRefUrl(nearestStudyFrame);

  return (
    <main className="min-h-screen bg-[#11192b] text-[#f4f2ed]">
      <header className="border-b border-white/15 bg-[#172239] px-6 py-4">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#b89b52]">
              Development-Only Video Feasibility Lab
            </p>
            <h1 className="font-editorial-serif text-xl text-white">
              Timeline 2.mov — Scroll-Driven Video vs. Image Sequence Baseline
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="flex items-center gap-2">
              <span className="text-[#dce2ee]">Video Stream</span>
              <select
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                className="border border-white/20 bg-[#11192b] px-2.5 py-1.5 text-white"
              >
                {manifest.variants.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label} — {v.sizeMB} MB
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center gap-2">
              <span className="text-[#dce2ee]">Baseline Frame</span>
              <select
                value={sourceFrame}
                onChange={(e) => setSourceFrame(Number(e.target.value))}
                className="border border-white/20 bg-[#11192b] px-2.5 py-1.5 text-white"
              >
                {STUDY_SOURCE_FRAMES.map((idx) => (
                  <option key={idx} value={idx}>
                    src f{String(idx).padStart(4, "0")} ({(idx / 60).toFixed(2)}s)
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center gap-2">
              <span className="text-[#dce2ee]">Reference</span>
              <select
                value={baselineKind}
                onChange={(e) => setBaselineKind(e.target.value as "jpeg_q92" | "png_ref")}
                className="border border-white/20 bg-[#11192b] px-2.5 py-1.5 text-white"
              >
                <option value="jpeg_q92">JPEG Q92</option>
                <option value="png_ref">Lossless PNG Ref</option>
              </select>
            </label>
          </div>
        </div>

        <div className="mx-auto mt-3 flex max-w-[1600px] flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ["video-element", "HTMLVideoElement (<video>)"],
                ["video-canvas", "Video-to-Canvas (1920x1080)"],
                ["webcodecs", "WebCodecs (VideoDecoder GOP)"],
              ] as const
            ).map(([m, lbl]) => (
              <button
                key={m}
                type="button"
                onClick={() => setRendererMode(m)}
                className={`border px-3 py-1 ${
                  rendererMode === m
                    ? "border-[#b89b52] bg-[#405bad] text-white"
                    : "border-white/20 text-[#dce2ee] hover:bg-white/10"
                }`}
              >
                {lbl}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setCacheMode((c) => (c === "warm" ? "cold" : "warm"))}
              className="ml-2 border border-white/20 px-3 py-1 text-[#dce2ee] hover:bg-white/10"
            >
              Cache: {cacheMode.toUpperCase()}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2">
              <span>Scrub Frame: {sourceFrame} / 2966 ({(sourceFrame / 60).toFixed(2)}s)</span>
              <input
                type="range"
                min={0}
                max={2966}
                step={2}
                value={sourceFrame}
                onChange={(e) => setSourceFrame(Number(e.target.value))}
                className="w-56"
              />
            </label>
            <label className="flex items-center gap-2">
              <span>Split: {splitPct}%</span>
              <input
                type="range"
                min={0}
                max={100}
                value={splitPct}
                onChange={(e) => setSplitPct(Number(e.target.value))}
                className="w-32"
              />
            </label>
          </div>
        </div>
      </header>

      {/* Telemetry & Hardware Capability */}
      <section className="mx-auto grid max-w-[1600px] gap-4 px-6 py-4 md:grid-cols-2">
        <div className="border border-white/15 bg-[#172239] p-4 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-white">{activeVariant.label}</span>
            <span className="font-mono text-[#b89b52]">{activeVariant.settings}</span>
          </div>
          <dl className="mt-2 grid grid-cols-3 gap-2 font-mono text-[11px] text-[#dce2ee] sm:grid-cols-6">
            <div>
              <dt className="opacity-65">File Size</dt>
              <dd>{activeVariant.sizeMB} MB</dd>
            </div>
            <div>
              <dt className="opacity-65">Keyframes</dt>
              <dd>{activeVariant.keyframeCount}</dd>
            </div>
            <div>
              <dt className="opacity-65">Seek Latency</dt>
              <dd>{telemetry.seekLatencyMs !== null ? `${telemetry.seekLatencyMs.toFixed(1)} ms` : "—"}</dd>
            </div>
            <div>
              <dt className="opacity-65">WebCodecs</dt>
              <dd>{telemetry.webcodecsDecodeMs !== null ? `${telemetry.webcodecsDecodeMs.toFixed(1)} ms` : "—"}</dd>
            </div>
            <div>
              <dt className="opacity-65">Req vs Disp</dt>
              <dd>
                {telemetry.requestedFrame} / {telemetry.displayedTierFrame ?? "—"} (Δ{telemetry.frameDelta ?? "—"})
              </dd>
            </div>
            <div>
              <dt className="opacity-65">5f SSIM/PSNR</dt>
              <dd>
                {activeVariant.sampleSsim?.toFixed(4)} / {activeVariant.samplePsnr?.toFixed(2)}
              </dd>
            </div>
          </dl>
          {telemetry.webcodecsMode && (
            <p className="mt-2 font-mono text-[11px] text-[#b89b52]">
              {telemetry.webcodecsMode} ({telemetry.webcodecsGopFrames} frames decoded)
            </p>
          )}
        </div>

        <div className="border border-white/15 bg-[#172239] p-4 text-xs">
          <p className="font-semibold text-white">Browser WebCodecs Hardware Decode Support</p>
          <div className="mt-2 space-y-1 font-mono text-[11px] text-[#dce2ee]">
            {codecSupport.map((row) => (
              <div key={row.codec} className="flex justify-between">
                <span>{row.codec}</span>
                <span>
                  HW: {row.hwSupported ? "YES" : "NO"} | SW: {row.swSupported ? "YES" : "NO"}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Visual Split Inspection */}
      <section className="mx-auto max-w-[1600px] px-6 pb-8">
        <p className="mb-2 text-xs text-[#dce2ee]">
          Left: Image Baseline ({baselineKind} @ nearest study frame {nearestStudyFrame}) | Right: Active Video Renderer ({rendererMode})
        </p>
        <div className="relative aspect-video w-full overflow-hidden border border-white/20 bg-black">
          <video
            ref={videoRef}
            src={activeSrc}
            muted
            playsInline
            preload="auto"
            onLoadedData={() => seekHtmlVideo(activeVariant, sourceFrame)}
            className={`absolute inset-0 h-full w-full object-contain ${
              rendererMode === "video-element" ? "block" : "hidden"
            }`}
          />
          <canvas
            ref={videoCanvasRef}
            className={`absolute inset-0 h-full w-full object-contain ${
              rendererMode === "video-canvas" ? "block" : "hidden"
            }`}
          />
          <canvas
            ref={webcodecsCanvasRef}
            className={`absolute inset-0 h-full w-full object-contain ${
              rendererMode === "webcodecs" ? "block" : "hidden"
            }`}
          />

          <div
            className="pointer-events-none absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={baselineSrc} alt="Image baseline" className="h-full w-full object-contain" />
          </div>
          <div
            className="pointer-events-none absolute inset-y-0 w-0.5 bg-[#b89b52]"
            style={{ left: `${splitPct}%` }}
          />
        </div>
      </section>

      {/* Complete Video Encoding Summary Table */}
      <section className="mx-auto max-w-[1600px] px-6 pb-12">
        <h2 className="font-editorial-serif text-lg text-white">Encoded Video Stream Comparison</h2>
        <div className="mt-3 overflow-x-auto border border-white/15">
          <table className="w-full border-collapse text-left font-mono text-xs">
            <thead className="bg-[#172239] text-[#dce2ee]">
              <tr>
                <th className="p-2.5">Variant</th>
                <th className="p-2.5">Codec</th>
                <th className="p-2.5">FPS</th>
                <th className="p-2.5">GOP (s)</th>
                <th className="p-2.5">Keyframes</th>
                <th className="p-2.5">Size (MB)</th>
                <th className="p-2.5">Avg Mbps</th>
                <th className="p-2.5">5f SSIM</th>
                <th className="p-2.5">5f PSNR</th>
              </tr>
            </thead>
            <tbody>
              {manifest.variants.map((v) => (
                <tr
                  key={v.id}
                  onClick={() => setSelectedId(v.id)}
                  className={`cursor-pointer border-t border-white/10 ${
                    v.id === selectedId ? "bg-[#405bad]/40" : "bg-[#11192b] hover:bg-white/5"
                  }`}
                >
                  <td className="p-2.5 font-sans font-medium text-white">{v.label}</td>
                  <td className="p-2.5">{v.codec}</td>
                  <td className="p-2.5">{v.fps}</td>
                  <td className="p-2.5">{v.gopSeconds}s</td>
                  <td className="p-2.5">{v.keyframeCount}</td>
                  <td className="p-2.5">{v.sizeMB.toFixed(2)} MB</td>
                  <td className="p-2.5">{v.avgMbps.toFixed(2)} Mbps</td>
                  <td className="p-2.5">{v.sampleSsim?.toFixed(5) ?? "—"}</td>
                  <td className="p-2.5">{v.samplePsnr ? `${v.samplePsnr.toFixed(2)} dB` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
