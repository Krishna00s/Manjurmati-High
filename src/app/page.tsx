import { EditorialHero } from "@/components/editorial/EditorialHero";
import { EditorialShell } from "@/components/editorial/EditorialShell";
import { SiteHeader } from "@/components/editorial/SiteHeader";
import { StructuredData } from "@/components/seo/StructuredData";
import { buildRouteMetadata } from "@/lib/seo/config";

export const metadata = buildRouteMetadata("home");

/**
 * Editorial-First Homepage Architecture.
 * Preserved CinematicGate / Canvas engine remains decoupled during editorial browsing.
 */
export default function HomePage() {
  return (
    <main className="relative bg-[var(--color-paper)] text-[var(--color-ink)]">
      <StructuredData routeKey="home" />
      <SiteHeader />
      <EditorialHero />
      <EditorialShell />
    </main>
  );
}
