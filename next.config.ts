import type { NextConfig } from "next";

const isGitHubPages = process.env.GITHUB_PAGES === "true";
const isEditorialOnly = process.env.EDITORIAL_ONLY_DEPLOY !== "false";
const basePath = isGitHubPages ? "/Manjurmati-High" : "";

const nextConfig: NextConfig = {
  // Environment-dependent deployment target:
  // - GITHUB_PAGES=true exports a static site into out/ under /Manjurmati-High
  // - EDITORIAL_ONLY_DEPLOY!=false excludes public/media/cinematic from deployment tracing
  // - Unset uses standard Next.js App Router build cleanly for local dev and Vercel
  ...(isGitHubPages
    ? {
        output: "export" as const,
        basePath,
        trailingSlash: true,
      }
    : {}),
  ...(isEditorialOnly
    ? {
        outputFileTracingExcludes: {
          "/**/*": ["./public/media/cinematic/**/*", "public/media/cinematic/**/*"],
        },
      }
    : {}),
  ...(process.env.NEXT_DIST_DIR ? { distDir: process.env.NEXT_DIST_DIR } : {}),
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  experimental: {
    inlineCss: true,
  },
  images: {
    unoptimized: true,
  },
  ...(!isGitHubPages
    ? {
        async headers() {
          return [
            {
              source: "/media/editorial/:path*",
              headers: [
                {
                  key: "Cache-Control",
                  value: "public, max-age=2592000, stale-while-revalidate=86400",
                },
              ],
            },
            {
              source: "/media/stills/:path*",
              headers: [
                {
                  key: "Cache-Control",
                  value: "public, max-age=2592000, stale-while-revalidate=86400",
                },
              ],
            },
            {
              source: "/media/cinematic/:path*",
              headers: [
                {
                  key: "Cache-Control",
                  value: "public, max-age=31536000, immutable",
                },
              ],
            },
          ];
        },
      }
    : {}),
};

export default nextConfig;
