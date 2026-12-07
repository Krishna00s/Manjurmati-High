import { SCHOOL_CONTENT } from "@/content/school";
import { withBasePath } from "@/lib/site/paths";
import { CircleArrow } from "./CircleArrow";

/**
 * Band 1 — Institutional Introduction
 * Surface: Paper (#F4F2ED) | Reference height: ~596px desktop | Pure serif orientation, zero CTAs.
 */
export function IntroductionBand() {
  return (
    <section
      id="introduction"
      tabIndex={-1}
      aria-label="Institutional Introduction"
      className="flex min-h-[340px] scroll-mt-[82px] items-center bg-[var(--color-paper)] px-5 py-16 text-[var(--color-ink)] focus:outline-none sm:py-20 lg:min-h-[560px] lg:scroll-mt-[106px] lg:px-10 lg:py-28 min-[1440px]:min-h-[596px]"
    >
      <div className="mx-auto w-full max-w-[1060px] text-center">
        <p className="font-editorial-serif text-[27px] font-normal leading-[1.34] tracking-[-0.01em] text-[var(--color-ink)] sm:text-[34px] md:text-[42px] md:leading-[1.28] lg:text-[48px] lg:leading-[1.24]">
          {SCHOOL_CONTENT.introduction.statement}
        </p>
      </div>
    </section>
  );
}

/**
 * Band 2 — Admissions Three-Column Square Photographic Navigation
 * Surface: White (#FFFFFF) | Reference height: ~1016px desktop | 1 col <1024px -> 3 cols >=1024px.
 */
export function AdmissionsBand() {
  return (
    <section
      id="admissions"
      aria-labelledby="admissions-heading"
      className="scroll-mt-[82px] bg-[var(--color-white)] py-14 text-[var(--color-ink)] sm:py-20 lg:scroll-mt-[106px] lg:py-24"
    >
      <div className="mx-auto w-full max-w-[1360px] px-5 lg:px-10">
        <h2
          id="admissions-heading"
          className="font-display text-[36px] font-normal tracking-[0.02em] text-[var(--color-ink)] sm:text-[42px] lg:text-[48px]"
        >
          {SCHOOL_CONTENT.admissions.heading}
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-12 lg:mt-11 lg:grid-cols-3 lg:gap-10">
          {SCHOOL_CONTENT.admissions.pathways.map((card) => (
            <article key={card.id} className="group flex h-full flex-col">
              <a
                href={card.href}
                className="block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-cobalt)]"
              >
                <div className="aspect-square w-full overflow-hidden bg-[var(--color-mist)]">
                  {/* eslint-disable-next-line @next/next/no-img-element -- Static export WebP portrait */}
                  <img
                    src={withBasePath(card.image.src)}
                    alt={card.image.alt}
                    width={card.image.width}
                    height={card.image.height}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.025]"
                  />
                </div>

                <h3 className="mt-6 font-display text-[25px] font-normal uppercase leading-[1.16] tracking-[0.03em] text-[var(--color-ink)] lg:mt-7 lg:text-[26px] xl:text-[28px]">
                  {card.title}
                </h3>
              </a>

              <p className="mt-3 max-w-[38ch] font-ui-sans text-[17px] font-normal leading-[1.48] text-[var(--color-slate)] sm:text-[18px] lg:text-[20px] lg:leading-[1.42]">
                {card.caption}
              </p>

              <div className="mt-auto pt-6">
                <a
                  href={card.href}
                  aria-label={`${card.title} — ${card.actionLabel}`}
                  className="inline-flex items-center gap-3 text-[15px] font-medium text-[var(--color-ink)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-cobalt)]"
                >
                  <CircleArrow direction="right" variant="cobalt" />
                  <span className="sr-only">{card.actionLabel}</span>
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * Band 3 — A Manjurmati Education (Signature Asymmetric Collage Feature)
 * Surface: Cornflower (#B9C8E4) | Reference height: ~1386px desktop.
 * Uses staggered 360x270 + 288x288 + 600x600 photos & dark Midnight Ink architectural backing.
 */
export function EducationBand() {
  const { heading, subheading, paragraphs, ctaLabel, ctaHref, images } =
    SCHOOL_CONTENT.educationFeature;

  return (
    <section
      id="education"
      aria-labelledby="education-heading"
      className="relative scroll-mt-[82px] overflow-x-clip bg-[var(--color-cornflower)] py-14 text-[var(--color-ink)] sm:py-20 lg:scroll-mt-[106px] lg:py-24"
    >
      {/* Mobile-first full-bleed / crisp lead square image matching win-390x844-admissions.png */}
      <div className="mx-auto mb-9 w-full max-w-[1360px] px-5 lg:hidden">
        <div className="aspect-square w-full overflow-hidden bg-[var(--color-ink)]">
          {/* eslint-disable-next-line @next/next/no-img-element -- Static export responsive still */}
          <img
            src={withBasePath(images.mainSquare.src)}
            alt={images.mainSquare.alt}
            width={images.mainSquare.width}
            height={images.mainSquare.height}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-center"
          />
        </div>
      </div>

      {/* Desktop upper staggered collage row (1024px+): flush-left 360x270 + upper-mid 288x288 */}
      <div className="hidden lg:block">
        <div className="mx-auto grid max-w-[1360px] grid-cols-12 items-start px-10">
          <div className="col-span-4 -ml-10 min-[1360px]:-ml-[max(2.5rem,calc((100vw-1280px)/2))]">
            <div className="w-[300px] xl:w-[360px]">
              <div className="aspect-[4/3] w-full overflow-hidden bg-[var(--color-mist)]">
                {/* eslint-disable-next-line @next/next/no-img-element -- Static export 4:3 still */}
                <img
                  src={withBasePath(images.topLeft.src)}
                  alt={images.topLeft.alt}
                  width={images.topLeft.width}
                  height={images.topLeft.height}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-center"
                />
              </div>
            </div>
          </div>

          <div className="col-span-4 col-start-7 -mt-6">
            <div className="w-[240px] xl:w-[288px]">
              <div className="aspect-square w-full overflow-hidden bg-[var(--color-mist)]">
                {/* eslint-disable-next-line @next/next/no-img-element -- Static export 1:1 inset still */}
                <img
                  src={withBasePath(images.topMid.src)}
                  alt={images.topMid.alt}
                  width={images.topMid.width}
                  height={images.topMid.height}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-center"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main editorial copy + right 600x600 square with dark Midnight Ink offset slab */}
      <div className="mx-auto w-full max-w-[1360px] px-5 lg:mt-16 lg:px-10">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <div className="max-w-[520px]">
              <h2
                id="education-heading"
                className="font-display text-[40px] font-normal uppercase leading-[1.06] tracking-[0.03em] text-[var(--color-ink)] sm:text-[48px] lg:text-[54px] xl:text-[62px]"
              >
                {heading}
              </h2>

              <p className="mt-5 font-editorial-serif text-[20px] font-normal italic leading-[1.35] text-[var(--color-ink)] sm:text-[23px] lg:mt-6 lg:text-[26px]">
                {subheading}
              </p>

              <div className="mt-6 space-y-5 font-ui-sans text-[17px] font-normal leading-[1.52] text-[var(--color-ink)] sm:text-[18px] lg:mt-7 lg:text-[20px] lg:leading-[1.44]">
                {paragraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              <div className="mt-8">
                <a
                  href={ctaHref}
                  className="group inline-flex items-center gap-4 font-ui-sans text-[15px] font-medium uppercase tracking-[0.14em] text-[var(--color-ink)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-ink)]"
                >
                  <CircleArrow direction="right" variant="cobalt" />
                  <span>{ctaLabel}</span>
                </a>
              </div>
            </div>

            {/* Clean mobile pairing of secondary classroom & ATL model images */}
            <div className="mt-10 grid grid-cols-2 gap-4 lg:hidden">
              <div className="aspect-[4/3] overflow-hidden bg-[var(--color-mist)]">
                {/* eslint-disable-next-line @next/next/no-img-element -- Mobile secondary classroom still */}
                <img
                  src={withBasePath(images.topLeft.src)}
                  alt={images.topLeft.alt}
                  width={images.topLeft.width}
                  height={images.topLeft.height}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-center"
                />
              </div>
              <div className="aspect-square overflow-hidden bg-[var(--color-mist)]">
                {/* eslint-disable-next-line @next/next/no-img-element -- Mobile secondary irrigation still */}
                <img
                  src={withBasePath(images.topMid.src)}
                  alt={images.topMid.alt}
                  width={images.topMid.width}
                  height={images.topMid.height}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-center"
                />
              </div>
            </div>
          </div>

          {/* Desktop 600x600 feature photograph + solid dark Midnight Ink architectural backing */}
          <div className="hidden lg:col-span-6 lg:col-start-7 lg:block">
            <div className="relative pt-2 pr-12 pb-6 xl:pr-20">
              {/* Architectural dark ink offset block behind right side matching win-1440x900-admissions.png */}
              <div
                aria-hidden="true"
                className="absolute inset-y-0 right-0 left-1/4 bg-[var(--color-ink)]"
              />
              <div className="relative z-10 aspect-square w-full max-w-[600px] overflow-hidden bg-[var(--color-ink)]">
                {/* eslint-disable-next-line @next/next/no-img-element -- Primary 1:1 classroom interior still */}
                <img
                  src={withBasePath(images.mainSquare.src)}
                  alt={images.mainSquare.alt}
                  width={images.mainSquare.width}
                  height={images.mainSquare.height}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-center"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Band 4 — Institutional Statement (Quote Spotlight)
 * Surface: White (#FFFFFF) | Implemented cleanly; returns null while statement === null.
 */
export function QuoteSpotlightBand() {
  const statement = SCHOOL_CONTENT.institutionalStatement;
  if (!statement) return null;

  return (
    <section
      id="statement"
      aria-label="Institutional Statement"
      className="bg-[var(--color-white)] py-16 text-[var(--color-ink)] sm:py-24 lg:py-32"
    >
      <div className="mx-auto flex w-full max-w-[1060px] flex-col items-center px-5 text-center lg:px-10">
        <div className="h-[216px] w-[256px] overflow-hidden bg-[var(--color-mist)]">
          {/* eslint-disable-next-line @next/next/no-img-element -- Consented portrait slot */}
          <img
            src={withBasePath(statement.portrait.src)}
            alt={statement.portrait.alt}
            width={statement.portrait.width}
            height={statement.portrait.height}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-top"
          />
        </div>

        <blockquote className="mt-10 font-editorial-serif text-[28px] font-normal leading-[1.3] text-[var(--color-ink)] md:text-[42px] lg:text-[54px] lg:leading-[1.2]">
          “{statement.quote}”
        </blockquote>
        <p className="mt-6 font-ui-sans text-sm font-medium uppercase tracking-[0.16em] text-[var(--color-slate)]">
          {statement.attribution} · {statement.role}
        </p>
      </div>
    </section>
  );
}

/**
 * Band 5 — Life at Manjurmati (Dark Institutional Feature)
 * Surface: Midnight Ink (#172239) | Reference height: ~812px desktop.
 */
export function SchoolLifeBand() {
  const { heading, paragraphs, links, image } = SCHOOL_CONTENT.schoolLifeFeature;

  return (
    <section
      id="school-life"
      aria-labelledby="school-life-heading"
      className="scroll-mt-[82px] bg-[var(--color-ink)] py-16 text-[var(--color-white)] sm:py-20 lg:scroll-mt-[106px] lg:py-24"
    >
      <div className="mx-auto w-full max-w-[1360px] px-5 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <div className="aspect-square w-full max-w-[600px] overflow-hidden bg-[var(--color-ink)]">
              {/* eslint-disable-next-line @next/next/no-img-element -- Authentic bicycles & courtyard school still */}
              <img
                src={withBasePath(image.src)}
                alt={image.alt}
                width={image.width}
                height={image.height}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <div className="max-w-[520px]">
              <h2
                id="school-life-heading"
                className="font-display text-[40px] font-normal uppercase leading-[1.06] tracking-[0.03em] text-[var(--color-white)] sm:text-[48px] lg:text-[56px]"
              >
                {heading}
              </h2>

              <div className="mt-6 space-y-5 font-ui-sans text-[17px] font-normal leading-[1.52] text-[var(--color-paper)]/90 sm:text-[18px] lg:mt-7 lg:text-[20px] lg:leading-[1.45]">
                {paragraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-6">
                {links.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    className="group inline-flex items-center gap-3 font-ui-sans text-[14px] font-medium uppercase tracking-[0.14em] text-[var(--color-white)] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-white)]"
                  >
                    <CircleArrow direction="right" variant="outline-light" size="sm" />
                    <span>{link.label}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Band 7 — Extra-curricular Three-Column Square Grid
 * Surface: Lab Sage (#E3E6DF) | Implemented cleanly; returns null until verified items exist.
 */
export function ExtraCurricularBand() {
  const { heading, items } = SCHOOL_CONTENT.extraCurricular;
  if (items.length === 0) return null;

  return (
    <section
      id="extra-curricular"
      aria-labelledby="extra-curricular-heading"
      className="bg-[var(--color-lab-sage)] py-16 text-[var(--color-ink)] sm:py-20 lg:py-24"
    >
      <div className="mx-auto w-full max-w-[1360px] px-5 lg:px-10">
        <h2
          id="extra-curricular-heading"
          className="font-display text-[36px] font-normal tracking-[0.02em] text-[var(--color-ink)] lg:text-[48px]"
        >
          {heading}
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-3">
          {items.map((item) => (
            <article key={item.id} className="group flex flex-col">
              <div className="aspect-square w-full overflow-hidden bg-[var(--color-mist)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={withBasePath(item.image.src)}
                  alt={item.image.alt}
                  width={item.image.width}
                  height={item.image.height}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-center"
                />
              </div>
              <h3 className="mt-6 font-display text-[28px] uppercase text-[var(--color-ink)]">
                {item.title}
              </h3>
              <p className="mt-2 font-ui-sans text-[18px] leading-[1.45] text-[var(--color-slate)]">
                {item.caption}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * Band 8 — Alumni Four-Column Square Portrait Grid
 * Surface: White (#FFFFFF) | Implemented cleanly; returns null until consented profiles exist.
 */
export function AlumniVoicesBand() {
  const { heading, items } = SCHOOL_CONTENT.alumniVoices;
  if (items.length === 0) return null;

  return (
    <section
      id="alumni"
      aria-labelledby="alumni-heading"
      className="bg-[var(--color-white)] py-16 text-[var(--color-ink)] sm:py-20 lg:py-24"
    >
      <div className="mx-auto w-full max-w-[1360px] px-5 lg:px-10">
        <h2
          id="alumni-heading"
          className="font-display text-[36px] font-normal tracking-[0.02em] text-[var(--color-ink)] lg:text-[48px]"
        >
          {heading}
        </h2>
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-4">
          {items.map((profile) => (
            <article key={profile.id} className="flex flex-col">
              <div className="aspect-square w-full overflow-hidden bg-[var(--color-mist)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={withBasePath(profile.portrait.src)}
                  alt={profile.portrait.alt}
                  width={profile.portrait.width}
                  height={profile.portrait.height}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <p className="mt-5 font-editorial-serif text-[18px] italic leading-[1.45] text-[var(--color-ink)]">
                “{profile.quote}”
              </p>
              <p className="mt-3 font-ui-sans text-sm font-medium text-[var(--color-ink)]">
                {profile.name}
              </p>
              <p className="font-ui-sans text-xs text-[var(--color-slate)]">
                {profile.cohort}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * Band 9 — Latest News Date-First Horizontal Feed
 * Surface: Paper (#F4F2ED) | Implemented cleanly; returns null until verified notices exist.
 */
export function LatestNewsBand() {
  const { heading, items } = SCHOOL_CONTENT.latestNews;
  if (items.length === 0) return null;

  return (
    <section
      id="news"
      aria-labelledby="news-heading"
      className="bg-[var(--color-paper)] py-16 text-[var(--color-ink)] sm:py-20 lg:py-24"
    >
      <div className="mx-auto w-full max-w-[1360px] px-5 lg:px-10">
        <h2
          id="news-heading"
          className="font-display text-[36px] font-normal tracking-[0.02em] text-[var(--color-ink)] lg:text-[44px]"
        >
          {heading}
        </h2>
        <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3 lg:grid-cols-4">
          {items.map((notice) => (
            <article key={notice.id}>
              {notice.image && (
                <div className="aspect-square w-full overflow-hidden bg-[var(--color-mist)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={withBasePath(notice.image.src)}
                    alt={notice.image.alt}
                    width={notice.image.width}
                    height={notice.image.height}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <p className="mt-4 font-ui-sans text-xs tracking-[0.14em] text-[var(--color-slate)]">
                {notice.dateLabel}
              </p>
              <h3 className="mt-1 font-display text-[22px] leading-snug text-[var(--color-ink)]">
                {notice.title}
              </h3>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
