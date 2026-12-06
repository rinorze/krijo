"use client";
// Leads: a pipeline board from website forms and hand-added leads. Click a card to see, edit, move or convert it.
import { useRouter } from "next/navigation";
import { Fragment, useEffect, useMemo, useState } from "react";
import { adminApi } from "@/components/AdminProvider";
import { COUNTRIES, Err, Field, Head, Modal, Pill, Seg, Shell, useAction, useLoad, useQueryChange } from "@/components/admin/ui";
import { ago, date, dateShort, eur, viberHref, waHref } from "@/lib/fmt";
import Jobs from "./Jobs";
import NextStep, { localToday, nextStepState } from "./NextStep";
import Offers from "./Offers";

// The price-estimate form sends this as-is; every field can be missing on older or hand-added leads.
type Estimate = {
  type?: string;
  pages?: number | null;
  languages?: string[] | string | null;
  options?: string[];
  total_eur?: number;
  monthly_eur?: number;
  shown_total?: string;
  currency?: string;
  days?: number;
  rush?: boolean;
};
type LeadDetails = { contact_pref?: string; estimate?: Estimate; answers?: Record<string, string>; [key: string]: unknown };

type Lead = {
  id: number;
  created_at: string;
  stage: Stage;
  source: string;
  kind: string;
  business: string;
  contact_name: string;
  email: string;
  phone: string;
  city: string;
  country: string;
  service: string;
  value_eur: number;
  budget: string;
  timeline: string;
  website: string;
  message: string;
  details: LeadDetails;
  notes: string;
  client_id: number | null;
  outreach: boolean; // we wrote first; deleted 3 months after the last message if they never answer
  stopped_at: string | null; // they said stop; the contact is deleted within 8 days
  on_stop_list?: boolean; // the business is on the do-not-contact list
  next_action: string;
  next_action_on: string | null;
  duplicates?: { leads: { id: number; name: string; stage: Stage; client_id: number | null }[]; clients: { id: number; name: string }[] };
  activity?: { at: string; text: string }[];
};
type Blocked = { id: number; business: string; created_at: string };
type Match = { id: number; name: string; status: string };
type Stage = "new" | "contacted" | "audit" | "proposal" | "won" | "lost";

const STAGES: [Stage, string][] = [
  ["new", "New"],
  ["contacted", "Contacted"],
  ["audit", "Audit sent"],
  ["proposal", "Proposal"],
  ["won", "Won"],
  ["lost", "Lost"],
];
const STAGE_NAME = Object.fromEntries(STAGES) as Record<Stage, string>;
const COUNTRY_NAME: Record<string, string> = Object.fromEntries(COUNTRIES);
// Questions from the /kontakt step form are stored in Albanian; show them in English here.
const ANSWER_LABEL: Record<string, string> = { "Lloji i biznesit": "Business type", "Klientët sot": "Customers come from", "Pengesa kryesore": "Main problem" };

const SOURCES = ["Unknown", "Research", "Website form", "Audit form", "Price estimate", "Site chat", "Instagram", "Facebook", "TikTok", "WhatsApp", "Viber", "Google", "LinkedIn", "Referral", "Phone", "Other"];
const EDITABLE = ["business", "contact_name", "email", "phone", "city", "country", "service", "value_eur", "source", "notes"] as const;
type Form = Record<(typeof EDITABLE)[number], string> & { outreach: boolean };

/** The form takes "biznesi.com" or an Instagram handle like "@biznesi". */
const siteHref = (w: string) =>
  /^https?:/i.test(w) ? w : w.startsWith("@") ? `https://instagram.com/${encodeURIComponent(w.slice(1))}` : `https://${w}`;
const name = (l: Lead) => l.business || l.contact_name || `Lead #${l.id}`;
const blank: Form = { business: "", contact_name: "", email: "", phone: "", city: "", country: "KS", service: "", value_eur: "", source: "Unknown", notes: "", outreach: false };
const toForm = (l: Lead): Form => ({ ...blank, ...Object.fromEntries(EDITABLE.map((k) => [k, String(l[k] ?? "")])), outreach: l.outreach }) as Form;
const DELETE_AFTER_STOP_DAYS = 7; // backend/app/stoplist.py STOP_DELETE_DAYS: the daily job keeps the 8-day promise
const fromForm = (f: Form) => ({ ...f, value_eur: Math.max(0, Math.round(Number(f.value_eur) || 0)) });

export default function Leads() {
  const router = useRouter();
  const [cc, setCc] = useState("all");
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [showLost, setShowLost] = useState(false);
  const [openId, setOpenId] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const [blockedOpen, setBlockedOpen] = useState(false);
  const [importing, setImporting] = useState(false);
  useQueryChange("id", (v) => setOpenId(Number(v)));
  useQueryChange("new", () => setAdding(true));

  useEffect(() => {
    const t = setTimeout(() => setQuery(q.trim()), 250);
    return () => clearTimeout(t);
  }, [q]);

  const params = new URLSearchParams();
  if (cc !== "all") params.set("country", cc);
  if (query) params.set("q", query);
  const list = useLoad<Lead[]>("/api/admin/leads" + (params.size ? "?" + params : ""));
  const leads = useMemo(() => list.data ?? [], [list.data]);
  const openLeads = leads.filter((l) => !["won", "lost"].includes(l.stage));
  const cols = STAGES.filter(([k]) => k !== "lost" || showLost);

  const upsert = (l: Lead) => list.set((ls) => (ls ? (ls.some((x) => x.id === l.id) ? ls.map((x) => (x.id === l.id ? l : x)) : [l, ...ls]) : [l]));

  return (
    <Shell current="leads">
      <Head title="Leads" sub="From the website forms, price estimates, audits and leads you add by hand. Click a card to open it.">
        <button type="button" className="ad-btn sec" aria-expanded={blockedOpen} onClick={() => setBlockedOpen((v) => !v)}>
          Do-not-contact list
        </button>
        <button type="button" className="ad-btn sec" onClick={() => setImporting(true)}>
          Import list
        </button>
        <button type="button" className="ad-btn" onClick={() => setAdding(true)}>
          + Add lead
        </button>
      </Head>
      {blockedOpen && <DoNotContact />}

      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12 }}>
        <Seg label="Country" value={cc} options={[["all", "All"], ...COUNTRIES]} onChange={setCc} />
        <input className="ad-input ad-search" type="search" placeholder="Search name, email, city…" aria-label="Search leads" value={q} onChange={(e) => setQ(e.target.value)} />
        <label className="ad-check">
          <input type="checkbox" checked={showLost} onChange={(e) => setShowLost(e.target.checked)} /> Show lost
        </label>
        <span className="ad-small ad-muted">
          {openLeads.length} open · {eur(openLeads.reduce((a, l) => a + l.value_eur, 0))} in pipeline
        </span>
      </div>
      <Err>{list.err}</Err>

      <div className="ad-split">
        <div className="list" style={{ overflowX: "auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols.length}, minmax(200px, 1fr))`, gap: 12, minWidth: cols.length * 212 }}>
            {cols.map(([k, n]) => {
              const items = leads.filter((l) => l.stage === k);
              return (
                <div key={k} style={{ display: "flex", flexDirection: "column", gap: 8, padding: 10, borderRadius: 12, background: "#FAFAFB" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", padding: "2px 4px 6px", fontSize: 13, fontWeight: 600 }}>
                    <span>{n}</span>
                    <span style={{ fontWeight: 500, color: "#5B6270" }}>
                      {items.length} · {eur(items.reduce((a, l) => a + l.value_eur, 0))}
                    </span>
                  </div>
                  {items.map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => setOpenId(l.id)}
                      aria-pressed={l.id === openId}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 8,
                        textAlign: "left",
                        padding: 12,
                        borderRadius: 10,
                        border: `1.5px solid ${l.id === openId ? "#0B2A5C" : "#E6E8EC"}`,
                        background: "#FFFFFF",
                        color: "#111318",
                        fontSize: 13,
                        cursor: "pointer",
                      }}
                    >
                      <b style={{ fontSize: 14, fontWeight: 600, overflowWrap: "anywhere" }}>{name(l)}</b>
                      {l.service && <Pill tone="blue">{l.service}</Pill>}
                      <span style={{ display: "flex", justifyContent: "space-between", gap: 6, color: "#5B6270", fontSize: 12 }}>
                        <span>{[l.country, l.city, l.source].filter(Boolean).join(" · ")}</span>
                        <b style={{ color: "#111318", fontWeight: 600 }}>{eur(l.value_eur)}</b>
                      </span>
                      <span style={{ color: "#5B6270", fontSize: 12 }}>{ago(l.created_at)}</span>
                      {!["won", "lost"].includes(l.stage) && !l.stopped_at && <NextBadge l={l} />}
                    </button>
                  ))}
                  {!items.length && <span style={{ padding: "8px 4px", fontSize: 12, color: "#5B6270" }}>{list.loading ? "Loading…" : "Nothing here"}</span>}
                </div>
              );
            })}
          </div>
        </div>
        {openId != null && (
          <LeadPanel
            key={openId}
            id={openId}
            onClose={() => setOpenId(null)}
            onChange={upsert}
            onDelete={(id) => {
              list.set((ls) => ls?.filter((x) => x.id !== id) ?? null);
              setOpenId(null);
            }}
            onClient={(cid) => router.push(`/admin/clients?id=${cid}`)}
            onMerged={(gone) => list.set((ls) => ls?.filter((x) => x.id !== gone) ?? null)}
          />
        )}
      </div>

      {importing && <ImportLeads onClose={() => setImporting(false)} onDone={() => list.reload()} />}

      {adding && (
        <AddLead
          onClose={() => setAdding(false)}
          onAdded={(l) => {
            upsert(l);
            setAdding(false);
            setOpenId(l.id);
          }}
        />
      )}
    </Shell>
  );
}

function LeadPanel({
  id,
  onClose,
  onChange,
  onDelete,
  onClient,
  onMerged,
}: {
  id: number;
  onClose: () => void;
  onChange: (l: Lead) => void;
  onDelete: (id: number) => void;
  onClient: (clientId: number) => void;
  onMerged: (goneId: number) => void;
}) {
  const one = useLoad<Lead>(`/api/admin/leads/${id}`);
  const act = useAction();
  const [edit, setEdit] = useState<Form | null>(null);
  const [matches, setMatches] = useState<Match[]>([]); // clients with the same email, for the owner to choose from
  const l = one.data;

  const convert = async (body: { client_id?: number; new?: boolean } = {}) => {
    const r = await act.run(() => adminApi<{ client_id: number | null; matches?: Match[] }>(`/api/admin/leads/${id}/convert`, { body }));
    if (r?.client_id) onClient(r.client_id);
    else if (r) setMatches(r.matches ?? []);
  };

  const save = async (patch: Record<string, unknown>, ok: string) => {
    const r = await act.run(() => adminApi<Lead>(`/api/admin/leads/${id}`, { method: "PATCH", body: patch }), ok);
    if (r) {
      one.set(r);
      onChange(r);
    }
    return r;
  };

  if (!l)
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

  const lang = l.details?.language;
  const est = l.details?.estimate;
  const answers = Object.entries(l.details?.answers ?? {});
  return (
    <aside className="ad-panel" aria-label={`Lead ${name(l)}`}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <h2>{name(l)}</h2>
          <span style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            <Pill tone={l.stage === "won" ? "green" : l.stage === "lost" ? "red" : "navy"}>{STAGE_NAME[l.stage]}</Pill>
            <Pill>{l.source}</Pill>
            {l.outreach && <Pill>We wrote first</Pill>}
          </span>
        </div>
        <button type="button" className="ad-x" aria-label="Close details" onClick={onClose}>
          ×
        </button>
      </div>

      {l.stopped_at ? (
        <p role="status" className="ad-warn stop">
          Said stop on {date(l.stopped_at)}. Don&apos;t write to them again in any channel. This contact is deleted on{" "}
          {date(new Date(new Date(l.stopped_at).getTime() + (DELETE_AFTER_STOP_DAYS + 1) * 86400000).toISOString())} at the latest.
        </p>
      ) : (
        l.on_stop_list && (
          <p role="status" className="ad-warn">
            This business is on the do-not-contact list. Answer if they wrote to you, but don&apos;t start new messages.
          </p>
        )
      )}

      {!!(l.duplicates?.leads.length || l.duplicates?.clients.length) && (
        <div role="status" className="ad-warn" style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <span>Same email or phone as:</span>
          {l.duplicates!.clients.map((c) => (
            <a key={"c" + c.id} href={`/admin/clients?id=${c.id}`}>
              Client {c.name}
            </a>
          ))}
          {l.duplicates!.leads.map((d) => (
            <span key={d.id} style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
              <a href={`/admin/leads?id=${d.id}`}>
                Lead {d.name} ({STAGE_NAME[d.stage]})
              </a>
              {!l.stopped_at && (!d.client_id || d.client_id === l.client_id) && (
                <button
                  type="button"
                  className="ad-btn sm sec"
                  disabled={act.busy}
                  onClick={async () => {
                    if (!window.confirm(`Merge ${d.name} into ${name(l)}? Its activity, chats, work and offers move here, and that lead is deleted.`)) return;
                    const r = await act.run(() => adminApi<Lead>(`/api/admin/leads/${id}/merge`, { body: { from_id: d.id } }), "Leads merged");
                    if (r) {
                      one.set(r);
                      onChange(r);
                      onMerged(d.id);
                    }
                  }}
                >
                  Merge into this one
                </button>
              )}
            </span>
          ))}
        </div>
      )}

      {edit ? (
        <form
          className="ad-form"
          onSubmit={async (e) => {
            e.preventDefault();
            if (await save(fromForm(edit), "Lead saved")) setEdit(null);
          }}
        >
          <LeadFields f={edit} set={setEdit} />
          <Err>{act.err}</Err>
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
            <dt>Contact</dt>
            <dd>{l.contact_name || "—"}</dd>
            <dt>Email</dt>
            <dd>{l.email ? <a href={`mailto:${l.email}`}>{l.email}</a> : "—"}</dd>
            <dt>Phone</dt>
            <dd>
              {l.details?.contact_pref === "Viber" && viberHref(l.phone) ? (
                <a href={viberHref(l.phone)} title="Open in Viber">
                  {l.phone}
                </a>
              ) : waHref(l.phone) ? (
                <a href={waHref(l.phone)} target="_blank" rel="noreferrer noopener" title="Open in WhatsApp">
                  {l.phone}
                </a>
              ) : (
                l.phone || "—"
              )}
            </dd>
            <dt>Location</dt>
            <dd>{[l.city, COUNTRY_NAME[l.country] ?? l.country].filter(Boolean).join(", ") || "—"}</dd>
            <dt>Service</dt>
            <dd>{l.service || "—"}</dd>
            <dt>Value</dt>
            <dd>{eur(l.value_eur)}</dd>
            {l.website && (
              <>
                <dt>Website</dt>
                <dd>
                  <a href={siteHref(l.website)} target="_blank" rel="noreferrer noopener">
                    {l.website}
                  </a>
                </dd>
              </>
            )}
            {l.budget && (
              <>
                <dt>Budget</dt>
                <dd>{l.budget}</dd>
              </>
            )}
            {l.timeline && (
              <>
                <dt>Timeline</dt>
                <dd>{l.timeline}</dd>
              </>
            )}
            {l.details?.contact_pref && (
              <>
                <dt>Prefers</dt>
                <dd>{l.details.contact_pref}</dd>
              </>
            )}
            <dt>Received</dt>
            <dd>{date(l.created_at)}</dd>
          </dl>
          {l.message && (
            <div className="ad-sep">
              <h3>Message</h3>
              <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, whiteSpace: "pre-wrap" }}>{l.message}</p>
            </div>
          )}
          {answers.length > 0 && (
            <div className="ad-sep">
              <h3>Form answers</h3>
              <dl className="ad-kv">
                {answers.map(([q, a]) => (
                  <Fragment key={q}>
                    <dt>{ANSWER_LABEL[q] ?? q}</dt>
                    <dd>{a}</dd>
                  </Fragment>
                ))}
              </dl>
            </div>
          )}
          {est && (
            <div className="ad-sep">
              <h3>Price estimate</h3>
              <dl className="ad-kv">
                <dt>Type</dt>
                <dd>{est.type}</dd>
                {est.pages != null && (
                  <>
                    <dt>Pages</dt>
                    <dd>{est.pages}</dd>
                  </>
                )}
                {est.languages != null && (
                  <>
                    <dt>Languages</dt>
                    <dd>{Array.isArray(est.languages) ? est.languages.join(", ") : est.languages}</dd>
                  </>
                )}
                {Array.isArray(est.options) && est.options.length > 0 && (
                  <>
                    <dt>Extras</dt>
                    <dd>{est.options.join(", ")}</dd>
                  </>
                )}
                <dt>Total</dt>
                <dd>
                  {eur(est.total_eur)}
                  {est.monthly_eur ? ` + ${eur(est.monthly_eur)}/month` : ""}
                  {est.shown_total && est.currency !== "EUR" ? ` (shown as ${est.shown_total})` : ""}
                </dd>
                {est.days && (
                  <>
                    <dt>Delivery</dt>
                    <dd>
                      {est.days} days{est.rush ? " · rush" : ""}
                    </dd>
                  </>
                )}
              </dl>
            </div>
          )}
          <div className="ad-sep">
            <h3>Notes</h3>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, whiteSpace: "pre-wrap", color: l.notes ? "#111318" : "#5B6270" }}>
              {l.notes || "No notes yet."}
            </p>
          </div>
          <div className="ad-actions">
            <button type="button" className="ad-btn sm sec" onClick={() => setEdit(toForm(l))}>
              Edit
            </button>
            {l.email && (
              <a className="ad-btn sm sec" href={`mailto:${l.email}`}>
                Email
              </a>
            )}
          </div>
        </>
      )}

      {!l.stopped_at && !["won", "lost"].includes(l.stage) && <NextStep value={l} save={(v) => save(v, "Next step saved")} />}

      {!l.stopped_at && (
        <Offers
          leadId={id}
          business={l.business}
          isClient={!!l.client_id}
          onLeadChanged={async () => {
            const r = await adminApi<Lead>(`/api/admin/leads/${id}`).catch(() => null);
            if (r) {
              one.set(r);
              onChange(r);
            }
          }}
        />
      )}

      <Jobs owner={{ lead_id: id }} language={lang === "en" || lang === "de" ? lang : "sq"} />

      {!l.stopped_at && (
        <div className="ad-sep">
          <h3>Move to</h3>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {STAGES.filter(([k]) => k !== l.stage).map(([k, n]) => (
              <button key={k} type="button" className="ad-btn sm sec" disabled={act.busy} onClick={() => save({ stage: k }, `Moved to ${n}`)}>
                {n}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="ad-sep">
        {l.stopped_at ? null : l.client_id ? (
          <>
            <button type="button" className="ad-btn" onClick={() => onClient(l.client_id!)}>
              Open client
            </button>
            <a className="ad-btn sec" href={`/admin/templates?client=${l.client_id}`}>
              Start a project from a template
            </a>
          </>
        ) : matches.length ? (
          <div role="group" aria-label="Choose a client" style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 8 }}>
            <p role="status" style={{ margin: 0, fontSize: 14 }}>
              A client already uses this email. Check that it&apos;s the same person before you link them.
            </p>
            {matches.map((m) => (
              <button key={m.id} type="button" className="ad-btn sm" disabled={act.busy} onClick={() => convert({ client_id: m.id })}>
                Use {m.name}
              </button>
            ))}
            <button type="button" className="ad-btn sm sec" disabled={act.busy} onClick={() => convert({ new: true })}>
              Make a new client
            </button>
          </div>
        ) : (
          <button type="button" className="ad-btn" disabled={act.busy} onClick={() => convert()}>
            Convert to client
          </button>
        )}
        {!edit && <Err>{act.err}</Err>}
      </div>

      {!!l.activity?.length && (
        <div className="ad-sep">
          <h3>Activity</h3>
          {[...l.activity].reverse().map((a, i) => (
            <span key={i} style={{ fontSize: 13, lineHeight: 1.45 }}>
              {a.text}
              <br />
              <span className="ad-muted">{ago(a.at)}</span>
            </span>
          ))}
        </div>
      )}

      {!l.client_id && !l.stopped_at && (
        <div className="ad-sep">
          <h3>They said stop</h3>
          <p className="ad-small ad-muted" style={{ margin: 0 }}>
            &ldquo;Stop&rdquo;, &ldquo;jo&rdquo; or &ldquo;mos na shkruani&rdquo; in any channel. The lead moves to Lost, the contact is deleted within 8 days and only the
            business name stays on the do-not-contact list.
          </p>
          <button
            type="button"
            className="ad-btn sm sec"
            style={{ alignSelf: "flex-start" }}
            disabled={act.busy}
            onClick={async () => {
              if (!window.confirm(`Record that ${name(l)} said stop? Nobody writes to them again, and this contact is deleted within 8 days.`)) return;
              const r = await act.run(() => adminApi<Lead>(`/api/admin/leads/${id}/stop`, { method: "POST" }), "Stop recorded");
              if (r) {
                one.set(r);
                onChange(r);
              }
            }}
          >
            They said stop
          </button>
        </div>
      )}

      <button
        type="button"
        className="ad-btn sm danger"
        style={{ alignSelf: "flex-start" }}
        disabled={act.busy}
        onClick={async () => {
          if (!window.confirm(`Delete ${name(l)}? This removes the lead and its activity for good. ${l.client_id ? "The client and their work stay." : "Its work, answers and papers list are deleted too."}`)) return;
          const r = await act.run(() => adminApi(`/api/admin/leads/${id}`, { method: "DELETE" }), "Lead deleted");
          if (r) onDelete(id);
        }}
      >
        Delete lead
      </button>
      {act.Toast}
    </aside>
  );
}

/** On a board card: when the next step is, red when late. */
function NextBadge({ l }: { l: Lead }) {
  if (!l.next_action_on) return null;
  const state = nextStepState(l.next_action_on, localToday());
  return (
    <span style={{ fontSize: 12, color: state === "late" ? "#B3261E" : "#5B6270" }}>
      Next: {state === "late" ? "late, " : state === "today" ? "today, " : ""}
      {dateShort(l.next_action_on)}
    </span>
  );
}

function LeadFields({ f, set }: { f: Form; set: (f: Form) => void }) {
  const bind = (k: (typeof EDITABLE)[number]) => ({ value: f[k], onChange: (e: { target: { value: string } }) => set({ ...f, [k]: e.target.value }) });
  return (
    <>
      <div className="ad-grid2">
        <Field label="Business">
          <input className="ad-input" maxLength={160} {...bind("business")} />
        </Field>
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
            <option value="">—</option>
            {COUNTRIES.map(([k, n]) => (
              <option key={k} value={k}>
                {n}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Service">
          <input className="ad-input" maxLength={120} placeholder="Website, Chatbot…" {...bind("service")} />
        </Field>
        <Field label="Value (€)">
          <input className="ad-input" type="number" min={0} step={10} {...bind("value_eur")} />
        </Field>
        <Field label="Source">
          <select className="ad-input" {...bind("source")}>
            {[...new Set([f.source, ...SOURCES])].filter(Boolean).map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
      </div>
      <Field label="Notes">
        <textarea className="ad-input" maxLength={4000} {...bind("notes")} />
      </Field>
      <label className="ad-check">
        <input type="checkbox" checked={f.outreach} onChange={(e) => set({ ...f, outreach: e.target.checked })} /> We wrote to them first (deleted 3 months after
        our last message if they never answer)
      </label>
    </>
  );
}

function AddLead({ onClose, onAdded }: { onClose: () => void; onAdded: (l: Lead) => void }) {
  const [f, setF] = useState<Form>(blank);
  const act = useAction();
  return (
    <Modal title="Add a lead" onClose={onClose}>
      <form
        className="ad-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const r = await act.run(() => adminApi<Lead>("/api/admin/leads", { body: fromForm(f) }), "Lead added");
          if (r) onAdded(r);
        }}
      >
        <LeadFields f={f} set={setF} />
        <Err>{act.err}</Err>
        <div className="ad-actions">
          <button type="submit" className="ad-btn" disabled={act.busy}>
            {act.busy ? "Adding…" : "Add lead"}
          </button>
          <button type="button" className="ad-btn sec" onClick={onClose}>
            Cancel
          </button>
        </div>
      </form>
    </Modal>
  );
}

const IMPORT_COLS = [
  "business",
  "contact_name",
  "email",
  "phone",
  "city",
  "country",
  "service",
  "website",
  "value_eur",
  "notes",
] as const;
type ImportRow = Partial<Record<(typeof IMPORT_COLS)[number], string | number>>;

/** Reads a CSV with a header row (comma or semicolon, quoted fields allowed). */
function parseCsv(text: string): string[][] {
  const first = text.split(/\r?\n/)[0];
  const sep =
    (first.match(/;/g)?.length ?? 0) > (first.match(/,/g)?.length ?? 0)
      ? ";"
      : ",";
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  const endRow = () => {
    row.push(cell);
    cell = "";
    if (row.some((x) => x.trim())) rows.push(row);
    row = [];
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === sep) {
      row.push(cell);
      cell = "";
    } else if (c === "\n") endRow();
    else if (c !== "\r") cell += c;
  }
  endRow();
  return rows;
}

function toRows(text: string): { rows: ImportRow[]; unknown: string[] } {
  const [head = [], ...body] = parseCsv(text.replace(/^﻿/, ""));
  const cols = head.map((h) => h.trim().toLowerCase().replace(/\s+/g, "_"));
  const unknown = cols.filter(
    (c) => c && !(IMPORT_COLS as readonly string[]).includes(c),
  );
  const rows = body.map((cells) => {
    const r: ImportRow = {};
    cols.forEach((c, i) => {
      const v = (cells[i] ?? "").trim();
      if (!v || !(IMPORT_COLS as readonly string[]).includes(c)) return;
      r[c as keyof ImportRow] = c === "value_eur" ? Number(v) || 0 : v;
    });
    return r;
  });
  return { rows, unknown };
}

/** Bulk-add researched businesses. They are marked "we wrote first", so the stop list and 3-month clean-up apply. */
function ImportLeads({
  onClose,
  onDone,
}: {
  onClose: () => void;
  onDone: () => void;
}) {
  const [parsed, setParsed] = useState<{
    rows: ImportRow[];
    unknown: string[];
    file: string;
  } | null>(null);
  const [result, setResult] = useState<{
    added: number;
    skipped: { business: string; reason: string }[];
  } | null>(null);
  const act = useAction();
  return (
    <Modal title="Import a list of leads" onClose={onClose}>
      <div className="ad-form">
        <p className="ad-small ad-muted" style={{ margin: 0 }}>
          A CSV file with a header row. Columns it reads:{" "}
          {IMPORT_COLS.join(", ")}. Up to 500 rows. Rows already in Leads (same
          email or business) and businesses on the do-not-contact list are
          skipped. Imported leads are marked &quot;we wrote first&quot;.
        </p>
        {!result && (
          <label className="ad-field">
            <span>CSV file</span>
            <input
              type="file"
              accept=".csv,text/csv"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setParsed({ ...toRows(await file.text()), file: file.name });
              }}
            />
          </label>
        )}
        {parsed && !result && (
          <p className="ad-small" style={{ margin: 0 }}>
            {parsed.file}: {parsed.rows.length} rows
            {parsed.rows.length > 500
              ? " (too many: split the file, 500 at a time)"
              : ""}
            .
            {parsed.unknown.length > 0 && (
              <> Ignored columns: {parsed.unknown.join(", ")}.</>
            )}
          </p>
        )}
        {result && (
          <div
            className="ad-small"
            style={{ display: "flex", flexDirection: "column", gap: 4 }}
          >
            <b>
              Added {result.added} · skipped {result.skipped.length}
            </b>
            {result.skipped.slice(0, 50).map((s, i) => (
              <span key={i} className="ad-muted">
                {s.business || "(no name)"}: {s.reason}
              </span>
            ))}
          </div>
        )}
        <Err>{act.err}</Err>
        <div className="ad-actions">
          {!result && (
            <button
              type="button"
              className="ad-btn"
              disabled={
                act.busy || !parsed?.rows.length || parsed.rows.length > 500
              }
              onClick={async () => {
                const r = await act.run(() =>
                  adminApi<{
                    added: number;
                    skipped: { business: string; reason: string }[];
                  }>("/api/admin/leads/import", {
                    body: { rows: parsed!.rows, source: "Research" },
                  }),
                );
                if (r) {
                  setResult(r);
                  onDone();
                }
              }}
            >
              {act.busy
                ? "Importing…"
                : `Import ${parsed?.rows.length ?? 0} leads`}
            </button>
          )}
          <button type="button" className="ad-btn sec" onClick={onClose}>
            {result ? "Close" : "Cancel"}
          </button>
        </div>
      </div>
    </Modal>
  );
}

/** Businesses that said stop. Only the name is kept, so nobody writes to them first again. */
function DoNotContact() {
  const list = useLoad<Blocked[]>("/api/admin/do-not-contact");
  const act = useAction();
  return (
    <section className="ad-card pad" aria-label="Do-not-contact list" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <h3 style={{ margin: 0 }}>Do-not-contact list</h3>
      <p className="ad-small ad-muted" style={{ margin: 0 }}>
        Businesses that asked us to stop writing. Only the name is kept. If one of them writes first, you may answer.
      </p>
      <Err>{list.err}</Err>
      {list.data && !list.data.length && <span className="ad-small ad-muted">Nobody on the list.</span>}
      {list.data?.map((b) => (
        <span key={b.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, fontSize: 14 }}>
          <span>
            {b.business} <span className="ad-muted ad-small">since {date(b.created_at)}</span>
          </span>
          <button
            type="button"
            className="ad-btn sm sec"
            disabled={act.busy}
            onClick={async () => {
              if (!window.confirm(`Take ${b.business} off the list? Only do this if it was added by mistake.`)) return;
              const r = await act.run(() => adminApi(`/api/admin/do-not-contact/${b.id}`, { method: "DELETE" }), "Removed from the list");
              if (r) list.set((xs) => xs?.filter((x) => x.id !== b.id) ?? null);
            }}
          >
            Remove
          </button>
        </span>
      ))}
      {act.Toast}
    </section>
  );
}
