// Blog articles rendered by /blog/[slug]. The long pricing guide lives in its own page (/blog/sa-kushton-nje-uebsajt).
// Write from experience and plain facts only: no invented numbers, clients or results.

export type Block = { h?: string; p?: string[]; ul?: string[]; ol?: string[]; tip?: string };
export type PostData = {
  slug: string;
  k: "web" | "seo" | "ai" | "soc" | "price";
  t: string;
  seo?: string; // shorter title for search results when t is long (keep the whole <title> under ~65 characters)
  x: string;
  min: number;
  date: string; // ISO
  g: string; // the big glyph on the card
  body: Block[];
};

export const POSTS: PostData[] = [
  {
    slug: "google-business-profile",
    k: "seo",
    t: "Google Business Profile: si ta hapni dhe ta plotësoni siç duhet",
    seo: "Si ta hapni dhe plotësoni Google Business Profile",
    x: "Profili falas që shfaqet në Google Maps. Hap pas hapi, me gjërat që zakonisht harrohen.",
    min: 6,
    date: "2026-11-24",
    g: "G",
    body: [
      {
        p: [
          "Kur dikush shkruan në Google “dentist Prishtinë” ose “restorant afër meje”, rezultatet e para janë zakonisht harta me tre biznese. Ato vijnë nga Google Business Profile, një profil falas që e menaxhoni vetë.",
          "Shumë biznese në Kosovë e kanë profilin, por gjysmë të plotësuar: pa orar, pa foto, me numër të vjetër. Ja si ta plotësoni, hap pas hapi.",
        ],
      },
      {
        h: "1. Kontrolloni nëse profili ekziston tashmë",
        p: [
          "Kërkoni emrin e biznesit në Google Maps. Shpesh profili është krijuar nga dikush tjetër ose nga vetë Google. Nëse e gjeni, klikoni “Claim this business” dhe kaloni verifikimin. Mos hapni profil të dytë, sepse dy profile për të njëjtin biznes e ndajnë vëmendjen dhe mund të çojnë në pezullim.",
        ],
      },
      {
        h: "2. Zgjidhni kategorinë e saktë",
        p: [
          "Kategoria kryesore ndikon më shumë se çdo fushë tjetër në kërkimet ku shfaqeni. Zgjidhni atë që përshkruan më saktë punën kryesore, për shembull “Dental clinic” e jo thjesht “Doctor”. Pastaj shtoni deri në disa kategori dytësore për shërbimet e tjera.",
        ],
      },
      {
        h: "3. Adresë apo zonë shërbimi?",
        p: [
          "Nëse klientët vijnë te ju, vendosni adresën e saktë dhe kontrolloni pikën në hartë. Nëse ju shkoni te klientët (elektricist, pastrim, servis në shtëpi), mund ta fshehni adresën dhe të vendosni qytetet ku punoni.",
        ],
      },
      {
        h: "4. Plotësoni gjërat që njerëzit kontrollojnë së pari",
        ul: [
          "Orari i punës, përfshirë festat. Një orar i gabuar sjell klientë të zemëruar te dera e mbyllur.",
          "Numri i telefonit që përgjigjet, dhe linku i WhatsApp-it nëse e përdorni.",
          "Linku i uebfaqes, ose i faqes së rezervimeve.",
          "Përshkrimi: dy ose tre fjali të thjeshta për çfarë bëni dhe për kë, pa fjalë kyçe të përsëritura.",
          "Shërbimet ose menuja, me çmime kur mundeni.",
        ],
      },
      {
        h: "5. Foto të vërteta, jo stock",
        p: [
          "Ngarkoni foto të fasadës (që njerëzit ta njohin vendin), të brendshme, të ekipit dhe të punës suaj. Fotot e bëra me celular janë në rregull nëse kanë dritë të mirë. Shtoni foto të reja herë pas here: profili që lëviz duket më i besueshëm.",
        ],
      },
      {
        h: "6. Kërkoni vlerësime, dhe përgjigjuni të gjithave",
        p: [
          "Pas çdo pune të kryer, dërgojini klientit linkun e shkurtër për vlerësim. Mos ofroni zbritje në këmbim të vlerësimeve, sepse rregullat e Google e ndalojnë. Përgjigjuni çdo vlerësimi, edhe atyre negative, me qetësi dhe me një zgjidhje konkrete.",
        ],
        tip: "Ruajeni linkun e vlerësimeve si mesazh të gatshëm në WhatsApp Business. E dërgoni me një prekje.",
      },
      {
        h: "7. Postimet dhe pyetjet",
        p: [
          "Profili ka postime, si një mini-Instagram: oferta, orar festash, punë të reja. Edhe një postim në dy javë mjafton. Te seksioni i pyetjeve mund të shtoni vetë pyetjet që ju bëjnë më shpesh, bashkë me përgjigjet.",
        ],
      },
      {
        h: "Sa kohë duhet?",
        p: [
          "Hapja dhe plotësimi marrin një deri në dy orë, plus verifikimin që mund të zgjasë disa ditë. Rezultati nuk vjen brenda natës, por profili i plotë është baza për çdo gjë tjetër që bëni në Google. Nëse nuk keni kohë, e rregullojmë ne si shërbim më vete.",
        ],
      },
    ],
  },
  {
    slug: "cfare-duhet-te-kete-faqja-e-restorantit",
    k: "web",
    t: "7 gjëra që duhet të ketë faqja e një restoranti",
    x: "Menyja, orari, rruga dhe një mënyrë e shpejtë për të rezervuar. Çfarë kërkojnë mysafirët para se të vijnë.",
    min: 5,
    date: "2026-11-20",
    g: "7",
    body: [
      {
        p: [
          "Mysafiri që hap faqen e një restoranti zakonisht ka një pyetje të vetme: a ia vlen të vij sot? Faqja e mirë i përgjigjet brenda pak sekondash, në celular, pa e detyruar të kërkojë.",
        ],
      },
      {
        h: "1. Menyja si tekst, jo si PDF",
        p: [
          "Menyja në PDF ngarkohet ngadalë në celular dhe Google nuk e lexon mirë. Vendoseni si tekst në faqe, me çmime. Kur ndryshon një çmim, e ndryshoni në një minutë.",
        ],
      },
      {
        h: "2. Orari dhe statusi “hapur tani”",
        p: [
          "Orari duhet të jetë në krye ose në fund të çdo faqeje, i njëjtë me atë në Google. Nëse keni orar tjetër në festa, shkruajeni qartë disa ditë përpara.",
        ],
      },
      {
        h: "3. Rruga me një prekje",
        p: [
          "Një buton që hap Google Maps me lokacionin e saktë, plus një fjali për parkimin. Për turistët dhe diasporën kjo vlen më shumë se çdo foto.",
        ],
      },
      {
        h: "4. Rezervimi pa telefonatë",
        p: [
          "Shumë njerëz nuk duan të telefonojnë. Një buton për WhatsApp me mesazh të gatshëm, ose një formë e thjeshtë me datë, orë dhe numër personash, sjell rezervime edhe kur stafi është i zënë.",
        ],
      },
      {
        h: "5. Foto të vërteta të ushqimit dhe të ambientit",
        p: [
          "Dy ose tre foto të mira të pjatave kryesore dhe të sallës mjaftojnë. Fotot stock bien në sy dhe e ulin besimin.",
        ],
      },
      {
        h: "6. Shqip dhe anglisht",
        p: [
          "Në verë dhe në festa, shumë mysafirë vijnë nga diaspora ose janë turistë. Një version në anglisht (dhe në gjermanisht, nëse keni shumë mysafirë nga Gjermania dhe Zvicra) është punë e vogël që sjell shumë.",
        ],
      },
      {
        h: "7. Shpejtësia në celular",
        p: [
          "Shumica e vizitave vijnë nga celulari, shpesh me internet mobil. Fotot e kompresuara dhe një faqe e thjeshtë e bëjnë ndryshimin mes një mysafiri që rezervon dhe një që kthehet prapa.",
        ],
        tip: "Provojeni vetë: hapeni faqen tuaj me 4G, larg Wi-Fi-t. Nëse ju duket e ngadaltë, edhe mysafirëve u duket.",
      },
    ],
  },
  {
    slug: "cfare-ti-dergoni-agjencise",
    k: "web",
    t: "Çfarë t'i dërgoni agjencisë para se të nisë uebsajti",
    x: "Lista e materialeve që e shkurtojnë projektin me javë: logo, tekste, foto, qasje dhe vendime.",
    min: 4,
    date: "2026-11-13",
    g: "✓",
    body: [
      {
        p: [
          "Shumica e vonesave në projektet e uebfaqeve nuk vijnë nga dizajni apo kodi. Vijnë nga pritja: për tekstet, për fotot, për fjalëkalimin e domain-it. Nëse i keni këto gati që në fillim, projekti mbaron në afat.",
        ],
      },
      {
        h: "Materialet",
        ul: [
          "Logoja në format vektorial (SVG, AI ose PDF). Nëse e keni vetëm si foto, na tregoni, sepse mund ta rivizatojmë.",
          "Ngjyrat dhe shkronjat e brendit, nëse i keni të përcaktuara.",
          "Tekstet për çdo faqe, edhe si shënime të shkurtra. Ne i rregullojmë dhe i shkurtojmë.",
          "Fotot e vërteta: vendi, ekipi, produktet, puna. Sa më shumë, aq më mirë zgjedhim.",
          "Lista e shërbimeve ose produkteve, me çmime nëse doni t'i shfaqni.",
        ],
      },
      {
        h: "Qasjet",
        ul: [
          "Ku është regjistruar domain-i juaj dhe kush ka qasje.",
          "Hosting-u aktual, nëse keni faqe të vjetër.",
          "Profili i Google Business dhe faqet në rrjete sociale, për t'i lidhur me faqen.",
        ],
        tip: "Mos i dërgoni fjalëkalimet me email të thjeshtë. Shtoni agjencinë si përdorues, ose përdorni një menaxher fjalëkalimesh.",
      },
      {
        h: "Vendimet",
        ul: [
          "Kush e jep miratimin përfundimtar. Një person, jo një grup.",
          "Çfarë duhet të bëjë vizitori në faqe: të telefonojë, të shkruajë në WhatsApp, të rezervojë apo të blejë.",
          "Dy ose tre faqe që ju pëlqejnë, dhe pse.",
        ],
      },
      {
        h: "Nëse nuk i keni të gjitha",
        p: [
          "S'ka problem. Na dërgoni çfarë keni dhe ne e plotësojmë pjesën tjetër: shkruajmë tekstet nga një bisedë e shkurtër me shkrim, rregullojmë fotot ose propozojmë foto të reja. Rëndësi ka që ta dimë që në fillim, jo në javën e fundit.",
        ],
      },
    ],
  },
  {
    slug: "chatbot-ai-kur-ia-vlen",
    k: "ai",
    t: "Chatbot AI për biznesin tuaj: kur ia vlen dhe kur jo",
    x: "Një asistent që përgjigjet natën në WhatsApp është i dobishëm. Por jo për çdo biznes. Si ta vendosni.",
    min: 5,
    date: "2026-11-06",
    g: "AI",
    body: [
      {
        p: [
          "Chatbot-et AI janë bërë shumë më të mirë: kuptojnë shqipen, përgjigjen në sekonda dhe nuk lodhen në orën 23:00. Por një chatbot ia vlen vetëm kur zgjidh një problem të vërtetë që e keni çdo ditë.",
        ],
      },
      {
        h: "Kur ia vlen",
        ul: [
          "Merrni shumë mesazhe me të njëjtat pyetje: orari, çmimet, adresa, a keni vend sot.",
          "Mesazhet vijnë jashtë orarit dhe humbni klientë që nuk presin deri në mëngjes.",
          "Stafi humb kohë duke kopjuar të njëjtat përgjigje në WhatsApp dhe Instagram.",
          "Keni klientë që shkruajnë në gjuhë të ndryshme, për shembull nga diaspora.",
        ],
      },
      {
        h: "Kur nuk ia vlen",
        ul: [
          "Merrni pak mesazhe në ditë dhe i përgjigjeni vetë pa problem.",
          "Çdo pyetje kërkon vlerësim personal, për shembull një diagnozë apo një ofertë teknike.",
          "Nuk keni informacion të shkruar (çmime, rregulla, orar) që chatbot-i ta mësojë.",
        ],
      },
      {
        h: "Çfarë duhet të bëjë një chatbot i mirë",
        p: [
          "Të përgjigjet vetëm nga informacioni juaj, jo të shpikë. Të thotë “nuk e di, po ju lidh me një person” kur nuk është i sigurt. Dhe t'jua kalojë bisedën juve me një klik, me gjithë historinë, që klienti të mos e përsërisë.",
        ],
        tip: "Provojeni vetë: chatbot-i në këndin e kësaj faqeje funksionon pikërisht kështu.",
      },
      {
        h: "Si ta llogaritni",
        p: [
          "Numëroni për një javë sa mesazhe merrni dhe sa prej tyre janë pyetje të përsëritura. Shumëzojeni me kohën që ju merr secila përgjigje. Nëse del më shumë se disa orë në javë, një chatbot ka gjasa të paguhet vetë. Nëse del pak, filloni me përgjigje të gatshme në WhatsApp Business, që janë falas.",
        ],
      },
    ],
  },
];

export const postBySlug = (slug: string) => POSTS.find((p) => p.slug === slug);

const SQ_MONTHS = ["janar", "shkurt", "mars", "prill", "maj", "qershor", "korrik", "gusht", "shtator", "tetor", "nëntor", "dhjetor"];
export function sqDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${SQ_MONTHS[m - 1]} ${y}`;
}
