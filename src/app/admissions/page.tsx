import type { Metadata } from "next";
import {
  EditorialIntroduction,
  EditorialTextBlock,
  InstitutionalPageFooter,
  InstitutionalPageHero,
  PhotographicGrid,
  RelatedPages,
} from "@/components/editorial/InternalPageSections";
import { SiteHeader } from "@/components/editorial/SiteHeader";
import { StructuredData } from "@/components/seo/StructuredData";
import { SCHOOL_CONTENT } from "@/content/school";
import { buildRouteMetadata } from "@/lib/seo/config";

const pageData = SCHOOL_CONTENT.pages.admissions;

export const metadata: Metadata = buildRouteMetadata("admissions");

export default function AdmissionsPage() {
  return (
    <main className="relative bg-[var(--color-paper)] text-[var(--color-ink)]">
      <StructuredData routeKey="admissions" />
      <SiteHeader />

      <InstitutionalPageHero
        eyebrow={pageData.eyebrow}
        heading={pageData.heroHeading}
        banner={pageData.heroBanner}
      />

      <EditorialIntroduction statement={pageData.introStatement} />

      <PhotographicGrid
        id="admissions-pathways"
        heading={SCHOOL_CONTENT.admissions.heading}
        items={SCHOOL_CONTENT.admissions.pathways}
        surface="white"
      />

      <EditorialTextBlock
        id="office-guidance"
        heading={pageData.officeGuidance.heading}
        paragraphs={pageData.officeGuidance.paragraphs}
        surface="mist"
      />

      <RelatedPages
        destinations={[
          SCHOOL_CONTENT.relatedDestinations.balVidyavesham,
          SCHOOL_CONTENT.relatedDestinations.education,
          SCHOOL_CONTENT.relatedDestinations.contact,
        ]}
        surface="paper"
      />

      <InstitutionalPageFooter />
    </main>
  );
}
