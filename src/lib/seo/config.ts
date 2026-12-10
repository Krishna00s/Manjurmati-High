import type { Metadata } from "next";
import { SCHOOL_CONTENT } from "@/content/school";
import { withBasePath } from "@/lib/site/paths";

export type SiteMode = "presentation" | "production";

export type RouteKey =
  | "home"
  | "bal-vidyavesham"
  | "heritage"
  | "education"
  | "campus-life"
  | "admissions"
  | "contact";

const isGitHubPages = process.env.GITHUB_PAGES === "true";

/**
 * Dual SEO deployment mode:
 * - "presentation" (default): enforces noindex/nofollow across meta/headers and keeps sitemaps inactive.
 * - "production": enabled locally (and at official public launch) with canonical URLs, indexable robots, and XML sitemap.
 * GitHub Pages builds remain locked to "presentation" until an official production domain cutover.
 */
export const SITE_MODE: SiteMode =
  process.env.SITE_MODE === "production" && !isGitHubPages
    ? "production"
    : "presentation";

export const IS_PRODUCTION_SEO = SITE_MODE === "production";

export const SITE_ORIGIN = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || "https://manjurmatihighschool.com"
).replace(/\/+$/, "");

export const CURATED_LAST_MODIFIED = "2026-12-08T00:00:00.000Z";

export interface RouteSeoEntry {
  readonly key: RouteKey;
  readonly path: string;
  readonly breadcrumbName: string;
  readonly titleAbsolute?: string;
  readonly titleSegment?: string;
  readonly description: string;
  readonly ogImage: string;
  readonly ogWidth: number;
  readonly ogHeight: number;
  readonly ogAlt: string;
}

export const ROUTE_SEO: Record<RouteKey, RouteSeoEntry> = {
  home: {
    key: "home",
    path: "/",
    breadcrumbName: "Home",
    titleAbsolute: "Manjurmati High School, Lohardaga | Since 1971",
    description:
      "Manjurmati High School at Mahadev Ashram, Lohardaga, established 17 January 1971. Co-educational high school with classrooms and an Atal Tinkering Lab.",
    ogImage: "/media/stills/entrance-gate.webp",
    ogWidth: 1920,
    ogHeight: 1080,
    ogAlt:
      "Main cobalt blue and brass entrance gate of Manjurmati High School at Mahadev Ashram, Lohardaga",
  },
  "bal-vidyavesham": {
    key: "bal-vidyavesham",
    path: "/bal-vidyavesham",
    breadcrumbName: "Bal Vidyavesham",
    titleAbsolute:
      "Bal Vidyavesham | Junior School of Manjurmati High School, Lohardaga",
    description:
      "Bal Vidyavesham is the English-medium junior section of Manjurmati High School at Mahadev Ashram, Lohardaga, educating pupils from Nursery to Class V.",
    ogImage: "/media/editorial/balvid-veranda.webp",
    ogWidth: 1024,
    ogHeight: 437,
    ogAlt:
      "Shaded veranda walkway and blooming coral blossoms across the Bal Vidyavesham courtyard",
  },
  heritage: {
    key: "heritage",
    path: "/heritage",
    breadcrumbName: "History",
    titleSegment: "History & Heritage",
    description:
      "Founded on 17 January 1971 at Mahadev Ashram, Lohardaga, Manjurmati High School grew around quiet shared courtyards and multi-generational community roots.",
    ogImage: "/media/editorial/banner-heritage.webp",
    ogWidth: 1600,
    ogHeight: 800,
    ogAlt:
      "Central courtyard walkway flanked by two-storey academic wings at Manjurmati High School, Mahadev Ashram",
  },
  education: {
    key: "education",
    path: "/education",
    breadcrumbName: "Education",
    titleAbsolute: "A Manjurmati Education | Manjurmati High School, Lohardaga",
    description:
      "Separate Hindi and English sections alongside the Science Laboratory, Computer Laboratory, Atal Tinkering Lab, Library, and Auditorium at Manjurmati High School, Lohardaga.",
    ogImage: "/media/editorial/banner-education.webp",
    ogWidth: 1600,
    ogHeight: 800,
    ogAlt:
      "Classroom and laboratory interior with wall charts and apparatus tables at Manjurmati High School, Lohardaga",
  },
  "campus-life": {
    key: "campus-life",
    path: "/campus-life",
    breadcrumbName: "Campus Life",
    titleSegment: "Life at Manjurmati",
    description:
      "School life at Manjurmati High School in Mahadev Ashram, Lohardaga — morning assemblies, annual sports including Kabaddi and Kho-Kho, institutional discipline, and daily campus life.",
    ogImage: "/media/editorial/banner-campus-life.webp",
    ogWidth: 1600,
    ogHeight: 800,
    ogAlt:
      "Manjurmati High School students arriving across the main courtyard before morning assembly",
  },
  admissions: {
    key: "admissions",
    path: "/admissions",
    breadcrumbName: "Admissions",
    titleSegment: "Admissions",
    description:
      "Admissions guidance for English-medium classes at Bal Vidyavesham (Nursery to Class V) and separate Hindi and English sections at Manjurmati High School (Classes VI to X).",
    ogImage: "/media/editorial/banner-admissions.webp",
    ogWidth: 1600,
    ogHeight: 800,
    ogAlt:
      "Open cobalt blue main entrance gates looking into the school courtyard",
  },
  contact: {
    key: "contact",
    path: "/contact",
    breadcrumbName: "Contact & Visits",
    titleSegment: "Contact & Visits",
    description:
      "Location, directions to Mahadev Ashram in Lohardaga, Jharkhand, and in-person school office visit guidance for Manjurmati High School.",
    ogImage: "/media/editorial/banner-contact.webp",
    ogWidth: 1600,
    ogHeight: 800,
    ogAlt: "Ground-floor cobalt-pillared academic veranda corridor",
  },
};

export function getCanonicalUrl(routePath: string): string {
  return routePath === "/" ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${routePath}`;
}

export function getRobotsMetadata(): NonNullable<Metadata["robots"]> {
  if (IS_PRODUCTION_SEO) {
    return {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    };
  }
  return {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  };
}

export function buildRouteMetadata(key: RouteKey): Metadata {
  const entry = ROUTE_SEO[key];
  const resolvedTitle =
    entry.titleAbsolute ??
    `${entry.titleSegment} | ${SCHOOL_CONTENT.institutionName}, Lohardaga`;
  const ogImageUrl = IS_PRODUCTION_SEO
    ? `${SITE_ORIGIN}${entry.ogImage}`
    : withBasePath(entry.ogImage);

  return {
    title: entry.titleAbsolute
      ? { absolute: entry.titleAbsolute }
      : entry.titleSegment,
    description: entry.description,
    ...(IS_PRODUCTION_SEO
      ? { alternates: { canonical: getCanonicalUrl(entry.path) } }
      : {}),
    openGraph: {
      type: "website",
      locale: "en_IN",
      siteName: SCHOOL_CONTENT.institutionName,
      title: resolvedTitle,
      description: entry.description,
      ...(IS_PRODUCTION_SEO ? { url: getCanonicalUrl(entry.path) } : {}),
      images: [
        {
          url: ogImageUrl,
          width: entry.ogWidth,
          height: entry.ogHeight,
          alt: entry.ogAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: resolvedTitle,
      description: entry.description,
      images: [ogImageUrl],
    },
    robots: getRobotsMetadata(),
  };
}
