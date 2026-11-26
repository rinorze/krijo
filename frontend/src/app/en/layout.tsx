import SiteChat from "@/i18n/gen/en/components/SiteChat";
import SiteShell from "@/components/SiteShell";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <SiteShell lang="en" Chat={SiteChat}>
      {children}
    </SiteShell>
  );
}
