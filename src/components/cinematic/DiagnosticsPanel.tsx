"use client";

import { useState } from "react";
import type { EngineDiagnostics, PresentationMode } from "@/lib/cinematic/types";

interface DiagnosticsPanelProps {
  readonly diagnostics: EngineDiagnostics;
  readonly simulateFailure: boolean;
  readonly onSelectMode: (mode: PresentationMode) => void;
  readonly onToggleSimulateFailure: () => void;
}

function formatMs(value: number | null): string {
  return value === null ? "—" : `${value.toFixed(1)} ms`;
}

function formatBytes(bytes: number): string {
  if (bytes >= 1_000_000) {
    return `${(bytes / 1_000_000).toFixed(2)} MB`;
  }
  return `${(bytes / 1000).toFixed(1)} KB`;
}

export function DiagnosticsPanel({
  diagnostics,
  simulateFailure,
  onSelectMode,
  onToggleSimulateFailure,
}: DiagnosticsPanelProps) {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      aria-label="Cinematic engine diagnostics"
      data-diagnostics-panel
      className="fixed bottom-4 right-4 z-50 w-84 max-w-[calc(100vw-2rem)] border border-[var(--color-white)]/20 bg-[var(--color-ink)]/95 p-3.5 text-xs text-[var(--color-paper)] shadow-2xl"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-medium uppercase tracking-[0.14em] text-[var(--color-mist)]">
          Dev Diagnostics
        </span>
        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          className="border border-[var(--color-white)]/20 px-2 py-0.5 text-[11px] hover:bg-[var(--color-white)]/10"
        >
          {collapsed ? "Expand" : "Collapse"}
        </button>
      </div>

      {!collapsed && (
        <div className="mt-3 space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {(["editorial", "30fps", "60fps"] as const).map((mode) => {
              const disabled = mode !== "editorial" && !diagnostics.sourceAvailable[mode];
              const active = diagnostics.mode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  disabled={disabled}
                  onClick={() => onSelectMode(mode)}
                  className={`border px-2 py-1 text-[11px] font-medium uppercase tracking-wider transition-colors ${
                    active
                      ? "border-[var(--color-brass)] bg-[var(--color-cobalt)] text-[var(--color-white)]"
                      : "border-[var(--color-white)]/20 bg-transparent text-[var(--color-mist)] hover:bg-[var(--color-white)]/10"
                  } disabled:cursor-not-allowed disabled:opacity-40`}
                >
                  {mode}
                </button>
              );
            })}
            <button
              type="button"
              onClick={onToggleSimulateFailure}
              className={`border px-2 py-1 text-[11px] font-medium uppercase tracking-wider ${
                simulateFailure
                  ? "border-red-400 bg-red-900/70 text-white"
                  : "border-[var(--color-white)]/20 text-[var(--color-mist)] hover:bg-[var(--color-white)]/10"
              }`}
            >
              {simulateFailure ? "Fail: ON" : "Fail: OFF"}
            </button>
          </div>

          <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-[11px] leading-tight">
            <dt className="text-[var(--color-mist)]/75">Mode / Lenis</dt>
            <dd className="font-mono">
              {diagnostics.mode} / {diagnostics.lenisActive ? "active" : "native"}
            </dd>

            <dt className="text-[var(--color-mist)]/75">Target / Present</dt>
            <dd className="font-mono">
              {diagnostics.sourceTargetFps} FPS cap / {diagnostics.achievedPresentFps} FPS
            </dd>

            <dt className="text-[var(--color-mist)]/75">Progress / Time</dt>
            <dd className="font-mono">
              {(diagnostics.progress * 100).toFixed(1)}% / {diagnostics.sourceTime.toFixed(2)}s
            </dd>

            <dt className="text-[var(--color-mist)]/75">Src / Drawn Frame</dt>
            <dd className="font-mono">
              {diagnostics.sourceFrame} / {diagnostics.drawnFrameIndex ?? "—"} (tgt{" "}
              {diagnostics.targetFrameIndex})
            </dd>

            <dt className="text-[var(--color-mist)]/75">Req / Presented</dt>
            <dd className="font-mono">
              {diagnostics.uniqueFramesRequested} req / {diagnostics.framesPresented} shown
            </dd>

            <dt className="text-[var(--color-mist)]/75">Shot / Chapter</dt>
            <dd className="truncate">
              S{diagnostics.currentShot.shot}: {diagnostics.currentShot.subject}
            </dd>

            <dt className="text-[var(--color-mist)]/75">Wire / Budget</dt>
            <dd className="font-mono">
              {formatBytes(diagnostics.wireTransferredBytes)} /{" "}
              {diagnostics.wireBudgetBytes ? formatBytes(diagnostics.wireBudgetBytes) : "—"}
            </dd>

            <dt className="text-[var(--color-mist)]/75">Processed Media</dt>
            <dd className="font-mono">{formatBytes(diagnostics.compressedProcessedBytes)}</dd>

            <dt className="text-[var(--color-mist)]/75">Bitmap Memory</dt>
            <dd className="font-mono">
              {diagnostics.cacheSize}/{diagnostics.cacheCapacity} (
              {diagnostics.estimatedDecodedMiB.toFixed(1)} MiB)
            </dd>

            <dt className="text-[var(--color-mist)]/75">Mem Cache (H/M)</dt>
            <dd className="font-mono">
              {diagnostics.memoryCacheHits} / {diagnostics.memoryCacheMisses}
            </dd>

            <dt className="text-[var(--color-mist)]/75">HTTP Cache Hits</dt>
            <dd className="font-mono">{diagnostics.httpCacheHits}</dd>

            <dt className="text-[var(--color-mist)]/75">Decode / Draw p95</dt>
            <dd className="font-mono">
              {formatMs(diagnostics.p95DecodeMs)} / {formatMs(diagnostics.p95DrawMs)}
            </dd>

            <dt className="text-[var(--color-mist)]/75">Queue / Evict</dt>
            <dd className="font-mono">
              {diagnostics.inFlightCount} inflight / {diagnostics.abortedCount} abort /{" "}
              {diagnostics.evictedCount} evict
            </dd>

            <dt className="text-[var(--color-mist)]/75">Canvas Size</dt>
            <dd className="font-mono">
              {diagnostics.canvasResolution.width}×{diagnostics.canvasResolution.height}
            </dd>
          </dl>

          {diagnostics.benchmark && (
            <p className="border-t border-[var(--color-white)]/15 pt-2 text-[11px] text-[var(--color-mist)]">
              Probe: {diagnostics.benchmark.selectedMode} (
              {diagnostics.benchmark.elapsedMs.toFixed(0)} ms,{" "}
              {diagnostics.benchmark.fetchThroughputMbps?.toFixed(1) ?? "—"} Mbps,{" "}
              {formatBytes(diagnostics.benchmark.totalTransferBytes)})
            </p>
          )}

          {diagnostics.fallbackReason && (
            <p className="text-[11px] text-[var(--color-brass)]">
              Note: {diagnostics.fallbackReason}
            </p>
          )}
        </div>
      )}
    </aside>
  );
}
