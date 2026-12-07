"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SCHOOL_CONTENT } from "@/content/school";
import { withBasePath } from "@/lib/site/paths";
import { CircleArrow } from "./CircleArrow";

/**
 * Band 6 — Learning through Discovery (2:3 Tall Portrait Carousel)
 * Surface: Paper (#F4F2ED) | Reference height: ~1009px desktop.
 * Reproduces Winchester's right-bleed 395x593 card proportions, CSS scroll-snap,
 * touch swipe, keyboard arrow navigation, and circular controls.
 */
export function DiscoveryCarousel({
  id = "discovery",
}: {
  readonly id?: string;
} = {}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const syncScrollControls = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    setCanPrev(el.scrollLeft > 12);
    setCanNext(el.scrollLeft < maxScroll - 12);
  }, []);

  useEffect(() => {
    syncScrollControls();
    window.addEventListener("resize", syncScrollControls);
    return () => window.removeEventListener("resize", syncScrollControls);
  }, [syncScrollControls]);

  const scrollStep = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const cardWidth = el.clientWidth >= 1024 ? 435 : Math.max(280, el.clientWidth * 0.8);
    el.scrollBy({
      left: direction * cardWidth,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  };

  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="scroll-mt-[82px] overflow-x-clip bg-[var(--color-paper)] py-16 text-[var(--color-ink)] sm:py-20 lg:scroll-mt-[106px] lg:py-24"
    >
      <div className="mx-auto w-full max-w-[1360px] px-5 lg:px-10">
        <h2
          id={`${id}-heading`}
          className="font-display text-[36px] font-normal tracking-[0.02em] text-[var(--color-ink)] sm:text-[42px] lg:text-[48px]"
        >
          {SCHOOL_CONTENT.discoveryCarousel.heading}
        </h2>
      </div>

      {/* Horizontal scroll-snap track extending cleanly to the right viewport edge */}
      <div
        ref={trackRef}
        tabIndex={0}
        role="region"
        aria-label="Learning through Discovery items"
        aria-roledescription="carousel"
        onScroll={syncScrollControls}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") {
            event.preventDefault();
            scrollStep(1);
          } else if (event.key === "ArrowLeft") {
            event.preventDefault();
            scrollStep(-1);
          }
        }}
        className="no-scrollbar mt-8 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-pl-5 pl-5 pr-5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-cobalt)] sm:gap-8 lg:mt-11 lg:gap-10 lg:scroll-pl-[max(2.5rem,calc((100vw-1280px)/2))] lg:pl-[max(2.5rem,calc((100vw-1280px)/2))] lg:pr-12"
      >
        {SCHOOL_CONTENT.discoveryCarousel.cards.map((card) => (
          <article
            key={card.id}
            className="group relative w-[74vw] max-w-[330px] shrink-0 snap-start sm:w-[330px] sm:max-w-none lg:w-[395px]"
          >
            <div className="relative aspect-[2/3] w-full overflow-hidden bg-[var(--color-ink)]">
              {/* eslint-disable-next-line @next/next/no-img-element -- Verified native 720x1080 portrait WebP */}
              <img
                src={withBasePath(card.image.src)}
                alt={card.image.alt}
                width={card.image.width}
                height={card.image.height}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.025]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[var(--color-ink)]/85 via-[var(--color-ink)]/40 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 text-[var(--color-white)]">
                <p className="font-ui-sans text-[11px] font-medium uppercase tracking-[0.2em] text-[var(--color-paper)]/85">
                  {card.subtitle}
                </p>
                <h3 className="mt-1.5 font-display text-[28px] font-normal leading-[1.12] tracking-[0.02em] text-[var(--color-white)] lg:text-[32px]">
                  {card.title}
                </h3>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Circular prev/next buttons aligned to left 1280px editorial container rail */}
      <div className="mx-auto mt-8 flex w-full max-w-[1360px] items-center gap-3.5 px-5 lg:mt-10 lg:px-10">
        <button
          type="button"
          aria-label="Previous discovery item"
          disabled={!canPrev}
          onClick={() => scrollStep(-1)}
          className="group rounded-full transition-opacity disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-cobalt)]"
        >
          <CircleArrow
            direction="left"
            variant={canPrev ? "cobalt" : "muted-light"}
          />
        </button>
        <button
          type="button"
          aria-label="Next discovery item"
          disabled={!canNext}
          onClick={() => scrollStep(1)}
          className="group rounded-full transition-opacity disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-cobalt)]"
        >
          <CircleArrow
            direction="right"
            variant={canNext ? "cobalt" : "muted-light"}
          />
        </button>
      </div>
    </section>
  );
}
