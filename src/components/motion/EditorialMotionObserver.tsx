"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

declare global {
  interface Window {
    __editorialMotionBound?: boolean;
  }
}

function revealElement(el: Element) {
  if (el.getAttribute("data-reveal-state") !== "visible") {
    el.setAttribute("data-reveal-state", "visible");
  }
}

/**
 * Single lightweight per-page IntersectionObserver controller coordinating
 * fail-open editorial block entrances, anchor/focus safety, and reduced-motion adherence.
 */
export function EditorialMotionObserver() {
  const pathname = usePathname();

  useEffect(() => {
    window.__editorialMotionBound = true;
    const root = document.documentElement;
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const revealAll = () => {
      document.querySelectorAll("[data-editorial-reveal]").forEach(revealElement);
    };

    if (reducedQuery.matches || !("IntersectionObserver" in window)) {
      delete root.dataset.editorialMotion;
      revealAll();
      document.querySelectorAll(".hero-zoom-active").forEach((el) => {
        el.setAttribute("data-photo-motion", "paused");
      });
      return;
    }

    root.dataset.editorialMotion = "ready";

    const syncVisibility = () => {
      if (document.hidden) {
        root.dataset.tabHidden = "true";
      } else {
        delete root.dataset.tabHidden;
      }
    };
    syncVisibility();

    const zoomPhotos = Array.from(
      document.querySelectorAll<HTMLElement>(".hero-zoom-active")
    );

    const syncZoomVisibility = () => {
      for (const el of zoomPhotos) {
        const rect = el.getBoundingClientRect();
        const inViewport = rect.bottom > 0 && rect.top < window.innerHeight;
        el.setAttribute("data-photo-motion", inViewport ? "running" : "paused");
      }
    };

    const zoomObserver =
      zoomPhotos.length > 0
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                entry.target.setAttribute(
                  "data-photo-motion",
                  entry.isIntersecting ? "running" : "paused"
                );
              }
            },
            {
              rootMargin: "0px",
              threshold: 0.01,
            }
          )
        : null;

    if (zoomObserver) {
      syncZoomVisibility();
      for (const el of zoomPhotos) {
        zoomObserver.observe(el);
      }
    }

    const elements = Array.from(
      document.querySelectorAll<HTMLElement>("[data-editorial-reveal]")
    );

    const revealInOrAboveViewport = () => {
      const cutoff = window.innerHeight * 0.96;
      for (const el of elements) {
        if (el.getAttribute("data-reveal-state") === "visible") continue;
        const rect = el.getBoundingClientRect();
        if (rect.top < cutoff) {
          revealElement(el);
        }
      }
    };

    const observer =
      elements.length > 0
        ? new IntersectionObserver(
            (entries, obs) => {
              for (const entry of entries) {
                if (
                  entry.isIntersecting ||
                  entry.boundingClientRect.top < window.innerHeight
                ) {
                  revealElement(entry.target);
                  obs.unobserve(entry.target);
                }
              }
            },
            {
              rootMargin: "0px 0px -3% 0px",
              threshold: 0.04,
            }
          )
        : null;

    if (observer) {
      revealInOrAboveViewport();
      for (const el of elements) {
        if (el.getAttribute("data-reveal-state") !== "visible") {
          observer.observe(el);
        }
      }
    }

    let resizeRaf = 0;
    let scrollRaf = 0;

    const detachScrollReveal = () => {
      window.removeEventListener("scroll", onScrollReveal);
      if (scrollRaf) {
        window.cancelAnimationFrame(scrollRaf);
        scrollRaf = 0;
      }
    };

    const syncRevealsWithCleanup = () => {
      revealInOrAboveViewport();
      const allVisible = elements.every(
        (el) => el.getAttribute("data-reveal-state") === "visible"
      );
      if (allVisible) {
        detachScrollReveal();
      }
    };

    function onScrollReveal() {
      if (scrollRaf) return;
      scrollRaf = window.requestAnimationFrame(() => {
        scrollRaf = 0;
        syncRevealsWithCleanup();
      });
    }

    const onResize = () => {
      if (resizeRaf) return;
      resizeRaf = window.requestAnimationFrame(() => {
        resizeRaf = 0;
        syncRevealsWithCleanup();
        if (zoomObserver) syncZoomVisibility();
      });
    };

    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as HTMLElement | null;
      const host = target?.closest("[data-editorial-reveal]");
      if (host && observer) {
        revealElement(host);
        observer.unobserve(host);
      }
    };

    const onHashOrPop = () => {
      window.requestAnimationFrame(() => {
        syncRevealsWithCleanup();
        if (zoomObserver) syncZoomVisibility();
      });
    };

    const onReducedChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        delete root.dataset.editorialMotion;
        revealAll();
        detachScrollReveal();
        observer?.disconnect();
        zoomObserver?.disconnect();
        for (const el of zoomPhotos) {
          el.setAttribute("data-photo-motion", "paused");
        }
      }
    };

    document.addEventListener("visibilitychange", syncVisibility);
    document.addEventListener("focusin", onFocusIn, true);
    window.addEventListener("hashchange", onHashOrPop);
    window.addEventListener("popstate", onHashOrPop);
    window.addEventListener("scroll", onScrollReveal, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    reducedQuery.addEventListener("change", onReducedChange);

    return () => {
      if (resizeRaf) window.cancelAnimationFrame(resizeRaf);
      detachScrollReveal();
      delete root.dataset.tabHidden;
      observer?.disconnect();
      zoomObserver?.disconnect();
      document.removeEventListener("visibilitychange", syncVisibility);
      document.removeEventListener("focusin", onFocusIn, true);
      window.removeEventListener("hashchange", onHashOrPop);
      window.removeEventListener("popstate", onHashOrPop);
      window.removeEventListener("resize", onResize);
      reducedQuery.removeEventListener("change", onReducedChange);
    };
  }, [pathname]);

  return null;
}
