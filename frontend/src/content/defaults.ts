// Built-in page copy (Albanian). The admin Content screen edits these per page and language; published edits
// override them, and empty fields fall back to what is here. Hero titles use "|" to start the grey second line.

export type Field = "h" | "sub" | "cta" | "seoT" | "seoD";
export type PageCopy = Record<Field, string>;
export type PageId = "home" | "services" | "ai" | "pricing" | "work" | "case" | "about" | "contact" | "journal" | "post";

export const PAGES: { id: PageId; name: string; path: string }[] = [
  { id: "home", name: "Ballina", path: "/" },
  { id: "services", name: "Shërbimet", path: "/sherbimet" },
  { id: "ai", name: "AI Chatbot", path: "/ai" },
  { id: "pricing", name: "Çmimet", path: "/cmimet" },
  { id: "work", name: "Punët", path: "/punet" },
  { id: "case", name: "Rast studimi: Vita Dental", path: "/punet/vita-dental" },
  { id: "about", name: "Rreth nesh", path: "/rreth-nesh" },
  { id: "contact", name: "Kontakt", path: "/kontakt" },
  { id: "journal", name: "Blogu", path: "/blog" },
  { id: "post", name: "Blog: Sa kushton një uebsajt?", path: "/blog/sa-kushton-nje-uebsajt" },
];

export const DEFAULTS: Record<PageId, PageCopy> = {
  home: {
    h: "Uebsajte që sjellin klientë,|jo vetëm vizita.",
    sub: "Studio e vogël nga Vushtrria. Krijojmë uebsajte, logo, rebrandim, chatbotë dhe agjentë AI për bizneset në Kosovë, Shqipëri dhe Maqedoni të Veriut, me çmim fiks dhe afat të shkruar: 7 deri 21 ditë, sipas paketës.",
    cta: "Kërko auditim falas",
    seoT: "Krijo Studio · Uebsajte, brend dhe AI për biznese",
    seoD: "Uebsajte, logo, rebrandim, chatbotë dhe agjentë AI për bizneset në Kosovë, Shqipëri dhe Maqedoni të Veriut. Çmim fiks dhe afat i shkruar, nga 7 ditë.",
  },
  services: {
    h: "Gjashtë shërbime.|Një studio që i lidh të gjitha.",
    sub: "Zgjidhni vetëm atë që ju duhet. Çdo shërbim ka çmim fiks, afat të shkruar dhe të njëjtin person kontakti nga fillimi në fund.",
    cta: "Kërko ofertë",
    seoT: "Shërbimet: uebsajte, e-shop, brend dhe AI · Krijo Studio",
    seoD: "Uebsajte, dyqane online, logo, rebrandim, chatbotë dhe agjentë AI, rrjete sociale dhe Google. Çmime fikse dhe afate të shkruara.",
  },
  ai: {
    h: "Një recepsionist që nuk fle.|Në faqe, WhatsApp dhe Instagram.",
    sub: "Chatboti u përgjigjet klientëve dhe ju kalon bisedën kur duhet njeri. Agjenti AI edhe rezervon termine. Kanalet dhe gjuhët varen nga paketa.",
    cta: "Provo demonstrimin",
    seoT: "Chatbot dhe agjent AI për biznese · Krijo Studio",
    seoD: "Chatbot që u përgjigjet klientëve 24 orë dhe agjent AI që rezervon termine. Kanalet dhe gjuhët varen nga paketa.",
  },
  pricing: {
    h: "Çmime të qarta.|Pa surpriza.",
    sub: "Katër paketa me çmim fiks dhe një llogaritës për çdo gjë tjetër. E dini koston para se të na shkruani.",
    cta: "Dërgo këtë vlerësim",
    seoT: "Çmimet e uebsajteve në Kosovë, nga €290 · Krijo Studio",
    seoD: "Paketa me çmim fiks për uebsajte, dyqane online dhe AI chatbot, nga €290. Llogaritni koston para se të na shkruani.",
  },
  work: {
    h: "Punë që mund ta shihni.|Dhe pse funksionon.",
    sub: "Jemi studio e re, pa portofol të fryrë. Këto janë koncepte që i ndërtuam për biznese tipike të rajonit, me të njëjtin standard që marrin klientët.",
    cta: "",
    seoT: "Punët: koncepte uebsajtesh · Krijo Studio",
    seoD: "Koncepte uebsajtesh për klinika, restorante, apartamente dhe dyqane në rajon, me shpjegimin pse funksionojnë.",
  },
  case: {
    h: "Vita Dental.|Më pak telefonata, më shumë pacientë.",
    sub: "Si do ta ndërtonim prezencën online të një klinike dentare në Prishtinë që sot merr pothuajse çdo termin me telefon, nga ora 9 deri në 5.",
    cta: "Kërko auditim falas",
    seoT: "Vita Dental, koncept · Krijo Studio",
    seoD: "Koncept: si do ta ndërtonim uebsajtin, rezervimet online dhe asistentin AI për një klinikë dentare në Prishtinë.",
  },
  about: {
    h: "Studio e vogël.|Me qëllim.",
    sub: "Një studio e vogël në Vushtrri që ndërton uebsajte, brende dhe asistentë AI për bizneset e rajonit. Pa ndërmjetës, pa menaxherë llogarish, pa prezantime 40 faqesh.",
    cta: "",
    seoT: "Rreth nesh · Krijo Studio",
    seoD: "Krijo Studio është një studio e vogël në Vushtrri për uebsajte, brende dhe asistentë AI për bizneset e rajonit.",
  },
  contact: {
    h: "Na shkruani.|Ju përgjigjet ai që e ndërton.",
    sub: "Na tregoni çfarë ju duhet në formular, në WhatsApp, Viber ose email. Punojmë vetëm me mesazhe, pa thirrje, që çdo çmim dhe afat të mbetet i shkruar.",
    cta: "",
    seoT: "Kontakt dhe auditim falas · Krijo Studio",
    seoD: "Na shkruani në WhatsApp, Viber, email ose përmes formularit. Ju përgjigjemi personalisht, me shkrim, në ditë pune.",
  },
  journal: {
    h: "Blogu.|Udhëzime të thjeshta për biznese.",
    sub: "Si të merrni më shumë klientë nga Google, Instagram dhe faqja juaj. Pa zhargon, me shembuj nga rajoni.",
    cta: "Abonohu",
    seoT: "Blogu · Krijo Studio",
    seoD: "Udhëzime të thjeshta për bizneset: si të merrni më shumë klientë nga Google, Instagram dhe uebsajti juaj.",
  },
  post: {
    h: "Sa kushton një uebsajt në Kosovë në 2026?",
    sub: "Çfarë përcakton çmimin, cilat kosto harrohen dhe si t’i krahasoni ofertat pa u mashtruar nga numri i parë.",
    cta: "Hap llogaritësin",
    seoT: "Sa kushton një uebsajt në Kosovë në 2026? · Krijo Studio",
    seoD: "Çfarë përcakton çmimin e një uebsajti, cilat kosto harrohen dhe si t’i krahasoni ofertat në Kosovë, Shqipëri dhe Maqedoni.",
  },
};

export type Content = Partial<Record<string, Partial<PageCopy>>>;

/** Published value if there is one, otherwise the built-in copy. */
export function copy(content: Content | undefined, page: PageId, field: Field, defaults: Record<PageId, PageCopy> = DEFAULTS): string {
  const v = content?.[page]?.[field];
  return v && v.trim() ? v : defaults[page][field];
}

/** True when the owner has published a different value than the built-in one. */
export function edited(content: Content | undefined, page: PageId, field: Field, defaults: Record<PageId, PageCopy> = DEFAULTS): boolean {
  const v = content?.[page]?.[field];
  return Boolean(v && v.trim() && v !== defaults[page][field]);
}
