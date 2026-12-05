// @ts-nocheck
"use client";
 
// Generated from docs/design-canvas/Ai.dc.html, then edited by hand where the page talks to the API.
import Arrow from "@/components/Arrow";
import { Fragment, useEffect } from "react";
import { A, DCLogic, on, useDC } from "./runtime";
import { HeroTitle, useCopy } from "@/components/SiteProvider";
import { api } from "@/lib/api";
import SiteNav from "./SiteNav";
import SiteFooter from "./SiteFooter";
import { PR, eur } from "@/content/prices";
import "./Ai.css";

export class Logic extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { sc: "clinic", ch: "web", extra: [], msg: 60, min: 3, rate: 5, live: [], draft: "", busy: false, conv: {} };
  }
  renderVals() {
    const st = this.state;
    const S = {
      clinic: {
        l: "Klinikë",
        brand: "Vita Dental",
        ini: "V",
        c: "#0F766E",
        time: "21:47",
        secs: 6,
        m: [
          ["u", "Përshëndetje, a keni termin për pastrim dhëmbësh këtë javë?"],
          [
            "b",
            "Përshëndetje! Po, kemi termine të lira: e mërkurë 10:30, e enjte 16:00 ose e premte 09:00. Pastrimi zgjat rreth 45 minuta dhe kushton €35.",
          ],
          ["u", "E mërkura 10:30 më përshtatet."],
          ["b", "U rezervua: e mërkurë, 10:30. Më shkruani emrin dhe numrin e telefonit që t’ju dërgojmë konfirmimin."],
        ],
        q: [
          ["Sa kushton një mbushje?", "Mbushja kushton nga €30 deri në €50, sipas madhësisë. Doktori e konfirmon çmimin pas kontrollit."],
          ["Ku ndodheni?", "Jemi në qendër të Prishtinës. Ka parking para klinikës dhe hyrje pa shkallë."],
          ["Dua të flas me dikë", "Sigurisht. Po e njoftoj recepsionin tani. Dikush do t’ju shkruajë brenda 10 minutave, në orar pune."],
        ],
        a: [
          "Kuptoi kërkesën: pastrim dhëmbësh",
          "Kontrolloi kalendarin e klinikës",
          "Ofroi 3 termine të lira",
          "Rezervoi të mërkurën, 10:30",
          "Caktoi kujtues 24 orë para",
        ],
        lead: "Arta K.",
        req: "Pastrim dhëmbësh · e mërkurë 10:30",
        st: "Rezervuar",
        ok: true,
      },
      rest: {
        l: "Restorant",
        brand: "Restorant Liqeni",
        ini: "L",
        c: "#B4532A",
        time: "18:12",
        secs: 5,
        m: [
          ["u", "A keni tavolinë për 6 persona të shtunën në 20:00?"],
          ["b", "Mirëmbrëma! Të shtunën në 20:00 kemi tavolinë për 6 në tarracë ose brenda. Cilën preferoni?"],
          ["u", "Në tarracë, ju lutem."],
          ["b", "U rezervua: e shtunë 20:00, 6 persona, tarracë. Nëse prishet moti, ju vendosim brenda. Me çfarë emri ta shënoj?"],
        ],
        q: [
          ["A keni menu vegjetariane?", "Po, kemi 6 pjata vegjetariane dhe 2 vegane. Menunë e plotë e gjeni në faqen tonë."],
          ["A pranoni kartë?", "Po, pranojmë kartë, para në dorë dhe pagesë me telefon."],
          ["Dua ta anuloj", "S’ka problem. Më shkruani emrin e rezervimit dhe e anuloj menjëherë."],
        ],
        a: [
          "Kuptoi: rezervim për 6 persona",
          "Kontrolloi tavolinat për të shtunën",
          "Pyeti për preferencën",
          "Rezervoi tarracën, 20:00",
          "Njoftoi kamarierin përgjegjës",
        ],
        lead: "Driton M.",
        req: "Tavolinë 6 persona · e shtunë 20:00",
        st: "Rezervuar",
        ok: true,
      },
      shop: {
        l: "Dyqan",
        brand: "Moda Store",
        ini: "M",
        c: "#4338CA",
        time: "09:03",
        secs: 4,
        m: [
          ["u", "Ku është porosia ime #4821?"],
          ["b", "Porosia #4821 u nis dje nga Prishtina. Pritet të arrijë nesër deri në ora 14:00. Ju dërgova linkun e gjurmimit me email."],
          ["u", "A mund ta ndryshoj adresën?"],
          ["b", "Paketa është në rrugë, ndaj adresën e ndryshon korrieri. Po i dërgoj kërkesën tani dhe ju njoftoj kur ta konfirmojë."],
        ],
        q: [
          ["Sa zgjat kthimi?", "Keni 14 ditë për kthim falas. Produkti duhet të jetë i papërdorur dhe me etiketë."],
          ["A keni madhësinë M?", "Po, madhësia M është në stok: 4 copë në të zezë dhe 2 në blu. Dëshironi ta shtoj në shportë?"],
          ["Dua të flas me dikë", "Sigurisht. Po e kaloj bisedën te ekipi. Dikush ju shkruan brenda 10 minutave."],
        ],
        a: [
          "Gjeti porosinë #4821",
          "Kontrolloi statusin te korrieri",
          "Dha kohën e mbërritjes",
          "Dërgoi kërkesë për ndryshim adrese",
          "Krijoi detyrë për ekipin",
        ],
        lead: "Blerta H.",
        req: "Ndryshim adrese · porosia #4821",
        st: "Në pritje",
        ok: false,
      },
      apt: {
        l: "Apartamente",
        brand: "Apartamentet Deti",
        ini: "D",
        c: "#0369A1",
        time: "23:30",
        secs: 7,
        m: [
          ["u", "Hello, is the apartment free from 12 to 15 August?"],
          ["b", "Hello! Yes, the sea-view apartment is free 12–15 August. 3 nights for €255, cleaning included. Shall I hold it for you?"],
          ["u", "Yes please, for 2 adults."],
          ["b", "Done. It is held for 24 hours for 2 adults. I have sent you the link to confirm with a 30% deposit."],
        ],
        q: [
          ["Is there parking?", "Yes, there is free private parking for one car, right next to the building."],
          ["A ka vend për 4 persona?", "Po, apartamenti me dy dhoma pret deri në 4 persona. Për 12–15 gusht kushton €330."],
          ["Check-in time?", "Check-in is from 14:00 and check-out until 11:00. Early check-in is possible when the apartment is free."],
        ],
        a: [
          "Kuptoi gjuhën: anglisht",
          "Kontrolloi kalendarin e rezervimeve",
          "Llogariti çmimin për 3 net",
          "Mbajti apartamentin 24 orë",
          "Dërgoi linkun për kaparin",
        ],
        lead: "Mysafir nga Gjermania",
        req: "Apartament 12–15 gusht · 2 të rritur",
        st: "Kapar në pritje",
        ok: false,
      },
    };
    const CH = {
      web: ["Faqja", "Në faqen tuaj", "#2458B3", "#EDF2FF"],
      wa: ["WhatsApp", "WhatsApp Business", "#17704A", "#EAF6EF"],
      ig: ["Instagram", "Instagram DM", "#A3266E", "#FBEFF6"],
    };
    const sc = S[st.sc];
    const conv = sc.m.concat(
      ...st.extra.map((i) => [
        ["u", sc.q[i][0]],
        ["b", sc.q[i][1]],
      ]),
    );
    const shown = conv.concat(st.live, st.busy ? [["b", "…"]] : []);
    const API_SC = { clinic: "clinic", rest: "restaurant", shop: "shop", apt: "apartments" };
    const sendLive = async (e) => {
      e.preventDefault();
      const text = this.state.draft.trim();
      if (!text || this.state.busy) return;
      const key = this.state.sc;
      this.setState({ live: this.state.live.concat([["u", text]]), draft: "", busy: true });
      try {
        const r = await api("/api/public/chat", { body: { message: text, conversation: this.state.conv[key] || null, scenario: API_SC[key] } });
        if (this.state.sc !== key) return this.setState({ busy: false });
        this.setState({ live: this.state.live.concat([["b", r.reply]]), busy: false, conv: { ...this.state.conv, [key]: r.conversation } });
      } catch (err) {
        this.setState({ live: this.state.live.concat([["b", err.message]]), busy: false });
      }
    };
    const msgs = shown.map(([w, t]) =>
      w === "u"
        ? { t, al: "flex-end", br: "14px 14px 4px 14px", bg: "#0B2A5C", fg: "#FFFFFF", sh: "none" }
        : { t, al: "flex-start", br: "14px 14px 14px 4px", bg: "#FFFFFF", fg: "#111318", sh: "0 0 0 1px rgba(17,19,24,.07)" },
    );
    const chips = sc.q
      .map(([q], i) => ({ q, i, ask: () => this.setState({ extra: st.extra.concat(i) }) }))
      .filter((c) => !st.extra.includes(c.i));
    const ch = CH[st.ch];

    const hrsRaw = ((st.msg * 30 * st.min) / 60) * 0.7;
    const hrs = Math.round(hrsRaw);
    const val = Math.round(hrsRaw * st.rate);
    const tier = st.msg <= 50 ? PR.ai.start : st.msg <= 150 ? PR.ai.rezervime : PR.ai.pro;
    const pk = [tier.name, tier.eur, tier.monthly];
    const net = val - pk[2];
    const months = net > 0 ? Math.max(1, Math.ceil(pk[1] / net)) : 0;
    const saved = net.toLocaleString("de-DE");
    // whole sentences, so a translation can put the numbers where its grammar wants them
    const verdict =
      net <= 0
        ? "Me këtë volum, asistenti nuk ia vlen ende. Një përgjigje automatike në WhatsApp mjafton, dhe jua ngremë falas me uebfaqen."
        : months === 1
          ? `Me ${st.msg} mesazhe në ditë, paketa ${pk[0]} kthen koston e ngritjes brenda një muaji dhe pastaj kursen rreth €${saved} në muaj.`
          : `Me ${st.msg} mesazhe në ditë, paketa ${pk[0]} kthen koston e ngritjes për rreth ${months} muaj dhe pastaj kursen rreth €${saved} në muaj.`;
    const F = (arr) => arr.map((t) => ({ t }));
    const icon = {
      eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
      hand: "M8 11V5a2 2 0 1 1 4 0v5M12 10V4a2 2 0 1 1 4 0v7M16 9a2 2 0 1 1 4 0v5a7 7 0 0 1-7 7h-1a7 7 0 0 1-6-3l-2.5-4a2 2 0 0 1 3.4-2L8 14",
      book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 19V5M8 7h7",
      lock: "M6 11h12v9H6zM8 11V8a4 4 0 1 1 8 0v3",
    };

    return {
      scens: Object.keys(S).map((k) => ({
        l: S[k].l,
        on: st.sc === k ? "true" : "false",
        pick: () => this.setState({ sc: k, extra: [], live: [], busy: false }),
      })),
      chans: Object.keys(CH).map((k) => ({ l: CH[k][0], on: st.ch === k ? "true" : "false", pick: () => this.setState({ ch: k }) })),
      sc: { ...sc, lini: sc.lead[0], stc: sc.ok ? "#17704A" : "#8A5A12", stb: sc.ok ? "#EAF6EF" : "#FBF3E4" },
      ch: { l: ch[1], c: ch[2], bg: ch[3] },
      msgs,
      draft: st.draft,
      setDraft: (e) => this.setState({ draft: e.target.value }),
      sendLive,
      busy: st.busy,
      chips,
      hasChips: chips.length > 0,
      acts: sc.a.map((t, i) => ({ n: i + 1, t, s: "0:0" + Math.min(9, i + 1 + Math.floor(i / 2)) })),
      where: ["Uebfaqja juaj", "WhatsApp Business", "Instagram", "Messenger", "Viber", "Email"].map((n) => ({ n })),
      can: F([
        "Përgjigjet për çmime, orare, adresë dhe shërbime",
        "Rezervon termine dhe tavolina në kalendarin tuaj",
        "Kupton shqipen me gabime, pa ë dhe ç",
        "Flet anglisht dhe gjermanisht me turistët dhe klientët",
        "Merr emrin dhe numrin e klientit dhe jua dërgon menjëherë",
        "Dërgon kujtues para terminit dhe ul mungesat",
        "Ju kalon bisedën kur klienti kërkon njeri",
      ]),
      cant: F([
        "Nuk shpik çmime, oferta apo zbritje",
        "Nuk jep diagnoza mjekësore ose këshilla ligjore",
        "Nuk pranon pagesa brenda bisedës",
        "Nuk fsheh që është asistent virtual",
        "Nuk vazhdon kur klienti është i pakënaqur: ju thërret juve",
        "Nuk përdor bisedat për asgjë tjetër pa lejen tuaj",
      ]),
      steps: [
        {
          n: "01",
          h: "Mbledhim përgjigjet",
          p: "Një pyetësor me shkrim për çmimet, oraret, rregullat dhe pyetjet që ju bëjnë më shpesh.",
          d: "Ditët 1–3",
        },
        {
          n: "02",
          h: "E ndërtojmë dhe lidhim",
          p: "E lidhim me kalendarin, WhatsApp-in ose faqen tuaj dhe e mësojmë me tonin e biznesit.",
          d: "Ditët 4–7",
        },
        {
          n: "03",
          h: "E testoni 7 ditë",
          p: "Ju dhe ekipi i bëni pyetje të vështira. Çdo përgjigje që nuk ju pëlqen e ndryshojmë.",
          d: "Ditët 8–14",
        },
        {
          n: "04",
          h: "Lansim dhe raport",
          p: "Asistenti fillon me klientët. Raportin e merrni çdo muaj ose çdo javë, sipas paketës.",
          d: "Pas ditës 14",
        },
      ],
      msg: st.msg,
      min: st.min,
      rate: st.rate,
      setMsg: (e) => this.setState({ msg: Number(e.target.value) }),
      setMin: (e) => this.setState({ min: Number(e.target.value) }),
      setRate: (e) => this.setState({ rate: Number(e.target.value) }),
      hrs,
      val: val.toLocaleString("de-DE"),
      sug: pk[0] + " · " + eur(pk[1]) + " një herë",
      fee: pk[2],
      verdict,
      plans: [
        {
          n: "Start",
          d: "Për pyetjet e shpeshta, ditë e natë.",
          a: eur(PR.ai.start.eur),
          m: eur(PR.ai.start.monthly),
          cta: "Fillo me Start",
          f: F([
            "Përgjigje për çmime, orare dhe shërbime",
            "1 kanal: faqja ose WhatsApp",
            "Shqip dhe anglisht",
            "Deri në " + PR.ai.start.chats.toLocaleString("de-DE") + " biseda në muaj",
            "Kalim te njeriu me një klik",
            "Raport mujor",
          ]),
        },
        {
          n: "Rezervime",
          d: "Për klinika, sallone dhe restorante.",
          a: eur(PR.ai.rezervime.eur),
          m: eur(PR.ai.rezervime.monthly),
          hot: true,
          cta: "Zgjidh Rezervime",
          f: F([
            "Gjithçka në Start",
            "Rezervime në kalendarin tuaj",
            "2 kanale dhe 3 gjuhë",
            "Deri në " + PR.ai.rezervime.chats.toLocaleString("de-DE") + " biseda në muaj",
            "Kujtues me email",
            "Raport javor",
          ]),
        },
        {
          n: "Pro",
          d: "Për dyqane dhe biznese me shumë kanale.",
          a: eur(PR.ai.pro.eur),
          m: eur(PR.ai.pro.monthly),
          cta: "Zgjidh Pro",
          f: F([
            "Gjithçka në Rezervime",
            "Të gjitha kanalet",
            "Lidhje me CRM, dyqan ose POS",
            "Deri në " + PR.ai.pro.chats.toLocaleString("de-DE") + " biseda në muaj",
            "Veprime me porosi: statuse, kthime",
            "Përmirësim mujor i përgjigjeve",
          ]),
        },
      ].map((p) => ({
        ...p,
        hot: !!p.hot,
        bg: p.hot ? "#F5F8FF" : "#FFFFFF",
        edge: p.hot ? "#CFD9F8" : "#E6E8EC",
        btnc: p.hot ? "btn" : "btn w",
      })),
      safe: [
        { h: "Ju shihni çdo bisedë", p: "Bisedat ruhen dhe jua dërgojmë të plota kur t’i kërkoni.", i: icon.eye },
        { h: "Njeriu merr kontrollin", p: "Kur pyetja është e vështirë, asistenti ndalon dhe ju njofton menjëherë.", i: icon.hand },
        { h: "Vetëm nga burimet tuaja", p: "Përgjigjet bazohen vetëm te çmimet, oraret dhe informacioni që na jepni.", i: icon.book },
        { h: "Privatësia e klientëve", p: "Klienti e di që flet me asistent. Bisedat fshihen pas afatit që zgjidhni.", i: icon.lock },
      ],
      faq: [
        {
          q: "A e kupton klienti që flet me asistent?",
          a: "Po. Asistenti prezantohet si asistent virtual që në mesazhin e parë. Klienti mund të kërkojë të flasë me një person kur të dojë.",
        },
        {
          q: "Kur ia kalon bisedën një njeriu?",
          a: "Kur nuk e gjen përgjigjen te informacioni që keni miratuar ose kur klienti kërkon një person. Bisedën e merr personi që caktoni ju. Para lansimit e provojmë edhe këtë kalim.",
        },
        {
          q: "A përfshihen tarifat e WhatsApp-it?",
          a: "Pagesa mujore përfshin kostot e modelit AI. Tarifat që Meta mund të llogarisë për WhatsApp Business nuk përfshihen, përveç nëse shkruhen në ofertë.",
        },
        {
          q: "Çfarë ndodh nëse jep përgjigje të gabuar?",
          a: "Gjatë 7 ditëve të testimit kontrollojmë çdo përgjigje bashkë. Pas lansimit, çdo përgjigje që shënoni si të gabuar e korrigjojmë.",
        },
        {
          q: "A punon me shqipen e folur dhe me gabime?",
          a: "Po. E testojmë me mesazhe të vërteta si “a keni termin nesr” ose me shkronja pa ë dhe ç. Kupton edhe anglishten dhe gjermanishten.",
        },
        {
          q: "A më duhet uebfaqe për ta përdorur?",
          a: "Jo. Mund ta lidhim vetëm me WhatsApp Business ose Instagram. Nëse keni uebfaqe, e vendosim edhe aty.",
        },
        {
          q: "Çfarë përfshin pagesa mujore?",
          a: "Kostot e modelit AI, hosting-un, mirëmbajtjen dhe përditësimin e përgjigjeve kur ndryshojnë çmimet ose oraret.",
        },
        { q: "A mund ta ndal kur të dua?", a: "Po. Nuk ka kontratë vjetore. E ndalni me një mesazh dhe ju dorëzojmë të gjitha bisedat." },
      ],
    };
  }
}

export default function Ai(props: any) {
  const $v: any = useDC(Logic, props);
  const { t, ed } = useCopy("ai");
  const count = ($v.msgs ?? []).length;
  useEffect(() => {
    const box = document.querySelector(".pg-ai .ai-msgs");
    if (box) box.scrollTop = box.scrollHeight;
  }, [count]);
  return (
    <div className="pg-ai" style={{ display: "contents" }}>
      <div className="k">
        <SiteNav current="services" />{" "}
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
              <span style={{ color: "#111318" }}>AI Chatbot</span>
            </nav>{" "}
            <h1 className="h1" style={{ maxWidth: "1140px" }}>
{ed("h") ? (<HeroTitle text={t("h")} />) : (<>{"Chatboti përgjigjet "}
              <span className="mk">24 orë</span>.<br />
              <span className="g">Në faqe, WhatsApp dhe Instagram.</span></>)}
</h1>{" "}
            <p className="lead" style={{ maxWidth: "620px" }}>{t("sub")}</p>{" "}
            <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", justifyContent: "center" }}>
              <A className="btn lg" href="#demo">
                Provo demonstrimin
              </A>
              <A className="btn w lg" href="#paketat">
                Shiko paketat
              </A>
            </div>{" "}
            <span className="xs">Nga {eur(PR.ai.start.eur)} + {eur(PR.ai.start.monthly)} / muaj · 7 ditë testim para lansimit · Pa kontratë vjetore</span>
          </section>{" "}
          <section id="demo" style={{ padding: "0 var(--gutter) 96px" }}>
            <div
              style={{
                borderRadius: "16px",
                padding: "28px",
                background: "radial-gradient(70% 90% at 50% 100%, #D6E0FA 0%, #EEF2FD 45%, #F7F8FC 75%)",
                boxShadow: "inset 0 0 0 1px #E6E8EC",
                display: "flex",
                flexDirection: "column",
                gap: "22px",
              }}
            >
              <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", justifyContent: "space-between", alignItems: "center" }}>
                <div className="seg" role="group" aria-label="Skenari">
                  {($v.scens ?? []).map((s: any, s$i: number) => (
                    <Fragment key={s$i}>
                      <button type="button" aria-pressed={s.on} onClick={s.pick}>
                        {s.l}
                      </button>
                    </Fragment>
                  ))}
                </div>{" "}
                <div className="seg" role="group" aria-label="Kanali">
                  {($v.chans ?? []).map((c: any, c$i: number) => (
                    <Fragment key={c$i}>
                      <button type="button" aria-pressed={c.on} onClick={c.pick}>
                        {c.l}
                      </button>
                    </Fragment>
                  ))}
                </div>
              </div>{" "}
              <div
                className="two"
                style={{ display: "grid", gridTemplateColumns: "400px minmax(0, 1fr)", gap: "22px", alignItems: "stretch" }}
              >
                <div
                  className="sheet"
                  style={{ borderRadius: "24px", height: "600px", display: "flex", flexDirection: "column", overflow: "hidden" }}
                >
                  <div
                    style={{ display: "flex", alignItems: "center", gap: "11px", padding: "14px 16px", borderBottom: "1px solid #EFF1F3" }}
                  >
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: "36px",
                        height: "36px",
                        borderRadius: "50%",
                        background: `${$v.sc.c}`,
                        color: "#FFFFFF",
                        fontSize: "14px",
                        fontWeight: "600",
                      }}
                    >
                      {$v.sc.ini}
                    </span>{" "}
                    <span style={{ flex: "1", display: "flex", flexDirection: "column", gap: "1px", textAlign: "left" }}>
                      <span style={{ fontSize: "14px", fontWeight: "600" }}>{$v.sc.brand}</span>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "5px", fontSize: "12px", color: "#5B6270" }}>
                        <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#1F9D61" }} />
                        Asistent virtual · përgjigjet menjëherë
                      </span>
                    </span>{" "}
                    <span
                      style={{
                        fontSize: "11px",
                        fontWeight: "600",
                        color: `${$v.ch.c}`,
                        padding: "3px 8px",
                        borderRadius: "6px",
                        background: `${$v.ch.bg}`,
                      }}
                    >
                      {$v.ch.l}
                    </span>
                  </div>{" "}
                  <div
                    className="ai-msgs"
                    aria-live="polite"
                    style={{
                      flex: "1",
                      overflowY: "auto",
                      padding: "16px",
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                      background: "#F7F8FA",
                    }}
                  >
                    <span style={{ alignSelf: "center", fontSize: "11px", color: "#5B6270", padding: "2px 0 6px" }}>
                      {"Sot · "}
                      {$v.sc.time}
                    </span>
                    {($v.msgs ?? []).map((m: any, m$i: number) => (
                      <Fragment key={m$i}>
                        <div
                          style={{
                            alignSelf: `${m.al}`,
                            maxWidth: "82%",
                            padding: "9px 12px",
                            borderRadius: `${m.br}`,
                            background: `${m.bg}`,
                            color: `${m.fg}`,
                            boxShadow: `${m.sh}`,
                            fontSize: "13.5px",
                            lineHeight: "1.45",
                            textAlign: "left",
                          }}
                        >
                          {m.t}
                        </div>
                      </Fragment>
                    ))}
                  </div>{" "}
                  <div
                    style={{
                      padding: "10px 12px 12px",
                      borderTop: "1px solid #EFF1F3",
                      display: "flex",
                      flexDirection: "column",
                      gap: "10px",
                    }}
                  >
                    {on($v.hasChips) && (
                      <>
                        <div style={{ display: "flex", gap: "6px", overflowX: "auto", scrollbarWidth: "none" }}>
                          {($v.chips ?? []).map((q: any, q$i: number) => (
                            <Fragment key={q$i}>
                              <button type="button" className="qchip" onClick={q.ask}>
                                {q.q}
                              </button>
                            </Fragment>
                          ))}
                        </div>
                      </>
                    )}
                    <form
                      onSubmit={$v.sendLive}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        height: "40px",
                        padding: "0 6px 0 14px",
                        borderRadius: "999px",
                        background: "#F4F5F7",
                        color: "#5B6270",
                        fontSize: "13px",
                      }}
                    >
                      <input
                        value={$v.draft}
                        onChange={$v.setDraft}
                        maxLength={500}
                        placeholder="Shkruani një pyetje…"
                        aria-label="Pyetje për asistentin"
                        style={{ flex: "1", minWidth: "0", border: "0", outline: "none", background: "transparent", fontSize: "13px", color: "#111318" }}
                      />
                      <button
                        type="submit"
                        aria-label="Dërgo"
                        disabled={$v.busy}
                        style={{
                          border: "0",
                          padding: "0",
                          cursor: "pointer",
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: "30px",
                          height: "30px",
                          borderRadius: "50%",
                          background: "#0B2A5C",
                          color: "#FFFFFF",
                        }}
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M5 12h14M13 6l6 6-6 6" />
                        </svg>
                      </button>
                    </form>
                  </div>
                </div>{" "}
                <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  <div className="sheet" style={{ padding: "22px 24px", flex: "1" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
                      <span style={{ fontSize: "15px", fontWeight: "600" }}>Çfarë bëri asistenti</span>
                      <span className="xs">
                        {"në "}
                        {$v.sc.secs}
                        {" sekonda"}
                      </span>
                    </div>{" "}
                    <div style={{ display: "flex", flexDirection: "column" }}>
                      {($v.acts ?? []).map((a: any, a$i: number) => (
                        <Fragment key={a$i}>
                          <div
                            style={{
                              display: "flex",
                              gap: "12px",
                              alignItems: "flex-start",
                              padding: "11px 0",
                              borderTop: "1px solid #EFF1F3",
                            }}
                          >
                            <span
                              style={{
                                flex: "none",
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                width: "22px",
                                height: "22px",
                                borderRadius: "6px",
                                background: "#EDF2FF",
                                color: "#2458B3",
                                fontSize: "11px",
                                fontWeight: "700",
                              }}
                            >
                              {a.n}
                            </span>
                            <span style={{ flex: "1", fontSize: "14px", color: "#2A2E35" }}>{a.t}</span>
                            <span className="xs">{a.s}</span>
                          </div>
                        </Fragment>
                      ))}
                    </div>
                  </div>{" "}
                  <div className="sheet" style={{ padding: "18px 20px", display: "flex", flexDirection: "column", gap: "12px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: "13px", fontWeight: "600", color: "#5B6270" }}>Kontakt i ri, ju njofton menjëherë</span>
                      <span
                        style={{
                          fontSize: "12px",
                          fontWeight: "600",
                          color: `${$v.sc.stc}`,
                          padding: "3px 9px",
                          borderRadius: "999px",
                          background: `${$v.sc.stb}`,
                        }}
                      >
                        {$v.sc.st}
                      </span>
                    </div>{" "}
                    <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: "38px",
                          height: "38px",
                          borderRadius: "50%",
                          background: "#EFF1F3",
                          color: "#4A5059",
                          fontSize: "14px",
                          fontWeight: "600",
                        }}
                      >
                        {$v.sc.lini}
                      </span>
                      <span style={{ display: "flex", flexDirection: "column", gap: "2px", textAlign: "left" }}>
                        <span style={{ fontSize: "15px", fontWeight: "600" }}>{$v.sc.lead}</span>
                        <span className="sm">{$v.sc.req}</span>
                      </span>
                    </div>
                  </div>{" "}
                  <span className="xs" style={{ textAlign: "left" }}>
                    Demo me biznese të shpikura. Bisedat e nisura janë shembuj të shkruar nga ne. Klikoni pyetjet blu ose shkruani vetë: përgjigjet asistenti i vërtetë.
                  </span>
                </div>
              </div>
            </div>
          </section>{" "}
          <section
            style={{
              borderTop: "1px solid #E6E8EC",
              padding: "28px var(--gutter)",
              display: "flex",
              flexWrap: "wrap",
              gap: "14px 40px",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span className="xs" style={{ fontWeight: "500" }}>
              Punon në
            </span>
            {($v.where ?? []).map((w: any, w$i: number) => (
              <Fragment key={w$i}>
                <span style={{ fontSize: "16px", fontWeight: "600", letterSpacing: "-0.02em", color: "#4A5059" }}>{w.n}</span>
              </Fragment>
            ))}
          </section>{" "}
          <section className="sec">
            <div style={{ display: "flex", flexDirection: "column", gap: "14px", maxWidth: "680px", marginBottom: "48px" }}>
              <span className="tag" style={{ alignSelf: "flex-start" }}>
                Sinqerisht
              </span>{" "}
              <h2 className="h2">
                {"Çfarë bën. "}
                <span className="g">Dhe çfarë nuk bën kurrë.</span>
              </h2>{" "}
              <p className="p">Para lansimit vendosim bashkë për çfarë përgjigjet asistenti dhe kur jua kalon bisedën juve.</p>
            </div>{" "}
            <div className="rule two" style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}>
              <div style={{ padding: "32px", display: "flex", flexDirection: "column", gap: "14px" }}>
                <span className="h3">Bën</span>
                {($v.can ?? []).map((x: any, x$i: number) => (
                  <Fragment key={x$i}>
                    <span className="ck">{x.t}</span>
                  </Fragment>
                ))}
              </div>{" "}
              <div style={{ padding: "32px", display: "flex", flexDirection: "column", gap: "14px", background: "#FAFAFB" }}>
                <span className="h3">Nuk bën</span>
                {($v.cant ?? []).map((x: any, x$i: number) => (
                  <Fragment key={x$i}>
                    <span className="ck no">{x.t}</span>
                  </Fragment>
                ))}
              </div>
            </div>
          </section>{" "}
          <section className="sec">
            <div style={{ display: "flex", flexDirection: "column", gap: "14px", maxWidth: "680px", marginBottom: "48px" }}>
              <span className="tag" style={{ alignSelf: "flex-start" }}>
                Si e ndërtojmë
              </span>{" "}
              <h2 className="h2">
                {"Gati për dy javë. "}
                <span className="g">Pa asnjë rresht kod nga ju.</span>
              </h2>
            </div>{" "}
            <div className="rule two" style={{ gridTemplateColumns: "repeat(4, minmax(0, 1fr))" }}>
              {($v.steps ?? []).map((s: any, s$i: number) => (
                <Fragment key={s$i}>
                  <div style={{ padding: "28px 24px", display: "flex", flexDirection: "column", gap: "10px", minHeight: "230px" }}>
                    <span style={{ fontSize: "13px", fontWeight: "600", color: "#2458B3" }}>{s.n}</span>
                    <span style={{ fontSize: "18px", fontWeight: "600", letterSpacing: "-0.015em" }}>{s.h}</span>
                    <span className="sm">{s.p}</span>
                    <span className="xs" style={{ marginTop: "auto" }}>
                      {s.d}
                    </span>
                  </div>
                </Fragment>
              ))}
            </div>
          </section>{" "}
          <section className="sec" style={{ background: "#FAFAFB" }}>
            <div
              className="two"
              style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 1fr)", gap: "56px", alignItems: "center" }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <span className="tag" style={{ alignSelf: "flex-start" }}>
                  Llogaritni
                </span>{" "}
                <h2 className="h2">
                  {"Sa kohë ju kthen? "}
                  <span className="g">Llogariteni vetë.</span>
                </h2>{" "}
                <p className="p">
                  Lëvizni rrëshqitësit sipas biznesit tuaj. Llogaritja supozon që asistenti trajton 70% të pyetjeve dhe pjesën tjetër jua
                  kalon juve.
                </p>{" "}
                <div style={{ display: "flex", flexDirection: "column", gap: "26px", marginTop: "18px" }}>
                  <label className="lbl" style={{ gap: "12px" }}>
                    <span style={{ display: "flex", justifyContent: "space-between" }}>
                      <span>Mesazhe në ditë</span>
                      <span style={{ color: "#2458B3" }}>{$v.msg}</span>
                    </span>
                    <input className="rng" type="range" min="10" max="200" step="5" style={{ "--p": ($v.msg - 10) / 190 } as any} value={$v.msg ?? ""} onChange={$v.setMsg} />
                  </label>{" "}
                  <label className="lbl" style={{ gap: "12px" }}>
                    <span style={{ display: "flex", justifyContent: "space-between" }}>
                      <span>Minuta për një përgjigje</span>
                      <span style={{ color: "#2458B3" }}>
                        {$v.min}
                        {" min"}
                      </span>
                    </span>
                    <input className="rng" type="range" min="1" max="6" step="1" style={{ "--p": ($v.min - 1) / 5 } as any} value={$v.min ?? ""} onChange={$v.setMin} />
                  </label>{" "}
                  <label className="lbl" style={{ gap: "12px" }}>
                    <span style={{ display: "flex", justifyContent: "space-between" }}>
                      <span>Kosto e një ore pune</span>
                      <span style={{ color: "#2458B3" }}>€{$v.rate}</span>
                    </span>
                    <input className="rng" type="range" min="3" max="12" step="1" style={{ "--p": ($v.rate - 3) / 9 } as any} value={$v.rate ?? ""} onChange={$v.setRate} />
                  </label>
                </div>
              </div>{" "}
              <div className="sheet" style={{ padding: "28px", display: "flex", flexDirection: "column", gap: "20px" }}>
                <div className="rule" style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))", borderRadius: "12px" }}>
                  <div
                    style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "6px" }}
                  >
                    <span className="xs">Kohë e kursyer në muaj</span>
                    <span style={{ fontSize: "38px", lineHeight: "1", fontWeight: "600", letterSpacing: "-0.04em" }}>
                      {$v.hrs}
                      {" orë"}
                    </span>
                  </div>{" "}
                  <div
                    style={{ padding: "20px", display: "flex", flexDirection: "column", gap: "6px" }}
                  >
                    <span className="xs">Vlera e kësaj kohe</span>
                    <span style={{ fontSize: "38px", lineHeight: "1", fontWeight: "600", letterSpacing: "-0.04em" }}>€{$v.val}</span>
                  </div>
                </div>{" "}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "12px",
                    padding: "14px 0",
                    borderBottom: "1px solid #EFF1F3",
                    fontSize: "14px",
                  }}
                >
                  <span style={{ color: "#4A5059" }}>Paketa e sugjeruar</span>
                  <span style={{ fontWeight: "600" }}>{$v.sug}</span>
                </div>{" "}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: "12px",
                    padding: "0 0 14px",
                    borderBottom: "1px solid #EFF1F3",
                    fontSize: "14px",
                  }}
                >
                  <span style={{ color: "#4A5059" }}>Kosto mujore e paketës</span>
                  <span style={{ fontWeight: "600" }}>
                    €{$v.fee}
                    {" / muaj"}
                  </span>
                </div>{" "}
                <p style={{ margin: "0", fontSize: "15px", lineHeight: "1.55", color: "#2A2E35" }}>{$v.verdict}</p>{" "}
                <A className="btn" href="/kontakt" style={{ alignSelf: "flex-start" }}>
                  Na shkruani për biznesin tuaj
                </A>{" "}
                <span className="xs">Numra orientues për të krahasuar, jo premtim. Rezultati varet nga lloji i pyetjeve.</span>
              </div>
            </div>
          </section>{" "}
          <section id="paketat" className="sec">
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                textAlign: "center",
                gap: "14px",
                marginBottom: "48px",
              }}
            >
              <span className="tag">Paketat</span>{" "}
              <h2 className="h2">
                {"Një herë për ngritjen. "}
                <span className="g">Pastaj një çmim i qartë në muaj.</span>
              </h2>{" "}
              <p className="p" style={{ maxWidth: "560px" }}>
                Pagesa mujore mbulon modelin AI, hosting-un dhe përditësimin e përgjigjeve kur ndryshojnë çmimet ose oraret.
              </p>
            </div>{" "}
            <div className="plan3">
              {($v.plans ?? []).map((p: any, p$i: number) => (
                <Fragment key={p$i}>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "20px",
                      padding: "26px",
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
                    <p className="sm" style={{ margin: "-10px 0 0" }}>
                      {p.d}
                    </p>{" "}
                    <div style={{ display: "flex", alignItems: "baseline", gap: "8px", flexWrap: "wrap" }}>
                      <span style={{ fontSize: "40px", lineHeight: "1", fontWeight: "600", letterSpacing: "-0.04em" }}>{p.a}</span>
                      <span style={{ fontSize: "15px", fontWeight: "500", color: "#5B6270" }}>
                        {"+ "}
                        {p.m}
                        {" / muaj"}
                      </span>
                    </div>{" "}
                    <A className={p.btnc} href="/kontakt" style={{ width: "100%" }}>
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
            <p className="xs" style={{ textAlign: "center", margin: "20px 0 0" }}>
              Bisedat mbi limitin: {eur(PR.ai.extraPer100)} për çdo 100 biseda shtesë. Oferta e themelimit −20% vlen për koston e ngritjes, jo për pagesën mujore.
            </p>
          </section>{" "}
          <section className="sec">
            <div style={{ display: "flex", flexDirection: "column", gap: "16px", marginBottom: "40px", maxWidth: "640px" }}>
              <span className="tag" style={{ alignSelf: "flex-start" }}>
                Siguria
              </span>
              <h2 className="h2">
                {"Si e kontrolloni "}
                <span className="g">asistentin tuaj.</span>
              </h2>
            </div>{" "}
            <div className="rule two" style={{ gridTemplateColumns: "repeat(4, minmax(0, 1fr))" }}>
              {($v.safe ?? []).map((s: any, s$i: number) => (
                <Fragment key={s$i}>
                  <div style={{ padding: "28px 24px", display: "flex", flexDirection: "column", gap: "12px" }}>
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
                        <path d={s.i} />
                      </svg>
                    </span>
                    <span style={{ fontSize: "16px", fontWeight: "600" }}>{s.h}</span>
                    <span className="sm">{s.p}</span>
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
                  Pyetje për asistentin
                </h2>{" "}
                <p className="p">Duam që ta dini saktë çfarë merrni, para se të paguani.</p>{" "}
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
