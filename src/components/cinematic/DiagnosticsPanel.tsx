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
      className="fixed bottom-4 right-4 z-50 w-92 max-w-[calc(100vw-2rem)] border border-[var(--color-white)]/20 bg-[var(--color-ink)]/95 p-3.5 text-xs text-[var(--color-paper)] shadow-2xl"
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
            <dt className="text-[var(--color-mist)]/75">Renderer / Tier</dt>
            <dd className="font-mono">
              {diagnostics.renderer} / {diagnostics.mode}
            </dd>

            <dt className="text-[var(--color-mist)]/75">Lenis / Progress</dt>
            <dd className="font-mono">
              {diagnostics.lenisActive ? "active" : "native"} /{" "}
              {(diagnostics.progress * 100).toFixed(1)}%
            </dd>

            <dt className="text-[var(--color-mist)]/75">Target / Present Rate</dt>
            <dd className="font-mono">
              {diagnostics.sourceTargetFps} cap / {diagnostics.achievedPresentFps} FPS
            </dd>

            <dt className="text-[var(--color-mist)]/75">Req / Drawn / Lag</dt>
            <dd className="font-mono">
              {diagnostics.targetFrameIndex} / {diagnostics.drawnFrameIndex ?? "—"} / Δ
              {diagnostics.frameLag ?? "—"}
            </dd>

            <dt className="text-[var(--color-mist)]/75">Shown / Unique Req</dt>
            <dd className="font-mono">
              {diagnostics.framesPresented} shown / {diagnostics.uniqueFramesRequested} req
            </dd>

            <dt className="text-[var(--color-mist)]/75">Shot / Time</dt>
            <dd className="truncate font-mono">
              S{diagnostics.currentShot.shot} ({diagnostics.sourceTime.toFixed(2)}s)
            </dd>

            <dt className="text-[var(--color-mist)]/75">Wire / Remaining</dt>
            <dd className="font-mono">
              {formatBytes(diagnostics.wireTransferredBytes)} /{" "}
              {diagnostics.remainingBudgetBytes !== null
                ? formatBytes(diagnostics.remainingBudgetBytes)
                : "—"}
            </dd>

            <dt className="text-[var(--color-mist)]/75">Processed / Net</dt>
            <dd className="font-mono">
              {formatBytes(diagnostics.compressedProcessedBytes)} /{" "}
              {diagnostics.throughputMbps !== null
                ? `${diagnostics.throughputMbps.toFixed(1)} Mbps`
                : "—"}
            </dd>

            <dt className="text-[var(--color-mist)]/75">Bitmap Buffer / RAM</dt>
            <dd className="font-mono">
              {diagnostics.cacheSize}/{diagnostics.cacheCapacity} (
              {diagnostics.estimatedDecodedMiB.toFixed(1)} MiB)
            </dd>

            <dt className="text-[var(--color-mist)]/75">Blob / Anchors</dt>
            <dd className="font-mono">
              {diagnostics.compressedCacheCount} ({diagnostics.compressedCacheMB.toFixed(1)} MB) /{" "}
              {diagnostics.anchorCount} anc
            </dd>

            <dt className="text-[var(--color-mist)]/75">Cache Hits (Mem/HTTP)</dt>
            <dd className="font-mono">
              {diagnostics.memoryCacheHits}+{diagnostics.compressedCacheHits} /{" "}
              {diagnostics.httpCacheHits}
            </dd>

            <dt className="text-[var(--color-mist)]/75">Pending / Abort / Evict</dt>
            <dd className="font-mono">
              {diagnostics.inFlightCount} / {diagnostics.abortedCount} /{" "}
              {diagnostics.evictedCount}
            </dd>

            <dt className="text-[var(--color-mist)]/75">Decode / Draw p95</dt>
            <dd className="font-mono">
              {formatMs(diagnostics.p95DecodeMs)} / {formatMs(diagnostics.p95DrawMs)}
            </dd>

            <dt className="text-[var(--color-mist)]/75">Loader Stage / Time</dt>
            <dd className="font-mono">
              {diagnostics.loader.stage} /{" "}
              {diagnostics.loader.startupMs !== null
                ? `${diagnostics.loader.startupMs} ms`
                : "—"}
            </dd>
          </dl>

          {diagnostics.fallbackReason && (
            <p className="border-t border-[var(--color-white)]/15 pt-1.5 text-[11px] text-[var(--color-brass)]">
              Note: {diagnostics.fallbackReason}
            </p>
          )}
        </div>
      )}
    </aside>
  );
}
