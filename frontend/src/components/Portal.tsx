"use client";
// Client portal (client side). Sign in with a one-time code sent to the email, then see the project, approvals,
// messages, files and invoices. Data: /api/portal/* (see backend/app/routers/portal.py).
import Arrow from "@/components/Arrow";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type SubmitEvent } from "react";
import InvoiceDoc, { type InvoiceData } from "@/components/InvoiceDoc";
import type { Invoice } from "@/admin/types";
import { api, ApiError } from "@/lib/api";
import { money } from "@/lib/fmt";
import { MONTHS } from "@/lib/sq";
import "./Portal.css";

type Project = { id: number; name: string; due_date: string | null; status: string; pct: number; current_phase: string; phases: string[] };
type Approval = {
  id: number;
  title: string;
  description: string;
  link: string;
  status: "pending" | "approved" | "changes";
  comment: string;
  created_at: string;
  decided_at: string | null;
  decided_by: string;
};
type FileRow = { id: number; name: string; size: number; uploaded_by: string; uploader_name: string; created_at: string; url: string };
type Msg = { id: number; sender: "client" | "studio"; author_name: string; body: string; created_at: string };
type Me = {
  user: { name: string; email: string };
  client: { id: number; name: string; contact_name: string };
  projects: Project[];
  approvals: Approval[];
  files: FileRow[];
  invoices: Invoice[];
  messages: Msg[];
  settings: { show_invoices: boolean; allow_uploads: boolean; approvals: boolean };
};

const INV_STATUS: Record<string, [string, string]> = {
  sent: ["E dërguar", "amber"],
  overdue: ["Me vonesë", "red"],
  paid: ["E paguar", "green"],
};

function day(iso?: string | null) {
  if (!iso) return "";
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}
function when(iso: string) {
  const t = new Date(iso);
  const hh = String(t.getHours()).padStart(2, "0");
  const mm = String(t.getMinutes()).padStart(2, "0");
  return `${t.getDate()} ${MONTHS[t.getMonth()]}, ${hh}:${mm}`;
}
function size(n: number) {
  return n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;
}

export default function Portal() {
  const [me, setMe] = useState<Me | null>(null);
  const [state, setState] = useState<"loading" | "out" | "in" | "off">("loading");
  const [err, setErr] = useState("");

  const onMe = useCallback((data: Me) => {
    setMe(data);
    setState("in");
    setErr("");
  }, []);
  const onFail = useCallback((e: unknown) => {
    if (e instanceof ApiError && e.status === 403) setState("off");
    else if (e instanceof ApiError && e.status === 401) setState("out");
    else {
      setErr(e instanceof Error ? e.message : "Diçka shkoi keq.");
      setState((s) => (s === "loading" ? "out" : s));
    }
  }, []);
  const load = useCallback(() => api<Me>("/api/portal/me").then(onMe, onFail), [onMe, onFail]);

  useEffect(() => {
    let live = true;
    api<Me>("/api/portal/me").then(
      (d) => live && onMe(d),
      (e) => live && onFail(e),
    );
    return () => {
      live = false;
    };
  }, [onMe, onFail]);

  const logout = async () => {
    await api("/api/portal/auth/logout", { method: "POST" }).catch(() => null);
    setMe(null);
    setState("out");
  };

  return (
    <div className="pt">
      <header className="pt-top">
        <Link className="pt-mark" href="/" aria-label="Krijo Studio, ballina">
          <svg width="24" height="24" viewBox="0 0 32 32" aria-hidden="true">
            <rect width="32" height="32" rx="8" fill="#0B2A5C" />
            <circle cx="11" cy="16" r="4.4" fill="#FFFFFF" />
            <circle cx="21" cy="16" r="4.4" fill="#FFFFFF" />
            <rect x="11" y="14.7" width="10" height="2.6" fill="#FFFFFF" />
          </svg>
          Krijo Studio
        </Link>
        <span className="pt-tag">Portali i klientit</span>
        {state === "in" && me && (
          <span className="pt-who">
            <span className="pt-who-n">{me.client.name}</span>
            <button type="button" className="pt-link" onClick={logout}>
              Dilni
            </button>
          </span>
        )}
      </header>
      <main id="main" className="pt-main">
        {state === "loading" && <p className="pt-muted">Po ngarkohet…</p>}
        {state === "out" && <SignIn onDone={load} initialErr={err} />}
        {state === "off" && (
          <div className="pt-card pt-narrow">
            <h1 className="pt-h1">Portali është i mbyllur</h1>
            <p className="pt-muted">Portali për këtë llogari është çaktivizuar. Na shkruani te hello@krijo.studio nëse mendoni se është gabim.</p>
          </div>
        )}
        {state === "in" && me && <Dashboard me={me} reload={load} />}
      </main>
    </div>
  );
}

function SignIn({ onDone, initialErr }: { onDone: () => void; initialErr: string }) {
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(initialErr);
  const codeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (step === "code") codeRef.current?.focus();
  }, [step]);

  const ask = async (e: SubmitEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) return setErr("Shkruani adresën e emailit me të cilën ju ftuam.");
    setBusy(true);
    setErr("");
    try {
      await api("/api/portal/auth/request", { body: { email: email.trim() } });
      setStep("code");
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Diçka shkoi keq.");
    } finally {
      setBusy(false);
    }
  };
  const verify = async (e: SubmitEvent) => {
    e.preventDefault();
    const c = code.replace(/\D/g, "");
    if (c.length !== 6) return setErr("Kodi ka 6 shifra.");
    setBusy(true);
    setErr("");
    try {
      await api("/api/portal/auth/verify", { body: { email: email.trim(), code: c } });
      onDone();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Diçka shkoi keq.");
      setBusy(false);
    }
  };

  return (
    <div className="pt-card pt-narrow">
      <h1 className="pt-h1">Hyni në portal</h1>
      {step === "email" ? (
        <form className="pt-form" onSubmit={ask} noValidate>
          <p className="pt-muted">Pa fjalëkalim. Shkruani emailin me të cilin ju ftuam dhe ju dërgojmë një kod 6-shifror.</p>
          <label className="pt-label" htmlFor="pt-email">
            Emaili
          </label>
          <input
            id="pt-email"
            className="pt-input"
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="emri@biznesi.com"
          />
          {err && (
            <p className="pt-err" role="alert">
              {err}
            </p>
          )}
          <button className="pt-btn" type="submit" disabled={busy}>
            {busy ? "Po dërgohet…" : "Më dërgo kodin"}
          </button>
        </form>
      ) : (
        <form className="pt-form" onSubmit={verify} noValidate>
          <p className="pt-muted">
            Nëse <b>{email.trim()}</b> ka qasje, kodi ka mbërritur. Vlen 10 minuta. Kontrolloni edhe dosjen Spam.
          </p>
          <label className="pt-label" htmlFor="pt-code">
            Kodi
          </label>
          <input
            id="pt-code"
            ref={codeRef}
            className="pt-input pt-code"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="000000"
          />
          {err && (
            <p className="pt-err" role="alert">
              {err}
            </p>
          )}
          <button className="pt-btn" type="submit" disabled={busy}>
            {busy ? "Po kontrollohet…" : "Hyni"}
          </button>
          <button
            type="button"
            className="pt-link"
            onClick={() => {
              setStep("email");
              setCode("");
              setErr("");
            }}
          >
            Përdor një email tjetër
          </button>
        </form>
      )}
    </div>
  );
}

function Dashboard({ me, reload }: { me: Me; reload: () => Promise<void> }) {
  const [invoice, setInvoice] = useState<InvoiceData | null>(null);
  const [err, setErr] = useState("");
  const first = (me.user.name || me.client.contact_name || "").split(" ")[0];
  const pending = me.approvals.filter((a) => a.status === "pending");
  const decided = me.approvals.filter((a) => a.status !== "pending");

  const openInvoice = async (id: number) => {
    try {
      setInvoice(await api<InvoiceData>(`/api/portal/invoices/${id}`));
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Fatura nuk u hap.");
    }
  };

  if (invoice) {
    return (
      <div className="pt-inv">
        <button type="button" className="pt-link pt-back" onClick={() => setInvoice(null)}>
          <Arrow dir="left" /> Kthehu te portali
        </button>
        <InvoiceDoc data={invoice} />
      </div>
    );
  }

  return (
    <div className="pt-dash">
      <div className="pt-hello">
        <h1 className="pt-h1">{first ? `Përshëndetje, ${first}` : "Përshëndetje"}</h1>
        <p className="pt-muted">Këtu shihni projektin, miratoni punën, na dërgoni skedarë dhe na shkruani.</p>
      </div>
      {err && (
        <p className="pt-err" role="alert">
          {err}
        </p>
      )}

      <section className="pt-card" aria-labelledby="pt-proj">
        <h2 id="pt-proj" className="pt-h2">
          Projekti
        </h2>
        {me.projects.length === 0 && <p className="pt-muted">Projekti do të shfaqet këtu sapo ta nisim.</p>}
        {me.projects.map((p) => (
          <div key={p.id} className="pt-proj">
            <div className="pt-row">
              <b>{p.name}</b>
              <span className="pt-muted">{p.due_date ? `Afati: ${day(p.due_date)}` : ""}</span>
            </div>
            <div className="pt-bar" role="progressbar" aria-valuenow={p.pct} aria-valuemin={0} aria-valuemax={100} aria-label={`Progresi i ${p.name}`}>
              <span style={{ width: `${p.pct}%` }} />
            </div>
            <div className="pt-row pt-small">
              <span>{p.status === "done" ? "Përfunduar" : p.current_phase ? `Tani: ${p.current_phase}` : ""}</span>
              <span>{p.pct}%</span>
            </div>
            {p.phases.length > 0 && (
              <ol className="pt-phases">
                {p.phases.map((ph) => (
                  <li key={ph} className={ph === p.current_phase ? "on" : ""}>
                    {ph}
                  </li>
                ))}
              </ol>
            )}
          </div>
        ))}
      </section>

      {me.settings.approvals && (
        <section className="pt-card" aria-labelledby="pt-appr">
          <h2 id="pt-appr" className="pt-h2">
            Miratimet {pending.length > 0 && <span className="pt-pill amber">{pending.length} në pritje</span>}
          </h2>
          {me.approvals.length === 0 && <p className="pt-muted">Kur të kemi diçka për ta miratuar, e gjeni këtu.</p>}
          {pending.map((a) => (
            <ApprovalItem key={a.id} a={a} onDone={reload} />
          ))}
          {decided.map((a) => (
            <div key={a.id} className="pt-appr done">
              <div className="pt-row">
                <b>{a.title}</b>
                <span className={`pt-pill ${a.status === "approved" ? "green" : "red"}`}>{a.status === "approved" ? "Miratuar" : "Ndryshime"}</span>
              </div>
              {a.comment && <p className="pt-small">“{a.comment}”</p>}
            </div>
          ))}
        </section>
      )}

      <Messages me={me} reload={reload} />

      <Files me={me} reload={reload} />

      {me.settings.show_invoices && (
        <section className="pt-card" aria-labelledby="pt-inv">
          <h2 id="pt-inv" className="pt-h2">
            Faturat
          </h2>
          {me.invoices.length === 0 && <p className="pt-muted">Nuk ka fatura ende.</p>}
          {me.invoices.length > 0 && (
            <ul className="pt-list">
              {me.invoices.map((i) => {
                const [label, tone] = INV_STATUS[i.status] ?? [i.status, ""];
                return (
                  <li key={i.id} className="pt-li">
                    <span className="pt-li-main">
                      <b>{i.number}</b>
                      <span className="pt-small">
                        {i.title ? `${i.title} · ` : ""}Afati {day(i.due_date)}
                      </span>
                    </span>
                    <span className="pt-li-end">
                      <span className="pt-num">{money(i.total, i.currency)}</span>
                      <span className={`pt-pill ${tone}`}>{label}</span>
                      <button type="button" className="pt-btn sm w" onClick={() => openInvoice(i.id)}>
                        Shiko
                      </button>
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}

function ApprovalItem({ a, onDone }: { a: Approval; onDone: () => Promise<void> }) {
  const [mode, setMode] = useState<"idle" | "changes">("idle");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const send = async (decision: "approved" | "changes") => {
    if (decision === "changes" && !comment.trim()) return setErr("Shkruani shkurt çfarë doni të ndryshojmë.");
    setBusy(true);
    setErr("");
    try {
      await api(`/api/portal/approvals/${a.id}`, { body: { decision, comment: comment.trim() } });
      await onDone();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Diçka shkoi keq.");
      setBusy(false);
    }
  };
  return (
    <div className="pt-appr">
      <div className="pt-row">
        <b>{a.title}</b>
        <span className="pt-small">{day(a.created_at)}</span>
      </div>
      {a.description && <p className="pt-small">{a.description}</p>}
      {a.link && (
        <a className="pt-link" href={a.link} target="_blank" rel="noopener noreferrer">
          Hape për ta parë <Arrow />
        </a>
      )}
      {mode === "changes" && (
        <>
          <label className="pt-label" htmlFor={`pt-c-${a.id}`}>
            Çfarë të ndryshojmë?
          </label>
          <textarea id={`pt-c-${a.id}`} className="pt-input pt-ta" rows={3} value={comment} onChange={(e) => setComment(e.target.value)} />
        </>
      )}
      {err && (
        <p className="pt-err" role="alert">
          {err}
        </p>
      )}
      <div className="pt-actions">
        {mode === "idle" ? (
          <>
            <button type="button" className="pt-btn sm" disabled={busy} onClick={() => send("approved")}>
              Miratoj
            </button>
            <button type="button" className="pt-btn sm w" disabled={busy} onClick={() => setMode("changes")}>
              Kërkoj ndryshime
            </button>
          </>
        ) : (
          <>
            <button type="button" className="pt-btn sm" disabled={busy} onClick={() => send("changes")}>
              Dërgo ndryshimet
            </button>
            <button type="button" className="pt-btn sm w" disabled={busy} onClick={() => setMode("idle")}>
              Anulo
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function Messages({ me, reload }: { me: Me; reload: () => Promise<void> }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight });
  }, [me.messages.length]);
  const send = async (e: SubmitEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setBusy(true);
    setErr("");
    try {
      await api("/api/portal/messages", { body: { body: text.trim() } });
      setText("");
      await reload();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Mesazhi nuk u dërgua.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="pt-card" aria-labelledby="pt-msg">
      <h2 id="pt-msg" className="pt-h2">
        Mesazhet
      </h2>
      <div className="pt-thread" ref={box} tabIndex={0} aria-label="Mesazhet me studion">
        {me.messages.length === 0 && <p className="pt-muted">Na shkruani këtu për çdo pyetje rreth projektit.</p>}
        {me.messages.map((m) => (
          <div key={m.id} className={`pt-bubble ${m.sender === "client" ? "me" : ""}`}>
            <span className="pt-small">
              {m.sender === "studio" ? "Krijo Studio" : m.author_name} · {when(m.created_at)}
            </span>
            <p>{m.body}</p>
          </div>
        ))}
      </div>
      <form className="pt-compose" onSubmit={send}>
        <label className="sr-only" htmlFor="pt-new">
          Mesazh i ri
        </label>
        <textarea
          id="pt-new"
          className="pt-input pt-ta"
          rows={2}
          maxLength={4000}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Shkruani një mesazh…"
        />
        <button className="pt-btn" type="submit" disabled={busy || !text.trim()}>
          {busy ? "Po dërgohet…" : "Dërgo"}
        </button>
      </form>
      {err && (
        <p className="pt-err" role="alert">
          {err}
        </p>
      )}
    </section>
  );
}

function Files({ me, reload }: { me: Me; reload: () => Promise<void> }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const upload = async (list: FileList | null) => {
    if (!list?.length) return;
    setBusy(true);
    setErr("");
    try {
      for (const f of Array.from(list)) {
        if (f.size > 4 * 1024 * 1024) throw new Error(`${f.name} është mbi 4 MB. Na dërgoni një link në mesazh.`);
        const form = new FormData();
        form.append("file", f);
        await api("/api/portal/files", { form });
      }
      await reload();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Ngarkimi dështoi.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };
  return (
    <section className="pt-card" aria-labelledby="pt-files">
      <div className="pt-row">
        <h2 id="pt-files" className="pt-h2">
          Skedarët
        </h2>
        {me.settings.allow_uploads && (
          <>
            <input
              ref={input}
              id="pt-up"
              type="file"
              multiple
              className="sr-only"
              accept=".pdf,.png,.jpg,.jpeg,.webp,.gif,.svg,.doc,.docx,.xls,.xlsx,.zip,.txt"
              onChange={(e) => upload(e.target.files)}
            />
            <label htmlFor="pt-up" className={`pt-btn sm w ${busy ? "is-busy" : ""}`}>
              {busy ? "Po ngarkohet…" : "Ngarko skedarë"}
            </label>
          </>
        )}
      </div>
      {me.settings.allow_uploads && <p className="pt-small">Logo, foto, tekste ose dokumente. Deri në 4 MB secili. Për skedarë më të mëdhenj na dërgoni një link në mesazh.</p>}
      {err && (
        <p className="pt-err" role="alert">
          {err}
        </p>
      )}
      {me.files.length === 0 ? (
        <p className="pt-muted">Nuk ka skedarë ende.</p>
      ) : (
        <ul className="pt-list">
          {me.files.map((f) => (
            <li key={f.id} className="pt-li">
              <span className="pt-li-main">
                <b className="pt-fname">{f.name}</b>
                <span className="pt-small">
                  {f.uploaded_by === "client" ? f.uploader_name || "Ju" : "Krijo Studio"} · {day(f.created_at)} · {size(f.size)}
                </span>
              </span>
              <a className="pt-btn sm w" href={f.url} download>
                Shkarko
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
