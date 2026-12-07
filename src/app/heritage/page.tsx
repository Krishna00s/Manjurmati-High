import type { Metadata } from "next";
import {
  AsymmetricPhotoFeature,
  EditorialIntroduction,
  InstitutionalPageFooter,
  InstitutionalPageHero,
  RelatedPages,
  SquareFeature,
} from "@/components/editorial/InternalPageSections";
import { SiteHeader } from "@/components/editorial/SiteHeader";
import { SCHOOL_CONTENT } from "@/content/school";

const pageData = SCHOOL_CONTENT.pages.heritage;

export const metadata: Metadata = {
  title: pageData.title,
  description: pageData.metaDescription,
  openGraph: {
    title: `${pageData.title} | ${SCHOOL_CONTENT.institutionName}`,
    description: pageData.metaDescription,
  },
};

export default function HeritagePage() {
  return (
    <main className="relative bg-[var(--color-paper)] text-[var(--color-ink)]">
      <SiteHeader />

      <InstitutionalPageHero
        eyebrow={pageData.eyebrow}
        heading={pageData.heroHeading}
        banner={pageData.heroBanner}
      />

      <EditorialIntroduction statement={pageData.introStatement} />

      <SquareFeature
        heading={pageData.identityFeature.heading}
        subheading={pageData.identityFeature.subheading}
        paragraphs={pageData.identityFeature.paragraphs}
        image={pageData.identityFeature.image}
        imagePosition="right"
        surface="white"
      />

      <AsymmetricPhotoFeature
        heading={pageData.architectureFeature.heading}
        subheading={pageData.architectureFeature.subheading}
        paragraphs={pageData.architectureFeature.paragraphs}
        images={pageData.architectureFeature.images}
        surface="cornflower"
        ctaLabel="Contact & Visits"
        ctaHref="/contact"
      />

      <RelatedPages
        destinations={[
          SCHOOL_CONTENT.relatedDestinations.education,
          SCHOOL_CONTENT.relatedDestinations.campusLife,
          SCHOOL_CONTENT.relatedDestinations.admissions,
        ]}
        surface="paper"
      />

      <InstitutionalPageFooter />
    </main>
  );
}
