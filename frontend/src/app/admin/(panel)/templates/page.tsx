import type { Metadata } from "next";
import Templates from "@/admin/Templates";

export const instant = false;

export const metadata: Metadata = { title: "Templates" };

export default function Page() {
  return <Templates />;
}
