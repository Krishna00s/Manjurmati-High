import Link from "next/link";
import { SCHOOL_CONTENT, type InstitutionalStatementData } from "@/content/school";
import { withBasePath } from "@/lib/site/paths";
import { CircleArrow } from "./CircleArrow";
import { EditorialPicture } from "./EditorialPicture";
import {
  AsymmetricPhotoFeature,
  PhotographicGrid,
  PrincipalLeadershipSection,
} from "./InternalPageSections";

/**
 * Band 1 — Institutional Introduction
 * Surface: Paper (#F4F2ED) | Wide left-aligned editorial serif composition.
 */
export function IntroductionBand() {
  return (
    <section
      id="main-content"
      tabIndex={-1}
      aria-label="Institutional Introduction"
      className="intro-section-shell scroll-mt-[82px] bg-[var(--color-paper)] text-[var(--color-ink)] focus:outline-none lg:scroll-mt-[106px]"
    >
      <div
        id="introduction"
        className="intro-container scroll-mt-[106px]"
      >
        <div className="intro-text-stack text-left">
          {SCHOOL_CONTENT.introduction.paragraphs.map((paragraph, idx) => (
            <p
              key={idx}
              data-editorial-reveal="block"
              data-reveal-delay={idx > 0 ? String(Math.min(idx, 2)) : undefined}
              className="intro-serif-copy font-editorial-serif font-normal text-[var(--color-ink)]"
            >
              {paragraph}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * Band 2 — Joining Manjurmati Three-Column Square Photographic Navigation
 * Shared component backed cleanly by PhotographicGrid.
 */
export function AdmissionsBand() {
  return (
    <PhotographicGrid
      id="admissions"
      heading={SCHOOL_CONTENT.joiningPathways.heading}
      items={SCHOOL_CONTENT.joiningPathways.cards}
      surface="white"
    />
  );
}

/**
 * Band 3 — A Manjurmati Education (Signature Asymmetric Collage Feature)
 * Shared component backed cleanly by AsymmetricPhotoFeature.
 */
export function EducationBand() {
  const f = SCHOOL_CONTENT.educationFeature;
  return (
    <AsymmetricPhotoFeature
      id="education"
      heading={f.heading}
      subheading={f.subheading}
      paragraphs={f.paragraphs}
      images={f.images}
      surface="cornflower"
      ctaLabel={f.ctaLabel}
      ctaHref={f.ctaHref}
    />
  );
}

/**
 * Band 4 — From the Principal (Manjurmati High School Institutional Leadership)
 * Surface: White (#FFFFFF), placed cleanly between A Manjurmati Education and Life at Manjurmati.
 */
export function QuoteSpotlightBand() {
  const principal: InstitutionalStatementData | null =
    SCHOOL_CONTENT.institutionalStatement;
  if (!principal) return null;

  return (
    <PrincipalLeadershipSection
      id="principal"
      heading={principal.heading ?? "From the Principal"}
      designation={principal.role}
      portrait={principal.portrait}
      quote={principal.quote}
      attribution={principal.attribution}
      imagePosition="left"
      aspectClass={principal.aspectClass ?? "aspect-[16/10]"}
      surface="white"
    />
  );
}

/**
 * Band 5 — Life at Manjurmati (Dark Institutional Feature)
 * Surface: Midnight Ink (#172239).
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
          <div className="lg:col-span-6" data-editorial-reveal="photo">
            <div className="aspect-square w-full max-w-[600px] overflow-hidden bg-[var(--color-ink)]">
              <EditorialPicture
                image={image}
                sizes="(min-width: 1024px) 600px, 94vw"
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>

          <div className="lg:col-span-5 lg:col-start-8">
            <div className="max-w-[520px]">
              <h2
                id="school-life-heading"
                data-editorial-reveal="heading"
                className="font-display text-[40px] font-normal uppercase leading-[1.06] tracking-[0.03em] text-[var(--color-white)] sm:text-[48px] lg:text-[56px]"
              >
                {heading}
              </h2>

              <div
                data-editorial-reveal="block"
                data-reveal-delay="1"
                className="mt-6 space-y-5 font-ui-sans text-[17px] font-normal leading-[1.52] text-[var(--color-paper)]/90 sm:text-[18px] lg:mt-7 lg:text-[20px] lg:leading-[1.45]"
              >
                {paragraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              <div
                data-editorial-reveal="caption"
                data-reveal-delay="2"
                className="mt-8 flex flex-wrap items-center gap-6"
              >
                {links.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    className="group inline-flex items-center gap-3 font-ui-sans text-[14px] font-medium uppercase tracking-[0.14em] text-[var(--color-white)] transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-white)]"
                  >
                    <CircleArrow
                      direction="right"
                      variant="outline-light"
                      size="sm"
                    />
                    <span>{link.label}</span>
                  </Link>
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
          data-editorial-reveal="heading"
          className="font-display text-[36px] font-normal tracking-[0.02em] text-[var(--color-ink)] lg:text-[48px]"
        >
          {heading}
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-3">
          {items.map((item, idx) => (
            <article
              key={item.id}
              data-editorial-reveal="block"
              data-reveal-delay={idx > 0 ? String(Math.min(idx, 2)) : undefined}
              className="group flex flex-col"
            >
              <div className="aspect-square w-full overflow-hidden bg-[var(--color-mist)]">
                <EditorialPicture
                  image={item.image}
                  sizes="(min-width: 1024px) 410px, 94vw"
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
 * Band 8 — Where Learn to Rise Leads (Four-Column Editorial Alumni Composition)
 * Surface: White (#FFFFFF), placed after Learning through Discovery and before footer / news.
 * Gives all four former students equal editorial weight on desktop (4 cols), tablet (2 cols),
 * and mobile (1 col), with neutral institutional portrait plates until genuine portraits arrive.
 */
export function AlumniVoicesBand() {
  const { heading, items } = SCHOOL_CONTENT.alumniVoices;
  if (items.length === 0) return null;

  return (
    <section
      id="alumni"
      aria-labelledby="alumni-heading"
      className="scroll-mt-[82px] bg-[var(--color-white)] py-16 text-[var(--color-ink)] sm:py-20 lg:scroll-mt-[106px] lg:py-24"
    >
      <div className="mx-auto w-full max-w-[1360px] px-5 lg:px-10">
        <h2
          id="alumni-heading"
          data-editorial-reveal="heading"
          className="font-display text-[36px] font-normal tracking-[0.02em] text-[var(--color-ink)] sm:text-[42px] lg:text-[48px]"
        >
          {heading}
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-x-8 gap-y-14 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4 lg:gap-x-9">
          {items.map((profile, idx) => (
            <article
              key={profile.id}
              data-editorial-reveal="block"
              data-reveal-delay={idx > 0 ? String(Math.min(idx, 3)) : undefined}
              className="flex h-full flex-col"
            >
              {profile.portrait ? (
                <div className="aspect-square w-full overflow-hidden bg-[var(--color-mist)]">
                  <EditorialPicture
                    image={profile.portrait}
                    sizes="(min-width: 1024px) 310px, (min-width: 640px) 46vw, 94vw"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              ) : (
                <div
                  aria-hidden="true"
                  className="flex aspect-square w-full items-center justify-center border border-[var(--color-ink)]/10 bg-[var(--color-paper)]"
                >
                  <picture>
                    <source
                      srcSet={withBasePath(
                        "/media/editorial/crest/manjurmati-crest-ink.avif"
                      )}
                      type="image/avif"
                    />
                    <img
                      src={withBasePath(
                        "/media/editorial/crest/manjurmati-crest-ink.webp"
                      )}
                      alt=""
                      width={104}
                      height={104}
                      loading="lazy"
                      decoding="async"
                      className="h-24 w-24 select-none object-contain opacity-[0.14]"
                    />
                  </picture>
                </div>
              )}

              <h3 className="mt-6 font-display text-[24px] font-normal uppercase leading-[1.16] tracking-[0.03em] text-[var(--color-ink)] lg:mt-7 lg:text-[26px]">
                {profile.name}
              </h3>

              <p className="mt-2 font-ui-sans text-[12px] font-medium uppercase leading-[1.45] tracking-[0.16em] text-[var(--color-cobalt)]">
                {profile.designation}
              </p>

              {profile.batchYear && (
                <p className="mt-1 font-ui-sans text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--color-slate)]">
                  Batch of {profile.batchYear}
                </p>
              )}

              <p className="mt-4 font-editorial-serif text-[16px] font-normal leading-[1.6] text-[var(--color-ink)]/88">
                {profile.story}
              </p>

              {profile.href && (
                <div className="mt-auto pt-6">
                  <Link
                    href={profile.href}
                    aria-label={`${profile.name} — Read More`}
                    className="group inline-flex items-center gap-3 font-ui-sans text-[13px] font-medium uppercase tracking-[0.16em] text-[var(--color-ink)] transition-colors hover:text-[var(--color-cobalt)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-cobalt)]"
                  >
                    <CircleArrow
                      direction="right"
                      variant="cobalt"
                      size="sm"
                    />
                    <span>Read More</span>
                  </Link>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * Band 9 — Latest News Date-First Horizontal Feed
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
                  <EditorialPicture
                    image={notice.image}
                    sizes="(min-width: 1024px) 300px, 94vw"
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
