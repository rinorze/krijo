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
      values: [
        {
          n: "01",
          h: "Çmim fiks, me shkrim",
          p: "Para se të fillojmë, e dini çmimin final. Nëse ndryshon diçka, e miratoni ju para se të ndodhë.",
        },
        {
          n: "02",
          h: "Një person, nga fillimi në fund",
          p: "Flisni gjithmonë me atë që e ndërton projektin tuaj. Pa ndërmjetës dhe pa kalim nga dora në dorë.",
        },
        { n: "03", h: "Ju jeni pronari", p: "Domain-i, kodi, përmbajtja dhe llogaritë janë në emrin tuaj. Mund të largoheni kur të doni." },
        { n: "04", h: "Nuk premtojmë pa matur", p: "Nuk themi “do t’i dyfishoni shitjet”. Vendosim synime bashkë dhe i matim pas 90 ditësh." },
        {
          n: "05",
          h: "Shqip i mirë, jo i përkthyer",
          p: "Tekstet shkruhen nga njerëz që e flasin gjuhën çdo ditë, jo nga një përkthyes automatik.",
        },
        { n: "06", h: "Thjesht para se të bukur", p: "Një faqe e bukur që askush nuk e kupton nuk sjell klientë. Fillojmë nga qartësia." },
      ],
      cmp: [
        { k: "Çmimi", a: "Fiks, me shkrim, nga €390", b: "I lartë, shpesh me orë", c: "I ulët, shpesh i paqartë" },
        { k: "Kush punon", a: "Personi me të cilin flisni", b: "Ekip junior pas shitjes", c: "Një person, pa proces të shkruar" },
        { k: "Afati", a: "7–21 ditë pune", b: "6–12 javë", c: "Varet nga ngarkesa" },
        { k: "Pas lansimit", a: "30–90 ditë mbështetje falas", b: "Me kontratë mirëmbajtjeje", c: "Rrallë" },
        { k: "Pronësia", a: "Gjithçka në emrin tuaj", b: "Ndonjëherë e agjencisë", c: "Varet nga marrëveshja" },
        { k: "Gjuhë", a: "Shqip, anglisht, maqedonisht", b: "Zakonisht 1–2", c: "Zakonisht 1" },
      ],
      places: [
        {
          n: "Kosovë",
          c: "Prishtinë, Prizren, Pejë",
          p: "Takime online, ose në vend kur projekti e kërkon. Çmime në euro.",
          m: "Online · Vizita",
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
              <span style={{ color: "#111318" }}>Rreth nesh</span>
            </nav>{" "}
            <h1 className="h1" style={{ maxWidth: "900px" }}>
{ed("h") ? (<HeroTitle text={t("h")} />) : (<>Studio e vogël.
              <br />
              <span className="g">Me qëllim.</span></>)}
</h1>{" "}
            <p className="lead" style={{ maxWidth: "640px" }}>{t("sub")}</p>
          </section>{" "}
          <section style={{ padding: "0 var(--gutter) 96px" }}>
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
                  aria-hidden="true"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    width: "48px",
                    height: "48px",
                    borderRadius: "12px",
                    background: "#0B2A5C",
                    color: "#FFFFFF",
                    fontSize: "20px",
                    fontWeight: "700",
                    letterSpacing: "-0.04em",
                  }}
                >
                  k.
                </span>{" "}
                <span style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                  <span style={{ fontSize: "15px", fontWeight: "600" }}>Krijo Studio</span>
                  <span className="sm">Prishtinë · që nga 2026</span>
                </span>
              </div>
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
                <p className="p">Takime online në të tre vendet, vizita kur projekti e kërkon. Marrëveshja me shkrim, sipas vendit tuaj.</p>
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
              padding: "36px var(--gutter)",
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
              <span className="sm">Për projekte më të mëdha kërkojmë herë pas here bashkëpunëtorë. Na dërgoni punët tuaja.</span>
            </div>{" "}
            <A className="btn w" href="/kontakt">
              Na shkruani
            </A>
          </section>
        </main>{" "}
        <SiteFooter />
      </div>
    </div>
  );
}
