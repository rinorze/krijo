import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: { default: "Krijo Panel", template: "%s · Krijo Panel" },
  robots: { index: false, follow: false },
  // Add to Home Screen on iPhone turns the panel into an app that can get push alerts (iOS 16.4+).
  manifest: "/admin.webmanifest",
  appleWebApp: { capable: true, title: "Krijo", statusBarStyle: "default" },
  icons: { apple: "/app/apple-touch-icon.png" },
};

export const viewport: Viewport = { themeColor: "#0B2A5C" };

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <div lang="en">{children}</div>;
}
