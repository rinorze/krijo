import RootDocument, { rootMetadata, rootViewport } from "@/components/RootDocument";

export const metadata = rootMetadata;
export const viewport = rootViewport;

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return <RootDocument lang="sq">{children}</RootDocument>;
}
