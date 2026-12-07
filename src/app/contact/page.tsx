import type { Metadata } from "next";
import {
  EditorialIntroduction,
  EditorialTextBlock,
  InstitutionalPageFooter,
  InstitutionalPageHero,
  RelatedPages,
} from "@/components/editorial/InternalPageSections";
import { SiteHeader } from "@/components/editorial/SiteHeader";
import { StructuredData } from "@/components/seo/StructuredData";
import { SCHOOL_CONTENT } from "@/content/school";
import { buildRouteMetadata } from "@/lib/seo/config";

const pageData = SCHOOL_CONTENT.pages.contact;

export const metadata: Metadata = buildRouteMetadata("contact");

export default function ContactPage() {
  return (
    <main className="relative bg-[var(--color-paper)] text-[var(--color-ink)]">
      <StructuredData routeKey="contact" />
      <SiteHeader />

      <InstitutionalPageHero
        eyebrow={pageData.eyebrow}
        heading={pageData.heroHeading}
        banner={pageData.heroBanner}
      />

      <EditorialIntroduction statement={pageData.introStatement} />

      <EditorialTextBlock
        id="location-records"
        heading="Contact"
        records={pageData.records}
        surface="white"
      />

      <RelatedPages
        destinations={[
          SCHOOL_CONTENT.relatedDestinations.admissions,
          SCHOOL_CONTENT.relatedDestinations.heritage,
          SCHOOL_CONTENT.relatedDestinations.education,
        ]}
        surface="paper"
      />

      <InstitutionalPageFooter />
    </main>
  );
}
