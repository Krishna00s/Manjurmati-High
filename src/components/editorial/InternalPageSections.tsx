import Link from "next/link";
import type {
  EditorialImage,
  InstitutionalStatementData,
  RelatedPageDestination,
} from "@/content/school";
import { withBasePath } from "@/lib/site/paths";
import { CircleArrow } from "./CircleArrow";
import { SiteFooter } from "./SiteFooter";

export type EditorialSurface =
  | "paper"
  | "white"
  | "cornflower"
  | "mist"
  | "lab-sage"
  | "ink";

const SURFACE_STYLES: Record<EditorialSurface, string> = {
  paper: "bg-[var(--color-paper)] text-[var(--color-ink)]",
  white: "bg-[var(--color-white)] text-[var(--color-ink)]",
  cornflower: "bg-[var(--color-cornflower)] text-[var(--color-ink)]",
  mist: "bg-[var(--color-mist)] text-[var(--color-ink)]",
  "lab-sage": "bg-[var(--color-lab-sage)] text-[var(--color-ink)]",
  ink: "bg-[var(--color-ink)] text-[var(--color-white)]",
};

/**
 * Shared Internal Page Photographic Banner matching Winchester's mobile (~600–640px)
 * and desktop (720px 2:1) framing, neutral scrims, and bottom-left H1 proportions.
 */
export function InstitutionalPageHero({
  eyebrow,
  heading,
  banner,
}: {
  readonly eyebrow?: string;
  readonly heading: string;
  readonly banner: EditorialImage;
}) {
  return (
    <section
      data-hero-banner
      aria-label={heading}
      className="internal-hero-shell relative flex w-full items-end overflow-hidden bg-[var(--color-ink)]"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={withBasePath(banner.src)}
        alt={banner.alt}
        width={banner.width}
        height={banner.height}
        fetchPriority="high"
        decoding="async"
        className="hero-zoom-active absolute inset-0 h-full w-full object-cover object-center"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, rgba(0, 0, 0, 0.52) 0%, rgba(0, 0, 0, 0.14) 28%, rgba(0, 0, 0, 0) 50%, rgba(0, 0, 0, 0.28) 72%, rgba(0, 0, 0, 0.72) 100%)",
        }}
      />

      <div className="internal-hero-content-safe relative z-10 mx-auto w-full max-w-[1360px] px-5 pt-[206px] pb-8 min-[390px]:pb-9 sm:px-8 sm:pt-[228px] md:pb-14 lg:px-10 lg:pb-24">
        {eyebrow && (
          <p className="font-ui-sans text-[13px] font-medium uppercase tracking-[0.2em] text-[var(--color-white)]/90 sm:text-[15px]">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-2 max-w-[18ch] font-display text-[42px] font-normal uppercase leading-[1.06] tracking-[0.025em] text-[var(--color-white)] [text-shadow:0_2px_18px_rgba(0,0,0,0.45)] min-[390px]:text-[45px] min-[390px]:leading-[1.07] sm:text-[62px] md:text-[78px] lg:text-[90px] xl:text-[100px] xl:leading-[1.08]">
          {heading}
        </h1>
      </div>
    </section>
  );
}

/**
 * Shared Left-Aligned Editorial Serif Opening Statement on Paper (#F4F2ED),
 * reproducing Winchester's internal page intro proportions.
 */
export function EditorialIntroduction({
  statement,
}: {
  readonly statement: string;
}) {
  return (
    <section
      id="main-content"
      tabIndex={-1}
      className="scroll-mt-[82px] bg-[var(--color-paper)] py-14 text-[var(--color-ink)] focus:outline-none sm:py-20 lg:scroll-mt-[106px] lg:py-24"
    >
      <div className="mx-auto w-full max-w-[1360px] px-5 lg:px-10">
        <p className="max-w-[920px] font-editorial-serif text-[25px] font-normal leading-[1.36] tracking-[-0.01em] text-[var(--color-ink)] sm:text-[32px] lg:text-[42px] lg:leading-[1.28]">
          {statement}
        </p>
      </div>
    </section>
  );
}

/**
 * Shared Restrained Editorial Text & Structured Information Band.
 */
export function EditorialTextBlock({
  id,
  heading,
  paragraphs,
  records,
  surface = "white",
}: {
  readonly id?: string;
  readonly heading: string;
  readonly paragraphs?: readonly string[];
  readonly records?: readonly {
    readonly id: string;
    readonly label: string;
    readonly value: string;
    readonly href?: string;
    readonly actionText?: string;
  }[];
  readonly surface?: EditorialSurface;
}) {
  return (
    <section
      id={id}
      className={`scroll-mt-[82px] py-14 sm:py-20 lg:scroll-mt-[106px] lg:py-24 ${SURFACE_STYLES[surface]}`}
    >
      <div className="mx-auto w-full max-w-[1360px] px-5 lg:px-10">
        <div className="max-w-[780px]">
          <h2 className="font-display text-[32px] font-normal uppercase leading-[1.1] tracking-[0.03em] sm:text-[40px] lg:text-[48px]">
            {heading}
          </h2>

          {paragraphs && paragraphs.length > 0 && (
            <div className="mt-6 space-y-5 font-ui-sans text-[17px] leading-[1.52] opacity-90 sm:text-[18px] lg:text-[20px] lg:leading-[1.45]">
              {paragraphs.map((text, idx) => (
                <p key={idx}>{text}</p>
              ))}
            </div>
          )}

          {records && records.length > 0 && (
            <dl className="mt-10 divide-y divide-[var(--color-ink)]/15 border-t border-b border-[var(--color-ink)]/15">
              {records.map((rec) => (
                <div
                  key={rec.id}
                  className="grid grid-cols-1 gap-2 py-6 sm:grid-cols-12 sm:gap-8"
                >
                  <dt className="font-ui-sans text-xs font-medium uppercase tracking-[0.18em] text-[var(--color-slate)] sm:col-span-4 sm:pt-1">
                    {rec.label}
                  </dt>
                  <dd className="font-ui-sans text-[18px] leading-[1.5] text-[var(--color-ink)] sm:col-span-8 lg:text-[20px]">
                    <p>{rec.value}</p>
                    {rec.href && rec.actionText && (
                      <a
                        href={rec.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group mt-4 inline-flex items-center gap-3 text-[15px] font-medium uppercase tracking-[0.14em] text-[var(--color-cobalt)] hover:text-[var(--color-ink)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-cobalt)]"
                      >
                        <CircleArrow
                          direction="right"
                          variant="cobalt"
                          size="sm"
                        />
                        <span>{rec.actionText}</span>
                      </a>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </div>
    </section>
  );
}

/**
 * Shared 1:1 Large Square Photographic Feature + Restrained Editorial Copy.
 */
export function SquareFeature({
  id,
  heading,
  subheading,
  paragraphs,
  image,
  imagePosition = "right",
  surface = "white",
  ctaLabel,
  ctaHref,
}: {
  readonly id?: string;
  readonly heading: string;
  readonly subheading?: string;
  readonly paragraphs: readonly string[];
  readonly image: EditorialImage;
  readonly imagePosition?: "left" | "right";
  readonly surface?: EditorialSurface;
  readonly ctaLabel?: string;
  readonly ctaHref?: string;
}) {
  const isDark = surface === "ink";

  return (
    <section
      id={id}
      className={`scroll-mt-[82px] py-14 sm:py-20 lg:scroll-mt-[106px] lg:py-24 ${SURFACE_STYLES[surface]}`}
    >
      <div className="mx-auto w-full max-w-[1360px] px-5 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div
            className={`lg:col-span-6 ${
              imagePosition === "right" ? "lg:order-2 lg:col-start-7" : ""
            }`}
          >
            <div className="aspect-square w-full max-w-[600px] overflow-hidden bg-[var(--color-mist)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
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

          <div
            className={`lg:col-span-5 ${
              imagePosition === "right" ? "lg:order-1" : "lg:col-start-8"
            }`}
          >
            <div className="max-w-[520px]">
              <h2 className="font-display text-[36px] font-normal uppercase leading-[1.08] tracking-[0.03em] sm:text-[44px] lg:text-[52px]">
                {heading}
              </h2>

              {subheading && (
                <p className="mt-4 font-editorial-serif text-[20px] italic leading-[1.35] opacity-90 sm:text-[23px] lg:text-[25px]">
                  {subheading}
                </p>
              )}

              <div className="mt-6 space-y-5 font-ui-sans text-[17px] leading-[1.52] opacity-90 sm:text-[18px] lg:text-[20px] lg:leading-[1.45]">
                {paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>

              {ctaLabel && ctaHref && (
                <div className="mt-8">
                  <Link
                    href={ctaHref}
                    className={`group inline-flex items-center gap-3 font-ui-sans text-[14px] font-medium uppercase tracking-[0.14em] focus-visible:outline-2 focus-visible:outline-offset-4 ${
                      isDark
                        ? "text-[var(--color-white)] focus-visible:outline-[var(--color-white)]"
                        : "text-[var(--color-ink)] focus-visible:outline-[var(--color-cobalt)]"
                    }`}
                  >
                    <CircleArrow
                      direction="right"
                      variant={isDark ? "outline-light" : "cobalt"}
                      size="sm"
                    />
                    <span>{ctaLabel}</span>
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Shared Staggered Asymmetric Collage Composition mirroring Winchester's History & Div bands.
 */
export function AsymmetricPhotoFeature({
  id,
  heading,
  subheading,
  paragraphs,
  images,
  surface = "cornflower",
  ctaLabel,
  ctaHref,
}: {
  readonly id?: string;
  readonly heading: string;
  readonly subheading?: string;
  readonly paragraphs: readonly string[];
  readonly images: {
    readonly topLeft: EditorialImage;
    readonly topMid: EditorialImage;
    readonly mainSquare: EditorialImage;
  };
  readonly surface?: EditorialSurface;
  readonly ctaLabel?: string;
  readonly ctaHref?: string;
}) {
  return (
    <section
      id={id}
      className={`relative scroll-mt-[82px] overflow-x-clip py-14 sm:py-20 lg:scroll-mt-[106px] lg:py-24 ${SURFACE_STYLES[surface]}`}
    >
      <div className="mx-auto mb-9 w-full max-w-[1360px] px-5 lg:hidden">
        <div className="aspect-square w-full overflow-hidden bg-[var(--color-mist)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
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

      <div className="hidden lg:block">
        <div className="mx-auto grid max-w-[1360px] grid-cols-12 items-start px-10">
          <div className="col-span-4 -ml-10 min-[1360px]:-ml-[max(2.5rem,calc((100vw-1280px)/2))]">
            <div className="w-[300px] xl:w-[360px]">
              <div className="aspect-[4/3] w-full overflow-hidden bg-[var(--color-mist)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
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
                {/* eslint-disable-next-line @next/next/no-img-element */}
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

      <div className="mx-auto w-full max-w-[1360px] px-5 lg:mt-14 lg:px-10">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <div className="max-w-[520px]">
              <h2 className="font-display text-[36px] font-normal uppercase leading-[1.08] tracking-[0.03em] sm:text-[46px] lg:text-[56px]">
                {heading}
              </h2>

              {subheading && (
                <p className="mt-5 font-editorial-serif text-[20px] italic leading-[1.35] sm:text-[23px] lg:text-[25px]">
                  {subheading}
                </p>
              )}

              <div className="mt-6 space-y-5 font-ui-sans text-[17px] leading-[1.52] sm:text-[18px] lg:text-[20px] lg:leading-[1.45]">
                {paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>

              {ctaLabel && ctaHref && (
                <div className="mt-8">
                  <Link
                    href={ctaHref}
                    className="group inline-flex items-center gap-4 font-ui-sans text-[14px] font-medium uppercase tracking-[0.14em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-ink)]"
                  >
                    <CircleArrow direction="right" variant="cobalt" />
                    <span>{ctaLabel}</span>
                  </Link>
                </div>
              )}
            </div>

            <div className="mt-10 grid grid-cols-2 gap-4 lg:hidden">
              <div className="aspect-[4/3] overflow-hidden bg-[var(--color-mist)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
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
                {/* eslint-disable-next-line @next/next/no-img-element */}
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

          <div className="hidden lg:col-span-6 lg:col-start-7 lg:block">
            <div className="relative pt-2 pr-12 pb-6 xl:pr-20">
              <div
                aria-hidden="true"
                className="absolute inset-y-0 right-0 left-1/4 bg-[var(--color-ink)]"
              />
              <div className="relative z-10 aspect-square w-full max-w-[600px] overflow-hidden bg-[var(--color-ink)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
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

export function InstitutionalQuote({
  statement,
  surface = "white",
}: {
  readonly statement: InstitutionalStatementData | null;
  readonly surface?: EditorialSurface;
}) {
  if (!statement) return null;

  return (
    <section
      aria-label="Institutional Statement"
      className={`py-16 sm:py-24 lg:py-28 ${SURFACE_STYLES[surface]}`}
    >
      <div className="mx-auto flex w-full max-w-[1060px] flex-col items-center px-5 text-center lg:px-10">
        <div className="h-[216px] w-[256px] overflow-hidden bg-[var(--color-mist)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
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
        <blockquote className="mt-10 font-editorial-serif text-[28px] leading-[1.3] md:text-[42px] lg:text-[54px] lg:leading-[1.2]">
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
 * Shared 3-Column Square Photographic Navigation Grid (`1` col <1024px -> `3` cols >=1024px).
 */
export function PhotographicGrid({
  id,
  heading,
  items,
  surface = "white",
}: {
  readonly id?: string;
  readonly heading: string;
  readonly items: readonly {
    readonly id: string;
    readonly title: string;
    readonly caption: string;
    readonly href: string;
    readonly actionLabel: string;
    readonly image: EditorialImage;
  }[];
  readonly surface?: EditorialSurface;
}) {
  if (items.length === 0) return null;

  return (
    <section
      id={id}
      className={`scroll-mt-[82px] py-14 sm:py-20 lg:scroll-mt-[106px] lg:py-24 ${SURFACE_STYLES[surface]}`}
    >
      <div className="mx-auto w-full max-w-[1360px] px-5 lg:px-10">
        <h2 className="font-display text-[36px] font-normal tracking-[0.02em] sm:text-[42px] lg:text-[48px]">
          {heading}
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-12 lg:mt-11 lg:grid-cols-3 lg:gap-10">
          {items.map((card) => (
            <article key={card.id} className="group flex h-full flex-col">
              <Link
                href={card.href}
                className="block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-cobalt)]"
              >
                <div className="aspect-square w-full overflow-hidden bg-[var(--color-mist)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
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
                <h3 className="mt-6 font-display text-[25px] font-normal uppercase leading-[1.16] tracking-[0.03em] lg:mt-7 lg:text-[26px] xl:text-[28px]">
                  {card.title}
                </h3>
              </Link>
              <p className="mt-3 max-w-[38ch] font-ui-sans text-[17px] leading-[1.48] text-[var(--color-slate)] sm:text-[18px] lg:text-[20px] lg:leading-[1.42]">
                {card.caption}
              </p>
              <div className="mt-auto pt-6">
                <Link
                  href={card.href}
                  aria-label={`${card.title} — ${card.actionLabel}`}
                  className="inline-flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-cobalt)]"
                >
                  <CircleArrow direction="right" variant="cobalt" />
                  <span className="sr-only">{card.actionLabel}</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/**
 * Shared Related Institutional Destinations Strip matching Winchester internal page closers.
 */
export function RelatedPages({
  heading = "Related Pages",
  destinations,
  surface = "paper",
}: {
  readonly heading?: string;
  readonly destinations: readonly RelatedPageDestination[];
  readonly surface?: EditorialSurface;
}) {
  return (
    <section
      aria-label={heading}
      className={`py-14 sm:py-20 lg:py-24 ${SURFACE_STYLES[surface]}`}
    >
      <div className="mx-auto w-full max-w-[1360px] px-5 lg:px-10">
        <h2 className="font-display text-[32px] font-normal tracking-[0.02em] sm:text-[38px] lg:text-[44px]">
          {heading}
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-10 lg:mt-10 lg:grid-cols-3">
          {destinations.map((dest) => (
            <article key={dest.id} className="group">
              <Link
                href={dest.href}
                className="block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-cobalt)]"
              >
                <div className="aspect-square w-full overflow-hidden bg-[var(--color-mist)]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={withBasePath(dest.image.src)}
                    alt={dest.image.alt}
                    width={dest.image.width}
                    height={dest.image.height}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.025]"
                  />
                </div>
                <p className="mt-5 font-ui-sans text-xs font-medium uppercase tracking-[0.18em] text-[var(--color-slate)]">
                  {dest.eyebrow}
                </p>
                <div className="mt-2 flex items-center justify-between gap-4">
                  <h3 className="font-display text-[26px] font-normal uppercase tracking-[0.03em] text-[var(--color-ink)] transition-colors group-hover:text-[var(--color-cobalt)]">
                    {dest.title}
                  </h3>
                  <CircleArrow direction="right" variant="cobalt" size="sm" />
                </div>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function InstitutionalPageFooter() {
  return <SiteFooter />;
}
