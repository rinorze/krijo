import type { Metadata } from "next";
import Portal from "@/components/Portal";

export const metadata: Metadata = {
  title: "Portali i klientit · Krijo Studio",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <Portal />;
}
