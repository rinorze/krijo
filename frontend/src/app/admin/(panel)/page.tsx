import type { Metadata } from "next";
import Overview from "@/admin/Overview";

export const instant = false;

export const metadata: Metadata = { title: "Overview" };

export default function Page() {
  return <Overview />;
}
