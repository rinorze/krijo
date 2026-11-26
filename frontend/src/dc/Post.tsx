// @ts-nocheck
"use client";
 
// Generated from docs/design-canvas/Post.dc.html, then edited by hand where the page talks to the API.
import Arrow from "@/components/Arrow";
import { Fragment } from "react";
import { A, DCLogic, on, useDC } from "./runtime";
import { HeroTitle, useCopy } from "@/components/SiteProvider";
import SiteNav from "./SiteNav";
import SiteFooter from "./SiteFooter";
import "./Post.css";

export class Logic extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { sec: 0, copied: false, fb: "" };
  }
  renderVals() {
    const st = this.state;
    const T = [
      ["shkurt", "Përgjigja e shkurtër"],
      ["faktoret", "Çfarë përcakton çmimin"],
      ["nivelet", "Tre nivele çmimesh"],
      ["harrohen", "Kostot që harrohen"],
      ["krahasimi", "Si të krahasoni dy oferta"],
      ["perfundimi", "Përfundimi"],
    ];
    return {
      tiers: [
        { n: "Model i gatshëm", r: "€150–400", f: "Kur ju duhet vetëm një kartëvizitë online", w: "18%" },
        { n: "Faqe biznesi", r: "€500–1.500", f: "Shumica e bizneseve të vogla dhe të mesme", w: "45%" },
        { n: "Dyqan online", r: "€1.200–4.000", f: "Kur shitni produkte me pagesë online", w: "70%" },
        { n: "Platformë me porosi", r: "nga €3.000", f: "Llogari, integrime, shumë gjuhë", w: "95%" },
      ],
      toc: T.map(([id, l], i) => ({
        l,
        on: st.sec === i ? "true" : "false",
        pick: () => {
          this.setState({ sec: i });
          const el = document.getElementById(id);
          if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        },
      })),
      pct: Math.round(((st.sec + 1) / T.length) * 100),
      copy: () => this.setState({ copied: true }),
      copyLabel: st.copied ? "U kopjua (demo)" : "Kopjo linkun",
      factors: [
        { h: "Numri i faqeve", p: "Çdo faqe ka dizajn, tekst dhe testim. Një faqe me 5 seksione kushton shumë më pak se 15." },
        { h: "Dizajni", p: "Një model i gatshëm i përshtatur është i lirë. Dizajni unik kërkon kohë, por ju dallon." },
        { h: "Funksionet", p: "Rezervimet, pagesat, gjuhët dhe paneli i administrimit janë punë më vete." },
        { h: "Teksti dhe fotot", p: "Nëse duhet t’i shkruajë dikush tjetër, ky është shpesh zëri më i madh." },
      ],
      hidden: [
        "Domain-i: rreth €10–20 në vit",
        "Hosting-u: €60–200 në vit, sipas trafikut",
        "Ndryshimet pas lansimit: falas apo me orë?",
        "Licencat e shtojcave ose të temës, që rinovohen çdo vit",
        "Kush është pronari i domain-it dhe i llogarive",
      ].map((t) => ({ t })),
      noFb: !st.fb,
      hasFb: !!st.fb,
      fbText:
        st.fb === "yes"
          ? "Faleminderit!"
          : "Faleminderit. Na shkruani çfarë mungonte dhe e shtojmë.",
      yes: () => this.setState({ fb: "yes" }),
      no: () => this.setState({ fb: "no" }),
      related: [
        { t: "Çmimet në faqe: t’i shfaqni apo jo?", c: "Çmime", m: 5, g: "%", bg: "#F4F5F7", fg: "#0B2A5C" },
        { t: "Google Business: 10 minuta që ju sjellin klientë", c: "Google dhe SEO", m: 5, g: "G", bg: "#F4F5F7", fg: "#0B2A5C" },
        { t: "Domain .com, .al apo .mk? Çfarë të zgjidhni", c: "Uebsajte", m: 4, g: ".al", bg: "#F4F5F7", fg: "#0B2A5C" },
      ],
    };
  }
}

export default function Post(props: any) {
  const $v: any = useDC(Logic, props);
  const { t, ed } = useCopy("post");
  return (
    <div className="pg-post" style={{ display: "contents" }}>
      <div className="k">
        <SiteNav current="journal" />{" "}
        <main id="main" className="wrap">
          <section
            style={{
              padding: "80px var(--gutter) 48px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              gap: "20px",
            }}
          >
            <nav className="crumb" aria-label="Ku jeni">
              <A href="/">Ballina</A>
              {" / "}
              <A href="/blog">Blogu</A>
              {" / "}
              <span style={{ color: "#111318" }}>Çmime</span>
            </nav>{" "}
            <span className="tag">Çmime</span>{" "}
            <h1 className="h1" style={{ maxWidth: "880px", fontSize: "clamp(38px, 5vw, 64px)" }}>
{ed("h") ? (<HeroTitle text={t("h")} />) : (<>Sa kushton një uebsajt në Kosovë në 2026?</>)}
</h1>{" "}
            <p className="lead" style={{ maxWidth: "620px" }}>{t("sub")}</p>{" "}
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginTop: "4px" }}>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: "36px",
                  height: "36px",
                  borderRadius: "50%",
                  background: "#E6E8EC",
                  color: "#6E7580",
                  fontSize: "12px",
                  fontWeight: "600",
                }}
              >
                KS
              </span>
              <span style={{ display: "flex", flexDirection: "column", gap: "1px", textAlign: "left" }}>
                <span style={{ fontSize: "14px", fontWeight: "600" }}>Krijo Studio</span>
                <span className="xs">19 nëntor 2026 · 8 min lexim</span>
              </span>
            </div>
          </section>{" "}
          <section style={{ padding: "0 var(--gutter) 64px" }}>
            <div
              style={{
                height: "360px",
                borderRadius: "16px",
                background: "radial-gradient(70% 90% at 50% 100%, #D6E0FA 0%, #EEF2FD 45%, #F7F8FC 75%)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "12px",
                flexWrap: "wrap",
                padding: "24px",
              }}
            >
              {($v.tiers ?? []).map((t: any, t$i: number) => (
                <Fragment key={t$i}>
                  <div
                    className="sheet"
                    style={{ width: "220px", padding: "18px", display: "flex", flexDirection: "column", gap: "6px", textAlign: "left" }}
                  >
                    <span className="xs">{t.n}</span>
                    <span style={{ fontSize: "24px", fontWeight: "600", letterSpacing: "-0.03em" }}>{t.r}</span>
                    <span style={{ height: "4px", borderRadius: "2px", background: "#EFF1F3", overflow: "hidden" }}>
                      <span style={{ display: "block", height: "100%", width: `${t.w}`, background: "#386BE5" }} />
                    </span>
                  </div>
                </Fragment>
              ))}
            </div>
          </section>{" "}
          <section style={{ padding: "0 var(--gutter) 112px" }}>
            <div className="two" style={{ display: "grid", gridTemplateColumns: "240px minmax(0, 1fr)", gap: "64px", alignItems: "start" }}>
              <aside className="hidem" style={{ position: "sticky", top: "24px", display: "flex", flexDirection: "column", gap: "18px" }}>
                <span className="xs" style={{ fontWeight: "600", color: "#111318" }}>
                  Në këtë artikull
                </span>{" "}
                <div style={{ display: "flex", flexDirection: "column" }}>
                  {($v.toc ?? []).map((t: any, t$i: number) => (
                    <Fragment key={t$i}>
                      <button type="button" className="toc" aria-current={t.on} onClick={t.pick}>
                        {t.l}
                      </button>
                    </Fragment>
                  ))}
                </div>{" "}
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <span className="xs">
                    {"Lexuar "}
                    {$v.pct}%
                  </span>
                  <span style={{ height: "3px", borderRadius: "2px", background: "#EFF1F3", overflow: "hidden" }}>
                    <span style={{ display: "block", height: "100%", width: `${$v.pct}%`, background: "#0B2A5C" }} />
                  </span>
                </div>{" "}
                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", paddingTop: "18px", borderTop: "1px solid #EFF1F3" }}>
                  <button type="button" className="sh" onClick={$v.copy}>
                    {$v.copyLabel}
                  </button>
                  <button type="button" className="sh">
                    LinkedIn
                  </button>
                  <button type="button" className="sh">
                    WhatsApp
                  </button>
                </div>
              </aside>{" "}
              <article className="art">
                <h2 id="shkurt">Përgjigja e shkurtër</h2>{" "}
                <p>
                  {"Një uebsajt i mirë për një biznes të vogël në Kosovë kushton zakonisht nga "}
                  <b>€400 deri në €1.500</b>. Një dyqan online fillon rreth €1.200. Gjithçka nën €200 është pothuajse gjithmonë një model i
                  gatshëm, ndërsa projektet mbi €3.000 përfshijnë sisteme me llogari, integrime ose shumë gjuhë.
                </p>{" "}
                <p>Por çmimi i parë që ju japin rrallë është çmimi që paguani në fund. Ja si ta lexoni një ofertë.</p>{" "}
                <h2 id="faktoret">Çfarë përcakton çmimin</h2> <p>Katër gjëra e lëvizin çmimin më shumë se gjithçka tjetër:</p>{" "}
                <ul>
                  {($v.factors ?? []).map((f: any, f$i: number) => (
                    <Fragment key={f$i}>
                      <li className="ck">
                        <span>
                          <b>{f.h}.</b> {f.p}
                        </span>
                      </li>
                    </Fragment>
                  ))}
                </ul>{" "}
                <h2 id="nivelet">Tre nivele çmimesh</h2> <p>Në ofertat që shohim çdo javë, çmimet bien zakonisht në këto intervale:</p>{" "}
                <div style={{ margin: "0 0 24px", border: "1px solid #E6E8EC", borderRadius: "12px", overflow: "hidden" }}>
                  <table className="tbl">
                    <thead>
                      <tr>
                        <th>Lloji</th>
                        <th>Çmimi tipik</th>
                        <th>Për kë</th>
                      </tr>
                    </thead>
                    <tbody>
                      {($v.tiers ?? []).map((t: any, t$i: number) => (
                        <Fragment key={t$i}>
                          <tr>
                            <td style={{ fontWeight: "600" }}>{t.n}</td>
                            <td style={{ whiteSpace: "nowrap" }}>{t.r}</td>
                            <td style={{ color: "#6E7580" }}>{t.f}</td>
                          </tr>
                        </Fragment>
                      ))}
                    </tbody>
                  </table>
                </div>{" "}
                <div
                  style={{
                    margin: "0 0 24px",
                    padding: "20px 22px",
                    borderRadius: "12px",
                    background: "#F5F8FF",
                    boxShadow: "inset 0 0 0 1px #CFD9F8",
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                  }}
                >
                  <span style={{ fontSize: "13px", fontWeight: "600", color: "#2458B3" }}>Këshillë</span>
                  <span style={{ fontSize: "15px", lineHeight: "1.6", color: "#2A2E35" }}>
                    Kërkoni gjithmonë çmimin me shkrim, të ndarë sipas faqeve dhe funksioneve. Nëse dikush nuk jua ndan, nuk e di as vetë sa
                    do të kushtojë.
                  </span>
                </div>{" "}
                <h2 id="harrohen">Kostot që harrohen</h2>{" "}
                <p>Pjesa më e madhe e surprizave vjen pas lansimit. Para se të pranoni një ofertë, pyesni për këto:</p>{" "}
                <ul>
                  {($v.hidden ?? []).map((h: any, h$i: number) => (
                    <Fragment key={h$i}>
                      <li className="ck">
                        <span>{h.t}</span>
                      </li>
                    </Fragment>
                  ))}
                </ul>{" "}
                <h2 id="krahasimi">Si të krahasoni dy oferta</h2>{" "}
                <p>
                  Mos krahasoni numrin final. Krahasoni çfarë merrni për të. Një ofertë €600 pa tekste, pa SEO dhe pa mbështetje mund të
                  kushtojë më shumë se një ofertë €800 që i përfshin të gjitha.
                </p>{" "}
                <blockquote
                  style={{
                    margin: "0 0 24px",
                    padding: "4px 0 4px 20px",
                    borderLeft: "2px solid #0B2A5C",
                    fontSize: "20px",
                    lineHeight: "1.5",
                    fontWeight: "500",
                    letterSpacing: "-0.01em",
                    color: "#111318",
                  }}
                >
                  Pyetja e duhur nuk është “sa kushton?”, por “sa klientë më sjell dhe sa kushton secili?”
                </blockquote>{" "}
                <h2 id="perfundimi">Përfundimi</h2>{" "}
                <p>
                  Për shumicën e bizneseve të vogla, një faqe e personalizuar nga €400 deri në €800, me tekste të mira dhe Google Business
                  të plotësuar, sjell më shumë se një faqe e shtrenjtë që askush nuk e gjen. Filloni të vogël, matni, dhe rriteni kur e
                  shihni që funksionon.
                </p>{" "}
                <A
                  href="/cmimet#llogaritesi"
                  className="sheet hov"
                  style={{
                    margin: "36px 0 0",
                    padding: "24px",
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "18px",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                    <span style={{ fontSize: "17px", fontWeight: "600" }}>Llogaritni çmimin për biznesin tuaj</span>
                    <span className="sm">Zgjidhni faqet, gjuhët dhe shtesat. Çmimi del menjëherë.</span>
                  </span>{" "}
                  <span className="btn">Hap llogaritësin</span>
                </A>{" "}
                <div
                  style={{
                    marginTop: "40px",
                    paddingTop: "24px",
                    borderTop: "1px solid #EFF1F3",
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "12px",
                    alignItems: "center",
                    justifyContent: "space-between",
                  }}
                >
                  {on($v.noFb) && (
                    <>
                      <span style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                        <span className="sm" style={{ color: "#111318", fontWeight: "500" }}>
                          A ju ndihmoi ky artikull?
                        </span>
                        <button type="button" className="sh" onClick={$v.yes}>
                          Po
                        </button>
                        <button type="button" className="sh" onClick={$v.no}>
                          Jo shumë
                        </button>
                      </span>
                    </>
                  )}
                  {on($v.hasFb) && (
                    <>
                      <span className="sm" style={{ color: "#1F9D61", fontWeight: "500" }}>
                        {$v.fbText}
                      </span>
                    </>
                  )}
                  <span className="xs">Përditësuar më 19 nëntor 2026</span>
                </div>
              </article>
            </div>
          </section>{" "}
          <section className="sec">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "28px" }}>
              <span className="h3">Lexoni më tej</span>
              <A className="lnk" href="/blog">
                Të gjithë artikujt <Arrow />
              </A>
            </div>{" "}
            <div className="rel">
              {($v.related ?? []).map((p: any, p$i: number) => (
                <Fragment key={p$i}>
                  <A href="/blog" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    <div
                      className="hov"
                      style={{
                        aspectRatio: "16 / 9",
                        borderRadius: "12px",
                        background: `${p.bg}`,
                        display: "flex",
                        alignItems: "flex-end",
                        justifyContent: "flex-end",
                        padding: "18px",
                      }}
                    >
                      <span style={{ fontSize: "56px", lineHeight: ".8", fontWeight: "600", letterSpacing: "-0.05em", color: `${p.fg}` }}>
                        {p.g}
                      </span>
                    </div>
                    <span className="xs">
                      {p.c}
                      {" · "}
                      {p.m}
                      {" min"}
                    </span>
                    <span style={{ fontSize: "17px", lineHeight: "1.35", fontWeight: "600", letterSpacing: "-0.01em" }}>{p.t}</span>
                  </A>
                </Fragment>
              ))}
            </div>
          </section>
        </main>{" "}
        <SiteFooter />
      </div>
    </div>
  );
}
