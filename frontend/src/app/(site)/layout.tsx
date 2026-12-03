import RootDocument, { rootMetadata, rootViewport } from "@/components/RootDocument";
import SiteShell from "@/components/SiteShell";

export const metadata = rootMetadata;
export const viewport = rootViewport;

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <RootDocument lang="sq">
      <SiteShell lang="sq">
        {children}
      </SiteShell>
    </RootDocument>
  );
}
