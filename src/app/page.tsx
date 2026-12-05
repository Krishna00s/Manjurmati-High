import { CinematicGate } from "@/components/cinematic/CinematicGate";
import { EditorialShell } from "@/components/editorial/EditorialShell";
import { SiteHeader } from "@/components/editorial/SiteHeader";
import { SCHOOL_CONTENT } from "@/content/school";
import { withBasePath } from "@/lib/site/paths";

export default function HomePage() {
  return (
    <main className="relative bg-[var(--color-paper)] text-[var(--color-ink)]">
      <SiteHeader />

      <section
        id="entrance"
        data-cinematic-stage
        data-cinematic-mode="editorial"
        className="relative h-[100svh] min-h-[540px] w-full overflow-hidden bg-[var(--color-ink)]"
      >
        {/* Lightweight genuine source poster rendered immediately for LCP and fallback */}
        {/* eslint-disable-next-line @next/next/no-img-element -- Intentional lightweight native poster for immediate LCP without Next/Image wrapper */}
        <img
          src={withBasePath(SCHOOL_CONTENT.heroPoster.src)}
          alt={SCHOOL_CONTENT.heroPoster.alt}
          width={SCHOOL_CONTENT.heroPoster.width}
          height={SCHOOL_CONTENT.heroPoster.height}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />

        {/* Dynamically imported canvas engine overlays poster only on eligible desktop/tablet */}
        <CinematicGate stageId="entrance" />

        {/* Single semantic opening composition; fades before gate parts (~5s) */}
        <div
          data-opening-typography
          className="relative z-20 flex h-full w-full flex-col items-center justify-center px-6 text-center text-[var(--color-white)] transition-opacity duration-150"
          style={{
            background:
              "radial-gradient(circle at center, rgba(23, 34, 57, 0.56) 0%, rgba(23, 34, 57, 0.28) 55%, rgba(23, 34, 57, 0.14) 100%)",
          }}
        >
          <p className="text-xs font-medium uppercase tracking-[0.28em] text-[var(--color-paper)]/90 sm:text-sm">
            {SCHOOL_CONTENT.openingCopy.welcomeLabel}
          </p>

          <h1 className="mt-4 max-w-4xl font-editorial-serif text-4xl font-normal leading-[1.12] tracking-tight text-[var(--color-white)] sm:text-6xl md:text-7xl">
            {SCHOOL_CONTENT.openingCopy.title}
          </h1>

          <a
            href="#editorial-arrival"
            className="mt-10 inline-flex flex-col items-center gap-2 text-xs font-medium uppercase tracking-[0.24em] text-[var(--color-paper)]/90 transition-colors hover:text-[var(--color-white)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-white)]"
          >
            <span>{SCHOOL_CONTENT.openingCopy.exploreCue}</span>
            <span
              className="block h-6 w-px bg-[var(--color-brass)]"
              aria-hidden="true"
            />
          </a>
        </div>
      </section>

      <EditorialShell />
    </main>
  );
}
