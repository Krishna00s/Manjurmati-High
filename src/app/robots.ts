import type { MetadataRoute } from "next";
import { IS_PRODUCTION_SEO, SITE_ORIGIN } from "@/lib/seo/config";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    ...(IS_PRODUCTION_SEO ? { sitemap: `${SITE_ORIGIN}/sitemap.xml` } : {}),
  };
}
