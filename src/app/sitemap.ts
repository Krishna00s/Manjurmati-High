import type { MetadataRoute } from "next";
import {
  CURATED_LAST_MODIFIED,
  getCanonicalUrl,
  IS_PRODUCTION_SEO,
  ROUTE_SEO,
} from "@/lib/seo/config";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  if (!IS_PRODUCTION_SEO) {
    return [];
  }

  return Object.values(ROUTE_SEO).map((entry) => ({
    url: getCanonicalUrl(entry.path),
    lastModified: new Date(CURATED_LAST_MODIFIED),
    changeFrequency: entry.key === "home" ? "monthly" : "yearly",
    priority: entry.key === "home" ? 1 : 0.8,
  }));
}
