// @ts-nocheck
"use client";
 
// Generated from docs/design-canvas/SiteFooter.dc.html, then edited by hand where the page talks to the API.
import { Fragment } from "react";
import { StackedLogo, Wordmark } from "@/components/Logo";
import { A, DCLogic, on, useDC } from "./runtime";
import { api, honeypot } from "@/lib/api";
import { useSite, Year } from "@/components/SiteProvider";
import { isPlaceholder, viberLink, waLink } from "@/lib/sq";
import { SOCIALS } from "@/lib/socials";

import "./SiteFooter.css";

export class Logic extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { joined: false, busy: false, err: "" };
  }
  renderVals() {
    const L = (arr) => arr.filter(Boolean).map(([n, h]) => ({ n, h }));
    const biz = this.props.site?.business || {};
    return {
      nrb: isPlaceholder(biz.nrb) ? "" : biz.nrb,
      showBand: (this.props.band ?? "yes") !== "no",
      notJoined: !this.state.joined,
      joined: this.state.joined,
      busy: this.state.busy,
      err: this.state.err,
      join: async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const email = form.querySelector('input[type="email"]').value.trim();
        if (!email || this.state.busy) return;
        this.setState({ busy: true, err: "" });
        try {
          await api("/api/public/newsletter", { body: { email, source: "footer", hp: honeypot(form) } });
          this.setState({ joined: true, busy: false });
        } catch (err) {
          this.setState({ busy: false, err: err.message });
        }
      },
      cols: [
        {
          t: "Shërbimet",
          l: L([
            ["Uebsajt", "/sherbimet"],
            ["Dyqan online", "/sherbimet"],
            ["Logo dhe brend", "/sherbimet"],
            ["Rrjete sociale", "/sherbimet"],
            ["Chatbotë dhe agjentë AI", "/ai"],
            ["Google dhe SEO", "/sherbimet"],
          ]),
        },
        {
          t: "Studio",
          l: L([
            ["Rreth nesh", "/rreth-nesh"],
            ["Punët", "/punet"],
            ["Koncepti Vita Dental", "/punet/vita-dental"],
            ["Çmimet", "/cmimet"],
            ["Kontakt", "/kontakt"],
          ]),
        },
        {
          t: "Burime",
          l: L([
            ["Blogu", "/blog"],
            ["Sa kushton një uebsajt?", "/blog/sa-kushton-nje-uebsajt"],
            ["Auditim falas", "/#auditimi"],
            ["Llogaritësi i çmimit", "/cmimet#llogaritesi"],
          ]),
        },
        {
          t: "Kontakt",
          l: L([
            !isPlaceholder(biz.email) && [biz.email, "mailto:" + biz.email],
            !isPlaceholder(biz.whatsapp) && ["WhatsApp", waLink(biz.whatsapp)],
            !isPlaceholder(biz.viber) && ["Viber", viberLink(biz.viber)],
            ["Vushtrri, Kosovë", "/kontakt"],
            ["Na shkruani", "/kontakt"],
          ]),
        },
      ],
    };
  }
}

export default function SiteFooter(props: any) {
  const ctx = useSite();
  const $v: any = useDC(Logic, { ...props, site: ctx?.site });
  return (
    <div className="pg-sitefooter" style={{ display: "contents" }}>
      <footer className="kf">
        {on($v.showBand) && (
          <>
            <section style={{ background: "#F4F5F7" }}>
              <div
                className="kf-wrap kf-pad"
                style={{
                  maxWidth: "1200px",
                  margin: "0 auto",
                  padding: "120px var(--gutter)",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "22px",
                  textAlign: "center",
                }}
              >
                <StackedLogo width={120} />{" "}
                <h2
                  style={{
                    margin: "0",
                    maxWidth: "760px",
                    fontSize: "clamp(34px, 4.4vw, 56px)",
                    lineHeight: "1.02",
                    fontWeight: "600",
                    letterSpacing: "-0.045em",
                  }}
                >
                  {"Gati për më shumë klientë? "}
                  <span style={{ color: "#878E99" }}>Auditimi është falas.</span>
                </h2>{" "}
                <p style={{ margin: "0", maxWidth: "520px", fontSize: "17px", lineHeight: "1.55", color: "#6E7580" }}>
                  Na tregoni për biznesin tuaj. Merrni një raport të shkurtër dhe një çmim fiks, me shkrim.
                </p>{" "}
                <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", justifyContent: "center" }}>
                  <A className="kf-btn" href="/#auditimi">
                    Kërko auditim falas
                  </A>
                  <A className="kf-btn w" href="/cmimet">
                    Llogarit çmimin
                  </A>
                </div>{" "}
                <span style={{ fontSize: "13px", color: "#69717D" }}>
                  Pa detyrim · Çmim fiks me shkrim · Pa thirrje
                </span>
              </div>
            </section>
          </>
        )}
        <div>
          <div
            className="kf-wrap kf-pad"
            style={{
              maxWidth: "1200px",
              margin: "0 auto",
              padding: "64px var(--gutter) 28px",
              display: "flex",
              flexDirection: "column",
              gap: "56px",
            }}
          >
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "32px 24px" }}>
              <div style={{ gridColumn: "span 2", minWidth: "260px", display: "flex", flexDirection: "column", gap: "16px" }}>
                <A
                  href="/"
                  aria-label="Krijo Studio, ballina"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "9px",
                    fontSize: "15px",
                    fontWeight: "600",
                    letterSpacing: "-0.02em",
                  }}
                >
                  <Wordmark height={20} />
                </A>{" "}
                <span style={{ fontSize: "13px", lineHeight: "1.6", color: "#6E7580", maxWidth: "300px" }}>
                  Uebsajte, logo, rebrandim dhe AI për bizneset në Kosovë, Shqipëri dhe Maqedoni të Veriut. Nga Vushtrria.
                </span>
                {on($v.notJoined) && (
                  <>
                    <form onSubmit={$v.join} style={{ display: "flex", gap: "6px", maxWidth: "320px" }}>
                      <input className="hp-field" type="text" name="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                      <input
                        type="email"
                        required
                        placeholder="Emaili juaj"
                        aria-label="Emaili për buletinin"
                        style={{
                          flex: "1",
                          minWidth: "0",
                          height: "36px",
                          padding: "0 12px",
                          border: "1px solid #D9DCE1",
                          borderRadius: "8px",
                          fontSize: "13px",
                          outline: "none",
                        }}
                      />{" "}
                      <button
                        type="submit"
                        style={{
                          height: "36px",
                          padding: "0 12px",
                          border: "0",
                          borderRadius: "8px",
                          background: "#F1F2F4",
                          color: "#111318",
                          fontSize: "13px",
                          fontWeight: "600",
                          cursor: "pointer",
                        }}
                        disabled={$v.busy}
                      >
                        Abonohu
                      </button>
                    </form>
                    {on($v.err) && (
                      <span role="alert" className="form-msg err" style={{ fontSize: "13px" }}>
                        {$v.err}
                      </span>
                    )}
                  </>
                )}
                {on($v.joined) && (
                  <>
                    <span style={{ fontSize: "13px", color: "#1F9D61", fontWeight: "500" }}>Faleminderit! Do të merrni artikujt e rinj me email.</span>
                  </>
                )}
                <div style={{ display: "flex", gap: "2px", marginLeft: "-6px" }}>
                  {SOCIALS.map((s: any, s$i: number) => (
                    <Fragment key={s$i}>
                      <A className="kf-s" href={s.h} aria-label={s.n} target="_blank" rel="me noopener">
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d={s.i} />
                        </svg>
                      </A>
                    </Fragment>
                  ))}
                </div>
              </div>
              {($v.cols ?? []).map((c: any, c$i: number) => (
                <Fragment key={c$i}>
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    <span style={{ fontSize: "12px", fontWeight: "500", color: "#69717D", marginBottom: "8px" }}>{c.t}</span>
                    {(c.l ?? []).map((l: any, l$i: number) => (
                      <Fragment key={l$i}>
                        <A className="kf-a" href={l.h}>
                          {l.n}
                        </A>
                      </Fragment>
                    ))}
                  </div>
                </Fragment>
              ))}
            </div>{" "}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "12px 20px",
                alignItems: "center",
                justifyContent: "space-between",
                paddingTop: "22px",
                borderTop: "1px solid #EFF1F3",
                fontSize: "12px",
                color: "#69717D",
              }}
            >
              <span>© <Year /> Krijo Studio{$v.nrb && <> · NRB {$v.nrb}</>} · Vushtrri</span>{" "}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "6px 18px", alignItems: "center" }}>
                <A className="kf-a" href="/privatesia" style={{ fontSize: "12px", lineHeight: "20px" }}>
                  Privatësia
                </A>
                <A className="kf-a" href="/kushtet" style={{ fontSize: "12px", lineHeight: "20px" }}>
                  Kushtet
                </A>
                <A className="kf-a" href="/privatesia#cookies" style={{ fontSize: "12px", lineHeight: "20px" }}>
                  Cookies
                </A>{" "}
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    height: "28px",
                    padding: "0 10px",
                    borderRadius: "999px",
                    background: "#F1F2F4",
                    color: "#4A5059",
                    fontWeight: "500",
                  }}
                >
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
                  </svg>
                  Shqip · EUR
                </span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
