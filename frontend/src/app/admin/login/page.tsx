import type { Metadata } from "next";
import AdminLogin from "@/components/AdminLogin";

export const metadata: Metadata = { title: "Sign in" };

export default function Page() {
  return <AdminLogin />;
}
