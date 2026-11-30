// What the Brand kit page shows: the studio's documents, brand files and the texts to paste into each platform.
// Images are drawn by brand/build.py into public/brand/. Albanian texts stay within each platform's limit (`max`).

import { SAVED_REPLIES } from "./savedReplies";

export const DOCS = [
  {
    name: "Marrëveshje për shërbime",
    note: "Service agreement: 16 articles plus Annex A for each client's scope, price and dates.",
    url: "https://claude.ai/artifact/DrHFPwNAUjJhd7CvifRBet",
  },
  {
    name: "Ofertë",
    note: "Proposal: the client's situation, package, timeline, price and next step. Send as PDF within a day of the call.",
    url: "https://claude.ai/artifact/HxNWXi4qZ45TQaip1zkfaN",
  },
  {
    name: "Pyetësori i projektit",
    note: "Client brief and materials checklist, plus your own steps from signing to launch.",
    url: "https://claude.ai/artifact/FaRrSG6YMxyXmYZdFHay8C",
  },
];

export type BrandFile = { file: string; name: string; size: string };

export const LOGO_FILES: BrandFile[] = [
  { file: "logo/krijo-logo-on-white.png", name: "One-line logo on white", size: "1440×400" },
  { file: "logo/krijo-logo-on-navy.png", name: "One-line logo on navy", size: "1440×400" },
  { file: "logo/krijo-logo-transparent.png", name: "One-line logo, transparent", size: "1440×400" },
  { file: "logo/krijo-logo-stacked-on-white.png", name: "Stacked logo on white", size: "1200×1000" },
  { file: "logo/krijo-logo-stacked-on-navy.png", name: "Stacked logo on navy", size: "1200×1000" },
  { file: "logo/krijo-mark-1024.png", name: "Icon", size: "1024×1024" },
  { file: "logo/krijo-mark-512.png", name: "Icon, small", size: "512×512" },
  { file: "logo/krijo-mark-white-512.png", name: "Icon, white", size: "512×512" },
  { file: "logo/krijo-mark.svg", name: "Icon, vector", size: "SVG" },
  { file: "logo/krijo-mark-white.svg", name: "Icon, white vector", size: "SVG" },
];

export const SOCIAL_FILES: BrandFile[] = [
  { file: "social/avatar-1080.png", name: "Profile picture, every platform", size: "1080×1080" },
  { file: "social/facebook-cover-1640x624.png", name: "Facebook cover", size: "1640×624" },
  { file: "social/linkedin-cover-2256x382.png", name: "LinkedIn cover", size: "2256×382" },
  { file: "social/x-header-1500x500.png", name: "X header", size: "1500×500" },
  { file: "social/post-1-hapja.png", name: "Post 1: opening", size: "1080×1350" },
  { file: "social/post-2-auditim.png", name: "Post 2: free audit", size: "1080×1350" },
  { file: "social/post-3-cmimet.png", name: "Post 3: prices", size: "1080×1350" },
  { file: "social/post-4-chat.png", name: "Post 4: chat only", size: "1080×1350" },
  { file: "social/post-5-cmim-fiks.png", name: "Post 5: fixed price", size: "1080×1350" },
  { file: "social/post-6-koncept.png", name: "Post 6: concept", size: "1080×1350" },
  { file: "social/post-7-ai.png", name: "Post 7: AI assistant", size: "1080×1350" },
  { file: "social/post-8-pagesa.png", name: "Post 8: payment", size: "1080×1350" },
  { file: "social/post-9-lista.png", name: "Post 9: checklist", size: "1080×1350" },
  { file: "social/post-10-google.png", name: "Post 10: Google profile", size: "1080×1350" },
  { file: "social/post-11-kartela.png", name: "Post 11: card payments", size: "1080×1350" },
  { file: "social/post-12-pyetesori.png", name: "Post 12: questionnaire", size: "1080×1350" },
];

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/**
 * The email signature for info@. Tables and inline styles only, so it survives Gmail, Outlook and Apple Mail.
 * The WhatsApp line appears once the number is set in Settings → Business.
 */
export function signatureHtml(whatsapp: string, logoUrl = "https://krijo.studio/brand/logo/krijo-mark-96.png"): string {
  const link = "color:#2458B3;text-decoration:none;";
  const line = "font-size:13px;line-height:19px;";
  const digits = whatsapp.replace(/[^\d]/g, "");
  const wa = digits ? `<div style="${line}"><a href="https://wa.me/${digits}" style="${link}">WhatsApp ${esc(whatsapp)}</a></div>` : "";
  return (
    `<table cellpadding="0" cellspacing="0" border="0" role="presentation" style="border-collapse:collapse;font-family:Inter,Arial,Helvetica,sans-serif;color:#111318;"><tr>` +
    `<td style="padding:0 14px 0 0;vertical-align:top;"><a href="https://krijo.studio" style="text-decoration:none;"><img src="${esc(logoUrl)}" width="48" height="48" alt="Krijo Studio" style="display:block;border:0;border-radius:12px;"></a></td>` +
    `<td style="vertical-align:top;padding:0;">` +
    `<div style="font-size:15px;line-height:20px;font-weight:600;color:#111318;">Krijo Studio</div>` +
    `<div style="${line}color:#6E7580;">Uebsajte · Brende · Asistentë AI</div>` +
    `<div style="${line}padding-top:6px;"><a href="mailto:info@krijo.studio" style="${link}">info@krijo.studio</a><span style="color:#B8BDC5;">&nbsp;·&nbsp;</span><a href="https://krijo.studio" style="${link}">krijo.studio</a></div>` +
    wa +
    `</td></tr></table>`
  );
}

export function signatureText(whatsapp: string): string {
  return ["--", "Krijo Studio", "Uebsajte · Brende · Asistentë AI", "info@krijo.studio · krijo.studio", whatsapp ? "WhatsApp " + whatsapp : ""]
    .filter(Boolean)
    .join("\n");
}

/** One copyable field. `max` is the platform's character limit. */
export type KitText = { label: string; text: string; max?: number };
export type KitPlatform = { id: string; name: string; note?: string; fields: KitText[] };

export const PLATFORMS: KitPlatform[] = [
  {
    id: "instagram",
    name: "Instagram",
    note: "Category: Web Designer. Profile picture: avatar-1080.png. Highlights: Çmimet · Auditim · Koncept · AI · Pyetje.",
    fields: [
      { label: "Name", max: 64, text: "Krijo Studio · Uebsajte & AI" },
      {
        label: "Bio",
        max: 150,
        text: "Uebsajte, brende dhe asistentë AI për bizneset në Kosovë, Shqipëri e Maqedoni.\nÇmim fiks, afat me shkrim.\nAuditim falas ↓",
      },
      { label: "Link", text: "https://krijo.studio/#auditimi" },
    ],
  },
  {
    id: "facebook",
    name: "Facebook page",
    note: "Categories: Web Designer, Graphic Designer, Marketing Agency. No address: choose a service area. Button: WhatsApp once you have the number, until then “Learn more”.",
    fields: [
      { label: "Name", text: "Krijo Studio" },
      { label: "Intro", max: 101, text: "Uebsajte, brende dhe asistentë AI për bizneset në Kosovë, Shqipëri dhe Maqedoni. Çmim fiks." },
    ],
  },
  {
    id: "linkedin",
    name: "LinkedIn company page",
    note: "Industry: Design Services. Size: 0–1 employees. Type: Self-Owned (Sole Proprietorship once registered at ARBK).",
    fields: [
      {
        label: "Tagline",
        max: 120,
        text: "Uebsajte, brende dhe asistentë AI për bizneset në Kosovë, Shqipëri dhe Maqedoni të Veriut. Çmim fiks, afat me shkrim.",
      },
      {
        label: "About",
        max: 2000,
        text: `Krijo Studio ndërton uebsajte, brende dhe asistentë AI për bizneset e vogla në Kosovë, Shqipëri dhe Maqedoni të Veriut.

Çfarë bëjmë:
• Uebsajte që gjenden në Google dhe sjellin rezervime e mesazhe, nga €290.
• Logo €120, identitet vizual €290. Edhe rebrandim.
• Asistentë AI për WhatsApp, Instagram dhe uebsajt, që përgjigjen shqip, anglisht dhe maqedonisht.
• Google Business dhe SEO lokale.

Si punojmë:
• Fillojmë me një auditim falas me shkrim të faqes suaj.
• Çmimi, afati dhe çfarë përfshihet shkruhen para se të fillojmë.
• Domain-i, kodi dhe llogaritë regjistrohen në emrin tuaj.
• I njëjti person ju udhëheq nga mesazhi i parë deri në lansim.

Kërkoni auditimin falas në krijo.studio ose shkruani te info@krijo.studio.`,
      },
      {
        label: "Specialties",
        text: "Web Design, Website Development, Branding, Logo Design, AI Chatbots, WhatsApp Automation, Local SEO, Google Business Profile",
      },
    ],
  },
  {
    id: "tiktok",
    name: "TikTok",
    note: "TikTok shows a link only on business accounts or after 1,000 followers.",
    fields: [{ label: "Bio", max: 80, text: "Uebsajte, brende dhe AI për biznese. Çmim fiks, afat me shkrim." }],
  },
  {
    id: "x",
    name: "X",
    fields: [
      {
        label: "Bio",
        max: 160,
        text: "Uebsajte, brende dhe asistentë AI për bizneset në Kosovë, Shqipëri dhe Maqedoni të Veriut. Çmim fiks dhe afat me shkrim. Auditim falas në krijo.studio",
      },
    ],
  },
  {
    id: "google",
    name: "Google Business Profile",
    note: "Name: only “Krijo Studio” (Google suspends names with keywords). Primary category: Website designer; also Graphic designer, Internet marketing service, Software company. Service-area business with the address hidden. Set opening hours only once you keep them. Verification is often a short video: show the logo, krijo.studio open on a laptop, and the domain account.",
    fields: [
      {
        label: "Description",
        max: 750,
        text: `Krijo Studio është studio dizajni dhe zhvillimi nga Vushtrria. Ndërtojmë uebsajte, brende dhe asistentë AI për bizneset e vogla në Kosovë, Shqipëri dhe Maqedoni të Veriut.

Bëjmë uebsajte që gjenden në Google dhe sjellin rezervime e mesazhe, dyqane online, logo dhe identitet vizual, si dhe asistentë AI për WhatsApp, Instagram dhe uebsajt që përgjigjen shqip, anglisht dhe maqedonisht.

Çdo projekt fillon me një auditim falas me shkrim. Çmimi, afati dhe çfarë përfshihet shkruhen para se të fillojmë. Domain-i, kodi dhe llogaritë regjistrohen në emrin e klientit.

Punojmë kryesisht me klinika dentare dhe estetike, restorante e kafene, bujtina dhe rent-a-car.`,
      },
      {
        label: "Service area",
        text: "Prishtinë, Prizren, Pejë, Gjakovë, Ferizaj, Mitrovicë, Gjilan, Tiranë, Shkup, Tetovë",
      },
      {
        label: "Services and prices",
        text: `Uebsajt Start (deri në 5 faqe): €290
Uebsajt Biznes (deri në 10 faqe, 2 gjuhë): €490
Dyqan online (deri në 50 produkte): €790
Ridizajn uebsajti: €290
Logo / identitet i plotë: €120 / €290
Google Business dhe SEO lokale: €80
Asistent AI Start: €190 + €100/muaj
Mirëmbajtje e uebsajtit: nga €100/muaj`,
      },
      {
        label: "First update post",
        text: "Krijo Studio është hapur. Ndërtojmë uebsajte, brende dhe asistentë AI për bizneset në Kosovë, Shqipëri dhe Maqedoni. Kërkoni një auditim falas me shkrim të faqes suaj.",
      },
      { label: "Contact link", text: "https://krijo.studio/kontakt" },
    ],
  },
  {
    id: "whatsapp",
    name: "WhatsApp Business",
    note: "Category: Professional Services. Leave the address empty. Labels: Klient i ri · Auditim · Oferta e dërguar · Në punë · Pret pagesë · Klient.",
    fields: [
      { label: "About", max: 139, text: "Uebsajte, brende dhe asistentë AI. Çmim fiks, afat me shkrim. krijo.studio" },
      {
        label: "Business description",
        max: 512,
        text: "Krijo Studio ndërton uebsajte, brende dhe asistentë AI për bizneset në Kosovë, Shqipëri dhe Maqedoni të Veriut. Çmim fiks, afat me shkrim dhe gjithçka në emrin tuaj. Kërkoni një auditim falas të faqes suaj.",
      },
      {
        label: "Greeting message",
        text: `Përshëndetje dhe faleminderit që na shkruat! 👋

Ky është Krijo Studio. Na tregoni shkurt:
1. Çfarë biznesi keni?
2. Çfarë ju duhet: uebsajt, logo, asistent AI apo diçka tjetër?
3. A keni tashmë uebsajt? Nëse po, na dërgoni lidhjen.

Çmimet i gjeni te krijo.studio/cmimet`,
      },
      {
        label: "Away message",
        text: `Faleminderit për mesazhin! Tani nuk jemi në dispozicion, por do t'ju përgjigjemi sapo të kthehemi.

Ndërkohë mund të:
• shihni çmimet: krijo.studio/cmimet
• na lini kërkesën me shkrim: krijo.studio/kontakt`,
      },
    ],
  },
  {
    id: "quick",
    name: "WhatsApp quick replies",
    note: "In WhatsApp Business, type “/” and the shortcut to send one.",
    fields: SAVED_REPLIES,
  },
  {
    id: "posts",
    name: "Captions for the first 3 posts",
    note: "Images: post-1-hapja.png to post-12-pyetesori.png, one per topic in the 12-topic table. Post the first three together as a grid, then one every two or three days.",
    fields: [
      {
        label: "1. Opening",
        text: `Krijo Studio është hapur.

Ndërtojmë uebsajte, brende dhe asistentë AI për bizneset në Kosovë, Shqipëri dhe Maqedoni. Çmimi dhe afati shkruhen para se të fillojmë, dhe gjithçka regjistrohet në emrin tuaj.

Shihni si punojmë: krijo.studio

#krijostudio #uebsajt #webdesign #kosova #prishtina #biznes`,
      },
      {
        label: "2. Free audit",
        text: `A ju sjell klientë uebsajti juaj?

Ju bëjmë një auditim falas: sa shpejt hapet faqja në telefon, si dukeni në Google dhe ku humbni klientë. E merrni me shkrim, pa asnjë detyrim.

Kërkojeni në krijo.studio ose na shkruani në DM.

#auditim #seo #uebsajt #kosova #shqiperi #biznesionline`,
      },
      {
        label: "3. Prices",
        text: `Çmime të publikuara, pa surpriza.

Start €290 · Biznes €490 · Dyqan €790
50% në fillim, 50% para lansimit.
Çmimi që pranoni është final.

Të gjitha detajet: krijo.studio/cmimet

#cmimet #uebsajt #webdesign #kosova #tirana #shkup`,
      },
    ],
  },
];
