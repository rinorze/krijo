// /llms.txt: a short, plain description of the studio for AI search engines (llmstxt.org format).
import { PR, eur } from "@/content/prices";
import { SITE_URL } from "@/lib/site-data";

export async function GET() {
  const txt = `# Krijo Studio

> Studio e vogël në Prishtinë, e themeluar në 2026. Ndërton uebsajte, dyqane online, brend dhe asistentë AI (chatbot) për bizneset në Kosovë, Shqipëri dhe Maqedoni të Veriut. Çmime fikse të publikuara, nga ${eur(PR.web.start.eur)}. Punon vetëm me shkrim (WhatsApp, Viber, email), pa thirrje.

Punët në faqe janë koncepte, të shënuara si të tilla, jo projekte klientësh. Kodi, domain-i dhe llogaritë mbeten në emrin e klientit.

## Faqet

- [Shërbimet](${SITE_URL}/sherbimet): uebsajte, dyqane online, AI chatbot, logo dhe brend, rrjete sociale, Google dhe SEO
- [Çmimet](${SITE_URL}/cmimet): paketat, llogaritësi dhe kushtet e pagesës
- [Çmimet si tekst](${SITE_URL}/cmimet.md): e njëjta listë, në Markdown
- [AI Chatbot](${SITE_URL}/ai): si funksionon asistenti, me demo të drejtpërdrejtë
- [Koncepte](${SITE_URL}/punet): shembuj pune të shënuar si koncept
- [Rreth nesh](${SITE_URL}/rreth-nesh)
- [Kontakt](${SITE_URL}/kontakt): WhatsApp, Viber, email ose formular

## Opsionale

- [Sa kushton një uebsajt në Kosovë](${SITE_URL}/blog/sa-kushton-nje-uebsajt)
- [Privatësia](${SITE_URL}/privatesia)
- [Kushtet](${SITE_URL}/kushtet)
`;
  return new Response(txt, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
