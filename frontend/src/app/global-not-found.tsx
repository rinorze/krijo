// 404 for addresses that match no route. The site has several root layouts (one per language, plus the admin
// and the portal), so the 404 brings its own <html>. Pages that call notFound() use (site)/not-found.tsx.
import RootDocument, { rootMetadata, rootViewport } from "@/components/RootDocument";
import NotFound, { metadata as notFoundMetadata } from "./(site)/not-found";

export const metadata = { ...rootMetadata, ...notFoundMetadata };
export const viewport = rootViewport;

export default function GlobalNotFound() {
  return (
    <RootDocument lang="sq">
      <NotFound />
    </RootDocument>
  );
}
