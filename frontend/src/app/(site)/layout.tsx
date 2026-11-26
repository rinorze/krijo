import SiteChat from "@/components/SiteChat";
import SiteShell from "@/components/SiteShell";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <SiteShell lang="sq" Chat={SiteChat}>
      {children}
    </SiteShell>
  );
}
