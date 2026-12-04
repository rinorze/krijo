"use client";
// Projects: what's being built, phase by phase. Tick tasks, ask the client to approve work, track deadlines.
import { useState } from "react";
import { adminApi } from "@/components/AdminProvider";
import { Err, Field, Head, Modal, Pill, Shell, useAction, useLoad, useQueryChange, type Tone } from "@/components/admin/ui";
import { ago, date, dayKey, money } from "@/lib/fmt";
import NextStep from "./NextStep";
import type { Approval, Client, Project, ProjectDetail, ProjectStatus } from "./types";

const STATUS: Record<ProjectStatus, [string, Tone]> = {
  active: ["In progress", "blue"],
  client_review: ["Client review", "amber"],
  paused: ["Paused", ""],
  done: ["Done", "green"],
};
// Capacity rule (docs/sdlc/11-operations-playbook.md, SOP-02, RISK-05): more than this many projects in progress at once
// and new clients get a later start date instead of a squeezed one (DASH-031).
const MAX_ACTIVE = 3;
const IN_PROGRESS: ProjectStatus[] = ["active", "client_review"];

const APPROVAL: Record<Approval["status"], [string, Tone]> = {
  pending: ["Waiting", "amber"],
  approved: ["Approved", "green"],
  changes: ["Changes asked", "red"],
};

function Progress({ pct }: { pct: number }) {
  return (
    <div className="ad-bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} style={{ width: "100%", minWidth: 80 }}>
      <i style={{ width: `${pct}%` }} />
    </div>
  );
}

export default function Projects() {
  const [showDone, setShowDone] = useState(false);
  const [openId, setOpenId] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  useQueryChange("id", (v) => setOpenId(Number(v)));

  const list = useLoad<Project[]>("/api/admin/projects" + (showDone ? "?include_done=true" : ""));
  const rows = list.data ?? [];
  const today = dayKey(new Date());
  const inProgress = rows.filter((p) => IN_PROGRESS.includes(p.status)).length;
  const upsert = (p: Project) => list.set((ls) => (ls ? (ls.some((x) => x.id === p.id) ? ls.map((x) => (x.id === p.id ? p : x)) : [p, ...ls]) : [p]));

  return (
    <Shell current="projects">
      <Head title="Projects" sub="Sorted by deadline. Clients see the same phases and progress in their portal.">
        <a className="ad-btn sec" href="/admin/templates">
          Start from a template
        </a>
        <button type="button" className="ad-btn" onClick={() => setAdding(true)}>
          + Blank project
        </button>
      </Head>
      <label className="ad-check">
        <input type="checkbox" checked={showDone} onChange={(e) => setShowDone(e.target.checked)} /> Show finished projects
      </label>
      <Err>{list.err}</Err>
      {inProgress > MAX_ACTIVE && (
        <p role="status" className="ad-warn">
          {inProgress} projects are in progress, more than the {MAX_ACTIVE} the studio takes on at once. Offer new clients a later start date
          rather than squeezing them in.
        </p>
      )}

      <div className="ad-split">
        <div className="list ad-card ad-table-wrap">
          <table className="ad-table">
            <thead>
              <tr>
                <th>Project</th>
                <th style={{ width: "22%" }}>Progress</th>
                <th>Due</th>
                <th>Stage</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => {
                const late = p.due_date && p.due_date < today && p.status !== "done";
                return (
                  <tr
                    key={p.id}
                    className={"click" + (p.id === openId ? " sel" : "")}
                    onClick={() => setOpenId(p.id)}
                    tabIndex={0}
                    onKeyDown={(e) => e.key === "Enter" && setOpenId(p.id)}
                  >
                    <td>
                      <b style={{ fontWeight: 600 }}>
                        {p.client_name} · {p.name}
                      </b>
                      <br />
                      <span className="ad-small ad-muted">{p.template_name}</span>
                    </td>
                    <td>
                      <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <Progress pct={p.progress.pct} />
                        <span className="ad-small ad-muted">{p.progress.pct}%</span>
                      </span>
                    </td>
                    <td className="ad-small" style={{ color: late ? "#B3261E" : undefined, whiteSpace: "nowrap" }}>
                      {date(p.due_date)}
                    </td>
                    <td>
                      <Pill tone={STATUS[p.status][1]}>{p.status === "active" ? p.stage : STATUS[p.status][0]}</Pill>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!rows.length && <div className="ad-empty">{list.loading ? "Loading…" : "No projects. Start one from a template."}</div>}
        </div>
        {openId != null && <ProjectPanel key={openId} id={openId} onClose={() => setOpenId(null)} onChange={upsert} />}
      </div>

      {adding && (
        <NewProject
          onClose={() => setAdding(false)}
          onDone={(p) => {
            upsert(p);
            setAdding(false);
            setOpenId(p.id);
          }}
        />
      )}
    </Shell>
  );
}

function ProjectPanel({ id, onClose, onChange }: { id: number; onClose: () => void; onChange: (p: Project) => void }) {
  const one = useLoad<ProjectDetail>(`/api/admin/projects/${id}`);
  const act = useAction();
  const [newTask, setNewTask] = useState<Record<number, string>>({});
  const [ask, setAsk] = useState<{ title: string; description: string; link: string } | null>(null);
  const [edit, setEdit] = useState<{ name: string; start_date: string; due_date: string; value_eur: string; description: string } | null>(null);
  const p = one.data;
  const keep = (d: ProjectDetail) => {
    one.set(d);
    onChange(d);
  };
  const call = async (path: string, opts: Parameters<typeof adminApi>[1], ok?: string) => {
    const r = await act.run(() => adminApi<ProjectDetail>(path, opts), ok);
    if (r) keep(r);
    return r;
  };

  if (!p)
    return (
      <aside className="ad-panel">
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <span className="ad-muted">{one.err || "Loading…"}</span>
          <button type="button" className="ad-x" aria-label="Close details" onClick={onClose}>
            ×
          </button>
        </div>
      </aside>
    );

  return (
    <aside className="ad-panel" aria-label={`Project ${p.name}`}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          <span className="ad-small ad-muted">
            <a href={`/admin/clients?id=${p.client_id}`}>{p.client_name}</a> · {p.template_name}
          </span>
          <h2>{p.name}</h2>
        </div>
        <button type="button" className="ad-x" aria-label="Close details" onClick={onClose}>
          ×
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <span style={{ display: "flex", justifyContent: "space-between", fontSize: 13 }}>
          <span>
            {p.progress.done} / {p.progress.total} tasks
          </span>
          <b>{p.progress.pct}%</b>
        </span>
        <Progress pct={p.progress.pct} />
      </div>

      <Field label="Status">
        <select className="ad-input" value={p.status} disabled={act.busy} onChange={(e) => call(`/api/admin/projects/${p.id}`, { method: "PATCH", body: { status: e.target.value } }, "Status saved")}>
          {Object.entries(STATUS).map(([k, [n]]) => (
            <option key={k} value={k}>
              {n}
            </option>
          ))}
        </select>
      </Field>

      {edit ? (
        <form
          className="ad-form"
          onSubmit={async (e) => {
            e.preventDefault();
            const r = await call(
              `/api/admin/projects/${p.id}`,
              {
                method: "PATCH",
                body: { ...edit, start_date: edit.start_date || null, due_date: edit.due_date || null, value_eur: Math.round(Number(edit.value_eur) || 0) },
              },
              "Project saved",
            );
            if (r) setEdit(null);
          }}
        >
          <Field label="Name">
            <input className="ad-input" required maxLength={160} value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
          </Field>
          <div className="ad-grid2">
            <Field label="Start">
              <input className="ad-input" type="date" value={edit.start_date} onChange={(e) => setEdit({ ...edit, start_date: e.target.value })} />
            </Field>
            <Field label="Due">
              <input className="ad-input" type="date" value={edit.due_date} onChange={(e) => setEdit({ ...edit, due_date: e.target.value })} />
            </Field>
            <Field label={`Value (${p.currency})`}>
              <input className="ad-input" type="number" min={0} value={edit.value_eur} onChange={(e) => setEdit({ ...edit, value_eur: e.target.value })} />
            </Field>
          </div>
          <Field label="Description" hint="Clients see this in their portal.">
            <textarea className="ad-input" maxLength={4000} value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} />
          </Field>
          <div className="ad-actions">
            <button type="submit" className="ad-btn sm" disabled={act.busy}>
              Save
            </button>
            <button type="button" className="ad-btn sm sec" onClick={() => setEdit(null)}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <dl className="ad-kv">
            <dt>Start</dt>
            <dd>{date(p.start_date)}</dd>
            <dt>Due</dt>
            <dd>{date(p.due_date)}</dd>
            <dt>Value</dt>
            <dd>{money(p.value_eur, p.currency)}</dd>
          </dl>
          {p.description && <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, whiteSpace: "pre-wrap" }}>{p.description}</p>}
          <button
            type="button"
            className="ad-btn sm sec"
            style={{ alignSelf: "flex-start" }}
            onClick={() => setEdit({ name: p.name, start_date: p.start_date ?? "", due_date: p.due_date ?? "", value_eur: String(p.value_eur), description: p.description })}
          >
            Edit details
          </button>
        </>
      )}

      {p.status !== "done" && <NextStep value={p} save={(v) => call(`/api/admin/projects/${p.id}`, { method: "PATCH", body: v }, "Next step saved")} />}

      {p.phases.map((ph, i) => {
        const done = ph.tasks.filter((t) => t.done).length;
        return (
          <div key={ph.id} className="ad-sep">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
              <h3>
                {i + 1}. {ph.name_en}
              </h3>
              <span className="ad-small ad-muted">
                {done} / {ph.tasks.length}
                {ph.tasks.length > 0 && done === ph.tasks.length ? " · done" : ""}
              </span>
            </div>
            {ph.tasks.map((t) => (
              <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <label className="ad-check" style={{ flex: 1, fontWeight: 400, textDecoration: t.done ? "line-through" : undefined, color: t.done ? "#5B6270" : undefined }}>
                  <input type="checkbox" checked={t.done} disabled={act.busy} onChange={(e) => call(`/api/admin/project-tasks/${t.id}`, { method: "PATCH", body: { done: e.target.checked } })} />
                  {t.title}
                </label>
                <button
                  type="button"
                  aria-label={`Remove task ${t.title}`}
                  title="Remove task"
                  className="ad-btn sm ghost"
                  style={{ padding: "0 8px", color: "#5B6270" }}
                  onClick={() => call(`/api/admin/project-tasks/${t.id}`, { method: "DELETE" })}
                >
                  ×
                </button>
              </div>
            ))}
            <form
              style={{ display: "flex", gap: 6 }}
              onSubmit={async (e) => {
                e.preventDefault();
                const title = (newTask[ph.id] || "").trim();
                if (!title) return;
                if (await call("/api/admin/project-tasks", { body: { phase_id: ph.id, title } })) setNewTask({ ...newTask, [ph.id]: "" });
              }}
            >
              <input
                className="ad-input"
                style={{ height: 34, fontSize: 13 }}
                placeholder="Add a task…"
                aria-label={`Add a task to ${ph.name_en}`}
                maxLength={200}
                value={newTask[ph.id] || ""}
                onChange={(e) => setNewTask({ ...newTask, [ph.id]: e.target.value })}
              />
              <button type="submit" className="ad-btn sm sec">
                Add
              </button>
            </form>
          </div>
        );
      })}

      <div className="ad-sep">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3>Client approvals</h3>
          {!ask && (
            <button type="button" className="ad-btn sm ghost" onClick={() => setAsk({ title: "", description: "", link: "" })}>
              + Ask to approve
            </button>
          )}
        </div>
        {ask && (
          <form
            className="ad-form"
            onSubmit={async (e) => {
              e.preventDefault();
              const r = await act.run(() => adminApi<Approval>(`/api/admin/projects/${p.id}/approvals`, { body: ask }), "Approval requested. The client gets an email.");
              if (r) {
                setAsk(null);
                one.reload();
                onChange({ ...p, status: "client_review", stage: "Client review" });
              }
            }}
          >
            <Field label="What should they approve?">
              <input className="ad-input" required maxLength={200} placeholder="Homepage design" value={ask.title} onChange={(e) => setAsk({ ...ask, title: e.target.value })} />
            </Field>
            <Field label="Short note (optional)">
              <input className="ad-input" maxLength={300} value={ask.description} onChange={(e) => setAsk({ ...ask, description: e.target.value })} />
            </Field>
            <Field label="Link to preview (optional)">
              <input className="ad-input" type="url" maxLength={500} placeholder="https://" value={ask.link} onChange={(e) => setAsk({ ...ask, link: e.target.value })} />
            </Field>
            <div className="ad-actions">
              <button type="submit" className="ad-btn sm" disabled={act.busy}>
                Send to client
              </button>
              <button type="button" className="ad-btn sm sec" onClick={() => setAsk(null)}>
                Cancel
              </button>
            </div>
          </form>
        )}
        {p.approvals.map((a) => (
          <div key={a.id} style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 14 }}>
            <span style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
              <b style={{ fontWeight: 600 }}>{a.title}</b>
              <Pill tone={APPROVAL[a.status][1]}>{APPROVAL[a.status][0]}</Pill>
            </span>
            {a.comment && <span style={{ fontSize: 13, whiteSpace: "pre-wrap" }}>“{a.comment}”</span>}
            <span className="ad-small ad-muted">
              Asked {ago(a.created_at)}
              {a.decided_at ? ` · answered ${ago(a.decided_at)}${a.decided_by ? ` by ${a.decided_by}` : ""}` : ""}
              {a.status === "pending" && (
                <>
                  {" · "}
                  <button
                    type="button"
                    style={{ border: 0, background: "none", padding: 0, color: "#B3261E", fontSize: 13, cursor: "pointer" }}
                    onClick={async () => {
                      if (!window.confirm(`Withdraw “${a.title}”?`)) return;
                      if (await act.run(() => adminApi(`/api/admin/approvals/${a.id}`, { method: "DELETE" }), "Approval withdrawn")) one.reload();
                    }}
                  >
                    Withdraw
                  </button>
                </>
              )}
            </span>
          </div>
        ))}
        {!p.approvals.length && !ask && <span className="ad-small ad-muted">Nothing sent for approval yet.</span>}
      </div>
      <Err>{act.err}</Err>
      {act.Toast}
    </aside>
  );
}

function NewProject({ onClose, onDone }: { onClose: () => void; onDone: (p: ProjectDetail) => void }) {
  const clients = useLoad<Client[]>("/api/admin/clients");
  const today = dayKey(new Date());
  const [f, setF] = useState({ client_id: "", name: "", start_date: today, due_date: "", value_eur: "", currency: "EUR", description: "" });
  const act = useAction();
  return (
    <Modal title="Blank project" onClose={onClose}>
      <p className="ad-small ad-muted" style={{ margin: 0 }}>
        Starts with four empty phases: Brief, Design, Build, Launch. For ready-made phases and tasks, start from a template.
      </p>
      <form
        className="ad-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const r = await act.run(
            () =>
              adminApi<ProjectDetail>("/api/admin/projects", {
                body: { ...f, client_id: Number(f.client_id), due_date: f.due_date || null, value_eur: Math.round(Number(f.value_eur) || 0) },
              }),
            "Project created",
          );
          if (r) onDone(r);
        }}
      >
        <Field label="Client">
          <select className="ad-input" required value={f.client_id} onChange={(e) => setF({ ...f, client_id: e.target.value })}>
            <option value="">Choose a client…</option>
            {clients.data
              ?.filter((c) => c.status !== "past")
              .map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
          </select>
        </Field>
        <Field label="Project name">
          <input className="ad-input" required maxLength={160} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        </Field>
        <div className="ad-grid2">
          <Field label="Start">
            <input className="ad-input" type="date" value={f.start_date} onChange={(e) => setF({ ...f, start_date: e.target.value })} />
          </Field>
          <Field label="Due">
            <input className="ad-input" type="date" value={f.due_date} onChange={(e) => setF({ ...f, due_date: e.target.value })} />
          </Field>
          <Field label="Value">
            <input className="ad-input" type="number" min={0} value={f.value_eur} onChange={(e) => setF({ ...f, value_eur: e.target.value })} />
          </Field>
          <Field label="Currency">
            <select className="ad-input" value={f.currency} onChange={(e) => setF({ ...f, currency: e.target.value })}>
              <option>EUR</option>
              <option>ALL</option>
              <option>MKD</option>
            </select>
          </Field>
        </div>
        <Field label="Description">
          <textarea className="ad-input" maxLength={4000} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
        </Field>
        <Err>{act.err || clients.err}</Err>
        <div className="ad-actions">
          <button type="submit" className="ad-btn" disabled={act.busy}>
            Create project
          </button>
          <button type="button" className="ad-btn sec" onClick={onClose}>
            Cancel
          </button>
        </div>
      </form>
    </Modal>
  );
}
