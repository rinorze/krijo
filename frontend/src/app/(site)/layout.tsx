import ScrollTop from "@/components/ScrollTop";
import { SiteProvider } from "@/components/SiteProvider";
import { getContent, getSite } from "@/lib/site-data";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const [content, site] = await Promise.all([getContent("sq"), getSite()]);
  return (
    <SiteProvider content={content} site={site}>
      <ScrollTop />
      {children}
    </SiteProvider>
  );
}
