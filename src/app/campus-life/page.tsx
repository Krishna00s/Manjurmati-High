import type { Metadata } from "next";
import { ExtraCurricularBand } from "@/components/editorial/EditorialBands";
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

const pageData = SCHOOL_CONTENT.pages.campusLife;

export const metadata: Metadata = buildRouteMetadata("campus-life");

export default function CampusLifePage() {
  return (
    <main className="relative bg-[var(--color-paper)] text-[var(--color-ink)]">
      <StructuredData routeKey="campus-life" />
      <SiteHeader />

      <InstitutionalPageHero
        eyebrow={pageData.eyebrow}
        heading={pageData.heroHeading}
        banner={pageData.heroBanner}
      />

      <EditorialIntroduction statement={pageData.introStatement} />

      <SquareFeature
        heading={pageData.communityFeature.heading}
        subheading={pageData.communityFeature.subheading}
        paragraphs={pageData.communityFeature.paragraphs}
        image={pageData.communityFeature.image}
        imagePosition="left"
        surface="white"
      />

      <AsymmetricPhotoFeature
        id="sports"
        heading={pageData.sportsFeature.heading}
        subheading={pageData.sportsFeature.subheading}
        paragraphs={pageData.sportsFeature.paragraphs}
        images={pageData.sportsFeature.images}
        surface="cornflower"
      />

      <SquareFeature
        id="discipline"
        heading={pageData.disciplineFeature.heading}
        subheading={pageData.disciplineFeature.subheading}
        paragraphs={pageData.disciplineFeature.paragraphs}
        image={pageData.disciplineFeature.image}
        imagePosition="left"
        surface="ink"
      />

      <AsymmetricPhotoFeature
        heading={pageData.groundsFeature.heading}
        subheading={pageData.groundsFeature.subheading}
        paragraphs={pageData.groundsFeature.paragraphs}
        images={pageData.groundsFeature.images}
        surface="lab-sage"
        ctaLabel="Visit the Campus"
        ctaHref="/contact"
      />

      {/* Code-ready Extra-curricular band kept unpublished cleanly until verified activities arrive */}
      <ExtraCurricularBand />

      <RelatedPages
        destinations={[
          SCHOOL_CONTENT.relatedDestinations.education,
          SCHOOL_CONTENT.relatedDestinations.balVidyavesham,
          SCHOOL_CONTENT.relatedDestinations.admissions,
        ]}
        surface="paper"
      />

      <InstitutionalPageFooter />
    </main>
  );
}
