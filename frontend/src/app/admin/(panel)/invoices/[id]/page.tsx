import type { Metadata } from "next";
import InvoicePrint from "@/admin/InvoicePrint";

export const instant = false;

export const metadata: Metadata = { title: "Invoice" };

export default function Page() {
  return <InvoicePrint />;
}
