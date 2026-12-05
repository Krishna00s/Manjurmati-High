import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

export interface SmoothScrollCoordinator {
  readonly lenisActive: boolean;
  scrollTo: (target: HTMLElement | number, immediate?: boolean) => void;
  refresh: () => void;
  destroy: () => void;
}

export function shouldEnableDesktopLenis(): boolean {
  if (typeof window === "undefined") return false;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
  const param = new URLSearchParams(window.location.search).get("smooth");
  if (param === "0" || param === "off" || param === "native") return false;
  return !reducedMotion && !coarsePointer && window.innerWidth >= 768;
}

export function createSmoothScrollCoordinator(enableLenis: boolean): SmoothScrollCoordinator {
  if (!enableLenis || typeof window === "undefined") {
    return {
      lenisActive: false,
      scrollTo: (target, immediate = false) => {
        if (typeof target === "number") {
          window.scrollTo({ top: target, behavior: immediate ? "auto" : "smooth" });
        } else {
          target.scrollIntoView({ behavior: immediate ? "auto" : "smooth" });
        }
      },
      refresh: () => ScrollTrigger.refresh(),
      destroy: () => {},
    };
  }

  // Single-RAF architecture: GSAP ticker owns animation frames; autoRaf stays disabled on Lenis
  // and ScrollTrigger uses scrub: true to avoid double-smoothing or competing loops.
  const lenis = new Lenis({
    autoRaf: false,
    smoothWheel: true,
    syncTouch: false, // Preserve native touch/mobile scrolling physics
    lerp: 0.14, // Responsive, restrained inertia without mushy lag
    wheelMultiplier: 1,
    anchors: true,
  });

  const onScroll = () => {
    ScrollTrigger.update();
  };
  lenis.on("scroll", onScroll);

  const onTick = (timeSeconds: number) => {
    lenis.raf(timeSeconds * 1000);
  };

  gsap.ticker.add(onTick);
  gsap.ticker.lagSmoothing(0);

  return {
    lenisActive: true,
    scrollTo: (target, immediate = false) => {
      lenis.scrollTo(target, { immediate });
    },
    refresh: () => {
      lenis.resize();
      ScrollTrigger.refresh();
    },
    destroy: () => {
      lenis.off("scroll", onScroll);
      gsap.ticker.remove(onTick);
      lenis.destroy();
    },
  };
}
