// @ts-nocheck
"use client";
/* eslint-disable */
// Generated from docs/design-canvas/SiteFooter.dc.html, then edited by hand where the page talks to the API.
import { Fragment } from "react";
import { A, DCLogic, on, useDC } from "./runtime";
import { api, honeypot } from "@/lib/api";
import { useSite, Year } from "@/components/SiteProvider";
import { isPlaceholder, telLink, waLink } from "@/lib/sq";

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
      // social accounts are not set up yet; add them here when they exist
      socials: [],
      socialIcons: [
        {
          n: "Instagram",
          i: "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM17.5 6.5h.01",
        },
        { n: "Facebook", i: "M15 3h-2a4 4 0 0 0-4 4v3H7v4h2v7h4v-7h2.5l.5-4h-3V7a1 1 0 0 1 1-1h2z" },
        { n: "LinkedIn", i: "M4 9h4v11H4zM6 4a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM10 9h4v2a4 4 0 0 1 7 2v7h-4v-6a2 2 0 0 0-4 0v6h-3z" },
        { n: "TikTok", i: "M14 3v11a4 4 0 1 1-4-4M14 3c.5 2.5 2.5 4.5 5 5" },
      ],
      cols: [
        {
          t: "Shërbimet",
          l: L([
            ["Uebsajt", "/sherbimet"],
            ["Dyqan online", "/sherbimet"],
            ["Logo dhe brend", "/sherbimet"],
            ["Rrjete sociale", "/sherbimet"],
            ["AI Chatbot", "/ai"],
            ["Google dhe SEO", "/sherbimet"],
          ]),
        },
        {
          t: "Studio",
          l: L([
            ["Rreth nesh", "/rreth-nesh"],
            ["Punët", "/punet"],
            ["Rast studimi", "/punet/vita-dental"],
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
            !isPlaceholder(biz.phone) && [biz.phone, telLink(biz.phone)],
            !isPlaceholder(biz.whatsapp) && ["WhatsApp", waLink(biz.whatsapp)],
            ["Prishtinë, Kosovë", "/kontakt"],
            ["E hënë–e premte, 09–18", "/kontakt#rezervo"],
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
            <section style={{ background: "#F4F5F7", borderTop: "1px solid #E6E8EC" }}>
              <div
                className="kf-wrap kf-pad"
                style={{
                  maxWidth: "1200px",
                  margin: "0 auto",
                  borderLeft: "1px solid #E6E8EC",
                  borderRight: "1px solid #E6E8EC",
                  padding: "120px 48px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "22px",
                  textAlign: "center",
                }}
              >
                <svg width="40" height="40" viewBox="0 0 32 32" aria-hidden="true">
                  <rect width="32" height="32" rx="8" fill="#0B2A5C" />
                  <circle cx="11" cy="16" r="4.4" fill="#FFFFFF" />
                  <circle cx="21" cy="16" r="4.4" fill="#FFFFFF" />
                  <rect x="11" y="14.7" width="10" height="2.6" fill="#FFFFFF" />
                </svg>{" "}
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
                  Na tregoni për biznesin tuaj. Brenda 24 orësh merrni një raport të shkurtër dhe një çmim fiks.
                </p>{" "}
                <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", justifyContent: "center" }}>
                  <A className="kf-btn" href="/kontakt">
                    Kërko auditim falas
                  </A>
                  <A className="kf-btn w" href="/cmimet">
                    Llogarit çmimin
                  </A>
                </div>{" "}
                <span style={{ fontSize: "13px", color: "#8A919C" }}>
                  Pa detyrim · Përgjigje brenda 24 orësh · Shqip, English, Македонски
                </span>
              </div>
            </section>
          </>
        )}
        <div style={{ borderTop: "1px solid #E6E8EC" }}>
          <div
            className="kf-wrap kf-pad"
            style={{
              maxWidth: "1200px",
              margin: "0 auto",
              borderLeft: "1px solid #E6E8EC",
              borderRight: "1px solid #E6E8EC",
              padding: "64px 48px 28px",
              display: "flex",
              flexDirection: "column",
              gap: "56px",
            }}
          >
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "32px 24px" }}>
              <div style={{ gridColumn: "span 2", minWidth: "260px", display: "flex", flexDirection: "column", gap: "16px" }}>
                <A
                  href="/"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "9px",
                    fontSize: "15px",
                    fontWeight: "600",
                    letterSpacing: "-0.02em",
                  }}
                >
                  <svg width="22" height="22" viewBox="0 0 32 32" aria-hidden="true">
                    <rect width="32" height="32" rx="8" fill="#0B2A5C" />
                    <circle cx="11" cy="16" r="4.4" fill="#FFFFFF" />
                    <circle cx="21" cy="16" r="4.4" fill="#FFFFFF" />
                    <rect x="11" y="14.7" width="10" height="2.6" fill="#FFFFFF" />
                  </svg>
                  Krijo Studio
                </A>{" "}
                <span style={{ fontSize: "13px", lineHeight: "1.6", color: "#6E7580", maxWidth: "300px" }}>
                  Uebsajte, brend dhe AI për bizneset në Kosovë, Shqipëri dhe Maqedoni të Veriut. Nga Prishtina.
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
                  {($v.socials ?? []).map((s: any, s$i: number) => (
                    <Fragment key={s$i}>
                      <A className="kf-s" href="#" aria-label={s.n}>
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
                    <span style={{ fontSize: "12px", fontWeight: "500", color: "#8A919C", marginBottom: "8px" }}>{c.t}</span>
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
                color: "#8A919C",
              }}
            >
              <span>© <Year /> Krijo Studio · Prishtinë</span>{" "}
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
