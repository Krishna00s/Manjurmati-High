interface InstitutionalMarkProps {
  readonly variant?: "hero" | "sticky" | "footer";
  readonly tone?: "light" | "dark";
}

/**
 * Replaceable central identity block holding Winchester's crest proportion & alignment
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
      : "text-[var(--color-paper)]/85";

  if (variant === "sticky") {
    return (
      <span
        data-institutional-mark="sticky"
        className={`inline-flex flex-col items-center text-center leading-none ${colorClass}`}
      >
        <span className="font-display text-[17px] font-medium uppercase tracking-[0.16em] sm:text-[20px]">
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
        <span className="font-display text-[22px] font-normal uppercase tracking-[0.18em] sm:text-[26px]">
          Manjurmati
        </span>
        <span className="mt-1.5 font-display text-[14px] font-normal uppercase tracking-[0.26em] sm:text-[15px]">
          High School
        </span>
        <span
          className={`mt-2 h-px w-8 ${
            tone === "dark" ? "bg-[var(--color-ink)]/35" : "bg-[var(--color-brass)]/75"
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

  return (
    <span
      data-institutional-mark="hero"
      className={`inline-flex flex-col items-center text-center leading-none [text-shadow:0_2px_18px_rgba(23,34,57,0.82)] ${colorClass}`}
    >
      <span className="font-display text-[18px] font-medium uppercase tracking-[0.2em] min-[480px]:text-[21px] sm:text-[24px] lg:text-[28px]">
        Manjurmati
      </span>
      <span className="mt-1.5 font-display text-[11px] font-normal uppercase tracking-[0.28em] min-[480px]:text-[12px] lg:text-[14px]">
        High School
      </span>
      <span
        className="mt-2.5 h-px w-10 bg-[var(--color-brass)]/80"
        aria-hidden="true"
      />
      <span
        className={`mt-2 font-ui-sans text-[9px] font-medium uppercase tracking-[0.24em] lg:text-[10px] ${subColorClass}`}
      >
        Lohardaga · Est. 1971
      </span>
    </span>
  );
}
