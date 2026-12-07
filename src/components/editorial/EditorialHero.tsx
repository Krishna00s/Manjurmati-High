import { SCHOOL_CONTENT } from "@/content/school";
import { withBasePath } from "@/lib/site/paths";

/**
 * Band 0 — Full-viewport Institutional Opening Hero matching Winchester's framing,
 * gradient scrim discipline, fluid typography, and safe top clearance (no 320px overlap).
 * Note: Preserved CinematicGate component is intentionally decoupled/omitted in Run 1.
 */
export function EditorialHero() {
  return (
    <section
      id="entrance"
      data-cinematic-stage
      data-cinematic-mode="editorial"
      aria-label="Manjurmati High School Entrance"
      className="relative flex h-[100svh] min-h-[560px] w-full flex-col justify-center overflow-hidden bg-[var(--color-ink)]"
    >
      {/* Responsive picture keeps verified entrance-gate.webp for desktop & lighter 960w on mobile */}
      <picture>
        {SCHOOL_CONTENT.heroPoster.mobileSrc && (
          <source
            media="(max-width: 639px)"
            srcSet={withBasePath(SCHOOL_CONTENT.heroPoster.mobileSrc)}
            type="image/webp"
          />
        )}
        <img
          src={withBasePath(SCHOOL_CONTENT.heroPoster.src)}
          alt={SCHOOL_CONTENT.heroPoster.alt}
          width={SCHOOL_CONTENT.heroPoster.width}
          height={SCHOOL_CONTENT.heroPoster.height}
          fetchPriority="high"
          decoding="async"
          className="hero-zoom-active absolute inset-0 h-full w-full object-cover object-center"
        />
      </picture>

      {/* Dual top/bottom gradient scrim protecting center identity & hero typography */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(23, 34, 57, 0.72) 0%, rgba(23, 34, 57, 0.46) 22%, rgba(23, 34, 57, 0.24) 44%, rgba(23, 34, 57, 0.46) 68%, rgba(23, 34, 57, 0.64) 100%)",
        }}
      />

      {/* Safe top padding guarantees zero collision with tall over-hero SiteHeader down to 320x568 */}
      <div className="hero-content-safe relative z-10 mx-auto w-full max-w-[1440px] px-5 pt-[168px] pb-12 text-center text-[var(--color-white)] sm:px-8 sm:pt-[196px] lg:px-10 lg:pt-[200px] min-[1280px]:pt-[230px]">
        <h1 className="hero-headline-safe mx-auto font-display text-[clamp(2.35rem,7.2vw,4.15rem)] font-normal uppercase leading-[1.06] tracking-[0.045em] text-[var(--color-white)] [text-shadow:0_2px_20px_rgba(23,34,57,0.45)] min-[1280px]:text-[85px] min-[1280px]:leading-[1.04] min-[1920px]:text-[136px] min-[1920px]:leading-[1.03]">
          <span className="block">{SCHOOL_CONTENT.heroCopy.lineOne}</span>
          <span className="mt-1 block">{SCHOOL_CONTENT.heroCopy.lineTwo}</span>
        </h1>

        <p className="mt-4 font-display text-[clamp(1.35rem,3.6vw,2rem)] font-normal uppercase tracking-[0.14em] text-[var(--color-paper)] sm:mt-5 min-[1280px]:text-[34px] min-[1920px]:mt-7 min-[1920px]:text-[44px]">
          {SCHOOL_CONTENT.heroCopy.subline}
        </p>
      </div>
    </section>
  );
}
