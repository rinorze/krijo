// What every public page shares: published copy and site info, structured data, scroll reset and the chat bubble.
// The Albanian site and the generated English and German copies use it with their own chat and copy.
import type { ComponentType, ReactNode } from "react";
import ScrollTop from "@/components/ScrollTop";
import { SiteProvider } from "@/components/SiteProvider";
import { getContent, getSite, SITE_URL } from "@/lib/site-data";
import { localHref, type Lang } from "@/lib/i18n";
import { DEFAULTS_BY_LANG } from "@/lib/meta";
import { isPlaceholder, waLink } from "@/lib/sq";
import { SOCIALS } from "@/lib/socials";
import { PR, eur } from "@/content/prices";
import { jsonLd } from "@/lib/jsonld";

const ABOUT: Record<Lang, { description: string; from: string; countries: string[] }> = {
  sq: {
    description: "Uebsajte, logo, rebrandim, chatbotë dhe agjentë AI për bizneset në Kosovë, Shqipëri dhe Maqedoni të Veriut, me çmim fiks me shkrim.",
    from: "nga ",
    countries: ["Kosovë", "Shqipëri", "Maqedoni e Veriut"],
  },
  en: {
    description: "Websites, logos, rebranding, chatbots and AI agents for businesses in Kosovo, Albania and North Macedonia, at a fixed price agreed in writing.",
    from: "from ",
    countries: ["Kosovo", "Albania", "North Macedonia"],
  },
  de: {
    description: "Websites, Logos, Rebranding, Chatbots und KI-Agenten für Unternehmen im Kosovo, in Albanien und Nordmazedonien, zum schriftlich vereinbarten Festpreis.",
    from: "ab ",
    countries: ["Kosovo", "Albanien", "Nordmazedonien"],
  },
};

export default async function SiteShell({ lang, Chat, children }: { lang: Lang; Chat: ComponentType; children: ReactNode }) {
  const [content, site] = await Promise.all([getContent(lang), getSite()]);
  const b = site.business;
  const about = ABOUT[lang];
  const home = SITE_URL + (lang === "sq" ? "" : localHref("/", lang));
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
        description: about.description,
        ...(isPlaceholder(b.email) ? {} : { email: b.email }),
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "customer support",
          availableLanguage: ["sq", "en", "de"],
          ...(isPlaceholder(b.email) ? {} : { email: b.email }),
          ...(isPlaceholder(b.whatsapp) ? {} : { url: waLink(b.whatsapp) }),
        },
        address: { "@type": "PostalAddress", addressLocality: "Vushtrri", addressCountry: "XK" },
        sameAs: SOCIALS.map((s) => s.h),
        areaServed: about.countries.map((name) => ({ "@type": "Country", name })),
        availableLanguage: ["sq", "en", "de"],
        priceRange: about.from + eur(PR.web.start.eur),
      },
      { "@type": "WebSite", "@id": `${home}/#website`, url: home, name: "Krijo Studio", inLanguage: lang, publisher: { "@id": `${SITE_URL}/#studio` } },
    ],
  };
  const body = (
    <SiteProvider content={content} site={site} lang={lang} defaults={DEFAULTS_BY_LANG[lang]}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ld) }} />
      <ScrollTop />
      {children}
      <Chat />
    </SiteProvider>
  );
  // The root <html> says Albanian; the English and German pages say so on their own wrapper, and the
  // inline script corrects <html lang> as soon as the page parses (Bing and some tools read only that).
  if (lang === "sq") return body;
  return (
    <div lang={lang} style={{ display: "contents" }}>
      <script dangerouslySetInnerHTML={{ __html: `document.documentElement.lang=${JSON.stringify(lang)}` }} />
      {body}
    </div>
  );
}
