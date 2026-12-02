// The <html> shell shared by every root layout. The site has one root layout per language (and one for the
// admin and the portal), so each page's raw HTML carries the right <html lang> without any script (SEO-001).
import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import SiteAnalytics from "@/components/SiteAnalytics";
import { SITE_URL } from "@/lib/site-data";
import "@/app/globals.css";

const inter = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-inter", display: "swap" });

export const rootMetadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Krijo Studio", template: "%s" },
  description: "Uebsajte, brende dhe asistentë AI për bizneset në Kosovë.",
  applicationName: "Krijo Studio",
  openGraph: { siteName: "Krijo Studio", locale: "sq_AL", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const rootViewport: Viewport = { themeColor: "#FFFFFF", width: "device-width", initialScale: 1 };

export default function RootDocument({ lang, children }: { lang: "sq" | "en" | "de"; children: React.ReactNode }) {
  return (
    <html lang={lang} className={inter.variable} data-scroll-behavior="smooth">
      <body>
        {children}
        <SiteAnalytics />
      </body>
    </html>
  );
}
