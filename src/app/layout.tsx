import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter, Libre_Baskerville } from "next/font/google";
import "./globals.css";
import { SCHOOL_CONTENT } from "@/content/school";

const cormorantGaramond = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const libreBaskerville = Libre_Baskerville({
  subsets: ["latin"],
  weight: ["400", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: SCHOOL_CONTENT.institutionName,
  description: SCHOOL_CONTENT.metaDescription,
  // Temporary preview guard while hosted prior to public launch.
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
          href="#introduction"
          className="sr-only sr-only-focusable text-sm font-medium tracking-wide"
        >
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
