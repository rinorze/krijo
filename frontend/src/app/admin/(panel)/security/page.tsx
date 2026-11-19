import type { Metadata } from "next";
import Security from "@/admin/Security";

export const instant = false;

export const metadata: Metadata = { title: "Security" };

export default function Page() {
  return <Security />;
}
