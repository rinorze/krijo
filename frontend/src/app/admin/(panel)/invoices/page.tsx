import type { Metadata } from "next";
import Invoices from "@/admin/Invoices";

export const instant = false;

export const metadata: Metadata = { title: "Invoices" };

export default function Page() {
  return <Invoices />;
}
