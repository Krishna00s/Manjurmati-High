import type { EligibilityReport } from "./types";

// Centralized configurable desktop eligibility threshold (1024 CSS px + fine pointer + hover).
export const DESKTOP_MIN_WIDTH_PX = 1024;

export interface NetworkInformationLike {
  readonly saveData?: boolean;
  readonly effectiveType?: string;
  readonly downlink?: number;
}

export function getNetworkInfo(): NetworkInformationLike | null {
  if (typeof navigator === "undefined") return null;
  const nav = navigator as Navigator & {
    connection?: NetworkInformationLike;
    mozConnection?: NetworkInformationLike;
    webkitConnection?: NetworkInformationLike;
  };
  return nav.connection ?? nav.mozConnection ?? nav.webkitConnection ?? null;
}

export function getDeviceMemoryGb(): number | null {
  if (typeof navigator === "undefined") return null;
  const nav = navigator as Navigator & { deviceMemory?: number };
  return typeof nav.deviceMemory === "number" && Number.isFinite(nav.deviceMemory)
    ? nav.deviceMemory
    : null;
}

export function getHardwareConcurrency(): number | null {
  if (typeof navigator === "undefined") return null;
  return typeof navigator.hardwareConcurrency === "number" &&
    Number.isFinite(navigator.hardwareConcurrency)
    ? navigator.hardwareConcurrency
    : null;
}

export function checkCinematicEligibility(): EligibilityReport {
  if (typeof window === "undefined") {
    return {
      eligible: false,
      reason: "viewport-below-desktop",
      minDesktopWidthPx: DESKTOP_MIN_WIDTH_PX,
      viewportWidth: 0,
      viewportHeight: 0,
      finePointer: false,
      coarsePointer: false,
      canHover: false,
      reducedMotion: false,
      saveData: false,
      effectiveType: null,
    };
  }

  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
  const canHover = window.matchMedia("(hover: hover)").matches;
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const net = getNetworkInfo();
  const saveData = Boolean(net?.saveData);
  const effectiveType =
    typeof net?.effectiveType === "string" ? net.effectiveType : null;

  const base = {
    minDesktopWidthPx: DESKTOP_MIN_WIDTH_PX,
    viewportWidth,
    viewportHeight,
    finePointer,
    coarsePointer,
    canHover,
    reducedMotion,
    saveData,
    effectiveType,
  };

  if (reducedMotion) {
    return { eligible: false, reason: "reduced-motion", ...base };
  }

  if (saveData) {
    return { eligible: false, reason: "save-data", ...base };
  }

  if (effectiveType === "slow-2g" || effectiveType === "2g") {
    return { eligible: false, reason: "slow-connection", ...base };
  }

  if (viewportWidth < DESKTOP_MIN_WIDTH_PX) {
    return { eligible: false, reason: "viewport-below-desktop", ...base };
  }

  // Reject touch-first tablets, phones, and non-mouse primary pointers.
  if (!finePointer || coarsePointer) {
    return { eligible: false, reason: "coarse-or-no-fine-pointer", ...base };
  }

  if (!canHover) {
    return { eligible: false, reason: "no-hover-capability", ...base };
  }

  if (typeof createImageBitmap !== "function") {
    return { eligible: false, reason: "no-image-bitmap", ...base };
  }

  return { eligible: true, reason: "ok", ...base };
}
