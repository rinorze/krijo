"use client";
// Invoices in EUR, ALL or MKD. Draft → send (emailed to the client) → paid. Overdue ones get a reminder button.
import { useState } from "react";
import { adminApi } from "@/components/AdminProvider";
import { Err, Field, Head, Kpi, Modal, Pill, Seg, Shell, useAction, useLoad, useQueryChange, useQueryParam, type Tone } from "@/components/admin/ui";
import { ago, date, dayKey, eur, money } from "@/lib/fmt";
import type { Client, Invoice, InvoiceStatus, Project } from "./types";

type List = {
  kpis: { paid_month_eur: number; paid_month_count: number; outstanding_eur: number; outstanding_count: number; overdue_eur: number; overdue_count: number };
  items: Invoice[];
};
const STATUS: Record<InvoiceStatus, [string, Tone]> = {
  draft: ["Draft", ""],
  sent: ["Sent", "blue"],
  overdue: ["Overdue", "red"],
  paid: ["Paid", "green"],
  void: ["Void", ""],
};
type Item = { description: string; qty: string; unit_price: string };
type Form = {
  client_id: string;
  project_id: string;
  title: string;
  currency: string;
  issue_date: string;
  due_date: string;
  vat_rate: string;
  discount_pct: string;
  notes: string;
  items: Item[];
};

const n = (v: string) => Number(String(v).replace(",", ".")) || 0;

export default function Invoices() {
  const [f, setF] = useState<"all" | InvoiceStatus>("all");
  const [editing, setEditing] = useState<Invoice | "new" | null>(null);
  const [newFor, setNewFor] = useState<string>("");
  const idParam = useQueryParam("id");
  const clientParam = useQueryParam("client");
  const list = useLoad<List>("/api/admin/invoices");
  const act = useAction();

  useQueryChange("new", () => {
    setNewFor(clientParam || "");
    setEditing("new");
  });
  // ?id= opens that invoice once the list has loaded.
  const [openedId, setOpenedId] = useState<string | null>(null);
  if (idParam && idParam !== openedId && list.data) {
    setOpenedId(idParam);
    const inv = list.data.items.find((i) => i.id === Number(idParam));
    if (inv) setEditing(inv);
  }

  const k = list.data?.kpis;
  const rows = (list.data?.items ?? []).filter((i) => f === "all" || i.status === f);
  const replace = (inv: Invoice) => {
    list.reload();
    if (editing && editing !== "new" && editing.id === inv.id) setEditing(inv);
  };
  const action = async (inv: Invoice, what: "send" | "remind" | "paid" | "void") => {
    const msg = {
      send: `Send ${inv.number} to ${inv.client_name}? They get it by email${inv.status === "draft" ? " and it can no longer be a draft" : ""}.`,
      remind: `Email ${inv.client_name} a payment reminder for ${inv.number}?`,
      paid: `Mark ${inv.number} as paid?`,
      void: `Void ${inv.number}? It stays in the list but no longer counts as owed.`,
    }[what];
    if (!window.confirm(msg)) return;
    const r = await act.run(
      () => adminApi<Invoice & { emailed?: boolean }>(`/api/admin/invoices/${inv.id}/${what}`, { method: "POST" }),
      { send: "Invoice sent", remind: "Reminder sent", paid: "Marked as paid", void: "Invoice voided" }[what],
    );
    if (r) {
      if (what === "send" && r.emailed === false) act.flash("Marked as sent. No email went out: the client has no email address, or email isn't set up yet.");
      replace(r);
    }
  };

  return (
    <Shell current="invoices">
      <Head title="Invoices" sub="Numbers come from Settings → Billing. Totals in other currencies are shown in € at your exchange rates.">
        <button
          type="button"
          className="ad-btn"
          onClick={() => {
            setNewFor("");
            setEditing("new");
          }}
        >
          + New invoice
        </button>
      </Head>

      <div className="ad-kpis">
        <Kpi label="Paid this month" value={eur(k?.paid_month_eur)} note={`${k?.paid_month_count ?? 0} invoices`} tone="good" />
        <Kpi label="Outstanding" value={eur(k?.outstanding_eur)} note={`${k?.outstanding_count ?? 0} sent, not yet due`} />
        <Kpi label="Overdue" value={eur(k?.overdue_eur)} note={`${k?.overdue_count ?? 0} past the due date`} tone={k?.overdue_count ? "bad" : undefined} />
      </div>

      <Seg
        label="Status"
        value={f}
        onChange={setF}
        options={[
          ["all", "All"],
          ["draft", "Drafts"],
          ["sent", "Sent"],
          ["overdue", "Overdue"],
          ["paid", "Paid"],
          ["void", "Void"],
        ]}
      />
      <Err>{list.err || act.err}</Err>

      <div className="ad-card ad-table-wrap">
        <table className="ad-table">
          <thead>
            <tr>
              <th>Invoice</th>
              <th>Client</th>
              <th>Due</th>
              <th className="ad-num">Amount</th>
              <th>Status</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((i) => (
              <tr key={i.id}>
                <td>
                  <button type="button" onClick={() => setEditing(i)} style={{ border: 0, background: "none", padding: 0, font: "inherit", fontWeight: 600, color: "#0B2A5C", cursor: "pointer" }}>
                    {i.number}
                  </button>
                  {i.title && (
                    <>
                      <br />
                      <span className="ad-small ad-muted">{i.title}</span>
                    </>
                  )}
                </td>
                <td className="ad-small">
                  <a href={`/admin/clients?id=${i.client_id}`}>{i.client_name}</a>
                </td>
                <td className="ad-small" style={{ whiteSpace: "nowrap", color: i.status === "overdue" ? "#B3261E" : undefined }}>
                  {date(i.due_date)}
                </td>
                <td className="ad-num" style={{ whiteSpace: "nowrap" }}>
                  {money(i.total, i.currency)}
                  {i.currency !== "EUR" && (
                    <>
                      <br />
                      <span className="ad-small ad-muted">≈ {eur(i.total_eur)}</span>
                    </>
                  )}
                </td>
                <td>
                  <Pill tone={STATUS[i.status][1]}>{STATUS[i.status][0]}</Pill>
                  {i.reminded_at && i.status !== "paid" && (
                    <>
                      <br />
                      <span className="ad-small ad-muted">reminded {ago(i.reminded_at)}</span>
                    </>
                  )}
                </td>
                <td>
                  <span style={{ display: "flex", gap: 6, justifyContent: "flex-end", flexWrap: "wrap" }}>
                    {i.status === "draft" && (
                      <button type="button" className="ad-btn sm" disabled={act.busy} onClick={() => action(i, "send")}>
                        Send
                      </button>
                    )}
                    {i.status === "overdue" && (
                      <button type="button" className="ad-btn sm" disabled={act.busy} onClick={() => action(i, "remind")}>
                        Remind
                      </button>
                    )}
                    {["sent", "overdue"].includes(i.status) && (
                      <button type="button" className="ad-btn sm sec" disabled={act.busy} onClick={() => action(i, "paid")}>
                        Mark paid
                      </button>
                    )}
                    <a className="ad-btn sm sec" href={`/admin/invoices/${i.id}`} target="_blank" rel="noopener">
                      PDF
                    </a>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <div className="ad-empty">{list.loading ? "Loading…" : "No invoices here."}</div>}
      </div>

      {editing && (
        <InvoiceEditor
          key={editing === "new" ? "new" : editing.id}
          inv={editing === "new" ? null : editing}
          clientId={newFor}
          busy={act.busy}
          onAction={action}
          onClose={() => setEditing(null)}
          onSaved={(inv) => {
            list.reload();
            setEditing(inv);
            act.flash("Invoice saved");
          }}
        />
      )}
      {act.Toast}
    </Shell>
  );
}

function InvoiceEditor({
  inv,
  clientId,
  busy,
  onAction,
  onClose,
  onSaved,
}: {
  inv: Invoice | null;
  clientId: string;
  busy: boolean;
  onAction: (inv: Invoice, what: "send" | "remind" | "paid" | "void") => void;
  onClose: () => void;
  onSaved: (inv: Invoice) => void;
}) {
  const clients = useLoad<Client[]>("/api/admin/clients");
  const projects = useLoad<Project[]>("/api/admin/projects?include_done=true");
  const act = useAction();
  const locked = !!inv && ["paid", "void"].includes(inv.status);
  const [f, setF] = useState<Form>(() =>
    inv
      ? {
          client_id: String(inv.client_id),
          project_id: inv.project_id ? String(inv.project_id) : "",
          title: inv.title,
          currency: inv.currency,
          issue_date: inv.issue_date,
          due_date: inv.due_date,
          vat_rate: String(inv.vat_rate),
          discount_pct: String(inv.discount_pct),
          notes: inv.notes,
          items: inv.items.map((i) => ({ description: i.description, qty: String(i.qty), unit_price: String(i.unit_price) })),
        }
      : {
          client_id: clientId,
          project_id: "",
          title: "",
          currency: "EUR",
          issue_date: dayKey(new Date()),
          due_date: "",
          vat_rate: "",
          discount_pct: "0",
          notes: "",
          items: [{ description: "", qty: "1", unit_price: "" }],
        },
  );
  const set = (p: Partial<Form>) => setF({ ...f, ...p });
  const setItem = (i: number, p: Partial<Item>) => set({ items: f.items.map((x, j) => (j === i ? { ...x, ...p } : x)) });

  const sub = f.items.reduce((a, i) => a + n(i.qty) * n(i.unit_price), 0);
  const disc = (sub * n(f.discount_pct)) / 100;
  const vat = f.vat_rate === "" ? null : ((sub - disc) * n(f.vat_rate)) / 100;
  const total = sub - disc + (vat ?? 0);
  const clientProjects = (projects.data ?? []).filter((p) => String(p.client_id) === f.client_id);

  return (
    <Modal title={inv ? `Invoice ${inv.number}` : "New invoice"} onClose={onClose}>
      {inv && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
          <Pill tone={STATUS[inv.status][1]}>{STATUS[inv.status][0]}</Pill>
          <span className="ad-small ad-muted">
            {inv.sent_at ? `sent ${date(inv.sent_at)}` : "not sent yet"}
            {inv.paid_at ? ` · paid ${date(inv.paid_at)}` : ""}
          </span>
        </div>
      )}
      <form
        className="ad-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const body = {
            client_id: Number(f.client_id),
            project_id: f.project_id ? Number(f.project_id) : null,
            title: f.title,
            currency: f.currency,
            issue_date: f.issue_date || null,
            due_date: f.due_date || null,
            vat_rate: f.vat_rate === "" ? null : n(f.vat_rate),
            discount_pct: n(f.discount_pct),
            notes: f.notes,
            items: f.items.filter((i) => i.description.trim()).map((i) => ({ description: i.description, qty: n(i.qty) || 1, unit_price: n(i.unit_price) })),
          };
          if (!body.items.length) return act.setErr("Add at least one line with a description.");
          const r = await act.run(() => (inv ? adminApi<Invoice>(`/api/admin/invoices/${inv.id}`, { method: "PUT", body }) : adminApi<Invoice>("/api/admin/invoices", { body })));
          if (r) onSaved(r);
        }}
      >
        <fieldset disabled={locked} style={{ border: 0, padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 14, minWidth: 0 }}>
          <div className="ad-grid2">
            <Field label="Client">
              <select className="ad-input" required value={f.client_id} onChange={(e) => set({ client_id: e.target.value, project_id: "" })}>
                <option value="">Choose a client…</option>
                {clients.data?.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Project (optional)">
              <select className="ad-input" value={f.project_id} onChange={(e) => set({ project_id: e.target.value })}>
                <option value="">—</option>
                {clientProjects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Title (optional)">
            <input className="ad-input" maxLength={160} placeholder="Website Biznes, 50% deposit" value={f.title} onChange={(e) => set({ title: e.target.value })} />
          </Field>
          <div className="ad-grid2">
            <Field label="Currency">
              <select className="ad-input" value={f.currency} onChange={(e) => set({ currency: e.target.value })}>
                <option value="EUR">EUR (€)</option>
                <option value="ALL">ALL (Lek)</option>
                <option value="MKD">MKD (Denar)</option>
              </select>
            </Field>
            <Field label="Issue date">
              <input className="ad-input" type="date" value={f.issue_date} onChange={(e) => set({ issue_date: e.target.value })} />
            </Field>
            <Field label="Due date" hint="Empty: your standard payment terms">
              <input className="ad-input" type="date" value={f.due_date} onChange={(e) => set({ due_date: e.target.value })} />
            </Field>
            <Field label="VAT %" hint="Empty: the client's country rate if they're VAT registered">
              <input className="ad-input" type="number" min={0} max={50} step="0.01" value={f.vat_rate} onChange={(e) => set({ vat_rate: e.target.value })} />
            </Field>
            <Field label="Discount %">
              <input className="ad-input" type="number" min={0} max={100} step="0.01" value={f.discount_pct} onChange={(e) => set({ discount_pct: e.target.value })} />
            </Field>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <span style={{ fontSize: 13, fontWeight: 600 }}>Lines</span>
            {f.items.map((it, i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) 64px 104px 32px", gap: 6 }}>
                <input className="ad-input" aria-label={`Line ${i + 1} description`} placeholder="Description" maxLength={300} value={it.description} onChange={(e) => setItem(i, { description: e.target.value })} />
                <input className="ad-input" aria-label={`Line ${i + 1} quantity`} inputMode="decimal" value={it.qty} onChange={(e) => setItem(i, { qty: e.target.value })} />
                <input className="ad-input" aria-label={`Line ${i + 1} unit price`} inputMode="decimal" placeholder="Price" value={it.unit_price} onChange={(e) => setItem(i, { unit_price: e.target.value })} />
                <button
                  type="button"
                  className="ad-btn sm ghost"
                  style={{ padding: 0, height: 40, color: "#5B6270" }}
                  aria-label={`Remove line ${i + 1}`}
                  disabled={f.items.length === 1}
                  onClick={() => set({ items: f.items.filter((_, j) => j !== i) })}
                >
                  ×
                </button>
              </div>
            ))}
            <button type="button" className="ad-btn sm ghost" style={{ alignSelf: "flex-start" }} onClick={() => set({ items: [...f.items, { description: "", qty: "1", unit_price: "" }] })}>
              + Add line
            </button>
          </div>

          <dl className="ad-kv" style={{ gridTemplateColumns: "1fr auto", maxWidth: 280, alignSelf: "flex-end", width: "100%" }}>
            <dt>Subtotal</dt>
            <dd className="ad-num">{money(sub, f.currency)}</dd>
            {disc > 0 && (
              <>
                <dt>Discount</dt>
                <dd className="ad-num">−{money(disc, f.currency)}</dd>
              </>
            )}
            <dt>VAT</dt>
            <dd className="ad-num">{vat === null ? "auto" : money(vat, f.currency)}</dd>
            <dt style={{ color: "#111318", fontWeight: 600 }}>Total</dt>
            <dd className="ad-num" style={{ fontWeight: 600 }}>
              {money(total, f.currency)}
              {vat === null ? " + VAT if any" : ""}
            </dd>
          </dl>

          <Field label="Notes on the invoice (optional)">
            <textarea className="ad-input" maxLength={4000} placeholder="Payment by bank transfer within 14 days." value={f.notes} onChange={(e) => set({ notes: e.target.value })} />
          </Field>
        </fieldset>
        <Err>{act.err || clients.err}</Err>
        <div className="ad-actions">
          {!locked && (
            <button type="submit" className="ad-btn" disabled={act.busy}>
              {inv ? "Save changes" : "Save draft"}
            </button>
          )}
          {inv && (
            <>
              {inv.status === "draft" && (
                <button type="button" className="ad-btn sec" disabled={busy} onClick={() => onAction(inv, "send")}>
                  Send to client
                </button>
              )}
              {["sent", "overdue"].includes(inv.status) && (
                <>
                  <button type="button" className="ad-btn sec" disabled={busy} onClick={() => onAction(inv, "remind")}>
                    Send reminder
                  </button>
                  <button type="button" className="ad-btn sec" disabled={busy} onClick={() => onAction(inv, "paid")}>
                    Mark paid
                  </button>
                </>
              )}
              <a className="ad-btn sec" href={`/admin/invoices/${inv.id}`} target="_blank" rel="noopener">
                Open PDF view
              </a>
              {inv.status !== "paid" && inv.status !== "void" && (
                <button type="button" className="ad-btn danger" disabled={busy} onClick={() => onAction(inv, "void")}>
                  Void
                </button>
              )}
            </>
          )}
        </div>
        {locked && <span className="ad-small ad-muted">Paid and void invoices can’t be edited.</span>}
      </form>
    </Modal>
  );
}
