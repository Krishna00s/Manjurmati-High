import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static-compatible defaults; final static export or CDN hosting will be
  // decided in Phase 05 once hosting limits and cache rules are verified.
  images: {
    unoptimized: true,
  },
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
    ];
  },
};

export default nextConfig;
