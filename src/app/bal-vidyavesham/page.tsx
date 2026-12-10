import type { Metadata } from "next";
import Link from "next/link";
import { CircleArrow } from "@/components/editorial/CircleArrow";
import {
  EditorialIntroduction,
  InstitutionalPageFooter,
  InstitutionalPageHero,
  LandscapeEditorialFeature,
  PrincipalLeadershipSection,
  SquareFeature,
} from "@/components/editorial/InternalPageSections";
import { SiteHeader } from "@/components/editorial/SiteHeader";
import { StructuredData } from "@/components/seo/StructuredData";
import { SCHOOL_CONTENT } from "@/content/school";
import { buildRouteMetadata } from "@/lib/seo/config";

const pageData = SCHOOL_CONTENT.pages.balVidyavesham;

export const metadata: Metadata = buildRouteMetadata("bal-vidyavesham");

export default function BalVidyaveshamPage() {
  return (
    <main className="relative bg-[var(--color-paper)] text-[var(--color-ink)]">
      <StructuredData routeKey="bal-vidyavesham" />
      <SiteHeader />

      {/* Section 01 — Hero */}
      <InstitutionalPageHero
        heading={pageData.heroHeading}
        subtitle={pageData.heroSubtitle}
        banner={pageData.heroBanner}
      />

      {/* Section 02 — Introduction */}
      <EditorialIntroduction wideParagraphs={pageData.introParagraphs} />

      {/* Section 03 — The Early Years */}
      <LandscapeEditorialFeature
        id="early-years"
        heading={pageData.earlyYears.heading}
        paragraphs={pageData.earlyYears.paragraphs}
        primaryImage={pageData.earlyYears.primaryImage}
        primaryCaption={pageData.earlyYears.primaryCaption}
        secondaryImage={pageData.earlyYears.secondaryImage}
        secondaryCaption={pageData.earlyYears.secondaryCaption}
        surface="white"
      />

      {/* Section 04 — Life at Bal Vidyavesham */}
      <LandscapeEditorialFeature
        id="life-at-bal-vidyavesham"
        heading={pageData.schoolLife.heading}
        primaryImage={pageData.schoolLife.primaryImage}
        primaryCaption={pageData.schoolLife.primaryCaption}
        secondaryImage={pageData.schoolLife.secondaryImage}
        secondaryCaption={pageData.schoolLife.secondaryCaption}
        surface="mist"
      />

      {/* Section 05 — From the Principal (Principal, Bal Vidyavesham) */}
      <PrincipalLeadershipSection
        id="principal"
        heading={pageData.principal.heading}
        designation={pageData.principal.role}
        portrait={pageData.principal.portrait}
        aspectClass={pageData.principal.aspectClass}
        imagePosition="left"
        surface="white"
      />

      {/* Section 06 — The Years Ahead (Continuing at Manjurmati High School) */}
      <SquareFeature
        id="years-ahead"
        heading={pageData.yearsAhead.heading}
        paragraphs={pageData.yearsAhead.paragraphs}
        image={pageData.yearsAhead.image}
        imagePosition="right"
        surface="cornflower"
        ctaLabel={pageData.yearsAhead.ctaLabel}
        ctaHref={pageData.yearsAhead.ctaHref}
      />

      {/* Section 07 — Admissions / Joining Bal Vidyavesham */}
      <section
        id="joining-bal-vidyavesham"
        aria-labelledby="joining-bal-vidyavesham-heading"
        className="scroll-mt-[82px] bg-[var(--color-paper)] py-16 text-[var(--color-ink)] sm:py-20 lg:scroll-mt-[106px] lg:py-24"
      >
        <div className="mx-auto w-full max-w-[1360px] px-5 lg:px-10">
          <div className="max-w-[780px]">
            <h2
              id="joining-bal-vidyavesham-heading"
              data-editorial-reveal="heading"
              className="font-display text-[32px] font-normal uppercase leading-[1.1] tracking-[0.03em] sm:text-[40px] lg:text-[48px]"
            >
              {pageData.joining.heading}
            </h2>

            <div
              data-editorial-reveal="block"
              data-reveal-delay="1"
              className="mt-6 space-y-5 font-ui-sans text-[17px] leading-[1.52] opacity-90 sm:text-[18px] lg:text-[20px] lg:leading-[1.45]"
            >
              {pageData.joining.paragraphs.map((text, idx) => (
                <p key={idx}>{text}</p>
              ))}
            </div>

            <div
              data-editorial-reveal="caption"
              data-reveal-delay="2"
              className="mt-8 flex flex-wrap items-center gap-6"
            >
              {pageData.joining.links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="group inline-flex items-center gap-3 font-ui-sans text-[14px] font-medium uppercase tracking-[0.14em] text-[var(--color-ink)] transition-colors hover:text-[var(--color-cobalt)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-cobalt)]"
                >
                  <CircleArrow
                    direction="right"
                    variant="cobalt"
                    size="sm"
                  />
                  <span>{link.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 08 — Institutional Footer */}
      <InstitutionalPageFooter />
    </main>
  );
}
