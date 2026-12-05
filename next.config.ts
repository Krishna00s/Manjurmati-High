import type { NextConfig } from "next";

const isGitHubPages = process.env.GITHUB_PAGES === "true";
const basePath = isGitHubPages ? "/Manjurmati-High" : "";

const nextConfig: NextConfig = {
  // Environment-dependent deployment target:
  // - GITHUB_PAGES=true exports a static site into out/ under /Manjurmati-High
  // - Unset uses standard Next.js output cleanly for local dev and Vercel
  ...(isGitHubPages
    ? {
        output: "export" as const,
        basePath,
        trailingSlash: true,
      }
    : {}),
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  images: {
    unoptimized: true,
  },
  ...(!isGitHubPages
    ? {
        async headers() {
          return [
            {
              source: "/media/cinematic/:path*",
              headers: [
                {
                  key: "Cache-Control",
                  value: "public, max-age=31536000, immutable",
                },
              ],
            },
            {
              source: "/media/cinematic-video/:path*.mp4",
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
