import {
  getCanonicalUrl,
  IS_PRODUCTION_SEO,
  ROUTE_SEO,
  SITE_ORIGIN,
  type RouteKey,
} from "@/lib/seo/config";

export function StructuredData({ routeKey }: { readonly routeKey: RouteKey }) {
  const entry = ROUTE_SEO[routeKey];
  const pageTitle =
    entry.titleAbsolute ??
    `${entry.titleSegment} | Manjurmati High School, Lohardaga`;
  const entityOrigin = IS_PRODUCTION_SEO
    ? SITE_ORIGIN
    : "https://manjurmati-high.vercel.app";
  const pageUrl =
    entry.path === "/" ? `${entityOrigin}/` : `${entityOrigin}${entry.path}`;

  const schoolNode: Record<string, unknown> = {
    "@type": "School",
    "@id": `${entityOrigin}/#school`,
    name: "Manjurmati High School",
    alternateName: "मंजूरमती उच्च विद्यालय, लोहरदगा",
    foundingDate: "1971-01-17",
    address: {
      "@type": "PostalAddress",
      streetAddress: "Mahadev Ashram",
      addressLocality: "Lohardaga",
      addressRegion: "JH",
      addressCountry: "IN",
    },
    ...(IS_PRODUCTION_SEO ? { url: `${entityOrigin}/` } : {}),
  };

  const websiteNode: Record<string, unknown> = {
    "@type": "WebSite",
    "@id": `${entityOrigin}/#website`,
    name: "Manjurmati High School",
    inLanguage: "en-IN",
    publisher: { "@id": `${entityOrigin}/#school` },
    ...(IS_PRODUCTION_SEO ? { url: `${entityOrigin}/` } : {}),
  };

  const webPageNode: Record<string, unknown> = {
    "@type": "WebPage",
    "@id": `${pageUrl}#webpage`,
    url: IS_PRODUCTION_SEO ? getCanonicalUrl(entry.path) : pageUrl,
    name: pageTitle,
    description: entry.description,
    inLanguage: "en-IN",
    isPartOf: { "@id": `${entityOrigin}/#website` },
    about: { "@id": `${entityOrigin}/#school` },
  };

  const graph: Record<string, unknown>[] = [schoolNode, websiteNode, webPageNode];

  if (routeKey !== "home") {
    graph.push({
      "@type": "BreadcrumbList",
      "@id": `${pageUrl}#breadcrumb`,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: `${entityOrigin}/`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: entry.breadcrumbName,
          item: pageUrl,
        },
      ],
    });
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": graph,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  );
}
