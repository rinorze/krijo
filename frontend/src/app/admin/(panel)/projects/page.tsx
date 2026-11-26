import type { Metadata } from "next";
import Projects from "@/admin/Projects";

export const instant = false;

export const metadata: Metadata = { title: "Projects" };

export default function Page() {
  return <Projects />;
}
