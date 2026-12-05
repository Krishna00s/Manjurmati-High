import type { EligibilityReport } from "./types";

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
      reason: "viewport-mobile",
      viewportWidth: 0,
      viewportHeight: 0,
      coarsePointer: false,
      reducedMotion: false,
      saveData: false,
      effectiveType: null,
    };
  }

  const viewportWidth = window.innerWidth;
  const viewportHeight = window.innerHeight;
  const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  const net = getNetworkInfo();
  const saveData = Boolean(net?.saveData);
  const effectiveType =
    typeof net?.effectiveType === "string" ? net.effectiveType : null;

  if (reducedMotion) {
    return {
      eligible: false,
      reason: "reduced-motion",
      viewportWidth,
      viewportHeight,
      coarsePointer,
      reducedMotion,
      saveData,
      effectiveType,
    };
  }

  if (saveData) {
    return {
      eligible: false,
      reason: "save-data",
      viewportWidth,
      viewportHeight,
      coarsePointer,
      reducedMotion,
      saveData,
      effectiveType,
    };
  }

  if (effectiveType === "slow-2g" || effectiveType === "2g") {
    return {
      eligible: false,
      reason: "slow-connection",
      viewportWidth,
      viewportHeight,
      coarsePointer,
      reducedMotion,
      saveData,
      effectiveType,
    };
  }

  if (viewportWidth < 768) {
    return {
      eligible: false,
      reason: "viewport-mobile",
      viewportWidth,
      viewportHeight,
      coarsePointer,
      reducedMotion,
      saveData,
      effectiveType,
    };
  }

  // Landscape phones have width >= 768 (e.g. 844x390) but coarse pointer and short side < 600px.
  if (coarsePointer && Math.min(viewportWidth, viewportHeight) < 600) {
    return {
      eligible: false,
      reason: "coarse-pointer-phone",
      viewportWidth,
      viewportHeight,
      coarsePointer,
      reducedMotion,
      saveData,
      effectiveType,
    };
  }

  if (typeof createImageBitmap !== "function") {
    return {
      eligible: false,
      reason: "no-image-bitmap",
      viewportWidth,
      viewportHeight,
      coarsePointer,
      reducedMotion,
      saveData,
      effectiveType,
    };
  }

  return {
    eligible: true,
    reason: "ok",
    viewportWidth,
    viewportHeight,
    coarsePointer,
    reducedMotion,
    saveData,
    effectiveType,
  };
}
