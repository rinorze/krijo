import type { Metadata } from "next";
import { copy, PAGES, type PageId } from "@/content/defaults";
import { getContent } from "@/lib/site-data";

// A page's own openGraph/twitter replaces the root layout's whole object, including the image from
// app/opengraph-image.tsx, so every page repeats the shared parts here.
const SHARE_IMAGE = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "Krijo Studio: uebsajte, brende dhe asistentë AI për bizneset në Kosovë, Shqipëri dhe Maqedoni të Veriut",
};

/** Title, description, canonical and Open Graph for a public page, from published copy or the defaults. */
export async function pageMeta(page: PageId, extra: Metadata = {}): Promise<Metadata> {
  const content = await getContent("sq");
  const title = copy(content, page, "seoT");
  const description = copy(content, page, "seoD");
  const path = PAGES.find((p) => p.id === page)?.path ?? "/";
  const { openGraph, twitter, ...rest } = extra;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      siteName: "Krijo Studio",
      locale: "sq_AL",
      title,
      description,
      url: path,
      type: "website",
      images: [SHARE_IMAGE],
      ...openGraph,
    } as Metadata["openGraph"],
    twitter: { card: "summary_large_image", title, description, images: [SHARE_IMAGE.url], ...twitter } as Metadata["twitter"],
    ...rest,
  };
}
