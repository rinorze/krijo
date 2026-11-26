import type { Metadata } from "next";
import Content from "@/admin/Content";

export const instant = false;

export const metadata: Metadata = { title: "Content" };

export default function Page() {
  return <Content />;
}
