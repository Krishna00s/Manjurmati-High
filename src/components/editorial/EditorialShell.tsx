import { SCHOOL_CONTENT } from "@/content/school";

const SURFACE_CLASS_MAP = {
  paper: "bg-[var(--color-paper)] text-[var(--color-ink)]",
  mist: "bg-[var(--color-mist)] text-[var(--color-ink)]",
  "lab-sage": "bg-[var(--color-lab-sage)] text-[var(--color-ink)]",
  ink: "bg-[var(--color-ink)] text-[var(--color-paper)]",
} as const;

export function EditorialShell() {
  return (
    <section
      id="editorial-arrival"
      tabIndex={-1}
      aria-labelledby="arrival-heading"
      className="relative z-10 border-t border-[var(--color-ink)]/10 bg-[var(--color-paper)] text-[var(--color-ink)] focus:outline-none"
    >
      <div className="mx-auto max-w-6xl px-6 py-20 sm:px-10 sm:py-28">
        <div className="grid gap-10 md:grid-cols-12 md:gap-12">
          <div className="md:col-span-5">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-[var(--color-cobalt)]">
              Phase 01 Foundation
            </p>
            <h2
              id="arrival-heading"
              className="mt-4 font-editorial-serif text-3xl leading-snug tracking-tight sm:text-4xl"
            >
              {SCHOOL_CONTENT.institutionName}
            </h2>
          </div>

          <div className="md:col-span-6 md:col-start-7">
            <p className="text-base leading-relaxed text-[var(--color-slate)] sm:text-lg">
              Documentary architecture and adaptive scroll presentation
              foundation. Institutional records, verified dates, photography
              permissions, and full chapter pages are staged for subsequent
              phases.
            </p>
            <div className="mt-8 h-px w-16 bg-[var(--color-brass)]" aria-hidden="true" />
          </div>
        </div>

        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {SCHOOL_CONTENT.arrivalChapters.map((chapter) => (
            <article
              key={chapter.id}
              className={`${SURFACE_CLASS_MAP[chapter.surface]} border border-[var(--color-ink)]/10 p-8`}
            >
              <h3 className="font-editorial-serif text-xl leading-snug">
                {chapter.title}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[var(--color-slate)]">
                {chapter.summary}
              </p>
            </article>
          ))}
        </div>
      </div>

      <footer className="border-t border-[var(--color-ink)]/10 px-6 py-10 sm:px-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 text-xs text-[var(--color-slate)] sm:flex-row sm:items-center sm:justify-between">
          <p className="font-medium text-[var(--color-ink)]">
            {SCHOOL_CONTENT.institutionName}
          </p>
          <p>
            Editorial-first shell active. Motion and media adapt to device and
            network conditions.
          </p>
        </div>
      </footer>
    </section>
  );
}
