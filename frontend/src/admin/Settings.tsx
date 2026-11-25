"use client";
// Settings: every value here is stored in the database (/api/admin/settings) and used by the site, bookings and invoices.
import { useEffect, useState } from "react";
import { adminApi } from "@/components/AdminProvider";
import { Err, Field, Head, Pill, Shell, useAction, useLoad } from "@/components/admin/ui";

type Business = { name: string; nrb: string; email: string; phone: string; whatsapp: string; viber?: string; address: string; bank: string };
type Booking = {
  days: number[];
  from: string;
  to: string;
  length_min: number;
  buffer_min: number;
  max_per_day: number;
  min_notice_hours: number;
  horizon_days: number;
  meeting_url: string;
};
type Billing = { prefix: string; next_number: number; terms_days: number; deposit_pct: number; vat: Record<string, { rate: number; on: boolean }> };
type Money = { default_lang: string; currencies: string[]; timezone: string; fx: Record<string, number> };
type Offer = { on: boolean; pct: number; total: number; used: number };
type Notes = Record<string, boolean>;
type All = {
  business: Business;
  booking: Booking;
  billing: Billing;
  money: Money;
  offer: Offer;
  notifications: Notes;
  integrations: Record<string, boolean>;
};

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const COUNTRY = { KS: "Kosovo", AL: "Albania", MK: "North Macedonia" } as Record<string, string>;
const NOTE_LABEL: Record<string, string> = {
  lead: "New lead from the website",
  booking: "New call booked",
  paid: "Invoice marked paid",
  approval: "Client approved or asked for changes",
  message: "New message from a client",
  noshow: "Someone missed a booked call",
};
const INTEGRATIONS: { k: string; name: string; what: string; env: string }[] = [
  { k: "email", name: "Email sending (Resend)", what: "Lead alerts, booking invites, invoices and portal sign-in codes.", env: "RESEND_API_KEY" },
  { k: "ai", name: "AI assistant (Anthropic)", what: "The chat assistant on the website.", env: "ANTHROPIC_API_KEY" },
  { k: "files", name: "File storage (Vercel Blob)", what: "Files clients upload in the portal.", env: "BLOB_READ_WRITE_TOKEN" },
  { k: "cron", name: "Scheduled jobs", what: "Invoice reminders and booking follow-ups.", env: "CRON_SECRET" },
  { k: "revalidate", name: "Instant publishing", what: "Content changes show on the site right away.", env: "REVALIDATE_SECRET" },
];

/** One settings block with its own Save button. Give it key={saved value} so it resets after a save. */
function Block<T>({
  id,
  title,
  sub,
  value,
  save,
  children,
}: {
  id: string;
  title: string;
  sub: string;
  value: T;
  save: (v: T) => Promise<boolean>;
  children: (v: T, set: (v: T) => void) => React.ReactNode;
}) {
  const [v, setV] = useState(value);
  const [dirty, setDirty] = useState(false);
  return (
    <section id={id} className="ad-card pad st-block">
      <div className="st-h">
        <div>
          <h2>{title}</h2>
          <p>{sub}</p>
        </div>
        {dirty && <Pill tone="amber">Not saved</Pill>}
      </div>
      <form
        className="ad-form"
        onSubmit={async (e) => {
          e.preventDefault();
          if (await save(v)) setDirty(false);
        }}
      >
        {children(v, (n) => (setV(n), setDirty(true)))}
        <div className="ad-actions">
          <button type="submit" className="ad-btn sm" disabled={!dirty}>
            Save
          </button>
          {dirty && (
            <button type="button" className="ad-btn sm ghost" onClick={() => (setV(value), setDirty(false))}>
              Undo changes
            </button>
          )}
        </div>
      </form>
    </section>
  );
}

const num = (s: string) => (s === "" ? 0 : Number(s));
// Unfilled business fields are stored as "[PLACEHOLDER]" and hidden on the site; show them as empty here.
const unset = (b: Business): Business =>
  Object.fromEntries(Object.entries(b).map(([k, v]) => [k, /\[[^\]]+\]/.test(v) ? "" : v])) as Business;

export default function Settings() {
  const { data, err, set } = useLoad<All>("/api/admin/settings");
  const act = useAction();

  // scroll to #booking etc. once the blocks exist
  useEffect(() => {
    if (!data || !window.location.hash) return;
    document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ block: "start" });
  }, [data]);

  const saver =
    <K extends keyof All>(key: K, label: string) =>
    async (v: All[K]) => {
      const r = await act.run(() => adminApi<All[K]>(`/api/admin/settings/${key}`, { method: "PUT", body: v }), `${label} saved`);
      if (r && data) set({ ...data, [key]: r });
      return !!r;
    };

  return (
    <Shell current="settings">
      <Head title="Settings" sub="Business details, booking hours, invoices and alerts. Each block saves on its own." />
      <Err>{err || act.err}</Err>
      {!data && !err && <div className="ad-empty">Loading…</div>}
      {data && (
        <div className="st-wrap">
          <nav className="st-nav" aria-label="Settings sections">
            {[
              ["business", "Business"],
              ["booking", "Booking"],
              ["billing", "Invoices"],
              ["money", "Currencies"],
              ["offer", "Founding offer"],
              ["alerts", "Email alerts"],
              ["integrations", "Integrations"],
            ].map(([id, l]) => (
              <a key={id} href={`#${id}`}>
                {l}
              </a>
            ))}
          </nav>
          <div className="st-col">
            <Block id="business" title="Business details" sub="Shown on the website, invoices and emails. Leave a field empty to hide it." key={JSON.stringify(data.business)} value={unset(data.business)} save={saver("business", "Business details")}>
              {(v, s) => (
                <div className="ad-grid2">
                  <Field label="Business name">
                    <input className="ad-input" value={v.name} placeholder="Not set" onChange={(e) => s({ ...v, name: e.target.value })} />
                  </Field>
                  <Field label="Business number (NRB)">
                    <input className="ad-input" value={v.nrb} placeholder="Not set" onChange={(e) => s({ ...v, nrb: e.target.value })} />
                  </Field>
                  <Field label="Email">
                    <input className="ad-input" type="email" value={v.email} placeholder="Not set" onChange={(e) => s({ ...v, email: e.target.value })} />
                  </Field>
                  <Field label="Phone" hint="Only printed on invoices. The website never shows it: clients reach you by chat.">
                    <input className="ad-input" type="tel" value={v.phone} placeholder="Not set" onChange={(e) => s({ ...v, phone: e.target.value })} />
                  </Field>
                  <Field label="WhatsApp number" hint="With country code, e.g. +383 44 123 456. Adds WhatsApp buttons on the site.">
                    <input className="ad-input" type="tel" value={v.whatsapp} onChange={(e) => s({ ...v, whatsapp: e.target.value })} />
                  </Field>
                  <Field label="Viber number" hint="With country code. Adds a Viber button on the contact page. Leave empty if you don't use Viber for the studio.">
                    <input className="ad-input" type="tel" value={v.viber ?? ""} onChange={(e) => s({ ...v, viber: e.target.value })} />
                  </Field>
                  <Field label="Address">
                    <input className="ad-input" value={v.address} placeholder="Not set" onChange={(e) => s({ ...v, address: e.target.value })} />
                  </Field>
                  <Field label="Bank and IBAN" hint="Printed on invoices.">
                    <input className="ad-input" value={v.bank} placeholder="Not set" onChange={(e) => s({ ...v, bank: e.target.value })} />
                  </Field>
                </div>
              )}
            </Block>

            <Block id="booking" title="Booking hours" sub="When people can book a call on the website. Times are Kosovo time." key={JSON.stringify(data.booking)} value={data.booking} save={saver("booking", "Booking hours")}>
              {(v, s) => (
                <>
                  <div className="st-days" role="group" aria-label="Days you take calls">
                    {DAYS.map((d, i) => (
                      <label key={d} className={"st-day" + (v.days.includes(i) ? " on" : "")}>
                        <input
                          type="checkbox"
                          checked={v.days.includes(i)}
                          onChange={() => s({ ...v, days: v.days.includes(i) ? v.days.filter((x) => x !== i) : [...v.days, i].sort() })}
                        />
                        {d}
                      </label>
                    ))}
                  </div>
                  <div className="ad-grid2">
                    <Field label="From">
                      <input className="ad-input" type="time" value={v.from} onChange={(e) => s({ ...v, from: e.target.value })} />
                    </Field>
                    <Field label="To">
                      <input className="ad-input" type="time" value={v.to} onChange={(e) => s({ ...v, to: e.target.value })} />
                    </Field>
                    <Field label="Call length (minutes)">
                      <input className="ad-input" type="number" min={10} max={180} value={v.length_min} onChange={(e) => s({ ...v, length_min: num(e.target.value) })} />
                    </Field>
                    <Field label="Break between calls (minutes)">
                      <input className="ad-input" type="number" min={0} max={120} value={v.buffer_min} onChange={(e) => s({ ...v, buffer_min: num(e.target.value) })} />
                    </Field>
                    <Field label="Most calls in a day">
                      <input className="ad-input" type="number" min={1} max={20} value={v.max_per_day} onChange={(e) => s({ ...v, max_per_day: num(e.target.value) })} />
                    </Field>
                    <Field label="Book at least (hours ahead)">
                      <input className="ad-input" type="number" min={0} max={168} value={v.min_notice_hours} onChange={(e) => s({ ...v, min_notice_hours: num(e.target.value) })} />
                    </Field>
                    <Field label="Show days ahead">
                      <input className="ad-input" type="number" min={1} max={90} value={v.horizon_days} onChange={(e) => s({ ...v, horizon_days: num(e.target.value) })} />
                    </Field>
                    <Field label="Video call link" hint="Google Meet or Zoom room, sent with video bookings.">
                      <input className="ad-input" type="url" value={v.meeting_url} placeholder="https://meet.google.com/…" onChange={(e) => s({ ...v, meeting_url: e.target.value })} />
                    </Field>
                  </div>
                </>
              )}
            </Block>

            <Block id="billing" title="Invoices" sub="Numbering, payment terms and VAT per country." key={JSON.stringify(data.billing)} value={data.billing} save={saver("billing", "Invoice settings")}>
              {(v, s) => (
                <>
                  <div className="ad-grid2">
                    <Field label="Number prefix" hint={`Next invoice: ${v.prefix}${String(v.next_number).padStart(4, "0")}`}>
                      <input className="ad-input" value={v.prefix} onChange={(e) => s({ ...v, prefix: e.target.value })} />
                    </Field>
                    <Field label="Next number">
                      <input className="ad-input" type="number" min={1} value={v.next_number} onChange={(e) => s({ ...v, next_number: num(e.target.value) })} />
                    </Field>
                    <Field label="Pay within (days)">
                      <input className="ad-input" type="number" min={0} max={120} value={v.terms_days} onChange={(e) => s({ ...v, terms_days: num(e.target.value) })} />
                    </Field>
                    <Field label="Deposit (%)" hint="Used for the deposit invoice when a project starts.">
                      <input className="ad-input" type="number" min={0} max={100} value={v.deposit_pct} onChange={(e) => s({ ...v, deposit_pct: num(e.target.value) })} />
                    </Field>
                  </div>
                  <table className="ad-table st-vat">
                    <thead>
                      <tr>
                        <th>Country</th>
                        <th>VAT rate (%)</th>
                        <th>Charge VAT</th>
                      </tr>
                    </thead>
                    <tbody>
                      {Object.entries(v.vat).map(([cc, x]) => (
                        <tr key={cc}>
                          <td>{COUNTRY[cc] ?? cc}</td>
                          <td>
                            <input
                              className="ad-input"
                              type="number"
                              min={0}
                              max={30}
                              value={x.rate}
                              aria-label={`VAT rate ${COUNTRY[cc] ?? cc}`}
                              onChange={(e) => s({ ...v, vat: { ...v.vat, [cc]: { ...x, rate: num(e.target.value) } } })}
                            />
                          </td>
                          <td>
                            <label className="ad-check">
                              <input type="checkbox" checked={x.on} onChange={() => s({ ...v, vat: { ...v.vat, [cc]: { ...x, on: !x.on } } })} />
                              {x.on ? "Yes" : "No"}
                            </label>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </>
              )}
            </Block>

            <Block id="money" title="Currencies" sub="Invoices can be in euro, lek or denar. Rates turn totals into euro on the dashboard." key={JSON.stringify(data.money)} value={data.money} save={saver("money", "Currencies")}>
              {(v, s) => (
                <div className="ad-grid2">
                  <Field label="1 EUR in Albanian lek (ALL)">
                    <input className="ad-input" type="number" step="0.01" min={1} value={v.fx.ALL} onChange={(e) => s({ ...v, fx: { ...v.fx, ALL: num(e.target.value) } })} />
                  </Field>
                  <Field label="1 EUR in Macedonian denar (MKD)">
                    <input className="ad-input" type="number" step="0.01" min={1} value={v.fx.MKD} onChange={(e) => s({ ...v, fx: { ...v.fx, MKD: num(e.target.value) } })} />
                  </Field>
                  <Field label="Currencies you invoice in">
                    <div className="st-row">
                      {["EUR", "ALL", "MKD"].map((c) => (
                        <label key={c} className="ad-check">
                          <input
                            type="checkbox"
                            disabled={c === "EUR"}
                            checked={v.currencies.includes(c)}
                            onChange={() => s({ ...v, currencies: v.currencies.includes(c) ? v.currencies.filter((x) => x !== c) : [...v.currencies, c] })}
                          />
                          {c}
                        </label>
                      ))}
                    </div>
                  </Field>
                </div>
              )}
            </Block>

            <Block
              id="offer"
              title="Founding offer"
              sub="The discount banner on the website. “Used” goes up by one when you start a project with the offer ticked."
              key={JSON.stringify(data.offer)}
              value={data.offer}
              save={saver("offer", "Founding offer")}
            >
              {(v, s) => (
                <>
                  <label className="ad-check">
                    <input type="checkbox" checked={v.on} onChange={() => s({ ...v, on: !v.on })} />
                    Show the offer on the website
                  </label>
                  <div className="ad-grid2">
                    <Field label="Discount (%)">
                      <input className="ad-input" type="number" min={0} max={90} value={v.pct} onChange={(e) => s({ ...v, pct: num(e.target.value) })} />
                    </Field>
                    <Field label="Spots in total">
                      <input className="ad-input" type="number" min={0} max={1000} value={v.total} onChange={(e) => s({ ...v, total: num(e.target.value) })} />
                    </Field>
                    <Field label="Spots used" hint={`The site shows ${Math.max(0, v.total - v.used)} spots left.`}>
                      <input className="ad-input" type="number" min={0} max={1000} value={v.used} onChange={(e) => s({ ...v, used: num(e.target.value) })} />
                    </Field>
                  </div>
                </>
              )}
            </Block>

            <Block id="alerts" title="Email alerts" sub="What you get an email about. Needs email sending (below) to be connected." key={JSON.stringify(data.notifications)} value={data.notifications} save={saver("notifications", "Email alerts")}>
              {(v, s) => (
                <div className="st-list">
                  {Object.keys(NOTE_LABEL).map((k) => (
                    <label key={k} className="ad-check">
                      <input type="checkbox" checked={!!v[k]} onChange={() => s({ ...v, [k]: !v[k] })} />
                      {NOTE_LABEL[k]}
                    </label>
                  ))}
                </div>
              )}
            </Block>

            <section id="integrations" className="ad-card pad st-block">
              <div className="st-h">
                <div>
                  <h2>Integrations</h2>
                  <p>Connected through environment variables on the server (Vercel → Settings → Environment Variables). Keys are never shown here.</p>
                </div>
              </div>
              <ul className="st-int">
                {INTEGRATIONS.map((x) => (
                  <li key={x.k}>
                    <div>
                      <b>{x.name}</b>
                      <span>{x.what}</span>
                      {!data.integrations[x.k] && <code>{x.env}</code>}
                    </div>
                    <Pill tone={data.integrations[x.k] ? "green" : ""}>{data.integrations[x.k] ? "Connected" : "Not connected"}</Pill>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      )}
      {act.Toast}
    </Shell>
  );
}
