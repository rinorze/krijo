import type { Metadata } from "next";
import BrandKit from "@/admin/BrandKit";

export const instant = false;

export const metadata: Metadata = { title: "Brand kit" };

export default function Page() {
  return <BrandKit />;
}
