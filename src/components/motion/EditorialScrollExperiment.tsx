"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import type Lenis from "lenis";

declare global {
  interface Window {
    __editorialLenis?: Lenis;
  }
}

const VALID_LERP_VALUES = new Set([0.08, 0.1, 0.12]);

function isLocalExperimentHost(): boolean {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  return (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "[::1]" ||
    process.env.NODE_ENV !== "production"
  );
}

function resolveLerp(raw: string | null): number {
  if (!raw) return 0.1;
  const parsed = Number.parseFloat(raw);
  if (VALID_LERP_VALUES.has(parsed)) return parsed;
  if (Number.isFinite(parsed) && parsed >= 0.06 && parsed <= 0.2) {
    return parsed;
  }
  return 0.1;
}

function evaluateDesktopScrollEligibility(): {
  eligible: boolean;
  reason: string;
} {
  if (typeof window === "undefined") {
    return { eligible: false, reason: "ssr" };
  }

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  if (reducedMotion) {
    return { eligible: false, reason: "reduced-motion" };
  }

  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  };
  if (nav.connection?.saveData) {
    return { eligible: false, reason: "save-data" };
  }
  if (
    nav.connection?.effectiveType === "slow-2g" ||
    nav.connection?.effectiveType === "2g"
  ) {
    return { eligible: false, reason: "slow-connection" };
  }

  if (window.innerWidth < 1024) {
    return { eligible: false, reason: "viewport-below-desktop" };
  }

  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
  const canHover = window.matchMedia("(hover: hover)").matches;

  if (!finePointer || coarsePointer || !canHover) {
    return { eligible: false, reason: "touch-or-no-hover" };
  }

  return { eligible: true, reason: "ok" };
}

/**
 * Isolated Run 06.2 A/B experiment controller.
 * Keeps Variant A (native scrolling) as the zero-payload default; only dynamically
 * imports Lenis on eligible desktop fine-pointer devices when `?scroll=lenis` is active locally.
 */
export function EditorialScrollExperiment() {
  const pathname = usePathname() || "/";

  useEffect(() => {
    const root = document.documentElement;
    const params = new URLSearchParams(window.location.search);
    const requestedMode = params.get("scroll");

    const setNativeState = (reason: string) => {
      root.dataset.editorialScroll = "native";
      root.dataset.editorialScrollReason = reason;
      delete root.dataset.editorialScrollLerp;
      delete window.__editorialLenis;
    };

    if (requestedMode !== "lenis" || !isLocalExperimentHost()) {
      setNativeState(requestedMode === "native" ? "ab-switch-native" : "default-native");
      return;
    }

    const initialCheck = evaluateDesktopScrollEligibility();
    if (!initialCheck.eligible) {
      setNativeState(initialCheck.reason);
      return;
    }

    const lerp = resolveLerp(params.get("lerp"));
    let cancelled = false;
    let instance: Lenis | null = null;
    let bodyObserver: MutationObserver | null = null;

    const cleanup = (nextReason?: string) => {
      bodyObserver?.disconnect();
      bodyObserver = null;
      if (instance) {
        instance.destroy();
        instance = null;
      }
      if (nextReason) {
        setNativeState(nextReason);
      } else {
        delete window.__editorialLenis;
      }
    };

    const reevaluateAndTeardownIfIneligible = () => {
      const check = evaluateDesktopScrollEligibility();
      if (!check.eligible) {
        cleanup(check.reason);
      } else {
        instance?.resize();
      }
    };

    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const fineQuery = window.matchMedia("(pointer: fine)");
    const coarseQuery = window.matchMedia("(pointer: coarse)");
    const hoverQuery = window.matchMedia("(hover: hover)");

    void import("lenis")
      .then(({ default: LenisConstructor }) => {
        if (cancelled) return;
        const latestCheck = evaluateDesktopScrollEligibility();
        if (!latestCheck.eligible) {
          setNativeState(latestCheck.reason);
          return;
        }

        instance = new LenisConstructor({
          autoRaf: true,
          smoothWheel: true,
          syncTouch: false,
          lerp,
          wheelMultiplier: 1,
          anchors: true,
          allowNestedScroll: true,
          stopInertiaOnNavigate: true,
          respectReducedMotion: true,
          prevent: (node) =>
            Boolean(
              node.closest(
                "#manjurmati-navigation-drawer, [aria-roledescription='carousel']"
              )
            ),
        });

        window.__editorialLenis = instance;
        root.dataset.editorialScroll = "lenis";
        root.dataset.editorialScrollReason = "ok";
        root.dataset.editorialScrollLerp = String(lerp);

        const syncDrawerLock = () => {
          if (!instance) return;
          if (document.body.style.overflow === "hidden") {
            instance.stop();
          } else {
            instance.start();
          }
        };

        syncDrawerLock();
        bodyObserver = new MutationObserver(syncDrawerLock);
        bodyObserver.observe(document.body, {
          attributes: true,
          attributeFilter: ["style"],
        });

        window.addEventListener("resize", reevaluateAndTeardownIfIneligible, {
          passive: true,
        });
        reducedQuery.addEventListener("change", reevaluateAndTeardownIfIneligible);
        fineQuery.addEventListener("change", reevaluateAndTeardownIfIneligible);
        coarseQuery.addEventListener("change", reevaluateAndTeardownIfIneligible);
        hoverQuery.addEventListener("change", reevaluateAndTeardownIfIneligible);
      })
      .catch(() => {
        if (!cancelled) {
          setNativeState("import-error-fallback");
        }
      });

    return () => {
      cancelled = true;
      window.removeEventListener("resize", reevaluateAndTeardownIfIneligible);
      reducedQuery.removeEventListener("change", reevaluateAndTeardownIfIneligible);
      fineQuery.removeEventListener("change", reevaluateAndTeardownIfIneligible);
      coarseQuery.removeEventListener("change", reevaluateAndTeardownIfIneligible);
      hoverQuery.removeEventListener("change", reevaluateAndTeardownIfIneligible);
      cleanup();
    };
  }, [pathname]);

  return null;
}
