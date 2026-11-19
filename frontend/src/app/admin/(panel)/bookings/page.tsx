import type { Metadata } from "next";
import Bookings from "@/admin/Bookings";

export const instant = false;

export const metadata: Metadata = { title: "Bookings" };

export default function Page() {
  return <Bookings />;
}
