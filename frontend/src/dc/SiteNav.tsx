// @ts-nocheck
"use client";
 
// Generated from docs/design-canvas/SiteNav.dc.html, then edited by hand where the page talks to the API.
import { Fragment } from "react";
import { A, DCLogic, on, useDC } from "./runtime";
import { useSite } from "@/components/SiteProvider";
import { isPlaceholder, waLink } from "@/lib/sq";

import "./SiteNav.css";

export class Logic extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { bar: true, lang: "sq", langOpen: false, menu: false };
  }
  mount() {
    try {
      if (localStorage.getItem("krijo-bar-hidden") === "1") this.setState({ bar: false });
    } catch {}
    const close = (e) => {
      if (e.type === "keydown" && e.key !== "Escape") return;
      if (e.type === "click" && e.target.closest?.(".kn-g, [role=menu]")) return;
      if (this.state.langOpen || (e.type === "keydown" && this.state.menu)) this.setState({ langOpen: false, menu: e.type === "keydown" ? false : this.state.menu });
    };
    document.addEventListener("click", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", close);
    };
  }
  renderVals() {
    const cur = this.props.current ?? "home";
    const offer = this.props.site?.offer;
    const st = this.state;
    const items = [
      ["services", "Shërbimet", "/sherbimet"],
      ["ai", "AI Chatbot", "/ai"],
      ["pricing", "Çmimet", "/cmimet"],
      ["work", "Punët", "/punet"],
      ["about", "Rreth nesh", "/rreth-nesh"],
      ["journal", "Blogu", "/blog"],
      ["contact", "Kontakt", "/kontakt"],
    ];
    const langs = [
      ["sq", "Shqip", "SQ"],
      ["en", "English", "EN"],
      ["mk", "Македонски", "MK"],
    ];
    const wa = this.props.site?.business?.whatsapp;
    return {
      wa: isPlaceholder(wa) ? "" : waLink(wa) + "?text=" + encodeURIComponent("Përshëndetje Krijo Studio, dua të pyes për një uebsajt."),
      showBar: st.bar && !!offer?.on && offer.left > 0,
      offerText: offer ? `${offer.pct}% zbritje për ${offer.total} klientët e parë · ${offer.left} vende të lira` : "",
      offerShort: offer ? `−${offer.pct}% për klientët e parë · ${offer.left} vende` : "",
      hideBar: () => {
        this.setState({ bar: false });
        try {
          localStorage.setItem("krijo-bar-hidden", "1");
        } catch {}
      },
      links: items.map(([id, label, href]) => ({ label, href, current: id === cur ? "page" : "false" })),
      langCode: langs.find((l) => l[0] === st.lang)[2],
      langOpen: st.langOpen ? "true" : "false",
      showLang: st.langOpen,
      toggleLang: () => this.setState({ langOpen: !st.langOpen }),
      // English and Macedonian copy is not written yet; the menu shows them as coming soon.
      langs: langs.map(([k, name, code]) => ({
        name,
        code: k === "sq" ? code : "Së shpejti",
        on: k === st.lang ? "true" : "false",
        dis: k !== "sq",
        bg: k === st.lang ? "#F1F2F4" : "transparent",
        pick: () => k === "sq" && this.setState({ lang: k, langOpen: false }),
      })),
      menuOpen: st.menu ? "true" : "false",
      showMenu: st.menu,
      menuIcon: st.menu ? "M6 6l12 12M18 6L6 18" : "M4 8h16M4 16h16",
      toggleMenu: () => this.setState({ menu: !st.menu }),
    };
  }
}

export default function SiteNav(props: any) {
  const ctx = useSite();
  const $v: any = useDC(Logic, { ...props, site: ctx?.site });
  return (
    <div className="pg-sitenav" style={{ display: "contents" }}>
      <a className="kn-skip" href="#main">
        Kalo te përmbajtja
      </a>
      <header className="kn">
        {on($v.showBar) && (
          <>
            <div style={{ background: "#0B2A5C", color: "#FFFFFF" }}>
              <div
                className="kn-bar"
                style={{
                  maxWidth: "1200px",
                  margin: "0 auto",
                  height: "36px",
                  padding: "0 var(--gutter)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "12px",
                  fontSize: "13px",
                  position: "relative",
                }}
              >
                <span className="kn-bar-l" style={{ color: "#C9D6EC" }}>Ofertë themelimi</span>{" "}
                <span className="kn-bar-l" style={{ width: "3px", height: "3px", borderRadius: "50%", background: "#6F86AE" }} />{" "}
                <span className="kn-long">{$v.offerText}</span>
                <span className="kn-short">{$v.offerShort}</span>{" "}
                <A href="/cmimet" style={{ fontWeight: "600", display: "inline-flex", alignItems: "center", gap: "4px", whiteSpace: "nowrap" }}>
                  <span className="kn-long">Shiko paketat</span>
                  <span className="kn-short">Paketat</span>{" "}
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </A>{" "}
                <button
                  type="button"
                  onClick={$v.hideBar}
                  aria-label="Mbyll njoftimin"
                  style={{
                    position: "absolute",
                    right: "12px",
                    top: "4px",
                    width: "28px",
                    height: "28px",
                    border: "0",
                    borderRadius: "6px",
                    background: "transparent",
                    color: "#C9D6EC",
                    fontSize: "18px",
                    lineHeight: "1",
                    cursor: "pointer",
                  }}
                >
                  ×
                </button>
              </div>
            </div>
          </>
        )}
        <div style={{ borderBottom: "1px solid #E6E8EC", background: "rgba(255,255,255,0.92)" }}>
          <nav
            aria-label="Navigimi kryesor"
            style={{
              maxWidth: "1200px",
              margin: "0 auto",
              height: "60px",
              padding: "0 var(--gutter)",
              display: "flex",
              alignItems: "center",
              gap: "24px",
            }}
          >
            <A
              href="/"
              aria-label="Krijo Studio, ballina"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "9px",
                fontSize: "16px",
                fontWeight: "600",
                letterSpacing: "-0.02em",
                flex: "none",
              }}
            >
              <svg width="24" height="24" viewBox="0 0 32 32" aria-hidden="true">
                <rect width="32" height="32" rx="8" fill="#0B2A5C" />
                <circle cx="11" cy="16" r="4.4" fill="#FFFFFF" />
                <circle cx="21" cy="16" r="4.4" fill="#FFFFFF" />
                <rect x="11" y="14.7" width="10" height="2.6" fill="#FFFFFF" />
              </svg>
              {" Krijo Studio"}
            </A>{" "}
            <div className="kn-links" style={{ flex: "1", display: "flex", justifyContent: "center", gap: "2px" }}>
              {($v.links ?? []).map((l: any, l$i: number) => (
                <Fragment key={l$i}>
                  <A className="kn-l" href={l.href} aria-current={l.current}>
                    {l.label}
                  </A>
                </Fragment>
              ))}
            </div>{" "}
            <div style={{ display: "flex", alignItems: "center", gap: "4px", marginLeft: "auto", position: "relative" }}>
              <button className="kn-g" type="button" onClick={$v.toggleLang} aria-expanded={$v.langOpen} aria-label="Gjuha">
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
                </svg>
                {$v.langCode}
              </button>
              {on($v.showLang) && (
                <>
                  <div
                    role="menu"
                    style={{
                      position: "absolute",
                      top: "40px",
                      left: "0",
                      zIndex: "5",
                      minWidth: "180px",
                      padding: "4px",
                      background: "#FFFFFF",
                      borderRadius: "10px",
                      boxShadow: "0 0 0 1px rgba(17,19,24,0.08), 0 12px 32px rgba(17,19,24,0.12)",
                    }}
                  >
                    {($v.langs ?? []).map((g: any, g$i: number) => (
                      <Fragment key={g$i}>
                        <button
                          type="button"
                          role="menuitemradio"
                          aria-checked={g.on}
                          aria-disabled={g.dis}
                          onClick={g.pick}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            width: "100%",
                            height: "34px",
                            padding: "0 10px",
                            border: "0",
                            borderRadius: "7px",
                            background: `${g.bg}`,
                            color: g.dis ? "#9AA0A9" : "#111318",
                            fontSize: "13px",
                            fontWeight: "500",
                            cursor: g.dis ? "default" : "pointer",
                          }}
                        >
                          <span>{g.name}</span>
                          <span style={{ color: "#69717D" }}>{g.code}</span>
                        </button>
                      </Fragment>
                    ))}
                  </div>
                </>
              )}
              {$v.wa && (
                <a className="kn-w" href={$v.wa} target="_blank" rel="noopener noreferrer" aria-label="Na shkruani në WhatsApp">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z" />
                    <path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-2-2l.8-1-1-2z" />
                  </svg>
                </a>
              )}
              <A className="kn-b" href="/#auditimi">
                Auditim falas
              </A>{" "}
              <button
                className="kn-m"
                type="button"
                onClick={$v.toggleMenu}
                aria-expanded={$v.menuOpen}
                aria-label="Menyja"
                style={{
                  alignItems: "center",
                  justifyContent: "center",
                  width: "36px",
                  height: "36px",
                  marginLeft: "4px",
                  border: "0",
                  borderRadius: "8px",
                  background: "#F4F5F7",
                  color: "#111318",
                  cursor: "pointer",
                }}
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d={$v.menuIcon} />
                </svg>
              </button>
            </div>
          </nav>
          {on($v.showMenu) && (
            <>
              <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "8px var(--gutter) 20px", display: "flex", flexDirection: "column" }}>
                {($v.links ?? []).map((l: any, l$i: number) => (
                  <Fragment key={l$i}>
                    <A
                      href={l.href}
                      aria-current={l.current}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        minHeight: "48px",
                        padding: "0 8px",
                        borderBottom: "1px solid #EFF1F3",
                        fontSize: "17px",
                        fontWeight: "500",
                      }}
                    >
                      {l.label}
                      <span style={{ color: "#9AA0A9" }}>→</span>
                    </A>
                  </Fragment>
                ))}
              </div>
            </>
          )}
        </div>
      </header>
    </div>
  );
}
