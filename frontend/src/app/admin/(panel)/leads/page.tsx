import type { Metadata } from "next";
import Leads from "@/admin/Leads";

export const instant = false;

export const metadata: Metadata = { title: "Leads" };

export default function Page() {
  return <Leads />;
}
