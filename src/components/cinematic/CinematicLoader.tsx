"use client";

import gsap from "gsap";
import { useEffect, useRef, useState } from "react";
import { SCHOOL_CONTENT } from "@/content/school";
import type { LoaderTelemetry } from "@/lib/cinematic/types";

interface CinematicLoaderProps {
  readonly telemetry: LoaderTelemetry;
  readonly visible: boolean;
  readonly onSkip: () => void;
}

export function CinematicLoader({
  telemetry,
  visible,
  onSkip,
}: CinematicLoaderProps) {
  const [rendered, setRendered] = useState(visible);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const archLeftRef = useRef<SVGPathElement | null>(null);
  const archRightRef = useRef<SVGPathElement | null>(null);
  const lintelRef = useRef<SVGLineElement | null>(null);
  const crestRuleRef = useRef<SVGLineElement | null>(null);

  // Subtle architectural line animation driven by GSAP (SVG stroke draw, no heavy libs)
  useEffect(() => {
    if (!rendered) return;
    const paths = [archLeftRef.current, archRightRef.current, lintelRef.current, crestRuleRef.current];
    if (paths.some((p) => !p)) return;

    const tl = gsap.timeline({ defaults: { ease: "power2.out" } });
    for (const el of paths) {
      if (el && "getTotalLength" in el && typeof el.getTotalLength === "function") {
        const len = el.getTotalLength();
        gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
      }
    }

    tl.to(lintelRef.current, { strokeDashoffset: 0, duration: 0.7 }, 0)
      .to([archLeftRef.current, archRightRef.current], { strokeDashoffset: 0, duration: 0.9 }, 0.15)
      .to(crestRuleRef.current, { strokeDashoffset: 0, duration: 0.55 }, 0.45);

    return () => {
      tl.kill();
    };
  }, [rendered]);

  // Seamless fade-out into opened hero frame without artificial wait; unmount cleanly after exit
  useEffect(() => {
    const el = containerRef.current;
    if (visible) {
      setRendered(true);
      if (el) {
        gsap.set(el, { opacity: 1 });
      }
      return;
    }
    if (!el) {
      setRendered(false);
      return;
    }
    const tween = gsap.to(el, {
      opacity: 0,
      duration: 0.45,
      ease: "power2.out",
      onComplete: () => {
        setRendered(false);
      },
    });
    return () => {
      tween.kill();
    };
  }, [visible]);

  if (!rendered) {
    return null;
  }

  const isAssessing = telemetry.stage === "assessing";
  const ratio =
    telemetry.targetStartupFrames > 0
      ? Math.min(1, telemetry.decodedStartupFrames / telemetry.targetStartupFrames)
      : 0;

  return (
    <div
      ref={containerRef}
      role="status"
      aria-live="polite"
      aria-label="Preparing Manjurmati High School entrance"
      data-cinematic-loader
      data-loader-stage={telemetry.stage}
      className="fixed inset-0 z-30 flex flex-col items-center justify-center bg-[var(--color-paper)] px-8 text-[var(--color-ink)]"
    >
      {/* Minimal architectural gate motif echoed from entrance proportions */}
      <svg
        viewBox="0 0 220 112"
        className="mb-8 h-24 w-48"
        fill="none"
        aria-hidden="true"
      >
        <line
          ref={lintelRef}
          x1="20"
          y1="22"
          x2="200"
          y2="22"
          stroke="#405BAD"
          strokeWidth="1.5"
        />
        <path
          ref={archLeftRef}
          d="M48 98 L48 34 L108 34"
          stroke="#172239"
          strokeWidth="1.25"
        />
        <path
          ref={archRightRef}
          d="M172 98 L172 34 L112 34"
          stroke="#172239"
          strokeWidth="1.25"
        />
        <line
          ref={crestRuleRef}
          x1="82"
          y1="14"
          x2="138"
          y2="14"
          stroke="#B89B52"
          strokeWidth="1.5"
        />
      </svg>

      <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-[var(--color-cobalt)]">
        {SCHOOL_CONTENT.openingCopy.welcomeLabel}
      </p>

      <h2 className="mt-3 text-center font-editorial-serif text-3xl font-normal tracking-tight text-[var(--color-ink)] sm:text-5xl">
        {SCHOOL_CONTENT.institutionName}
      </h2>

      {/* Honest startup readiness indicator: indeterminate during network probe,
          exact decoded startup buffer fraction once target frames begin decoding */}
      <div className="mt-10 w-72 max-w-full">
        <div className="relative h-px w-full overflow-hidden bg-[var(--color-ink)]/15">
          {isAssessing ? (
            <div
              data-loader-indeterminate
              className="loader-indeterminate-bar absolute inset-y-0 left-0 w-1/3 bg-[var(--color-cobalt)]"
            />
          ) : (
            <div
              data-loader-determinate
              className="h-full bg-[var(--color-brass)] transition-[width] duration-150 ease-out"
              style={{ width: `${Math.round(ratio * 100)}%` }}
            />
          )}
        </div>

        <p
          data-loader-message
          className="mt-3 text-center text-xs tracking-wide text-[var(--color-slate)]"
        >
          {telemetry.message}
        </p>
      </div>

      <button
        type="button"
        data-skip-cinematic
        onClick={onSkip}
        className="mt-10 border border-[var(--color-ink)]/25 bg-transparent px-4 py-2 text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--color-ink)] transition-colors hover:border-[var(--color-cobalt)] hover:text-[var(--color-cobalt)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-cobalt)]"
      >
        Continue Without Animation
      </button>
    </div>
  );
}
