// /cmimet.md: the price list as plain Markdown for AI search engines and anyone who wants it as text.
// Built from content/prices.json, so it always matches the site.
import { PR, eur } from "@/content/prices";
import { SITE_URL } from "@/lib/site-data";

export async function GET() {
  const w = PR.web;
  const a = PR.ai;
  const n = (v: number) => v.toLocaleString("de-DE");
  const md = `# Krijo Studio: çmimet

Studio e vogël në Vushtrri. Uebsajte, dyqane online, brend dhe asistentë AI për bizneset në Kosovë, Shqipëri dhe Maqedoni të Veriut.
Çmimet janë fikse, në euro, pa TVSH. Punojmë vetëm me shkrim: WhatsApp, Viber, email ose formulari te ${SITE_URL}/kontakt. Pa thirrje.

## Uebsajte (pagesë një herë)

| Paketa | Çmimi | Faqe | Gjuhë | Afati | Mbështetje pas lansimit |
| --- | --- | --- | --- | --- | --- |
| ${w.start.name} | ${eur(w.start.eur)} | deri në ${w.start.pages} | ${w.start.langs} | rreth ${w.start.days} ditë | ${w.start.supportDays} ditë |
| ${w.biznes.name} | ${eur(w.biznes.eur)} | deri në ${w.biznes.pages} | ${w.biznes.langs} | rreth ${w.biznes.days} ditë | ${w.biznes.supportDays} ditë |
| ${w.dyqan.name} | ${eur(w.dyqan.eur)} | ${w.dyqan.pages} + ${w.dyqan.products} produkte | ${w.dyqan.langs} | rreth ${w.dyqan.days} ditë | ${w.dyqan.supportDays} ditë |
| ${w.redesign.name} | ${eur(w.redesign.eur)} | deri në ${w.redesign.pages} | ${w.redesign.langs} | rreth ${w.redesign.days} ditë | me marrëveshje |
| ${w.custom.name} | nga ${eur(w.custom.fromEur)} | sipas projektit | sipas projektit | sipas planit | me marrëveshje |

Afati fillon pasi të kemi tekstet dhe fotot.

## Shtesa

- Faqe shtesë: ${eur(PR.addons.page)}
- Gjuhë shtesë: ${eur(PR.addons.lang)}
- Rezervime online: ${eur(PR.addons.booking)}
- Blog: ${eur(PR.addons.blog)}
- Shkrim teksti: ${eur(PR.addons.copyPerPage)} për faqe
- Fotografi: ${eur(PR.addons.photo)}
- Migrim nga uebsajti i vjetër: ${eur(PR.addons.migration)}
- Email profesional: ${eur(PR.addons.email)}
- Afat i shpejtë: +${PR.addons.rushPct}%

## Mirëmbajtje (në muaj, pa kontratë vjetore)

- Bazë: ${eur(PR.care.baza)}
- Standard: ${eur(PR.care.standard)}
- Plus: ${eur(PR.care.plus)}

## AI chatbot (ngritje + në muaj)

| Paketa | Ngritja | Në muaj | Biseda në muaj |
| --- | --- | --- | --- |
| ${a.start.name} | ${eur(a.start.eur)} | ${eur(a.start.monthly)} | deri në ${n(a.start.chats)} |
| ${a.rezervime.name} | ${eur(a.rezervime.eur)} | ${eur(a.rezervime.monthly)} | deri në ${n(a.rezervime.chats)} |
| ${a.pro.name} | ${eur(a.pro.eur)} | ${eur(a.pro.monthly)} | deri në ${n(a.pro.chats)} |

Gati për rreth ${a.days} ditë, me 7 ditë testim nga ju. Bisedat mbi limitin: ${eur(a.extraPer100)} për çdo 100.

## Shërbime të tjera

- Logo: ${eur(PR.brand.logo)}; identitet i plotë: ${eur(PR.brand.identity)}
- Rrjete sociale: ${eur(PR.social.monthly)} në muaj
- Profili Google Business: ${eur(PR.google.start)}; SEO mujor: ${eur(PR.google.seoMonthly)} në muaj
- Ndryshime jashtë mbështetjes: ${eur(PR.hourly)} në orë

## TVSH

Nëse aplikohet TVSH, shkruhet në ofertë para se ta pranoni.

Më shumë: ${SITE_URL}/cmimet
`;
  return new Response(md, { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
