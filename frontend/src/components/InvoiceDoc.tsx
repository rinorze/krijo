"use client";
// Printable invoice, shared by the admin panel and the client portal. Print it, or save it as PDF from the print dialog.
import type { Invoice } from "@/admin/types";
import { money } from "@/lib/fmt";
import { isPlaceholder, MONTHS } from "@/lib/sq";

export type InvoiceData = {
  invoice: Invoice;
  business: { name: string; nrb?: string; email?: string; phone?: string; address?: string; bank?: string };
  client: { name: string; city?: string; country?: string; contact_name?: string; email?: string; language?: string };
};

const L = {
  sq: {
    invoice: "Faturë",
    to: "Për",
    issued: "Data",
    due: "Afati i pagesës",
    desc: "Përshkrimi",
    qty: "Sasia",
    price: "Çmimi",
    amount: "Shuma",
    subtotal: "Nëntotali",
    discount: "Zbritje",
    vat: "TVSH",
    total: "Totali",
    pay: "Pagesa",
    nrb: "NRB",
    paid: "E paguar",
    void: "E anuluar",
    draft: "Draft",
    print: "Printo ose ruaj PDF",
  },
  en: {
    invoice: "Invoice",
    to: "Bill to",
    issued: "Issued",
    due: "Due",
    desc: "Description",
    qty: "Qty",
    price: "Price",
    amount: "Amount",
    subtotal: "Subtotal",
    discount: "Discount",
    vat: "VAT",
    total: "Total",
    pay: "Payment",
    nrb: "Business no.",
    paid: "Paid",
    void: "Void",
    draft: "Draft",
    print: "Print or save as PDF",
  },
};
const COUNTRY: Record<string, string> = { KS: "Kosovë", AL: "Shqipëri", MK: "Maqedoni e Veriut" };

// own month names: many browsers ship without Albanian date data
function day(iso: string, lang: "sq" | "en") {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  if (lang === "sq") return `${d} ${MONTHS[m - 1]} ${y}`;
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(Date.UTC(y, m - 1, d, 12));
}
const num = (n: number) => (Number.isInteger(n) ? String(n) : n.toLocaleString("de-DE", { maximumFractionDigits: 2 }));
const real = (v?: string) => (v && !isPlaceholder(v) ? v : "");

export default function InvoiceDoc({ data, lang: forced }: { data: InvoiceData; lang?: "sq" | "en" }) {
  const { invoice: inv, business: b, client: c } = data;
  const lang = forced ?? (c.language === "en" ? "en" : "sq");
  const t = L[lang];
  // cents only when there are any: €1.234 or €12,50
  const exact = (n: number) =>
    inv.currency === "EUR" ? "€" + n.toLocaleString("de-DE", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) : money(n, inv.currency);
  const stamp = inv.status === "paid" ? t.paid : inv.status === "void" ? t.void : inv.status === "draft" ? t.draft : "";
  return (
    <div className="inv-doc">
      <style>{`
        .inv-doc{font-family:var(--font-inter),Inter,system-ui,sans-serif;color:#111318;background:#F4F5F7;min-height:100vh;padding:32px 16px}
        .inv-page{max-width:800px;margin:0 auto;background:#fff;border:1px solid #E6E8EC;border-radius:12px;padding:48px;display:flex;flex-direction:column;gap:32px;position:relative}
        .inv-bar{max-width:800px;margin:0 auto 16px;display:flex;justify-content:flex-end;gap:8px}
        .inv-bar button{height:40px;padding:0 16px;border:0;border-radius:10px;background:#0B2A5C;color:#fff;font:600 14px inherit;font-family:inherit;cursor:pointer}
        .inv-doc table{width:100%;border-collapse:collapse;font-size:14px}
        .inv-doc th{text-align:left;font-size:12px;font-weight:600;color:#6E7580;padding:8px 0;border-bottom:1px solid #E6E8EC}
        .inv-doc td{padding:12px 0;border-bottom:1px solid #EFF1F3;vertical-align:top}
        .inv-doc .r{text-align:right;font-variant-numeric:tabular-nums}
        .inv-stamp{position:absolute;top:48px;right:48px;border:2px solid currentColor;border-radius:8px;padding:4px 12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;font-size:14px}
        @media (max-width:640px){.inv-page{padding:24px}.inv-stamp{top:24px;right:24px}}
        @media print{.inv-doc{background:#fff;padding:0}.inv-page{border:0;border-radius:0;padding:0;max-width:none}.inv-bar{display:none}@page{margin:18mm}}
      `}</style>
      <div className="inv-bar">
        <button type="button" onClick={() => window.print()}>
          {t.print}
        </button>
      </div>
      <article className="inv-page">
        {stamp && (
          <span className="inv-stamp" style={{ color: inv.status === "paid" ? "#1D7A46" : "#69717D" }}>
            {stamp}
          </span>
        )}
        <header style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 24 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 13, color: "#4A5059" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
              <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true">
                <rect width="32" height="32" rx="8" fill="#0B2A5C" />
                <circle cx="11" cy="16" r="4.4" fill="#fff" />
                <circle cx="21" cy="16" r="4.4" fill="#fff" />
                <rect x="11" y="14.7" width="10" height="2.6" fill="#fff" />
              </svg>
              <b style={{ fontSize: 18, color: "#111318", letterSpacing: "-0.02em" }}>{b.name}</b>
            </span>
            {real(b.address) && <span>{b.address}</span>}
            {real(b.email) && <span>{b.email}</span>}
            {real(b.phone) && <span>{b.phone}</span>}
            {real(b.nrb) && (
              <span>
                {t.nrb}: {b.nrb}
              </span>
            )}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 4, textAlign: "right", fontSize: 13, color: "#4A5059", marginTop: stamp ? 44 : 0 }}>
            <b style={{ fontSize: 24, color: "#111318", letterSpacing: "-0.03em" }}>
              {t.invoice} {inv.number}
            </b>
            <span>
              {t.issued}: {day(inv.issue_date, lang)}
            </span>
            <span>
              {t.due}: {day(inv.due_date, lang)}
            </span>
          </div>
        </header>

        <section style={{ display: "flex", flexDirection: "column", gap: 4, fontSize: 14 }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: "#6E7580" }}>{t.to}</span>
          <b>{c.name}</b>
          {c.contact_name && <span>{c.contact_name}</span>}
          {(c.city || c.country) && <span>{[c.city, COUNTRY[c.country ?? ""] ?? c.country].filter(Boolean).join(", ")}</span>}
          {c.email && <span>{c.email}</span>}
        </section>

        {inv.title && <h1 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>{inv.title}</h1>}

        <table>
          <thead>
            <tr>
              <th>{t.desc}</th>
              <th className="r">{t.qty}</th>
              <th className="r">{t.price}</th>
              <th className="r">{t.amount}</th>
            </tr>
          </thead>
          <tbody>
            {inv.items.map((it, i) => (
              <tr key={i}>
                <td style={{ paddingRight: 12 }}>{it.description}</td>
                <td className="r">{num(it.qty)}</td>
                <td className="r">{exact(it.unit_price)}</td>
                <td className="r">{exact(it.qty * it.unit_price)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{ alignSelf: "flex-end", width: "100%", maxWidth: 300, display: "grid", gridTemplateColumns: "1fr auto", gap: "8px 24px", fontSize: 14 }}>
          <span style={{ color: "#6E7580" }}>{t.subtotal}</span>
          <span className="r">{exact(inv.subtotal)}</span>
          {inv.discount > 0 && (
            <>
              <span>
                {t.discount} ({num(inv.discount_pct)}%)
              </span>
              <span className="r">−{exact(inv.discount)}</span>
            </>
          )}
          {inv.vat_rate > 0 && (
            <>
              <span>
                {t.vat} ({num(inv.vat_rate)}%)
              </span>
              <span className="r">{exact(inv.vat)}</span>
            </>
          )}
          <b style={{ fontSize: 18, paddingTop: 8, borderTop: "1px solid #E6E8EC" }}>{t.total}</b>
          <b className="r" style={{ fontSize: 18, paddingTop: 8, borderTop: "1px solid #E6E8EC" }}>
            {exact(inv.total)}
          </b>
        </div>

        {(real(b.bank) || inv.notes) && (
          <footer style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 13, color: "#4A5059", borderTop: "1px solid #EFF1F3", paddingTop: 20 }}>
            {real(b.bank) && (
              <span>
                <b style={{ color: "#111318" }}>{t.pay}:</b> {b.bank}
              </span>
            )}
            {inv.notes && <span style={{ whiteSpace: "pre-wrap" }}>{inv.notes}</span>}
          </footer>
        )}
      </article>
    </div>
  );
}
