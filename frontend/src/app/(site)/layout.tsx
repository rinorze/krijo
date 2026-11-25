import ScrollTop from "@/components/ScrollTop";
import { SiteProvider } from "@/components/SiteProvider";
import { getContent, getSite, SITE_URL } from "@/lib/site-data";
import { isPlaceholder, waLink } from "@/lib/sq";
import { PR, eur } from "@/content/prices";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const [content, site] = await Promise.all([getContent("sq"), getSite()]);
  const b = site.business;
  // Structured data for search engines. No address or rating until they are real.
  const ld = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfessionalService",
        "@id": `${SITE_URL}/#studio`,
        name: b.name || "Krijo Studio",
        url: SITE_URL,
        logo: `${SITE_URL}/brand/logo/krijo-mark-512.png`,
        image: `${SITE_URL}/opengraph-image`,
        description: "Uebsajte, brende dhe asistentë AI për bizneset në Kosovë, Shqipëri dhe Maqedoni të Veriut, me çmim fiks me shkrim.",
        ...(isPlaceholder(b.email) ? {} : { email: b.email }),
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer support",
          availableLanguage: ["sq", "en"],
          ...(isPlaceholder(b.email) ? {} : { email: b.email }),
          ...(isPlaceholder(b.whatsapp) ? {} : { url: waLink(b.whatsapp) }),
        },
        areaServed: [
          { "@type": "Country", name: "Kosovë" },
          { "@type": "Country", name: "Shqipëri" },
          { "@type": "Country", name: "Maqedoni e Veriut" },
        ],
        availableLanguage: ["sq", "en"],
        priceRange: "nga " + eur(PR.web.start.eur),
      },
      { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: SITE_URL, name: "Krijo Studio", inLanguage: "sq", publisher: { "@id": `${SITE_URL}/#studio` } },
    ],
  };
  return (
    <SiteProvider content={content} site={site}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <ScrollTop />
      {children}
    </SiteProvider>
  );
}
