"use client";
// Overview: this week at a glance, from /api/admin/overview. Every number is real; empty states say what fills them.
import Link from "next/link";
import { useState } from "react";
import { adminApi } from "@/components/AdminProvider";
import { Err, Head, Kpi, Pill, Shell, useAction, useLoad } from "@/components/admin/ui";
import { ago, dateShort, eur } from "@/lib/fmt";

type Lead = { id: number; created_at: string; stage: string; source: string; business: string; contact_name: string; service: string; value_eur: number };
type Task = { id: number; title: string; done: boolean; due_date: string | null };
type Data = {
  today: string;
  kpis: {
    new_leads: number;
    new_leads_prev: number;
    open_value: number;
    open_count: number;
    active_projects: number;
    waiting_on_client: number;
    unpaid_eur: number;
    overdue_count: number;
    mrr: number;
    mrr_prev: number;
    won_month: number;
  };
  mrr_bars: { month: string; value: number }[];
  stages: { key: string; name: string; count: number }[];
  recent_leads: Lead[];
  tasks: Task[];
  deadlines: { id: number; name: string; due_date: string }[];
  next_steps: { kind: "lead" | "project"; id: number; name: string; text: string; on: string | null; state: "late" | "today" | "missing" }[];
};

const MONTH = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" });
const STAGE_TONE: Record<string, "blue" | "amber" | "navy" | "green" | ""> = { new: "blue", contacted: "", audit: "amber", proposal: "navy", won: "green" };

function diff(now: number, prev: number, unit = "") {
  if (!now && !prev) return undefined;
  const d = now - prev;
  if (!d) return "Same as before";
  return `${d > 0 ? "+" : "−"}${unit}${Math.abs(d).toLocaleString("en-GB")} vs before`;
}

export default function Overview() {
  const { data, err, loading, reload, set } = useLoad<Data>("/api/admin/overview");
  const act = useAction();
  const [task, setTask] = useState("");

  const addTask = async () => {
    const title = task.trim();
    if (!title) return;
    const t = await act.run(() => adminApi<Task>("/api/admin/tasks", { body: { title } }));
    if (t) {
      setTask("");
      reload();
    }
  };
  const put = (id: number, change: Partial<Task>) => set((d) => d && { ...d, tasks: d.tasks.map((x) => (x.id === id ? { ...x, ...change } : x)) });
  // Shows the change right away and puts the old value back if it wasn't saved.
  const edit = async (t: Task, change: Partial<Task>, old: Partial<Task>) => {
    put(t.id, change);
    const r = await act.run(() => adminApi(`/api/admin/tasks/${t.id}`, { method: "PATCH", body: change }));
    if (!r) put(t.id, old);
  };
  const remove = async (t: Task) => {
    const r = await act.run(() => adminApi(`/api/admin/tasks/${t.id}`, { method: "DELETE" }));
    if (r) set((d) => d && { ...d, tasks: d.tasks.filter((x) => x.id !== t.id) });
  };

  const k = data?.kpis;
  const maxBar = Math.max(1, ...(data?.mrr_bars ?? []).map((b) => b.value));
  const pipeTotal = (data?.stages ?? []).reduce((s, x) => s + x.count, 0);

  return (
    <Shell current="overview">
      <Head title="Overview" sub="What needs you this week. Everything here comes from your leads, chats, projects and invoices.">
        <Link className="ad-btn sm sec" href="/admin/leads?new=1">
          Add lead
        </Link>
        <Link className="ad-btn sm" href="/admin/invoices?new=1">
          New invoice
        </Link>
      </Head>
      <Err>{err}</Err>
      {loading && !data && <div className="ad-empty">Loading…</div>}

      {k && data && (
        <>
          <div className="ad-kpis">
            <Kpi label="New leads this week" value={k.new_leads} note={diff(k.new_leads, k.new_leads_prev)} tone={k.new_leads >= k.new_leads_prev ? "good" : "bad"} />
            <Kpi label="Open pipeline" value={eur(k.open_value)} note={`${k.open_count} open ${k.open_count === 1 ? "lead" : "leads"}`} />
            <Kpi
              label="Active projects"
              value={k.active_projects}
              note={k.waiting_on_client ? `${k.waiting_on_client} waiting on the client` : k.active_projects ? "None waiting on clients" : "No projects yet"}
            />
            <Kpi
              label="Unpaid invoices"
              value={eur(k.unpaid_eur)}
              note={k.overdue_count ? `${k.overdue_count} overdue` : k.unpaid_eur ? "Nothing overdue" : "All paid"}
              tone={k.overdue_count ? "bad" : undefined}
            />
            <Kpi label="Monthly recurring" value={eur(k.mrr)} note={diff(k.mrr, k.mrr_prev, "€")} tone={k.mrr >= k.mrr_prev ? "good" : "bad"} />
          </div>

          <div className="ov-grid">
            <section className="ad-card pad ov-col" aria-label="Next steps" style={{ gridColumn: "1 / -1" }}>
              <div className="ov-h">
                <h2>Next steps</h2>
                <span className="ad-muted">{data.next_steps.length} need you</span>
              </div>
              {data.next_steps.length ? (
                <ul className="ov-list">
                  {data.next_steps.slice(0, 8).map((s) => (
                    <li key={s.kind + s.id}>
                      <b className="ov-time">{s.on ? dateShort(s.on) : "—"}</b>
                      <Link href={`/admin/${s.kind === "lead" ? "leads" : "projects"}?id=${s.id}`} className="ov-main">
                        <span>{s.name}</span>
                        <small>{s.state === "missing" ? "No next step set" : s.text || "Follow up"}</small>
                      </Link>
                      {s.state === "late" ? <Pill tone="red">Late</Pill> : s.state === "today" ? <Pill tone="amber">Today</Pill> : <Pill>Set one</Pill>}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="ov-empty">Every open lead and project has a next step that isn&apos;t due yet.</p>
              )}
            </section>

            <section className="ad-card pad ov-col">
              <div className="ov-h">
                <h2>Deadlines</h2>
                <Link href="/admin/projects">Projects</Link>
              </div>
              {data.deadlines.length ? (
                <ul className="ov-list">
                  {data.deadlines.map((d) => (
                    <li key={d.id}>
                      <b className="ov-time">{dateShort(d.due_date)}</b>
                      <Link href={`/admin/projects?id=${d.id}`} className="ov-main">
                        <span>{d.name}</span>
                      </Link>
                      {d.due_date < data.today && <Pill tone="red">Late</Pill>}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="ov-empty">No project deadlines. Start a project from a template to plan one.</p>
              )}
            </section>

            <section className="ad-card pad ov-col">
              <div className="ov-h">
                <h2>To do</h2>
                <span className="ad-muted">{data.tasks.filter((t) => !t.done).length} open</span>
              </div>
              <form
                className="ov-add"
                onSubmit={(e) => {
                  e.preventDefault();
                  void addTask();
                }}
              >
                <input className="ad-input" value={task} onChange={(e) => setTask(e.target.value)} placeholder="Add a task, then press Enter" aria-label="New task" maxLength={200} />
              </form>
              <Err>{act.err}</Err>
              {data.tasks.length ? (
                <ul className="ov-tasks">
                  {data.tasks.map((t) => (
                    <li key={t.id} className={t.done ? "done" : ""}>
                      <label>
                        <input type="checkbox" checked={t.done} onChange={() => void edit(t, { done: !t.done }, { done: t.done })} />
                        <span>{t.title}</span>
                      </label>
                      <input
                        className="ad-input ov-due"
                        type="date"
                        aria-label={`Due date for ${t.title}`}
                        key={t.due_date}
                        defaultValue={t.due_date ?? ""}
                        onBlur={(e) => {
                          // Saved on leaving the box: a half-typed date reads as empty and must not clear the saved one.
                          if (e.target.validity.badInput) e.target.value = t.due_date ?? "";
                          const due = e.target.value || null;
                          if (due !== t.due_date) void edit(t, { due_date: due }, { due_date: t.due_date });
                        }}
                      />
                      <button type="button" className="ad-x" aria-label={`Delete task ${t.title}`} onClick={() => void remove(t)}>
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="ov-empty">Nothing to do. Tasks you add stay here until you tick them off.</p>
              )}
            </section>
          </div>

          <div className="ov-grid">
            <section className="ad-card pad ov-col">
              <div className="ov-h">
                <h2>Pipeline</h2>
                <Link href="/admin/leads">Leads</Link>
              </div>
              {pipeTotal ? (
                <div className="ov-stages">
                  {data.stages.map((s) => (
                    <Link key={s.key} href="/admin/leads" className="ov-stage">
                      <span>{s.name}</span>
                      <div className="ad-bar">
                        <i style={{ width: `${(s.count / Math.max(1, ...data.stages.map((x) => x.count))) * 100}%` }} />
                      </div>
                      <b>{s.count}</b>
                    </Link>
                  ))}
                  <p className="ad-muted" style={{ margin: "6px 0 0" }}>
                    Won this month: <b style={{ color: "#111318" }}>{eur(k.won_month)}</b>
                  </p>
                </div>
              ) : (
                <p className="ov-empty">No leads yet. Requests from the contact form, free audit and price estimate land here.</p>
              )}
            </section>

            <section className="ad-card pad ov-col">
              <div className="ov-h">
                <h2>Monthly recurring revenue</h2>
                <Link href="/admin/clients">Clients</Link>
              </div>
              {data.mrr_bars.some((b) => b.value) ? (
                <div className="ov-bars" role="img" aria-label="Monthly recurring revenue, last 6 months">
                  {data.mrr_bars.map((b) => (
                    <div key={b.month} className="ov-barcol">
                      <small>{b.value ? eur(b.value) : ""}</small>
                      <i style={{ height: `${Math.max(2, (b.value / maxBar) * 100)}%` }} />
                      <span>{MONTH.format(new Date(b.month))}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="ov-empty">No monthly plans yet. Add one on a client (care plan, chatbot, social) and it is counted here.</p>
              )}
            </section>
          </div>

          <section className="ad-card pad ov-col">
            <div className="ov-h">
              <h2>Latest leads</h2>
              <Link href="/admin/leads">All leads</Link>
            </div>
            {data.recent_leads.length ? (
              <ul className="ov-list">
                {data.recent_leads.map((l) => (
                  <li key={l.id}>
                    <Link href={`/admin/leads?id=${l.id}`} className="ov-main">
                      <span>{l.business || l.contact_name || "Unnamed lead"}</span>
                      <small>
                        {[l.service, l.source, ago(l.created_at)].filter(Boolean).join(" · ")}
                      </small>
                    </Link>
                    {l.value_eur > 0 && <b className="ov-val">{eur(l.value_eur)}</b>}
                    <Pill tone={STAGE_TONE[l.stage] ?? ""}>{data.stages.find((s) => s.key === l.stage)?.name ?? l.stage}</Pill>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="ov-empty">No leads yet.</p>
            )}
          </section>

          <Targets />
        </>
      )}
      {act.Toast}
    </Shell>
  );
}

type Kpis = {
  window_days: number;
  targets: Record<string, number>;
  clients: number;
  won_eur: number;
  mrr: number;
  enquiries_30: number;
  enquiries: number;
  offers: number;
  won: number;
  enquiry_to_offer: number | null;
  offer_to_won: number | null;
  median_days_to_offer: number | null;
  projects_done: number;
  projects_on_time: number;
  on_time: number | null;
};

const pct = (v: number | null, part: number, whole: number) => (v == null ? "—" : `${v}% (${part} of ${whole})`);

/** DASH-030: the plan's KPIs (04-strategy §6.4), counted from records, next to the 90-day targets. */
function Targets() {
  const { data: k, err } = useLoad<Kpis>("/api/admin/kpis");
  if (err) return <Err>{err}</Err>;
  if (!k) return null;
  const t = k.targets;
  const rows: [string, string, string][] = [
    ["Clients now", String(k.clients), String(t.clients)],
    [`Won, last ${k.window_days} days`, eur(k.won_eur), eur(t.won_eur)],
    ["Monthly recurring", eur(k.mrr), eur(t.mrr)],
    ["Enquiries, last 30 days", String(k.enquiries_30), `${t.enquiries_30} a month`],
    ["Enquiry → offer", pct(k.enquiry_to_offer, k.offers, k.enquiries), `${t.enquiry_to_offer}%`],
    ["Offer → won", pct(k.offer_to_won, k.won, k.offers), `${t.offer_to_won}%`],
    ["Median days, enquiry → offer", k.median_days_to_offer == null ? "—" : `${k.median_days_to_offer} days`, `≤ ${t.median_days_to_offer} working days`],
    ["Projects done by the due date", pct(k.on_time, k.projects_on_time, k.projects_done), `${t.on_time}%`],
  ];
  return (
    <section className="ad-card pad ov-col" aria-label="Targets">
      <div className="ov-h">
        <h2>Targets</h2>
        <span className="ad-muted">Last {k.window_days} days, from your records</span>
      </div>
      <div className="ad-table-wrap">
        <table className="ad-table">
          <thead>
            <tr>
              <th>Measure</th>
              <th>Now</th>
              <th>90-day target</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, now, target]) => (
              <tr key={label}>
                <td>{label}</td>
                <td>
                  <b>{now}</b>
                </td>
                <td className="ad-muted">{target}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="ad-small ad-muted" style={{ margin: 0 }}>
        Enquiries are leads that wrote to you first. An offer counts when the lead moves to Proposal. Deposits, Instagram and Lighthouse aren&apos;t recorded in
        the admin, so they aren&apos;t shown.
      </p>
    </section>
  );
}
