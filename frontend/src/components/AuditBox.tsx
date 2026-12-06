"use client";
// Free audit on the home page (#auditimi).
// 1. The visitor types their address.
// 2. Their browser asks Google PageSpeed Insights (Lighthouse, phone) for real scores and a phone screenshot, so they
//    see something useful at once. Nothing is invented: if Google does not answer, we say so and do the check by hand.
// 3. Meanwhile they say where to send the full audit, which a person writes on working days (no reply time is promised).
import { useEffect, useRef, useState } from "react";
import { api, honeypot } from "@/lib/api";
import { firstName } from "@/lib/sq";
import { useSite } from "@/components/SiteProvider";
import { A } from "@/dc/runtime";
import "./AuditBox.css";

type Scores = { perf: number; seo: number; a11y: number; bp: number; lcp: number | null; shot: string | null };
type Check = { state: "idle" | "run" | "ok" | "fail"; data?: Scores };

const PSI = "https://www.googleapis.com/pagespeedonline/v5/runPagespeed";
const KEY = process.env.NEXT_PUBLIC_PAGESPEED_KEY || ""; // optional; restrict it to the site's domain in Google Cloud
const STEPS = ["Hapim faqen në një telefon…", "Matim sa shpejt hapet…", "Kontrollojmë si e sheh Google…", "Pothuajse gati…"];
const PREFS = ["WhatsApp", "Email"] as const;

function clean(u: string) {
  return u.trim().replace(/^https?:\/\//i, "").replace(/\/+$/, "");
}

async function runCheck(host: string, signal: AbortSignal): Promise<Scores> {
  const q = new URLSearchParams({ url: "https://" + host, strategy: "mobile" });
  for (const c of ["performance", "seo", "accessibility", "best-practices"]) q.append("category", c);
  if (KEY) q.set("key", KEY);
  const r = await fetch(`${PSI}?${q}`, { signal });
  if (!r.ok) throw new Error(String(r.status));
  const j = await r.json();
  const lh = j.lighthouseResult;
  const cat = lh?.categories ?? {};
  const pct = (k: string) => Math.round((cat[k]?.score ?? 0) * 100);
  const lcp = lh?.audits?.["largest-contentful-paint"]?.numericValue;
  return {
    perf: pct("performance"),
    seo: pct("seo"),
    a11y: pct("accessibility"),
    bp: pct("best-practices"),
    lcp: typeof lcp === "number" ? lcp / 1000 : null,
    shot: lh?.audits?.["final-screenshot"]?.details?.data ?? null,
  };
}

const tone = (n: number) => (n >= 90 ? "good" : n >= 50 ? "mid" : "bad");

function Ring({ n, label }: { n: number; label: string }) {
  const c = 2 * Math.PI * 22;
  return (
    <div className={"ab-ring " + tone(n)}>
      <svg width="56" height="56" viewBox="0 0 56 56" aria-hidden="true">
        <circle cx="28" cy="28" r="22" className="t" />
        <circle cx="28" cy="28" r="22" className="v" strokeDasharray={c} strokeDashoffset={c * (1 - n / 100)} />
      </svg>
      <b>{n}</b>
      <span>{label}</span>
    </div>
  );
}

export default function AuditBox() {
  const lang = useSite()?.lang ?? "sq";
  const [url, setUrl] = useState("");
  const [host, setHost] = useState("");
  const [urlErr, setUrlErr] = useState("");
  const [none, setNone] = useState(false);
  const [check, setCheck] = useState<Check>({ state: "idle" });
  const [tick, setTick] = useState(0);
  const [name, setName] = useState("");
  const [pref, setPref] = useState<(typeof PREFS)[number]>("WhatsApp");
  const [contact, setContact] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const ctl = useRef<AbortController | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => () => ctl.current?.abort(), []);
  useEffect(() => {
    if (check.state !== "run") return;
    const t = window.setInterval(() => setTick((n) => Math.min(n + 1, STEPS.length - 1)), 5000);
    return () => clearInterval(t);
  }, [check.state]);

  const start = () => {
    const h = clean(url);
    if (!/^[^\s/]+\.[a-z]{2,}(\/\S*)?$/i.test(h)) return setUrlErr("Kontrolloni adresën, p.sh. biznesiim.com");
    setUrlErr("");
    setNone(false);
    setSent(false);
    if (h === host && check.state !== "fail") return;
    setHost(h);
    setTick(0);
    setCheck({ state: "run" });
    ctl.current?.abort();
    const c = new AbortController();
    ctl.current = c;
    const timer = window.setTimeout(() => c.abort(), 70000);
    runCheck(h, c.signal)
      .then((data) => setCheck({ state: "ok", data }))
      .catch(() => {
        if (ctl.current === c) setCheck({ state: "fail" });
      })
      .finally(() => clearTimeout(timer));
  };

  const send = async () => {
    if (busy) return;
    const v = contact.trim();
    if (!name.trim()) return setErr("Shkruani emrin tuaj.");
    if (pref === "Email" ? !/^\S+@\S+\.\S+$/.test(v) : v.replace(/[^\d]/g, "").length < 8)
      return setErr(pref === "Email" ? "Kontrolloni adresën e emailit." : "Shkruani numrin e WhatsApp, p.sh. +383 44 123 456.");
    setBusy(true);
    setErr("");
    const d = check.data;
    try {
      await api("/api/public/leads", {
        body: {
          kind: "audit",
          name: name.trim(),
          email: pref === "Email" ? v : null,
          phone: pref === "Email" ? "" : v,
          website: host,
          contact_pref: pref,
          language: lang,
          answers: d
            ? {
                "Google: shpejtësia (telefon)": `${d.perf}/100`,
                "Google: SEO": `${d.seo}/100`,
                "Google: aksesueshmëria": `${d.a11y}/100`,
                ...(d.lcp ? { "Hapet për (telefon)": `${d.lcp.toFixed(1)} s` } : {}),
              }
            : {},
          source_page: "ballina",
          hp: honeypot(formRef.current),
        },
      });
      setSent(true);
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Diçka nuk shkoi. Provoni përsëri.");
    } finally {
      setBusy(false);
    }
  };

  const d = check.data;
  const first = firstName(name);

  return (
    <div className="ab">
      <form className="ab-url" onSubmit={(e) => (e.preventDefault(), start())}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9AA0A9" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
        </svg>
        <input
          type="text"
          inputMode="url"
          value={url}
          onChange={(e) => (setUrl(e.target.value), setUrlErr(""))}
          placeholder="Shkruani adresën, p.sh. biznesiim.com"
          aria-label="Adresa e uebfaqes"
          aria-invalid={!!urlErr}
          autoComplete="url"
        />
        <button type="submit" className="ab-go" disabled={check.state === "run"}>
          {check.state === "run" ? "Po kontrollojmë…" : "Kontrollo falas"}
        </button>
      </form>
      {urlErr && (
        <p className="ab-urlerr" role="alert">
          {urlErr}
        </p>
      )}
      {!host && !none && (
        <div className="ab-meta">
          <span>Rezultati i parë del në rreth 30 sekonda</span>
          <span aria-hidden="true">·</span>
          <button type="button" className="ab-chip" onClick={() => setNone(true)}>
            Nuk kam uebfaqe ende
          </button>
        </div>
      )}

      {none && (
        <div className="ab-none">
          <span>Pa uebfaqe, Google u tregon klientëve konkurrentët tuaj. Paketa Start ju nxjerr online për 7 ditë, nga €290.</span>
          <A className="ab-btn" href="/cmimet">
            Shiko paketën Start
          </A>
          <A className="ab-btn" href="/kontakt">
            Na shkruani
          </A>
        </div>
      )}

      {host && (
        <div className="ab-card" aria-live="polite">
          <section className="ab-left">
            <div className="ab-head">
              <span className="ab-kicker">Kontroll i shpejtë · Google Lighthouse</span>
              <b className="ab-host">{host}</b>
            </div>

            {check.state === "run" && (
              <div className="ab-run">
                <div className="ab-phone sk" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </div>
                <div className="ab-runtxt">
                  <span className="ab-spin" aria-hidden="true" />
                  <span>{STEPS[tick]}</span>
                  <small>Google e hap faqen tuaj në një telefon dhe e mat. Ndërkohë, plotësoni djathtas.</small>
                </div>
              </div>
            )}

            {check.state === "ok" && d && (
              <div className="ab-res">
                {d.shot && (
                  <div className="ab-phone">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={d.shot} alt={`Si duket ${host} në telefon`} />
                  </div>
                )}
                <div className="ab-scores">
                  <div className="ab-rings">
                    <Ring n={d.perf} label="Shpejtësia" />
                    <Ring n={d.seo} label="SEO" />
                    <Ring n={d.a11y} label="Aksesueshmëria" />
                    <Ring n={d.bp} label="Praktikat" />
                  </div>
                  {d.lcp !== null && (
                    <p className="ab-lcp">
                      Në telefon, pjesa kryesore e faqes shfaqet pas <b>{d.lcp.toFixed(1)} sekondash</b>.{" "}
                      {d.lcp > 2.5 ? "Google rekomandon nën 2,5 sekonda." : "Kjo është brenda rekomandimit të Google."}
                    </p>
                  )}
                  <p className="ab-src">Pikët janë 0–100, matur tani nga Google PageSpeed Insights për telefon.</p>
                </div>
              </div>
            )}

            {check.state === "fail" && (
              <div className="ab-fail">
                <b>Google nuk u përgjigj këtë herë.</b>
                <span>
                  Kjo ndodh kur faqja bllokon kontrollin ose kur Google ka shumë kërkesa. Shpejtësinë e matim vetë gjatë auditimit të plotë.
                </span>
                <button type="button" className="ab-link" onClick={start}>
                  Provo përsëri
                </button>
              </div>
            )}
          </section>

          <section className="ab-right">
            {sent ? (
              <div className="ab-done" role="status">
                <span className="ab-check" aria-hidden="true">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                </span>
                <b>{first ? `Faleminderit, ${first}.` : "Faleminderit."}</b>
                <p>
                  Auditimin e plotë për <b>{host}</b> jua dërgojmë në {pref} sa më shpejt, në ditë pune.
                </p>
              </div>
            ) : (
              <form ref={formRef} className="ab-form" onSubmit={(e) => (e.preventDefault(), void send())} noValidate>
                <input className="hp-field" type="text" name="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
                <b className="ab-title">Auditimi i plotë, nga një njeri</b>
                <ul className="ab-list">
                  <li>3 gjëra që faqja juaj i bën mirë</li>
                  <li>5 ndryshime konkrete, renditur sipas ndikimit</li>
                  <li>Si dilni në Google dhe në Google Maps</li>
                  <li>Teksti, fotot dhe butonat që sjellin klientë</li>
                </ul>
                <label className="ab-field">
                  <span>Emri</span>
                  <input value={name} onChange={(e) => (setName(e.target.value), setErr(""))} autoComplete="name" />
                </label>
                <div className="ab-seg" role="radiogroup" aria-label="Ku ta dërgojmë">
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
                <label className="ab-field">
                  <span>{pref === "Email" ? "Email" : "Numri i WhatsApp"}</span>
                  <input
                    key={pref}
                    value={contact}
                    onChange={(e) => (setContact(e.target.value), setErr(""))}
                    type={pref === "Email" ? "email" : "tel"}
                    inputMode={pref === "Email" ? "email" : "tel"}
                    autoComplete={pref === "Email" ? "email" : "tel"}
                    placeholder={pref === "Email" ? "emri@biznesi.com" : "+383 44 123 456"}
                  />
                </label>
                {err && (
                  <p className="ab-err" role="alert">
                    {err}
                  </p>
                )}
                <button type="submit" className="ab-btn wide" disabled={busy}>
                  {busy ? "Po dërgohet…" : "Më dërgoni auditimin falas"}
                </button>
                <small className="ab-fine">Falas dhe pa detyrim. Numrin ose emailin e përdorim vetëm për këtë auditim.</small>
              </form>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
