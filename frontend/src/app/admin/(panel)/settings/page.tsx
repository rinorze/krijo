import type { Metadata } from "next";
import Settings from "@/admin/Settings";

export const instant = false;

export const metadata: Metadata = { title: "Settings" };

export default function Page() {
  return <Settings />;
}
