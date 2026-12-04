import type { Metadata } from "next";
import PrintText from "@/admin/PrintText";

export const instant = false;

export const metadata: Metadata = { title: "Paper" };

export default function Page() {
  return <PrintText kind="paper" />;
}
