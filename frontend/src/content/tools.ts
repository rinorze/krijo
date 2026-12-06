// The tools Krijo Studio works with, grouped by what they are for.
// Shown on /rreth-nesh (full grid) and on the home page (a scrolling row of names).
// Only list tools we actually use or set up for clients.

export type Tool = { n: string; d: string };
export type ToolGroup = { id: string; t: string; d: string; items: Tool[] };

export const TOOL_GROUPS: ToolGroup[] = [
  {
    id: "design",
    t: "Dizajn dhe brend",
    d: "Logo, ngjyra, faqe dhe grafika për rrjete sociale.",
    items: [
      { n: "Figma", d: "Dizajni i faqeve dhe prototipet" },
      { n: "Adobe Illustrator", d: "Logo dhe grafika vektoriale" },
      { n: "Adobe Photoshop", d: "Përpunimi i fotove" },
      { n: "Recraft", d: "Ikona dhe ilustrime vektoriale me AI" },
      { n: "Canva", d: "Shabllone që klienti i ndryshon vetë" },
      { n: "Google Fonts", d: "Shkronja falas me licencë të hapur" },
    ],
  },
  {
    id: "build",
    t: "Ndërtimi i faqeve",
    d: "Platformën e zgjedhim sipas asaj që ju duhet nga uebfaqja.",
    items: [
      { n: "Next.js", d: "Faqe të shpejta me kod të pastër" },
      { n: "React", d: "Pjesë interaktive dhe panele" },
      { n: "Tailwind CSS", d: "Stil i qëndrueshëm në çdo ekran" },
      { n: "WordPress", d: "Kur doni ta ndryshoni vetë përmbajtjen" },
      { n: "WooCommerce", d: "Dyqan online mbi WordPress" },
      { n: "Shopify", d: "Dyqan online për klientët në BE" },
      { n: "Webflow", d: "Faqe prezantuese me redaktor vizual" },
      { n: "Framer", d: "Faqe një-faqëshe dhe lansime" },
    ],
  },
  {
    id: "host",
    t: "Hostimi, domain-i dhe siguria",
    d: "Faqja rri online, ngarkohet shpejt dhe ka HTTPS.",
    items: [
      { n: "Vercel", d: "Hostim i shpejtë me kopje rezervë" },
      { n: "Netlify", d: "Hostim për faqe statike" },
      { n: "Cloudflare", d: "DNS, mbrojtje dhe shpejtësi" },
      { n: "PostgreSQL", d: "Baza e të dhënave për panelet" },
      { n: "GitHub", d: "Historia e çdo ndryshimi në kod" },
    ],
  },
  {
    id: "ai",
    t: "AI dhe automatizim",
    d: "Asistentë që përgjigjen 24/7 dhe punë që bëhen vetë.",
    items: [
      { n: "Claude", d: "Përgjigje të sakta në shqip" },
      { n: "ChatGPT", d: "Asistentë dhe tekste" },
      { n: "Gemini", d: "Asistentë me kosto të ulët" },
      { n: "Groq", d: "Përgjigje shumë të shpejta" },
      { n: "WhatsApp Business", d: "Asistenti në WhatsApp" },
      { n: "Make", d: "Lidhja e formave, email-it dhe tabelave" },
    ],
  },
  {
    id: "growth",
    t: "Google, SEO dhe matja",
    d: "Që t'ju gjejnë në Google dhe të dini nga vijnë klientët.",
    items: [
      { n: "Google Business Profile", d: "Shfaqja në Google Maps" },
      { n: "Google Search Console", d: "Si ju sheh Google" },
      { n: "Google Analytics 4", d: "Vizitat dhe kontaktet" },
      { n: "PageSpeed Insights", d: "Shpejtësia në celular" },
      { n: "Microsoft Clarity", d: "Ku klikojnë vizitorët" },
      { n: "Meta Business Suite", d: "Instagram dhe Facebook në një vend" },
    ],
  },
  {
    id: "ops",
    t: "Email, pagesa dhe komunikim",
    d: "Pas lansimit, këto mjete ju duhen për email, pagesa dhe mesazhe me klientët.",
    items: [
      { n: "Brevo", d: "Dërgimi i email-eve nga domain-i juaj" },
      { n: "Resend", d: "Email-et automatike nga faqja" },
      { n: "Viber", d: "Komunikim me klientët" },
      { n: "Paysera", d: "Pagesa me kartelë në Kosovë" },
      { n: "Pagesat e bankave lokale", d: "Gateway i bankës për e-shop" },
      { n: "Stripe", d: "Pagesa me kartelë për biznese në BE" },
    ],
  },
];

export const TOOL_NAMES = TOOL_GROUPS.flatMap((g) => g.items.map((i) => i.n));
