import { withBasePath } from "@/lib/site/paths";

interface InstitutionalMarkProps {
  readonly variant?: "hero" | "sticky" | "drawer" | "footer";
  readonly tone?: "light" | "dark";
}

function CrestGraphic({
  tone,
  className,
  priority = false,
}: {
  readonly tone: "light" | "dark";
  readonly className: string;
  readonly priority?: boolean;
}) {
  const stem =
    tone === "dark"
      ? "/media/editorial/crest/manjurmati-crest-ink"
      : "/media/editorial/crest/manjurmati-crest-white";

  return (
    <picture className="shrink-0">
      <source srcSet={withBasePath(`${stem}.avif`)} type="image/avif" />
      <source srcSet={withBasePath(`${stem}.webp`)} type="image/webp" />
      <img
        src={withBasePath(`${stem}.png`)}
        alt=""
        aria-hidden="true"
        width={454}
        height={486}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        className={`w-auto select-none object-contain ${className}`}
      />
    </picture>
  );
}

/**
 * Centered & compact institutional lockup featuring the proposed Manjurmati crest
 * and HTML typeset school name across hero, sticky header, drawer, and footer.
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
        className={`inline-flex items-center gap-1.5 text-left leading-none min-[390px]:gap-2.5 sm:gap-3.5 ${colorClass}`}
      >
        <CrestGraphic
          tone={tone}
          className="h-[30px] shrink-0 min-[390px]:h-[38px] sm:h-[52px] lg:h-[64px]"
        />
        <span className="inline-flex flex-col leading-none">
          <span className="font-display text-[13.5px] font-medium uppercase tracking-[0.12em] min-[390px]:text-[15.5px] min-[390px]:tracking-[0.14em] sm:text-[20px] sm:tracking-[0.16em] lg:text-[22px]">
            Manjurmati
          </span>
          <span
            className={`mt-1 font-display text-[8px] font-normal uppercase tracking-[0.2em] min-[390px]:text-[9px] sm:text-[10.5px] sm:tracking-[0.24em] lg:text-[11px] ${subColorClass}`}
          >
            High School
          </span>
        </span>
      </span>
    );
  }

  if (variant === "drawer") {
    return (
      <span
        data-institutional-mark="drawer"
        className={`inline-flex items-center gap-2.5 text-left leading-none ${colorClass}`}
      >
        <CrestGraphic tone="dark" className="h-[36px] shrink-0 sm:h-[42px]" />
        <span className="inline-flex flex-col leading-none">
          <span className="font-display text-[15px] font-medium uppercase tracking-[0.14em] sm:text-[17px]">
            Manjurmati
          </span>
          <span
            className={`mt-1 font-display text-[9px] font-normal uppercase tracking-[0.22em] sm:text-[10px] ${subColorClass}`}
          >
            High School · Est. 1971
          </span>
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
        <CrestGraphic
          tone={tone}
          className="mb-4 h-[92px] sm:h-[108px] lg:h-[122px]"
        />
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

  /* Run 5/6 Hero Institutional Lockup: Coordinated calm crest + school name settle */
  return (
    <span
      data-institutional-mark="hero"
      className={`hero-lockup-safe inline-flex flex-col items-center text-center leading-none ${colorClass}`}
    >
      <CrestGraphic
        tone={tone}
        priority
        className="hero-crest-safe hero-crest-reveal [filter:drop-shadow(0_2px_14px_rgba(0,0,0,0.52))]"
      />
      <span className="hero-name-reveal [text-shadow:0_2px_18px_rgba(0,0,0,0.62)]">
        <span className="mt-2 block font-display text-[18px] font-normal uppercase tracking-[0.22em] sm:mt-2.5 sm:text-[21px] lg:text-[24px] xl:text-[27px] 2xl:text-[30px]">
          Manjurmati
        </span>
        <span className="mt-1 block font-display text-[11px] font-normal uppercase tracking-[0.3em] sm:text-[12.5px] lg:text-[13.5px] xl:text-[14.5px] 2xl:text-[16px]">
          High School
        </span>
      </span>
    </span>
  );
}
