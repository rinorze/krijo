"use client";
// Clients: everyone you work for, their monthly plans, projects and invoices.
import { useMemo, useState } from "react";
import { adminApi } from "@/components/AdminProvider";
import { Err, Field, Head, Kpi, Modal, Pill, Seg, Shell, useAction, useLoad, useQueryChange } from "@/components/admin/ui";
import { date, dayKey, eur, money, waHref } from "@/lib/fmt";
import Jobs from "./Jobs";
import { CLIENT_STATUS, COUNTRY_NAME, type Client, type ClientStatus } from "./types";

type Form = {
  name: string;
  city: string;
  country: string;
  contact_name: string;
  email: string;
  phone: string;
  services: string;
  status: ClientStatus;
  since: string;
  notes: string;
  vat_registered: boolean;
  language: "sq" | "en" | "de" | "mk";
};
const blank: Form = {
  name: "",
  city: "",
  country: "KS",
  contact_name: "",
  email: "",
  phone: "",
  services: "",
  status: "onboarding",
  since: "",
  notes: "",
  vat_registered: false,
  language: "sq",
};
const toForm = (c: Client): Form => ({
  name: c.name,
  city: c.city,
  country: c.country,
  contact_name: c.contact_name,
  email: c.email,
  phone: c.phone,
  services: c.services,
  status: c.status,
  since: c.since ?? "",
  notes: c.notes,
  vat_registered: c.vat_registered,
  language: c.language,
});
const fromForm = (f: Form) => ({ ...f, since: f.since || null });

export default function Clients() {
  const [status, setStatus] = useState<"all" | ClientStatus>("all");
  const [q, setQ] = useState("");
  const [openId, setOpenId] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  useQueryChange("id", (v) => setOpenId(Number(v)));

  const list = useLoad<Client[]>("/api/admin/clients");
  const all = useMemo(() => list.data ?? [], [list.data]);
  const needle = q.trim().toLowerCase();
  const rows = all.filter(
    (c) =>
      (status === "all" ? c.status !== "past" : c.status === status) &&
      (!needle || [c.name, c.city, c.contact_name, c.email, c.services].some((v) => v?.toLowerCase().includes(needle))),
  );
  const live = all.filter((c) => c.status !== "past");
  const upsert = (c: Client) => list.set((ls) => (ls ? (ls.some((x) => x.id === c.id) ? ls.map((x) => (x.id === c.id ? { ...x, ...c } : x)) : [c, ...ls]) : [c]));

  return (
    <Shell current="clients">
      <Head title="Clients" sub="Businesses you work for. Click a row for details, monthly plans, projects and invoices.">
        <a className="ad-btn sec" href="/api/admin/clients.csv" download>
          Export CSV
        </a>
        <button type="button" className="ad-btn" onClick={() => setAdding(true)}>
          + Add client
        </button>
      </Head>

      <div className="ad-kpis">
        <Kpi label="Clients" value={live.length} note={`${all.filter((c) => c.status === "onboarding").length} onboarding`} />
        <Kpi label="Monthly recurring" value={eur(live.reduce((a, c) => a + c.mrr, 0))} note="from active monthly plans" />
        <Kpi label="With portal access" value={all.filter((c) => c.users.length).length} note="clients who can sign in" />
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
        <Seg
          label="Status"
          value={status}
          onChange={setStatus}
          options={[
            ["all", "Current"],
            ["active", "Active"],
            ["onboarding", "Onboarding"],
            ["paused", "Paused"],
            ["past", "Past"],
          ]}
        />
        <input className="ad-input ad-search" type="search" placeholder="Search clients…" aria-label="Search clients" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <Err>{list.err}</Err>

      <div className="ad-split">
        <div className="list ad-card ad-table-wrap">
          <table className="ad-table">
            <thead>
              <tr>
                <th>Client</th>
                <th>Contact</th>
                <th>Services</th>
                <th className="ad-num">MRR</th>
                <th>Status</th>
                <th>Since</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr
                  key={c.id}
                  className={"click" + (c.id === openId ? " sel" : "")}
                  onClick={() => setOpenId(c.id)}
                  tabIndex={0}
                  onKeyDown={(e) => e.key === "Enter" && setOpenId(c.id)}
                >
                  <td>
                    <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <i aria-hidden style={{ width: 10, height: 10, borderRadius: 3, background: c.color, flex: "none" }} />
                      <span>
                        <b style={{ fontWeight: 600 }}>{c.name}</b>
                        <br />
                        <span className="ad-small ad-muted">{[c.city, COUNTRY_NAME[c.country]].filter(Boolean).join(", ")}</span>
                      </span>
                    </span>
                  </td>
                  <td className="ad-small">{c.contact_name || "—"}</td>
                  <td className="ad-small">{c.services || "—"}</td>
                  <td className="ad-num">{c.mrr ? eur(c.mrr) : "—"}</td>
                  <td>
                    <Pill tone={CLIENT_STATUS[c.status][1]}>{CLIENT_STATUS[c.status][0]}</Pill>
                  </td>
                  <td className="ad-small ad-muted">{date(c.since)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!rows.length && <div className="ad-empty">{list.loading ? "Loading…" : all.length ? "No clients match." : "No clients yet. Convert a lead or add one."}</div>}
        </div>
        {openId != null && <ClientPanel key={openId} id={openId} onClose={() => setOpenId(null)} onChange={upsert} />}
      </div>

      {adding && (
        <ClientModal
          title="Add a client"
          initial={blank}
          onClose={() => setAdding(false)}
          submit={(f) => adminApi<Client>("/api/admin/clients", { body: fromForm(f) })}
          onDone={(c) => {
            upsert(c);
            setAdding(false);
            setOpenId(c.id);
          }}
        />
      )}
    </Shell>
  );
}

function ClientPanel({ id, onClose, onChange }: { id: number; onClose: () => void; onChange: (c: Client) => void }) {
  const one = useLoad<Client>(`/api/admin/clients/${id}`);
  const act = useAction();
  const [editing, setEditing] = useState(false);
  const [sub, setSub] = useState<{ name: string; monthly_eur: string; start_date: string } | null>(null);
  const c = one.data;
  const keep = (n: Client) => {
    one.set((o) => (o ? { ...o, ...n } : n));
    onChange(n);
  };

  if (!c)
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

  const today = dayKey(new Date());
  return (
    <aside className="ad-panel" aria-label={`Client ${c.name}`}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <h2>{c.name}</h2>
          <Pill tone={CLIENT_STATUS[c.status][1]}>{CLIENT_STATUS[c.status][0]}</Pill>
        </div>
        <button type="button" className="ad-x" aria-label="Close details" onClick={onClose}>
          ×
        </button>
      </div>
      <dl className="ad-kv">
        <dt>Contact</dt>
        <dd>{c.contact_name || "—"}</dd>
        <dt>Email</dt>
        <dd>{c.email ? <a href={`mailto:${c.email}`}>{c.email}</a> : "—"}</dd>
        <dt>Phone</dt>
        <dd>
          {waHref(c.phone) ? (
            <a href={waHref(c.phone)} target="_blank" rel="noreferrer noopener" title="Open in WhatsApp">
              {c.phone}
            </a>
          ) : (
            c.phone || "—"
          )}
        </dd>
        <dt>Location</dt>
        <dd>{[c.city, COUNTRY_NAME[c.country]].filter(Boolean).join(", ") || "—"}</dd>
        <dt>Services</dt>
        <dd>{c.services || "—"}</dd>
        <dt>Client since</dt>
        <dd>{date(c.since)}</dd>
        <dt>Language</dt>
        <dd>{{ sq: "Albanian", en: "English", de: "German", mk: "Macedonian" }[c.language]}</dd>
        <dt>VAT</dt>
        <dd>{c.vat_registered ? "VAT registered" : "Not VAT registered"}</dd>
      </dl>
      {c.notes && <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, whiteSpace: "pre-wrap" }}>{c.notes}</p>}
      <div className="ad-actions">
        <button type="button" className="ad-btn sm sec" onClick={() => setEditing(true)}>
          Edit details
        </button>
        <a className="ad-btn sm sec" href={`/admin/portal?client=${c.id}`}>
          Client portal
        </a>
      </div>

      {/* There's no Macedonian text, so those clients get English. */}
      <Jobs owner={{ client_id: c.id }} language={c.language === "mk" ? "en" : c.language} />

      <div className="ad-sep">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3>Monthly plans · {eur(c.mrr)}/mo</h3>
          {!sub && (
            <button type="button" className="ad-btn sm ghost" onClick={() => setSub({ name: "", monthly_eur: "", start_date: today })}>
              + Add
            </button>
          )}
        </div>
        {c.subscriptions.map((s) => {
          const ended = !!s.end_date && s.end_date < today;
          return (
            <div key={s.id} style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 14, alignItems: "center" }}>
              <span>
                {s.name} · {eur(s.monthly_eur)}/mo
                <br />
                <span className="ad-small ad-muted">
                  from {date(s.start_date)}
                  {s.end_date ? ` to ${date(s.end_date)}` : ""}
                </span>
              </span>
              {!ended && !s.end_date && (
                <button
                  type="button"
                  className="ad-btn sm sec"
                  disabled={act.busy}
                  onClick={async () => {
                    if (!window.confirm(`End “${s.name}” today? It stops counting toward MRR after today.`)) return;
                    const r = await act.run(
                      () => adminApi<Client>(`/api/admin/subscriptions/${s.id}`, { method: "PATCH", body: { name: s.name, monthly_eur: s.monthly_eur, start_date: s.start_date, end_date: today } }),
                      "Plan ended",
                    );
                    if (r) keep(r);
                  }}
                >
                  End
                </button>
              )}
            </div>
          );
        })}
        {!c.subscriptions.length && !sub && <span className="ad-small ad-muted">No monthly plans.</span>}
        {sub && (
          <form
            className="ad-form"
            onSubmit={async (e) => {
              e.preventDefault();
              const r = await act.run(
                () => adminApi<Client>(`/api/admin/clients/${c.id}/subscriptions`, { body: { ...sub, monthly_eur: Math.round(Number(sub.monthly_eur) || 0) } }),
                "Plan added",
              );
              if (r) {
                keep(r);
                setSub(null);
              }
            }}
          >
            <Field label="Plan">
              <input className="ad-input" required maxLength={120} placeholder="Chatbot care, Hosting…" value={sub.name} onChange={(e) => setSub({ ...sub, name: e.target.value })} />
            </Field>
            <div className="ad-grid2">
              <Field label="€ per month">
                <input className="ad-input" type="number" required min={0} value={sub.monthly_eur} onChange={(e) => setSub({ ...sub, monthly_eur: e.target.value })} />
              </Field>
              <Field label="Starts">
                <input className="ad-input" type="date" required value={sub.start_date} onChange={(e) => setSub({ ...sub, start_date: e.target.value })} />
              </Field>
            </div>
            <div className="ad-actions">
              <button type="submit" className="ad-btn sm" disabled={act.busy}>
                Add plan
              </button>
              <button type="button" className="ad-btn sm sec" onClick={() => setSub(null)}>
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="ad-sep">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3>Projects</h3>
          <a className="ad-btn sm ghost" href={`/admin/templates?client=${c.id}`}>
            + New from template
          </a>
        </div>
        {c.projects?.map((p) => (
          <a key={p.id} href={`/admin/projects?id=${p.id}`} style={{ fontSize: 14, textDecoration: "none" }}>
            {p.name} <span className="ad-muted">· {p.stage} · {p.progress.pct}%</span>
          </a>
        ))}
        {!c.projects?.length && <span className="ad-small ad-muted">No projects yet.</span>}
      </div>

      <div className="ad-sep">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3>Invoices</h3>
          <a className="ad-btn sm ghost" href={`/admin/invoices?new=1&client=${c.id}`}>
            + New invoice
          </a>
        </div>
        {c.invoices?.map((i) => (
          <a key={i.id} href={`/admin/invoices?id=${i.id}`} style={{ fontSize: 14, textDecoration: "none", display: "flex", justifyContent: "space-between", gap: 8 }}>
            <span>
              {i.number} <span className="ad-muted">· {i.title || date(i.issue_date)}</span>
            </span>
            <span>
              {money(i.total, i.currency)} <span className="ad-muted">· {i.status}</span>
            </span>
          </a>
        ))}
        {!c.invoices?.length && <span className="ad-small ad-muted">No invoices yet.</span>}
      </div>
      <Err>{act.err}</Err>
      {act.Toast}

      {editing && (
        <ClientModal
          title={`Edit ${c.name}`}
          initial={toForm(c)}
          onClose={() => setEditing(false)}
          submit={(f) => adminApi<Client>(`/api/admin/clients/${c.id}`, { method: "PATCH", body: fromForm(f) })}
          onDone={(n) => {
            keep(n);
            setEditing(false);
          }}
        />
      )}
    </aside>
  );
}

function ClientModal({
  title,
  initial,
  onClose,
  submit,
  onDone,
}: {
  title: string;
  initial: Form;
  onClose: () => void;
  submit: (f: Form) => Promise<Client>;
  onDone: (c: Client) => void;
}) {
  const [f, setF] = useState<Form>(initial);
  const act = useAction();
  const bind = <K extends keyof Form>(k: K) => ({ value: f[k] as string, onChange: (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value }) });
  return (
    <Modal title={title} onClose={onClose}>
      <form
        className="ad-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const r = await act.run(() => submit(f), "Client saved");
          if (r) onDone(r);
        }}
      >
        <Field label="Business name">
          <input className="ad-input" required maxLength={160} {...bind("name")} />
        </Field>
        <div className="ad-grid2">
          <Field label="Contact person">
            <input className="ad-input" maxLength={120} {...bind("contact_name")} />
          </Field>
          <Field label="Email">
            <input className="ad-input" type="email" maxLength={254} {...bind("email")} />
          </Field>
          <Field label="Phone">
            <input className="ad-input" type="tel" maxLength={40} {...bind("phone")} />
          </Field>
          <Field label="City">
            <input className="ad-input" maxLength={80} {...bind("city")} />
          </Field>
          <Field label="Country">
            <select className="ad-input" {...bind("country")}>
              {Object.entries(COUNTRY_NAME).map(([k, n]) => (
                <option key={k} value={k}>
                  {n}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Status">
            <select className="ad-input" {...bind("status")}>
              {Object.entries(CLIENT_STATUS).map(([k, [n]]) => (
                <option key={k} value={k}>
                  {n}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Services">
            <input className="ad-input" maxLength={200} placeholder="Website, Chatbot" {...bind("services")} />
          </Field>
          <Field label="Client since">
            <input className="ad-input" type="date" {...bind("since")} />
          </Field>
          <Field label="Portal and email language">
            <select className="ad-input" {...bind("language")}>
              <option value="sq">Albanian</option>
              <option value="en">English</option>
              <option value="de">German</option>
              <option value="mk">Macedonian</option>
            </select>
          </Field>
        </div>
        <label className="ad-check">
          <input type="checkbox" checked={f.vat_registered} onChange={(e) => setF({ ...f, vat_registered: e.target.checked })} /> VAT registered business
        </label>
        <Field label="Notes">
          <textarea className="ad-input" maxLength={4000} {...bind("notes")} />
        </Field>
        <Err>{act.err}</Err>
        <div className="ad-actions">
          <button type="submit" className="ad-btn" disabled={act.busy}>
            {act.busy ? "Saving…" : "Save"}
          </button>
          <button type="button" className="ad-btn sec" onClick={onClose}>
            Cancel
          </button>
        </div>
      </form>
    </Modal>
  );
}
