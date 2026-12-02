import RootDocument, { rootMetadata, rootViewport } from "@/components/RootDocument";
import SiteChat from "@/i18n/gen/de/components/SiteChat";
import SiteShell from "@/components/SiteShell";

export const metadata = rootMetadata;
export const viewport = rootViewport;

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <RootDocument lang="de">
      <SiteShell lang="de" Chat={SiteChat}>
        {children}
      </SiteShell>
    </RootDocument>
  );
}
