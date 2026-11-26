// @ts-nocheck
"use client";
 
// Generated from docs/design-canvas/Case.dc.html, then edited by hand where the page talks to the API.
import { Fragment } from "react";
import { A, DCLogic, on, useDC } from "./runtime";
import { HeroTitle, useCopy } from "@/components/SiteProvider";
import SiteNav from "./SiteNav";
import SiteFooter from "./SiteFooter";
import "./Case.css";

export class Logic extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { pg: "home", dev: "desk", svc: "Pastrim", day: 2, slot: null, booked: false, ba: "after" };
  }
  mount() {
    // a desktop preview cannot fit on a phone screen, so phones start on the phone preview
    if (window.matchMedia("(max-width: 760px)").matches) this.setState({ dev: "mob" });
  }
  renderVals() {
    const st = this.state;
    const desk = st.dev === "desk";
    const PG = [
      ["home", "Ballina", ""],
      ["book", "Rezervimi", "/rezervo"],
      ["prices", "Çmimet", "/cmimet"],
      ["chat", "Asistenti", "/chat"],
    ];
    const days = ["Hën 23", "Mar 24", "Mër 25", "Enj 26", "Pre 27"];
    const slots = ["08:30", "09:15", "10:30", "11:15", "13:00", "14:30", "16:00", "17:15"];
    const bubble = (w, t) =>
      w === "u"
        ? { t, al: "flex-end", br: "14px 14px 4px 14px", bg: "#0F766E", fg: "#FFFFFF", sh: "none" }
        : { t, al: "flex-start", br: "14px 14px 14px 4px", bg: "#FFFFFF", fg: "#1F2A2A", sh: "0 0 0 1px rgba(17,19,24,.07)" };
    const F = (a) => a.map((t) => ({ t }));
    return {
      meta: [
        { k: "Lloji", v: "Koncept · klinikë dentare, Prishtinë" },
        { k: "Shërbimet", v: "Uebsajt · Rezervime · AI" },
        { k: "Afati", v: "14 ditë pune" },
        { k: "Paketa", v: "Biznes + AI Rezervime" },
      ],
      pages: PG.map(([k, l]) => ({ l, on: st.pg === k ? "true" : "false", pick: () => this.setState({ pg: k }) })),
      devs: [
        ["desk", "Desktop"],
        ["mob", "Celular"],
      ].map(([k, l]) => ({ l, on: st.dev === k ? "true" : "false", pick: () => this.setState({ dev: k }) })),
      v: {
        desk,
        mob: !desk,
        w: desk ? "100%" : "min(380px, 100%)",
        r: desk ? "12px" : "32px",
        path: PG.find((p) => p[0] === st.pg)[2],
        navPad: desk ? "14px 32px" : "14px 18px",
        hero: desk ? "1.1fr 1fr" : "1fr",
        pad: desk ? "40px 32px" : "22px 18px",
        padX: desk ? "32px" : "18px",
        hl: desk ? "46px" : "30px",
        imgH: desk ? "300px" : "180px",
        cols3: desk ? "repeat(3, minmax(0, 1fr))" : "1fr",
      },
      pg: { home: st.pg === "home", book: st.pg === "book", prices: st.pg === "prices", chat: st.pg === "chat" },
      svcCards: [
        { n: "Kontroll dhe pastrim", d: "Kontroll, pastrim dhe këshilla, 45 min", p: "nga €35" },
        { n: "Mbushje", d: "Material estetik në ngjyrën e dhëmbit", p: "nga €30" },
        { n: "Zbardhim", d: "Në klinikë, rreth 60 minuta", p: "nga €120" },
      ],
      bSvc: ["Kontroll", "Pastrim", "Mbushje", "Zbardhim"].map((l) => ({
        l,
        on: st.svc === l ? "true" : "false",
        pick: () => this.setState({ svc: l }),
      })),
      bDays: days.map((l, i) => ({ l, on: st.day === i ? "true" : "false", pick: () => this.setState({ day: i, slot: null }) })),
      bSlots: slots.map((l, i) => {
        const off = (i + st.day) % 3 === 0;
        return {
          l,
          offA: off ? "true" : "false",
          on: st.slot === l ? "true" : "false",
          pick: () => {
            if (!off) this.setState({ slot: l });
          },
        };
      }),
      noSlot: st.slot ? "false" : "true",
      bLabel: st.slot ? "Konfirmo: " + st.svc + ", " + days[st.day] + ", " + st.slot : "Zgjidhni një orë",
      book: () => {
        if (st.slot) this.setState({ booked: true });
      },
      notBooked: !st.booked,
      booked: st.booked,
      bSummary: st.svc + " · " + days[st.day] + " nëntor · ora " + (st.slot || ""),
      rebook: () => this.setState({ booked: false, slot: null }),
      priceList: [
        ["Kontroll i përgjithshëm", "20 min", "€15"],
        ["Kontroll dhe pastrim", "45 min", "€35"],
        ["Mbushje estetike", "30–60 min", "€30–50"],
        ["Trajtim i kanalit", "2 vizita", "nga €90"],
        ["Nxjerrje dhëmbi", "30 min", "nga €25"],
        ["Zbardhim në klinikë", "60 min", "€120"],
        ["Kurorë qeramike", "2–3 vizita", "nga €220"],
        ["Implant", "Sipas planit", "nga €550"],
      ].map(([n, t, p]) => ({ n, t, p })),
      chat: [
        bubble("u", "A punoni të shtunën?"),
        bubble("b", "Po, të shtunën jemi hapur 09:00–14:00. Dëshironi të rezervoni një termin?"),
        bubble("u", "Po, për pastrim. Kam frikë pak nga dentisti 😅"),
        bubble(
          "b",
          "E kuptoj plotësisht, ndodh shpesh. Pastrimi nuk dhemb dhe doktori ju shpjegon çdo hap. Kam të lirë të shtunën 10:30 ose 12:00. Cila ju përshtatet?",
        ),
        bubble("u", "10:30"),
      ],
      baTabs: [
        ["before", "Para"],
        ["after", "Pas"],
      ].map(([k, l]) => ({ l, on: st.ba === k ? "true" : "false", pick: () => this.setState({ ba: k }) })),
      isBefore: st.ba === "before",
      isAfter: st.ba === "after",
      before: F([
        "Faqe e vjetër që hapet keq në celular",
        "Termine vetëm me telefon, 09–17",
        "Asnjë çmim i shfaqur askund",
        "Mesazhet pas orarit mbeten pa përgjigje",
      ]),
      after: F([
        "Ballina hapet në më pak se 2 sekonda",
        "Rezervim online në 30 sekonda, 24/7",
        "Lista e plotë e çmimeve, publike",
        "Asistent që përgjigjet natën në 3 gjuhë",
      ]),
      decisions: [
        {
          n: "01",
          h: "Butoni “Rezervo” nuk zhduket kurrë",
          p: "Në celular qëndron poshtë ekranit gjatë gjithë faqes. Pacienti nuk duhet ta kërkojë.",
        },
        {
          n: "02",
          h: "Çmimet publike, me intervale",
          p: "Frika nga kostoja është arsyeja kryesore pse njerëzit e shtyjnë vizitën. Çmimet e qarta e ulin këtë frikë.",
        },
        {
          n: "03",
          h: "Ngjyrë e qetë, jo e bardha klinike",
          p: "Jeshile e thellë dhe fotografi të ngrohta, që faqja të ndihet si vend i sigurt, jo si spital.",
        },
      ],
      tl: [
        ["Ditët 1–2", "Auditim dhe pyetësor", "Pyetjet e pacientëve, çmimet, oraret dhe konkurrenca."],
        ["Ditët 3–5", "Struktura dhe tekstet", "Faqet, rruga e rezervimit dhe tekstet në 3 gjuhë."],
        ["Ditët 6–8", "Dizajni", "Ballina dhe rezervimi, në desktop dhe celular."],
        ["Ditët 9–11", "Ndërtimi", "Faqja, kalendari, SMS dhe asistenti."],
        ["Dita 12–13", "Testimi", "Shpejtësia, celularët e vjetër dhe 50 pyetje për asistentin."],
        ["Dita 14", "Lansimi", "Google Business, Analytics dhe udhëzues me video për recepsionin."],
      ].map(([d, h, p], i) => ({ d, h, p, dot: i === 5 ? "#0B2A5C" : "#FFFFFF", ring: i === 5 ? "#EDF2FF" : "#D9DCE1" })),
      goals: [
        { v: "−40%", h: "Telefonata për termine", p: "Pjesa e rezervimeve që kalon online ose te asistenti." },
        { v: "+25%", h: "Rezervime pas orarit", p: "Termine që sot humbasin sepse askush nuk përgjigjet." },
        { v: "−30%", h: "Mungesa në termine", p: "Me kujtues automatik me SMS 24 orë para." },
        { v: "100%", h: "Profili në Google", p: "I plotë dhe i verifikuar, me orare, foto dhe shërbime." },
      ],
    };
  }
}

export default function Case(props: any) {
  const $v: any = useDC(Logic, props);
  const { t, ed } = useCopy("case");
  return (
    <div className="pg-case" style={{ display: "contents" }}>
      <div className="k">
        <SiteNav current="work" />{" "}
        <main id="main" className="wrap">
          <section style={{ padding: "72px var(--gutter) 48px", display: "flex", flexDirection: "column", gap: "22px" }}>
            <nav className="crumb" aria-label="Ku jeni">
              <A href="/">Ballina</A>
              {" / "}
              <A href="/punet">Punët</A>
              {" / "}
              <span style={{ color: "#111318" }}>Vita Dental</span>
            </nav>{" "}
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <span className="kon">Koncept</span>
              <span className="tag">Rast studimi</span>
            </div>{" "}
            <h1 className="h1" style={{ maxWidth: "1000px" }}>
{ed("h") ? (<HeroTitle text={t("h")} />) : (<>Vita Dental.
              <br />
              <span className="g">Më pak telefonata, më shumë pacientë.</span></>)}
</h1>{" "}
            <p className="lead" style={{ maxWidth: "660px" }}>{t("sub")}</p>{" "}
            <div className="rule facts4" style={{ gridTemplateColumns: "repeat(4, minmax(0, 1fr))", marginTop: "14px" }}>
              {($v.meta ?? []).map((m: any, m$i: number) => (
                <Fragment key={m$i}>
                  <div style={{ padding: "18px 20px", display: "flex", flexDirection: "column", gap: "4px" }}>
                    <span className="xs">{m.k}</span>
                    <span style={{ fontSize: "15px", fontWeight: "600" }}>{m.v}</span>
                  </div>
                </Fragment>
              ))}
            </div>
          </section>{" "}
          <section style={{ padding: "0 var(--gutter) 96px" }}>
            <div
              style={{
                borderRadius: "16px",
                padding: "24px",
                background: "#E6F2F0",
                display: "flex",
                flexDirection: "column",
                gap: "20px",
              }}
            >
              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", justifyContent: "space-between", alignItems: "center" }}>
                <div className="seg" role="group" aria-label="Faqja" style={{ background: "rgba(255,255,255,.6)" }}>
                  {($v.pages ?? []).map((p: any, p$i: number) => (
                    <Fragment key={p$i}>
                      <button type="button" aria-pressed={p.on} onClick={p.pick}>
                        {p.l}
                      </button>
                    </Fragment>
                  ))}
                </div>{" "}
                <div className="seg" role="group" aria-label="Pajisja" style={{ background: "rgba(255,255,255,.6)" }}>
                  {($v.devs ?? []).map((d: any, d$i: number) => (
                    <Fragment key={d$i}>
                      <button type="button" aria-pressed={d.on} onClick={d.pick}>
                        {d.l}
                      </button>
                    </Fragment>
                  ))}
                </div>
              </div>{" "}
              <div style={{ display: "flex", justifyContent: "center" }}>
                <div
                  className="sheet"
                  style={{
                    width: `${$v.v.w}`,
                    borderRadius: `${$v.v.r}`,
                    overflow: "hidden",
                    display: "flex",
                    flexDirection: "column",
                    height: "620px",
                    transition: "width .25s ease",
                  }}
                >
                  {on($v.v.desk) && (
                    <>
                      <div
                        style={{
                          height: "34px",
                          flex: "none",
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
                          vitadental-ks.com{$v.v.path}
                        </span>
                      </div>
                    </>
                  )}
                  <div
                    style={{
                      flex: "none",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: `${$v.v.navPad}`,
                      borderBottom: "1px solid #EFF1F3",
                    }}
                  >
                    <span
                      style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "15px", fontWeight: "700", color: "#0F766E" }}
                    >
                      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
                        <rect width="24" height="24" rx="6" fill="#0F766E" />
                        <path
                          d="M8 7c-2 0-3 2-2.5 4.5.4 2 1 6 2.3 6 1 0 1.2-3 2.2-3s1.2 3 2.2 3c1.3 0 1.9-4 2.3-6C17 9 16 7 14 7c-1.2 0-1.6.7-3 .7S9.2 7 8 7z"
                          fill="#FFFFFF"
                        />
                      </svg>
                      Vita Dental
                    </span>
                    {on($v.v.desk) && (
                      <>
                        <span style={{ display: "flex", gap: "20px", fontSize: "13px", color: "#4B5A59" }}>
                          <span>Shërbimet</span>
                          <span>Ekipi</span>
                          <span>Çmimet</span>
                          <span>Kontakt</span>
                        </span>
                      </>
                    )}
                    <span style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                      <span
                        style={{
                          padding: "7px 12px",
                          borderRadius: "8px",
                          background: "#0F766E",
                          color: "#FFFFFF",
                          fontSize: "12px",
                          fontWeight: "600",
                        }}
                      >
                        Rezervo
                      </span>
                      {on($v.v.mob) && (
                        <>
                          <span style={{ display: "inline-flex", flexDirection: "column", gap: "4px", padding: "8px" }}>
                            <span style={{ width: "16px", height: "2px", background: "#1F2A2A" }} />
                            <span style={{ width: "16px", height: "2px", background: "#1F2A2A" }} />
                          </span>
                        </>
                      )}
                    </span>
                  </div>{" "}
                  <div style={{ flex: "1", overflowY: "auto", scrollbarWidth: "none", background: "#FFFFFF", color: "#1F2A2A" }}>
                    {on($v.pg.home) && (
                      <>
                        <div style={{ display: "grid", gridTemplateColumns: `${$v.v.hero}`, gap: "28px", padding: `${$v.v.pad}` }}>
                          <div style={{ display: "flex", flexDirection: "column", gap: "14px", justifyContent: "center" }}>
                            <span
                              style={{
                                alignSelf: "flex-start",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "6px",
                                padding: "5px 10px",
                                borderRadius: "999px",
                                background: "#E6F2F0",
                                color: "#0F766E",
                                fontSize: "12px",
                                fontWeight: "600",
                              }}
                            >
                              <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#1F9D61" }} />
                              Hapur sot 08:00–20:00
                            </span>{" "}
                            <span style={{ fontSize: `${$v.v.hl}`, lineHeight: "1.02", fontWeight: "700", letterSpacing: "-0.035em" }}>
                              Buzëqeshje e shëndetshme, pa pritje.
                            </span>{" "}
                            <span style={{ fontSize: "15px", lineHeight: "1.55", color: "#5B6B6A" }}>
                              Rezervoni online brenda 30 sekondash. Çmime publike, pa surpriza. Flasim shqip, English dhe Deutsch.
                            </span>{" "}
                            <span style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                              <span
                                style={{
                                  padding: "11px 16px",
                                  borderRadius: "9px",
                                  background: "#0F766E",
                                  color: "#FFFFFF",
                                  fontSize: "14px",
                                  fontWeight: "600",
                                }}
                              >
                                Rezervo termin
                              </span>
                              <span
                                style={{
                                  padding: "11px 16px",
                                  borderRadius: "9px",
                                  boxShadow: "inset 0 0 0 1px #CBD5D4",
                                  fontSize: "14px",
                                  fontWeight: "600",
                                }}
                              >
                                Shiko çmimet
                              </span>
                            </span>
                          </div>{" "}
                          <div
                            style={{
                              minHeight: `${$v.v.imgH}`,
                              borderRadius: "14px",
                              background: "linear-gradient(160deg, #0F766E 0%, #5EB8AA 100%)",
                              position: "relative",
                            }}
                          >
                            <span
                              style={{
                                position: "absolute",
                                left: "16px",
                                bottom: "16px",
                                padding: "12px 14px",
                                borderRadius: "12px",
                                background: "#FFFFFF",
                                boxShadow: "0 8px 24px rgba(17,19,24,.14)",
                                fontSize: "12px",
                                lineHeight: "1.4",
                              }}
                            >
                              <b style={{ display: "block", fontSize: "13px" }}>E mërkurë, 10:30</b>Termini juaj u rezervua
                            </span>
                          </div>
                        </div>{" "}
                        <div style={{ display: "grid", gridTemplateColumns: `${$v.v.cols3}`, gap: "12px", padding: `0 ${$v.v.padX} 24px` }}>
                          {($v.svcCards ?? []).map((s: any, s$i: number) => (
                            <Fragment key={s$i}>
                              <div
                                style={{
                                  padding: "18px",
                                  borderRadius: "12px",
                                  boxShadow: "inset 0 0 0 1px #E3EAE9",
                                  display: "flex",
                                  flexDirection: "column",
                                  gap: "6px",
                                }}
                              >
                                <span style={{ fontSize: "15px", fontWeight: "600" }}>{s.n}</span>
                                <span style={{ fontSize: "13px", color: "#5B6B6A" }}>{s.d}</span>
                                <span style={{ fontSize: "13px", fontWeight: "600", color: "#0F766E" }}>{s.p}</span>
                              </div>
                            </Fragment>
                          ))}
                        </div>{" "}
                        <div
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: "10px 24px",
                            padding: `18px ${$v.v.padX}`,
                            borderTop: "1px solid #EFF1F3",
                            fontSize: "13px",
                            color: "#5B6B6A",
                          }}
                        >
                          <span>✓ Parking falas</span>
                          <span>✓ Pagesë me kartë</span>
                          <span>✓ Hyrje pa shkallë</span>
                          <span>✓ Kujtues me SMS</span>
                        </div>
                      </>
                    )}
                    {on($v.pg.book) && (
                      <>
                        <div style={{ padding: `${$v.v.pad}`, display: "flex", flexDirection: "column", gap: "22px", maxWidth: "640px" }}>
                          <span style={{ fontSize: "26px", fontWeight: "700", letterSpacing: "-0.03em" }}>Rezervo një termin</span>
                          {on($v.notBooked) && (
                            <>
                              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                                <span style={{ fontSize: "13px", fontWeight: "600", color: "#5B6B6A" }}>1 · Shërbimi</span>
                                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                                  {($v.bSvc ?? []).map((s: any, s$i: number) => (
                                    <Fragment key={s$i}>
                                      <button type="button" className="vb" aria-pressed={s.on} onClick={s.pick}>
                                        {s.l}
                                      </button>
                                    </Fragment>
                                  ))}
                                </div>
                              </div>{" "}
                              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                                <span style={{ fontSize: "13px", fontWeight: "600", color: "#5B6B6A" }}>2 · Dita</span>
                                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                                  {($v.bDays ?? []).map((d: any, d$i: number) => (
                                    <Fragment key={d$i}>
                                      <button type="button" className="vb" aria-pressed={d.on} onClick={d.pick}>
                                        {d.l}
                                      </button>
                                    </Fragment>
                                  ))}
                                </div>
                              </div>{" "}
                              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                                <span style={{ fontSize: "13px", fontWeight: "600", color: "#5B6B6A" }}>3 · Ora</span>
                                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: "6px" }}>
                                  {($v.bSlots ?? []).map((s: any, s$i: number) => (
                                    <Fragment key={s$i}>
                                      <button type="button" className="vb" aria-pressed={s.on} aria-disabled={s.offA} onClick={s.pick}>
                                        {s.l}
                                      </button>
                                    </Fragment>
                                  ))}
                                </div>
                              </div>{" "}
                              <button
                                type="button"
                                className="vb go"
                                aria-pressed="true"
                                aria-disabled={$v.noSlot}
                                onClick={$v.book}
                                style={{ height: "44px", fontSize: "14px" }}
                              >
                                {$v.bLabel}
                              </button>
                            </>
                          )}
                          {on($v.booked) && (
                            <>
                              <div
                                style={{
                                  padding: "22px",
                                  borderRadius: "14px",
                                  background: "#E6F2F0",
                                  display: "flex",
                                  flexDirection: "column",
                                  gap: "8px",
                                }}
                              >
                                <span style={{ fontSize: "18px", fontWeight: "700" }}>U rezervua ✓</span>
                                <span style={{ fontSize: "14px", color: "#2F4443" }}>{$v.bSummary}</span>
                                <span style={{ fontSize: "13px", color: "#5B6B6A" }}>
                                  Konfirmimi dhe kujtuesi 24 orë para vijnë me SMS. Demo: asgjë nuk u dërgua.
                                </span>
                                <button
                                  type="button"
                                  className="vb"
                                  onClick={$v.rebook}
                                  style={{ alignSelf: "flex-start", marginTop: "6px" }}
                                >
                                  Rezervo sërish
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      </>
                    )}
                    {on($v.pg.prices) && (
                      <>
                        <div style={{ padding: `${$v.v.pad}`, display: "flex", flexDirection: "column", gap: "16px" }}>
                          <span style={{ fontSize: "26px", fontWeight: "700", letterSpacing: "-0.03em" }}>Çmimet</span>{" "}
                          <span style={{ fontSize: "14px", color: "#5B6B6A" }}>
                            Çmime të plota, me TVSH. Çmimi final konfirmohet pas kontrollit.
                          </span>{" "}
                          <div style={{ display: "flex", flexDirection: "column" }}>
                            {($v.priceList ?? []).map((r: any, r$i: number) => (
                              <Fragment key={r$i}>
                                <div
                                  style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    gap: "12px",
                                    padding: "13px 0",
                                    borderTop: "1px solid #EFF1F3",
                                    fontSize: "14px",
                                  }}
                                >
                                  <span style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
                                    <span style={{ fontWeight: "600" }}>{r.n}</span>
                                    <span style={{ fontSize: "12px", color: "#8A9998" }}>{r.t}</span>
                                  </span>
                                  <span style={{ fontWeight: "600", color: "#0F766E", whiteSpace: "nowrap" }}>{r.p}</span>
                                </div>
                              </Fragment>
                            ))}
                          </div>
                        </div>
                      </>
                    )}
                    {on($v.pg.chat) && (
                      <>
                        <div
                          style={{
                            padding: `${$v.v.pad}`,
                            display: "flex",
                            flexDirection: "column",
                            gap: "10px",
                            background: "#F6F8F8",
                            minHeight: "100%",
                          }}
                        >
                          <span style={{ alignSelf: "center", fontSize: "11px", color: "#8A9998" }}>Sot · 22:14</span>
                          {($v.chat ?? []).map((m: any, m$i: number) => (
                            <Fragment key={m$i}>
                              <div
                                style={{
                                  alignSelf: `${m.al}`,
                                  maxWidth: "78%",
                                  padding: "10px 13px",
                                  borderRadius: `${m.br}`,
                                  background: `${m.bg}`,
                                  color: `${m.fg}`,
                                  boxShadow: `${m.sh}`,
                                  fontSize: "13.5px",
                                  lineHeight: "1.45",
                                }}
                              >
                                {m.t}
                              </div>
                            </Fragment>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>{" "}
              <span className="xs" style={{ textAlign: "center", color: "#4B6B68" }}>
                Koncept interaktiv. Provoni rezervimin dhe ndërroni pajisjen. Emrat dhe çmimet e klinikës janë shembuj.
              </span>
            </div>
          </section>{" "}
          <section className="sec">
            <div className="two" style={{ display: "grid", gridTemplateColumns: "360px minmax(0, 1fr)", gap: "56px", alignItems: "start" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <span className="tag" style={{ alignSelf: "flex-start" }}>
                  Problemi
                </span>{" "}
                <h2 className="h2" style={{ fontSize: "40px" }}>
                  {"Para dhe pas. "}
                  <span className="g">Në një shikim.</span>
                </h2>{" "}
                <p className="p">
                  Situata tipike që gjejmë te klinikat në Kosovë, dhe çfarë ndryshon me një faqe të ndërtuar për pacientët.
                </p>{" "}
                <div className="seg" role="group" aria-label="Para ose pas" style={{ alignSelf: "flex-start", marginTop: "6px" }}>
                  {($v.baTabs ?? []).map((b: any, b$i: number) => (
                    <Fragment key={b$i}>
                      <button type="button" aria-pressed={b.on} onClick={b.pick}>
                        {b.l}
                      </button>
                    </Fragment>
                  ))}
                </div>
              </div>{" "}
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {on($v.isBefore) && (
                  <>
                    <div style={{ borderRadius: "14px", background: "#F4F5F7", padding: "24px 24px 0", display: "flex" }}>
                      <div
                        className="sheet"
                        style={{
                          flex: "1",
                          borderRadius: "10px 10px 0 0",
                          padding: "18px 22px 30px",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: "10px",
                          textAlign: "center",
                          minHeight: "260px",
                        }}
                      >
                        <span
                          style={{
                            width: "100%",
                            height: "54px",
                            borderRadius: "4px",
                            background: "repeating-linear-gradient(45deg, #DDE3EA, #DDE3EA 8px, #E9EDF2 8px, #E9EDF2 16px)",
                          }}
                        />{" "}
                        <span style={{ fontSize: "18px", fontWeight: "700", color: "#1D4ED8" }}>MIRË SE VINI NË FAQEN TONË ZYRTARE</span>{" "}
                        <span style={{ fontSize: "11px", color: "#6B7280", maxWidth: "420px", lineHeight: "1.6" }}>
                          Klinika jonë ofron shërbime të ndryshme stomatologjike me staf profesional dhe pajisje moderne. Për më shumë
                          informata na kontaktoni.
                        </span>{" "}
                        <span style={{ fontSize: "22px", fontWeight: "700", color: "#111318" }}>Tel: 038 ··· ···</span>{" "}
                        <span style={{ fontSize: "11px", color: "#1D4ED8", textDecoration: "underline" }}>
                          Galeria · Rreth nesh · Lajme 2019
                        </span>
                      </div>
                    </div>{" "}
                    <div className="rule" style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}>
                      {($v.before ?? []).map((x: any, x$i: number) => (
                        <Fragment key={x$i}>
                          <div style={{ padding: "16px 18px" }}>
                            <span className="ck no">{x.t}</span>
                          </div>
                        </Fragment>
                      ))}
                    </div>
                  </>
                )}
                {on($v.isAfter) && (
                  <>
                    <div style={{ borderRadius: "14px", background: "#E6F2F0", padding: "24px 24px 0", display: "flex" }}>
                      <div
                        className="sheet"
                        style={{
                          flex: "1",
                          borderRadius: "10px 10px 0 0",
                          padding: "26px 28px 30px",
                          display: "grid",
                          gridTemplateColumns: "1.2fr 1fr",
                          gap: "20px",
                          minHeight: "260px",
                          color: "#1F2A2A",
                        }}
                      >
                        <div style={{ display: "flex", flexDirection: "column", gap: "10px", justifyContent: "center" }}>
                          <span style={{ fontSize: "26px", fontWeight: "700", lineHeight: "1.04", letterSpacing: "-0.03em" }}>
                            Buzëqeshje e shëndetshme, pa pritje.
                          </span>
                          <span style={{ fontSize: "12px", color: "#5B6B6A", lineHeight: "1.5" }}>
                            Rezervoni online brenda 30 sekondash.
                          </span>
                          <span
                            style={{
                              alignSelf: "flex-start",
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
                        </div>{" "}
                        <div style={{ borderRadius: "10px", background: "linear-gradient(160deg, #0F766E 0%, #5EB8AA 100%)" }} />
                      </div>
                    </div>{" "}
                    <div className="rule" style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}>
                      {($v.after ?? []).map((x: any, x$i: number) => (
                        <Fragment key={x$i}>
                          <div style={{ padding: "16px 18px" }}>
                            <span className="ck">{x.t}</span>
                          </div>
                        </Fragment>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </section>{" "}
          <section className="sec">
            <div style={{ display: "flex", flexDirection: "column", gap: "14px", maxWidth: "660px", marginBottom: "44px" }}>
              <span className="tag" style={{ alignSelf: "flex-start" }}>
                Vendimet
              </span>{" "}
              <h2 className="h2">
                {"Tre vendime "}
                <span className="g">që bëjnë diferencën.</span>
              </h2>
            </div>{" "}
            <div className="rule two" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
              {($v.decisions ?? []).map((d: any, d$i: number) => (
                <Fragment key={d$i}>
                  <div style={{ padding: "30px 26px", display: "flex", flexDirection: "column", gap: "12px" }}>
                    <span style={{ fontSize: "13px", fontWeight: "600", color: "#2458B3" }}>{d.n}</span>
                    <span style={{ fontSize: "19px", fontWeight: "600", letterSpacing: "-0.015em" }}>{d.h}</span>
                    <span className="sm">{d.p}</span>
                  </div>
                </Fragment>
              ))}
            </div>
          </section>{" "}
          <section className="sec">
            <div style={{ display: "flex", flexDirection: "column", gap: "14px", maxWidth: "660px", marginBottom: "44px" }}>
              <span className="tag" style={{ alignSelf: "flex-start" }}>
                Procesi
              </span>{" "}
              <h2 className="h2">
                {"Nga mesazhi i parë te lansimi "}
                <span className="g">për 14 ditë pune.</span>
              </h2>
            </div>{" "}
            <div className="tl">
              {($v.tl ?? []).map((t: any, t$i: number) => (
                <Fragment key={t$i}>
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px", padding: "0 18px 0 0" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0" }}>
                      <span
                        style={{
                          flex: "none",
                          width: "12px",
                          height: "12px",
                          borderRadius: "50%",
                          background: `${t.dot}`,
                          boxShadow: `0 0 0 4px ${t.ring}`,
                        }}
                      />
                      <span style={{ flex: "1", height: "1px", background: "#E6E8EC", marginLeft: "8px" }} />
                    </div>
                    <span className="xs" style={{ fontWeight: "600", color: "#2458B3", marginTop: "8px" }}>
                      {t.d}
                    </span>
                    <span style={{ fontSize: "16px", fontWeight: "600", letterSpacing: "-0.01em" }}>{t.h}</span>
                    <span className="sm">{t.p}</span>
                  </div>
                </Fragment>
              ))}
            </div>
          </section>{" "}
          <section className="sec" style={{ background: "#07122A", color: "#FFFFFF", borderTopColor: "#1A2640" }}>
            <div className="two" style={{ display: "grid", gridTemplateColumns: "380px minmax(0, 1fr)", gap: "56px", alignItems: "start" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <span className="tag" style={{ alignSelf: "flex-start", background: "rgba(120,155,255,.14)", color: "#A9C1FF" }}>
                  Synimet
                </span>{" "}
                <h2 className="h2" style={{ fontSize: "40px" }}>
                  {"Çfarë do të matnim "}
                  <span style={{ color: "#7D8AA6" }}>pas 90 ditësh.</span>
                </h2>{" "}
                <p style={{ margin: "0", fontSize: "15px", lineHeight: "1.65", color: "#9AA6BF" }}>
                  Ky është koncept. Shifrat janë synimet që vendosim me klientin në fillim, jo rezultate të matura.
                </p>
              </div>{" "}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                  gap: "1px",
                  background: "#1A2640",
                  border: "1px solid #1A2640",
                  borderRadius: "14px",
                  overflow: "hidden",
                }}
              >
                {($v.goals ?? []).map((g: any, g$i: number) => (
                  <Fragment key={g$i}>
                    <div
                      style={{
                        background: "#07122A",
                        padding: "28px",
                        display: "flex",
                        flexDirection: "column",
                        gap: "8px",
                        boxShadow: "inset 2px 0 0 #386BE5",
                      }}
                    >
                      <span style={{ fontSize: "40px", lineHeight: "1", fontWeight: "600", letterSpacing: "-0.04em" }}>{g.v}</span>
                      <span style={{ fontSize: "15px", fontWeight: "600" }}>{g.h}</span>
                      <span style={{ fontSize: "14px", lineHeight: "1.55", color: "#9AA6BF" }}>{g.p}</span>
                    </div>
                  </Fragment>
                ))}
              </div>
            </div>
          </section>{" "}
          <section
            className="sec"
            style={{ display: "flex", flexWrap: "wrap", gap: "24px", justifyContent: "space-between", alignItems: "center" }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", maxWidth: "620px" }}>
              <span className="h2" style={{ fontSize: "36px" }}>
                {"Keni klinikë ose sallon? "}
                <span className="g">Ju tregojmë si do dukej e juaja.</span>
              </span>
            </div>{" "}
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <A className="btn lg" href="/kontakt">
                Kërko auditim falas
              </A>
              <A className="btn w lg" href="/punet">
                Shiko konceptet e tjera
              </A>
            </div>
          </section>
        </main>{" "}
        <SiteFooter band="no" />
      </div>
    </div>
  );
}
