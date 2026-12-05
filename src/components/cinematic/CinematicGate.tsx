"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { checkCinematicEligibility } from "@/lib/cinematic/eligibility";

const CinematicEngine = dynamic(() => import("./CinematicEngine"), {
  ssr: false,
});

interface CinematicGateProps {
  readonly stageId: string;
}

export function CinematicGate({ stageId }: CinematicGateProps) {
  const [eligible, setEligible] = useState(false);

  useEffect(() => {
    const evaluate = () => {
      const report = checkCinematicEligibility();
      setEligible(report.eligible);

      const stageEl = document.getElementById(stageId);
      if (stageEl) {
        stageEl.setAttribute("data-cinematic-eligible", String(report.eligible));
        stageEl.setAttribute("data-cinematic-eligibility-reason", report.reason);
        if (!report.eligible) {
          stageEl.setAttribute("data-cinematic-mode", "editorial");
        }
      }
    };

    evaluate();

    const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointerQuery = window.matchMedia("(pointer: fine)");
    const hoverQuery = window.matchMedia("(hover: hover)");

    reducedMotionQuery.addEventListener("change", evaluate);
    finePointerQuery.addEventListener("change", evaluate);
    hoverQuery.addEventListener("change", evaluate);
    window.addEventListener("resize", evaluate);

    return () => {
      reducedMotionQuery.removeEventListener("change", evaluate);
      finePointerQuery.removeEventListener("change", evaluate);
      hoverQuery.removeEventListener("change", evaluate);
      window.removeEventListener("resize", evaluate);
    };
  }, [stageId]);

  if (!eligible) {
    return null;
  }

  return <CinematicEngine stageId={stageId} />;
}
