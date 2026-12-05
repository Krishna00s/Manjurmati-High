"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

interface StudyFrame {
  readonly index: number;
  readonly shot: number;
  readonly category: string;
}

interface PerFrameMetric {
  readonly index: number;
  readonly bytes: number;
  readonly ssim: number | null;
  readonly psnr: number | null;
  readonly lossless_exact?: boolean;
}

interface StudyVariant {
  readonly id: string;
  readonly label: string;
  readonly ext: string;
  readonly settings: string;
  readonly minBytes: number;
  readonly avgBytes: number;
  readonly p95Bytes: number;
  readonly maxBytes: number;
  readonly est60fpsMB: number;
  readonly est30fpsMB: number;
  readonly avgSsim: number;
  readonly avgPsnr: number | null;
  readonly perFrame: Record<string, PerFrameMetric>;
}

interface StudyManifest {
  readonly frames: readonly StudyFrame[];
  readonly variants: readonly StudyVariant[];
}

type ViewMode = "slider" | "side-by-side" | "canvas-parity";
type ZoomMode = "fit" | "100" | "200";

function assetUrl(variantId: string, frameIdx: number, ext: string): string {
  return `/api/dev/fidelity-asset?variant=${encodeURIComponent(variantId)}&frame=${frameIdx}&ext=${ext}`;
}

export function FidelityWorkbench() {
  const [manifest, setManifest] = useState<StudyManifest | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedFrame, setSelectedFrame] = useState<number>(0);
  const [leftVariantId, setLeftVariantId] = useState<string>("png_ref");
  const [rightVariantId, setRightVariantId] = useState<string>("webp_q63_existing");
  const [viewMode, setViewMode] = useState<ViewMode>("slider");
  const [zoomMode, setZoomMode] = useState<ZoomMode>("100");
  const [sliderPct, setSliderPct] = useState<number>(50);
  const [pixelatedZoom, setPixelatedZoom] = useState<boolean>(false);
  const [decodeTiming, setDecodeTiming] = useState<{
    leftMs: number | null;
    rightMs: number | null;
    canvasDrawMs: number | null;
  }>({ leftMs: null, rightMs: null, canvasDrawMs: null });

  const parityCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    fetch("/api/dev/fidelity-asset?manifest=1", { cache: "no-store" })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<StudyManifest>;
      })
      .then(setManifest)
      .catch((err) => setError(err instanceof Error ? err.message : String(err)));
  }, []);

  const leftVariant = useMemo(
    () => manifest?.variants.find((v) => v.id === leftVariantId) ?? null,
    [manifest, leftVariantId]
  );
  const rightVariant = useMemo(
    () => manifest?.variants.find((v) => v.id === rightVariantId) ?? null,
    [manifest, rightVariantId]
  );
  const activeFrameInfo = useMemo(
    () => manifest?.frames.find((f) => f.index === selectedFrame) ?? null,
    [manifest, selectedFrame]
  );

  const measureDecode = useCallback(
    async (
      variant: StudyVariant,
      frameIdx: number,
      signal: AbortSignal
    ): Promise<{ ms: number; bitmap: ImageBitmap }> => {
      const url = assetUrl(variant.id, frameIdx, variant.ext);
      const res = await fetch(url, { signal, cache: "no-store" });
      const blob = await res.blob();
      const t0 = performance.now();
      const bitmap = await createImageBitmap(blob);
      const ms = performance.now() - t0;
      return { ms, bitmap };
    },
    []
  );

  useEffect(() => {
    if (!leftVariant || !rightVariant) return;
    const ctrl = new AbortController();

    (async () => {
      try {
        const [leftRes, rightRes] = await Promise.all([
          measureDecode(leftVariant, selectedFrame, ctrl.signal),
          measureDecode(rightVariant, selectedFrame, ctrl.signal),
        ]);

        let canvasDrawMs: number | null = null;
        if (viewMode === "canvas-parity" && parityCanvasRef.current) {
          const canvas = parityCanvasRef.current;
          canvas.width = rightRes.bitmap.width;
          canvas.height = rightRes.bitmap.height;
          const ctx = canvas.getContext("2d", { alpha: false });
          if (ctx) {
            const t0 = performance.now();
            ctx.drawImage(rightRes.bitmap, 0, 0);
            canvasDrawMs = performance.now() - t0;
          }
        }

        leftRes.bitmap.close();
        rightRes.bitmap.close();

        if (!ctrl.signal.aborted) {
          setDecodeTiming({
            leftMs: leftRes.ms,
            rightMs: rightRes.ms,
            canvasDrawMs,
          });
        }
      } catch {
        // Ignore aborted measurements
      }
    })();

    return () => ctrl.abort();
  }, [leftVariant, rightVariant, selectedFrame, viewMode, measureDecode]);

  if (error) {
    return (
      <main className="min-h-screen bg-[#172239] p-10 text-white">
        <h1 className="font-editorial-serif text-2xl">Fidelity Workbench Error</h1>
        <p className="mt-2 text-sm text-amber-300">{error}</p>
      </main>
    );
  }

  if (!manifest || !leftVariant || !rightVariant || !activeFrameInfo) {
    return (
      <main className="min-h-screen bg-[#172239] p-10 text-white">
        <p className="text-sm">Loading fidelity study manifest...</p>
      </main>
    );
  }

  const leftUrl = assetUrl(leftVariant.id, selectedFrame, leftVariant.ext);
  const rightUrl = assetUrl(rightVariant.id, selectedFrame, rightVariant.ext);
  const leftMeta = leftVariant.perFrame[String(selectedFrame)];
  const rightMeta = rightVariant.perFrame[String(selectedFrame)];

  const zoomWidth = zoomMode === "100" ? 1920 : zoomMode === "200" ? 3840 : undefined;
  const zoomHeight = zoomMode === "100" ? 1080 : zoomMode === "200" ? 2160 : undefined;

  return (
    <main className="min-h-screen bg-[#11192b] text-[#f4f2ed]">
      <header className="border-b border-white/15 bg-[#172239] px-6 py-4">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#b89b52]">
              Development-Only Fidelity Workbench
            </p>
            <h1 className="font-editorial-serif text-xl text-white">
              Timeline 2.mov — Format &amp; Compression Comparison
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <label className="flex items-center gap-2">
              <span className="text-[#dce2ee]">Frame</span>
              <select
                value={selectedFrame}
                onChange={(e) => setSelectedFrame(Number(e.target.value))}
                className="border border-white/20 bg-[#11192b] px-2.5 py-1.5 text-white"
              >
                {manifest.frames.map((f) => (
                  <option key={f.index} value={f.index}>
                    S{String(f.shot).padStart(2, "0")} | f{String(f.index).padStart(4, "0")} ({(f.index / 60).toFixed(2)}s) — {f.category}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center gap-2">
              <span className="text-[#dce2ee]">Left / A</span>
              <select
                value={leftVariantId}
                onChange={(e) => setLeftVariantId(e.target.value)}
                className="border border-white/20 bg-[#11192b] px-2.5 py-1.5 text-white"
              >
                {manifest.variants.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center gap-2">
              <span className="text-[#dce2ee]">Right / B</span>
              <select
                value={rightVariantId}
                onChange={(e) => setRightVariantId(e.target.value)}
                className="border border-white/20 bg-[#11192b] px-2.5 py-1.5 text-white"
              >
                {manifest.variants.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="mx-auto mt-3 flex max-w-[1600px] flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ["slider", "Before/After Slider"],
                ["side-by-side", "Side-by-Side"],
                ["canvas-parity", "Direct <img> vs <canvas> (Right B)"],
              ] as const
            ).map(([m, label]) => (
              <button
                key={m}
                type="button"
                onClick={() => setViewMode(m)}
                className={`border px-3 py-1 ${
                  viewMode === m
                    ? "border-[#b89b52] bg-[#405bad] text-white"
                    : "border-white/20 text-[#dce2ee] hover:bg-white/10"
                }`}
              >
                {label}
              </button>
            ))}

            <span className="mx-2 text-white/30">|</span>

            {(
              [
                ["fit", "Fit Width"],
                ["100", "100% (1920x1080 Native)"],
                ["200", "200% Zoom"],
              ] as const
            ).map(([z, label]) => (
              <button
                key={z}
                type="button"
                onClick={() => setZoomMode(z)}
                className={`border px-3 py-1 ${
                  zoomMode === z
                    ? "border-[#b89b52] bg-[#405bad] text-white"
                    : "border-white/20 text-[#dce2ee] hover:bg-white/10"
                }`}
              >
                {label}
              </button>
            ))}

            <label className="ml-2 flex items-center gap-1.5 text-[#dce2ee]">
              <input
                type="checkbox"
                checked={pixelatedZoom}
                onChange={(e) => setPixelatedZoom(e.target.checked)}
              />
              <span>Nearest-neighbor pixels (200%)</span>
            </label>
          </div>

          {viewMode === "slider" && (
            <label className="flex items-center gap-3">
              <span className="text-[#dce2ee]">Split: {sliderPct}%</span>
              <input
                type="range"
                min={0}
                max={100}
                value={sliderPct}
                onChange={(e) => setSliderPct(Number(e.target.value))}
                className="w-48"
              />
            </label>
          )}
        </div>
      </header>

      {/* Telemetry bar */}
      <section className="mx-auto grid max-w-[1600px] gap-4 px-6 py-4 md:grid-cols-2">
        {[
          { tag: "Left / A", variant: leftVariant, meta: leftMeta, decodeMs: decodeTiming.leftMs },
          { tag: "Right / B", variant: rightVariant, meta: rightMeta, decodeMs: decodeTiming.rightMs },
        ].map(({ tag, variant, meta, decodeMs }) => (
          <div key={tag} className="border border-white/15 bg-[#172239] p-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-white">
                {tag}: {variant.label}
              </span>
              <span className="font-mono text-[#b89b52]">{variant.settings}</span>
            </div>
            <dl className="mt-2 grid grid-cols-3 gap-2 font-mono text-[11px] text-[#dce2ee] sm:grid-cols-6">
              <div>
                <dt className="opacity-65">Frame Size</dt>
                <dd>{meta ? `${(meta.bytes / 1024).toFixed(1)} KB` : "—"}</dd>
              </div>
              <div>
                <dt className="opacity-65">Avg / p95</dt>
                <dd>
                  {(variant.avgBytes / 1024).toFixed(0)} / {(variant.p95Bytes / 1024).toFixed(0)} KB
                </dd>
              </div>
              <div>
                <dt className="opacity-65">Decode (Live)</dt>
                <dd>{decodeMs !== null ? `${decodeMs.toFixed(1)} ms` : "—"}</dd>
              </div>
              <div>
                <dt className="opacity-65">Frame PSNR/SSIM</dt>
                <dd>
                  {meta?.lossless_exact
                    ? "inf / 1.000"
                    : `${meta?.psnr ? meta.psnr.toFixed(2) : "—"} / ${meta?.ssim ? meta.ssim.toFixed(4) : "—"}`}
                </dd>
              </div>
              <div>
                <dt className="opacity-65">Est. 60fps</dt>
                <dd>{variant.est60fpsMB.toFixed(0)} MB</dd>
              </div>
              <div>
                <dt className="opacity-65">Est. 30fps</dt>
                <dd>{variant.est30fpsMB.toFixed(0)} MB</dd>
              </div>
            </dl>
          </div>
        ))}
      </section>

      {/* Inspection viewport */}
      <section className="mx-auto max-w-[1600px] px-6 pb-8">
        {viewMode === "slider" && (
          <div className="overflow-auto border border-white/20 bg-black">
            <div
              className="relative select-none"
              style={{
                width: zoomWidth ? `${zoomWidth}px` : "100%",
                height: zoomHeight ? `${zoomHeight}px` : "auto",
                aspectRatio: zoomWidth ? undefined : "16 / 9",
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={rightUrl}
                alt={rightVariant.label}
                className="block h-full w-full"
                style={{
                  imageRendering: pixelatedZoom && zoomMode === "200" ? "pixelated" : "auto",
                }}
              />
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - sliderPct}% 0 0)` }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={leftUrl}
                  alt={leftVariant.label}
                  className="block h-full w-full"
                  style={{
                    imageRendering: pixelatedZoom && zoomMode === "200" ? "pixelated" : "auto",
                  }}
                />
              </div>
              <div
                className="pointer-events-none absolute inset-y-0 w-0.5 bg-[#b89b52]"
                style={{ left: `${sliderPct}%` }}
              />
            </div>
          </div>
        )}

        {viewMode === "side-by-side" && (
          <div className="grid gap-4 md:grid-cols-2">
            {[
              { label: `A: ${leftVariant.label}`, url: leftUrl },
              { label: `B: ${rightVariant.label}`, url: rightUrl },
            ].map((pane) => (
              <div key={pane.label} className="overflow-auto border border-white/20 bg-black">
                <p className="bg-[#172239] px-3 py-1.5 text-xs font-medium">{pane.label}</p>
                <div
                  style={{
                    width: zoomWidth ? `${zoomWidth}px` : "100%",
                    height: zoomHeight ? `${zoomHeight}px` : "auto",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={pane.url}
                    alt={pane.label}
                    className="block h-full w-full"
                    style={{
                      imageRendering: pixelatedZoom && zoomMode === "200" ? "pixelated" : "auto",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}

        {viewMode === "canvas-parity" && (
          <div className="grid gap-4 md:grid-cols-2">
            <div className="overflow-auto border border-white/20 bg-black">
              <p className="bg-[#172239] px-3 py-1.5 text-xs font-medium">
                Direct &lt;img&gt;: {rightVariant.label}
              </p>
              <div
                style={{
                  width: zoomWidth ? `${zoomWidth}px` : "100%",
                  height: zoomHeight ? `${zoomHeight}px` : "auto",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={rightUrl} alt={rightVariant.label} className="block h-full w-full" />
              </div>
            </div>
            <div className="overflow-auto border border-white/20 bg-black">
              <p className="bg-[#172239] px-3 py-1.5 text-xs font-medium">
                2D &lt;canvas&gt; (createImageBitmap + drawImage{" "}
                {decodeTiming.canvasDrawMs !== null
                  ? `${decodeTiming.canvasDrawMs.toFixed(2)} ms`
                  : "—"}
                )
              </p>
              <div
                style={{
                  width: zoomWidth ? `${zoomWidth}px` : "100%",
                  height: zoomHeight ? `${zoomHeight}px` : "auto",
                }}
              >
                <canvas ref={parityCanvasRef} className="block h-full w-full" />
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Dataset Summary Matrix */}
      <section className="mx-auto max-w-[1600px] px-6 pb-12">
        <h2 className="font-editorial-serif text-lg text-white">
          25-Frame Aggregate Comparison Matrix
        </h2>
        <div className="mt-3 overflow-x-auto border border-white/15">
          <table className="w-full border-collapse text-left font-mono text-xs">
            <thead className="bg-[#172239] text-[#dce2ee]">
              <tr>
                <th className="p-2.5">Variant</th>
                <th className="p-2.5">Avg Size</th>
                <th className="p-2.5">p95 Size</th>
                <th className="p-2.5">Max Size</th>
                <th className="p-2.5">Mean SSIM</th>
                <th className="p-2.5">Mean PSNR</th>
                <th className="p-2.5">Est. 60fps (2,967f)</th>
                <th className="p-2.5">Est. 30fps (1,484f)</th>
              </tr>
            </thead>
            <tbody>
              {manifest.variants.map((v) => (
                <tr
                  key={v.id}
                  className={`border-t border-white/10 ${
                    v.id === rightVariantId ? "bg-[#405bad]/35" : "bg-[#11192b]"
                  }`}
                >
                  <td className="p-2.5 font-sans font-medium text-white">{v.label}</td>
                  <td className="p-2.5">{(v.avgBytes / 1024).toFixed(1)} KB</td>
                  <td className="p-2.5">{(v.p95Bytes / 1024).toFixed(1)} KB</td>
                  <td className="p-2.5">{(v.maxBytes / 1024).toFixed(1)} KB</td>
                  <td className="p-2.5">{v.avgSsim.toFixed(5)}</td>
                  <td className="p-2.5">{v.avgPsnr !== null ? `${v.avgPsnr.toFixed(2)} dB` : "Lossless"}</td>
                  <td className="p-2.5">{v.est60fpsMB.toFixed(1)} MB</td>
                  <td className="p-2.5">{v.est30fpsMB.toFixed(1)} MB</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
