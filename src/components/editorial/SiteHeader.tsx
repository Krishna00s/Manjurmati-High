"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SCHOOL_CONTENT, type NavCategory } from "@/content/school";
import { InstitutionalMark } from "./InstitutionalMark";

function isActiveRoute(pathname: string, targetHref: string): boolean {
  const cleanCurrent = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  const cleanPath = (targetHref.split("#")[0] ?? "").replace(/\/+$/, "");
  const cleanTarget = cleanPath === "" ? "/" : cleanPath;
  return cleanCurrent === cleanTarget;
}

export function SiteHeader() {
  const pathname = usePathname() || "/";
  const isHome = pathname === "/";
  const [isSticky, setIsSticky] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [activeSubmenuId, setActiveSubmenuId] = useState<string | null>(null);

  const openButtonRef = useRef<HTMLButtonElement>(null);
  const stickyOpenButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  const activeCategory: NavCategory | null =
    SCHOOL_CONTENT.navigationCategories.find(
      (cat) => cat.id === activeSubmenuId && cat.children?.length
    ) ?? null;

  useEffect(() => {
    const onScroll = () => {
      const heroEl =
        document.getElementById("entrance") ??
        document.querySelector<HTMLElement>("[data-hero-banner]");
      const heroHeight = heroEl ? heroEl.offsetHeight : 640;
      const threshold = Math.max(180, heroHeight - 130);
      setIsSticky(window.scrollY > threshold);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 30);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
        setActiveSubmenuId(null);
        return;
      }

      if (event.key === "Tab") {
        const dialog = document.getElementById("manjurmati-navigation-drawer");
        if (!dialog) return;
        const focusable = dialog.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!first || !last) return;
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      lastTriggerRef.current?.focus();
    };
  }, [drawerOpen]);

  const openDrawerFrom = (btn: HTMLButtonElement | null) => {
    lastTriggerRef.current = btn;
    setActiveSubmenuId(null);
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setActiveSubmenuId(null);
  };

  const admissionsActive = isActiveRoute(pathname, "/admissions");
  const educationActive = isActiveRoute(pathname, "/education");

  return (
    <>
      {/* Initial tall transparent over-hero header matching Winchester edge proportions */}
      <header
        data-site-header="initial"
        className="hero-header-shell pointer-events-none absolute inset-x-0 top-0 z-30 px-4 pt-5 text-[var(--color-white)] min-[390px]:px-5 sm:px-8 sm:pt-7 lg:px-10 lg:pt-8 min-[1440px]:px-12 min-[1440px]:pt-9"
      >
        <div className="relative flex h-full w-full items-start justify-center sm:grid sm:grid-cols-[1fr_auto_1fr]">
          <div className="pointer-events-auto absolute top-0 left-0 flex min-w-0 items-center gap-5 sm:static lg:gap-8">
            <button
              ref={openButtonRef}
              type="button"
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              aria-controls="manjurmati-navigation-drawer"
              onClick={() => openDrawerFrom(openButtonRef.current)}
              className="group -ml-2 inline-flex h-[48px] w-[48px] shrink-0 items-center justify-center text-[var(--color-white)] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-white)] lg:h-[52px] lg:w-[52px]"
            >
              <HamburgerIcon />
            </button>

            <nav
              aria-label="Primary quick links"
              className="hidden items-center gap-5 lg:flex"
            >
              <Link
                href="/admissions"
                aria-current={admissionsActive ? "page" : undefined}
                className={`font-display text-[17px] font-medium uppercase tracking-[0.12em] text-[var(--color-white)] transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-white)] xl:text-[19px] ${
                  admissionsActive ? "underline underline-offset-8" : ""
                }`}
              >
                Admissions
              </Link>
              <span className="text-[var(--color-white)]/60" aria-hidden="true">
                –
              </span>
              <Link
                href="/education"
                aria-current={educationActive ? "page" : undefined}
                className={`font-display text-[17px] font-medium uppercase tracking-[0.12em] text-[var(--color-white)] transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-white)] xl:text-[19px] ${
                  educationActive ? "underline underline-offset-8" : ""
                }`}
              >
                Education
              </Link>
            </nav>
          </div>

          <div
            className={`pointer-events-auto flex justify-center ${
              isHome ? "hero-lockup-home-offset" : ""
            }`}
          >
            <Link
              href="/"
              className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-white)]"
            >
              <InstitutionalMark variant="hero" tone="light" />
              <span className="sr-only"> — Home</span>
            </Link>
          </div>

          <div className="pointer-events-auto absolute top-0 right-0 flex min-w-0 items-center justify-end gap-1.5 min-[390px]:gap-2.5 sm:static sm:gap-5">
            <Link
              href="/"
              aria-current={isHome ? "page" : undefined}
              className={`inline-flex h-8 shrink-0 items-center font-display text-[12px] font-medium uppercase tracking-[0.09em] text-[var(--color-white)] transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-white)] min-[390px]:h-10 min-[390px]:text-[13px] sm:text-[15px] lg:text-[17px] lg:tracking-[0.12em] xl:text-[19px] ${
                isHome ? "underline underline-offset-8" : ""
              }`}
            >
              Home
            </Link>
            <Link
              href="/contact"
              aria-label="Contact and campus location"
              title="Contact & Visits"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center text-[var(--color-white)] transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-white)] min-[390px]:h-10 min-[390px]:w-10"
            >
              <PhoneOutlineIcon />
            </Link>
            <Link
              href="/heritage"
              aria-label="History and Mahadev Ashram campus"
              title="History"
              className="hidden h-10 w-10 items-center justify-center text-[var(--color-white)] transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-white)] md:inline-flex"
            >
              <CampusLocationIcon />
            </Link>
          </div>
        </div>
      </header>

      {/* Fixed compact sticky Paper header */}
      <div
        data-site-header="sticky"
        aria-hidden={!isSticky}
        className={`fixed inset-x-0 top-0 z-40 h-[82px] border-b border-[var(--color-ink)]/10 bg-[var(--color-paper)] px-3 text-[var(--color-ink)] transition-all duration-300 min-[390px]:px-5 sm:px-8 lg:h-[106px] lg:px-10 min-[1440px]:px-12 ${
          isSticky
            ? "pointer-events-auto translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-full opacity-0"
        }`}
      >
        <div className="grid h-full w-full grid-cols-[auto_1fr_auto] items-center gap-2 sm:grid-cols-[1fr_auto_1fr] sm:gap-0">
          <div className="flex min-w-0 items-center gap-6 lg:gap-8">
            <button
              ref={stickyOpenButtonRef}
              type="button"
              tabIndex={isSticky ? 0 : -1}
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              aria-controls="manjurmati-navigation-drawer"
              onClick={() => openDrawerFrom(stickyOpenButtonRef.current)}
              className="-ml-2 inline-flex h-[48px] w-[48px] items-center justify-center text-[var(--color-ink)] transition-opacity hover:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-cobalt)]"
            >
              <HamburgerIcon />
            </button>

            <nav
              aria-label="Sticky quick links"
              className="hidden items-center gap-5 lg:flex"
            >
              <Link
                href="/admissions"
                tabIndex={isSticky ? 0 : -1}
                aria-current={admissionsActive ? "page" : undefined}
                className={`font-display text-[17px] font-medium uppercase tracking-[0.12em] transition-colors hover:text-[var(--color-cobalt)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-cobalt)] xl:text-[18px] ${
                  admissionsActive
                    ? "text-[var(--color-cobalt)] underline underline-offset-8"
                    : "text-[var(--color-ink)]"
                }`}
              >
                Admissions
              </Link>
              <span className="text-[var(--color-ink)]/40" aria-hidden="true">
                –
              </span>
              <Link
                href="/education"
                tabIndex={isSticky ? 0 : -1}
                aria-current={educationActive ? "page" : undefined}
                className={`font-display text-[17px] font-medium uppercase tracking-[0.12em] transition-colors hover:text-[var(--color-cobalt)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-cobalt)] xl:text-[18px] ${
                  educationActive
                    ? "text-[var(--color-cobalt)] underline underline-offset-8"
                    : "text-[var(--color-ink)]"
                }`}
              >
                Education
              </Link>
            </nav>
          </div>

          <div className="flex justify-center">
            <Link
              href="/"
              tabIndex={isSticky ? 0 : -1}
              className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-cobalt)]"
            >
              <InstitutionalMark variant="sticky" tone="dark" />
              <span className="sr-only"> — Home</span>
            </Link>
          </div>

          <div className="flex items-center justify-end gap-1.5 min-[390px]:gap-2.5 sm:gap-5">
            <Link
              href="/"
              tabIndex={isSticky ? 0 : -1}
              aria-current={isHome ? "page" : undefined}
              className={`inline-flex h-8 shrink-0 items-center font-display text-[12px] font-medium uppercase tracking-[0.09em] transition-colors hover:text-[var(--color-cobalt)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-cobalt)] min-[390px]:h-10 min-[390px]:text-[13px] sm:text-[15px] lg:text-[17px] lg:tracking-[0.12em] xl:text-[18px] ${
                isHome
                  ? "text-[var(--color-cobalt)] underline underline-offset-8"
                  : "text-[var(--color-ink)]"
              }`}
            >
              Home
            </Link>
            <Link
              href="/contact"
              tabIndex={isSticky ? 0 : -1}
              aria-label="Contact and campus location"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center text-[var(--color-ink)] transition-colors hover:text-[var(--color-cobalt)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-cobalt)] min-[390px]:h-10 min-[390px]:w-10"
            >
              <PhoneOutlineIcon />
            </Link>
            <Link
              href="/heritage"
              tabIndex={isSticky ? 0 : -1}
              aria-label="History and Mahadev Ashram campus"
              className="hidden h-10 w-10 items-center justify-center text-[var(--color-ink)] transition-colors hover:text-[var(--color-cobalt)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-cobalt)] md:inline-flex"
            >
              <CampusLocationIcon />
            </Link>
          </div>
        </div>
      </div>

      {/* Full-height editorial navigation drawer */}
      <div
        id="manjurmati-navigation-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Institutional Navigation"
        aria-hidden={!drawerOpen}
        className={`fixed inset-0 z-50 ${
          drawerOpen
            ? "pointer-events-auto visible"
            : "pointer-events-none invisible"
        }`}
      >
        <div
          onClick={closeDrawer}
          className={`drawer-overlay-fade absolute inset-0 bg-[var(--color-ink)]/60 ${
            drawerOpen ? "opacity-100" : "opacity-0"
          }`}
        />

        <aside
          className={`drawer-panel-slide relative flex h-full w-full max-w-[680px] flex-col overflow-y-auto bg-[var(--color-paper)] text-[var(--color-ink)] shadow-2xl ${
            drawerOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between gap-4 border-b border-[var(--color-ink)]/12 px-5 py-5 sm:px-10 sm:py-6">
            <button
              ref={closeButtonRef}
              type="button"
              aria-label="Close navigation menu"
              onClick={closeDrawer}
              className="inline-flex h-11 items-center gap-3 font-ui-sans text-xs font-medium uppercase tracking-[0.2em] text-[var(--color-ink)] transition-colors hover:text-[var(--color-cobalt)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-cobalt)]"
            >
              <CloseIcon />
              <span>Close</span>
            </button>

            <InstitutionalMark variant="drawer" tone="dark" />
          </div>

          <div className="relative flex-1 overflow-hidden px-6 py-8 sm:px-10 sm:py-10">
            <nav
              aria-label="Main Categories"
              aria-hidden={Boolean(activeCategory)}
              className={`drawer-panel-slide ${
                activeCategory
                  ? "pointer-events-none -translate-x-8 opacity-0"
                  : "translate-x-0 opacity-100"
              }`}
            >
              <ul className="divide-y divide-[var(--color-ink)]/10">
                {SCHOOL_CONTENT.navigationCategories.map((category) => {
                  const hasChildren = Boolean(category.children?.length);
                  const active = isActiveRoute(pathname, category.href);
                  return (
                    <li key={category.id} className="py-3.5 sm:py-4">
                      {hasChildren ? (
                        <button
                          type="button"
                          onClick={() => setActiveSubmenuId(category.id)}
                          className="group flex w-full items-center justify-between text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-cobalt)]"
                        >
                          <span
                            className={`font-display text-[26px] font-normal uppercase tracking-[0.06em] transition-colors group-hover:text-[var(--color-cobalt)] sm:text-[32px] ${
                              active
                                ? "text-[var(--color-cobalt)]"
                                : "text-[var(--color-ink)]"
                            }`}
                          >
                            {category.label}
                          </span>
                          <span
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-ink)]/25 text-[var(--color-ink)] transition-colors group-hover:border-[var(--color-cobalt)] group-hover:bg-[var(--color-cobalt)] group-hover:text-[var(--color-white)]"
                            aria-hidden="true"
                          >
                            <ChevronRightIcon />
                          </span>
                        </button>
                      ) : (
                        <Link
                          href={category.href}
                          aria-current={active ? "page" : undefined}
                          onClick={closeDrawer}
                          className="group flex w-full items-center justify-between focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-cobalt)]"
                        >
                          <span
                            className={`block font-display text-[26px] font-normal uppercase tracking-[0.06em] transition-colors group-hover:text-[var(--color-cobalt)] sm:text-[32px] ${
                              active
                                ? "text-[var(--color-cobalt)]"
                                : "text-[var(--color-ink)]"
                            }`}
                          >
                            {category.label}
                          </span>
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </nav>

            {activeCategory && (
              <div
                aria-label={`${activeCategory.label} submenu`}
                className="drawer-panel-slide absolute inset-0 overflow-y-auto bg-[var(--color-paper)] px-6 py-8 sm:px-10 sm:py-10"
              >
                <button
                  type="button"
                  onClick={() => setActiveSubmenuId(null)}
                  className="inline-flex items-center gap-2 font-ui-sans text-xs font-medium uppercase tracking-[0.2em] text-[var(--color-cobalt)] transition-opacity hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-cobalt)]"
                >
                  <ChevronLeftIcon />
                  <span>Back</span>
                </button>

                <h2 className="mt-6 font-display text-[32px] font-normal uppercase tracking-[0.06em] text-[var(--color-ink)] sm:text-[38px]">
                  {activeCategory.label}
                </h2>
                {activeCategory.description && (
                  <p className="mt-2 max-w-md font-ui-sans text-sm leading-relaxed text-[var(--color-slate)]">
                    {activeCategory.description}
                  </p>
                )}

                <ul className="mt-8 divide-y divide-[var(--color-ink)]/10 border-t border-[var(--color-ink)]/10">
                  {activeCategory.children?.map((child) => (
                    <li key={child.id} className="py-4">
                      <Link
                        href={child.href}
                        aria-current={
                          isActiveRoute(pathname, child.href) ? "page" : undefined
                        }
                        onClick={closeDrawer}
                        className="group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-cobalt)]"
                      >
                        <span className="block font-editorial-serif text-xl text-[var(--color-ink)] transition-colors group-hover:text-[var(--color-cobalt)]">
                          {child.label}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="border-t border-[var(--color-ink)]/12 bg-[var(--color-mist)]/55 px-6 py-5 font-ui-sans text-xs leading-relaxed text-[var(--color-slate)] sm:px-10">
            <p className="font-medium text-[var(--color-ink)]">
              {SCHOOL_CONTENT.institutionName} · {SCHOOL_CONTENT.locationLabel}
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}

function HamburgerIcon() {
  return (
    <svg width="28" height="18" viewBox="0 0 28 18" fill="none" aria-hidden="true">
      <line x1="0" y1="1.5" x2="28" y2="1.5" stroke="currentColor" strokeWidth="1.5" />
      <line x1="0" y1="9" x2="28" y2="9" stroke="currentColor" strokeWidth="1.5" />
      <line x1="0" y1="16.5" x2="28" y2="16.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <line x1="3" y1="3" x2="17" y2="17" stroke="currentColor" strokeWidth="1.5" />
      <line x1="17" y1="3" x2="3" y2="17" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

function PhoneOutlineIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CampusLocationIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="10" r="3" stroke="currentColor" strokeWidth="1.35" />
      <path
        d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M6 3.5L10.5 8L6 12.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronLeftIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M10 3.5L5.5 8L10 12.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
