"use client";

import { useState } from "react";
import { SCHOOL_CONTENT } from "@/content/school";
import { CircleArrow } from "./CircleArrow";
import { InstitutionalMark } from "./InstitutionalMark";

function FooterColumnLinks({
  columns,
}: {
  readonly columns: typeof SCHOOL_CONTENT.footer.columns;
}) {
  return columns.map((column) => (
    <div key={column.id}>
      <h2 className="font-display text-[18px] font-medium uppercase tracking-[0.12em] text-[var(--color-white)] lg:text-[20px]">
        {column.heading}
      </h2>
      <FooterItemsList items={column.items} className="mt-5 text-[16px] lg:text-[18px] lg:leading-[1.45]" />
    </div>
  ));
}

function FooterItemsList({
  items,
  className = "",
}: {
  readonly items: typeof SCHOOL_CONTENT.footer.columns[number]["items"];
  readonly className?: string;
}) {
  return (
    <ul className={`space-y-2.5 font-ui-sans font-normal leading-[1.5] ${className}`}>
      {items.map((item) => (
        <li key={item.label}>
          {item.href ? (
            <a
              href={item.href}
              className="text-[var(--color-paper)]/90 underline-offset-4 transition-colors hover:text-[var(--color-white)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-white)]"
            >
              {item.label}
            </a>
          ) : (
            <span
              className={
                item.muted
                  ? "text-[var(--color-paper)]/60"
                  : "text-[var(--color-paper)]/90"
              }
            >
              {item.label}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

/**
 * Band 10 — Architectural Institutional Footer
 * Surface: Midnight Ink (#172239) | Reference height: ~1275px desktop.
 * Features upper twin bordered links, oversized tonal motif, central mark,
 * 4 columns on >=768px (accordions below 768px), legal line, and Back-to-top.
 */
export function SiteFooter() {
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>({});

  const toggleColumn = (id: string) => {
    setOpenAccordions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  };

  return (
    <footer
      id="footer-contact"
      className="scroll-mt-[82px] bg-[var(--color-ink)] text-[var(--color-white)] lg:scroll-mt-[106px]"
    >
      {/* Upper split bordered destination signposts mirroring win-1440x900-footer.png */}
      <div className="mx-auto w-full max-w-[1360px] px-5 pt-14 lg:px-10 lg:pt-20">
        <div className="grid grid-cols-1 border border-[var(--color-white)]/20 md:grid-cols-2">
          {SCHOOL_CONTENT.footer.topLinks.map((link, idx) => (
            <a
              key={link.label}
              href={link.href}
              className={`flex items-center justify-center px-6 py-5 text-center font-display text-[22px] font-normal uppercase tracking-[0.12em] text-[var(--color-white)] transition-colors hover:bg-[var(--color-white)]/5 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--color-white)] sm:py-6 sm:text-[26px] ${
                idx === 0
                  ? "border-b border-[var(--color-white)]/20 md:border-r md:border-b-0"
                  : ""
              }`}
            >
              {link.label}
            </a>
          ))}
        </div>
      </div>

      {/* Oversized tonal institutional display motif */}
      <div className="mx-auto w-full max-w-[1440px] overflow-hidden px-5 py-16 text-center sm:py-20 lg:px-10 lg:py-28">
        <p
          aria-hidden="true"
          className="font-display text-[clamp(2rem,6vw,5.75rem)] font-normal uppercase leading-[1.08] tracking-[0.12em] text-[var(--color-white)]/16"
        >
          {SCHOOL_CONTENT.footer.tonalMotif}
        </p>

        <div className="mt-10 flex justify-center lg:mt-14">
          <InstitutionalMark variant="footer" tone="light" />
        </div>
      </div>

      {/* Structured four-column desktop link tree / mobile accordion stack */}
      <div className="mx-auto w-full max-w-[1360px] px-5 pb-12 lg:px-10 lg:pb-16">
        {/* Mobile accordions (< 768px) matching win-390x844-footer.png */}
        <div className="divide-y divide-[var(--color-white)]/20 border-t border-b border-[var(--color-white)]/20 md:hidden">
          {SCHOOL_CONTENT.footer.columns.map((column) => {
            const isOpen = Boolean(openAccordions[column.id]);
            return (
              <div key={column.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`footer-col-${column.id}`}
                  onClick={() => toggleColumn(column.id)}
                  className="flex w-full items-center justify-between py-5 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-white)]"
                >
                  <span className="font-display text-[19px] font-medium uppercase tracking-[0.1em] text-[var(--color-white)]">
                    {column.heading}
                  </span>
                  <span
                    aria-hidden="true"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-white)]/35 text-sm leading-none text-[var(--color-white)]"
                  >
                    {isOpen ? "−" : "+"}
                  </span>
                </button>
                {isOpen && (
                  <div id={`footer-col-${column.id}`} className="pb-6">
                    <FooterItemsList items={column.items} className="text-[16px]" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Desktop & Tablet Landscape 4 Columns (>= 768px matching win-1440x900-footer.png) */}
        <div className="hidden grid-cols-4 gap-8 md:grid lg:gap-10">
          <FooterColumnLinks columns={SCHOOL_CONTENT.footer.columns} />
        </div>

        {/* Bottom hairline legal record row + Back to top */}
        <div className="mt-14 flex flex-col gap-6 border-t border-[var(--color-white)]/20 pt-8 md:flex-row md:items-center md:justify-between">
          <p className="font-ui-sans text-[14px] leading-[1.5] text-[var(--color-paper)]/75">
            {SCHOOL_CONTENT.footer.copyrightLine}
          </p>

          <button
            type="button"
            onClick={scrollToTop}
            aria-label="Back to top"
            className="group inline-flex items-center gap-3 self-start font-ui-sans text-[12px] font-medium uppercase tracking-[0.18em] text-[var(--color-paper)]/85 transition-colors hover:text-[var(--color-white)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-white)] md:self-auto"
          >
            <span>Top</span>
            <CircleArrow direction="up" variant="outline-light" size="sm" />
          </button>
        </div>
      </div>
    </footer>
  );
}
