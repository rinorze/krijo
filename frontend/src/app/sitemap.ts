import type { MetadataRoute } from "next";
import { PAGES } from "@/content/defaults";
import { POSTS } from "@/content/posts";
import { alternates, localHref, type Lang } from "@/lib/i18n";
import { SITE_URL } from "@/lib/site-data";

export default function sitemap(): MetadataRoute.Sitemap {
  // Every page that has English and German copies is listed once per language, each naming the others.
  const pages: MetadataRoute.Sitemap = PAGES.flatMap((p) => {
    const alt = alternates(p.path);
    const langs: Lang[] = alt ? ["sq", "en", "de"] : ["sq"];
    const languages = alt ? Object.fromEntries(Object.entries(alt).map(([k, v]) => [k, SITE_URL + v])) : undefined;
    return langs.map((l) => ({
      url: SITE_URL + localHref(p.path, l),
      changeFrequency: p.id === "home" || p.id === "journal" ? ("weekly" as const) : ("monthly" as const),
      priority: (p.id === "home" ? 1 : p.id === "pricing" || p.id === "contact" ? 0.9 : 0.7) * (l === "sq" ? 1 : 0.9),
      ...(languages ? { alternates: { languages } } : {}),
    }));
  });
  const legal: MetadataRoute.Sitemap = ["/privatesia", "/kushtet"].map((path) => ({ url: SITE_URL + path, changeFrequency: "yearly", priority: 0.2 }));
  const posts: MetadataRoute.Sitemap = POSTS.map((p) => ({ url: `${SITE_URL}/blog/${p.slug}`, lastModified: p.date, changeFrequency: "yearly", priority: 0.6 }));
  return [...pages, ...posts, ...legal];
}
