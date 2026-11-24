// @ts-nocheck
"use client";
 
// Generated from docs/design-canvas/Contact.dc.html, then edited by hand where the page talks to the API.
import { Fragment } from "react";
import { A, DCLogic, on, useDC } from "./runtime";
import { api, honeypot } from "@/lib/api";
import { HeroTitle, useCopy, useSite } from "@/components/SiteProvider";
import { day, dayLabel, isPlaceholder, monthRange, MONTHS_SHORT, telLink, waLink, WEEKDAYS_SHORT } from "@/lib/sq";
import ProjectForm from "@/components/ProjectForm";
import SiteNav from "./SiteNav";
import SiteFooter from "./SiteFooter";
import "./Contact.css";

export class Logic extends DCLogic {
  constructor(props) {
    super(props);
    this.state = {
      mtype: "Video",
      slots: null, // null while loading, [] when nothing is free
      slotsErr: "",
      day: null,
      time: null,
      bf: { name: "", email: "", phone: "", notes: "" },
      bErr: "",
      booking: false,
      booked: null,
    };
  }
  mount() {
    this.loadSlots();
  }
  async loadSlots() {
    try {
      const r = await api("/api/public/booking/slots?days=28");
      this.setState({ slots: (r.days || []).slice(0, 15), slotsErr: "" });
    } catch (e) {
      this.setState({ slots: [], slotsErr: e.message });
    }
  }
  async book() {
    const st = this.state;
    const b = st.bf;
    if (!b.name.trim()) return this.setState({ bErr: "Shkruani emrin tuaj." });
    if (!/^\S+@\S+\.\S+$/.test(b.email.trim())) return this.setState({ bErr: "Na duhet një email që t’ju dërgojmë ftesën." });
    this.setState({ booking: true, bErr: "" });
    try {
      const d = st.slots[st.day];
      const r = await api("/api/public/bookings", {
        body: {
          day: d.date,
          time: st.time,
          channel: st.mtype,
          name: b.name,
          email: b.email.trim(),
          phone: b.phone,
          business: "",
          notes: b.notes,
          hp: honeypot(document.querySelector("#rezervo")),
        },
      });
      this.setState({ booking: false, booked: { label: r.label || dayLabel(d.date, d.weekday) + ", " + st.time } });
    } catch (e) {
      this.setState({ booking: false, bErr: e.message });
      if (e.status === 409) {
        this.setState({ time: null });
        this.loadSlots();
      }
    }
  }
  renderVals() {
    const st = this.state;
    const biz = this.props.site?.business || {};
    const setB = (k) => (e) => this.setState({ bf: { ...this.state.bf, [k]: e.target.value }, bErr: "" });
    const slots = st.slots || [];
    const cur = st.day === null ? null : slots[st.day];
    const curLabel = cur ? dayLabel(cur.date, cur.weekday) : "";
    const weekend = slots.some((d) => d.weekday > 4);
    const cols = weekend ? 7 : 5;
    const lead = slots.length ? (weekend ? slots[0].weekday : Math.min(slots[0].weekday, 4)) : 0;
    const chans = [
      !isPlaceholder(biz.whatsapp) && {
        n: "WhatsApp",
        v: "Shkruani tani",
        s: "Më i shpejti për pyetje të shkurtra",
        h: waLink(biz.whatsapp),
        i: "M4 20l1.3-4A8 8 0 1 1 8 18.7zM9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-2-2l.8-1-1-2z",
      },
      !isPlaceholder(biz.email) && {
        n: "Email",
        v: biz.email,
        s: "Për kërkesa të detajuara dhe dokumente",
        h: "mailto:" + biz.email,
        i: "M4 6h16v12H4zM4 7l8 6 8-6",
      },
      !isPlaceholder(biz.phone) && {
        n: "Telefon",
        v: biz.phone,
        s: "Thirrje ose mesazh",
        h: telLink(biz.phone),
        i: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z",
      },
      {
        n: "Bisedë 20 min",
        v: "Rezervoni një orar",
        s: "Me video ose telefon, falas",
        h: "#rezervo",
        i: "M5 6h14v14H5zM5 10h14M9 4v4M15 4v4",
      },
      !isPlaceholder(biz.address) && {
        n: "Zyra",
        v: biz.address,
        s: "Vetëm me takim të rezervuar",
        h: "#rezervo",
        i: "M12 21s-7-6-7-11a7 7 0 1 1 14 0c0 5-7 11-7 11zM12 8a2 2 0 1 0 0 4 2 2 0 0 0 0-4z",
      },
    ].filter(Boolean);
    return {
      chans,
      chanCols: Math.max(chans.length, 1),
      notBooked: !st.booked,
      booked: !!st.booked,
      mtypes: ["Video", "Telefon"].map((l) => ({
        l,
        on: st.mtype === l ? "true" : "false",
        pick: () => this.setState({ mtype: l }),
      })),
      cols,
      monthLabel: monthRange(slots.map((d) => d.date)),
      tzLabel: "Ora e Prishtinës",
      loadingSlots: st.slots === null,
      noSlots: st.slots !== null && !slots.some((d) => !d.full),
      slotsErr: st.slotsErr,
      wd: WEEKDAYS_SHORT.slice(0, cols).map((l) => ({ l })),
      pad: Array.from({ length: lead }, () => ({})),
      days: slots
        .filter((d) => weekend || d.weekday < 5)
        .map((d) => {
          const i = slots.indexOf(d);
          const dt = day(d.date);
          return {
            n: dt.getDate(),
            m: MONTHS_SHORT[dt.getMonth()],
            off: d.full ? "true" : "false",
            on: st.day === i ? "true" : "false",
            label: dayLabel(d.date, d.weekday) + (d.full ? ", e zënë" : ""),
            pick: () => {
              if (!d.full) this.setState({ day: i, time: null, bErr: "" });
            },
          };
        }),
      hasDay: cur !== null,
      noDay: cur === null,
      dayLabel: curLabel,
      times: (cur?.slots || []).map((l) => ({
        l,
        off: "false",
        on: st.time === l ? "true" : "false",
        pick: () => this.setState({ time: l, bErr: "" }),
      })),
      hasTime: !!st.time,
      bf: st.bf,
      onB: { name: setB("name"), email: setB("email"), phone: setB("phone"), notes: setB("notes") },
      hasBErr: !!st.bErr,
      bErr: st.bErr,
      bookLabel: st.booking ? "Po rezervohet…" : st.time ? "Rezervo: " + curLabel + ", " + st.time : "Zgjidhni ditën dhe orën",
      bookIt: () => {
        if (st.time && !st.booking) this.book();
      },
      bookedLabel: st.booked?.label || "",
      bookedType: st.mtype === "Në zyrë" ? "Takim në zyrë, Prishtinë" : st.mtype === "Telefon" ? "Telefonatë" : "Video-thirrje",
      bookedMail: st.bf.email,
      rebook: () => {
        this.setState({ booked: null, time: null, day: null });
        this.loadSlots();
      },
      nextSteps: [
        {
          n: "01",
          h: "Lexojmë kërkesën",
          p: "Shohim faqen tuaj aktuale, konkurrencën dhe çfarë kërkojnë klientët tuaj në Google.",
          t: "Në ditë pune",
        },
        {
          n: "02",
          h: "Bisedë 20 minuta",
          p: "Ju tregojmë çfarë do të bënim, çfarë nuk ju duhet dhe sa kushton realisht.",
          t: "Kur ju përshtatet",
        },
        {
          n: "03",
          h: "Ofertë fikse me shkrim",
          p: "Çmimi, afati dhe çfarë përfshihet, në një faqe. E pranoni vetëm nëse ju bind.",
          t: "Pas bisedës",
        },
      ],
      faq: [
        {
          q: "A paguaj diçka për bisedën ose auditimin?",
          a: "Jo. Biseda dhe auditimi janë falas dhe pa detyrim. Paguani vetëm nëse pranoni ofertën.",
        },
        {
          q: "Çfarë duhet të përgatis para bisedës?",
          a: "Asgjë të veçantë. Nëse keni logo, fotografi ose faqe që ju pëlqejnë, sillini. Na ndihmojnë të kuptojmë shijen tuaj.",
        },
        {
          q: "A punoni me biznese jashtë Prishtinës?",
          a: "Po. Punojmë me biznese në gjithë Kosovën, Shqipërinë dhe Maqedoninë e Veriut, kryesisht online.",
        },
        {
          q: "Si i përdorni të dhënat që ju dërgoj?",
          a: "Vetëm për t’ju kthyer përgjigje dhe për ofertën. I ndajmë vetëm me shërbimet që e mbajnë faqen në punë, të listuara te Privatësia, dhe i fshijmë kur ta kërkoni.",
        },
      ],
    };
  }
}

export default function Contact(props: any) {
  const ctx = useSite();
  const { t, ed } = useCopy("contact");
  const $v: any = useDC(Logic, { ...props, site: ctx?.site });
  return (
    <div className="pg-contact" style={{ display: "contents" }}>
      <div className="k">
        <SiteNav current="contact" />{" "}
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
              <span style={{ color: "#111318" }}>Kontakt</span>
            </nav>{" "}
            <h1 className="h1" style={{ maxWidth: "920px" }}>
              {ed("h") ? (
                <HeroTitle text={t("h")} />
              ) : (
                <>
                  Le të flasim.
                  <br />
                  <span className="g">Ju përgjigjet ai që e ndërton.</span>
                </>
              )}
            </h1>{" "}
            <p className="lead" style={{ maxWidth: "600px" }}>
              {t("sub")}
            </p>
          </section>{" "}
          <section style={{ padding: "0 var(--gutter) 72px" }}>
            <div className="rule chans" style={{ gridTemplateColumns: `repeat(${$v.chanCols}, minmax(0, 1fr))` }}>
              {($v.chans ?? []).map((c: any, c$i: number) => (
                <Fragment key={c$i}>
                  <A className="ch cell" href={c.h}>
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
                        <path d={c.i} />
                      </svg>
                    </span>
                    <span style={{ fontSize: "15px", fontWeight: "600" }}>{c.n}</span>
                    <span className="ch-a" style={{ fontSize: "14px", color: "#2458B3", fontWeight: "500" }}>
                      {c.v}
                    </span>
                    <span className="xs">{c.s}</span>
                  </A>
                </Fragment>
              ))}
            </div>
          </section>{" "}
          <section style={{ padding: "0 var(--gutter) 112px" }}>
            <div
              className="two"
              style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.25fr) minmax(0, 1fr)", gap: "24px", alignItems: "start" }}
            >
              <ProjectForm />{" "}
              <div id="rezervo" className="sheet" style={{ padding: "28px", display: "flex", flexDirection: "column", gap: "20px" }}>
                <input className="hp-field" type="text" name="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <span className="h3">Ose rezervoni një bisedë</span>
                  <span className="sm">20 minuta. Na tregoni biznesin, ju themi çfarë do bënim dhe sa kushton.</span>
                </div>
                {on($v.notBooked) && (
                  <>
                    <div className="seg" role="group" aria-label="Lloji i takimit" style={{ alignSelf: "flex-start" }}>
                      {($v.mtypes ?? []).map((m: any, m$i: number) => (
                        <Fragment key={m$i}>
                          <button type="button" aria-pressed={m.on} onClick={m.pick}>
                            {m.l}
                          </button>
                        </Fragment>
                      ))}
                    </div>{" "}
                    <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontSize: "14px", fontWeight: "600" }}>{$v.monthLabel}</span>
                        <span className="xs">{$v.tzLabel}</span>
                      </div>{" "}
                      {on($v.loadingSlots) && <span className="xs">Po ngarkohen oraret e lira…</span>}
                      {on($v.slotsErr) && <span className="form-msg err">{$v.slotsErr}</span>}
                      {on($v.noSlots) && !$v.slotsErr && (
                        <span className="xs">Nuk ka orë të lira këto ditë. Na shkruani në formular dhe ju propozojmë një orë.</span>
                      )}
                      <div style={{ display: "grid", gridTemplateColumns: `repeat(${$v.cols}, minmax(0, 1fr))`, gap: "6px" }}>
                        {($v.wd ?? []).map((w: any, w$i: number) => (
                          <Fragment key={w$i}>
                            <span style={{ textAlign: "center", fontSize: "11px", fontWeight: "600", color: "#69717D" }}>{w.l}</span>
                          </Fragment>
                        ))}
                        {($v.pad ?? []).map((_: any, p$i: number) => (
                          <span key={"p" + p$i} />
                        ))}
                        {($v.days ?? []).map((d: any, d$i: number) => (
                          <Fragment key={d$i}>
                            <button type="button" className="day" aria-pressed={d.on} aria-disabled={d.off} aria-label={d.label} onClick={d.pick}>
                              {d.n}
                              <span>{d.m}</span>
                            </button>
                          </Fragment>
                        ))}
                      </div>
                    </div>
                    {on($v.hasDay) && (
                      <>
                        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                          <span style={{ fontSize: "14px", fontWeight: "600" }}>{$v.dayLabel}</span>
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "6px" }}>
                            {($v.times ?? []).map((t: any, t$i: number) => (
                              <Fragment key={t$i}>
                                <button type="button" className="slot" aria-pressed={t.on} aria-disabled={t.off} onClick={t.pick}>
                                  {t.l}
                                </button>
                              </Fragment>
                            ))}
                          </div>
                        </div>
                      </>
                    )}
                    {on($v.noDay) && (
                      <>
                        <span className="xs" style={{ padding: "14px", borderRadius: "10px", background: "#FAFAFB", textAlign: "center" }}>
                          Zgjidhni një ditë për të parë oraret e lira.
                        </span>
                      </>
                    )}
                    {on($v.hasTime) && (
                      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: "10px" }} className="two">
                        <label className="lbl">
                          Emri
                          <input className="fld" type="text" value={$v.bf.name} onChange={$v.onB.name} autoComplete="name" required />
                        </label>
                        <label className="lbl">
                          Email
                          <input className="fld" type="email" value={$v.bf.email} onChange={$v.onB.email} autoComplete="email" required />
                        </label>
                        <label className="lbl" style={{ gridColumn: "1 / -1" }}>
                          {"Telefon ose WhatsApp "}
                          <span className="xs" style={{ fontWeight: "400" }}>
                            opsionale
                          </span>
                          <input className="fld" type="tel" value={$v.bf.phone} onChange={$v.onB.phone} autoComplete="tel" />
                        </label>
                      </div>
                    )}
                    {on($v.hasBErr) && (
                      <span role="alert" style={{ fontSize: "13px", fontWeight: "500", color: "#B3261E" }}>
                        {$v.bErr}
                      </span>
                    )}
                    <button type="button" className="btn lg" style={{ width: "100%" }} onClick={$v.bookIt} disabled={!$v.hasTime}>
                      {$v.bookLabel}
                    </button>
                  </>
                )}
                {on($v.booked) && (
                  <>
                    <div
                      style={{
                        padding: "20px",
                        borderRadius: "12px",
                        background: "#F5F8FF",
                        boxShadow: "inset 0 0 0 1px #CFD9F8",
                        display: "flex",
                        flexDirection: "column",
                        gap: "8px",
                      }}
                    >
                      <span style={{ fontSize: "13px", fontWeight: "600", color: "#2458B3" }}>Bisedë e rezervuar</span>{" "}
                      <span style={{ fontSize: "20px", fontWeight: "600", letterSpacing: "-0.02em" }}>{$v.bookedLabel}</span>{" "}
                      <span className="sm">
                        {$v.bookedType}
                        {" · 20 minuta. Konfirmimi dhe ftesa për kalendarin u dërguan te "}
                        {$v.bookedMail}.
                      </span>{" "}
                      <button type="button" className="btn w" style={{ alignSelf: "flex-start", marginTop: "6px" }} onClick={$v.rebook}>
                        Ndrysho orën
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </section>{" "}
          <section className="sec">
            <div style={{ display: "flex", flexDirection: "column", gap: "14px", maxWidth: "660px", marginBottom: "44px" }}>
              <span className="tag" style={{ alignSelf: "flex-start" }}>
                Çfarë ndodh pastaj
              </span>{" "}
              <h2 className="h2">
                {"Tre hapa. "}
                <span className="g">Asnjë surprizë.</span>
              </h2>
            </div>{" "}
            <div className="rule two" style={{ gridTemplateColumns: "repeat(3, minmax(0, 1fr))" }}>
              {($v.nextSteps ?? []).map((s: any, s$i: number) => (
                <Fragment key={s$i}>
                  <div style={{ padding: "30px 26px", display: "flex", flexDirection: "column", gap: "10px" }}>
                    <span style={{ fontSize: "13px", fontWeight: "600", color: "#2458B3" }}>{s.n}</span>
                    <span style={{ fontSize: "19px", fontWeight: "600", letterSpacing: "-0.015em" }}>{s.h}</span>
                    <span className="sm">{s.p}</span>
                    <span className="xs" style={{ marginTop: "6px" }}>
                      {s.t}
                    </span>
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
                </span>
                <h2 className="h2" style={{ fontSize: "40px" }}>
                  Para se të shkruani
                </h2>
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
        <SiteFooter band="no" />
      </div>
    </div>
  );
}
