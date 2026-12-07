interface InstitutionalMarkProps {
  readonly variant?: "hero" | "sticky" | "footer";
  readonly tone?: "light" | "dark";
}

/**
 * Replaceable central identity block holding Winchester's crest proportion & stature
 * using strictly authentic typeset typography until official crest artwork is supplied.
 */
export function InstitutionalMark({
  variant = "hero",
  tone = "light",
}: InstitutionalMarkProps) {
  const colorClass =
    tone === "dark" ? "text-[var(--color-ink)]" : "text-[var(--color-white)]";
  const subColorClass =
    tone === "dark"
      ? "text-[var(--color-ink)]/75"
      : "text-[var(--color-paper)]/90";

  if (variant === "sticky") {
    return (
      <span
        data-institutional-mark="sticky"
        className={`inline-flex flex-col items-center text-center leading-none ${colorClass}`}
      >
        <span className="font-display text-[18px] font-medium uppercase tracking-[0.16em] sm:text-[21px]">
          Manjurmati
        </span>
        <span
          className={`mt-1 font-display text-[10px] font-normal uppercase tracking-[0.26em] sm:text-[11px] ${subColorClass}`}
        >
          High School · Est. 1971
        </span>
      </span>
    );
  }

  if (variant === "footer") {
    return (
      <div
        data-institutional-mark="footer"
        className={`inline-flex flex-col items-center text-center leading-none ${colorClass}`}
      >
        <span className="font-display text-[26px] font-normal uppercase tracking-[0.18em] sm:text-[32px]">
          Manjurmati
        </span>
        <span className="mt-1.5 font-display text-[15px] font-normal uppercase tracking-[0.26em] sm:text-[17px]">
          High School
        </span>
        <span
          className={`mt-2.5 h-px w-10 ${
            tone === "dark"
              ? "bg-[var(--color-ink)]/35"
              : "bg-[var(--color-brass)]/80"
          }`}
          aria-hidden="true"
        />
        <span
          className={`mt-2 font-ui-sans text-[10px] font-medium uppercase tracking-[0.24em] ${subColorClass}`}
        >
          Mahadev Ashram · Lohardaga
        </span>
      </div>
    );
  }

  /* Run 2 stature refinement: enlarged desktop & mobile central institutional presence */
  return (
    <span
      data-institutional-mark="hero"
      className={`inline-flex flex-col items-center text-center leading-none [text-shadow:0_2px_20px_rgba(23,34,57,0.88)] ${colorClass}`}
    >
      <span className="font-display text-[21px] font-medium uppercase tracking-[0.18em] min-[480px]:text-[25px] sm:text-[30px] lg:text-[34px] min-[1440px]:text-[40px]">
        Manjurmati
      </span>
      <span className="mt-1.5 font-display text-[12px] font-normal uppercase tracking-[0.28em] min-[480px]:text-[14px] sm:text-[15px] lg:text-[16px] min-[1440px]:text-[18px]">
        High School
      </span>
      <span
        className="mt-2.5 h-px w-12 bg-[var(--color-brass)]/85 lg:mt-3 lg:w-14"
        aria-hidden="true"
      />
      <span
        className={`mt-2 font-ui-sans text-[9px] font-medium uppercase tracking-[0.26em] sm:text-[10px] ${subColorClass}`}
      >
        Mahadev Ashram · Est. 1971
      </span>
    </span>
  );
}
