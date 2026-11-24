import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import SiteAnalytics from "@/components/SiteAnalytics";
import { SITE_URL } from "@/lib/site-data";
import "./globals.css";

const inter = Inter({ subsets: ["latin", "latin-ext", "cyrillic"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Krijo Studio", template: "%s" },
  description: "Uebsajte, brende dhe asistentë AI për bizneset në Kosovë, Shqipëri dhe Maqedoni të Veriut.",
  applicationName: "Krijo Studio",
  openGraph: { siteName: "Krijo Studio", locale: "sq_AL", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#FFFFFF", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="sq" className={inter.variable} data-scroll-behavior="smooth">
      <body>
        {children}
        <SiteAnalytics />
      </body>
    </html>
  );
}
