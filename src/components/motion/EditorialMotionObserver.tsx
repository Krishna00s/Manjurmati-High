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
      return;
    }

    root.dataset.editorialMotion = "ready";

    const elements = Array.from(
      document.querySelectorAll<HTMLElement>("[data-editorial-reveal]")
    );
    if (elements.length === 0) return;

    const revealInOrAboveViewport = () => {
      const cutoff = window.innerHeight * 0.94;
      for (const el of elements) {
        if (el.getAttribute("data-reveal-state") === "visible") continue;
        const rect = el.getBoundingClientRect();
        if (rect.top < cutoff) {
          revealElement(el);
        }
      }
    };

    const observer = new IntersectionObserver(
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
        rootMargin: "0px 0px -6% 0px",
        threshold: 0.05,
      }
    );

    revealInOrAboveViewport();
    for (const el of elements) {
      if (el.getAttribute("data-reveal-state") !== "visible") {
        observer.observe(el);
      }
    }

    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as HTMLElement | null;
      const host = target?.closest("[data-editorial-reveal]");
      if (host) {
        revealElement(host);
        observer.unobserve(host);
      }
    };

    const onHashOrPop = () => {
      window.requestAnimationFrame(revealInOrAboveViewport);
    };

    const onReducedChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        delete root.dataset.editorialMotion;
        revealAll();
        observer.disconnect();
      }
    };

    document.addEventListener("focusin", onFocusIn, true);
    window.addEventListener("hashchange", onHashOrPop);
    window.addEventListener("popstate", onHashOrPop);
    reducedQuery.addEventListener("change", onReducedChange);

    return () => {
      observer.disconnect();
      document.removeEventListener("focusin", onFocusIn, true);
      window.removeEventListener("hashchange", onHashOrPop);
      window.removeEventListener("popstate", onHashOrPop);
      reducedQuery.removeEventListener("change", onReducedChange);
    };
  }, [pathname]);

  return null;
}
