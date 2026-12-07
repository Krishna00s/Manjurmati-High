import Link from "next/link";
import { CircleArrow } from "@/components/editorial/CircleArrow";
import { SiteFooter } from "@/components/editorial/SiteFooter";
import { SiteHeader } from "@/components/editorial/SiteHeader";

export default function NotFoundPage() {
  return (
    <main className="relative bg-[var(--color-paper)] text-[var(--color-ink)]">
      <SiteHeader />

      <section
        data-hero-banner
        aria-label="Page not found"
        className="flex min-h-[520px] items-end bg-[var(--color-ink)] px-5 pt-[220px] pb-16 text-[var(--color-white)] lg:h-[600px] lg:px-10"
      >
        <div className="mx-auto w-full max-w-[1360px]">
          <p className="font-display text-sm uppercase tracking-[0.2em] text-[var(--color-paper)]/80">
            404
          </p>
          <h1 className="mt-2 font-display text-[clamp(2.5rem,7.8vw,4.5rem)] font-normal uppercase leading-[1.06] tracking-[0.03em] xl:text-[100px]">
            Page Not Found
          </h1>
        </div>
      </section>

      <section
        id="main-content"
        className="bg-[var(--color-paper)] py-20 text-[var(--color-ink)] lg:py-28"
      >
        <div className="mx-auto w-full max-w-[1360px] px-5 lg:px-10">
          <p className="max-w-[780px] font-editorial-serif text-[26px] leading-[1.4] sm:text-[34px]">
            The requested address does not match a page on the Manjurmati High
            School website.
          </p>
          <div className="mt-8">
            <Link
              href="/"
              className="group inline-flex items-center gap-4 font-ui-sans text-[14px] font-medium uppercase tracking-[0.14em] text-[var(--color-ink)]"
            >
              <CircleArrow direction="right" variant="cobalt" />
              <span>Return to Home</span>
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  );
}
