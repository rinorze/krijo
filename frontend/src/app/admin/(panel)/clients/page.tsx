import type { Metadata } from "next";
import Clients from "@/admin/Clients";

export const instant = false;

export const metadata: Metadata = { title: "Clients" };

export default function Page() {
  return <Clients />;
}
