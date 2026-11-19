import type { Metadata } from "next";
import { copy, PAGES, type PageId } from "@/content/defaults";
import { getContent } from "@/lib/site-data";

/** Title, description, canonical and Open Graph for a public page, from published copy or the defaults. */
export async function pageMeta(page: PageId, extra: Metadata = {}): Promise<Metadata> {
  const content = await getContent("sq");
  const title = copy(content, page, "seoT");
  const description = copy(content, page, "seoD");
  const path = PAGES.find((p) => p.id === page)?.path ?? "/";
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, type: page === "post" ? "article" : "website" },
    twitter: { title, description },
    ...extra,
  };
}
