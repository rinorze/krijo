import type { MetadataRoute } from "next";
import { PAGES } from "@/content/defaults";
import { SITE_URL } from "@/lib/site-data";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = PAGES.map((p) => ({
    url: SITE_URL + p.path,
    changeFrequency: p.id === "home" || p.id === "journal" ? "weekly" : "monthly",
    priority: p.id === "home" ? 1 : p.id === "pricing" || p.id === "contact" ? 0.9 : 0.7,
  }));
  const legal: MetadataRoute.Sitemap = ["/privatesia", "/kushtet"].map((path) => ({ url: SITE_URL + path, changeFrequency: "yearly", priority: 0.2 }));
  return [...pages, ...legal];
}
