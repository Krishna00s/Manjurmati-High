import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SCHOOL_CONTENT } from "@/content/school";

const cormorantGaramond = localFont({
  src: [
    {
      path: "../fonts/cormorant-garamond-latin-300-normal.woff2",
      weight: "300",
      style: "normal",
    },
    {
      path: "../fonts/cormorant-garamond-latin-400-normal.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "../fonts/cormorant-garamond-latin-400-italic.woff2",
      weight: "400",
      style: "italic",
    },
    {
      path: "../fonts/cormorant-garamond-latin-500-normal.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "../fonts/cormorant-garamond-latin-600-normal.woff2",
      weight: "600",
      style: "normal",
    },
  ],
  variable: "--font-display",
  display: "swap",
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
    {
      path: "../fonts/libre-baskerville-latin-700-normal.woff2",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-serif",
  display: "swap",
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
    {
      path: "../fonts/inter-latin-600-normal.woff2",
      weight: "600",
      style: "normal",
    },
  ],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: SCHOOL_CONTENT.institutionName,
    template: `%s | ${SCHOOL_CONTENT.institutionName}`,
  },
  description: SCHOOL_CONTENT.metaDescription,
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: SCHOOL_CONTENT.institutionName,
    title: SCHOOL_CONTENT.institutionName,
    description: SCHOOL_CONTENT.metaDescription,
  },
  // Staging indexing guard remains active until public launch authorization.
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
  icons: {
    icon: "data:,",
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
      className={`${cormorantGaramond.variable} ${libreBaskerville.variable} ${inter.variable}`}
    >
      <body className="min-h-screen bg-[var(--color-paper)] text-[var(--color-ink)] selection:bg-[var(--color-cobalt)] selection:text-[var(--color-white)]">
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
