// @ts-nocheck
"use client";
 
// Generated from docs/design-canvas/Main.dc.html, then edited by hand where the page talks to the API.
import { Fragment } from "react";
import { A, DCLogic, on, useDC } from "./runtime";
import { HeroTitle, useCopy, useSite } from "@/components/SiteProvider";
import AuditBox from "@/components/AuditBox";
import SiteNav from "./SiteNav";
import SiteFooter from "./SiteFooter";
import { NoCalls } from "@/components/InfoBand";
import { PR, eur } from "@/content/prices";
import "./Main.css";

export class Logic extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { tab: "site", ind: "clinic" };
  }
  renderVals() {
    const W = (o) =>
      Array.isArray(o)
        ? o.length && o.every((x) => typeof x === "string")
          ? o.map((t) => ({ t }))
          : o.map(W)
        : o && typeof o === "object"
          ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, W(v)]))
          : o;
    return W(this._rv());
  }
  _rv() {
    const st = this.state;
    const T = {
      site: {
        n: "Uebsajti",
        url: "vitadental-ks.com",
        cap: "Uebsajti: i shpejtë në telefon, çmimet të qarta, rezervimi me një klik. Koncept dizajni.",
      },
      book: {
        n: "Rezervimet",
        url: "panel.krijo.studio/rezervimet",
        cap: "Rezervimet: klientët zgjedhin orën vetë, ju merrni njoftim në telefon. Të dhëna demo.",
      },
      ai: {
        n: "AI Chatbot",
        url: "panel.krijo.studio/bisedat",
        cap: "AI Chatbot: përgjigjet natën në WhatsApp dhe në uebsajt, ju e merrni bisedën kur doni. Të dhëna demo.",
      },
      panel: {
        n: "Paneli juaj",
        url: "panel.krijo.studio",
        cap: "Paneli: vizitat, kërkesat dhe rezervimet në një vend, me raport çdo muaj. Të dhëna demo.",
      },
    };
    const tab = { ...T[st.tab], site: st.tab === "site", book: st.tab === "book", ai: st.tab === "ai", panel: st.tab === "panel" };
    const EV = {
      "0-1": ["Kontroll", "A. Krasniqi", "n"],
      "1-0": ["Pastrim", "L. Hoxha", "b"],
      "1-3": ["Implant", "Dr. konsultë", "g"],
      "2-2": ["Zbardhim", "E. Berisha", "n"],
      "3-0": ["Mbushje", "F. Gashi", "b"],
      "3-4": ["Kontroll", "D. Morina", "n"],
      "4-1": ["Pastrim", "Arta K. · e re", "g"],
      "5-3": ["Ortodonci", "B. Zeqiri", "b"],
      "6-2": ["Kontroll", "V. Rama", "n"],
    };
    const CL = { n: ["#EDF2FF", "#1C3F7A", "#2458B3"], b: ["#E8F5F6", "#0E5E66", "#0E7C86"], g: ["#E8F6EF", "#157347", "#1F9D61"] };
    const IND = {
      rest: {
        n: "Restorante dhe kafene",
        k: "01",
        c: "#B4532A",
        bg: "#FBF1EA",
        site: "restorantiliqeni.mk",
        brand: "Restorant Liqeni",
        hl: "Shije nga liqeni, që nga 1998",
        btn: "Rezervo tavolinë",
        t: "Turistët dhe vendasit ju kërkojnë në telefon. Menyja duhet të lexohet pa zmadhim, në gjuhën e tyre.",
        f: ["Menyja në 3 gjuhë, pa PDF", "Rezervim tavoline online", "Porosi në WhatsApp", "Harta, orari dhe parkimi"],
        rows: [
          ["Menyja", "SQ · EN · MK"],
          ["Rezervo tavolinë", "Sot 20:00 · 4 persona"],
          ["Porosi në WhatsApp", "Dërgesë brenda 40 min"],
          ["Orari", "Hapur deri në 23:00"],
        ],
        pk: "Biznes",
        p: eur(PR.web.biznes.eur),
        d: "14 ditë",
        cta: "Kërko ofertë për restorant",
        h: "/kontakt",
      },
      clinic: {
        n: "Klinika dhe ordinanca",
        k: "02",
        c: "#0E7C86",
        bg: "#E8F5F6",
        site: "vitadental-ks.com",
        brand: "Vita Dental",
        hl: "Buzëqeshje e shëndetshme, pa pritje",
        btn: "Rezervo termin",
        t: "Pacientët duan çmime të qarta dhe një mënyrë për të rezervuar pa telefonuar. AI u përgjigjet natën.",
        f: ["Çmimorja e qartë", "Rezervime me kujtesë SMS", "AI për pyetjet e shpeshta", "Profili në Google Maps"],
        rows: [
          ["Çmimorja", "Kontroll €15 · Pastrim €30"],
          ["Rezervo termin", "Nesër, 10:00"],
          ["AI në WhatsApp", "Përgjigje 24/7"],
          ["Ekipi", "4 stomatologë"],
        ],
        pk: "Biznes + AI",
        p: eur(PR.web.biznes.eur + PR.ai.start.eur),
        d: "14 ditë",
        cta: "Shiko rastin e Vita Dental",
        h: "/punet/vita-dental",
      },
      apt: {
        n: "Apartamente dhe hotele",
        k: "03",
        c: "#2F6FB0",
        bg: "#EBF2FA",
        site: "apartamentetdeti.al",
        brand: "Apartamentet Deti",
        hl: "Pamje nga deti, 3 minuta nga plazhi",
        btn: "Kontrollo datat",
        t: "Çdo rezervim direkt është një komision më pak për Booking. Mysafirët e diasporës duan të paguajnë me kartelë.",
        f: ["Kalendar i lirë në kohë reale", "Rezervim direkt pa komision", "Faqe në 3 gjuhë", "Recensione nga Google"],
        rows: [
          ["Kalendari", "Lirë 12–19 korrik"],
          ["Rezervim direkt", "Pa komision"],
          ["Çmimi", "nga €55 / natë"],
          ["Gjuhët", "SQ · EN · IT"],
        ],
        pk: "Biznes",
        p: eur(PR.web.biznes.eur),
        d: "14 ditë",
        cta: "Kërko ofertë për apartamente",
        h: "/kontakt",
      },
      shop: {
        n: "Dyqane online",
        k: "04",
        c: "#7A4BC2",
        bg: "#F3EEFB",
        site: "modastore.al",
        brand: "Moda Store",
        hl: "Koleksioni i ri i vjeshtës",
        btn: "Bli tani",
        t: "Shitje 24 orë, me pagesë në dorë ose me kartelë, dhe dërgesa në të tre vendet.",
        f: ["Katalog me filtra", "Pagesë me kartelë ose në dorë", "Dërgesa KS · AL · MK", "Stoku i lidhur me arkën"],
        rows: [
          ["Produktet", "120 artikuj"],
          ["Pagesa", "Kartelë ose në dorë"],
          ["Dërgesa", "1–3 ditë"],
          ["Kthimi", "14 ditë falas"],
        ],
        pk: "Dyqan",
        p: eur(PR.web.dyqan.eur),
        d: "21 ditë",
        cta: "Kërko ofertë për dyqan",
        h: "/kontakt",
      },
      salon: {
        n: "Sallone bukurie",
        k: "05",
        c: "#C2417A",
        bg: "#FBEEF4",
        site: "studioela.mk",
        brand: "Studio Ela",
        hl: "Flokë, thonj dhe grim, me termin online",
        btn: "Zgjidh termin",
        t: "Klientet rezervojnë në Instagram në mesnatë. Le ta bëjë faqja punën, me kujtesë që zvogëlon mosardhjet.",
        f: ["Rezervim sipas stilistes", "Kujtesë SMS 24 orë para", "Galeria para dhe pas", "Lidhje me Instagram"],
        rows: [
          ["Shërbimet", "28 me çmim"],
          ["Stilistja", "Zgjidhni vetë"],
          ["Kujtesë", "SMS 24 orë para"],
          ["Galeria", "Para dhe pas"],
        ],
        pk: "Biznes",
        p: eur(PR.web.biznes.eur),
        d: "14 ditë",
        cta: "Kërko ofertë për sallon",
        h: "/kontakt",
      },
      pro: {
        n: "Profesionistë",
        k: "06",
        c: "#3F5568",
        bg: "#EEF1F4",
        site: "lexa-ks.com",
        brand: "Zyra Ligjore Lexa",
        hl: "Këshilla ligjore të qarta, në shqip dhe anglisht",
        btn: "Rezervo konsultë",
        t: "Avokatë, kontabilistë dhe arkitektë: besimi fitohet me tekst të qartë dhe një mënyrë të lehtë për të caktuar takim.",
        f: ["Fushat e punës të qarta", "Konsultë online 30 min", "Ngarkim i sigurt i dokumenteve", "Blog me udhëzues"],
        rows: [
          ["Fushat", "Biznes · Pronë · Familje"],
          ["Konsultë", "30 min online"],
          ["Dokumente", "Ngarkim i sigurt"],
          ["Gjuhët", "SQ · EN"],
        ],
        pk: "Start",
        p: eur(PR.web.start.eur),
        d: "7 ditë",
        cta: "Kërko ofertë",
        h: "/kontakt",
      },
    };
    const ind = IND[st.ind];
    return {
      tabs: Object.entries(T).map(([k, t]) => ({ n: t.n, on: st.tab === k ? "true" : "false", pick: () => this.setState({ tab: k }) })),
      tab,
      siteCards: [
        ["Kontroll", "€15"],
        ["Pastrim", "€30"],
        ["Zbardhim", "€120"],
      ].map(([a, b]) => ({ a, b })),
      calDays: ["Hën 17", "Mar 18", "Mër 19", "Enj 20", "Pre 21"].map((n, i) => ({ n, c: i === 2 ? "#2458B3" : "#69717D" })),
      calRows: ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00"].map((t, r) => ({
        t,
        c: [0, 1, 2, 3, 4].map((d) => {
          const e = EV[r + "-" + d];
          const c = e ? CL[e[2]] : null;
          return e
            ? { d: "block", n: e[0], s: e[1], bg: c[0], fg: c[1], edge: c[2] }
            : { d: "none", n: "", s: "", bg: "transparent", fg: "#111318", edge: "transparent" };
        }),
      })),
      today: [
        ["09:00", "L. Hoxha · Pastrim", "Erdhi", "#1F9D61"],
        ["11:00", "F. Gashi · Mbushje", "Tani", "#2458B3"],
        ["14:30", "E lirë", "Hapur", "#69717D"],
      ].map(([t, n, s, c]) => ({ t, n, s, c })),
      bookOpts: ["Kujtesë me SMS 24 orë para", "Konfirmim në WhatsApp"],
      convos: [
        ["B", "Besa M.", "22:47", "U rezervua nesër në 10:00 ✓", "#1F9D61", true],
        ["A", "Arben K.", "21:15", "A punoni të shtunën?", "#386BE5", false],
        ["L", "Lira S.", "20:02", "Sa kushton implanti?", "#C2417A", false],
        ["D", "Driton H.", "18:40", "Ku mund të parkoj?", "#B4532A", false],
        ["N", "Nora P.", "17:12", "Faleminderit shumë!", "#7A4BC2", false],
      ].map(([i, n, t, m, c, on]) => ({ i, n, t, m, col: c, bg: on ? "#FFFFFF" : "transparent", sh: on ? "0 0 0 1px #E6E8EC" : "none" })),
      chat: [
        ["in", "Përshëndetje, sa kushton zbardhimi?", "22:47"],
        [
          "ai",
          "Zbardhimi kushton €120 dhe zgjat rreth 60 minuta. Termini i parë i lirë është nesër në 10:00. Ta rezervoj?",
          "AI · u përgjigj në 4 sekonda",
        ],
        ["in", "Po, nesër në 10 më përshtatet.", "22:48"],
        ["ai", "U rezervua: e enjte 20 nëntor, 10:00. Ju dërgojmë kujtesë në mëngjes. Mirupafshim!", "AI · rezervimi u shtua në kalendar"],
      ].map(([w, t, meta]) => ({
        t,
        meta,
        al: w === "in" ? "flex-start" : "flex-end",
        br: w === "in" ? "14px 14px 14px 4px" : "14px 14px 4px 14px",
        bg: w === "in" ? "#FFFFFF" : "#0B2A5C",
        fg: w === "in" ? "#111318" : "#FFFFFF",
        sh: w === "in" ? "0 0 0 1px #E6E8EC" : "none",
      })),
      kpis: [
        ["Vizita", "1.284", "+18% nga muaji i kaluar"],
        ["Kërkesa", "38", "+9"],
        ["Rezervime online", "26", "+12"],
        ["Pyetje nga AI", "214", "81% të zgjidhura"],
      ].map(([n, v, d]) => ({ n, v, d })),
      bars: [20, 34, 28, 46, 40, 58, 30, 52, 64, 48, 72, 60, 84, 70].map((v, i) => ({ h: v + "%", c: i === 12 ? "#0B2A5C" : "#C9D6F2" })),
      leads: [
        ["AK", "Arta K. · Pastrim", "tani"],
        ["BM", "Besa M. · Zbardhim", "22:48"],
        ["LS", "Lira S. · Implant", "dje"],
        ["DH", "Driton H. · Kontroll", "dje"],
      ].map(([i, n, s]) => ({ i, n, s })),
      services: [
        {
          t: "Uebsajt",
          d: "Faqe e shpejtë që lexohet mirë në telefon, me tekst që shet dhe Google të lidhur që në ditën e parë.",
          p: "nga " + eur(PR.web.start.eur),
          w: "7–14 ditë",
          h: "/sherbimet",
          i: "M3 5h18v14H3zM3 9h18M7 7h.01",
        },
        {
          t: "Dyqan online",
          d: "Produkte, pagesë me kartelë ose në dorë, dërgesa në Kosovë, Shqipëri dhe Maqedoni.",
          p: "nga " + eur(PR.web.dyqan.eur),
          w: "21 ditë",
          h: "/sherbimet",
          i: "M5 7h14l-1 13H6zM9 7a3 3 0 0 1 6 0",
        },
        {
          t: "AI Chatbot",
          d: "Përgjigjet në WhatsApp, Instagram dhe uebsajt 24 orë, dhe rezervon termine vetë.",
          p: "nga " + eur(PR.ai.start.eur) + " + " + eur(PR.ai.start.monthly) + "/muaj",
          w: PR.ai.days + " ditë",
          h: "/ai",
          i: "M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z",
        },
        {
          t: "Logo dhe brend",
          d: "Logo, ngjyra, shkronja dhe udhëzues i shkurtër, gati për tabelë, Instagram dhe faturë.",
          p: "nga " + eur(PR.brand.logo),
          w: "7–10 ditë",
          h: "/sherbimet",
          i: "M12 3a9 9 0 1 0 9 9M12 7v5l3 3",
        },
        {
          t: "Rrjete sociale",
          d: "Plan mujor, dizajne dhe tekste për Instagram dhe Facebook, në gjuhën e klientëve tuaj.",
          p: eur(PR.social.monthly) + " / muaj",
          w: "çdo muaj",
          h: "/sherbimet",
          i: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
        },
        {
          t: "Google dhe SEO",
          d: "Profili në Google Maps, recensionet dhe faqet që dalin kur dikush kërkon “afër meje”.",
          p: "nga " + eur(PR.google.start),
          w: "5 ditë",
          h: "/sherbimet",
          i: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4",
        },
      ],
      inds: Object.entries(IND).map(([k, v]) => ({
        ...v,
        open: st.ind === k,
        exp: st.ind === k ? "true" : "false",
        pick: () => this.setState({ ind: k }),
      })),
      ind: { ...ind, rows: ind.rows.map(([a, b]) => ({ a, b })) },
      stats: [
        ["7–21 ditë", "Afati i paketës, i shkruar në ofertë"],
        ["0 thirrje", "Flasim në WhatsApp, Viber ose email"],
        ["€0", "Kosto të fshehura pas ofertës"],
        ["30–90 ditë", "Mbështetje falas pas lansimit, sipas paketës"],
      ].map(([v, d]) => ({ v, d })),
      steps: [
        {
          d: "Dita 1",
          a: 1,
          b: 1,
          t: "Auditimi",
          x: "Shikojmë uebfaqen, Google dhe 3 konkurrentë. Ju dërgojmë raportin dhe çmimin fiks.",
          o: "raport dhe ofertë",
        },
        { d: "Dita 2", a: 2, b: 2, t: "Pyetësori", x: "Plotësoni një formular të shkurtër. Faqet, tekstin dhe afatin i konfirmojmë me mesazh.", o: "plan me data" },
        {
          d: "Ditët 3–12",
          a: 3,
          b: 12,
          t: "Dizajni dhe ndërtimi",
          x: "Në portal shihni ecurinë dhe miratoni çdo hap, ose kërkoni ndryshime me një koment.",
          o: "dy raunde ndryshimesh",
        },
        { d: "Dita 13–14", a: 13, b: 14, t: "Lansimi", x: "Testojmë në telefona, lidhim Google dhe ju dërgojmë një udhëzues me video për panelin.", o: "uebsajt live" },
      ],
      plans: [
        {
          n: "Start",
          d: "Për bizneset që duan të dalin online shpejt.",
          p: eur(PR.web.start.eur),
          u: "njëherësh",
          f: ["Deri në 5 faqe", "Gati në 7 ditë", "Google Maps i lidhur", "Formular dhe WhatsApp"],
          cta: "Fillo me Start",
          cls: "w",
          bg: "#FFFFFF",
          edge: "#E6E8EC",
          hot: false,
        },
        {
          n: "Biznes",
          d: "Për bizneset që duan kërkesa dhe rezervime çdo javë.",
          p: eur(PR.web.biznes.eur),
          u: "njëherësh",
          f: ["Deri në 10 faqe, 2 gjuhë", "Gati në 14 ditë", "Rezervime ose kërkesa online", "Tekst që shet, nga ne"],
          cta: "Zgjidh Biznes",
          cls: "",
          bg: "#F5F8FF",
          edge: "#CFD9F8",
          hot: true,
        },
        {
          n: "Dyqan",
          d: "Për ata që shesin produkte në të tre vendet.",
          p: eur(PR.web.dyqan.eur),
          u: "njëherësh",
          f: ["50 produkte të ngarkuara nga ne", "Gati në 21 ditë", "Pagesë me kartelë ose në dorë", "Dërgesa KS · AL · MK"],
          cta: "Fillo me Dyqan",
          cls: "w",
          bg: "#FFFFFF",
          edge: "#E6E8EC",
          hot: false,
        },
      ],
      faq: [
        [
          "Sa kohë duhet që uebsajti të jetë gati?",
          "Start në 7 ditë, Biznes në 14, Dyqan në 21. Afati shkruhet në ofertë me data, dhe ecurinë e shihni në portal.",
        ],
        [
          "Çka duhet t’ju dërgoj unë?",
          "Logon nëse e keni, disa foto dhe përgjigjet e një pyetësori të shkurtër. Tekstin e shkruajmë ne, ju vetëm e aprovoni.",
        ],
        [
          "Kush e zotëron domenin dhe uebsajtin?",
          "Ju. Domeni regjistrohet në emrin tuaj dhe ju japim qasje të plotë. Nëse largoheni, gjithçka mbetet e juaja.",
        ],
        ["Si paguhet?", "50% në fillim dhe 50% në lansim, me marrëveshje me shkrim. Pagesa bëhet me transfertë bankare."],
        [
          "A punoni me biznese në Shqipëri dhe Maqedoni?",
          "Po. Punojmë online, me mesazhe, dhe faturojmë në euro, lek ose denarë. Faqen e shkruajmë në shqip dhe anglisht; për maqedonisht na pyesni para ofertës.",
        ],
        [
          "Çka ndodh pas lansimit?",
          "30 deri 90 ditë mbështetje falas, sipas paketës. Pastaj mund të zgjidhni një plan mirëmbajtjeje nga " + eur(PR.care.baza) + " në muaj, ose ta menaxhoni vetë.",
        ],
      ].map(([q, a]) => ({ q, a })),
    };
  }
}

export default function Main(props: any) {
  const ctx = useSite();
  const { t, ed } = useCopy("home");
  const $v: any = useDC(Logic, props);
  const offer = ctx?.site.offer;
  return (
    <div className="pg-main" style={{ display: "contents" }}>
      <div className="k">
        <SiteNav current="home" />{" "}
        <main id="main">
        <div className="wrap">
          <section
            style={{
              padding: "104px var(--gutter) 0",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              gap: "24px",
            }}
          >
            <A
              href="/kontakt"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                height: "30px",
                padding: "0 12px",
                borderRadius: "999px",
                boxShadow: "inset 0 0 0 1px #E6E8EC",
                fontSize: "13px",
                fontWeight: "500",
                color: "#4A5059",
              }}
            >
              <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#1F9D61", boxShadow: "0 0 0 3px #DDF3E8" }} />
              {offer?.on && offer.left > 0
                ? `Ofertë themelimi: ${offer.pct}% zbritje, ${offer.left} vende të lira`
                : "Auditim falas, me shkrim"}
              <span style={{ color: "#9AA0A9" }}>→</span>
            </A>{" "}
            <h1 className="h1" style={{ maxWidth: "1140px" }}>
              {ed("h") ? (
                <HeroTitle text={t("h")} />
              ) : (
                <>
                  {"Uebsajte që sjellin "}
                  <span className="mk">klientë</span>,<br />
                  <span className="g">jo vetëm vizita.</span>
                </>
              )}
            </h1>{" "}
            <p className="lead" style={{ maxWidth: "640px" }}>
              {t("sub")}
            </p>{" "}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", justifyContent: "center", paddingTop: "4px" }}>
              <A className="btn lg" href="#auditimi">
                {t("cta")}
              </A>
              <A className="btn w lg" href="/cmimet">
                Shiko çmimet
              </A>
            </div>{" "}
            <span className="xs">Nga {eur(PR.web.start.eur)} · Pa kontratë vjetore · 30–90 ditë mbështetje falas pas lansimit</span>
          </section>{" "}
          <section style={{ padding: "64px var(--gutter) 0", display: "flex", flexDirection: "column", alignItems: "center", gap: "20px" }}>
            <div className="seg" role="tablist" aria-label="Çka merrni">
              {($v.tabs ?? []).map((t: any, t$i: number) => (
                <Fragment key={t$i}>
                  <button type="button" role="tab" aria-selected={t.on} onClick={t.pick}>
                    {t.n}
                  </button>
                </Fragment>
              ))}
            </div>{" "}
            <div
              style={{
                width: "100%",
                borderRadius: "20px 20px 0 0",
                padding: "40px 40px 0",
                background: "radial-gradient(70% 90% at 50% 100%, #D6E0FA 0%, #EEF2FD 45%, #F7F8FC 75%)",
                overflow: "hidden",
              }}
            >
              <div className="sheet" style={{ overflow: "hidden", borderRadius: "12px 12px 0 0" }}>
                <div
                  style={{
                    height: "40px",
                    display: "flex",
                    alignItems: "center",
                    gap: "7px",
                    padding: "0 14px",
                    borderBottom: "1px solid #EFF1F3",
                    background: "#FAFAFB",
                  }}
                >
                  <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#E1E3E7" }} />
                  <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#E1E3E7" }} />
                  <span style={{ width: "10px", height: "10px", borderRadius: "50%", background: "#E1E3E7" }} />{" "}
                  <span
                    style={{
                      margin: "0 auto",
                      height: "24px",
                      minWidth: "300px",
                      padding: "0 12px",
                      borderRadius: "6px",
                      background: "#F1F2F4",
                      fontSize: "12px",
                      color: "#6E7580",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "6px",
                    }}
                  >
                    <svg
                      width="11"
                      height="11"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      aria-hidden="true"
                    >
                      <rect x="5" y="11" width="14" height="10" rx="2" />
                      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                    </svg>
                    {$v.tab.url}
                  </span>{" "}
                  <span style={{ width: "44px" }} />
                </div>{" "}
                <div style={{ height: "520px", position: "relative", overflow: "hidden", textAlign: "left" }}>
                  {on($v.tab.site) && (
                    <>
                      <div
                        style={{
                          height: "100%",
                          background: "linear-gradient(180deg, #E8F5F6 0%, #FFFFFF 78%)",
                          display: "flex",
                          flexDirection: "column",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 32px" }}>
                          <b style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "15px", color: "#0E5E66" }}>
                            <span style={{ width: "20px", height: "20px", borderRadius: "6px", background: "#0E7C86" }} />
                            Vita Dental
                          </b>{" "}
                          <span className="hidem" style={{ display: "flex", gap: "24px", fontSize: "13px", color: "#4A5666" }}>
                            <span>Shërbimet</span>
                            <span>Çmimet</span>
                            <span>Ekipi</span>
                            <span>Kontakt</span>
                          </span>{" "}
                          <span
                            style={{
                              height: "32px",
                              padding: "0 12px",
                              borderRadius: "8px",
                              background: "#0E7C86",
                              color: "#FFFFFF",
                              fontSize: "13px",
                              fontWeight: "600",
                              display: "inline-flex",
                              alignItems: "center",
                            }}
                          >
                            Rezervo termin
                          </span>
                        </div>{" "}
                        <div
                          className="two"
                          style={{
                            display: "grid",
                            gridTemplateColumns: "1.1fr 1fr",
                            gap: "36px",
                            padding: "24px 32px 0",
                            alignItems: "start",
                          }}
                        >
                          <div style={{ display: "flex", flexDirection: "column", gap: "16px", paddingTop: "24px" }}>
                            <span
                              style={{
                                fontSize: "12px",
                                fontWeight: "600",
                                color: "#0E7C86",
                                letterSpacing: ".06em",
                                textTransform: "uppercase",
                              }}
                            >
                              Klinikë dentare · Prishtinë
                            </span>{" "}
                            <b style={{ fontSize: "44px", lineHeight: "1.02", letterSpacing: "-.035em", color: "#0A2A2E" }}>
                              Buzëqeshje e shëndetshme, pa pritje.
                            </b>{" "}
                            <span style={{ fontSize: "15px", lineHeight: "1.55", color: "#4A5666", maxWidth: "420px" }}>
                              Rezervoni online në 30 sekonda. Konfirmim me SMS dhe WhatsApp, çmimet të shkruara para se të vini.
                            </span>{" "}
                            <div style={{ display: "flex", gap: "8px" }}>
                              <span
                                style={{
                                  height: "38px",
                                  padding: "0 14px",
                                  borderRadius: "9px",
                                  background: "#0E7C86",
                                  color: "#FFFFFF",
                                  fontSize: "13px",
                                  fontWeight: "600",
                                  display: "inline-flex",
                                  alignItems: "center",
                                }}
                              >
                                Rezervo termin
                              </span>
                              <span
                                style={{
                                  height: "38px",
                                  padding: "0 14px",
                                  borderRadius: "9px",
                                  boxShadow: "inset 0 0 0 1px #BFDDE0",
                                  color: "#0E5E66",
                                  fontSize: "13px",
                                  fontWeight: "600",
                                  display: "inline-flex",
                                  alignItems: "center",
                                }}
                              >
                                Shiko çmimet
                              </span>
                            </div>{" "}
                            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "8px", paddingTop: "18px" }}>
                              {($v.siteCards ?? []).map((c: any, c$i: number) => (
                                <Fragment key={c$i}>
                                  <div
                                    style={{
                                      border: "1px solid #D9ECEE",
                                      borderRadius: "10px",
                                      padding: "12px",
                                      background: "#FFFFFF",
                                      display: "flex",
                                      flexDirection: "column",
                                      gap: "2px",
                                    }}
                                  >
                                    <b style={{ fontSize: "13px", color: "#0A2A2E" }}>{c.a}</b>
                                    <span style={{ fontSize: "12px", color: "#0E7C86", fontWeight: "600" }}>{c.b}</span>
                                  </div>
                                </Fragment>
                              ))}
                            </div>
                          </div>{" "}
                          <div
                            style={{
                              position: "relative",
                              height: "380px",
                              borderRadius: "16px",
                              background: "linear-gradient(150deg, #CDEBEE 0%, #8FCDD3 100%)",
                              overflow: "hidden",
                            }}
                          >
                            <svg
                              width="100%"
                              height="100%"
                              viewBox="0 0 400 380"
                              preserveAspectRatio="xMidYMid slice"
                              aria-hidden="true"
                              style={{ position: "absolute", inset: "0" }}
                            >
                              <circle cx="300" cy="90" r="120" fill="#FFFFFF" opacity=".18" />
                              <path
                                d="M168 150c-26 0-40 18-40 42 0 32 14 52 20 82 4 18 10 34 22 34 14 0 12-34 30-34s16 34 30 34c12 0 18-16 22-34 6-30 20-50 20-82 0-24-14-42-40-42-14 0-22 8-32 8s-18-8-32-8z"
                                fill="#FFFFFF"
                                opacity=".92"
                              />
                            </svg>{" "}
                            <div
                              style={{
                                position: "absolute",
                                left: "18px",
                                bottom: "18px",
                                right: "18px",
                                background: "#FFFFFF",
                                borderRadius: "12px",
                                padding: "14px 16px",
                                display: "flex",
                                alignItems: "center",
                                gap: "12px",
                                boxShadow: "0 8px 24px rgba(10,42,46,.14)",
                              }}
                            >
                              <span
                                style={{
                                  width: "36px",
                                  height: "36px",
                                  borderRadius: "10px",
                                  background: "#E3F3F4",
                                  color: "#0E7C86",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                }}
                              >
                                <svg
                                  width="18"
                                  height="18"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2"
                                  strokeLinecap="round"
                                  aria-hidden="true"
                                >
                                  <rect x="4" y="5" width="16" height="15" rx="2" />
                                  <path d="M4 10h16M9 3v4M15 3v4" />
                                </svg>
                              </span>{" "}
                              <span style={{ display: "flex", flexDirection: "column" }}>
                                <b style={{ fontSize: "13px", color: "#0A2A2E" }}>Termini i parë i lirë</b>
                                <span style={{ fontSize: "12px", color: "#4A5666" }}>Sot, 14:30 · Kontroll</span>
                              </span>{" "}
                              <span style={{ marginLeft: "auto", fontSize: "12px", fontWeight: "600", color: "#0E7C86" }}>Rezervo →</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                  {on($v.tab.book) && (
                    <>
                      <div style={{ height: "100%", display: "grid", gridTemplateColumns: "1fr 290px" }}>
                        <div
                          style={{
                            padding: "20px 24px",
                            display: "flex",
                            flexDirection: "column",
                            gap: "14px",
                            borderRight: "1px solid #EFF1F3",
                            minWidth: "0",
                          }}
                        >
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <b style={{ fontSize: "16px", letterSpacing: "-.01em" }}>17–21 nëntor</b>
                            <span
                              style={{
                                display: "inline-flex",
                                padding: "3px",
                                borderRadius: "8px",
                                background: "#F1F2F4",
                                fontSize: "12px",
                                fontWeight: "600",
                                color: "#6E7580",
                              }}
                            >
                              <span style={{ padding: "4px 10px" }}>Dita</span>
                              <span
                                style={{
                                  padding: "4px 10px",
                                  borderRadius: "6px",
                                  background: "#FFFFFF",
                                  color: "#111318",
                                  boxShadow: "0 1px 2px rgba(17,19,24,.1)",
                                }}
                              >
                                Java
                              </span>
                              <span style={{ padding: "4px 10px" }}>Muaji</span>
                            </span>
                          </div>{" "}
                          <div
                            style={{
                              display: "grid",
                              gridTemplateColumns: "48px repeat(5, minmax(0, 1fr))",
                              fontSize: "12px",
                              color: "#69717D",
                            }}
                          >
                            <span />
                            {($v.calDays ?? []).map((d: any, d$i: number) => (
                              <Fragment key={d$i}>
                                <span style={{ padding: "0 6px 8px", fontWeight: "600", color: `${d.c}` }}>{d.n}</span>
                              </Fragment>
                            ))}
                          </div>{" "}
                          <div style={{ display: "flex", flexDirection: "column" }}>
                            {($v.calRows ?? []).map((r: any, r$i: number) => (
                              <Fragment key={r$i}>
                                <div
                                  style={{
                                    display: "grid",
                                    gridTemplateColumns: "48px repeat(5, minmax(0, 1fr))",
                                    height: "54px",
                                    borderTop: "1px solid #EFF1F3",
                                  }}
                                >
                                  <span style={{ fontSize: "11px", color: "#9AA0A9", paddingTop: "4px" }}>{r.t}</span>
                                  {(r.c ?? []).map((c: any, c$i: number) => (
                                    <Fragment key={c$i}>
                                      <span style={{ padding: "3px", borderLeft: "1px solid #F4F5F7" }}>
                                        <span
                                          style={{
                                            display: `${c.d}`,
                                            height: "100%",
                                            borderRadius: "6px",
                                            padding: "5px 7px",
                                            background: `${c.bg}`,
                                            color: `${c.fg}`,
                                            borderLeft: `3px solid ${c.edge}`,
                                            fontSize: "11px",
                                            lineHeight: "1.3",
                                            overflow: "hidden",
                                          }}
                                        >
                                          <b style={{ display: "block", fontWeight: "600" }}>{c.n}</b>
                                          {c.s}
                                        </span>
                                      </span>
                                    </Fragment>
                                  ))}
                                </div>
                              </Fragment>
                            ))}
                          </div>
                        </div>{" "}
                        <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "12px", background: "#FAFAFB" }}>
                          <div
                            style={{
                              background: "#FFFFFF",
                              borderRadius: "10px",
                              padding: "14px",
                              boxShadow: "0 0 0 1px #E6E8EC",
                              display: "flex",
                              flexDirection: "column",
                              gap: "6px",
                            }}
                          >
                            <span
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "6px",
                                fontSize: "11px",
                                fontWeight: "600",
                                color: "#1F9D61",
                                textTransform: "uppercase",
                                letterSpacing: ".05em",
                              }}
                            >
                              <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#1F9D61" }} />
                              Rezervim i ri · tani
                            </span>{" "}
                            <b style={{ fontSize: "14px" }}>Arta K. · Pastrim profesional</b>{" "}
                            <span style={{ fontSize: "12px", color: "#6E7580" }}>E enjte 20 nëntor, 11:00 · nga uebsajti</span>
                          </div>{" "}
                          <span style={{ fontSize: "12px", fontWeight: "600", color: "#69717D", paddingTop: "6px" }}>Sot</span>
                          {($v.today ?? []).map((t: any, t$i: number) => (
                            <Fragment key={t$i}>
                              <div style={{ display: "flex", gap: "10px", alignItems: "center", fontSize: "13px" }}>
                                <span style={{ width: "44px", color: "#69717D" }}>{t.t}</span>
                                <span style={{ flex: "1" }}>{t.n}</span>
                                <span style={{ fontSize: "11px", color: `${t.c}`, fontWeight: "600" }}>{t.s}</span>
                              </div>
                            </Fragment>
                          ))}
                          <div
                            style={{
                              marginTop: "auto",
                              display: "flex",
                              flexDirection: "column",
                              gap: "10px",
                              paddingTop: "12px",
                              borderTop: "1px solid #EFF1F3",
                            }}
                          >
                            {($v.bookOpts ?? []).map((o: any, o$i: number) => (
                              <Fragment key={o$i}>
                                <div
                                  style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    fontSize: "12px",
                                    color: "#4A5059",
                                  }}
                                >
                                  {o.t}
                                  <span
                                    style={{
                                      width: "28px",
                                      height: "16px",
                                      borderRadius: "8px",
                                      background: "#0B2A5C",
                                      position: "relative",
                                    }}
                                  >
                                    <span
                                      style={{
                                        position: "absolute",
                                        right: "2px",
                                        top: "2px",
                                        width: "12px",
                                        height: "12px",
                                        borderRadius: "50%",
                                        background: "#FFFFFF",
                                      }}
                                    />
                                  </span>
                                </div>
                              </Fragment>
                            ))}
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                  {on($v.tab.ai) && (
                    <>
                      <div style={{ height: "100%", display: "grid", gridTemplateColumns: "270px 1fr" }}>
                        <div
                          style={{
                            borderRight: "1px solid #EFF1F3",
                            background: "#FAFAFB",
                            padding: "14px 10px",
                            display: "flex",
                            flexDirection: "column",
                            gap: "2px",
                          }}
                        >
                          <span style={{ fontSize: "12px", fontWeight: "600", color: "#69717D", padding: "4px 8px 8px" }}>
                            Bisedat · 3 të reja
                          </span>
                          {($v.convos ?? []).map((c: any, c$i: number) => (
                            <Fragment key={c$i}>
                              <div
                                style={{
                                  display: "flex",
                                  gap: "10px",
                                  padding: "10px 8px",
                                  borderRadius: "8px",
                                  background: `${c.bg}`,
                                  boxShadow: `${c.sh}`,
                                }}
                              >
                                <span
                                  style={{
                                    flex: "none",
                                    width: "30px",
                                    height: "30px",
                                    borderRadius: "50%",
                                    background: `${c.col}`,
                                    color: "#FFFFFF",
                                    fontSize: "12px",
                                    fontWeight: "600",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                  }}
                                >
                                  {c.i}
                                </span>{" "}
                                <span style={{ flex: "1", minWidth: "0", display: "flex", flexDirection: "column", gap: "2px" }}>
                                  <span style={{ display: "flex", justifyContent: "space-between", fontSize: "13px" }}>
                                    <b style={{ fontWeight: "600" }}>{c.n}</b>
                                    <span style={{ fontSize: "11px", color: "#9AA0A9" }}>{c.t}</span>
                                  </span>
                                  <span
                                    style={{
                                      fontSize: "12px",
                                      color: "#6E7580",
                                      whiteSpace: "nowrap",
                                      overflow: "hidden",
                                      textOverflow: "ellipsis",
                                    }}
                                  >
                                    {c.m}
                                  </span>
                                </span>
                              </div>
                            </Fragment>
                          ))}
                        </div>{" "}
                        <div style={{ display: "flex", flexDirection: "column", minWidth: "0" }}>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              padding: "14px 20px",
                              borderBottom: "1px solid #EFF1F3",
                            }}
                          >
                            <span style={{ display: "flex", flexDirection: "column" }}>
                              <b style={{ fontSize: "14px" }}>Besa M.</b>
                              <span style={{ fontSize: "12px", color: "#69717D" }}>WhatsApp · 22:47</span>
                            </span>
                            <span
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "6px",
                                height: "26px",
                                padding: "0 10px",
                                borderRadius: "999px",
                                background: "#E8F6EF",
                                color: "#157347",
                                fontSize: "12px",
                                fontWeight: "600",
                              }}
                            >
                              <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#1F9D61" }} />
                              AI aktiv
                            </span>
                          </div>{" "}
                          <div
                            style={{
                              flex: "1",
                              padding: "20px",
                              display: "flex",
                              flexDirection: "column",
                              gap: "10px",
                              background: "#FBFBFC",
                            }}
                          >
                            {($v.chat ?? []).map((m: any, m$i: number) => (
                              <Fragment key={m$i}>
                                <div style={{ display: "flex", flexDirection: "column", alignItems: `${m.al}`, gap: "3px" }}>
                                  <span
                                    style={{
                                      maxWidth: "72%",
                                      padding: "10px 13px",
                                      borderRadius: `${m.br}`,
                                      background: `${m.bg}`,
                                      color: `${m.fg}`,
                                      fontSize: "13px",
                                      lineHeight: "1.5",
                                      boxShadow: `${m.sh}`,
                                    }}
                                  >
                                    {m.t}
                                  </span>{" "}
                                  <span style={{ fontSize: "11px", color: "#9AA0A9" }}>{m.meta}</span>
                                </div>
                              </Fragment>
                            ))}
                          </div>{" "}
                          <div style={{ display: "flex", gap: "8px", padding: "12px 16px", borderTop: "1px solid #EFF1F3" }}>
                            <span
                              style={{
                                flex: "1",
                                height: "36px",
                                borderRadius: "8px",
                                background: "#F4F5F7",
                                fontSize: "13px",
                                color: "#9AA0A9",
                                display: "flex",
                                alignItems: "center",
                                padding: "0 12px",
                              }}
                            >
                              Shkruani një mesazh…
                            </span>
                            <span
                              style={{
                                height: "36px",
                                padding: "0 12px",
                                borderRadius: "8px",
                                boxShadow: "inset 0 0 0 1px #D9DCE1",
                                fontSize: "12px",
                                fontWeight: "600",
                                display: "inline-flex",
                                alignItems: "center",
                              }}
                            >
                              Merre bisedën
                            </span>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                  {on($v.tab.panel) && (
                    <>
                      <div style={{ height: "100%", padding: "22px 26px", display: "flex", flexDirection: "column", gap: "16px" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                            <b style={{ fontSize: "18px", letterSpacing: "-.02em" }}>Mirëmëngjes, Vita Dental</b>
                            <span style={{ fontSize: "12px", color: "#69717D" }}>Paneli juaj · 30 ditët e fundit</span>
                          </span>
                          <span
                            style={{
                              height: "30px",
                              padding: "0 10px",
                              borderRadius: "8px",
                              boxShadow: "inset 0 0 0 1px #E6E8EC",
                              fontSize: "12px",
                              fontWeight: "600",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "6px",
                            }}
                          >
                            Shkarko raportin
                          </span>
                        </div>{" "}
                        <div className="rule" style={{ gridTemplateColumns: "repeat(4, 1fr)", borderRadius: "10px" }}>
                          {($v.kpis ?? []).map((s: any, s$i: number) => (
                            <Fragment key={s$i}>
                              <div style={{ padding: "14px 16px", display: "flex", flexDirection: "column", gap: "4px" }}>
                                <span style={{ fontSize: "12px", color: "#69717D" }}>{s.n}</span>
                                <b style={{ fontSize: "24px", fontWeight: "600", letterSpacing: "-.03em" }}>{s.v}</b>
                                <span style={{ fontSize: "11px", fontWeight: "600", color: "#1F9D61" }}>{s.d}</span>
                              </div>
                            </Fragment>
                          ))}
                        </div>{" "}
                        <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: "14px", flex: "1", minHeight: "0" }}>
                          <div
                            style={{
                              border: "1px solid #E6E8EC",
                              borderRadius: "10px",
                              padding: "14px 16px",
                              display: "flex",
                              flexDirection: "column",
                              gap: "10px",
                            }}
                          >
                            <span style={{ fontSize: "12px", fontWeight: "600", color: "#4A5059" }}>Rezervime online në ditë</span>{" "}
                            <div
                              style={{ flex: "1", display: "flex", alignItems: "flex-end", gap: "6px", borderBottom: "1px solid #EFF1F3" }}
                            >
                              {($v.bars ?? []).map((b: any, b$i: number) => (
                                <Fragment key={b$i}>
                                  <span style={{ flex: "1", height: `${b.h}`, borderRadius: "3px 3px 0 0", background: `${b.c}` }} />
                                </Fragment>
                              ))}
                            </div>
                          </div>{" "}
                          <div
                            style={{
                              border: "1px solid #E6E8EC",
                              borderRadius: "10px",
                              padding: "14px 16px",
                              display: "flex",
                              flexDirection: "column",
                              gap: "10px",
                            }}
                          >
                            <span style={{ fontSize: "12px", fontWeight: "600", color: "#4A5059" }}>Kërkesat e fundit</span>
                            {($v.leads ?? []).map((l: any, l$i: number) => (
                              <Fragment key={l$i}>
                                <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px" }}>
                                  <span
                                    style={{
                                      width: "24px",
                                      height: "24px",
                                      borderRadius: "50%",
                                      background: "#EDF2FF",
                                      color: "#2458B3",
                                      fontSize: "10px",
                                      fontWeight: "700",
                                      display: "inline-flex",
                                      alignItems: "center",
                                      justifyContent: "center",
                                    }}
                                  >
                                    {l.i}
                                  </span>
                                  <span style={{ flex: "1" }}>{l.n}</span>
                                  <span style={{ color: "#69717D" }}>{l.s}</span>
                                </div>
                              </Fragment>
                            ))}
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>{" "}
            <span className="xs" style={{ paddingBottom: "0" }}>
              {$v.tab.cap}
            </span>
          </section>{" "}
          <section
            style={{
              marginTop: "56px",
              padding: "36px var(--gutter)",
              borderTop: "1px solid #E6E8EC",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "20px 40px",
            }}
          >
            <span className="xs" style={{ maxWidth: "220px" }}>
              Mjetet me të cilat ndërtojmë
            </span>{" "}
            <div
              style={{
                flex: "1",
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                gap: "16px 32px",
                fontSize: "18px",
                fontWeight: "600",
                letterSpacing: "-.02em",
                color: "#A3A9B2",
              }}
            >
              <span>Figma</span>
              <span>WordPress</span>
              <span>Next.js</span>
              <span>WooCommerce</span>
              <span>Google</span>
              <span>WhatsApp</span>
              <span>Cloudflare</span>
            </div>
          </section>{" "}
          <section className="sec">
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "24px",
                justifyContent: "space-between",
                alignItems: "flex-end",
                marginBottom: "48px",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "720px" }}>
                <span className="tag" style={{ alignSelf: "flex-start" }}>
                  Shërbimet
                </span>
                <h2 className="h2">
                  {"Gjithçka që i duhet biznesit online. "}
                  <span className="g">Një studio, një marrëveshje.</span>
                </h2>
              </div>{" "}
              <A className="lnk" href="/sherbimet">
                Të gjitha shërbimet →
              </A>
            </div>{" "}
            <div className="rule" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(300px, 100%), 1fr))" }}>
              {($v.services ?? []).map((s: any, s$i: number) => (
                <Fragment key={s$i}>
                  <A
                    className="cell"
                    href={s.h}
                    style={{ padding: "32px", display: "flex", flexDirection: "column", gap: "14px", minHeight: "250px" }}
                  >
                    <span className="ico">
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d={s.i} />
                      </svg>
                    </span>{" "}
                    <b className="h3">{s.t}</b>{" "}
                    <span className="sm" style={{ flex: "1" }}>
                      {s.d}
                    </span>{" "}
                    <span
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: "13px",
                        paddingTop: "14px",
                        borderTop: "1px solid #EFF1F3",
                      }}
                    >
                      <b style={{ fontWeight: "600" }}>{s.p}</b>
                      <span style={{ color: "#69717D" }}>{s.w}</span>
                    </span>
                  </A>
                </Fragment>
              ))}
            </div>
          </section>{" "}
          <section className="sec" style={{ background: "#FAFAFB" }}>
            <div className="two" style={{ display: "grid", gridTemplateColumns: "1fr 1.15fr", gap: "64px", alignItems: "start" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <span className="tag" style={{ alignSelf: "flex-start" }}>
                  Për biznesin tuaj
                </span>{" "}
                <h2 className="h2" style={{ marginBottom: "24px" }}>
                  {"I ndërtuar për mënyrën si punoni. "}
                  <span className="g">Jo një shabllon.</span>
                </h2>{" "}
                <div>
                  {($v.inds ?? []).map((i: any, i$i: number) => (
                    <Fragment key={i$i}>
                      <div>
                        <button className="acc" type="button" aria-expanded={i.exp} onClick={i.pick}>
                          {i.n}
                          <span style={{ fontSize: "13px", fontWeight: "500", color: "#9AA0A9" }}>{i.k}</span>
                        </button>
                        {on(i.open) && (
                          <>
                            <div style={{ padding: "0 0 24px", display: "flex", flexDirection: "column", gap: "14px" }}>
                              <span className="p">{i.t}</span>{" "}
                              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px 16px" }}>
                                {(i.f ?? []).map((f: any, f$i: number) => (
                                  <Fragment key={f$i}>
                                    <span
                                      style={{
                                        display: "flex",
                                        gap: "8px",
                                        alignItems: "flex-start",
                                        fontSize: "14px",
                                        lineHeight: "1.45",
                                        color: "#2A2E35",
                                      }}
                                    >
                                      <svg
                                        width="16"
                                        height="16"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="#2458B3"
                                        strokeWidth="2.4"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                        style={{ flex: "none", marginTop: "2px" }}
                                      >
                                        <path d="M5 12l5 5L19 7" />
                                      </svg>
                                      {f.t}
                                    </span>
                                  </Fragment>
                                ))}
                              </div>{" "}
                              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "12px", paddingTop: "6px" }}>
                                <A className="btn" href={i.h}>
                                  {i.cta}
                                </A>
                                <span className="xs">
                                  {"Paketa "}
                                  {i.pk}
                                  {" · "}
                                  {i.p}
                                  {" · "}
                                  {i.d}
                                </span>
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    </Fragment>
                  ))}
                </div>
              </div>{" "}
              <div
                style={{
                  position: "sticky",
                  top: "24px",
                  borderRadius: "18px",
                  background: `${$v.ind.bg}`,
                  padding: "36px",
                  minHeight: "560px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <div className="sheet" style={{ width: "100%", maxWidth: "440px", overflow: "hidden" }}>
                  <div
                    style={{
                      height: "34px",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      padding: "0 12px",
                      background: "#FAFAFB",
                      borderBottom: "1px solid #EFF1F3",
                    }}
                  >
                    <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#E1E3E7" }} />
                    <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#E1E3E7" }} />
                    <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#E1E3E7" }} />
                    <span style={{ margin: "0 auto", fontSize: "11px", color: "#69717D" }}>{$v.ind.site}</span>
                  </div>{" "}
                  <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "14px" }}>
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        fontSize: "13px",
                        fontWeight: "600",
                        color: `${$v.ind.c}`,
                      }}
                    >
                      <span style={{ width: "16px", height: "16px", borderRadius: "5px", background: `${$v.ind.c}` }} />
                      {$v.ind.brand}
                    </span>{" "}
                    <b style={{ fontSize: "26px", lineHeight: "1.1", letterSpacing: "-.03em" }}>{$v.ind.hl}</b>{" "}
                    <span
                      style={{
                        alignSelf: "flex-start",
                        height: "34px",
                        padding: "0 14px",
                        borderRadius: "8px",
                        background: `${$v.ind.c}`,
                        color: "#FFFFFF",
                        fontSize: "13px",
                        fontWeight: "600",
                        display: "inline-flex",
                        alignItems: "center",
                      }}
                    >
                      {$v.ind.btn}
                    </span>{" "}
                    <div style={{ display: "flex", flexDirection: "column", borderTop: "1px solid #EFF1F3", marginTop: "4px" }}>
                      {($v.ind.rows ?? []).map((r: any, r$i: number) => (
                        <Fragment key={r$i}>
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              gap: "12px",
                              padding: "12px 0",
                              borderBottom: "1px solid #EFF1F3",
                              fontSize: "13px",
                            }}
                          >
                            <b style={{ fontWeight: "600" }}>{r.a}</b>
                            <span style={{ color: "#6E7580", textAlign: "right" }}>{r.b}</span>
                          </div>
                        </Fragment>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>{" "}
          <section className="sec">
            <div className="two" style={{ display: "grid", gridTemplateColumns: "1fr 2fr", gap: "48px", alignItems: "start" }}>
              <h2 className="h2" style={{ fontSize: "clamp(28px, 3vw, 38px)" }}>
                {"Premtime që i shkruajmë në ofertë. "}
                <span className="g">Jo slogane.</span>
              </h2>{" "}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "24px" }}>
                {($v.stats ?? []).map((s: any, s$i: number) => (
                  <Fragment key={s$i}>
                    <div
                      style={{ borderLeft: "2px solid #386BE5", paddingLeft: "16px", display: "flex", flexDirection: "column", gap: "6px" }}
                    >
                      <b style={{ fontSize: "34px", fontWeight: "600", letterSpacing: "-.035em", lineHeight: "1" }}>{s.v}</b>
                      <span className="sm">{s.d}</span>
                    </div>
                  </Fragment>
                ))}
              </div>
            </div>
          </section>
        </div>{" "}
        <div className="wrap">
          <section className="sec proc">
            <div className="proc-head">
              <div style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "640px" }}>
                <span className="tag" style={{ alignSelf: "flex-start" }}>
                  Procesi
                </span>
                <h2 className="h2">
                  {"Nga mesazhi i parë te lansimi në 14 ditë. "}
                  <span className="g">Ju dini çdo ditë ku jemi.</span>
                </h2>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "14px", maxWidth: "360px" }}>
                <p className="p">Katër hapa me data të qarta. Pas secilit hap e dini saktë çfarë merrni.</p>
                <A className="lnk" href="#auditimi">
                  Filloni me auditimin falas →
                </A>
              </div>
            </div>
            <ol className="rule proc-steps">
              {($v.steps ?? []).map((s: any, s$i: number) => (
                <li key={s$i} className="proc-step">
                  <div className="proc-top">
                    <span className="proc-n">{String(s$i + 1).padStart(2, "0")}</span>
                    <span className="xs" style={{ fontWeight: 600, color: "#4A5059" }}>
                      {s.d}
                    </span>
                  </div>
                  <div className="proc-days" aria-hidden="true">
                    {Array.from({ length: 14 }, (_, d: number) => (
                      <i key={d} className={d + 1 >= s.a && d + 1 <= s.b ? "on" : ""} />
                    ))}
                  </div>
                  <h3 className="h3">{s.t}</h3>
                  <p className="sm" style={{ margin: 0 }}>
                    {s.x}
                  </p>
                  <div className="proc-out">
                    <span className="xs">Ju merrni</span>
                    <b>{s.o}</b>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </div>{" "}
        <div className="wrap">
          <section
            className="sec"
            id="auditimi"
            style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: "20px" }}
          >
            <span className="tag">Auditim falas</span>{" "}
            <h2 className="h2" style={{ maxWidth: "760px" }}>
              {"Sa e mirë është uebfaqja juaj sot? "}
              <span className="g">Ju dërgojmë auditimin me shkrim.</span>
            </h2>{" "}
            <AuditBox />
          </section>{" "}
          <section className="sec" style={{ display: "flex", flexDirection: "column", gap: "48px" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: "16px" }}>
              <span className="tag">Çmimet</span>
              <h2 className="h2">
                {"Çmime fikse. "}
                <span className="g">Të publikuara, pa surpriza.</span>
              </h2>
            </div>{" "}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))", gap: "16px" }}>
              {($v.plans ?? []).map((p: any, p$i: number) => (
                <Fragment key={p$i}>
                  <div
                    style={{
                      borderRadius: "20px",
                      padding: "28px",
                      display: "flex",
                      flexDirection: "column",
                      gap: "18px",
                      background: `${p.bg}`,
                      boxShadow: `inset 0 0 0 1px ${p.edge}`,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", minHeight: "26px" }}>
                      <b style={{ fontSize: "17px", fontWeight: "600" }}>{p.n}</b>
                      {on(p.hot) && (
                        <>
                          <span className="tag" style={{ background: "#FFFFFF" }}>
                            Më e zgjedhura
                          </span>
                        </>
                      )}
                    </div>{" "}
                    <span className="sm" style={{ minHeight: "44px" }}>
                      {p.d}
                    </span>{" "}
                    <span style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
                      <b style={{ fontSize: "40px", fontWeight: "600", letterSpacing: "-.04em", lineHeight: "1" }}>{p.p}</b>
                      <span className="xs">{p.u}</span>
                    </span>{" "}
                    <A className={`btn ${p.cls}`} href="/kontakt" style={{ width: "100%" }}>
                      {p.cta}
                    </A>{" "}
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px",
                        paddingTop: "18px",
                        borderTop: `1px solid ${p.edge}`,
                      }}
                    >
                      {(p.f ?? []).map((f: any, f$i: number) => (
                        <Fragment key={f$i}>
                          <span style={{ display: "flex", gap: "8px", fontSize: "14px", color: "#2A2E35" }}>
                            <svg
                              width="16"
                              height="16"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="#2458B3"
                              strokeWidth="2.4"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              aria-hidden="true"
                              style={{ flex: "none", marginTop: "2px" }}
                            >
                              <path d="M5 12l5 5L19 7" />
                            </svg>
                            {f.t}
                          </span>
                        </Fragment>
                      ))}
                    </div>
                  </div>
                </Fragment>
              ))}
            </div>{" "}
            <div style={{ display: "flex", justifyContent: "center" }}>
              <A className="lnk" href="/cmimet">
                Krahaso paketat dhe llogarit çmimin tuaj →
              </A>
            </div>
          </section>{" "}
          <section className="sec" style={{ background: "#FAFAFB", display: "flex", justifyContent: "center" }}>
            <article
              style={{
                width: "100%",
                maxWidth: "680px",
                background: "#FFFFFF",
                borderRadius: "6px",
                padding: "clamp(32px, 5vw, 56px)",
                boxShadow: "0 0 0 1px rgba(17,19,24,.05), 0 16px 40px rgba(17,19,24,.06)",
                display: "flex",
                flexDirection: "column",
                gap: "18px",
                fontSize: "17px",
                lineHeight: "1.75",
                color: "#2A2E35",
              }}
            >
              <span className="xs" style={{ letterSpacing: ".05em", textTransform: "uppercase", fontWeight: "600" }}>
                Një letër nga studio
              </span>{" "}
              <b style={{ fontSize: "22px", fontWeight: "600", letterSpacing: "-.02em", color: "#111318" }}>Përshëndetje,</b>{" "}
              <p style={{ margin: "0" }}>
                Krijo Studio e nisëm sepse pamë shumë biznese të mira në Prishtinë, Tiranë dhe Shkup që humbnin klientë vetëm sepse nuk
                dukeshin mirë online, ose nuk arrinin t’u përgjigjeshin të gjithëve në kohë.
              </p>{" "}
              <p style={{ margin: "0" }}>
                {"Nuk jemi agjenci e madhe. Punojmë me pak klientë njëkohësisht, me "}
                <span style={{ background: "#DCE6FD", padding: "0 2px", borderRadius: "3px" }}>
                  çmime të publikuara dhe afate të shkruara
                </span>
                . I shkruani gjithmonë të njëjtit person, nga mesazhi i parë deri pas lansimit.
              </p>{" "}
              <p style={{ margin: "0" }}>Nëse kjo ju tingëllon mirë, na shkruani. Kontrollin e parë e bën Google automatikisht; auditimin me shkrim e bëjmë vetë.</p>{" "}
              <div style={{ display: "flex", alignItems: "center", gap: "14px", paddingTop: "12px" }}>
                <svg width="48" height="48" viewBox="0 0 32 32" aria-hidden="true" style={{ flex: "none" }}>
                  <rect width="32" height="32" rx="8" fill="#0B2A5C" />
                  <circle cx="11" cy="16" r="4.4" fill="#FFFFFF" />
                  <circle cx="21" cy="16" r="4.4" fill="#FFFFFF" />
                  <rect x="11" y="14.7" width="10" height="2.6" fill="#FFFFFF" />
                </svg>{" "}
                <span style={{ display: "flex", flexDirection: "column", lineHeight: "1.4" }}>
                  <b style={{ fontSize: "15px", color: "#111318" }}>Krijo Studio</b>
                  <span className="xs">Prishtinë</span>
                </span>
              </div>
            </article>
          </section>{" "}
          <NoCalls />{" "}
          <section className="sec">
            <div className="two" style={{ display: "grid", gridTemplateColumns: "1fr 1.6fr", gap: "64px", alignItems: "start" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                <h2 className="h2" style={{ fontSize: "clamp(30px, 3.4vw, 44px)" }}>
                  Pyetje të shpeshta
                </h2>
                <p className="p">Nuk e gjeni përgjigjen? Na shkruani dhe ju përgjigjemi personalisht.</p>
                <A className="lnk" href="/kontakt">
                  Na kontaktoni →
                </A>
              </div>{" "}
              <div style={{ borderBottom: "1px solid #EFF1F3" }}>
                {($v.faq ?? []).map((f: any, f$i: number) => (
                  <Fragment key={f$i}>
                    <details className="faq">
                      <summary>{f.q}</summary>
                      <p>{f.a}</p>
                    </details>
                  </Fragment>
                ))}
              </div>
            </div>
          </section>
        </div>
        </main>{" "}
        <SiteFooter />
      </div>
    </div>
  );
}
