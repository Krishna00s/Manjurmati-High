import { SCHOOL_CONTENT } from "@/content/school";
import { EditorialPicture } from "./EditorialPicture";

/**
 * Band 0 — Full-viewport Institutional Opening Hero.
 * Immediate full-bleed gate photography with coordinated crest/name entrance,
 * exclusive masked word-by-word reveal for LEARN TO RISE, and SINCE 1971 subline.
 */
export function EditorialHero() {
  return (
    <section
      id="entrance"
      data-cinematic-stage
      data-cinematic-mode="editorial"
      aria-label="Manjurmati High School Entrance"
      className="relative flex h-[100svh] min-h-[560px] w-full flex-col justify-start overflow-hidden bg-[var(--color-ink)]"
    >
      <EditorialPicture
        variant="hero"
        priority
        image={SCHOOL_CONTENT.heroPoster}
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Top crest contrast scrim + soft natural gate exposure below */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(12, 18, 32, 0.56) 0%, rgba(12, 18, 32, 0.28) 26%, rgba(10, 14, 24, 0.16) 46%, rgba(0, 0, 0, 0.08) 68%, rgba(0, 0, 0, 0.30) 100%)",
        }}
      />

      <div className="hero-content-safe relative z-10 w-full px-4 pt-[248px] pb-10 text-center text-[var(--color-white)] min-[360px]:pt-[266px] min-[390px]:pt-[286px] min-[430px]:pt-[308px] sm:px-6 sm:pt-[34svh] md:pt-[35.5svh] lg:px-8 lg:pt-[36svh] xl:pt-[36.5svh]">
        <h1 className="hero-headline-safe hero-monumental-headline mx-auto font-display font-normal uppercase text-[var(--color-white)] [text-shadow:0_2px_22px_rgba(0,0,0,0.48)]">
          <span className="hero-word-mask">
            <span className="hero-word-inner hero-word-1">LEARN</span>
          </span>{" "}
          <span className="mt-1 block sm:mt-0 sm:inline">
            <span className="hero-word-mask">
              <span className="hero-word-inner hero-word-2">TO</span>
            </span>{" "}
            <span className="hero-word-mask">
              <span className="hero-word-inner hero-word-3">RISE</span>
            </span>
          </span>
        </h1>

        <p className="hero-subline-safe hero-subline-reveal mt-4 font-display text-[26px] font-normal uppercase leading-none tracking-[0.14em] text-[var(--color-white)] [text-shadow:0_2px_16px_rgba(0,0,0,0.48)] min-[390px]:mt-5 min-[390px]:text-[30px] sm:text-[34px] md:mt-5 md:text-[38px] lg:mt-6 lg:text-[46px] min-[1440px]:mt-7 min-[1440px]:text-[52px] min-[1920px]:mt-10 min-[1920px]:text-[64px] min-[2560px]:mt-12 min-[2560px]:text-[76px]">
          {SCHOOL_CONTENT.heroCopy.subline}
        </p>
      </div>
    </section>
  );
}
