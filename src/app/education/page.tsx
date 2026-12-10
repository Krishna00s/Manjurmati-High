import type { Metadata } from "next";
import { DiscoveryCarousel } from "@/components/editorial/DiscoveryCarousel";
import {
  AsymmetricPhotoFeature,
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
        heading={pageData.classroomFeature.heading}
        subheading={pageData.classroomFeature.subheading}
        paragraphs={pageData.classroomFeature.paragraphs}
        image={pageData.classroomFeature.image}
        imagePosition="left"
        surface="white"
      />

      <AsymmetricPhotoFeature
        id="atal-tinkering-lab"
        heading={pageData.atlFeature.heading}
        subheading={pageData.atlFeature.subheading}
        paragraphs={pageData.atlFeature.paragraphs}
        images={pageData.atlFeature.images}
        surface="cornflower"
        ctaLabel="Admissions Information"
        ctaHref="/admissions"
      />

      <SquareFeature
        heading={pageData.instrumentsFeature.heading}
        paragraphs={pageData.instrumentsFeature.paragraphs}
        image={pageData.instrumentsFeature.image}
        imagePosition="right"
        surface="ink"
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
