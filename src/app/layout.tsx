import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SCHOOL_CONTENT } from "@/content/school";
import {
  buildRouteMetadata,
  IS_PRODUCTION_SEO,
  SITE_ORIGIN,
} from "@/lib/seo/config";

import { EditorialMotionObserver } from "@/components/motion/EditorialMotionObserver";
import { EditorialScrollExperiment } from "@/components/motion/EditorialScrollExperiment";
import { withBasePath } from "@/lib/site/paths";

const EDITORIAL_MOTION_BOOTSTRAP = `(function(){try{if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches&&"IntersectionObserver"in window){var r=document.documentElement;r.dataset.editorialMotion="ready";window.setTimeout(function(){if(!window.__editorialMotionBound){delete r.dataset.editorialMotion}},2000)}}catch(e){}})();`;

const cormorantGaramond = localFont({
  src: [
    {
      path: "../fonts/cormorant-garamond-latin-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../fonts/cormorant-garamond-latin-500-normal.woff2",
      weight: "500",
      style: "normal",
    },
  ],
  variable: "--font-display",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

const libreBaskerville = localFont({
  src: [
    {
      path: "../fonts/libre-baskerville-latin-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../fonts/libre-baskerville-latin-400-italic.woff2",
      weight: "400",
      style: "italic",
    },
  ],
  variable: "--font-serif",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

const inter = localFont({
  src: [
    {
      path: "../fonts/inter-latin-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../fonts/inter-latin-500-normal.woff2",
      weight: "500",
      style: "normal",
    },
  ],
  variable: "--font-sans",
  display: "swap",
  adjustFontFallback: "Arial",
});

const homeMetadata = buildRouteMetadata("home");

export const metadata: Metadata = {
  metadataBase: new URL(
    IS_PRODUCTION_SEO ? SITE_ORIGIN : "https://manjurmati-high.vercel.app"
  ),
  ...homeMetadata,
  title: {
    default: "Manjurmati High School, Lohardaga | Since 1971",
    template: `%s | ${SCHOOL_CONTENT.institutionName}, Lohardaga`,
  },
  icons: {
    icon: [
      {
        url: withBasePath("/icon-wheel.svg"),
        type: "image/svg+xml",
      },
    ],
    apple: [
      {
        url: withBasePath("/apple-touch-icon.png"),
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#172239",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${cormorantGaramond.variable} ${libreBaskerville.variable} ${inter.variable}`}
    >
      <body className="min-h-screen bg-[var(--color-paper)] text-[var(--color-ink)] selection:bg-[var(--color-cobalt)] selection:text-[var(--color-white)]">
        <script
          dangerouslySetInnerHTML={{ __html: EDITORIAL_MOTION_BOOTSTRAP }}
        />
        <EditorialMotionObserver />
        <EditorialScrollExperiment />
        <a
          href="#main-content"
          className="sr-only sr-only-focusable text-sm font-medium tracking-wide"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
