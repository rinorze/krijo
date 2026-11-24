// @ts-nocheck
"use client";
/* eslint-disable */
// Generated from docs/design-canvas/Journal.dc.html, then edited by hand where the page talks to the API.
import { Fragment } from "react";
import { A, DCLogic, on, useDC } from "./runtime";
import { api, honeypot } from "@/lib/api";
import { HeroTitle, useCopy } from "@/components/SiteProvider";
import SiteNav from "./SiteNav";
import SiteFooter from "./SiteFooter";
import "./Journal.css";

export class Logic extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { q: "", cat: "all", joined: false, busy: false, err: "" };
  }
  renderVals() {
    const st = this.state;
    const C = { web: "Uebsajte", seo: "Google dhe SEO", ai: "AI", soc: "Rrjete sociale", price: "Çmime" };
    const COL = {
      web: ["#F4F5F7", "#0B2A5C"],
      seo: ["#F4F5F7", "#0B2A5C"],
      ai: ["#F4F5F7", "#0B2A5C"],
      soc: ["#F4F5F7", "#0B2A5C"],
      price: ["#F4F5F7", "#0B2A5C"],
    };
    const P = [
      [
        "seo",
        "Google Business: 10 minuta që ju sjellin klientë",
        "Profili falas që shfaqet në Maps. Si ta plotësoni që të dilni para konkurrencës.",
        5,
        "5 nëntor 2026",
        "G",
      ],
      [
        "ai",
        "A ia vlen një chatbot për një klinikë të vogël?",
        "Llogaritje e thjeshtë me numrin e mesazheve, kohën e recepsionit dhe mungesat.",
        6,
        "29 tetor 2026",
        "AI",
      ],
      [
        "soc",
        "Instagram apo uebfaqe? Pse ju duhen të dyja",
        "Instagram sjell vëmendje, faqja e kthen në klient. Si lidhen të dyja.",
        4,
        "22 tetor 2026",
        "@",
      ],
      [
        "web",
        "7 gabime që e bëjnë faqen tuaj të ngadaltë",
        "Fotot e mëdha, shtojcat e tepërta dhe hosting-u i lirë. Si t’i rregulloni sot.",
        6,
        "15 tetor 2026",
        "7",
      ],
      [
        "web",
        "Si të shkruani një faqe “Rreth nesh” që lexohet",
        "Më pak “staf profesional”, më shumë njerëz dhe arsye pse t’ju zgjedhin.",
        5,
        "8 tetor 2026",
        "Aa",
      ],
      [
        "ai",
        "Rezervime online: si t’i ulni mungesat në termine",
        "Kujtuesit me SMS, kapari dhe anulimi me një klik. Çfarë funksionon realisht.",
        5,
        "1 tetor 2026",
        "✓",
      ],
      [
        "seo",
        "Fjalët që kërkojnë klientët tuaj në Prishtinë",
        "Si të gjeni çfarë shkruajnë njerëzit në Google, falas, për 15 minuta.",
        7,
        "24 shtator 2026",
        "#",
      ],
      [
        "web",
        "Domain .com, .al apo .mk? Çfarë të zgjidhni",
        "Kur ia vlen domain-i lokal, kur jo, dhe sa kushton secili në vit.",
        4,
        "17 shtator 2026",
        ".al",
      ],
      [
        "price",
        "Çmimet në faqe: t’i shfaqni apo jo?",
        "Pse çmimet e qarta sjellin më shumë kontakte, edhe kur jeni më të shtrenjtë.",
        5,
        "10 shtator 2026",
        "%",
      ],
    // These articles are planned but not written yet, so they show as "coming soon" without links or dates.
    ].map(([k, t, x, min, date, g]) => ({ k, t, x, min, date: "Së shpejti", g, cat: C[k], bg: COL[k][0], fg: COL[k][1] }));
    const all = P.concat([{ k: "price", t: "Sa kushton një uebsajt në Kosovë në 2026?", x: "", feat: true }]);
    const q = st.q.trim().toLowerCase();
    const posts = P.filter((p) => (st.cat === "all" || p.k === st.cat) && (!q || (p.t + " " + p.x).toLowerCase().includes(q)));
    return {
      q: st.q,
      setQ: (e) => this.setState({ q: e.target.value }),
      clear: () => this.setState({ q: "", cat: "all" }),
      cats: ["all", "web", "seo", "ai", "soc", "price"].map((k) => ({
        l: k === "all" ? "Të gjitha" : C[k],
        n: k === "all" ? all.length : all.filter((p) => p.k === k).length,
        on: st.cat === k ? "true" : "false",
        pick: () => this.setState({ cat: k }),
      })),
      showFeat: !q && (st.cat === "all" || st.cat === "price"),
      posts,
      hasPosts: posts.length > 0,
      noPosts: posts.length === 0,
      listTitle: q ? "Rezultatet për “" + st.q.trim() + "”" : st.cat === "all" ? "Të gjithë artikujt" : C[st.cat],
      countLabel: posts.length === 1 ? "1 artikull" : posts.length + " artikuj",
      notJoined: !st.joined,
      joined: st.joined,
      busy: st.busy,
      err: st.err,
      join: async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const email = form.querySelector('input[type="email"]').value.trim();
        if (!email || this.state.busy) return;
        this.setState({ busy: true, err: "" });
        try {
          await api("/api/public/newsletter", { body: { email, source: "blog", hp: honeypot(form) } });
          this.setState({ joined: true, busy: false });
        } catch (err) {
          this.setState({ busy: false, err: err.message });
        }
      },
    };
  }
}

export default function Journal(props: any) {
  const $v: any = useDC(Logic, props);
  const { t, ed } = useCopy("journal");
  return (
    <div className="pg-journal" style={{ display: "contents" }}>
      <div className="k">
        <SiteNav current="journal" />{" "}
        <main id="main" className="wrap">
          <section
            style={{
              padding: "88px var(--gutter) 48px",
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
              <span style={{ color: "#111318" }}>Blogu</span>
            </nav>{" "}
            <h1 className="h1" style={{ maxWidth: "940px" }}>
{ed("h") ? (<HeroTitle text={t("h")} />) : (<>Blogu.
              <br />
              <span className="g">Udhëzime të thjeshta për biznese.</span></>)}
</h1>{" "}
            <p className="lead" style={{ maxWidth: "580px" }}>{t("sub")}</p>{" "}
            <label className="srch">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-4-4" />
              </svg>
              <input
                type="search"
                value={$v.q ?? ""}
                onChange={$v.setQ}
                placeholder="Kërko artikuj, p.sh. “Google”"
                aria-label="Kërko në blog"
              />
            </label>{" "}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", justifyContent: "center" }} role="group" aria-label="Kategoritë">
              {($v.cats ?? []).map((c: any, c$i: number) => (
                <Fragment key={c$i}>
                  <button type="button" className="chip" aria-pressed={c.on} onClick={c.pick}>
                    {c.l} <span>{c.n}</span>
                  </button>
                </Fragment>
              ))}
            </div>
          </section>
          {on($v.showFeat) && (
            <>
              <section style={{ padding: "0 var(--gutter) 72px" }}>
                <A
                  href="/blog/sa-kushton-nje-uebsajt"
                  className="card hov two"
                  style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.2fr) minmax(0, 1fr)", overflow: "hidden" }}
                >
                  <div
                    style={{
                      minHeight: "360px",
                      background: "radial-gradient(70% 90% at 50% 100%, #D6E0FA 0%, #EEF2FD 45%, #F7F8FC 75%)",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      alignItems: "center",
                      gap: "14px",
                      padding: "40px",
                    }}
                  >
                    <span
                      style={{ fontSize: "13px", fontWeight: "600", color: "#2458B3", letterSpacing: ".04em", textTransform: "uppercase" }}
                    >
                      Kosovë · 2026
                    </span>{" "}
                    <span
                      style={{
                        fontSize: "clamp(48px, 6vw, 84px)",
                        lineHeight: "1",
                        fontWeight: "600",
                        letterSpacing: "-0.05em",
                        color: "#0B2A5C",
                      }}
                    >
                      €390–2.500
                    </span>{" "}
                    <span
                      className="sheet"
                      style={{ display: "flex", gap: "18px", padding: "12px 16px", fontSize: "12px", color: "#4A5059" }}
                    >
                      <span>
                        <b style={{ color: "#111318" }}>Start</b>
                        {" €390"}
                      </span>
                      <span>
                        <b style={{ color: "#111318" }}>Biznes</b>
                        {" €790"}
                      </span>
                      <span>
                        <b style={{ color: "#111318" }}>Dyqan</b>
                        {" €1.490"}
                      </span>
                    </span>
                  </div>{" "}
                  <div style={{ padding: "40px", display: "flex", flexDirection: "column", gap: "14px", justifyContent: "center" }}>
                    <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                      <span className="tag">I zgjedhur</span>
                      <span className="xs">Çmime · 8 min lexim</span>
                    </div>{" "}
                    <span className="h2 post-t" style={{ fontSize: "34px" }}>
                      Sa kushton një uebsajt në Kosovë në 2026?
                    </span>{" "}
                    <span className="p">
                      Çfarë përcakton çmimin, cilat kosto harrohen dhe si t’i krahasoni ofertat pa u mashtruar nga numri i parë.
                    </span>{" "}
                    <span style={{ display: "flex", alignItems: "center", gap: "10px", marginTop: "6px" }}>
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: "30px",
                          height: "30px",
                          borderRadius: "50%",
                          background: "#E6E8EC",
                          color: "#6E7580",
                          fontSize: "11px",
                          fontWeight: "600",
                        }}
                      >
                        KS
                      </span>
                      <span className="sm">Krijo Studio · 19 nëntor 2026</span>
                    </span>
                  </div>
                </A>
              </section>
            </>
          )}
          <section style={{ padding: "0 var(--gutter) 112px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "28px" }}>
              <span style={{ fontSize: "15px", fontWeight: "600" }}>{$v.listTitle}</span>
              <span className="xs">{$v.countLabel}</span>
            </div>
            {on($v.hasPosts) && (
              <>
                <div className="jgrid">
                  {($v.posts ?? []).map((p: any, p$i: number) => (
                    <Fragment key={p$i}>
                      <div className="post soon">
                        <div className="cover" style={{ background: `${p.bg}` }}>
                          <span style={{ fontSize: "12px", fontWeight: "600", color: `${p.fg}`, opacity: ".8" }}>{p.cat}</span>
                          <span
                            style={{ fontSize: "72px", lineHeight: ".8", fontWeight: "600", letterSpacing: "-0.05em", color: `${p.fg}` }}
                          >
                            {p.g}
                          </span>
                        </div>{" "}
                        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                          <span className="xs">
                            {p.cat}
                            {" · "}
                            {p.date}
                          </span>{" "}
                          <span
                            className="post-t"
                            style={{ fontSize: "19px", lineHeight: "1.3", fontWeight: "600", letterSpacing: "-0.015em" }}
                          >
                            {p.t}
                          </span>{" "}
                          <span className="sm">{p.x}</span>
                        </div>
                      </div>
                    </Fragment>
                  ))}
                </div>
              </>
            )}
            {on($v.noPosts) && (
              <>
                <div
                  style={{
                    padding: "64px 24px",
                    borderRadius: "14px",
                    background: "#FAFAFB",
                    boxShadow: "inset 0 0 0 1px #E6E8EC",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "12px",
                    textAlign: "center",
                  }}
                >
                  <span style={{ fontSize: "17px", fontWeight: "600" }}>Asnjë artikull për “{$v.q}”</span>
                  <span className="sm">Provoni një fjalë tjetër, ose na shkruani pyetjen. Mund të bëhet artikulli i radhës.</span>
                  <button type="button" className="btn w" onClick={$v.clear}>
                    Pastro kërkimin
                  </button>
                </div>
              </>
            )}
          </section>{" "}
          <section className="sec" style={{ background: "#F4F5F7" }}>
            <div
              className="two"
              style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)", gap: "48px", alignItems: "center" }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <h2 className="h2" style={{ fontSize: "40px" }}>
                  {"Një email në muaj. "}
                  <span className="g">Asgjë tjetër.</span>
                </h2>
                <p className="p">Artikulli i ri, një këshillë që mund ta zbatoni brenda 10 minutave dhe asnjë reklamë.</p>
              </div>{" "}
              <div>
                {on($v.notJoined) && (
                  <>
                    <form onSubmit={$v.join} style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      <input className="hp-field" type="text" name="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                      <input
                        className="fld"
                        type="email"
                        required
                        placeholder="Emaili juaj"
                        aria-label="Emaili për buletinin"
                        style={{ flex: "1", minWidth: "220px" }}
                      />
                      <button type="submit" className="btn" style={{ height: "44px" }} disabled={$v.busy}>
                        Abonohu
                      </button>
                    </form>{" "}
                    {on($v.err) && (
                      <span role="alert" className="form-msg err" style={{ display: "block", marginTop: "8px" }}>
                        {$v.err}
                      </span>
                    )}
                    <span className="xs" style={{ display: "block", marginTop: "10px" }}>
                      Çabonoheni me një klik. Emaili përdoret vetëm për këtë.
                    </span>
                  </>
                )}
                {on($v.joined) && (
                  <>
                    <div
                      style={{
                        padding: "16px 18px",
                        borderRadius: "10px",
                        background: "#FFFFFF",
                        boxShadow: "inset 0 0 0 1px #E6E8EC",
                        fontSize: "14px",
                      }}
                    >
                      <b style={{ color: "#1F9D61" }}>Faleminderit!</b>
                      {" Artikujt e rinj do t’ju vijnë me email."}
                    </div>
                  </>
                )}
              </div>
            </div>
          </section>
        </main>{" "}
        <SiteFooter band="no" />
      </div>
    </div>
  );
}
