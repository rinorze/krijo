import SiteChat from "@/i18n/gen/de/components/SiteChat";
import SiteShell from "@/components/SiteShell";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <SiteShell lang="de" Chat={SiteChat}>
      {children}
    </SiteShell>
  );
}
