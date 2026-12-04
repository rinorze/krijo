// @ts-nocheck
"use client";
 
// Generated from docs/design-canvas/Contact.dc.html, then edited by hand where the page talks to the API.
import { Fragment } from "react";
import { A, DCLogic, on, useDC } from "./runtime";
import { HeroTitle, useCopy, useSite } from "@/components/SiteProvider";
import { isPlaceholder, viberLink, waLink } from "@/lib/sq";
import ProjectForm from "@/components/ProjectForm";
import ChatQR from "@/components/ChatQR";
import SiteNav from "./SiteNav";
import SiteFooter from "./SiteFooter";
import "./Contact.css";

export class Logic extends DCLogic {
  renderVals() {
    const biz = this.props.site?.business || {};
    const chat = [
      !isPlaceholder(biz.whatsapp) && {
        n: "WhatsApp",
        v: "Shkruani tani",
        s: "Më i shpejti për pyetje të shkurtra",
        h: waLink(biz.whatsapp),
        i: "M4 20l1.3-4A8 8 0 1 1 8 18.7zM9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-2-2l.8-1-1-2z",
      },
      !isPlaceholder(biz.viber) && {
        n: "Viber",
        v: "Shkruani në Viber",
        s: "Nëse Viberi është aplikacioni juaj",
        h: viberLink(biz.viber),
        i: "M12 3C7 3 3 6.6 3 11c0 2.4 1.2 4.6 3 6v4l3.5-2.1c.8.2 1.6.3 2.5.3 5 0 9-3.6 9-8s-4-8-9-8z",
      },
      !isPlaceholder(biz.email) && {
        n: "Email",
        v: biz.email,
        s: "Për kërkesa të detajuara dhe dokumente",
        h: "mailto:" + biz.email,
        i: "M4 6h16v12H4zM4 7l8 6 8-6",
      },
    ].filter(Boolean);
    return {
      chans: chat,
      wa: isPlaceholder(biz.whatsapp) ? "" : waLink(biz.whatsapp),
      chanCols: Math.max(chat.length, 1),
      nextSteps: [
        {
          n: "01",
          h: "Lexojmë kërkesën",
          p: "Shohim faqen tuaj aktuale, konkurrencën dhe çfarë kërkojnë klientët tuaj në Google.",
          t: "Në ditë pune",
        },
        {
          n: "02",
          h: "Disa pyetje me mesazh",
          p: "Nëse na mungon diçka, ju shkruajmë pyetjet në kanalin që zgjodhët. U përgjigjeni kur keni kohë.",
          t: "Kur ju përshtatet",
        },
        {
          n: "03",
          h: "Ofertë fikse me shkrim",
          p: "Çmimi, afati dhe çfarë përfshihet, në një faqe. E pranoni vetëm nëse ju bind.",
          t: "Pas pyetjeve",
        },
      ],
      faq: [
        {
          q: "A paguaj diçka për auditimin ose ofertën?",
          a: "Jo. Auditimi dhe oferta janë falas dhe pa detyrim. Paguani vetëm nëse e pranoni ofertën.",
        },
        {
          q: "Pse nuk bëni thirrje?",
          a: "Sepse me shkrim nuk humbet asgjë. Çdo kërkesë, çmim dhe afat mbetet në bisedë, dhe ju përgjigjeni kur keni kohë, pa caktuar orar.",
        },
        {
          q: "Çfarë duhet të përgatis?",
          a: "Asgjë të veçantë. Nëse keni logo, fotografi ose faqe që ju pëlqejnë, na i dërgoni në mesazh. Na ndihmojnë të kuptojmë shijen tuaj.",
        },
        {
          q: "A punoni me biznese jashtë Vushtrrisë?",
          a: "Po. Punojmë online, kështu që pranojmë projekte nga kudo.",
        },
        {
          q: "Si i përdorni të dhënat që ju dërgoj?",
          a: "Vetëm për t’ju kthyer përgjigje dhe për ofertën. I ndajmë vetëm me shërbimet që e mbajnë faqen në punë, të listuara te Privatësia, dhe i fshijmë kur ta kërkoni.",
        },
        {
          q: "E kujt është faqja?",
          a: "Domeni regjistrohet në emrin tuaj. Pas pagesës së plotë, edhe dizajni final, kodi i shkruar për faqen tuaj dhe tekstet e grafikat e krijuara për të janë tuajat. Në dorëzim ju japim të gjitha qasjet.",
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
                  Na shkruani.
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
              <div id="chat" className="sheet" style={{ padding: "28px", display: "flex", flexDirection: "column", gap: "18px" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <span className="h3">Më shpejt se formulari</span>
                  <span className="sm">
                    Na shkruani direkt, me fjalët tuaja. Nuk bëjmë thirrje telefonike ose video: çmimi, afati dhe çdo ndryshim mbeten të shkruara në
                    bisedë.
                  </span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {($v.chans ?? []).map((c: any, c$i: number) => (
                    <A key={c$i} className={c$i === 0 ? "btn lg" : "btn w lg"} href={c.h} style={{ width: "100%", justifyContent: "center" }}>
                      {c.n === "Email" ? "Dërgo email" : "Shkruani në " + c.n}
                    </A>
                  ))}
                </div>
                {$v.wa && <ChatQR url={$v.wa} label="Kodi QR për bisedën në WhatsApp" />}
                <span className="xs">Ju përgjigjemi personalisht, në ditë pune.</span>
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
