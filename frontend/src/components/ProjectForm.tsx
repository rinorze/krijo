"use client";
// The /kontakt project form: one question per screen, mostly tap-to-answer, contact details last.
// Short choices move on by themselves; the form only asks for typing at the end, once people are invested.
import Arrow from "@/components/Arrow";
import { A } from "@/dc/runtime";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { api, honeypot } from "@/lib/api";
import { useSite } from "@/components/SiteProvider";
import { firstName, isPlaceholder, viberLink, waLink } from "@/lib/sq";
import "./ProjectForm.css";

type Choice = { id: string; kicker: string; q: string; sub?: string; options: string[]; multi?: boolean };

// Service names match the backend's price table (public.py _guess_value) so leads get a rough value.
/** Package name on /cmimet or /sherbimet → the service it means when the link doesn't name one. */
// i18n: keep
const PACKAGES: Record<string, string> = {
  Start: "Uebsajt", Biznes: "Uebsajt", Dyqan: "Dyqan online", "Me porosi": "Uebsajt", Rezervime: "AI chatbot", Pro: "AI chatbot",
  Logo: "Logo dhe brend", Identitet: "Logo dhe brend", Sociale: "Rrjete sociale", "Google Start": "Google dhe SEO", "SEO mujor": "Google dhe SEO",
};

const SERVICES = ["Uebsajt", "Dyqan online", "AI chatbot", "Logo dhe brend", "Rrjete sociale", "Google dhe SEO", "Nuk jam i sigurt, më këshilloni"];
// i18n: keep (what the lead stores, in Albanian in every language; the last choice, "not sure", sends nothing)
const SERVICE_IDS = ["Uebsajt", "Dyqan online", "AI chatbot", "Logo dhe brend", "Rrjete sociale", "Google dhe SEO", ""];

const CHOICES: Choice[] = [
  {
    id: "biz",
    kicker: "Biznesi juaj",
    q: "Çfarë biznesi keni?",
    options: [
      "Restorant, kafe ose pastiçeri",
      "Hotel ose apartamente",
      "Dyqan ose shitje online",
      "Klinikë, sallon ose palestër",
      "Shërbime profesionale",
      "Ndërtim, servis ose zanat",
      "Diçka tjetër",
    ],
  },
  {
    id: "now",
    kicker: "Tani për tani",
    q: "Si ju gjejnë klientët sot?",
    options: [
      "Fjala e mirë dhe klientë të rregullt",
      "Instagram ose Facebook",
      "Google dhe uebfaqja",
      "Platforma si Booking, Glovo ose Wolt",
      "Nuk jam i sigurt",
    ],
  },
  {
    id: "pain",
    kicker: "Pengesa",
    q: "Çfarë ju pengon më shumë?",
    options: [
      "Pak kërkesa nga klientë të rinj",
      "Uebfaqja duket e vjetër, ose nuk kam fare",
      "Humbas mesazhe dhe telefonata",
      "Shumë punë me dorë për rezervime dhe porosi",
      "Brendi nuk duket profesional",
    ],
  },
  {
    id: "services",
    kicker: "Çfarë ju duhet",
    q: "Me çfarë t’ju ndihmojmë?",
    sub: "Zgjidhni sa të doni.",
    options: SERVICES,
    multi: true,
  },
  {
    id: "budget",
    kicker: "Buxheti",
    q: "Sa planifikoni të investoni?",
    sub: "Mjafton një shumë e përafërt për ndërtimin dhe lansimin e faqes. Kështu mund t’ju propozojmë diçka brenda buxhetit tuaj.",
    options: ["Nën €300", "€300–600", "€600–1.200", "Mbi €1.200", "Nuk e di ende"],
  },
  {
    id: "when",
    kicker: "Afati",
    q: "Kur doni të nisni?",
    options: ["Këtë javë", "Brenda një muaji", "Në 1–3 muajt e ardhshëm", "Vetëm po shikoj"],
  },
];

const PREFS = ["WhatsApp", "Viber", "Email"] as const;
type Pref = (typeof PREFS)[number];
const TOTAL = CHOICES.length + 2; // + name + contact

type Answers = Record<string, string[]>;

const noSubscribe = () => () => {};
const readSearch = () => window.location.search;

export default function ProjectForm() {
  const ctx = useSite();
  const biz = ctx?.site?.business;
  const lang = ctx?.lang ?? "sq";
  const [step, setStep] = useState(0);
  // Service pages link here as /kontakt?sherbimi=AI%20chatbot: start with that service ticked. (The services
  // question is step 4, so the first render on the server and in the browser still match.)
  // /kontakt?sherbimi=AI%20chatbot (service pages) or /kontakt?paketa=Biznes (plan buttons on /cmimet) start with
  // that service ticked, and the plan goes along with the lead. The query is read through useSyncExternalStore:
  // on an in-app link the page renders before the address bar changes, and React re-reads it right after.
  const search = useSyncExternalStore(noSubscribe, readSearch, () => "");
  const { preset, pkg } = useMemo(() => {
    const q = new URLSearchParams(search);
    const plan = q.get("paketa") ?? "";
    const svc = q.get("sherbimi") ?? PACKAGES[plan] ?? "";
    // links carry the Albanian service name in every language; the form shows it in the page language
    const at = SERVICE_IDS.indexOf(svc);
    return { preset: svc && at >= 0 ? SERVICES[at] : "", pkg: plan in PACKAGES ? plan : "" };
  }, [search]);
  const [picked, setAns] = useState<Answers>({});
  const ans: Answers = picked.services === undefined && preset ? { ...picked, services: [preset] } : picked;
  const [name, setName] = useState("");
  const [business, setBusiness] = useState("");
  const [pref, setPref] = useState<Pref>("WhatsApp");
  const [contact, setContact] = useState("");
  const [site, setSite] = useState("");
  const [note, setNote] = useState("");
  const [showNote, setShowNote] = useState(false);
  const [err, setErr] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const advance = useRef(0);

  useEffect(() => () => clearTimeout(advance.current), []);

  // Move focus to the new question so keyboard and screen-reader users follow along (not on first load).
  const moved = useRef(false);
  useEffect(() => {
    if (!moved.current) {
      moved.current = true;
      return;
    }
    stage.current?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
    const top = formRef.current?.getBoundingClientRect().top ?? 0;
    if (top < 80) formRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [step, sent]);

  const go = (n: number) => {
    clearTimeout(advance.current);
    setErr("");
    setStep(n);
  };

  const pick = (c: Choice, o: string) => {
    setErr("");
    if (c.multi) {
      const cur = ans[c.id] ?? [];
      setAns({ ...ans, [c.id]: cur.includes(o) ? cur.filter((x) => x !== o) : [...cur, o] });
      return;
    }
    setAns({ ...ans, [c.id]: [o] });
    clearTimeout(advance.current);
    advance.current = window.setTimeout(() => setStep((s) => s + 1), 260); // let the tick show first
  };

  const contactOk = () => {
    const v = contact.trim();
    if (pref === "Email") return /^\S+@\S+\.\S+$/.test(v);
    return v.replace(/[^\d]/g, "").length >= 8;
  };

  const next = () => {
    if (step < CHOICES.length) {
      const c = CHOICES[step];
      if (!(ans[c.id] ?? []).length) return setErr(c.multi ? "Zgjidhni të paktën një." : "Zgjidhni një përgjigje.");
      return go(step + 1);
    }
    if (step === CHOICES.length) {
      if (!name.trim()) return setErr("Shkruani emrin tuaj.");
      return go(step + 1);
    }
    if (!contactOk())
      return setErr(pref === "Email" ? "Kontrolloni adresën e emailit." : "Shkruani numrin tuaj, p.sh. +383 44 123 456.");
    void submit();
  };

  async function submit() {
    if (sending) return;
    setSending(true);
    setErr("");
    const one = (id: string) => ans[id]?.[0] ?? "";
    const services = (ans.services ?? []).map((s) => SERVICE_IDS[SERVICES.indexOf(s)]).filter(Boolean);
    try {
      await api("/api/public/leads", {
        body: {
          kind: "contact",
          // i18n: keep
          services: services.length ? services : ["Nuk jam i sigurt"],
          budget: one("budget"),
          timeline: one("when"),
          name: name.trim(),
          business: business.trim(),
          email: pref === "Email" ? contact.trim() : null,
          phone: pref === "Email" ? "" : contact.trim(),
          website: site.trim(),
          message: note.trim(),
          contact_pref: pref,
          language: lang,
          answers: {
            ...(pkg ? { "Paketa e zgjedhur": pkg } : {}),
            "Lloji i biznesit": one("biz"),
            "Klientët sot": one("now"),
            "Pengesa kryesore": one("pain"),
          },
          source_page: "kontakt",
          hp: honeypot(formRef.current),
        },
      });
      setSent(true);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Diçka nuk shkoi. Provoni përsëri.");
    } finally {
      setSending(false);
    }
  }

  const first = firstName(name);
  const wa = biz?.whatsapp && !isPlaceholder(biz.whatsapp) ? waLink(biz.whatsapp) : "";
  const vb = biz?.viber && !isPlaceholder(biz.viber) ? viberLink(biz.viber) : "";

  if (sent)
    return (
      <div className="pf pf-done" ref={stage}>
        <span className="pf-check" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
        <h2 tabIndex={-1}>{first ? `Faleminderit, ${first}.` : "Faleminderit."}</h2>
        <p>
          E morëm kërkesën. Ju shkruajmë në {pref}, me një ide të parë dhe një çmim të përafërt.
        </p>
        <ul className="pf-sum">
          <li>
            <span>Biznesi</span>
            <b>{ans.biz?.[0]}</b>
          </li>
          <li>
            <span>Ju duhet</span>
            <b>{(ans.services ?? []).join(", ")}</b>
          </li>
          <li>
            <span>Buxheti</span>
            <b>{ans.budget?.[0]}</b>
          </li>
          <li>
            <span>Afati</span>
            <b>{ans.when?.[0]}</b>
          </li>
        </ul>
        <div className="pf-row">
          {wa && (
            <a className="pf-btn" href={wa} target="_blank" rel="noopener noreferrer">
              Vazhdoni në WhatsApp <Arrow />
            </a>
          )}
          {vb && (
            <a className={wa ? "pf-ghost" : "pf-btn"} href={vb}>
              Vazhdoni në Viber
            </a>
          )}
        </div>
      </div>
    );

  const c = step < CHOICES.length ? CHOICES[step] : null;
  const chosen = c ? ans[c.id] ?? [] : [];

  return (
    <form
      ref={formRef}
      id="kontakt-form"
      className="pf"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        next();
      }}
    >
      <input className="hp-field" type="text" name="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="pf-top">
        {step > 0 ? (
          <button type="button" className="pf-back" onClick={() => go(step - 1)}>
            <Arrow dir="left" /> Kthehu
          </button>
        ) : (
          <span className="pf-time">Rreth 2 minuta</span>
        )}
        <span className="pf-count" aria-live="polite">
          {step + 1} / {TOTAL}
        </span>
      </div>
      <div className="pf-bar" aria-hidden="true">
        {Array.from({ length: TOTAL }, (_, i) => (
          <i key={i} className={i <= step ? "on" : ""} />
        ))}
      </div>

      <div className="pf-stage" key={step} ref={stage}>
        {c && (
          <>
            <span className="pf-kicker">{c.kicker}</span>
            <h2 tabIndex={-1}>{c.q}</h2>
            {c.sub && <p className="pf-sub">{c.sub}</p>}
            <div className={"pf-opts" + (c.options.length > 5 ? " two" : "")} role="group" aria-label={c.q}>
              {c.options.map((o) => {
                const on = chosen.includes(o);
                return (
                  <button
                    key={o}
                    type="button"
                    className={"pf-opt" + (on ? " on" : "")}
                    aria-pressed={on}
                    onClick={() => pick(c, o)}
                  >
                    <span className={"pf-mark" + (c.multi ? " sq" : "")} aria-hidden="true" />
                    {o}
                  </button>
                );
              })}
            </div>
            {step === 0 && (
              <A className="pf-alt" href="/#auditimi">
                Ende po mendoni? Merrni një auditim falas të faqes suaj <Arrow />
              </A>
            )}
          </>
        )}

        {step === CHOICES.length && (
          <>
            <span className="pf-kicker">Pothuajse gati</span>
            <h2 tabIndex={-1}>Si quheni?</h2>
            <label className="pf-field">
              <span>Emri dhe mbiemri</span>
              <input value={name} onChange={(e) => (setName(e.target.value), setErr(""))} autoComplete="name" autoFocus />
            </label>
            <label className="pf-field">
              <span>
                Emri i biznesit <em>(opsionale)</em>
              </span>
              <input value={business} onChange={(e) => setBusiness(e.target.value)} autoComplete="organization" />
            </label>
          </>
        )}

        {step === CHOICES.length + 1 && (
          <>
            <span className="pf-kicker">Hapi i fundit</span>
            <h2 tabIndex={-1}>{first ? `Ku t’ju shkruajmë, ${first}?` : "Ku t’ju shkruajmë?"}</h2>
            <div className="pf-seg" role="radiogroup" aria-label="Si preferoni t’ju kontaktojmë">
              {PREFS.map((p) => (
                <button
                  key={p}
                  type="button"
                  role="radio"
                  aria-checked={pref === p}
                  className={pref === p ? "on" : ""}
                  onClick={() => (setPref(p), setContact(""), setErr(""))}
                >
                  {p}
                </button>
              ))}
            </div>
            <label className="pf-field">
              <span>{pref === "Email" ? "Email" : "Numri juaj në " + pref}</span>
              <input
                key={pref}
                value={contact}
                onChange={(e) => (setContact(e.target.value), setErr(""))}
                type={pref === "Email" ? "email" : "tel"}
                inputMode={pref === "Email" ? "email" : "tel"}
                autoComplete={pref === "Email" ? "email" : "tel"}
                placeholder={pref === "Email" ? "emri@biznesi.com" : "+383 44 123 456"}
                autoFocus
              />
            </label>
            <label className="pf-field">
              <span>
                Uebfaqja ose Instagrami <em>(opsionale)</em>
              </span>
              <input value={site} onChange={(e) => setSite(e.target.value)} placeholder="biznesi.com ose @biznesi" />
            </label>
            {showNote ? (
              <label className="pf-field">
                <span>
                  Diçka tjetër që duhet ta dimë? <em>(opsionale)</em>
                </span>
                <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
              </label>
            ) : (
              <button type="button" className="pf-link" onClick={() => setShowNote(true)}>
                + Shtoni një shënim
              </button>
            )}
          </>
        )}

        {err && (
          <p className="pf-err" role="alert">
            {err}
          </p>
        )}

        {(c?.multi || !c) && (
          <button type="submit" className="pf-btn" disabled={sending}>
            {step === TOTAL - 1 ? (sending ? "Po dërgohet…" : "Dërgo kërkesën") : <>Vazhdo <Arrow /></>}
          </button>
        )}
        {step === TOTAL - 1 && (
          <p className="pf-fine">Të dhënat i përdorim vetëm për t’ju kthyer përgjigje për këtë kërkesë.</p>
        )}
      </div>
    </form>
  );
}
