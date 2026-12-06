"use client";
// Security: real checks, signed-in devices, password, recovery codes and the audit log (/api/admin/security).
import { useMemo, useState } from "react";
import { adminApi } from "@/components/AdminProvider";
import { Err, Field, Head, Modal, Pill, Seg, Shell, useAction, useLoad } from "@/components/admin/ui";
import { ago, date } from "@/lib/fmt";

type Sec = {
  score: number;
  max: number;
  checks: { t: string; ok: boolean }[];
  recovery_left: number;
  recovery_stored: boolean;
  sessions: { id: number; this: boolean; user_agent: string | null; ip: string | null; method: string; created_at: string; last_seen_at: string }[];
  log: { at: string; actor: string; action: string; detail: string; level: string; ip: string | null }[];
};

function device(ua: string | null) {
  if (!ua) return "Unknown device";
  const b = /Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "";
  const os = /Windows/.test(ua) ? "Windows" : /iPhone|iPad/.test(ua) ? "iPhone" : /Android/.test(ua) ? "Android" : /Mac OS/.test(ua) ? "Mac" : /Linux/.test(ua) ? "Linux" : "";
  return [b, os].filter(Boolean).join(" on ") || ua.slice(0, 40);
}

export default function Security() {
  const { data, err, reload } = useLoad<Sec>("/api/admin/security");
  const act = useAction();
  const [pw, setPw] = useState<{ current: string; next: string; again: string } | null>(null);
  const [codeAsk, setCodeAsk] = useState(false);
  const [code, setCode] = useState("");
  const [codes, setCodes] = useState<string[] | null>(null);
  const [level, setLevel] = useState<"all" | "warn">("all");

  const log = useMemo(() => (data?.log ?? []).filter((r) => level === "all" || r.level !== "info"), [data, level]);

  const changePw = async () => {
    if (!pw) return;
    if (pw.next.length < 12) return act.setErr("The new password needs at least 12 characters.");
    if (pw.next !== pw.again) return act.setErr("The two new passwords are not the same.");
    const r = await act.run(() => adminApi("/api/admin/security/password", { body: { current: pw.current, new: pw.next } }), "Password changed. Other devices were signed out.");
    if (r) {
      setPw(null);
      reload();
    }
  };
  const newCodes = async () => {
    const r = await act.run(() => adminApi<{ codes: string[] }>("/api/admin/security/recovery-codes", { body: { code: code.trim() } }));
    if (r) {
      setCodes(r.codes);
      setCodeAsk(false);
      setCode("");
      reload();
    }
  };
  const signOut = async (id: number) => {
    if (!window.confirm("Sign out this device?")) return;
    if (await act.run(() => adminApi(`/api/admin/sessions/${id}`, { method: "DELETE" }), "Device signed out")) reload();
  };

  return (
    <Shell current="security">
      <Head title="Security" sub="Who can get in, from where, and everything that changed. Checked live on every visit." />
      <Err>{err || (!pw && !codeAsk ? act.err : "")}</Err>
      {!data && !err && <div className="ad-empty">Loading…</div>}
      {data && (
        <>
          <div className="ov-grid">
            <section className="ad-card pad ov-col">
              <div className="ov-h">
                <h2>Security checks</h2>
                <Pill tone={data.score === data.max ? "green" : "amber"}>
                  {data.score} of {data.max} passed
                </Pill>
              </div>
              <ul className="sc-checks">
                {data.checks.map((c) => (
                  <li key={c.t} className={c.ok ? "ok" : "no"}>
                    <span aria-hidden="true">{c.ok ? "✓" : "!"}</span>
                    {c.t}
                  </li>
                ))}
              </ul>
            </section>

            <section className="ad-card pad ov-col">
              <h2>Your sign-in</h2>
              <div className="sc-row">
                <div>
                  <b>Password</b>
                  <span>At least 12 characters. Changing it signs out every other device.</span>
                </div>
                <button type="button" className="ad-btn sm sec" onClick={() => (act.setErr(""), setPw({ current: "", next: "", again: "" }))}>
                  Change
                </button>
              </div>
              <div className="sc-row">
                <div>
                  <b>Recovery codes</b>
                  <span>
                    {data.recovery_left
                      ? `${data.recovery_left} unused codes. Each one gets you in once if you lose your phone.`
                      : "None. If you lose your phone, reset the authenticator from the server: python -m app.cli reset-2fa --email …"}
                  </span>
                </div>
                <button type="button" className="ad-btn sm sec" onClick={() => (act.setErr(""), setCodeAsk(true))}>
                  {data.recovery_left ? "Replace" : "Create"}
                </button>
              </div>
            </section>
          </div>

          <section className="ad-card pad ov-col">
            <div className="ov-h">
              <h2>Signed-in devices</h2>
              <span className="ad-muted">{data.sessions.length} active</span>
            </div>
            <div className="ad-table-wrap">
              <table className="ad-table">
                <thead>
                  <tr>
                    <th>Device</th>
                    <th>IP</th>
                    <th>Signed in</th>
                    <th>Last active</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {data.sessions.map((x) => (
                    <tr key={x.id}>
                      <td>
                        {device(x.user_agent)} {x.this && <Pill tone="green">This device</Pill>}
                      </td>
                      <td className="ad-muted">{x.ip || "—"}</td>
                      <td>{date(x.created_at)}</td>
                      <td>{ago(x.last_seen_at)}</td>
                      <td style={{ textAlign: "right" }}>
                        {!x.this && (
                          <button type="button" className="ad-btn sm ghost danger" onClick={() => void signOut(x.id)}>
                            Sign out
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="ad-card pad ov-col">
            <div className="ov-h">
              <h2>Activity log</h2>
              <Seg
                label="Show"
                value={level}
                options={[
                  ["all", "Everything"],
                  ["warn", "Warnings only"],
                ]}
                onChange={setLevel}
              />
            </div>
            {log.length ? (
              <div className="ad-table-wrap">
                <table className="ad-table">
                  <thead>
                    <tr>
                      <th>When</th>
                      <th>What happened</th>
                      <th>IP</th>
                    </tr>
                  </thead>
                  <tbody>
                    {log.map((r, i) => (
                      <tr key={i}>
                        <td style={{ whiteSpace: "nowrap" }}>{ago(r.at)}</td>
                        <td>
                          {r.level !== "info" && <Pill tone={r.level === "warn" ? "amber" : "red"}>{r.level === "warn" ? "Warning" : "Alert"}</Pill>} {r.detail}
                        </td>
                        <td className="ad-muted">{r.ip || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="ov-empty">Nothing here yet.</p>
            )}
            <p className="ad-muted" style={{ margin: 0 }}>
              The latest 100 events: sign-ins, failed tries, setting changes and exports.
            </p>
          </section>

          <Automations />
        </>
      )}

      {pw && (
        <Modal title="Change password" onClose={() => setPw(null)}>
          <form
            className="ad-form"
            onSubmit={(e) => {
              e.preventDefault();
              void changePw();
            }}
          >
            <Field label="Current password">
              <input className="ad-input" type="password" autoComplete="current-password" value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} />
            </Field>
            <Field label="New password" hint="At least 12 characters. A short sentence works well.">
              <input className="ad-input" type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} />
            </Field>
            <Field label="New password again">
              <input className="ad-input" type="password" autoComplete="new-password" value={pw.again} onChange={(e) => setPw({ ...pw, again: e.target.value })} />
            </Field>
            <Err>{act.err}</Err>
            <div className="ad-actions">
              <button type="submit" className="ad-btn sm" disabled={act.busy}>
                Change password
              </button>
              <button type="button" className="ad-btn sm sec" onClick={() => setPw(null)}>
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}

      {codeAsk && (
        <Modal title={data?.recovery_left ? "Replace recovery codes" : "Create recovery codes"} onClose={() => setCodeAsk(false)}>
          <form
            className="ad-form"
            onSubmit={(e) => {
              e.preventDefault();
              void newCodes();
            }}
          >
            <p className="ad-muted" style={{ margin: 0 }}>
              Enter the 6-digit code from your authenticator app. {data?.recovery_left ? "Your old codes stop working." : ""}
            </p>
            <Field label="Authenticator code">
              <input className="ad-input" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} />
            </Field>
            <Err>{act.err}</Err>
            <div className="ad-actions">
              <button type="submit" className="ad-btn sm" disabled={act.busy || code.length !== 6}>
                Continue
              </button>
              <button type="button" className="ad-btn sm sec" onClick={() => setCodeAsk(false)}>
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}

      {codes && (
        <Modal title="Your new recovery codes" onClose={() => setCodes(null)}>
          <p className="ad-muted" style={{ margin: 0 }}>
            Shown only once. Keep them somewhere safe and offline, like a password manager or on paper. Each code works one time.
          </p>
          <ol className="sc-codes">
            {codes.map((c) => (
              <li key={c}>
                <code>{c}</code>
              </li>
            ))}
          </ol>
          <div className="ad-actions">
            <button
              type="button"
              className="ad-btn sm"
              onClick={async () => {
                await act.run(() => adminApi("/api/admin/security/recovery-stored", { method: "POST" }), "Saved");
                setCodes(null);
                reload();
              }}
            >
              I have stored them
            </button>
            <button type="button" className="ad-btn sm sec" onClick={() => void navigator.clipboard?.writeText(codes.join("\n"))}>
              Copy
            </button>
          </div>
        </Modal>
      )}
      {act.Toast}
    </Shell>
  );
}

type Auto = {
  days: number;
  last_run: string | null;
  late: boolean;
  counts: { runs: number; failed_runs: number; emails_sent: number; emails_failed: number };
  lines: { at: string; action: string; detail: string; level: string }[];
};
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const AUTO_KIND: Record<string, string> = { "cron.run": "Daily job", "cron.failed": "Daily job", "email.sent": "Email", "email.failed": "Email", "invoice.remind": "Reminder" };

/** DASH-027: what the app did by itself in the last 30 days. */
function Automations() {
  const { data, err } = useLoad<Auto>("/api/admin/automations");
  const [show, setShow] = useState<"all" | "warn">("all");
  const lines = (data?.lines ?? []).filter((r) => show === "all" || r.level !== "info");
  return (
    <section className="ad-card pad ov-col" aria-label="Automations">
      <div className="ov-h">
        <h2>Automations</h2>
        <Seg
          label="Show"
          value={show}
          options={[
            ["all", "Everything"],
            ["warn", "Problems only"],
          ]}
          onChange={setShow}
        />
      </div>
      <Err>{err}</Err>
      {data && (
        <>
          {data.late && (
            <p role="status" className="ad-warn">
              {data.last_run ? `The daily job last ran ${ago(data.last_run)}. It should run every day: check Vercel → Cron Jobs.` : "The daily job hasn't run yet. Check Vercel → Cron Jobs and CRON_SECRET."}
            </p>
          )}
          <p className="ad-small ad-muted" style={{ margin: 0 }}>
            Last {data.days} days: {plural(data.counts.runs, "daily run")}
            {data.counts.failed_runs ? `, ${data.counts.failed_runs} failed` : ""} · {plural(data.counts.emails_sent, "email")} sent
            {data.counts.emails_failed ? `, ${data.counts.emails_failed} not sent` : ""}
          </p>
          {lines.length ? (
            <div className="ad-table-wrap">
              <table className="ad-table">
                <thead>
                  <tr>
                    <th>When</th>
                    <th>Kind</th>
                    <th>What happened</th>
                  </tr>
                </thead>
                <tbody>
                  {lines.map((r, i) => (
                    <tr key={i}>
                      <td style={{ whiteSpace: "nowrap" }}>{ago(r.at)}</td>
                      <td style={{ whiteSpace: "nowrap" }}>{AUTO_KIND[r.action] ?? "Other"}</td>
                      <td>
                        {r.level !== "info" && <Pill tone="amber">{r.action === "email.failed" ? "Not sent" : "Problem"}</Pill>} {r.detail}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="ov-empty">{show === "all" ? "Nothing yet. The daily job and the emails the app sends show here." : "No problems in this period."}</p>
          )}
        </>
      )}
    </section>
  );
}
