import RootDocument, { rootMetadata, rootViewport } from "@/components/RootDocument";
import SiteChat from "@/components/SiteChat";
import SiteShell from "@/components/SiteShell";

export const metadata = rootMetadata;
export const viewport = rootViewport;

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <RootDocument lang="sq">
      <SiteShell lang="sq" Chat={SiteChat}>
        {children}
      </SiteShell>
    </RootDocument>
  );
}
