// @ts-nocheck
"use client";
/* eslint-disable */
// Generated from docs/design-canvas/About.dc.html, then edited by hand where the page talks to the API.
import { Fragment } from "react";
import { A, DCLogic, on, useDC } from "./runtime";
import { HeroTitle, useCopy } from "@/components/SiteProvider";
import SiteNav from "./SiteNav";
import SiteFooter from "./SiteFooter";
import "./About.css";

export class Logic extends DCLogic {
  renderVals() {
    return {
      nums: [
        { v: "2026", l: "Viti kur u themeluam" },
        { v: "3", l: "Gjuhë pune: shqip, anglisht, maqedonisht" },
        { v: "10", l: "Vende për klientët themelues" },
        { v: "1", l: "Person për projektin, nga fillimi në fund" },
      ],
      team: [
        {
          n: "[EMRI DHE MBIEMRI]",
          r: "Themelues · Strategji dhe dizajn",
          p: "Flet me çdo klient në fillim dhe vendos si duhet të duket e të punojë faqja.",
          i: "A",
          bg: "#F4F5F7",
        },
        {
          n: "[EMRI DHE MBIEMRI]",
          r: "Zhvillim ueb dhe AI",
          p: "Ndërton faqet, rezervimet dhe asistentët, dhe kujdeset që gjithçka të jetë e shpejtë.",
          i: "B",
          bg: "#F4F5F7",
        },
        {
          n: "[EMRI DHE MBIEMRI]",
          r: "Tekst dhe SEO",
          p: "Shkruan tekstet në tre gjuhë dhe kujdeset që klientët t’ju gjejnë në Google.",
          i: "C",
          bg: "#F4F5F7",
        },
      ],
      values: [
        {
          n: "01",
          h: "Çmim fiks, me shkrim",
          p: "Para se të fillojmë, e dini çmimin final. Nëse ndryshon diçka, e miratoni ju para se të ndodhë.",
        },
        {
          n: "02",
          h: "Përgjigje brenda 24 orësh",
          p: "Në ditë pune, çdo mesazh merr përgjigje brenda një dite. Zakonisht shumë më shpejt.",
        },
        { n: "03", h: "Ju jeni pronari", p: "Domain-i, kodi, përmbajtja dhe llogaritë janë në emrin tuaj. Mund të largoheni kur të doni." },
        { n: "04", h: "Nuk premtojmë pa matur", p: "Nuk themi “do dyfishoni shitjet”. Vendosim synime bashkë dhe i matim pas 90 ditësh." },
        {
          n: "05",
          h: "Shqip i mirë, jo i përkthyer",
          p: "Tekstet shkruhen nga njerëz që e flasin gjuhën çdo ditë, jo nga një përkthyes automatik.",
        },
        { n: "06", h: "Thjesht para se të bukur", p: "Një faqe e bukur që askush nuk e kupton nuk sjell klientë. Fillojmë nga qartësia." },
      ],
      cmp: [
        { k: "Çmimi", a: "Fiks, me shkrim, nga €390", b: "I lartë, shpesh me orë", c: "I ulët, shpesh i paqartë" },
        { k: "Kush punon", a: "Ekipi që takoni", b: "Ekip junior pas shitjes", c: "Një person për gjithçka" },
        { k: "Afati", a: "7–21 ditë pune", b: "6–12 javë", c: "Varet nga ngarkesa" },
        { k: "Pas lansimit", a: "30–90 ditë mbështetje falas", b: "Me kontratë mirëmbajtjeje", c: "Rrallë" },
        { k: "Pronësia", a: "Gjithçka në emrin tuaj", b: "Ndonjëherë e agjencisë", c: "Varet nga marrëveshja" },
        { k: "Gjuhë", a: "Shqip, anglisht, maqedonisht", b: "Zakonisht 1–2", c: "Zakonisht 1" },
      ],
      places: [
        {
          n: "Kosovë",
          c: "Prishtinë, Prizren, Pejë",
          p: "Takime në zyrë në Prishtinë. Faturë me NRB dhe TVSH 18% kur aplikohet.",
          m: "Në zyrë · Online",
        },
        {
          n: "Shqipëri",
          c: "Tiranë, Durrës, Sarandë",
          p: "Takime online dhe vizita për projekte më të mëdha. Çmime edhe në lekë.",
          m: "Online · Vizita",
        },
        {
          n: "Maqedoni e Veriut",
          c: "Shkup, Tetovë, Ohër",
          p: "Faqe dygjuhëshe shqip dhe maqedonisht. Çmime edhe në denarë.",
          m: "Online · Vizita",
        },
      ],
      tools: ["Figma", "Next.js", "WordPress", "WooCommerce", "Cloudflare", "Google Business", "WhatsApp Business"].map((n) => ({ n })),
    };
  }
}

export default function About(props: any) {
  const $v: any = useDC(Logic, props);
  const { t, ed } = useCopy("about");
  return (
    <div className="pg-about" style={{ display: "contents" }}>
      <div className="k">
        <SiteNav current="about" />{" "}
        <div className="wrap">
          <section
            style={{
              padding: "88px 48px 72px",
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
              <span style={{ color: "#111318" }}>Rreth nesh</span>
            </nav>{" "}
            <h1 className="h1" style={{ maxWidth: "900px" }}>
{ed("h") ? (<HeroTitle text={t("h")} />) : (<>Studio e vogël.
              <br />
              <span className="g">Me qëllim.</span></>)}
</h1>{" "}
            <p className="lead" style={{ maxWidth: "640px" }}>{t("sub")}</p>
          </section>{" "}
          <section style={{ padding: "0 48px 96px" }}>
            <div className="rule" style={{ gridTemplateColumns: "repeat(4, minmax(0, 1fr))" }}>
              {($v.nums ?? []).map((n: any, n$i: number) => (
                <Fragment key={n$i}>
                  <div
                    style={{
                      padding: "26px 24px",
                      display: "flex",
                      flexDirection: "column",
                      gap: "6px",
                      boxShadow: "inset 2px 0 0 #386BE5",
                    }}
                  >
                    <span style={{ fontSize: "40px", lineHeight: "1", fontWeight: "600", letterSpacing: "-0.04em" }}>{n.v}</span>
                    <span className="sm">{n.l}</span>
                  </div>
                </Fragment>
              ))}
            </div>
          </section>{" "}
          <section className="sec" style={{ background: "#FAFAFB" }}>
            <div style={{ maxWidth: "680px", margin: "0 auto" }}>
              <span className="tag">Pse e nisëm</span>{" "}
              <div className="letter" style={{ marginTop: "28px" }}>
                <p>
                  Shumica e bizneseve që njohim në Prishtinë, Tiranë apo Shkup kanë një nga dy probleme. Ose nuk kanë fare uebfaqe, ose kanë
                  një faqe që dikush e bëri para pesë vjetësh dhe që askush nuk di si ta ndryshojë.
                </p>{" "}
                <p>
                  Në të dy rastet, klientët i gjejnë në Instagram, i pyesin në WhatsApp dhe presin. Shpesh presin deri të nesërmen. Shumë
                  prej tyre nuk kthehen.
                </p>{" "}
                <p>
                  E nisëm Krijo Studio për ta zgjidhur këtë në mënyrë të thjeshtë: faqe të shpejta që gjenden në Google, rezervime që
                  punojnë natën dhe një asistent që përgjigjet kur ju flini. Me çmim fiks, të shkruar që në ditën e parë.
                </p>{" "}
                <p>
                  Jemi të vegjël me qëllim. Kështu personi që takoni në fillim është i njëjti që e ndërton projektin, dhe i njëjti që ju
                  përgjigjet kur diçka nuk shkon.
                </p>
              </div>{" "}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "14px",
                  marginTop: "12px",
                  paddingTop: "24px",
                  borderTop: "1px solid #E6E8EC",
                }}
              >
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "48px",
                    height: "48px",
                    borderRadius: "50%",
                    background: "#E6E8EC",
                    color: "#6E7580",
                    fontSize: "15px",
                    fontWeight: "600",
                  }}
                >
                  KS
                </span>{" "}
                <span style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                  <span style={{ fontSize: "15px", fontWeight: "600" }}>[EMRI DHE MBIEMRI]</span>
                  <span className="sm">Themelues, Krijo Studio</span>
                </span>
              </div>
            </div>
          </section>{" "}
          <section className="sec">
            <div style={{ display: "flex", flexDirection: "column", gap: "14px", maxWidth: "660px", marginBottom: "44px" }}>
              <span className="tag" style={{ alignSelf: "flex-start" }}>
                Ekipi
              </span>{" "}
              <h2 className="h2">
                {"Njerëzit që takoni "}
                <span className="g">janë njerëzit që ndërtojnë.</span>
              </h2>
            </div>{" "}
            <div className="team">
              {($v.team ?? []).map((t: any, t$i: number) => (
                <Fragment key={t$i}>
                  <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                    <div
                      style={{
                        aspectRatio: "4 / 3",
                        borderRadius: "14px",
                        background: `${t.bg}`,
                        display: "flex",
                        alignItems: "flex-end",
                        justifyContent: "space-between",
                        padding: "18px",
                      }}
                    >
                      <span style={{ fontSize: "56px", fontWeight: "600", letterSpacing: "-0.04em", color: "rgba(17,19,24,.18)" }}>
                        {t.i}
                      </span>
                      <span
                        style={{
                          fontSize: "11px",
                          fontWeight: "600",
                          color: "#6E7580",
                          background: "rgba(255,255,255,.8)",
                          padding: "4px 8px",
                          borderRadius: "6px",
                        }}
                      >
                        Foto së shpejti
                      </span>
                    </div>{" "}
                    <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                      <span style={{ fontSize: "18px", fontWeight: "600", letterSpacing: "-0.015em" }}>{t.n}</span>
                      <span style={{ fontSize: "14px", fontWeight: "500", color: "#2458B3" }}>{t.r}</span>
                      <span className="sm" style={{ marginTop: "4px" }}>
                        {t.p}
                      </span>
                    </div>
                  </div>
                </Fragment>
              ))}
            </div>
          </section>{" "}
          <section className="sec">
            <div style={{ display: "flex", flexDirection: "column", gap: "14px", maxWidth: "660px", marginBottom: "44px" }}>
              <span className="tag" style={{ alignSelf: "flex-start" }}>
                Si punojmë
              </span>{" "}
              <h2 className="h2">
                {"Gjashtë rregulla "}
                <span className="g">që nuk i thyejmë.</span>
              </h2>
            </div>{" "}
            <div className="rule two" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
              {($v.values ?? []).map((v: any, v$i: number) => (
                <Fragment key={v$i}>
                  <div
                    className="cell"
                    style={{ padding: "30px 26px", display: "flex", flexDirection: "column", gap: "10px", minHeight: "200px" }}
                  >
                    <span style={{ fontSize: "13px", fontWeight: "600", color: "#2458B3" }}>{v.n}</span>
                    <span style={{ fontSize: "18px", fontWeight: "600", letterSpacing: "-0.015em" }}>{v.h}</span>
                    <span className="sm">{v.p}</span>
                  </div>
                </Fragment>
              ))}
            </div>
          </section>{" "}
          <section className="sec">
            <div style={{ display: "flex", flexDirection: "column", gap: "14px", maxWidth: "660px", marginBottom: "40px" }}>
              <span className="tag" style={{ alignSelf: "flex-start" }}>
                Krahasimi
              </span>{" "}
              <h2 className="h2">
                {"Ku qëndrojmë "}
                <span className="g">ne, krahasuar me të tjerët.</span>
              </h2>{" "}
              <p className="p">Agjencitë e mëdha dhe freelancer-ët kanë vendin e tyre. Ja si ndryshojmë, pa fjalë të mëdha.</p>
            </div>{" "}
            <div style={{ overflowX: "auto", border: "1px solid #E6E8EC", borderRadius: "14px" }}>
              <table className="tbl cmp" style={{ minWidth: "760px" }}>
                <thead>
                  <tr>
                    <th />
                    <th>Krijo Studio</th>
                    <th>Agjenci e madhe</th>
                    <th>Freelancer</th>
                  </tr>
                </thead>
                <tbody>
                  {($v.cmp ?? []).map((r: any, r$i: number) => (
                    <Fragment key={r$i}>
                      <tr>
                        <td>{r.k}</td>
                        <td>{r.a}</td>
                        <td style={{ color: "#4A5059" }}>{r.b}</td>
                        <td style={{ color: "#4A5059" }}>{r.c}</td>
                      </tr>
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </section>{" "}
          <section className="sec">
            <div className="two" style={{ display: "grid", gridTemplateColumns: "360px minmax(0, 1fr)", gap: "56px", alignItems: "start" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <span className="tag" style={{ alignSelf: "flex-start" }}>
                  Ku punojmë
                </span>{" "}
                <h2 className="h2" style={{ fontSize: "40px" }}>
                  {"Tre vende. "}
                  <span className="g">Një gjuhë e përbashkët.</span>
                </h2>{" "}
                <p className="p">Takime në zyrë në Prishtinë, online kudo tjetër. Kontrata dhe faturat sipas vendit tuaj.</p>
              </div>{" "}
              <div className="rule" style={{ gridTemplateColumns: "1fr" }}>
                {($v.places ?? []).map((p: any, p$i: number) => (
                  <Fragment key={p$i}>
                    <div
                      className="cell"
                      style={{
                        padding: "24px 26px",
                        display: "grid",
                        gridTemplateColumns: "200px minmax(0, 1fr) auto",
                        gap: "20px",
                        alignItems: "center",
                      }}
                    >
                      <span style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                        <span style={{ fontSize: "18px", fontWeight: "600", letterSpacing: "-0.015em" }}>{p.n}</span>
                        <span className="xs">{p.c}</span>
                      </span>
                      <span className="sm">{p.p}</span>
                      <span
                        style={{
                          fontSize: "12px",
                          fontWeight: "600",
                          color: "#4A5059",
                          padding: "4px 10px",
                          borderRadius: "999px",
                          background: "#EFF1F3",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {p.m}
                      </span>
                    </div>
                  </Fragment>
                ))}
              </div>
            </div>
          </section>{" "}
          <section
            style={{
              borderTop: "1px solid #E6E8EC",
              padding: "36px 48px",
              display: "flex",
              flexWrap: "wrap",
              gap: "14px 40px",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span className="xs" style={{ fontWeight: "500" }}>
              Mjetet tona
            </span>
            {($v.tools ?? []).map((t: any, t$i: number) => (
              <Fragment key={t$i}>
                <span style={{ fontSize: "16px", fontWeight: "600", letterSpacing: "-0.02em", color: "#4A5059" }}>{t.n}</span>
              </Fragment>
            ))}
          </section>{" "}
          <section
            className="sec"
            style={{ display: "flex", flexWrap: "wrap", gap: "20px", justifyContent: "space-between", alignItems: "center" }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
              <span style={{ fontSize: "20px", fontWeight: "600", letterSpacing: "-0.015em" }}>Jeni dizajner, zhvillues ose shkrues?</span>
              <span className="sm">Punojmë me bashkëpunëtorë të jashtëm për projekte më të mëdha. Na dërgoni punët tuaja.</span>
            </div>{" "}
            <A className="btn w" href="/kontakt">
              Na shkruani
            </A>
          </section>
        </div>{" "}
        <SiteFooter />
      </div>
    </div>
  );
}
