"use client";
// DASH-020: written offers for a lead, built from the price list. Draft → sent → accepted (creates the project and a
// first-payment task) or declined. The text follows docs/business/proposal-sq.md; paste it into the offer document.
import { useState } from "react";
import { adminApi } from "@/components/AdminProvider";
import { Err, Field, Modal, Pill, useAction, useLoad } from "@/components/admin/ui";
import { date, eur } from "@/lib/fmt";

type Line = { key: string; name: string; qty: number; unit_eur: number; per: string; package: boolean; monthly: boolean };
type Totals = { one_off: number; rush: number; discount: number; total: number; first_half: number; second_half: number; monthly: number };
type Offer = {
  id: number;
  number: string;
  title: string;
  status: "draft" | "sent" | "accepted" | "declined";
  understood: string;
  days: number;
  rush: boolean;
  discount_pct: number;
  discount_label: string;
  valid_until: string | null;
  sent_at: string | null;
  project_id: number | null;
  items: Line[];
  totals: Totals;
};
type PriceList = { items: Line[]; rush_pct: number; valid_days: number };
type Draft = Pick<Offer, "title" | "understood" | "days" | "rush" | "discount_pct" | "discount_label" | "valid_until" | "items">;

const STATUS: Record<Offer["status"], [string, "" | "blue" | "green" | "red"]> = {
  draft: ["Draft", ""],
  sent: ["Sent", "blue"],
  accepted: ["Accepted", "green"],
  declined: ["Declined", "red"],
};

/** The same rules as backend/app/proposals.py, for the preview while editing. The saved offer uses the server's numbers. */
function preview(d: Draft, rushPct: number): Totals {
  const sum = (f: (l: Line) => boolean) => d.items.filter(f).reduce((a, l) => a + l.qty * l.unit_eur, 0);
  const one_off = sum((l) => !l.monthly);
  const rush = d.rush ? Math.round((sum((l) => l.package && !l.monthly) * rushPct) / 100) : 0;
  const discount = Math.round(((one_off + rush) * d.discount_pct) / 100);
  const total = one_off + rush - discount;
  const first = Math.ceil(total / 2);
  return { one_off, rush, discount, total, first_half: first, second_half: total - first, monthly: sum((l) => l.monthly) };
}

export default function Offers({ leadId, business, isClient, onLeadChanged }: { leadId: number; business: string; isClient: boolean; onLeadChanged: () => void }) {
  const list = useLoad<Offer[]>(`/api/admin/proposals?lead_id=${leadId}`);
  const act = useAction();
  const [editing, setEditing] = useState<Offer | "new" | null>(null);
  const replace = (o: Offer) => list.set((xs) => (xs ? (xs.some((x) => x.id === o.id) ? xs.map((x) => (x.id === o.id ? o : x)) : [o, ...xs]) : [o]));
  const step = async (o: Offer, path: string, ok: string, ask?: string) => {
    if (ask && !window.confirm(ask)) return;
    const r = await act.run(() => adminApi<Offer>(`/api/admin/proposals/${o.id}/${path}`, { method: "POST" }), ok);
    if (r) {
      replace(r);
      onLeadChanged();
    }
  };
  const copy = async (o: Offer) => {
    const r = await act.run(() => adminApi<{ text: string }>(`/api/admin/proposals/${o.id}/text`));
    if (r) await act.run(() => navigator.clipboard.writeText(r.text), "Offer text copied");
  };
  return (
    <div className="ad-sep">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <h3>Offers</h3>
        <button type="button" className="ad-btn sm sec" onClick={() => setEditing("new")}>
          New offer
        </button>
      </div>
      <Err>{list.err || act.err}</Err>
      {list.data && !list.data.length && <span className="ad-small ad-muted">No offer yet. Build one from the price list after the questionnaire.</span>}
      {list.data?.map((o) => (
        <div key={o.id} style={{ display: "flex", flexDirection: "column", gap: 6, padding: "10px 0", borderTop: "1px solid #E6E8EC" }}>
          <span style={{ display: "flex", justifyContent: "space-between", gap: 8, fontSize: 14 }}>
            <b style={{ fontWeight: 600 }}>{o.title}</b>
            <Pill tone={STATUS[o.status][1]}>{STATUS[o.status][0]}</Pill>
          </span>
          <span className="ad-small ad-muted">
            {o.number} · {eur(o.totals.total)} ({eur(o.totals.first_half)} + {eur(o.totals.second_half)})
            {o.totals.monthly ? ` · ${eur(o.totals.monthly)}/month` : ""}
            {o.status === "draft" || o.status === "sent" ? ` · valid until ${date(o.valid_until)}` : ""}
          </span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            <button type="button" className="ad-btn sm sec" disabled={act.busy} onClick={() => copy(o)}>
              Copy offer text
            </button>
            <a className="ad-btn sm sec" href={`/admin/offers/${o.id}`} target="_blank" rel="noopener">
              Print / PDF
            </a>
            {o.status === "draft" && (
              <>
                <button type="button" className="ad-btn sm sec" onClick={() => setEditing(o)}>
                  Edit
                </button>
                <button type="button" className="ad-btn sm" disabled={act.busy} onClick={() => step(o, "sent", "Marked as sent", `Mark ${o.number} as sent? After this it can't be changed, and the lead moves to Proposal.`)}>
                  Mark as sent
                </button>
                <button
                  type="button"
                  className="ad-btn sm sec"
                  disabled={act.busy}
                  onClick={async () => {
                    if (!window.confirm(`Delete the draft ${o.number}?`)) return;
                    const r = await act.run(() => adminApi(`/api/admin/proposals/${o.id}`, { method: "DELETE" }), "Draft deleted");
                    if (r) list.set((xs) => xs?.filter((x) => x.id !== o.id) ?? null);
                  }}
                >
                  Delete
                </button>
              </>
            )}
            {o.status === "sent" && (
              <>
                <button
                  type="button"
                  className="ad-btn sm"
                  disabled={act.busy || !isClient}
                  title={isClient ? undefined : "Convert the lead to a client first"}
                  onClick={() => step(o, "accept", "Offer accepted: project and payment task created", `They accepted ${o.number}? This creates the project and a task to ask for ${eur(o.totals.first_half)}.`)}
                >
                  They accepted
                </button>
                <button type="button" className="ad-btn sm sec" disabled={act.busy} onClick={() => step(o, "decline", "Marked as declined", `Mark ${o.number} as declined?`)}>
                  Declined
                </button>
              </>
            )}
            {o.project_id && (
              <a className="ad-btn sm sec" href={`/admin/projects?id=${o.project_id}`}>
                Open project
              </a>
            )}
          </div>
          {o.status === "sent" && !isClient && <span className="ad-small ad-muted">To accept it, convert the lead to a client first (below).</span>}
        </div>
      ))}
      {editing && (
        <OfferEditor
          leadId={leadId}
          business={business}
          offer={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={(o) => {
            replace(o);
            setEditing(null);
          }}
        />
      )}
      {act.Toast}
    </div>
  );
}

function OfferEditor({ leadId, business, offer, onClose, onSaved }: { leadId: number; business: string; offer: Offer | null; onClose: () => void; onSaved: (o: Offer) => void }) {
  const prices = useLoad<PriceList>("/api/admin/price-list");
  const act = useAction();
  const [d, setD] = useState<Draft>(
    offer ?? { title: business ? `Uebsajti për ${business}` : "", understood: "", days: 0, rush: false, discount_pct: 0, discount_label: "", valid_until: null, items: [] },
  );
  const [custom, setCustom] = useState({ name: "", price: "", monthly: false });
  const t = preview(d, prices.data?.rush_pct ?? 30);
  const setLine = (i: number, l: Partial<Line> | null) => setD({ ...d, items: l ? d.items.map((x, j) => (j === i ? { ...x, ...l } : x)) : d.items.filter((_, j) => j !== i) });
  return (
    <Modal title={offer ? `Edit ${offer.number}` : "New offer"} onClose={onClose}>
      <form
        className="ad-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const body = { ...d, items: d.items.map((l) => ({ key: l.key, name: l.name, qty: l.qty, unit_eur: l.unit_eur, monthly: l.monthly })) };
          const r = await act.run(
            () => (offer ? adminApi<Offer>(`/api/admin/proposals/${offer.id}`, { method: "PATCH", body }) : adminApi<Offer>("/api/admin/proposals", { body: { ...body, lead_id: leadId } })),
            offer ? "Offer saved" : "Offer drafted",
          );
          if (r) onSaved(r);
        }}
      >
        <Field label="Title">
          <input className="ad-input" required maxLength={160} value={d.title} onChange={(e) => setD({ ...d, title: e.target.value })} />
        </Field>
        <Field label="What we understood" hint="From the questionnaire and messages. It opens the offer as “Çfarë kuptuam”.">
          <textarea className="ad-input" maxLength={4000} value={d.understood} onChange={(e) => setD({ ...d, understood: e.target.value })} />
        </Field>

        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <b style={{ fontSize: 13, fontWeight: 600 }}>Lines</b>
          {d.items.map((l, i) => (
            <span key={i} style={{ display: "grid", gridTemplateColumns: "1fr 70px 90px 28px", gap: 6, alignItems: "center", fontSize: 14 }}>
              <span>
                {l.name}
                {l.monthly ? " (monthly)" : ""}
              </span>
              <input className="ad-input" type="number" min={1} max={1000} aria-label={`Quantity of ${l.name}`} value={l.qty} onChange={(e) => setLine(i, { qty: Math.max(1, Number(e.target.value) || 1) })} />
              <span style={{ textAlign: "right" }}>
                {eur(l.qty * l.unit_eur)}
                {l.per ? <span className="ad-muted ad-small"> /{l.per}</span> : null}
              </span>
              <button type="button" className="ad-x" aria-label={`Remove ${l.name}`} onClick={() => setLine(i, null)}>
                ×
              </button>
            </span>
          ))}
          <select
            className="ad-input"
            aria-label="Add from the price list"
            value=""
            onChange={(e) => {
              const c = prices.data?.items.find((x) => x.key === e.target.value);
              if (c) setD({ ...d, items: [...d.items, { ...c, qty: 1 }] });
            }}
          >
            <option value="">Add from the price list…</option>
            {prices.data?.items.map((c) => (
              <option key={c.key} value={c.key}>
                {c.name} · {eur(c.unit_eur)}
                {c.per ? ` / ${c.per}` : ""}
              </option>
            ))}
          </select>
          <span style={{ display: "grid", gridTemplateColumns: "1fr 90px auto auto", gap: 6, alignItems: "center" }}>
            <input className="ad-input" placeholder="Custom line" maxLength={160} aria-label="Custom line name" value={custom.name} onChange={(e) => setCustom({ ...custom, name: e.target.value })} />
            <input className="ad-input" type="number" min={0} placeholder="€" aria-label="Custom line price" value={custom.price} onChange={(e) => setCustom({ ...custom, price: e.target.value })} />
            <label className="ad-check">
              <input type="checkbox" checked={custom.monthly} onChange={(e) => setCustom({ ...custom, monthly: e.target.checked })} /> monthly
            </label>
            <button
              type="button"
              className="ad-btn sm sec"
              disabled={!custom.name.trim()}
              onClick={() => {
                setD({ ...d, items: [...d.items, { key: "custom", name: custom.name.trim(), qty: 1, unit_eur: Math.max(0, Math.round(Number(custom.price) || 0)), per: "", package: false, monthly: custom.monthly }] });
                setCustom({ name: "", price: "", monthly: false });
              }}
            >
              Add
            </button>
          </span>
        </div>

        <div className="ad-grid2">
          <Field label="Working days">
            <input className="ad-input" type="number" min={0} max={365} value={d.days} onChange={(e) => setD({ ...d, days: Math.max(0, Number(e.target.value) || 0) })} />
          </Field>
          <Field label="Valid until" hint={`Empty: ${prices.data?.valid_days ?? 14} days from today.`}>
            <input className="ad-input" type="date" value={d.valid_until ?? ""} onChange={(e) => setD({ ...d, valid_until: e.target.value || null })} />
          </Field>
          <Field label="Discount %">
            <input className="ad-input" type="number" min={0} max={50} value={d.discount_pct} onChange={(e) => setD({ ...d, discount_pct: Math.min(50, Math.max(0, Number(e.target.value) || 0)) })} />
          </Field>
          <Field label="Discount name">
            <input className="ad-input" maxLength={80} placeholder="Oferta e themelimit" value={d.discount_label} onChange={(e) => setD({ ...d, discount_label: e.target.value })} />
          </Field>
        </div>
        <label className="ad-check">
          <input type="checkbox" checked={d.rush} onChange={(e) => setD({ ...d, rush: e.target.checked })} /> Rush: +{prices.data?.rush_pct ?? 30}% of the package price
        </label>

        <dl className="ad-kv">
          <dt>One-off</dt>
          <dd>{eur(t.one_off)}</dd>
          {!!t.rush && (
            <>
              <dt>Rush</dt>
              <dd>+{eur(t.rush)}</dd>
            </>
          )}
          {!!t.discount && (
            <>
              <dt>Discount</dt>
              <dd>−{eur(t.discount)}</dd>
            </>
          )}
          <dt>Total</dt>
          <dd>
            <b>{eur(t.total)}</b> = {eur(t.first_half)} now + {eur(t.second_half)} before launch
          </dd>
          {!!t.monthly && (
            <>
              <dt>Monthly</dt>
              <dd>{eur(t.monthly)} a month, after launch</dd>
            </>
          )}
        </dl>
        <Err>{prices.err || act.err}</Err>
        <div className="ad-actions">
          <button type="submit" className="ad-btn" disabled={act.busy || !d.title.trim()}>
            {offer ? "Save" : "Save draft"}
          </button>
          <button type="button" className="ad-btn sec" onClick={onClose}>
            Cancel
          </button>
        </div>
      </form>
    </Modal>
  );
}
