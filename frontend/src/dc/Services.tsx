// @ts-nocheck
"use client";
 
// Generated from docs/design-canvas/Services.dc.html, then edited by hand where the page talks to the API.
import Arrow from "@/components/Arrow";
import { Fragment } from "react";
import { A, DCLogic, on, useDC } from "./runtime";
import { HeroTitle, useCopy } from "@/components/SiteProvider";
import SiteNav from "./SiteNav";
import SiteFooter from "./SiteFooter";
import { PR, eur } from "@/content/prices";
import "./Services.css";

export class Logic extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { svc: "web", yearly: false };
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
    const P = (n, p, u, d, f, hot) => ({ n, p, u, d, f, hot: !!hot, edge: hot ? "#CFD9F8" : "rgba(17,19,24,.07)" });
    const S = {
      web: {
        n: "Uebsajt",
        p: "nga " + eur(PR.web.start.eur),
        quote: "Kërko ofertë për uebsajt",
        packsT: "Paketat për uebsajt",
        i: "M3 5h18v14H3zM3 9h18M7 7h.01",
        who: "Për çdo biznes lokal",
        title: "Uebsajt që sjell kërkesa, jo vetëm vizita",
        d: "Dizajn i personalizuar, tekst që shet dhe gjithçka e lidhur me Google, WhatsApp dhe rezervimet. I shpejtë në telefon, ku janë shumica e klientëve.",
        inc: [
          "Dizajn i personalizuar, jo shabllon",
          "Tekst që shet, i shkruar nga ne",
          "Google Maps dhe SEO bazë",
          "Formular, WhatsApp dhe Viber",
          "Ndërtuar për ngarkim të shpejtë në telefon",
          "Panel për të ndryshuar tekstet vetë",
        ],
        ph: [
          ["Dita 1–2", "Auditim dhe plan"],
          ["Ditët 3–8", "Dizajn dhe tekst"],
          ["Dita 9–12", "Ndërtim"],
          ["Dita 13–14", "Testim dhe lansim"],
        ],
        packs: [
          P("Start", eur(PR.web.start.eur), "njëherësh", "Deri në 5 faqe, 1 gjuhë.", ["Gati në 7 ditë", "Formular dhe WhatsApp", "Google Maps i lidhur"]),
          P(
            "Biznes",
            eur(PR.web.biznes.eur),
            "njëherësh",
            "Deri në 10 faqe, 2 gjuhë.",
            ["Gati në 14 ditë", "Rezervime ose kërkesa online", "Tekst profesional nga ne"],
            1,
          ),
        ],
        more: "/punet/vita-dental",
        moreLabel: "Shiko një shembull",
      },
      shop: {
        n: "Dyqan online",
        p: "nga " + eur(PR.web.dyqan.eur),
        quote: "Kërko ofertë për dyqan",
        packsT: "Paketat për dyqan",
        i: "M5 7h14l-1 13H6zM9 7a3 3 0 0 1 6 0",
        who: "Për ata që shesin produkte",
        title: "Dyqan online që shet në tre vende",
        d: "Katalog i qartë, pagesë me kartelë ose në dorë dhe dërgesa në Kosovë, Shqipëri dhe Maqedoni të Veriut. Porositë dhe stoku në një panel.",
        inc: [
          "Katalog me filtra dhe kërkim",
          "Pagesë me kartelë ose në dorë",
          "Dërgesa KS · AL · MK me çmime",
          "Faturë automatike",
          "Stoku dhe porositë në një panel",
          "Email për shportat e braktisura",
        ],
        ph: [
          ["Dita 1–3", "Plan dhe katalog"],
          ["Dita 4–12", "Dizajn dhe ndërtim"],
          ["Dita 13–18", "Pagesat dhe dërgesat"],
          ["Dita 19–21", "Testim dhe lansim"],
        ],
        packs: [
          P(
            "Dyqan",
            eur(PR.web.dyqan.eur),
            "njëherësh",
            "50 produkte të ngarkuara, më shumë sipas ofertës.",
            ["Gati në 21 ditë", "Ngarkojmë 50 produktet e para", "Udhëzues me video"],
            1,
          ),
          P("Me porosi", "nga " + eur(PR.web.custom.fromEur), "sipas projektit", "Shumë produkte, integrime ose sisteme të veçanta.", [
            "Lidhje me arkën ose ERP",
            "Disa valuta dhe gjuhë",
            "Program besnikërie",
          ]),
        ],
        more: "/cmimet",
        moreLabel: "Krahaso paketat",
      },
      ai: {
        n: "Chatbotë dhe agjentë AI",
        p: "nga " + eur(PR.ai.start.eur) + " + " + eur(PR.ai.start.monthly) + "/muaj",
        quote: "Kërko ofertë për AI chatbot",
        packsT: "Paketat për AI chatbot",
        i: "M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z",
        who: "Për biznese me shumë pyetje",
        title: "Një asistent që përgjigjet 24 orë",
        d: "Trajnuar me çmimet, oraret dhe rregullat tuaja. Chatboti u përgjigjet klientëve dhe ia kalon bisedën stafit kur duhet. Agjenti AI, në paketat Rezervime dhe Pro, edhe rezervon termine.",
        inc: [
          "Trajnuar me të dhënat tuaja",
          "WhatsApp, Instagram ose uebsajt, sipas paketës",
          "Rezervime në kalendar me Rezervime dhe Pro",
          "Kalon te stafi kur duhet",
          "2 ose 3 gjuhë, sipas paketës",
          "Raport i pyetjeve çdo muaj",
        ],
        ph: [
          ["Ditët 1–3", "Pyetësori me shkrim"],
          ["Ditët 4–7", "Ndërtimi dhe lidhja"],
          ["Ditët 8–14", "Testim nga ju"],
          ["Çdo muaj", "Përmirësim"],
        ],
        packs: [
          P("Start", eur(PR.ai.start.eur), "+ " + eur(PR.ai.start.monthly) + " / muaj", "Përgjigje për pyetjet e shpeshta.", [
            "1 kanal: faqja ose WhatsApp",
            "Deri në " + PR.ai.start.chats.toLocaleString("de-DE") + " biseda / muaj",
            "Raport mujor",
          ]),
          P(
            "Rezervime",
            eur(PR.ai.rezervime.eur),
            "+ " + eur(PR.ai.rezervime.monthly) + " / muaj",
            "Përgjigje dhe rezervime në kalendar.",
            ["2 kanale", "Kujtesë automatike", "Deri në " + PR.ai.rezervime.chats.toLocaleString("de-DE") + " biseda / muaj"],
            1,
          ),
        ],
        more: "/ai",
        moreLabel: "Provo demon e AI",
      },
      brand: {
        n: "Logo dhe brend",
        p: "nga " + eur(PR.brand.logo),
        quote: "Kërko ofertë për brend",
        packsT: "Paketat për brend",
        i: "M12 3a9 9 0 1 0 9 9M12 7v5l3 3",
        who: "Për biznese të reja ose për rebrandim",
        title: "Një brend që njihet nga larg",
        d: "Logo, ngjyra dhe shkronja që funksionojnë njësoj në tabelë, në Instagram dhe në faturë. Me udhëzues të shkurtër që e përdor çdokush.",
        inc: [
          "Koncepte logoje me arsyetim",
          "Ngjyrat dhe shkronjat",
          "Logo në të gjitha formatet",
          "Kartëvizita dhe nënshkrim email",
          "Shabllone për Instagram",
          "Udhëzues i shkurtër i brendit",
        ],
        ph: [
          ["Dita 1", "Pyetësor dhe kërkim"],
          ["Dita 2–5", "Konceptet"],
          ["Dita 6–8", "Rafinimi"],
          ["Dita 9–10", "Dorëzimi"],
        ],
        packs: [
          P("Logo", eur(PR.brand.logo), "njëherësh", "Logo dhe variantet e saj.", ["2 koncepte", "2 raunde ndryshimesh", "PNG, SVG dhe PDF"]),
          P(
            "Identitet",
            eur(PR.brand.identity),
            "njëherësh",
            "Logo dhe identitet i plotë.",
            ["3 koncepte", "Kartëvizita dhe shabllone", "Udhëzues 12 faqe"],
            1,
          ),
        ],
        more: "/punet",
        moreLabel: "Shiko konceptet",
      },
      social: {
        n: "Rrjete sociale",
        p: eur(PR.social.monthly) + " / muaj",
        quote: "Kërko ofertë për rrjete sociale",
        packsT: "Paketat për rrjete sociale",
        i: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
        who: "Për prani të rregullt",
        title: "Instagram dhe Facebook, pa e menduar çdo ditë",
        d: "Plan mujor, dizajne në brendin tuaj dhe tekste në gjuhën e klientëve. Ju aprovoni në portal, ne publikojmë.",
        inc: [
          "Plan mujor me 12 postime",
          "Dizajne në brendin tuaj",
          "Tekste në 1–3 gjuhë",
          "4 stories në javë",
          "Raport mujor i thjeshtë",
          "Aprovim me një klik në portal",
        ],
        ph: [
          ["Java 1", "Plani i muajit"],
          ["Java 1–2", "Dizajn dhe tekste"],
          ["Çdo javë", "Publikimi"],
          ["Fundi i muajit", "Raporti"],
        ],
        packs: [
          P(
            "Sociale",
            eur(PR.social.monthly),
            "/ muaj",
            "12 postime dhe stories çdo muaj.",
            ["Pa kontratë vjetore", "Aprovim në portal", "Raport mujor"],
            1,
          ),
        ],
        more: "/blog",
        moreLabel: "Lexo këshillat",
      },
      seo: {
        n: "Google dhe SEO",
        p: "nga " + eur(PR.google.start),
        quote: "Kërko ofertë për Google",
        packsT: "Paketat për Google",
        i: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4",
        who: "Për bizneset që duan të gjenden",
        title: "Gjendeni më lehtë kur ju kërkojnë afër",
        d: "Google Business i plotë, recensione që vijnë rregullisht dhe faqe që përgjigjen pikërisht për atë që kërkojnë klientët në qytetin tuaj.",
        inc: [
          "Google Business Profile i plotë",
          "Kategoritë dhe fotot e duhura",
          "Strategji për recensione",
          "Tituj dhe përshkrime për çdo faqe",
          "Faqe për çdo qytet ose shërbim",
          "Raport mujor i pozicioneve",
        ],
        ph: [
          ["Dita 1", "Auditimi"],
          ["Dita 2–3", "Google Business"],
          ["Dita 4–5", "Faqet dhe titujt"],
          ["Çdo muaj", "Raporti"],
        ],
        packs: [
          P("Google Start", eur(PR.google.start), "njëherësh", "Profili në Google, i plotë dhe i saktë.", [
            "Gati në 5 ditë",
            "Foto dhe kategori",
            "Udhëzues për recensione",
          ]),
          P(
            "SEO mujor",
            eur(PR.google.seoMonthly),
            "/ muaj",
            "Punë e vazhdueshme për pozicione.",
            ["2 faqe të reja në muaj", "Ndjekje e 20 fjalëve kyçe", "Raport mujor"],
            1,
          ),
        ],
        more: "/blog/sa-kushton-nje-uebsajt",
        moreLabel: "Lexo udhëzuesin",
      },
    };
    const s = S[st.svc];
    const y = st.yearly;
    const fmt = (v) => "€" + v;
    const C = [
      [
        "Bazë",
        PR.care.baza,
        "Për uebsajte që ndryshojnë rrallë.",
        [
          ["Hosting dhe certifikata SSL", 1],
          ["Përditësime dhe mbrojtje nga sulmet", 1],
          ["Kopje rezervë javore", 1],
          ["Monitorim 24/7, ju njoftojmë nëse bie", 1],
          ["Rinovimin e domain-it e ndjekim ne", 1],
          ["30 min ndryshime / muaj", 1],
          ["Raport mujor", 0],
        ],
      ],
      [
        "Standard",
        PR.care.standard,
        "Për bizneset që përditësojnë shpesh.",
        [
          ["Gjithçka në Bazë", 1],
          ["Kopje rezervë ditore", 1],
          ["2 orë ndryshime / muaj", 1],
          ["2 postime në Google Business / muaj", 1],
          ["Kontroll i shpejtësisë dhe i formave çdo muaj", 1],
          ["Raport mujor: vizitat, kontaktet, shpejtësia", 1],
        ],
        1,
      ],
      [
        "Plus",
        PR.care.plus,
        "Për dyqane, chatbot-e dhe faqe me shumë trafik.",
        [
          ["Gjithçka në Standard", 1],
          ["5 orë ndryshime / muaj", 1],
          ["Optimizim i shpejtësisë dhe kontroll SEO mujor", 1],
          ["4 postime në Google Business / muaj", 1],
          ["Përditësim i përgjigjeve të chatbot-it", 1],
          ["Raport me shkrim çdo 3 muaj për hapat e ardhshëm", 1],
        ],
      ],
    ];
    return {
      tabs: Object.entries(S).map(([k, v]) => ({
        n: v.n,
        p: v.p,
        i: v.i,
        on: st.svc === k ? "true" : "false",
        pick: () => this.setState({ svc: k }),
      })),
      s: { ...s, ph: s.ph.map(([d, n]) => ({ d, n })), inc: s.inc.map((t) => ({ t })) },
      basics: [
        ["HTTPS dhe siguri", "Certifikatë SSL dhe mbrojtje nga spam-i në çdo formular.", "M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z"],
        ["Gati për telefon", "Projektojmë fillimisht për telefon, pastaj për kompjuter.", "M7 2h10v20H7zM11 18h2"],
        ["Shpejtësi në telefon", "Imazhe të optimizuara dhe hosting i shpejtë në Evropë.", "M13 2L4 14h7l-1 8 9-12h-7z"],
        [
          "Google Maps dhe SEO bazë",
          "Profili i lidhur, tituj dhe përshkrime për çdo faqe.",
          "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z",
        ],
        [
          "WhatsApp dhe Viber",
          "Butoni që hap bisedën direkt, me mesazh të gatshëm.",
          "M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z",
        ],
        ["Statistika pa cookies", "Shihni vizitat pa banera të bezdisshëm për klientët.", "M4 20V10M10 20V4M16 20v-7M22 20H2"],
        ["Domeni në emrin tuaj", "Ju jeni pronari. Gjithmonë, edhe nëse largoheni.", "M7 11V7a5 5 0 0 1 10 0v4M5 11h14v10H5z"],
        ["Udhëzues me video", "Video të shkurtra që tregojnë si t’i ndryshoni tekstet dhe fotot vetë.", "M12 14l9-5-9-5-9 5zM5 11v5c2 2 5 3 7 3s5-1 7-3v-5"],
      ].map(([n, d, i]) => ({ n, d, i })),
      bill: [
        ["Mujore", false],
        ["Vjetore · 2 muaj falas", true],
      ].map(([n, v]) => ({ n, on: y === v ? "true" : "false", pick: () => this.setState({ yearly: v }) })),
      care: C.map(([n, m, d, f, hot]) => ({
        n,
        d,
        hot: !!hot,
        p: fmt(y ? Math.round((m * 10) / 12) : m),
        u: y ? "/ muaj, faturuar " + fmt(m * 10) + " në vit" : "/ muaj",
        save: y ? "Kurseni " + fmt(m * 2) + " në vit" : "",
        cls: hot ? "" : "w",
        bg: hot ? "#F5F8FF" : "#FFFFFF",
        edge: hot ? "#CFD9F8" : "#E6E8EC",
        f: f.map(([t, on]) => ({ t, cls: on ? "" : "no" })),
      })),
      addons: [
        ["Faqe shtesë", "Dizajn, tekst dhe ndërtim për një faqe më shumë.", eur(PR.addons.page)],
        ["Gjuhë shtesë", "Përkthim i tekstit dhe kontroll para publikimit.", eur(PR.addons.lang)],
        ["Rezervime online", "Kalendar me orare të lira, konfirmim dhe kujtesë.", eur(PR.addons.booking)],
        ["Blog", "Struktura, kategoritë dhe 2 artikujt e parë.", eur(PR.addons.blog)],
        ["Fotografi profesionale", "Gjysmë dite fotografimi në Prishtinë, 30 foto të përpunuara.", eur(PR.addons.photo)],
        ["Tekst profesional", "Tekst që shet, për faqet që nuk i keni gati.", eur(PR.addons.copyPerPage) + " / faqe"],
        ["Migrim nga uebsajti i vjetër", "Kalojmë përmbajtjen dhe ridrejtojmë adresat e vjetra, që të humbni sa më pak nga Google.", eur(PR.addons.migration)],
        ["Email profesional", "Konfigurim i emri@biznesi.com për ekipin tuaj.", eur(PR.addons.email)],
      ].map(([n, d, p]) => ({ n, d, p })),
    };
  }
}

export default function Services(props: any) {
  const $v: any = useDC(Logic, props);
  const { t, ed } = useCopy("services");
  return (
    <div className="pg-services" style={{ display: "contents" }}>
      <div className="k">
        <SiteNav current="services" />{" "}
        <main id="main" className="wrap">
          <section
            style={{
              padding: "88px var(--gutter) 72px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              gap: "22px",
            }}
          >
            <nav className="crumb" aria-label="Ku jeni">
              <A href="/">Ballina</A>
              {" / "}
              <span style={{ color: "#111318" }}>Shërbimet</span>
            </nav>{" "}
            <h1 className="h1" style={{ maxWidth: "900px" }}>
{ed("h") ? (<HeroTitle text={t("h")} />) : (<>{"Gjashtë shërbime. "}
              <span className="g">Një studio që i lidh të gjitha.</span></>)}
</h1>{" "}
            <p className="lead" style={{ maxWidth: "620px" }}>{t("sub")}</p>{" "}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", justifyContent: "center" }}>
              <A className="btn lg" href="/kontakt">
                Kërko ofertë
              </A>
              <A className="btn w lg" href="/cmimet">
                Llogarit çmimin
              </A>
            </div>
          </section>{" "}
          <section style={{ borderTop: "1px solid #E6E8EC" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
                gap: "1px",
                background: "#E6E8EC",
                borderBottom: "1px solid #E6E8EC",
              }}
            >
              {($v.tabs ?? []).map((t: any, t$i: number) => (
                <Fragment key={t$i}>
                  <button className="svc" type="button" aria-pressed={t.on} onClick={t.pick}>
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
                        <path d={t.i} />
                      </svg>
                    </span>{" "}
                    <span style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                      <b style={{ fontSize: "15px", fontWeight: "600" }}>{t.n}</b>
                      <span style={{ fontSize: "13px", color: "#69717D" }}>{t.p}</span>
                    </span>
                  </button>
                </Fragment>
              ))}
            </div>{" "}
            <div
              className="two"
              style={{ padding: "72px var(--gutter) 112px", display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: "56px", alignItems: "start" }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
                <span className="tag" style={{ alignSelf: "flex-start" }}>
                  {$v.s.who}
                </span>{" "}
                <h2 className="h2" style={{ fontSize: "clamp(30px, 3.4vw, 44px)" }}>
                  {$v.s.title}
                </h2>{" "}
                <p className="p" style={{ fontSize: "17px" }}>
                  {$v.s.d}
                </p>{" "}
                <b style={{ fontSize: "14px", fontWeight: "600", paddingTop: "8px" }}>Çka përfshihet</b>{" "}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: "10px 20px" }}>
                  {($v.s.inc ?? []).map((x: any, x$i: number) => (
                    <Fragment key={x$i}>
                      <span className="ck">{x.t}</span>
                    </Fragment>
                  ))}
                </div>{" "}
                <b style={{ fontSize: "14px", fontWeight: "600", paddingTop: "16px" }}>Si punojmë</b>{" "}
                <div className="steps4" style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "0" }}>
                  {($v.s.ph ?? []).map((p: any, p$i: number) => (
                    <Fragment key={p$i}>
                      <div style={{ display: "flex", flexDirection: "column", gap: "8px", paddingRight: "12px" }}>
                        <span style={{ display: "flex", alignItems: "center" }}>
                          <span
                            style={{
                              width: "9px",
                              height: "9px",
                              borderRadius: "50%",
                              background: "#0B2A5C",
                              boxShadow: "0 0 0 4px #EDF2FF",
                            }}
                          />
                          <span style={{ flex: "1", height: "1px", background: "#D9DCE1", marginLeft: "8px" }} />
                        </span>{" "}
                        <span style={{ fontSize: "12px", fontWeight: "600", color: "#2458B3" }}>{p.d}</span>{" "}
                        <span style={{ fontSize: "14px", lineHeight: "1.4", color: "#2A2E35" }}>{p.n}</span>
                      </div>
                    </Fragment>
                  ))}
                </div>{" "}
                <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", paddingTop: "16px" }}>
                  <A className="btn" href="/kontakt">
                    <span>
                      {$v.s.quote}
                    </span>
                  </A>
                  <A className="btn w" href={$v.s.more}>
                    {$v.s.moreLabel}
                  </A>
                </div>
              </div>{" "}
              <div
                style={{
                  borderRadius: "20px",
                  background: "#F4F5F7",
                  padding: "28px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "12px",
                }}
              >
                <span className="xs" style={{ fontWeight: "600", padding: "0 4px 4px" }}>
                  {$v.s.packsT}
                </span>
                {($v.s.packs ?? []).map((k: any, k$i: number) => (
                  <Fragment key={k$i}>
                    <div
                      className="sheet"
                      style={{
                        padding: "24px",
                        display: "flex",
                        flexDirection: "column",
                        gap: "14px",
                        boxShadow: `0 0 0 1px ${k.edge}, 0 2px 4px rgba(17,19,24,.04)`,
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
                        <b style={{ fontSize: "16px", fontWeight: "600" }}>{k.n}</b>
                        {on(k.hot) && (
                          <>
                            <span className="tag">E rekomanduar</span>
                          </>
                        )}
                      </div>{" "}
                      <span style={{ display: "flex", alignItems: "baseline", gap: "8px", flexWrap: "wrap" }}>
                        <b style={{ fontSize: "36px", fontWeight: "600", letterSpacing: "-.04em", lineHeight: "1" }}>{k.p}</b>
                        <span className="xs">{k.u}</span>
                      </span>{" "}
                      <span className="sm">{k.d}</span>{" "}
                      <div
                        style={{ display: "flex", flexDirection: "column", gap: "8px", paddingTop: "12px", borderTop: "1px solid #EFF1F3" }}
                      >
                        {(k.f ?? []).map((f: any, f$i: number) => (
                          <Fragment key={f$i}>
                            <span className="ck">{f.t}</span>
                          </Fragment>
                        ))}
                      </div>
                    </div>
                  </Fragment>
                ))}
                <span className="xs" style={{ padding: "4px 4px 0" }}>
                  Çmimet pa TVSH. Nëse aplikohet TVSH, e shihni në ofertë.
                </span>
              </div>
            </div>
          </section>{" "}
          <section className="sec">
            <div style={{ display: "flex", flexDirection: "column", gap: "16px", maxWidth: "720px", marginBottom: "48px" }}>
              <span className="tag" style={{ alignSelf: "flex-start" }}>
                Në çdo projekt
              </span>
              <h2 className="h2">
                {"Bazat që nuk paguhen veç. "}
                <span className="g">Pa yll të vogël.</span>
              </h2>
            </div>{" "}
            <div className="rule" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))" }}>
              {($v.basics ?? []).map((b: any, b$i: number) => (
                <Fragment key={b$i}>
                  <div style={{ padding: "28px", display: "flex", flexDirection: "column", gap: "12px" }}>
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
                        <path d={b.i} />
                      </svg>
                    </span>{" "}
                    <b style={{ fontSize: "16px", fontWeight: "600", letterSpacing: "-.01em" }}>{b.n}</b> <span className="sm">{b.d}</span>
                  </div>
                </Fragment>
              ))}
            </div>
          </section>{" "}
          <section className="sec" style={{ background: "#FAFAFB", display: "flex", flexDirection: "column", gap: "40px" }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: "16px" }}>
              <span className="tag">Mirëmbajtja</span>{" "}
              <h2 className="h2" style={{ maxWidth: "760px" }}>
                {"Pas lansimit nuk mbeteni vetëm. "}
                <span className="g">Ne kujdesemi për gjithçka.</span>
              </h2>{" "}
              <div className="seg" style={{ marginTop: "8px" }}>
                {($v.bill ?? []).map((b: any, b$i: number) => (
                  <Fragment key={b$i}>
                    <button type="button" aria-pressed={b.on} onClick={b.pick}>
                      {b.n}
                    </button>
                  </Fragment>
                ))}
              </div>
            </div>{" "}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(280px, 100%), 1fr))", gap: "16px" }}>
              {($v.care ?? []).map((c: any, c$i: number) => (
                <Fragment key={c$i}>
                  <div
                    style={{
                      borderRadius: "20px",
                      padding: "28px",
                      display: "flex",
                      flexDirection: "column",
                      gap: "16px",
                      background: `${c.bg}`,
                      boxShadow: `inset 0 0 0 1px ${c.edge}`,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", minHeight: "26px" }}>
                      <b style={{ fontSize: "17px", fontWeight: "600" }}>{c.n}</b>
                      {on(c.hot) && (
                        <>
                          <span className="tag" style={{ background: "#FFFFFF" }}>
                            Më e zgjedhura
                          </span>
                        </>
                      )}
                    </div>{" "}
                    <span className="sm" style={{ minHeight: "44px" }}>
                      {c.d}
                    </span>{" "}
                    <span style={{ display: "flex", alignItems: "baseline", gap: "6px" }}>
                      <b style={{ fontSize: "40px", fontWeight: "600", letterSpacing: "-.04em", lineHeight: "1" }}>{c.p}</b>
                      <span className="xs">{c.u}</span>
                    </span>{" "}
                    <span className="xs" style={{ minHeight: "18px", color: "#1F9D61", fontWeight: "600" }}>
                      {c.save}
                    </span>{" "}
                    <A className={`btn ${c.cls}`} href="/kontakt" style={{ width: "100%" }}>
                      <span>
                        {"Zgjidh "}
                        {c.n}
                      </span>
                    </A>{" "}
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "10px",
                        paddingTop: "16px",
                        borderTop: `1px solid ${c.edge}`,
                      }}
                    >
                      {(c.f ?? []).map((f: any, f$i: number) => (
                        <Fragment key={f$i}>
                          <span className={`ck ${f.cls}`}>{f.t}</span>
                        </Fragment>
                      ))}
                    </div>
                  </div>
                </Fragment>
              ))}
            </div>
          </section>{" "}
          <section className="sec">
            <div className="two" style={{ display: "grid", gridTemplateColumns: "1fr 1.6fr", gap: "64px", alignItems: "start" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "16px", position: "sticky", top: "24px" }}>
                <span className="tag" style={{ alignSelf: "flex-start" }}>
                  Shtesa
                </span>
                <h2 className="h2" style={{ fontSize: "clamp(30px, 3.4vw, 44px)" }}>
                  Shtoni vetëm atë që ju duhet.
                </h2>
                <p className="p">
                  Çdo shtesë ka çmim fiks dhe mund të shtohet edhe pas lansimit. Llogaritësi në faqen e çmimeve i mbledh automatikisht.
                </p>
                <A className="lnk" href="/cmimet">
                  Hap llogaritësin <Arrow />
                </A>
              </div>{" "}
              <div style={{ borderTop: "1px solid #E6E8EC" }}>
                {($v.addons ?? []).map((a: any, a$i: number) => (
                  <Fragment key={a$i}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: "24px",
                        padding: "20px 0",
                        borderBottom: "1px solid #EFF1F3",
                      }}
                    >
                      <span style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                        <b style={{ fontSize: "16px", fontWeight: "600", letterSpacing: "-.01em" }}>{a.n}</b>
                        <span className="sm">{a.d}</span>
                      </span>{" "}
                      <b style={{ flex: "none", fontSize: "16px", fontWeight: "600", whiteSpace: "nowrap" }}>{a.p}</b>
                    </div>
                  </Fragment>
                ))}
              </div>
            </div>
          </section>
        </main>{" "}
        <SiteFooter />
      </div>
    </div>
  );
}
