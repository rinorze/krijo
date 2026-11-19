"use client";
// Bookings: intro calls from the website booking form and the ones you add by hand, a week at a time.
import { useMemo, useState } from "react";
import { adminApi } from "@/components/AdminProvider";
import { Err, Field, Head, Kpi, Modal, Pill, Shell, useAction, useLoad, type Tone } from "@/components/admin/ui";
import { CHANNEL, dayKey, time, TZ } from "@/lib/fmt";

type Booking = {
  id: number;
  starts_at: string;
  ends_at: string;
  title: string;
  business: string;
  contact_name: string;
  email: string;
  phone: string;
  channel: "video" | "phone" | "office";
  source: string;
  status: "upcoming" | "done" | "noshow" | "cancelled";
  notes: string;
  meeting_url: string;
  lead_id: number | null;
  client_id: number | null;
  followup_sent: boolean;
};
type Week = {
  start: string;
  days: number;
  items: Booking[];
  stats: { from_site_pct: number | null; noshows_30d: number; booked_30d: number };
  availability: { days: number[]; from: string; to: string; length_min: number; buffer_min: number; max_per_day: number; meeting_url: string };
};
const STATUS: Record<Booking["status"], [string, Tone]> = {
  upcoming: ["Upcoming", "blue"],
  done: ["Done", "green"],
  noshow: ["No-show", "red"],
  cancelled: ["Cancelled", ""],
};
const SOURCE: Record<string, string> = { website: "Website", ai: "AI chat", whatsapp: "WhatsApp", client: "Client", manual: "Added by you" };
const WD = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.krijo.studio").replace(/\/$/, "");

/** Monday of the week that holds `key` (YYYY-MM-DD), as YYYY-MM-DD. Date-only math in UTC so DST never shifts it. */
function monday(key: string): string {
  const d = new Date(key + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}
function addDays(key: string, n: number): string {
  const d = new Date(key + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
const label = (key: string, i: number) => `${WD[i]} ${Number(key.slice(8))}`;
const monthLabel = (a: string, b: string) => {
  const f = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
  return `${f.format(new Date(a + "T12:00:00Z"))} – ${f.format(new Date(b + "T12:00:00Z"))}`;
};

export default function Bookings() {
  const today = dayKey(new Date());
  const [start, setStart] = useState(() => monday(today));
  const [open, setOpen] = useState<Booking | null>(null);
  const [adding, setAdding] = useState(false);
  const [copied, setCopied] = useState(false);
  const week = useLoad<Week>(`/api/admin/bookings?start=${start}&days=7`);
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(start, i)), [start]);
  const items = week.data?.items ?? [];
  const s = week.data?.stats;
  const av = week.data?.availability;
  const link = `${SITE}/bisede`;
  const replace = (b: Booking) => {
    week.set((w) => (w ? { ...w, items: w.items.map((x) => (x.id === b.id ? b : x)) } : w));
    setOpen(b);
  };

  return (
    <Shell current="bookings">
      <Head title="Bookings" sub="Times are in Kosovo time (Central European Time).">
        <button type="button" className="ad-btn" onClick={() => setAdding(true)}>
          + Add booking
        </button>
      </Head>

      <div className="ad-kpis">
        <Kpi label="Booked, last 30 days" value={s?.booked_30d ?? "—"} />
        <Kpi label="From the website" value={s?.from_site_pct == null ? "—" : `${s.from_site_pct}%`} note="booked without a call or message" />
        <Kpi label="No-shows, last 30 days" value={s?.noshows_30d ?? "—"} tone={s?.noshows_30d ? "bad" : undefined} note=" " />
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
        <button type="button" className="ad-btn sm sec" aria-label="Previous week" onClick={() => setStart(addDays(start, -7))}>
          ←
        </button>
        <button type="button" className="ad-btn sm sec" onClick={() => setStart(monday(today))}>
          This week
        </button>
        <button type="button" className="ad-btn sm sec" aria-label="Next week" onClick={() => setStart(addDays(start, 7))}>
          →
        </button>
        <b style={{ fontSize: 15, marginLeft: 4 }}>{monthLabel(days[0], days[6])}</b>
        <span className="ad-small ad-muted">· {items.filter((b) => b.status !== "cancelled").length} bookings</span>
      </div>
      <Err>{week.err}</Err>

      <div className="ad-split">
        <div className="list" style={{ overflowX: "auto" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7, minmax(132px, 1fr))", gap: 8, minWidth: 7 * 140 }}>
            {days.map((d, i) => {
              const list = items.filter((b) => dayKey(b.starts_at) === d);
              const isToday = d === today;
              const off = av && !av.days.includes(i);
              return (
                <div key={d} style={{ display: "flex", flexDirection: "column", gap: 6, padding: 8, borderRadius: 12, background: isToday ? "#F4F7FF" : "#FAFAFB", minHeight: 160 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: isToday ? "#0B2A5C" : "#111318", padding: "2px 4px 4px" }}>
                    {label(d, i)}
                    {isToday ? " · today" : ""}
                  </span>
                  {list.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => setOpen(b)}
                      aria-pressed={open?.id === b.id}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 4,
                        textAlign: "left",
                        padding: 10,
                        borderRadius: 10,
                        border: `1.5px solid ${open?.id === b.id ? "#0B2A5C" : "#E6E8EC"}`,
                        background: "#fff",
                        cursor: "pointer",
                        opacity: b.status === "cancelled" ? 0.5 : 1,
                        textDecoration: b.status === "cancelled" ? "line-through" : undefined,
                      }}
                    >
                      <b style={{ fontSize: 13, color: "#0B2A5C" }}>{time(b.starts_at)}</b>
                      <span style={{ fontSize: 13, fontWeight: 600, overflowWrap: "anywhere" }}>{b.business || b.contact_name}</span>
                      <span style={{ fontSize: 12, color: "#6E7580" }}>
                        {b.title} · {CHANNEL[b.channel]}
                      </span>
                      {b.status !== "upcoming" && b.status !== "cancelled" && <Pill tone={STATUS[b.status][1]}>{STATUS[b.status][0]}</Pill>}
                    </button>
                  ))}
                  {!list.length && <span style={{ fontSize: 12, color: "#8A919C", padding: "0 4px" }}>{week.loading ? "…" : off ? "Not bookable" : "Free"}</span>}
                </div>
              );
            })}
          </div>
        </div>

        {open ? (
          <BookingPanel key={open.id} b={open} onClose={() => setOpen(null)} onChange={replace} />
        ) : (
          <aside className="ad-panel">
            <h3>Your booking link</h3>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <code style={{ flex: 1, fontSize: 13, padding: "9px 10px", borderRadius: 8, background: "#F4F5F7", overflowWrap: "anywhere" }}>{link.replace(/^https:\/\//, "")}</code>
              <button
                type="button"
                className="ad-btn sm sec"
                onClick={async () => {
                  await navigator.clipboard?.writeText(link).catch(() => {});
                  setCopied(true);
                  setTimeout(() => setCopied(false), 2000);
                }}
              >
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <span className="ad-small ad-muted">Send it on WhatsApp or Instagram. It opens the booking calendar on the contact page.</span>
            {av && (
              <div className="ad-sep">
                <h3>Availability</h3>
                <span style={{ fontSize: 14 }}>
                  {av.days.map((d) => WD[d]).join(", ")} · {av.from}–{av.to}
                </span>
                <span className="ad-small ad-muted">
                  {av.length_min}-minute calls, {av.buffer_min} min between, up to {av.max_per_day} a day.
                </span>
                <a className="ad-btn sm sec" style={{ alignSelf: "flex-start" }} href="/admin/settings#booking">
                  Change availability
                </a>
              </div>
            )}
          </aside>
        )}
      </div>

      {adding && (
        <AddBooking
          onClose={() => setAdding(false)}
          onDone={(b) => {
            setAdding(false);
            setStart(monday(dayKey(b.starts_at)));
            week.reload();
            setOpen(b);
          }}
        />
      )}
    </Shell>
  );
}

function BookingPanel({ b, onClose, onChange }: { b: Booking; onClose: () => void; onChange: (b: Booking) => void }) {
  const act = useAction();
  const [url, setUrl] = useState(b.meeting_url);
  const [notes, setNotes] = useState(b.notes);
  const [move, setMove] = useState<{ date: string; time: string } | null>(null);
  const patch = async (body: Record<string, unknown>, ok: string) => {
    const r = await act.run(() => adminApi<Booking>(`/api/admin/bookings/${b.id}`, { method: "PATCH", body }), ok);
    if (r) onChange(r);
    return r;
  };
  const [openedAt] = useState(() => Date.now());
  const past = new Date(b.starts_at).getTime() < openedAt;
  const mins = Math.round((new Date(b.ends_at).getTime() - new Date(b.starts_at).getTime()) / 60000);
  return (
    <aside className="ad-panel" aria-label={`Booking with ${b.business || b.contact_name}`}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <h2>{b.business || b.contact_name}</h2>
          <Pill tone={STATUS[b.status][1]}>{STATUS[b.status][0]}</Pill>
        </div>
        <button type="button" className="ad-x" aria-label="Close details" onClick={onClose}>
          ×
        </button>
      </div>
      <dl className="ad-kv">
        <dt>When</dt>
        <dd>
          {new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: TZ }).format(new Date(b.starts_at))}, {time(b.starts_at)}–{time(b.ends_at)} ({mins} min)
        </dd>
        <dt>What</dt>
        <dd>
          {b.title} · {CHANNEL[b.channel]}
        </dd>
        <dt>Contact</dt>
        <dd>{b.contact_name || "—"}</dd>
        <dt>Email</dt>
        <dd>{b.email ? <a href={`mailto:${b.email}`}>{b.email}</a> : "—"}</dd>
        <dt>Phone</dt>
        <dd>{b.phone ? <a href={`tel:${b.phone.replace(/\s/g, "")}`}>{b.phone}</a> : "—"}</dd>
        <dt>Booked via</dt>
        <dd>{SOURCE[b.source] ?? b.source}</dd>
        {b.lead_id && (
          <>
            <dt>Lead</dt>
            <dd>
              <a href={`/admin/leads?id=${b.lead_id}`}>Open lead</a>
            </dd>
          </>
        )}
      </dl>

      {b.status === "upcoming" && (
        <div className="ad-actions">
          {past ? (
            <>
              <button type="button" className="ad-btn sm" disabled={act.busy} onClick={() => patch({ status: "done" }, "Marked as done")}>
                It happened
              </button>
              <button type="button" className="ad-btn sm sec" disabled={act.busy} onClick={() => patch({ status: "noshow" }, "Marked as no-show")}>
                No-show
              </button>
            </>
          ) : (
            <button type="button" className="ad-btn sm sec" onClick={() => setMove({ date: dayKey(b.starts_at), time: time(b.starts_at) })}>
              Reschedule
            </button>
          )}
          <button
            type="button"
            className="ad-btn sm danger"
            disabled={act.busy}
            onClick={() => window.confirm("Cancel this booking? The time becomes free again. The client is not emailed, so let them know.") && patch({ status: "cancelled" }, "Booking cancelled")}
          >
            Cancel
          </button>
        </div>
      )}
      {b.status !== "upcoming" && (
        <button type="button" className="ad-btn sm sec" style={{ alignSelf: "flex-start" }} disabled={act.busy} onClick={() => patch({ status: "upcoming" }, "Back to upcoming")}>
          Undo: mark as upcoming
        </button>
      )}
      {b.status === "done" && b.email && (
        <button
          type="button"
          className="ad-btn sm"
          style={{ alignSelf: "flex-start" }}
          disabled={act.busy || b.followup_sent}
          onClick={async () => {
            const r = await act.run(() => adminApi<Booking>(`/api/admin/bookings/${b.id}/followup`, { method: "POST" }), "Follow-up sent");
            if (r) onChange(r);
          }}
        >
          {b.followup_sent ? "Follow-up email sent" : "Send follow-up email"}
        </button>
      )}

      {move && (
        <form
          className="ad-form ad-sep"
          onSubmit={async (e) => {
            e.preventDefault();
            if (await patch({ starts_at: `${move.date}T${move.time}:00` }, "Booking moved")) setMove(null);
          }}
        >
          <div className="ad-grid2">
            <Field label="New date">
              <input className="ad-input" type="date" required value={move.date} onChange={(e) => setMove({ ...move, date: e.target.value })} />
            </Field>
            <Field label="Time">
              <input className="ad-input" type="time" required step={300} value={move.time} onChange={(e) => setMove({ ...move, time: e.target.value })} />
            </Field>
          </div>
          <span className="ad-small ad-muted">The client isn’t emailed about the change, so let them know.</span>
          <div className="ad-actions">
            <button type="submit" className="ad-btn sm" disabled={act.busy}>
              Move booking
            </button>
            <button type="button" className="ad-btn sm sec" onClick={() => setMove(null)}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {b.channel === "video" && (
        <form
          className="ad-sep"
          onSubmit={(e) => {
            e.preventDefault();
            patch({ meeting_url: url.trim() }, "Meeting link saved");
          }}
        >
          <Field label="Video link" hint="The reminder email a day before includes it.">
            <span style={{ display: "flex", gap: 6 }}>
              <input className="ad-input" type="url" placeholder="https://meet.google.com/…" maxLength={300} value={url} onChange={(e) => setUrl(e.target.value)} />
              <button type="submit" className="ad-btn sm sec" style={{ height: 40 }} disabled={act.busy || url === b.meeting_url}>
                Save
              </button>
            </span>
          </Field>
          {b.meeting_url && (
            <a href={b.meeting_url} target="_blank" rel="noreferrer noopener" className="ad-small">
              Open the call →
            </a>
          )}
        </form>
      )}

      <form
        className="ad-sep"
        onSubmit={(e) => {
          e.preventDefault();
          patch({ notes }, "Notes saved");
        }}
      >
        <Field label="Notes">
          <textarea className="ad-input" maxLength={4000} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </Field>
        <button type="submit" className="ad-btn sm sec" style={{ alignSelf: "flex-start" }} disabled={act.busy || notes === b.notes}>
          Save notes
        </button>
      </form>
      <Err>{act.err}</Err>
      {act.Toast}
    </aside>
  );
}

function AddBooking({ onClose, onDone }: { onClose: () => void; onDone: (b: Booking) => void }) {
  const act = useAction();
  const [f, setF] = useState({
    date: dayKey(new Date()),
    time: "10:00",
    duration_min: "30",
    title: "Intro call",
    business: "",
    contact_name: "",
    email: "",
    phone: "",
    channel: "video",
    meeting_url: "",
    notes: "",
    notify_client: true,
  });
  const bind = (k: Exclude<keyof typeof f, "notify_client">) => ({ value: f[k], onChange: (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value }) });
  return (
    <Modal title="Add a booking" onClose={onClose}>
      <form
        className="ad-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const { date, time: t, duration_min, ...rest } = f;
          const r = await act.run(
            () => adminApi<Booking>("/api/admin/bookings", { body: { ...rest, starts_at: `${date}T${t}:00`, duration_min: Number(duration_min) || 30, source: "manual" } }),
            "Booking added",
          );
          if (r) onDone(r);
        }}
      >
        <div className="ad-grid2">
          <Field label="Date">
            <input className="ad-input" type="date" required {...bind("date")} />
          </Field>
          <Field label="Time">
            <input className="ad-input" type="time" required step={300} {...bind("time")} />
          </Field>
          <Field label="Length (minutes)">
            <input className="ad-input" type="number" min={10} max={480} step={5} {...bind("duration_min")} />
          </Field>
          <Field label="How">
            <select className="ad-input" {...bind("channel")}>
              <option value="video">Video</option>
              <option value="phone">Phone</option>
              <option value="office">In office</option>
            </select>
          </Field>
          <Field label="Title">
            <input className="ad-input" maxLength={80} {...bind("title")} />
          </Field>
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
          {f.channel === "video" && (
            <Field label="Video link">
              <input className="ad-input" type="url" maxLength={300} placeholder="https://" {...bind("meeting_url")} />
            </Field>
          )}
        </div>
        <Field label="Notes">
          <textarea className="ad-input" maxLength={4000} {...bind("notes")} />
        </Field>
        {f.email && (
          <label className="ad-check">
            <input type="checkbox" checked={f.notify_client} onChange={(e) => setF({ ...f, notify_client: e.target.checked })} /> Email them a confirmation (in Albanian)
          </label>
        )}
        <Err>{act.err}</Err>
        <div className="ad-actions">
          <button type="submit" className="ad-btn" disabled={act.busy}>
            Add booking
          </button>
          <button type="button" className="ad-btn sec" onClick={onClose}>
            Cancel
          </button>
        </div>
      </form>
    </Modal>
  );
}
