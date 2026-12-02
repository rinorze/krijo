// @ts-nocheck
"use client";
 
// Generated from docs/design-canvas/Services.dc.html, then edited by hand where the page talks to the API.
import Arrow from "@/components/Arrow";
import { Fragment, useState } from "react";
import { flushSync } from "react-dom";
import { A, DCLogic, on, useDC } from "./runtime";
import { HeroTitle, useCopy } from "@/components/SiteProvider";
import SiteNav from "./SiteNav";
import SiteFooter from "./SiteFooter";
import ServiceScene from "./ServiceScenes";
import { PR, eur } from "@/content/prices";
import "./Services.css";

// The contact form's names for each service and its packages, in the same order as below (see ProjectForm.tsx).
// i18n: keep
const ASK = {
  web: ["Uebsajt", "Start", "Biznes"],
  shop: ["Dyqan online", "Dyqan", "Me porosi"],
  ai: ["AI chatbot", "Start", "Rezervime", "Pro"],
  brand: ["Logo dhe brend", "Logo", "Identitet"],
  social: ["Rrjete sociale", "Sociale"],
  seo: ["Google dhe SEO", "Google Start", "SEO mujor"],
};

export class Logic extends DCLogic {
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
    const P = (n, p, u, d, f, hot) => ({ n, p, u, d, f, hot: !!hot });
    const S = {
      web: {
        n: "Uebsajt",
        p: "nga " + eur(PR.web.start.eur),
        quote: "Kërko ofertë për uebsajt",
        packsT: "Paketat për uebsajt",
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
        who: "Për ata që shesin produkte",
        title: "Dyqan online që shet në tre vende",
        d: "Katalog i qartë, pagesë me kartelë ose në dorë dhe dërgesa në Kosovë, Shqipëri dhe Maqedoni të Veriut. Porositë dhe stoku në një panel.",
        inc: [
          "Katalog me filtra dhe kërkim",
          "Pagesë me kartelë ose në dorë",
          "Dërgesa KS · AL · MK me çmime",
          "Stoku dhe porositë në një panel",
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
          P("Pro", eur(PR.ai.pro.eur), "+ " + eur(PR.ai.pro.monthly) + " / muaj", "Për dyqane dhe biznese me shumë kanale.", [
            "Gjithçka në Rezervime",
            "Të gjitha kanalet",
            "Lidhje me CRM, dyqan ose POS",
            "Deri në " + PR.ai.pro.chats.toLocaleString("de-DE") + " biseda / muaj",
          ]),
        ],
        more: "/ai",
        moreLabel: "Provo demon e AI",
      },
      brand: {
        n: "Logo dhe brend",
        p: "nga " + eur(PR.brand.logo),
        quote: "Kërko ofertë për brend",
        packsT: "Paketat për brend",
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
      services: Object.entries(S).map(([k, v]) => ({ ...v, k, ph: v.ph.map(([d, n]) => ({ d, n })) })),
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
      care: C.map(([n, m, d, f, hot]) => ({
        n,
        d,
        hot: !!hot,
        p: fmt(m),
        u: "/ muaj",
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

/** The packages of one service: choose one, and its details and the request button change with it. */
function ServicePacks({ s }: any) {
  const many = s.packs.length > 1;
  const [pick, setPick] = useState(() =>
    Math.max(
      0,
      s.packs.findIndex((p: any) => p.hot),
    ),
  );
  const p = s.packs[pick];
  const [service, ...plans] = ASK[s.k];
  return (
    <div className="sg-ex">
      <div className="sg-os" role="radiogroup" aria-label={s.packsT}>
        {s.packs.map((x: any, i: number) => (
          <label className={i === pick ? "sg-o on" : "sg-o"} key={i}>
            <input type="radio" name={"pack-" + s.k} checked={i === pick} onChange={() => setPick(i)} />
            <span>
              <b>{x.n}</b>
              {many && x.hot && <em>E rekomanduar</em>}
              <span className="sm">{x.d}</span>
            </span>
            <span className="sg-op">
              <b>{x.p}</b>
              <span className="xs">{x.u}</span>
            </span>
          </label>
        ))}
        <span className="xs">Çmimet pa TVSH. Nëse aplikohet TVSH, e shihni në ofertë.</span>
      </div>
      <div className="sg-ep">
        <h4 aria-live="polite">{p.n}</h4>
        <div className="sg-cks">
          {p.f.map((f: any) => (
            <span className="ck" key={f.t}>
              {f.t}
            </span>
          ))}
        </div>
        <div className="sg-cta">
          <A className="btn lg" href={"/kontakt?sherbimi=" + encodeURIComponent(service) + "&paketa=" + encodeURIComponent(plans[pick])}>
            <span>{s.quote + ": " + p.n}</span>
          </A>
          <A className="btn w lg" href={s.more}>
            {s.moreLabel}
          </A>
        </div>
      </div>
    </div>
  );
}

/**
 * Six pictures. A click opens that service's packages. Each service's packages come right after its picture in the page,
 * so Tab moves into them; the grid's dense flow shows them below the whole row on computers.
 */
function ServiceGallery({ list }: any) {
  const [open, setOpen] = useState("");
  const toggle = (k: string) => {
    const tile = document.getElementById("svc-" + k);
    const next = open === k ? "" : k;
    const was = tile.getBoundingClientRect().top;
    flushSync(() => setOpen(next));
    // closing packages higher up moves the page, so keep this picture where it was
    window.scrollBy({ top: tile.getBoundingClientRect().top - was, behavior: "instant" });
    if (!next) return;
    const late = document.getElementById("svc-" + k + "-d").getBoundingClientRect().top - window.innerHeight * 0.55;
    if (late <= 0) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollBy({ top: late, behavior: calm ? "instant" : "smooth" });
  };
  const close = () => {
    const tile = document.getElementById("svc-" + open);
    toggle(open);
    tile.focus();
  };
  return (
    <div
      className="sg"
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) close();
      }}
    >
      {list.map((s: any) => (
        <Fragment key={s.k}>
          <button
            id={"svc-" + s.k}
            className="sg-t"
            type="button"
            aria-expanded={open === s.k}
            aria-controls={"svc-" + s.k + "-d"}
            onClick={() => toggle(s.k)}
          >
            <ServiceScene k={s.k} />
            <span className="sg-c">
              <b>{s.n}</b>
              <span>{s.p}</span>
            </span>
            <span className="sg-s">{s.title}</span>
          </button>
          <div className="sg-d" id={"svc-" + s.k + "-d"} role="region" aria-labelledby={"svc-" + s.k + "-h"} hidden={open !== s.k}>
            <div className="sg-dh">
              <div>
                <h3 id={"svc-" + s.k + "-h"}>{s.title}</h3>
                <p className="p">{s.d}</p>
              </div>
              <button type="button" className="sg-x" onClick={close}>
                Mbyll
              </button>
            </div>
            <ServicePacks s={s} />
            <div className="sg-more">
              <div>
                <h4>Çka përfshihet</h4>
                <div className="sg-cks">
                  {s.inc.map((x: any) => (
                    <span className="ck" key={x.t}>
                      {x.t}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <h4>Si punojmë</h4>
                <ol className="sg-ph">
                  {s.ph.map((x: any) => (
                    <li key={x.n}>
                      <span>{x.d}</span>
                      {x.n}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </Fragment>
      ))}
    </div>
  );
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
          <section className="svcs" aria-label="Shërbimet">
            <ServiceGallery list={$v.services} />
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
              </h2>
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
                            E rekomanduar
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
            <div className="adds">
              <div className="adds-h">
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
              <div className="adds-l">
                {($v.addons ?? []).map((a: any, a$i: number) => (
                  <div className="add" key={a$i}>
                    <b>{a.n}</b>
                    <b className="add-p">{a.p}</b>
                    <span className="sm">{a.d}</span>
                  </div>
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
