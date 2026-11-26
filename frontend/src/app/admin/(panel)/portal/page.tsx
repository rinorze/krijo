import type { Metadata } from "next";
import ClientPortal from "@/admin/ClientPortal";

export const instant = false;

export const metadata: Metadata = { title: "Client portal" };

export default function Page() {
  return <ClientPortal />;
}
