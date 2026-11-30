// @ts-nocheck
"use client";
 
// Generated from docs/design-canvas/Pricing.dc.html, then edited by hand where the page talks to the API.
import Arrow from "@/components/Arrow";
import { Fragment } from "react";
import { A, DCLogic, on, useDC } from "./runtime";
import { api, honeypot } from "@/lib/api";
import { HeroTitle, useCopy, useSite } from "@/components/SiteProvider";
import SiteNav from "./SiteNav";
import SiteFooter from "./SiteFooter";
import { PR, eur } from "@/content/prices";
import "./Pricing.css";

export class Logic extends DCLogic {
  constructor(props) {
    super(props);
    this.state = {
      cur: "EUR",
      offer: false,
      type: "biz",
      pages: 10,
      langs: 2,
      on: {},
      rush: false,
      sent: false,
      ask: false,
      busy: false,
      err: "",
      c: { name: "", email: "", phone: "", biz: "" },
    };
  }
  renderVals() {
    const st = this.state;
    const rate = { EUR: 1, ALL: 98, MKD: 61.5, ...(this.props.site?.fx || {}) };
    const so = this.props.site?.offer || { on: false, pct: 20, total: 10, left: 0 };
    const offerLive = !!so.on && so.left > 0;
    const pct = so.pct || 20;
    if (!offerLive && st.offer) st.offer = false;
    const fmt = (eur) => {
      let v = eur * rate[st.cur];
      if (st.cur === "ALL") {
        const s = eur >= 100 ? 500 : 100;
        v = Math.round(v / s) * s;
      } else if (st.cur === "MKD") {
        const s = eur >= 100 ? 100 : 10;
        v = Math.round(v / s) * s;
      } else v = Math.round(v);
      const n = v.toLocaleString("de-DE");
      return st.cur === "EUR" ? "€" + n : st.cur === "ALL" ? n + " L" : n + " ден";
    };
    const disc = (p) => (st.offer ? Math.round((p * (100 - pct)) / 100) : p);
    const F = (arr) => arr.map((t) => ({ t }));

    const plans = [
      {
        k: "Start", // the plan as /kontakt reads it, the same in every language
        n: "Start",
        d: "Prezencë e pastër online për bizneset e vogla, shpejt.",
        p: PR.web.start.eur,
        note: "Pagesë një herë · gati për rreth 7 ditë",
        cta: "Zgjidh Start",
        f: F([
          "Deri në 5 faqe",
          "Model i përshtatur me ngjyrat tuaja",
          "Formular, WhatsApp dhe hartë",
          "SEO bazë dhe Google Business",
          "Ndihmë me domain dhe hosting",
          "30 ditë mbështetje pas lansimit",
        ]),
      },
      {
        k: "Biznes",
        n: "Biznes",
        d: "Për bizneset që duan të marrin klientë nga uebfaqja.",
        p: PR.web.biznes.eur,
        hot: true,
        note: "Mirëmbajtje opsionale nga " + fmt(PR.care.baza) + " / muaj",
        cta: "Zgjidh Biznes",
        f: F([
          "Deri në 10 faqe, 2 gjuhë",
          "Dizajn unik për biznesin tuaj",
          "Panel për të ndryshuar tekstet dhe fotot",
          "Formular i avancuar me njoftime",
          "Analytics dhe raport mujor",
          "60 ditë mbështetje pas lansimit",
        ]),
      },
      {
        k: "Dyqan",
        n: "Dyqan",
        d: "Shitje online me pagesa, porosi dhe dërgesa.",
        p: PR.web.dyqan.eur,
        note: "Pagesë një herë · gati për rreth 21 ditë",
        cta: "Zgjidh Dyqan",
        f: F([
          "Deri në 50 produkte të ngarkuara",
          "Pagesë me kartë dhe para në dorë",
          "Porosi, stok dhe dërgesa sipas qytetit",
          "Email automatik për çdo porosi",
          "Panel dhe udhëzues me video",
          "90 ditë mbështetje pas lansimit",
        ]),
      },
      {
        k: "Me porosi",
        n: "Me porosi",
        d: "Portale, sisteme rezervimi dhe projekte më të mëdha.",
        p: PR.web.custom.fromEur,
        from: true,
        note: "Ofertë fikse me shkrim, pas disa pyetjeve me mesazh",
        cta: "Kërko ofertë",
        f: F([
          "Portal, platformë ose aplikacion ueb",
          "Llogari përdoruesish dhe role",
          "Integrime me POS, ERP ose API",
          "Prototip UX para zhvillimit",
          "Rezervime dhe AI chatbot të përfshira",
          "Marrëveshje mirëmbajtjeje",
        ]),
      },
    ].map((x) => ({
      ...x,
      hot: !!x.hot,
      from: !!x.from,
      price: fmt(disc(x.p)),
      old: fmt(x.p),
      showOld: st.offer,
      bg: x.hot ? "#F5F8FF" : "#FFFFFF",
      edge: x.hot ? "#CFD9F8" : "#E6E8EC",
      btnc: x.hot ? "btn" : "btn w",
      href: "/kontakt?paketa=" + encodeURIComponent(x.k),
    }));

    const T = {
      start: ["Start", PR.web.start.eur, PR.web.start.pages, PR.web.start.days, PR.web.start.langs, "5 faqe · 1 gjuhë"],
      biz: ["Biznes", PR.web.biznes.eur, PR.web.biznes.pages, PR.web.biznes.days, PR.web.biznes.langs, "10 faqe · 2 gjuhë"],
      shop: ["Dyqan online", PR.web.dyqan.eur, PR.web.dyqan.pages, PR.web.dyqan.days, PR.web.dyqan.langs, "50 produkte · 2 gjuhë"],
      redo: ["Ridizajn", PR.web.redesign.eur, PR.web.redesign.pages, PR.web.redesign.days, PR.web.redesign.langs, "Faqja ekzistuese, e re"],
    };
    const [tn, base, incl, d0, inclL] = T[st.type];
    const pages = st.pages;
    const xp = Math.max(0, pages - incl);
    const xl = Math.max(0, st.langs - inclL);
    let one = base,
      mo = 0,
      days = d0;
    const lines = [{ l: tn + " · " + incl + " faqe", t: fmt(base), c: "#111318" }];
    if (xp) {
      lines.push({ l: xp + " faqe shtesë × " + fmt(PR.addons.page), t: fmt(xp * PR.addons.page), c: "#111318" });
      one += xp * PR.addons.page;
      days += Math.ceil(xp / 4);
    }
    if (xl) {
      lines.push({ l: xl + " gjuhë shtesë × " + fmt(PR.addons.lang), t: fmt(xl * PR.addons.lang), c: "#111318" });
      one += xl * PR.addons.lang;
      days += 2 * xl;
    }

    const O = [
      ["book", "Rezervime online", "Kalendar, konfirmim me email dhe kujtues", PR.addons.booking, 0, 2],
      ["blog", "Blog dhe lajme", "Shkruani vetë nga paneli", PR.addons.blog, 0, 1],
      ["ai", "AI chatbot", "Paketa Start: përgjigjet 24/7 në shqip dhe anglisht", PR.ai.start.eur, PR.ai.start.monthly, 3],
      ["copy", "Shkrim teksti", fmt(PR.addons.copyPerPage) + " për faqe, pas një pyetësori të shkurtër", pages * PR.addons.copyPerPage, 0, 0],
      ["photo", "Fotografi profesionale", "Gjysmë dite në lokalin tuaj", PR.addons.photo, 0, 1],
      ["logo", "Logo", "2 koncepte dhe 2 raunde ndryshimesh", PR.brand.logo, 0, 3],
      ["care", "Mirëmbajtje Standard", "Hosting, kopje rezervë ditore, 2 orë ndryshime dhe raport çdo muaj", 0, PR.care.standard, 0],
    ];
    const opts = O.map(([k, n, d, a, m, dd]) => {
      const on = !!st.on[k];
      if (on) {
        if (a) {
          lines.push({ l: n, t: fmt(a), c: "#111318" });
          one += a;
        }
        if (m) {
          mo += m;
        }
        days += dd;
      }
      const p = a && m ? fmt(a) + " + " + fmt(m) + "/muaj" : m ? fmt(m) + "/muaj" : fmt(a);
      return { n, d, p, on: on ? "true" : "false", tog: () => this.setState((s) => ({ on: { ...s.on, [k]: !s.on[k] } })) };
    });
    if (st.rush) {
      const r = Math.round(one * 0.3);
      lines.push({ l: "Afat i shpejtë +30%", t: "+" + fmt(r), c: "#B7791F" });
      one += r;
      days = Math.ceil(days / 2);
    }
    if (st.offer) {
      const o = Math.round((one * pct) / 100);
      lines.push({ l: `Oferta e themelimit −${pct}%`, t: "−" + fmt(o), c: "#1F9D61" });
      one -= o;
    }

    const Y = { t: "✓", c: "#2458B3", w: 700 };
    const N = { t: "—", c: "#C4C9D0", w: 400 };
    const cell = (v) => (v === "y" ? Y : v === "n" ? N : { t: v, c: "#2A2E35", w: 500 });
    const R = (l, a, b, c, d) => ({ l, a: cell(a), b: cell(b), c: cell(c), d: cell(d) });

    return {
      curs: ["EUR", "ALL", "MKD"].map((k) => ({ l: k, on: st.cur === k ? "true" : "false", pick: () => this.setState({ cur: k }) })),
      cur: st.cur,
      offerOn: st.offer ? "true" : "false",
      offerLive,
      offerPct: `−${pct}%`,
      toggleOffer: () => this.setState((s) => ({ offer: !s.offer })),
      plans,
      trust: [
        {
          h: "Pa kontratë vjetore",
          p: "Paguani projektin një herë. Mirëmbajtja është opsionale dhe ndalet kur të doni.",
          i: "M5 12l5 5L19 7",
        },
        {
          h: "Gjithçka është e juaja",
          p: "Kodi, domain-i, përmbajtja dhe llogaritë regjistrohen në emrin tuaj.",
          i: "M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z",
        },
        {
          h: "Marrëveshje me shkrim",
          p: "Çmimi, afati dhe çfarë përfshihet shkruhen para se të fillojmë. Pa kosto të fshehura.",
          i: "M7 3h10v18l-5-3-5 3zM10 8h4M10 12h4",
        },
      ],
      types: Object.keys(T).map((k) => ({
        n: T[k][0],
        p: fmt(disc(T[k][1])),
        d: T[k][5],
        on: st.type === k ? "true" : "false",
        pick: () => this.setState({ type: k, pages: T[k][2], langs: T[k][4] }),
      })),
      pages,
      pagesNote: xp ? incl + " faqe përfshihen · " + xp + " shtesë nga " + fmt(PR.addons.page) : incl + " faqe përfshihen në paketë",
      setPages: (e) => this.setState({ pages: Number(e.target.value) }),
      stepPages: (by) => this.setState((s) => ({ pages: Math.min(30, Math.max(1, s.pages + by)) })),
      langs: [1, 2, 3, 4].map((n) => ({
        n: n === 1 ? "1 gjuhë" : n + " gjuhë",
        p: n <= inclL ? "Përfshihet" : "+" + fmt((n - inclL) * PR.addons.lang),
        on: st.langs === n ? "true" : "false",
        pick: () => this.setState({ langs: n }),
      })),
      opts,
      rushOn: st.rush ? "true" : "false",
      toggleRush: () => this.setState((s) => ({ rush: !s.rush })),
      lines,
      total: fmt(one),
      hasMo: mo > 0,
      monthly: fmt(mo) + " / muaj",
      days,
      notSent: !st.sent && !st.ask,
      sent: st.sent,
      ask: st.ask && !st.sent,
      send: () => this.setState({ ask: true }),
      c: st.c,
      onC: Object.fromEntries(["name", "email", "phone", "biz"].map((k) => [k, (e) => {
            const v = e.target.value;
            this.setState((s) => ({ c: { ...s.c, [k]: v }, err: "" }));
          }])),
      busy: st.busy,
      err: st.err,
      submit: async (e) => {
        e.preventDefault();
        const c = this.state.c;
        if (this.state.busy) return;
        if (!c.name.trim()) return this.setState({ err: "Shkruani emrin tuaj." });
        if (!c.email.trim() && !c.phone.trim()) return this.setState({ err: "Na lini një email ose numrin tuaj në WhatsApp ose Viber." });
        this.setState({ busy: true, err: "" });
        const picked = O.filter(([k]) => st.on[k]).map(([, n]) => n);
        try {
          await api("/api/public/leads", {
            body: {
              kind: "estimate",
              name: c.name,
              business: c.biz,
              email: c.email.trim() || null,
              phone: c.phone,
              source_page: "cmimet",
              language: this.props.lang ?? "sq",
              services: [tn],
              estimate: {
                type: tn,
                pages,
                languages: st.langs,
                options: picked,
                rush: st.rush,
                founding_offer: st.offer,
                total_eur: one,
                monthly_eur: mo,
                days,
                currency: st.cur,
                shown_total: fmt(one),
              },
              hp: honeypot(e.currentTarget),
            },
          });
          this.setState({ sent: true, busy: false });
        } catch (err) {
          this.setState({ busy: false, err: err.message });
        }
      },
      pStart: fmt(disc(PR.web.start.eur)),
      pBiz: fmt(disc(PR.web.biznes.eur)),
      pShop: fmt(disc(PR.web.dyqan.eur)),
      pCustom: fmt(disc(PR.web.custom.fromEur)),
      cmp: [
        R("Faqe të përfshira", "5", "10", "20 + produktet", "Pa limit"),
        R("Dizajn unik, jo model", "n", "y", "y", "y"),
        R("Gjuhë të përfshira", "1", "2", "2", "Pa limit"),
        R("Formular, WhatsApp dhe hartë", "y", "y", "y", "y"),
        R("Panel për ndryshime", "n", "y", "y", "y"),
        R("SEO bazë dhe Google Business", "y", "y", "y", "y"),
        R("Analytics dhe raport mujor", "n", "y", "y", "y"),
        R("Dyqan, pagesa dhe porosi", "n", "n", "y", "y"),
        R("Rezervime online", "Shtesë", "Shtesë", "Shtesë", "y"),
        R("AI chatbot", "Shtesë", "Shtesë", "Shtesë", "y"),
        R("Afati tipik", "7 ditë", "14 ditë", "21 ditë", "Sipas planit"),
        R("Mbështetje pas lansimit", "30 ditë", "60 ditë", "90 ditë", "Me marrëveshje"),
      ],
      terms: [
        {
          l: "Pagesa",
          h: "50% në fillim, 50% para lansimit",
          p: "Gjysmën e dytë e paguani pasi ta keni miratuar versionin final. Mënyrën e pagesës e caktojmë bashkë, me shkrim, para se të fillojmë.",
        },
        { l: "TVSH", h: "Çmimet janë pa TVSH", p: "Nëse aplikohet TVSH, e shihni në ofertë para se ta pranoni." },
        {
          l: "Garancia",
          h: "Çmimi i pranuar është final",
          p: "Çdo punë jashtë marrëveshjes ofertohet veçmas dhe fillon vetëm pas miratimit tuaj.",
        },
      ],
      faq: [
        {
          q: "Pse nuk keni paketë " + fmt(99) + "?",
          a: "Me atë buxhet merrni zakonisht një model të gatshëm pa strategji, tekst apo SEO. Paketa Start është më e vogla që e bëjmë si duhet: faqe e shpejtë, e gatshme për Google dhe me rrugë të qarta për t’ju kontaktuar.",
        },
        {
          q: "Çfarë kosto vjetore ka pas lansimit?",
          a:
            "Domain-i kushton rreth " +
            fmt(15) +
            " në vit dhe hosting-u " +
            fmt(60) +
            "–" +
            fmt(120) +
            " në vit, sipas trafikut. I paguani direkt te ofruesi, në emrin tuaj. Mirëmbajtja jonë është opsionale.",
        },
        {
          q: "Si funksionon oferta e themelimit?",
          a: `${so.total} klientët e parë marrin ${pct}% zbritje në çdo paketë. Në këmbim kërkojmë vetëm lejen për ta treguar projektin në faqen tonë si rast studimi.`,
        },
        {
          q: "A mund të paguaj me këste?",
          a: "Jo. Pagesa ndahet në dy pjesë: 50% në fillim dhe 50% para lansimit, pasi ta keni miratuar versionin final.",
        },
        {
          q: "Sa kushtojnë ndryshimet pas lansimit?",
          a:
            "Ndryshimet e vogla brenda periudhës së mbështetjes janë falas. Më pas kushtojnë " +
            fmt(PR.hourly) +
            " në orë, ose përfshihen në planin e mirëmbajtjes.",
        },
        {
          q: "A keni zbritje për OJQ ose startup?",
          a: "Po, " + PR.ngoPct + "% për organizata jofitimprurëse dhe startup-e në vitin e parë. Na tregoni për projektin kur na shkruani.",
        },
      ],
    };
  }
}

export default function Pricing(props: any) {
  const ctx = useSite();
  const { t, ed } = useCopy("pricing");
  const $v: any = useDC(Logic, { ...props, site: ctx?.site, lang: ctx?.lang });
  return (
    <div className="pg-pricing" style={{ display: "contents" }}>
      <div className="k">
        <SiteNav current="pricing" />{" "}
        <main id="main" className="wrap">
          <section
            style={{
              padding: "88px var(--gutter) 64px",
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
              <span style={{ color: "#111318" }}>Çmimet</span>
            </nav>{" "}
            <h1 className="h1" style={{ maxWidth: "900px" }}>
              {ed("h") ? (
                <HeroTitle text={t("h")} />
              ) : (
                <>
                  Çmime të qarta.
                  <br />
                  <span className="g">Pa surpriza.</span>
                </>
              )}
            </h1>{" "}
            <p className="lead" style={{ maxWidth: "600px" }}>
              {t("sub")}
            </p>{" "}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "12px 14px",
                alignItems: "center",
                justifyContent: "center",
                marginTop: "4px",
              }}
            >
              <div className="seg" role="group" aria-label="Monedha">
                {($v.curs ?? []).map((c: any, c$i: number) => (
                  <Fragment key={c$i}>
                    <button type="button" aria-pressed={c.on} onClick={c.pick}>
                      {c.l}
                    </button>
                  </Fragment>
                ))}
              </div>{" "}
              {on($v.offerLive) && (
                <button type="button" className="offer" role="switch" aria-checked={$v.offerOn} onClick={$v.toggleOffer}>
                  <span className="sw" aria-hidden="true" />
                  Oferta e themelimit
                  <span className="tag" style={{ height: "22px", padding: "0 8px" }}>
                    {$v.offerPct}
                  </span>
                </button>
              )}
            </div>{" "}
            <span className="xs">Pa TVSH · Pagesë një herë, jo abonim · Oferta fikse jepet me shkrim</span>
          </section>{" "}
          <section style={{ padding: "0 var(--gutter) 96px" }}>
            <div className="plans">
              {($v.plans ?? []).map((p: any, p$i: number) => (
                <Fragment key={p$i}>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "20px",
                      padding: "24px",
                      borderRadius: "14px",
                      background: `${p.bg}`,
                      boxShadow: `inset 0 0 0 1px ${p.edge}`,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", minHeight: "26px" }}>
                      <span className="h3">{p.n}</span>
                      {on(p.hot) && (
                        <>
                          <span className="tag">Rekomandohet</span>
                        </>
                      )}
                    </div>{" "}
                    <p className="sm" style={{ margin: "-10px 0 0", minHeight: "44px" }}>
                      {p.d}
                    </p>{" "}
                    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                      <div style={{ display: "flex", alignItems: "baseline", gap: "8px", flexWrap: "wrap" }}>
                        {on(p.from) && (
                          <>
                            <span className="xs">nga</span>
                          </>
                        )}
                        <span style={{ fontSize: "40px", lineHeight: "1", fontWeight: "600", letterSpacing: "-0.04em" }}>{p.price}</span>
                        {on(p.showOld) && (
                          <>
                            <span style={{ fontSize: "15px", color: "#9AA0A9", textDecoration: "line-through" }}>{p.old}</span>
                          </>
                        )}
                      </div>{" "}
                      <span className="xs">{p.note}</span>
                    </div>{" "}
                    <A className={p.btnc} href={p.href} style={{ width: "100%" }}>
                      {p.cta}
                    </A>{" "}
                    <div
                      style={{ display: "flex", flexDirection: "column", gap: "10px", paddingTop: "20px", borderTop: "1px solid #E6E8EC" }}
                    >
                      {(p.f ?? []).map((x: any, x$i: number) => (
                        <Fragment key={x$i}>
                          <span className="ck">{x.t}</span>
                        </Fragment>
                      ))}
                    </div>
                  </div>
                </Fragment>
              ))}
            </div>{" "}
            <div className="rule two" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))", marginTop: "12px" }}>
              {($v.trust ?? []).map((t: any, t$i: number) => (
                <Fragment key={t$i}>
                  <div style={{ display: "flex", gap: "14px", alignItems: "flex-start", padding: "22px 24px" }}>
                    <span className="ico">
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d={t.i} />
                      </svg>
                    </span>
                    <span style={{ display: "flex", flexDirection: "column", gap: "3px" }}>
                      <span style={{ fontSize: "15px", fontWeight: "600" }}>{t.h}</span>
                      <span className="sm">{t.p}</span>
                    </span>
                  </div>
                </Fragment>
              ))}
            </div>
          </section>{" "}
          <section id="llogaritesi" className="sec" style={{ background: "#FAFAFB" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: "14px", maxWidth: "660px", marginBottom: "48px" }}>
              <span className="tag" style={{ alignSelf: "flex-start" }}>
                Llogaritësi
              </span>{" "}
              <h2 className="h2">
                {"Ndërtoni projektin. "}
                <span className="g">Shihni çmimin menjëherë.</span>
              </h2>{" "}
              <p className="p">Zgjidhni çfarë ju duhet. Vlerësimi ndryshon me çdo zgjedhje dhe mund ta dërgoni te ne me një klik.</p>
            </div>{" "}
            <div className="two" style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 380px", gap: "24px", alignItems: "start" }}>
              <div className="sheet" style={{ padding: "4px 28px 8px" }}>
                <div className="stp">
                  <div className="stp-h">
                    <span className="num">1</span>Lloji i projektit
                  </div>{" "}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "8px" }}>
                    {($v.types ?? []).map((t: any, t$i: number) => (
                      <Fragment key={t$i}>
                        <button type="button" className="typ" aria-pressed={t.on} onClick={t.pick}>
                          <span style={{ display: "flex", justifyContent: "space-between", gap: "8px", width: "100%", fontWeight: "600" }}>
                            <span>{t.n}</span>
                            <span style={{ color: "#4A5059" }}>{t.p}</span>
                          </span>
                          <span className="xs">{t.d}</span>
                        </button>
                      </Fragment>
                    ))}
                  </div>
                </div>{" "}
                <div className="stp">
                  <div className="stp-h">
                    <span className="num">2</span>Numri i faqeve
                    <span className="val">
                      {$v.pages}
                      {" faqe"}
                    </span>
                  </div>{" "}
                  <div className="pgs">
                    <button type="button" aria-label="Një faqe më pak" disabled={$v.pages <= 1} onClick={() => $v.stepPages(-1)}>
                      −
                    </button>
                    <input
                      className="rng"
                      type="range"
                      min="1"
                      max="30"
                      step="1"
                      style={{ "--p": ($v.pages - 1) / 29 } as any}
                      value={$v.pages ?? ""}
                      onChange={$v.setPages}
                      aria-label="Numri i faqeve"
                    />
                    <button type="button" aria-label="Një faqe më shumë" disabled={$v.pages >= 30} onClick={() => $v.stepPages(1)}>
                      +
                    </button>
                  </div>{" "}
                  <span className="xs">{$v.pagesNote}</span>
                </div>{" "}
                <div className="stp">
                  <div className="stp-h">
                    <span className="num">3</span>Gjuhë
                  </div>{" "}
                  <div className="lgs" role="group" aria-label="Numri i gjuhëve">
                    {($v.langs ?? []).map((l: any, l$i: number) => (
                      <button type="button" className="typ" key={l$i} aria-pressed={l.on} onClick={l.pick}>
                        <b>{l.n}</b>
                        <span className="xs">{l.p}</span>
                      </button>
                    ))}
                  </div>
                </div>{" "}
                <div className="stp" style={{ gap: "0" }}>
                  <div className="stp-h" style={{ marginBottom: "6px" }}>
                    <span className="num">4</span>Shtesa
                  </div>
                  {($v.opts ?? []).map((o: any, o$i: number) => (
                    <Fragment key={o$i}>
                      <button type="button" className="opt" role="switch" aria-checked={o.on} onClick={o.tog}>
                        <span style={{ flex: "1", display: "flex", flexDirection: "column", gap: "2px" }}>
                          <span style={{ fontSize: "15px", fontWeight: "600", color: "#111318" }}>{o.n}</span>
                          <span className="xs">{o.d}</span>
                        </span>
                        <span style={{ fontSize: "14px", fontWeight: "600", color: "#2A2E35", whiteSpace: "nowrap" }}>{o.p}</span>
                        <span className="sw" aria-hidden="true" />
                      </button>
                    </Fragment>
                  ))}
                </div>{" "}
                <div className="stp" style={{ gap: "0" }}>
                  <div className="stp-h" style={{ marginBottom: "6px" }}>
                    <span className="num">5</span>Afati
                  </div>{" "}
                  <button type="button" className="opt" role="switch" aria-checked={$v.rushOn} onClick={$v.toggleRush}>
                    <span style={{ flex: "1", display: "flex", flexDirection: "column", gap: "2px" }}>
                      <span style={{ fontSize: "15px", fontWeight: "600", color: "#111318" }}>Afat i shpejtë</span>
                      <span className="xs">Projekti merr përparësi dhe gati për gjysmën e kohës</span>
                    </span>
                    <span style={{ fontSize: "14px", fontWeight: "600", color: "#2A2E35" }}>+30%</span>
                    <span className="sw" aria-hidden="true" />
                  </button>
                </div>
              </div>{" "}
              <aside
                className="sheet"
                style={{ position: "sticky", top: "24px", padding: "24px", display: "flex", flexDirection: "column", gap: "16px" }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span className="h3">Vlerësimi juaj</span>
                  <span
                    style={{
                      fontSize: "12px",
                      fontWeight: "600",
                      color: "#6E7580",
                      padding: "3px 8px",
                      borderRadius: "6px",
                      background: "#EFF1F3",
                    }}
                  >
                    {$v.cur}
                  </span>
                </div>{" "}
                <div style={{ display: "flex", flexDirection: "column" }}>
                  {($v.lines ?? []).map((l: any, l$i: number) => (
                    <Fragment key={l$i}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          gap: "12px",
                          padding: "10px 0",
                          borderBottom: "1px solid #EFF1F3",
                          fontSize: "14px",
                        }}
                      >
                        <span style={{ color: "#4A5059" }}>{l.l}</span>
                        <span style={{ fontWeight: "600", color: `${l.c}`, whiteSpace: "nowrap" }}>{l.t}</span>
                      </div>
                    </Fragment>
                  ))}
                </div>{" "}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "12px" }}>
                  <span style={{ fontSize: "14px", fontWeight: "600" }}>Gjithsej, një herë</span>
                  <span style={{ fontSize: "34px", lineHeight: "1", fontWeight: "600", letterSpacing: "-0.035em" }}>{$v.total}</span>
                </div>
                {on($v.hasMo) && (
                  <>
                    <div className="sm" style={{ display: "flex", justifyContent: "space-between", marginTop: "-6px" }}>
                      <span>Pastaj, çdo muaj</span>
                      <span style={{ fontWeight: "600", color: "#111318" }}>{$v.monthly}</span>
                    </div>
                  </>
                )}
                <div
                  style={{
                    display: "flex",
                    gap: "10px",
                    alignItems: "center",
                    padding: "12px 14px",
                    borderRadius: "10px",
                    background: "#F4F5F7",
                    fontSize: "13px",
                    color: "#2A2E35",
                  }}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" />
                  </svg>
                  <span>
                    {"Gati për rreth "}
                    <b>
                      {$v.days}
                      {" ditë pune"}
                    </b>
                  </span>
                </div>
                {on($v.notSent) && (
                  <>
                    <button type="button" className="btn lg" style={{ width: "100%" }} onClick={$v.send}>
                      {t("cta")}
                    </button>
                  </>
                )}
                {on($v.ask) && (
                  <form onSubmit={$v.submit} noValidate style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    <input className="hp-field" type="text" name="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                    <span style={{ fontSize: "14px", fontWeight: "600" }}>Ku t’jua dërgojmë ofertën me shkrim?</span>
                    <label className="lbl">
                      Emri
                      <input className="fld" type="text" value={$v.c.name} onChange={$v.onC.name} autoComplete="name" />
                    </label>
                    <label className="lbl">
                      Email
                      <input className="fld" type="email" value={$v.c.email} onChange={$v.onC.email} autoComplete="email" />
                    </label>
                    <label className="lbl">
                      WhatsApp ose Viber
                      <input className="fld" type="tel" value={$v.c.phone} onChange={$v.onC.phone} autoComplete="tel" placeholder="opsionale" />
                    </label>
                    <label className="lbl">
                      Biznesi
                      <input className="fld" type="text" value={$v.c.biz} onChange={$v.onC.biz} autoComplete="organization" placeholder="opsionale" />
                    </label>
                    {on($v.err) && (
                      <span role="alert" className="form-msg err">
                        {$v.err}
                      </span>
                    )}
                    <button type="submit" className="btn lg" style={{ width: "100%" }} disabled={$v.busy}>
                      {$v.busy ? "Po dërgohet…" : "Dërgo vlerësimin"}
                    </button>
                  </form>
                )}
                {on($v.sent) && (
                  <>
                    <div
                      style={{
                        padding: "12px 14px",
                        borderRadius: "10px",
                        background: "#EAF6EF",
                        color: "#17704A",
                        fontSize: "13px",
                        lineHeight: "1.5",
                      }}
                    >
                      Faleminderit. E morëm vlerësimin dhe ju kthejmë përgjigje me ofertë fikse me shkrim, në ditë pune.
                    </div>
                  </>
                )}
                <span className="xs">Çmim orientues, pa TVSH. Çmimin fiks jua dërgojmë me shkrim, pasi t’u përgjigjeni disa pyetjeve me mesazh.</span>
              </aside>
            </div>
          </section>{" "}
          <section className="sec">
            <div style={{ display: "flex", flexDirection: "column", gap: "14px", maxWidth: "660px", marginBottom: "40px" }}>
              <span className="tag" style={{ alignSelf: "flex-start" }}>
                Krahasimi
              </span>{" "}
              <h2 className="h2">
                {"Çfarë përfshin secila paketë. "}
                <span className="g">Rresht për rresht.</span>
              </h2>
            </div>{" "}
            <p className="xs swipe">Rrëshqitni tabelën anash për t’i parë të gjitha paketat.</p>
            <div style={{ overflowX: "auto", border: "1px solid #E6E8EC", borderRadius: "14px" }}>
              <table className="tbl cmp" style={{ minWidth: "760px" }}>
                <thead>
                  <tr>
                    <th style={{ width: "32%" }} />
                    <th>
                      Start
                      <br />
                      <span style={{ fontWeight: "500", color: "#69717D" }}>{$v.pStart}</span>
                    </th>
                    <th>
                      Biznes
                      <br />
                      <span style={{ fontWeight: "500", color: "#69717D" }}>{$v.pBiz}</span>
                    </th>
                    <th>
                      Dyqan
                      <br />
                      <span style={{ fontWeight: "500", color: "#69717D" }}>{$v.pShop}</span>
                    </th>
                    <th>
                      Me porosi
                      <br />
                      <span style={{ fontWeight: "500", color: "#69717D" }}>
                        {"nga "}
                        {$v.pCustom}
                      </span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {($v.cmp ?? []).map((r: any, r$i: number) => (
                    <Fragment key={r$i}>
                      <tr>
                        <td>{r.l}</td>
                        <td style={{ color: `${r.a.c}`, fontWeight: `${r.a.w}` }}>{r.a.t}</td>
                        <td style={{ color: `${r.b.c}`, fontWeight: `${r.b.w}` }}>{r.b.t}</td>
                        <td style={{ color: `${r.c.c}`, fontWeight: `${r.c.w}` }}>{r.c.t}</td>
                        <td style={{ color: `${r.d.c}`, fontWeight: `${r.d.w}` }}>{r.d.t}</td>
                      </tr>
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>{" "}
            <div className="rule two" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))", marginTop: "24px" }}>
              {($v.terms ?? []).map((t: any, t$i: number) => (
                <Fragment key={t$i}>
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px", padding: "26px 24px" }}>
                    <span
                      className="xs"
                      style={{ fontWeight: "600", color: "#2458B3", textTransform: "uppercase", letterSpacing: ".05em" }}
                    >
                      {t.l}
                    </span>
                    <span style={{ fontSize: "17px", fontWeight: "600", letterSpacing: "-0.01em" }}>{t.h}</span>
                    <span className="sm">{t.p}</span>
                  </div>
                </Fragment>
              ))}
            </div>
          </section>{" "}
          <section className="sec">
            <div className="two" style={{ display: "grid", gridTemplateColumns: "360px minmax(0, 1fr)", gap: "64px", alignItems: "start" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <span className="tag" style={{ alignSelf: "flex-start" }}>
                  Pyetje
                </span>{" "}
                <h2 className="h2" style={{ fontSize: "40px" }}>
                  Pyetje për çmimet
                </h2>{" "}
                <p className="p">Nuk e gjeni përgjigjen? Na shkruani në WhatsApp, Viber ose email.</p>{" "}
                <A className="lnk" href="/kontakt">
                  Na shkruani <Arrow />
                </A>
              </div>{" "}
              <div style={{ borderBottom: "1px solid #EFF1F3" }}>
                {($v.faq ?? []).map((q: any, q$i: number) => (
                  <Fragment key={q$i}>
                    <details className="faq">
                      <summary>{q.q}</summary>
                      <p>{q.a}</p>
                    </details>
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
