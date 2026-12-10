import type { Metadata } from "next";
import { DiscoveryCarousel } from "@/components/editorial/DiscoveryCarousel";
import {
  AsymmetricPhotoFeature,
  EditorialFacilitiesBand,
  EditorialIntroduction,
  InstitutionalPageFooter,
  InstitutionalPageHero,
  RelatedPages,
  SquareFeature,
} from "@/components/editorial/InternalPageSections";
import { SiteHeader } from "@/components/editorial/SiteHeader";
import { StructuredData } from "@/components/seo/StructuredData";
import { SCHOOL_CONTENT } from "@/content/school";
import { buildRouteMetadata } from "@/lib/seo/config";

const pageData = SCHOOL_CONTENT.pages.education;

export const metadata: Metadata = buildRouteMetadata("education");

export default function EducationPage() {
  return (
    <main className="relative bg-[var(--color-paper)] text-[var(--color-ink)]">
      <StructuredData routeKey="education" />
      <SiteHeader />

      <InstitutionalPageHero
        eyebrow={pageData.eyebrow}
        heading={pageData.heroHeading}
        banner={pageData.heroBanner}
      />

      <EditorialIntroduction statement={pageData.introStatement} />

      <SquareFeature
        id="language-sections"
        heading={pageData.languageFeature.heading}
        subheading={pageData.languageFeature.subheading}
        paragraphs={pageData.languageFeature.paragraphs}
        image={pageData.languageFeature.image}
        imagePosition="left"
        surface="white"
      />

      <EditorialFacilitiesBand
        id="facilities"
        heading={pageData.facilitiesFeature.heading}
        subheading={pageData.facilitiesFeature.subheading}
        items={pageData.facilitiesFeature.items}
        surface="mist"
      />

      <AsymmetricPhotoFeature
        id="practical-inquiry"
        heading={pageData.inquiryFeature.heading}
        subheading={pageData.inquiryFeature.subheading}
        paragraphs={pageData.inquiryFeature.paragraphs}
        images={pageData.inquiryFeature.images}
        surface="cornflower"
        ctaLabel="Life at Manjurmati"
        ctaHref="/campus-life"
      />

      <DiscoveryCarousel id="discovery-archive" />

      <RelatedPages
        destinations={[
          SCHOOL_CONTENT.relatedDestinations.balVidyavesham,
          SCHOOL_CONTENT.relatedDestinations.campusLife,
          SCHOOL_CONTENT.relatedDestinations.admissions,
        ]}
        surface="white"
      />

      <InstitutionalPageFooter />
    </main>
  );
}
