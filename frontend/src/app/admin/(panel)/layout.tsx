import { AdminProvider } from "@/components/AdminProvider";

// The panel renders only after the browser confirms the owner's session, so there is nothing to prerender for instant navigation.
export const instant = false;

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return <AdminProvider>{children}</AdminProvider>;
}
