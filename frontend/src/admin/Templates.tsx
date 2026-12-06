"use client";
// Project templates: ready-made phases and tasks. "Use" starts a project for a client in one step.
import { useRouter } from "next/navigation";
import { useState } from "react";
import { adminApi } from "@/components/AdminProvider";
import { Err, Field, Head, Modal, Pill, Seg, Shell, useAction, useLoad, useQueryParam } from "@/components/admin/ui";
import { dayKey, eur } from "@/lib/fmt";
import StartingPoints from "./StartingPoints";
import type { Client, ProjectDetail, Template } from "./types";

type Offer = { on: boolean; pct: number; total: number; left: number };
type PhaseForm = { en: string; sq: string; tasks: string };
type TplForm = { name: string; category: string; price_eur: string; monthly_eur: string; days: string; phases: PhaseForm[] };

const price = (t: Template) => (t.price_eur ? eur(t.price_eur) : "") + (t.monthly_eur ? `${t.price_eur ? " + " : ""}${eur(t.monthly_eur)}/mo` : "") || "€0";

export default function Templates() {
  const router = useRouter();
  const list = useLoad<Template[]>("/api/admin/templates");
  const site = useLoad<{ offer: Offer }>("/api/public/site");
  const clientParam = useQueryParam("client");
  const [using, setUsing] = useState<Template | null>(null);
  const [editing, setEditing] = useState<Template | "new" | null>(null);
  const [cat, setCat] = useState("All");
  const [view, setView] = useState<"projects" | "points">("projects");
  const tpls = list.data ?? [];
  const cats = ["All", ...new Set(tpls.map((t) => t.category))];
  const shown = tpls.filter((t) => cat === "All" || t.category === cat);

  const views = (
    <Seg
      label="Kind of template"
      value={view}
      options={[
        ["projects", "Project templates"],
        ["points", "Starting points"],
      ]}
      onChange={setView}
    />
  );

  if (view === "points")
    return (
      <Shell current="templates">
        <Head title="Templates" sub="What to ask, check and deliver for each service." />
        <StartingPoints>{views}</StartingPoints>
      </Shell>
    );

  return (
    <Shell current="templates">
      <Head
        title="Templates"
        sub={clientParam ? "Pick a template to start the project. Phases and tasks are copied in, so you can change them afterwards." : "Phases and tasks for each kind of job. Edit them once, reuse them for every client."}
      >
        <button type="button" className="ad-btn sec" onClick={() => setEditing("new")}>
          + New template
        </button>
      </Head>
      {views}
      <div className="ad-seg" role="group" aria-label="Category">
        {cats.map((c) => (
          <button key={c} type="button" aria-pressed={c === cat} onClick={() => setCat(c)}>
            {c}
          </button>
        ))}
      </div>
      <Err>{list.err}</Err>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 12 }}>
        {shown.map((t) => (
          <div key={t.id} className="ad-card pad" style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "flex-start" }}>
              <b style={{ fontSize: 15, fontWeight: 600 }}>{t.name}</b>
              <Pill tone="blue">{t.category}</Pill>
            </div>
            <span style={{ fontSize: 18, fontWeight: 600, letterSpacing: "-0.02em" }}>{price(t)}</span>
            <span className="ad-small ad-muted">
              {t.days} days · {t.phases.length} phases · {t.task_count} tasks
              <br />
              Used {t.used_count} {t.used_count === 1 ? "time" : "times"}
            </span>
            <div className="ad-actions" style={{ marginTop: "auto" }}>
              <button type="button" className="ad-btn sm" onClick={() => setUsing(t)}>
                Use
              </button>
              <button type="button" className="ad-btn sm sec" onClick={() => setEditing(t)}>
                Edit
              </button>
            </div>
          </div>
        ))}
      </div>
      {!shown.length && <div className="ad-empty">{list.loading ? "Loading…" : "No templates yet."}</div>}

      {using && (
        <UseTemplate
          t={using}
          clientId={clientParam || ""}
          offer={site.data?.offer}
          onClose={() => setUsing(null)}
          onDone={(p) => router.push(`/admin/projects?id=${p.id}`)}
        />
      )}
      {editing && (
        <EditTemplate
          t={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onDone={() => {
            setEditing(null);
            list.reload();
          }}
        />
      )}
    </Shell>
  );
}

function UseTemplate({ t, clientId, offer, onClose, onDone }: { t: Template; clientId: string; offer?: Offer; onClose: () => void; onDone: (p: ProjectDetail) => void }) {
  const clients = useLoad<Client[]>("/api/admin/clients");
  const act = useAction();
  const offerOpen = !!offer?.on && offer.left > 0;
  const [f, setF] = useState({ client_id: clientId, name: t.name, start_date: dayKey(new Date()), currency: "EUR", founding_offer: false, add_subscription: false });
  // Default the currency to the client's country whenever the chosen client (or the client list) changes.
  const chosen = clients.data?.find((x) => String(x.id) === f.client_id);
  const [currencyFor, setCurrencyFor] = useState<number | null>(null);
  if (chosen && chosen.id !== currencyFor) {
    setCurrencyFor(chosen.id);
    setF((v) => ({ ...v, currency: { AL: "ALL", MK: "MKD" }[chosen.country] ?? "EUR" }));
  }
  const value = f.founding_offer && offer ? Math.round((t.price_eur * (100 - offer.pct)) / 100) : t.price_eur;
  return (
    <Modal title={`Start “${t.name}”`} onClose={onClose}>
      <form
        className="ad-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const r = await act.run(() => adminApi<ProjectDetail>(`/api/admin/templates/${t.id}/use`, { body: { ...f, client_id: Number(f.client_id) } }), "Project created");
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
          <input className="ad-input" maxLength={160} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        </Field>
        <div className="ad-grid2">
          <Field label="Start date" hint={`Due ${t.days} days later`}>
            <input className="ad-input" type="date" required value={f.start_date} onChange={(e) => setF({ ...f, start_date: e.target.value })} />
          </Field>
          <Field label="Currency">
            <select className="ad-input" value={f.currency} onChange={(e) => setF({ ...f, currency: e.target.value })}>
              <option>EUR</option>
              <option>ALL</option>
              <option>MKD</option>
            </select>
          </Field>
        </div>
        {offerOpen && (
          <label className="ad-check">
            <input type="checkbox" checked={f.founding_offer} onChange={(e) => setF({ ...f, founding_offer: e.target.checked })} />
            Founding client: −{offer!.pct}% ({offer!.left} of {offer!.total} spots left)
          </label>
        )}
        {t.monthly_eur > 0 && (
          <label className="ad-check">
            <input type="checkbox" checked={f.add_subscription} onChange={(e) => setF({ ...f, add_subscription: e.target.checked })} />
            Add the {eur(t.monthly_eur)}/month plan, starting on the due date
          </label>
        )}
        <p className="ad-small ad-muted" style={{ margin: 0 }}>
          Project value {eur(value)} · {t.phases.length} phases, {t.task_count} tasks copied in.
        </p>
        <Err>{act.err || clients.err}</Err>
        <div className="ad-actions">
          <button type="submit" className="ad-btn" disabled={act.busy}>
            {act.busy ? "Creating…" : "Create project"}
          </button>
          <button type="button" className="ad-btn sec" onClick={onClose}>
            Cancel
          </button>
        </div>
      </form>
    </Modal>
  );
}

function EditTemplate({ t, onClose, onDone }: { t: Template | null; onClose: () => void; onDone: () => void }) {
  const act = useAction();
  const [f, setF] = useState<TplForm>(() =>
    t
      ? {
          name: t.name,
          category: t.category,
          price_eur: String(t.price_eur),
          monthly_eur: String(t.monthly_eur),
          days: String(t.days),
          phases: t.phases.map((p) => ({ en: p.en, sq: p.sq, tasks: (p.tasks || []).join("\n") })),
        }
      : { name: "", category: "Website", price_eur: "", monthly_eur: "0", days: "14", phases: [{ en: "Brief", sq: "Brief", tasks: "" }] },
  );
  const setPhase = (i: number, p: Partial<PhaseForm>) => setF({ ...f, phases: f.phases.map((x, j) => (j === i ? { ...x, ...p } : x)) });
  return (
    <Modal title={t ? `Edit “${t.name}”` : "New template"} onClose={onClose}>
      <form
        className="ad-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const body = {
            name: f.name,
            category: f.category,
            price_eur: Math.round(Number(f.price_eur) || 0),
            monthly_eur: Math.round(Number(f.monthly_eur) || 0),
            days: Math.max(1, Math.round(Number(f.days) || 14)),
            phases: f.phases
              .filter((p) => p.en.trim())
              .map((p) => ({ en: p.en.trim(), sq: p.sq.trim() || p.en.trim(), tasks: p.tasks.split("\n").map((x) => x.trim()).filter(Boolean) })),
          };
          const r = await act.run(() => (t ? adminApi(`/api/admin/templates/${t.id}`, { method: "PUT", body }) : adminApi("/api/admin/templates", { body })), "Template saved");
          if (r) onDone();
        }}
      >
        <div className="ad-grid2">
          <Field label="Name">
            <input className="ad-input" required maxLength={120} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          </Field>
          <Field label="Category">
            <input className="ad-input" required maxLength={40} list="tpl-cats" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} />
            <datalist id="tpl-cats">
              {["Website", "Brand", "AI", "Social", "SEO"].map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </Field>
          <Field label="Price (€)">
            <input className="ad-input" type="number" min={0} required value={f.price_eur} onChange={(e) => setF({ ...f, price_eur: e.target.value })} />
          </Field>
          <Field label="Monthly (€)">
            <input className="ad-input" type="number" min={0} value={f.monthly_eur} onChange={(e) => setF({ ...f, monthly_eur: e.target.value })} />
          </Field>
          <Field label="Days to deliver">
            <input className="ad-input" type="number" min={1} max={365} value={f.days} onChange={(e) => setF({ ...f, days: e.target.value })} />
          </Field>
        </div>
        <span style={{ fontSize: 13, fontWeight: 600 }}>Phases</span>
        <span className="ad-small ad-muted" style={{ marginTop: -8 }}>
          Clients see the Albanian phase names in their portal. One task per line.
        </span>
        {f.phases.map((p, i) => (
          <div key={i} className="ad-card" style={{ padding: 12, display: "flex", flexDirection: "column", gap: 8 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 32px", gap: 6 }}>
              <input className="ad-input" aria-label={`Phase ${i + 1} name in English`} placeholder="Name (English)" maxLength={80} value={p.en} onChange={(e) => setPhase(i, { en: e.target.value })} />
              <input className="ad-input" aria-label={`Phase ${i + 1} name in Albanian`} placeholder="Emri (shqip)" maxLength={80} value={p.sq} onChange={(e) => setPhase(i, { sq: e.target.value })} />
              <button
                type="button"
                className="ad-btn sm ghost"
                style={{ padding: 0, height: 40, color: "#5B6270" }}
                aria-label={`Remove phase ${i + 1}`}
                onClick={() => setF({ ...f, phases: f.phases.filter((_, j) => j !== i) })}
              >
                ×
              </button>
            </div>
            <textarea className="ad-input" aria-label={`Phase ${i + 1} tasks`} placeholder="Tasks, one per line" value={p.tasks} onChange={(e) => setPhase(i, { tasks: e.target.value })} />
          </div>
        ))}
        <button type="button" className="ad-btn sm ghost" style={{ alignSelf: "flex-start" }} onClick={() => setF({ ...f, phases: [...f.phases, { en: "", sq: "", tasks: "" }] })}>
          + Add phase
        </button>
        <Err>{act.err}</Err>
        <div className="ad-actions">
          <button type="submit" className="ad-btn" disabled={act.busy}>
            Save template
          </button>
          <button type="button" className="ad-btn sec" onClick={onClose}>
            Cancel
          </button>
          {t && (
            <button
              type="button"
              className="ad-btn danger"
              disabled={act.busy}
              onClick={async () => {
                if (!window.confirm(`Archive “${t.name}”? Projects already made from it are not affected.`)) return;
                if (await act.run(() => adminApi(`/api/admin/templates/${t.id}`, { method: "DELETE" }), "Template archived")) onDone();
              }}
            >
              Archive
            </button>
          )}
        </div>
      </form>
    </Modal>
  );
}
