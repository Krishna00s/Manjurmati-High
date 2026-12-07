import {
  AdmissionsBand,
  AlumniVoicesBand,
  EducationBand,
  ExtraCurricularBand,
  IntroductionBand,
  LatestNewsBand,
  QuoteSpotlightBand,
  SchoolLifeBand,
} from "./EditorialBands";
import { DiscoveryCarousel } from "./DiscoveryCarousel";
import { SiteFooter } from "./SiteFooter";

/**
 * Composes Bands 1–10 in strict Winchester architectural alternation.
 * Content-gated sections (Band 4, 7, 8, 9) are mounted modularly and stay hidden
 * cleanly until verified owner copy and consented photography exist.
 */
export function EditorialShell() {
  return (
    <>
      <IntroductionBand />
      <AdmissionsBand />
      <EducationBand />
      <QuoteSpotlightBand />
      <SchoolLifeBand />
      <DiscoveryCarousel />
      <ExtraCurricularBand />
      <AlumniVoicesBand />
      <LatestNewsBand />
      <SiteFooter />
    </>
  );
}
