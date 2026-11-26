// @ts-nocheck
"use client";
 
// Generated from docs/design-canvas/Work.dc.html, then edited by hand where the page talks to the API.
import Arrow from "@/components/Arrow";
import Image from "next/image";
import { Fragment } from "react";
import { A, DCLogic, on, useDC } from "./runtime";
import { HeroTitle, useCopy } from "@/components/SiteProvider";
import SiteNav from "./SiteNav";
import SiteFooter from "./SiteFooter";
import "./Work.css";

export class Logic extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { f: "all", view: "grid" };
  }
  renderVals() {
    const st = this.state;
    const IND = { travel: "Turizëm", food: "Ushqim", pro: "Shërbime", sport: "Sport" };
    // Real businesses, redesigned without being asked. Screenshots in /public/koncepte, sites on Vercel.
    const W = [
      {
        n: "Hotel Amazona",
        k: "travel",
        city: "Prishtinë",
        url: "https://krijo-koncept-hotel-amazona.vercel.app",
        img: "/koncepte/hotel-amazona.webp",
        d: "Ridizajn pa tekst shabllon: dhomat, restoranti dhe sallat, në tre gjuhë",
        tags: ["Ridizajn", "Shqip", "Anglisht", "Gjermanisht"],
      },
      {
        n: "Kulla Dula",
        k: "travel",
        city: "Gjakovë",
        url: "https://krijo-koncept-kulla-dula.vercel.app",
        img: "/koncepte/kulla-dula.webp",
        d: "Faqja e parë: çfarë është një kullë, dhomat dhe rezervim direkt me telefon",
        tags: ["Faqe e re", "Shqip", "Anglisht"],
      },
      {
        n: "Prior Hotel",
        k: "travel",
        city: "Prizren",
        url: "https://krijo-koncept-prior-hotel.vercel.app",
        img: "/koncepte/prior-hotel.webp",
        d: "Ridizajn me fotot e hotelit, me HTTPS dhe telefon me një prekje",
        tags: ["Ridizajn", "Shqip", "Anglisht"],
      },
      {
        n: "Flo's Restaurant",
        k: "food",
        city: "Pejë",
        url: "https://krijo-koncept-flos.vercel.app",
        img: "/koncepte/flos.webp",
        d: "Ridizajn: dy anët e restorantit, një orar i qartë dhe numri i saktë",
        tags: ["Ridizajn", "Shqip", "Anglisht"],
      },
      {
        n: "ACC Accounting",
        k: "pro",
        city: "Prishtinë",
        url: "https://krijo-koncept-acc.vercel.app",
        img: "/koncepte/acc.webp",
        d: "Ridizajn: shërbimet në një faqe të shpejtë, pa formular që mbledh të dhëna",
        tags: ["Ridizajn", "Shqip"],
      },
      {
        n: "Intertini",
        k: "pro",
        city: "Ferizaj",
        url: "https://krijo-koncept-intertini.vercel.app",
        img: "/koncepte/intertini.webp",
        d: "Faqja e parë: pjesët, servisi, tre numrat e telefonit dhe adresa në një vend",
        tags: ["Faqe e re", "Shqip"],
      },
      {
        n: "Elite Gym",
        k: "sport",
        city: "Mitrovicë",
        url: "https://krijo-koncept-elite-gym.vercel.app",
        img: "/koncepte/elite-gym.webp",
        d: "Faqja e parë: orari, pajisjet e reja dhe adresa, me fotot e palestrës",
        tags: ["Faqe e re", "Shqip"],
      },
    ];
    const keys = ["all", "travel", "food", "pro", "sport"];
    const items = W.filter((w) => st.f === "all" || w.k === st.f).map((w) => ({
      ...w,
      host: w.url.replace("https://", ""),
      alt: `Ballina e konceptit për ${w.n}`,
      ind: IND[w.k],
      tags: w.tags.map((t) => ({ t })),
      tagline: w.d,
    }));
    return {
      filters: keys.map((k) => ({
        l: k === "all" ? "Të gjitha" : IND[k],
        n: k === "all" ? W.length : W.filter((w) => w.k === k).length,
        on: st.f === k ? "true" : "false",
        pick: () => this.setState({ f: k }),
      })),
      views: [
        ["grid", "Rrjetë"],
        ["list", "Listë"],
      ].map(([k, l]) => ({ l, on: st.view === k ? "true" : "false", pick: () => this.setState({ view: k }) })),
      isGrid: st.view === "grid",
      isList: st.view === "list",
      items,
      std: [
        { v: "< 2 s", h: "Ngarkim në celular", p: "Matur në rrjet 4G, sepse aty janë shumica e klientëve tuaj." },
        { v: "90+", h: "Rezultat në Lighthouse", p: "Për shpejtësi, aksesueshmëri dhe SEO, në çdo faqe kryesore." },
        { v: "AA", h: "Kontrast dhe lexueshmëri", p: "Tekst që lexohet në diell, butona që shtypen lehtë me gisht." },
        { v: "2", h: "Gjuhë kur ju duhen", p: "Shqip dhe anglisht, të shkruara nga njerëz." },
      ],
    };
  }
}

export default function Work(props: any) {
  const $v: any = useDC(Logic, props);
  const { t, ed } = useCopy("work");
  return (
    <div className="pg-work" style={{ display: "contents" }}>
      <div className="k">
        <SiteNav current="work" />{" "}
        <main id="main" className="wrap">
          <section
            style={{
              padding: "88px var(--gutter) 56px",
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
              <span style={{ color: "#111318" }}>Punët</span>
            </nav>{" "}
            <h1 className="h1" style={{ maxWidth: "940px" }}>
{ed("h") ? (<HeroTitle text={t("h")} />) : (<>Punë që mund ta shihni.
              <br />
              <span className="g">Dhe pse funksionon.</span></>)}
</h1>{" "}
            <p className="lead" style={{ maxWidth: "640px" }}>{t("sub")}</p>{" "}
            <span
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                minHeight: "32px",
                padding: "6px 14px",
                borderRadius: "16px",
                maxWidth: "640px",
                textAlign: "left",
                lineHeight: "1.45",
                background: "#FAFAFB",
                boxShadow: "inset 0 0 0 1px #E6E8EC",
                fontSize: "13px",
                color: "#4A5059",
              }}
            >
              <span style={{ flex: "none", width: "6px", height: "6px", borderRadius: "50%", background: "#B7791F" }} />
              Koncepte për biznese të vërteta, të bëra pa porosinë e tyre. Nuk jemi të lidhur me to. Klientët e parë shtohen këtu me lejen e tyre.
            </span>
          </section>{" "}
          <section style={{ padding: "0 var(--gutter) 88px" }}>
            <A
              href="/punet/vita-dental"
              className="card hov two"
              style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.35fr) minmax(0, 1fr)", overflow: "hidden" }}
            >
              <div style={{ background: "#E6F2F0", padding: "40px 0 0 40px", display: "flex" }}>
                <div
                  className="sheet"
                  style={{
                    flex: "1",
                    borderRadius: "12px 0 0 0",
                    display: "flex",
                    flexDirection: "column",
                    overflow: "hidden",
                    minHeight: "400px",
                  }}
                >
                  <div
                    style={{
                      height: "32px",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                      padding: "0 12px",
                      borderBottom: "1px solid #EFF1F3",
                    }}
                  >
                    <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#E6E8EC" }} />
                    <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#E6E8EC" }} />
                    <span style={{ width: "8px", height: "8px", borderRadius: "50%", background: "#E6E8EC" }} />
                    <span
                      style={{
                        marginLeft: "10px",
                        fontSize: "11px",
                        color: "#69717D",
                        padding: "3px 10px",
                        borderRadius: "6px",
                        background: "#F4F5F7",
                      }}
                    >
                      vitadental-ks.com
                    </span>
                  </div>{" "}
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 24px" }}>
                    <span
                      style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "14px", fontWeight: "700", color: "#0F766E" }}
                    >
                      <span style={{ width: "18px", height: "18px", borderRadius: "5px", background: "#0F766E" }} />
                      Vita Dental
                    </span>
                    <span style={{ display: "flex", gap: "16px", fontSize: "11px", color: "#6E7580" }}>
                      <span>Shërbimet</span>
                      <span>Ekipi</span>
                      <span>Çmimet</span>
                      <span
                        style={{ color: "#FFFFFF", background: "#0F766E", padding: "5px 10px", borderRadius: "6px", fontWeight: "600" }}
                      >
                        Rezervo
                      </span>
                    </span>
                  </div>{" "}
                  <div style={{ display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: "24px", padding: "18px 24px 0", flex: "1" }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: "12px", paddingTop: "16px" }}>
                      <span style={{ fontSize: "34px", fontWeight: "700", lineHeight: "1.02", letterSpacing: "-0.035em" }}>
                        Buzëqeshje e shëndetshme, pa pritje.
                      </span>
                      <span style={{ fontSize: "13px", color: "#6E7580", lineHeight: "1.5" }}>
                        Rezervoni online brenda 30 sekondash. Flasim shqip, English, Deutsch.
                      </span>
                      <span style={{ display: "flex", gap: "8px", marginTop: "4px" }}>
                        <span
                          style={{
                            padding: "8px 12px",
                            borderRadius: "7px",
                            background: "#0F766E",
                            color: "#FFFFFF",
                            fontSize: "12px",
                            fontWeight: "600",
                          }}
                        >
                          Rezervo termin
                        </span>
                        <span
                          style={{
                            padding: "8px 12px",
                            borderRadius: "7px",
                            boxShadow: "inset 0 0 0 1px #D9DCE1",
                            fontSize: "12px",
                            fontWeight: "600",
                          }}
                        >
                          Çmimet
                        </span>
                      </span>
                    </div>{" "}
                    <div
                      style={{
                        borderRadius: "10px 10px 0 0",
                        background: "linear-gradient(160deg, #0F766E 0%, #5EB8AA 100%)",
                        position: "relative",
                      }}
                    >
                      <span
                        style={{
                          position: "absolute",
                          left: "-16px",
                          bottom: "28px",
                          padding: "10px 12px",
                          borderRadius: "10px",
                          background: "#FFFFFF",
                          boxShadow: "0 8px 24px rgba(17,19,24,.14)",
                          fontSize: "11px",
                          lineHeight: "1.35",
                        }}
                      >
                        <b style={{ display: "block", fontSize: "12px" }}>E mërkurë, 10:30</b>Termini u rezervua
                      </span>
                    </div>
                  </div>
                </div>
              </div>{" "}
              <div style={{ padding: "40px", display: "flex", flexDirection: "column", gap: "16px", justifyContent: "center" }}>
                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <span className="kon">Koncept</span>
                  <span className="tag">Rast studimi</span>
                </div>{" "}
                <span className="h2" style={{ fontSize: "36px" }}>
                  Vita Dental
                </span>{" "}
                <span className="p">
                  Koncept për një klinikë dentare në Prishtinë që merr shumicën e pacientëve me telefon: ballina, rezervimet online dhe një
                  asistent që përgjigjet natën në tre gjuhë.
                </span>{" "}
                <div className="rule" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))", borderRadius: "10px", marginTop: "6px" }}>
                  <div style={{ padding: "14px", display: "flex", flexDirection: "column", gap: "2px" }}>
                    <span style={{ fontSize: "20px", fontWeight: "600", letterSpacing: "-0.02em" }}>30 s</span>
                    <span className="xs">për një rezervim</span>
                  </div>{" "}
                  <div style={{ padding: "14px", display: "flex", flexDirection: "column", gap: "2px" }}>
                    <span style={{ fontSize: "20px", fontWeight: "600", letterSpacing: "-0.02em" }}>3</span>
                    <span className="xs">gjuhë</span>
                  </div>{" "}
                  <div style={{ padding: "14px", display: "flex", flexDirection: "column", gap: "2px" }}>
                    <span style={{ fontSize: "20px", fontWeight: "600", letterSpacing: "-0.02em" }}>24/7</span>
                    <span className="xs">përgjigje</span>
                  </div>
                </div>{" "}
                <span className="lnk" style={{ marginTop: "6px" }}>
                  Lexo rastin e plotë <Arrow />
                </span>
              </div>
            </A>
          </section>{" "}
          <section
            style={{
              padding: "0 var(--gutter)",
              display: "flex",
              flexWrap: "wrap",
              gap: "14px",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "40px",
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }} role="group" aria-label="Filtro sipas industrisë">
              {($v.filters ?? []).map((f: any, f$i: number) => (
                <Fragment key={f$i}>
                  <button type="button" className="chip" aria-pressed={f.on} onClick={f.pick}>
                    {f.l} <span>{f.n}</span>
                  </button>
                </Fragment>
              ))}
            </div>{" "}
            <div className="seg" role="group" aria-label="Pamja">
              {($v.views ?? []).map((v: any, v$i: number) => (
                <Fragment key={v$i}>
                  <button type="button" aria-pressed={v.on} onClick={v.pick}>
                    {v.l}
                  </button>
                </Fragment>
              ))}
            </div>
          </section>
          {on($v.isGrid) && (
            <>
              <section style={{ padding: "0 var(--gutter) 112px" }}>
                <div className="wgrid">
                  {($v.items ?? []).map((w: any, w$i: number) => (
                    <Fragment key={w$i}>
                      <a className="wk" href={w.url} target="_blank" rel="noopener noreferrer">
                        <div
                          className="hov"
                          style={{
                            aspectRatio: "16 / 10",
                            borderRadius: "12px",
                            background: "#F1F3F6",
                            padding: "24px 24px 0",
                            overflow: "hidden",
                            display: "flex",
                          }}
                        >
                          <div
                            className="sheet"
                            style={{
                              flex: "1",
                              borderRadius: "10px 10px 0 0",
                              display: "flex",
                              flexDirection: "column",
                              overflow: "hidden",
                            }}
                          >
                            <div
                              style={{
                                height: "26px",
                                display: "flex",
                                alignItems: "center",
                                gap: "5px",
                                padding: "0 10px",
                                borderBottom: "1px solid #EFF1F3",
                              }}
                            >
                              <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#E6E8EC" }} />
                              <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#E6E8EC" }} />
                              <span style={{ width: "7px", height: "7px", borderRadius: "50%", background: "#E6E8EC" }} />
                              <span
                                style={{
                                  marginLeft: "8px",
                                  fontSize: "10px",
                                  color: "#69717D",
                                  padding: "2px 8px",
                                  borderRadius: "5px",
                                  background: "#F4F5F7",
                                }}
                              >
                                {w.host}
                              </span>
                            </div>{" "}
                            <Image
                              src={w.img}
                              alt={w.alt}
                              width={1200}
                              height={750}
                              sizes="(max-width: 760px) 100vw, 560px"
                              style={{ width: "100%", height: "auto", display: "block" }}
                            />
                          </div>
                        </div>{" "}
                        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
                            <span className="wk-t" style={{ fontSize: "19px", fontWeight: "600", letterSpacing: "-0.015em" }}>
                              {w.n}
                            </span>
                            <span className="kon">Koncept</span>
                          </div>{" "}
                          <span className="sm">
                            {w.ind}
                            {" · "}
                            {w.city}
                            {" — "}
                            {w.d}
                          </span>{" "}
                          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginTop: "2px" }}>
                            {(w.tags ?? []).map((t: any, t$i: number) => (
                              <Fragment key={t$i}>
                                <span className="pill">{t.t}</span>
                              </Fragment>
                            ))}
                          </div>
                          <span className="lnk" style={{ marginTop: "4px" }}>
                            Hap konceptin <Arrow />
                          </span>
                        </div>
                      </a>
                    </Fragment>
                  ))}
                  <A href="/kontakt" className="wk">
                    <div
                      className="hov"
                      style={{
                        aspectRatio: "16 / 10",
                        borderRadius: "12px",
                        border: "1.5px dashed #CFD4DB",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "12px",
                        textAlign: "center",
                        padding: "24px",
                        background: "#FAFAFB",
                      }}
                    >
                      <span className="ico" style={{ width: "44px", height: "44px", borderRadius: "12px" }}>
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          aria-hidden="true"
                        >
                          <path d="M12 5v14M5 12h14" />
                        </svg>
                      </span>{" "}
                      <span style={{ fontSize: "20px", fontWeight: "600", letterSpacing: "-0.02em" }}>Projekti juaj këtu</span>{" "}
                      <span className="sm" style={{ maxWidth: "320px" }}>
                        10 klientët e parë marrin 20% zbritje dhe shfaqen këtu, me lejen e tyre.
                      </span>
                    </div>{" "}
                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      <span className="wk-t" style={{ fontSize: "19px", fontWeight: "600", letterSpacing: "-0.015em" }}>
                        Bëhuni klienti i parë
                      </span>
                      <span className="sm">Auditim falas · Ofertë fikse me shkrim</span>
                    </div>
                  </A>
                </div>
              </section>
            </>
          )}
          {on($v.isList) && (
            <>
              <section style={{ padding: "0 var(--gutter) 112px" }}>
                <div className="card" style={{ overflow: "hidden" }}>
                  <div
                    className="lrow"
                    style={{ borderTop: "0", fontSize: "12px", fontWeight: "600", color: "#69717D", background: "#FAFAFB" }}
                  >
                    <span>Projekti</span>
                    <span>Industria</span>
                    <span className="hidem">Qyteti</span>
                    <span className="hidem">Çfarë ndërtuam</span>
                    <span />
                  </div>
                  {($v.items ?? []).map((w: any, w$i: number) => (
                    <Fragment key={w$i}>
                      <a className="lrow" href={w.url} target="_blank" rel="noopener noreferrer">
                        <span style={{ display: "flex", alignItems: "center", gap: "10px", fontWeight: "600" }}>
                          {w.n}
                          <span className="kon">Koncept</span>
                        </span>
                        <span style={{ color: "#4A5059" }}>{w.ind}</span>
                        <span className="hidem" style={{ color: "#4A5059" }}>
                          {w.city}
                        </span>
                        <span className="hidem" style={{ color: "#6E7580" }}>
                          {w.tagline}
                        </span>
                        <span style={{ color: "#9AA0A9" }}><Arrow /></span>
                      </a>
                    </Fragment>
                  ))}
                </div>
              </section>
            </>
          )}
          <section className="sec">
            <div className="two" style={{ display: "grid", gridTemplateColumns: "380px minmax(0, 1fr)", gap: "56px", alignItems: "start" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <span className="tag" style={{ alignSelf: "flex-start" }}>
                  Standardi
                </span>{" "}
                <h2 className="h2" style={{ fontSize: "40px" }}>
                  {"Çdo projekt kalon "}
                  <span className="g">të njëjtin kontroll.</span>
                </h2>{" "}
                <p className="p">Para se të lansojmë, matim. Nëse një faqe nuk i kalon këto shifra, nuk del online.</p>
              </div>{" "}
              <div className="rule" style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}>
                {($v.std ?? []).map((s: any, s$i: number) => (
                  <Fragment key={s$i}>
                    <div
                      style={{ padding: "28px", display: "flex", flexDirection: "column", gap: "8px", boxShadow: "inset 2px 0 0 #386BE5" }}
                    >
                      <span style={{ fontSize: "40px", lineHeight: "1", fontWeight: "600", letterSpacing: "-0.04em" }}>{s.v}</span>
                      <span style={{ fontSize: "15px", fontWeight: "600" }}>{s.h}</span>
                      <span className="sm">{s.p}</span>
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
