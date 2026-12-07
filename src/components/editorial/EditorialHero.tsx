import { SCHOOL_CONTENT } from "@/content/school";
import { withBasePath } from "@/lib/site/paths";

/**
 * Band 0 — Full-viewport Institutional Opening Hero.
 * Neutral edge scrims let natural gate daylight & blue iron tones remain clear
 * while keeping crisp separation beneath the centered wordmark.
 */
export function EditorialHero() {
  return (
    <section
      id="entrance"
      data-cinematic-stage
      data-cinematic-mode="editorial"
      aria-label="Manjurmati High School Entrance"
      className="relative flex h-[100svh] min-h-[560px] w-full flex-col justify-start overflow-hidden bg-[var(--color-ink)] sm:justify-center"
    >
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

      {/* Neutral gradient edge scrim preserving natural gate colours in the middle */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(0, 0, 0, 0.56) 0%, rgba(0, 0, 0, 0.22) 26%, rgba(0, 0, 0, 0.14) 50%, rgba(0, 0, 0, 0.34) 76%, rgba(0, 0, 0, 0.54) 100%)",
        }}
      />

      <div className="hero-content-safe relative z-10 mx-auto w-full max-w-[1440px] px-5 pt-[218px] pb-12 text-center text-[var(--color-white)] min-[390px]:pt-[248px] sm:px-8 sm:pt-[204px] lg:px-10 lg:pt-[216px] xl:pt-[236px]">
        <h1 className="hero-headline-safe mx-auto font-display text-[36px] font-normal uppercase leading-[1.06] tracking-[0.025em] text-[var(--color-white)] [text-shadow:0_2px_18px_rgba(0,0,0,0.45)] min-[375px]:text-[41px] min-[390px]:text-[43px] min-[430px]:text-[48px] sm:text-[58px] md:text-[66px] lg:text-[76px] xl:text-[85px] xl:leading-[1.04] min-[1920px]:text-[136px] min-[1920px]:leading-[1.03]">
          <span className="block">{SCHOOL_CONTENT.heroCopy.lineOne}</span>
          <span className="mt-1 block">{SCHOOL_CONTENT.heroCopy.lineTwo}</span>
        </h1>

        <p className="mt-5 font-display text-[25px] font-normal uppercase leading-none tracking-[0.12em] text-[var(--color-white)] [text-shadow:0_2px_14px_rgba(0,0,0,0.45)] min-[390px]:text-[28px] sm:text-[36px] md:text-[42px] lg:text-[48px] xl:text-[52px] min-[1920px]:mt-7 min-[1920px]:text-[64px]">
          {SCHOOL_CONTENT.heroCopy.subline}
        </p>
      </div>
    </section>
  );
}
