"use client";

import { useEffect, useState } from "react";
import { SCHOOL_CONTENT } from "@/content/school";

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-end px-6 py-5 sm:px-10 sm:py-7">
      <div className="pointer-events-auto relative">
        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls="phase-01-navigation"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex items-center gap-2.5 border border-[var(--color-white)]/30 bg-[var(--color-ink)]/85 px-4 py-2 text-xs font-medium uppercase tracking-[0.18em] text-[var(--color-white)] transition-colors hover:bg-[var(--color-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-cobalt)]"
        >
          <span>{menuOpen ? "Close" : "Menu"}</span>
        </button>

        {menuOpen && (
          <nav
            id="phase-01-navigation"
            aria-label="Site navigation"
            className="absolute right-0 mt-3 w-72 border border-[var(--color-ink)]/15 bg-[var(--color-paper)] p-6 text-[var(--color-ink)] shadow-xl"
          >
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--color-slate)]">
              On this page
            </p>
            <ul className="mt-3 space-y-2 border-b border-[var(--color-ink)]/10 pb-4 text-sm">
              <li>
                <a
                  href="#entrance"
                  onClick={() => setMenuOpen(false)}
                  className="block py-1 font-medium text-[var(--color-ink)] hover:text-[var(--color-cobalt)]"
                >
                  Entrance
                </a>
              </li>
              <li>
                <a
                  href="#editorial-arrival"
                  onClick={() => setMenuOpen(false)}
                  className="block py-1 font-medium text-[var(--color-ink)] hover:text-[var(--color-cobalt)]"
                >
                  Overview
                </a>
              </li>
            </ul>

            <p className="mt-4 text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--color-slate)]">
              Reserved chapters
            </p>
            <ul className="mt-2 space-y-1.5 text-sm text-[var(--color-slate)]">
              {SCHOOL_CONTENT.reservedRoutes.map((route) => (
                <li
                  key={route.id}
                  className="flex items-center justify-between py-0.5"
                >
                  <span>{route.label}</span>
                  <span className="text-[11px] opacity-75">Pending</span>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </header>
  );
}
