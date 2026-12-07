import { EditorialHero } from "@/components/editorial/EditorialHero";
import { EditorialShell } from "@/components/editorial/EditorialShell";
import { SiteHeader } from "@/components/editorial/SiteHeader";

/**
 * Run 1 Editorial-First Homepage Architecture.
 * Preserved CinematicGate / Canvas engine is intentionally decoupled during Run 1
 * so zero cinematic scripts, manifests, or frames load during editorial browsing.
 */
export default function HomePage() {
  return (
    <main className="relative bg-[var(--color-paper)] text-[var(--color-ink)]">
      <SiteHeader />
      <EditorialHero />
      <EditorialShell />
    </main>
  );
}
