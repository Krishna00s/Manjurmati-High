import type { Metadata } from "next";
import {
  EditorialIntroduction,
  EditorialTextBlock,
  InstitutionalPageFooter,
  InstitutionalPageHero,
  RelatedPages,
} from "@/components/editorial/InternalPageSections";
import { SiteHeader } from "@/components/editorial/SiteHeader";
import { SCHOOL_CONTENT } from "@/content/school";

const pageData = SCHOOL_CONTENT.pages.contact;

export const metadata: Metadata = {
  title: pageData.title,
  description: pageData.metaDescription,
  openGraph: {
    title: `${pageData.title} | ${SCHOOL_CONTENT.institutionName}`,
    description: pageData.metaDescription,
  },
};

export default function ContactPage() {
  return (
    <main className="relative bg-[var(--color-paper)] text-[var(--color-ink)]">
      <SiteHeader />

      <InstitutionalPageHero
        eyebrow={pageData.eyebrow}
        heading={pageData.heroHeading}
        banner={pageData.heroBanner}
      />

      <EditorialIntroduction statement={pageData.introStatement} />

      <EditorialTextBlock
        id="location-records"
        heading="Campus Location and Enquiries"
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
