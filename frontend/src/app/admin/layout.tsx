import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Krijo Panel", template: "%s · Krijo Panel" },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <div lang="en">{children}</div>;
}
