"use client";
// Starting points: what to ask, check and deliver for each service. Adding one to a lead or client saves a copy,
// so changes here are only used the next time it's added.
import { useState, type ReactNode } from "react";
import { adminApi } from "@/components/AdminProvider";
import { Err, Field, Pill, useAction, useLoad, type Tone } from "@/components/admin/ui";
import { PRICE_TYPES, type PriceType, type StartingPoint, type TextList } from "./types";

type Status = StartingPoint["status"];
type Delivery = StartingPoint["delivery"];

const STATUSES: [Status, string, Tone][] = [
  ["available", "Available now", "green"],
  ["brief", "Price after a short brief", "blue"],
  ["ask", "Ask us", "amber"],
  ["off", "Not offered", ""],
];
const LANGS = [
  ["sq", "Albanian"],
  ["en", "English"],
  ["de", "German"],
] as const;
const LISTS: [TextList, string][] = [
  ["questions", "Questions"],
  ["access", "Materials and access"],
  ["checks", "Checks before the price"],
  ["included", "Included"],
  ["not_included", "Not included"],
  ["client_tasks", "The client's tasks"],
  ["steps", "Steps"],
  ["handover", "Handover"],
];
const lines = (text: string) =>
  text
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);

/** `children` is the switch back to the project templates. It's hidden while editing, so it can't lose changes. */
export default function StartingPoints({ children }: { children: ReactNode }) {
  const list = useLoad<StartingPoint[]>("/api/admin/starting-points");
  const [editing, setEditing] = useState<StartingPoint | null>(null);
  const [last, setLast] = useState(""); // the one edited last, so its button gets the focus back
  const points = list.data ?? [];

  if (editing)
    return (
      <EditPoint
        p={editing}
        onClose={() => setEditing(null)}
        onSaved={(p) => {
          list.set((ps) => ps && ps.map((x) => (x.key === p.key ? p : x)));
          setEditing(null);
        }}
      />
    );

  return (
    <>
      {children}
      <p className="ad-small ad-muted" style={{ margin: 0 }}>
        This doesn&apos;t change the website yet. Changes are used the next time you add the service. Existing work stays the same.
      </p>
      <Err>{list.err}</Err>
      {list.loading && !points.length && <div className="ad-empty">Loading…</div>}
      {[...new Set(points.map((p) => p.group))].map((group) => (
        <section key={group} className="sp-group" aria-label={group}>
          <h2>{group}</h2>
          {points
            .filter((p) => p.group === group)
            .map((p) => {
              const [, status, tone] = STATUSES.find(([k]) => k === p.status)!;
              return (
                <div key={p.key} className="sp-row">
                  <span>
                    <b>{p.name_en}</b>
                    <small>
                      {p.name_sq} · Version {p.version}
                    </small>
                  </span>
                  <Pill tone={tone}>{status}</Pill>
                  <button
                    type="button"
                    className="ad-btn sm sec"
                    aria-label={`Edit ${p.name_en}`}
                    autoFocus={p.key === last}
                    onClick={() => {
                      setLast(p.key);
                      setEditing(p);
                    }}
                  >
                    Edit
                  </button>
                </div>
              );
            })}
        </section>
      ))}
    </>
  );
}

function EditPoint({ p, onClose, onSaved }: { p: StartingPoint; onClose: () => void; onSaved: (p: StartingPoint) => void }) {
  const act = useAction();
  const [start] = useState(() => ({
    name_en: p.name_en,
    name_sq: p.name_sq,
    status: p.status,
    price_type: p.price_type,
    first: p.content.first,
    lists: Object.fromEntries(LISTS.map(([k]) => [k, p.content[k].join("\n")])) as Record<TextList, string>,
    drafts: p.content.drafts,
    delivery: p.delivery,
  }));
  const [f, setF] = useState(start);
  const setDelivery = (d: Partial<Delivery>) => setF({ ...f, delivery: { ...f.delivery, ...d } });
  const setDraft = (i: number, d: Partial<(typeof f.drafts)[number]>) => setF({ ...f, drafts: f.drafts.map((x, j) => (j === i ? { ...x, ...d } : x)) });
  const tick = (key: keyof Delivery["confirmed"], label: string) => (
    <label className="ad-check">
      <input type="checkbox" checked={f.delivery.confirmed[key]} onChange={(e) => setDelivery({ confirmed: { ...f.delivery.confirmed, [key]: e.target.checked } })} />
      {label}
    </label>
  );

  return (
    <form
      className="ad-form sp-edit"
      aria-label={`Edit ${p.name_en}`}
      onSubmit={async (e) => {
        e.preventDefault();
        const { lists, first, drafts, ...rest } = f;
        const content = { first, ...Object.fromEntries(LISTS.map(([k]) => [k, lines(lists[k])])), drafts };
        const r = await act.run(() => adminApi<StartingPoint>(`/api/admin/starting-points/${p.key}`, { method: "PUT", body: { ...rest, content } }));
        if (r) onSaved(r);
      }}
    >
      <h2>{p.name_en}</h2>
      <p className="ad-small ad-muted">This doesn&apos;t change the website yet. Existing work stays the same.</p>
      <div className="ad-grid2">
        <Field label="Name in English">
          <input className="ad-input" autoFocus required maxLength={80} value={f.name_en} onChange={(e) => setF({ ...f, name_en: e.target.value })} />
        </Field>
        <Field label="Name in Albanian">
          <input className="ad-input" required maxLength={80} value={f.name_sq} onChange={(e) => setF({ ...f, name_sq: e.target.value })} />
        </Field>
      </div>
      <Field label="Status">
        <select className="ad-input" value={f.status} onChange={(e) => setF({ ...f, status: e.target.value as Status })}>
          {STATUSES.map(([k, n]) => (
            <option key={k} value={k}>
              {n}
            </option>
          ))}
        </select>
      </Field>

      <h3>Before you choose “Available now”</h3>
      <p className="ad-small ad-muted">Fill in each detail, check it, then tick it. Samples must say KONCEPT and use made-up names and data.</p>
      <div className="sp-check">
        <Field label="Delivery checklist">
          <textarea className="ad-input" maxLength={2000} value={f.delivery.checklist} onChange={(e) => setDelivery({ checklist: e.target.value })} />
        </Field>
        {tick("checklist", "The checklist is complete")}
      </div>
      <div className="sp-check">
        <Field label="Sample link">
          <input className="ad-input" type="url" maxLength={300} placeholder="https://" value={f.delivery.sample_url} onChange={(e) => setDelivery({ sample_url: e.target.value })} />
        </Field>
        {tick("sample", "I've tested the sample")}
      </div>
      <div className="sp-check">
        <Field label="Known limits">
          <textarea className="ad-input" maxLength={2000} value={f.delivery.limits} onChange={(e) => setDelivery({ limits: e.target.value })} />
        </Field>
        {tick("limits", "The limits are right")}
      </div>
      <div className="sp-check">
        <Field label="Price type">
          <select className="ad-input" value={f.price_type} onChange={(e) => setF({ ...f, price_type: e.target.value as PriceType })}>
            {PRICE_TYPES.map(([k, n]) => (
              <option key={k} value={k}>
                {n}
              </option>
            ))}
          </select>
        </Field>
        {tick("price", "I've checked the price")}
      </div>

      <h3>Two first questions</h3>
      <p className="ad-small ad-muted">“Copy first message” copies these in the client&apos;s language.</p>
      {LANGS.map(([lang, language]) => (
        <div key={lang} className="ad-grid2">
          {f.first[lang].map((q, i) => (
            <Field key={i} label={`${language}, question ${i + 1}`}>
              <input
                className="ad-input"
                required
                maxLength={400}
                value={q}
                onChange={(e) => setF({ ...f, first: { ...f.first, [lang]: f.first[lang].map((x, j) => (j === i ? e.target.value : x)) } })}
              />
            </Field>
          ))}
        </div>
      ))}

      <h3>Lists</h3>
      <p className="ad-small ad-muted">Write one item per line. Each list can have up to 30 items, with up to 400 characters each.</p>
      {LISTS.map(([key, label]) => (
        <Field key={key} label={label}>
          <textarea className="ad-input sp-lines" required value={f.lists[key]} onChange={(e) => setF({ ...f, lists: { ...f.lists, [key]: e.target.value } })} />
        </Field>
      ))}

      <h3>Message drafts in Albanian</h3>
      <p className="ad-small ad-muted">Never ask for passwords or promise when you&apos;ll reply.</p>
      {f.drafts.map((d, i) => (
        <div key={i} className="sp-draft">
          <Field label={`Draft ${i + 1} title`}>
            <input className="ad-input" required maxLength={80} value={d.title} onChange={(e) => setDraft(i, { title: e.target.value })} />
          </Field>
          <Field label={`Draft ${i + 1} text`}>
            <textarea className="ad-input sp-lines" required maxLength={2000} value={d.text} onChange={(e) => setDraft(i, { text: e.target.value })} />
          </Field>
        </div>
      ))}

      <Err>{act.err}</Err>
      <div className="ad-actions">
        <button type="submit" className="ad-btn" disabled={act.busy}>
          {act.busy ? "Saving…" : "Save starting point"}
        </button>
        <button
          type="button"
          className="ad-btn sec"
          disabled={act.busy}
          onClick={() => {
            if (JSON.stringify(f) === JSON.stringify(start) || window.confirm("Leave without saving your changes?")) onClose();
          }}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
