import type { Metadata } from "next";
import PrintText from "@/admin/PrintText";

export const instant = false;

export const metadata: Metadata = { title: "Offer" };

export default function Page() {
  return <PrintText kind="offer" />;
}
