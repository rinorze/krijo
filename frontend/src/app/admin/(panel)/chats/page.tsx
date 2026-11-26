import type { Metadata } from "next";
import Chats from "@/admin/Chats";

export const instant = false;

export const metadata: Metadata = { title: "Chats" };

export default function Page() {
  return <Chats />;
}
