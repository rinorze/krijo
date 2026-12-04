"use client";
// The work for one lead or client: its services, each with a saved starting point, and the client papers checklist.
// "Copy" only copies text. Nothing here sends anything to a client.
import { useRef, useState } from "react";
import { adminApi } from "@/components/AdminProvider";
import { Err, Field, Pill, useAction, useLoad, type Tone } from "@/components/admin/ui";
import { date, eur } from "@/lib/fmt";
import { PRICE_TYPES, type PriceType, type StartingPoint, type StartingPointContent } from "./types";

type Owner = { lead_id: number } | { client_id: number };
type Lang = "sq" | "en" | "de";
type ServiceStatus = "gathering" | "checking" | "ready" | "stopped";
type PaperStatus = "not_sent" | "sent" | "waiting" | "done";
type Service = {
  id: number;
  key: string;
  name_en: string;
  content: StartingPointContent;
  answers: Record<string, string>;
  ticks: string[];
  price_type: PriceType;
  price_eur: number | null;
  status: ServiceStatus;
};
type Paper = {
  id: number;
  name: string;
  stage: "before" | "during" | "end";
  locked: boolean;
  status: PaperStatus;
  dates: Partial<Record<PaperStatus, string>>;
  has_en: boolean;
};
type PaperText = { text: string; lang: "sq" | "en"; left: string[]; draft: boolean };
type CopyPaper = (id: number, lang: PaperText["lang"]) => Promise<PaperText | null>;
type Job = { id: number; ref: string; services: Service[]; papers: Paper[] };
type Save = (body: Record<string, unknown>) => Promise<void>;

const STATUSES: [ServiceStatus, string, Tone][] = [
  ["gathering", "Gathering info", "blue"],
  ["checking", "Checking", "amber"],
  ["ready", "Ready", "green"],
  ["stopped", "Stopped", ""],
];
const PAPER_STATUSES: [PaperStatus, string][] = [
  ["not_sent", "Not sent"],
  ["sent", "Sent"],
  ["waiting", "Waiting for client"],
  ["done", "Done"],
];
const STAGES: [Paper["stage"], string][] = [
  ["before", "Before work starts"],
  ["during", "During the work"],
  ["end", "At the end"],
];
const TICKS = [
  ["access", "Access"],
  ["checks", "Checks before the price"],
  ["steps", "Steps"],
  ["handover", "Handover"],
] as const;
const LISTS = [
  ["included", "Included"],
  ["not_included", "Not included"],
  ["client_tasks", "The client's tasks"],
] as const;

/** An empty price stays empty. eur() would show it as €0. */
const priceText = (s: Service) => (s.price_eur === null ? "Price not set" : (s.price_type === "from" ? "From " : "") + eur(s.price_eur));

/** Shows a new value while it saves. If the save fails, the saved value comes back and the reason stays next to it. */
function useSaving<T>(saved: T, save: (value: T) => Promise<void>) {
  const [next, setNext] = useState<{ value: T } | null>(null);
  const [err, setErr] = useState("");
  const change = async (value: T) => {
    const mine = { value };
    setNext(mine);
    setErr("");
    try {
      await save(value);
    } catch (e) {
      setErr("Not saved. " + (e instanceof Error ? e.message : "Try again."));
    }
    setNext((n) => (n === mine ? null : n));
  };
  return { value: next ? next.value : saved, change, err };
}

export default function Jobs({ owner, language }: { owner: Owner; language: Lang }) {
  const list = useLoad<Job[]>("/api/admin/jobs?" + ("lead_id" in owner ? `lead_id=${owner.lead_id}` : `client_id=${owner.client_id}`));
  const act = useAction();
  const [adding, setAdding] = useState(false);
  const addButton = useRef<HTMLButtonElement>(null);
  const last = useRef<Promise<unknown>>(Promise.resolve());
  const jobs = list.data ?? [];

  // One save at a time: each reply is the whole service, so an older reply must never arrive after a newer one.
  const inOrder = <R,>(fn: () => Promise<R>): Promise<R> => {
    const run = last.current.then(fn);
    last.current = run.catch(() => {});
    return run;
  };
  const saveService = (id: number, body: Record<string, unknown>) =>
    inOrder(async () => {
      const s = await adminApi<Service>(`/api/admin/job-services/${id}`, { method: "PATCH", body });
      list.set((js) => js && js.map((j) => ({ ...j, services: j.services.map((x) => (x.id === id ? s : x)) })));
    });
  const savePaper = (id: number, body: Record<string, unknown>) =>
    inOrder(async () => {
      const p = await adminApi<Paper>(`/api/admin/job-papers/${id}`, { method: "PATCH", body });
      list.set((js) => js && js.map((j) => ({ ...j, papers: j.papers.map((x) => (x.id === id ? p : x)) })));
    });
  const copy = async (text: string) => {
    act.setErr("");
    try {
      await navigator.clipboard.writeText(text);
      act.flash("Copied. Nothing was sent.");
    } catch {
      act.setErr("Couldn't copy. Allow copying in your browser, then try again.");
    }
  };
  const copyPaper: CopyPaper = async (id, lang) => {
    act.setErr("");
    try {
      const r = await adminApi<PaperText>(`/api/admin/job-papers/${id}/text?lang=${lang}`);
      await navigator.clipboard.writeText(r.text);
      act.flash("Copied. Nothing was sent.");
      return r;
    } catch (e) {
      act.setErr("Couldn't copy. " + (e instanceof Error ? e.message : "Try again."));
      return null;
    }
  };
  const closeAdd = () => {
    setAdding(false);
    addButton.current?.focus();
  };

  return (
    <section className="ad-sep jb" aria-label="Starting points">
      <div className="jb-row">
        <h3>Starting points</h3>
        <button ref={addButton} type="button" className="ad-btn sm ghost" aria-expanded={adding} disabled={!list.data} onClick={() => setAdding(!adding)}>
          + Add service
        </button>
      </div>
      <Err>{list.err || act.err}</Err>
      {adding && (
        <AddServices
          owner={owner}
          jobs={jobs}
          inOrder={inOrder}
          onClose={closeAdd}
          onAdded={(job) => {
            list.set((js) => (js?.some((j) => j.id === job.id) ? js.map((j) => (j.id === job.id ? job : j)) : [...(js ?? []), job]));
            act.flash("Added");
            closeAdd();
          }}
        />
      )}
      {!list.err && !jobs.length && !adding && (
        <span className="ad-small ad-muted">{list.loading ? "Loading…" : "No work yet. Add a service to get its questions, checks and papers."}</span>
      )}
      {jobs.map((j) => (
        <div key={j.id} className="jb-job">
          <b className="jb-ref">{j.ref}</b>
          {j.services.map((s) => (
            <ServiceWork key={s.id} s={s} language={language} save={(body) => saveService(s.id, body)} copy={copy} />
          ))}
          <Papers job={j} save={savePaper} copy={copyPaper} />
        </div>
      ))}
      {act.Toast}
    </section>
  );
}

function AddServices({
  owner,
  jobs,
  inOrder,
  onClose,
  onAdded,
}: {
  owner: Owner;
  jobs: Job[];
  inOrder: <R>(fn: () => Promise<R>) => Promise<R>;
  onClose: () => void;
  onAdded: (job: Job) => void;
}) {
  const points = useLoad<StartingPoint[]>("/api/admin/starting-points");
  const act = useAction();
  const [keys, setKeys] = useState<string[]>([]);
  const [jobId, setJobId] = useState(String(jobs.at(-1)?.id ?? ""));
  const [duplicates, setDuplicates] = useState<string[]>([]);

  const add = async (allow_duplicate: boolean) => {
    const body = { ...owner, keys, allow_duplicate, ...(jobId && { job_id: Number(jobId) }) };
    const r = await act.run(() => inOrder(() => adminApi<{ job: Job | null; duplicates: string[] }>("/api/admin/jobs", { body })));
    if (r?.job) onAdded(r.job);
    else if (r) setDuplicates(r.duplicates);
  };

  return (
    <form
      className="ad-form"
      onSubmit={(e) => {
        e.preventDefault();
        add(false);
      }}
    >
      <fieldset className="jb-list jb-pick" disabled={act.busy}>
        <legend>Services</legend>
        {points.data
          ?.filter((p) => p.status !== "off")
          .map((p) => (
            <label key={p.key} className="ad-check">
              <input
                type="checkbox"
                checked={keys.includes(p.key)}
                onChange={(e) => {
                  setKeys(e.target.checked ? [...keys, p.key] : keys.filter((k) => k !== p.key));
                  setDuplicates([]);
                }}
              />
              {p.name_en}
            </label>
          ))}
        {points.loading && <span className="ad-small ad-muted">Loading…</span>}
      </fieldset>
      {jobs.length > 0 && (
        <Field label="Add to">
          <select className="ad-input" value={jobId} onChange={(e) => setJobId(e.target.value)}>
            {jobs.map((j) => (
              <option key={j.id} value={j.id}>
                {j.ref}
              </option>
            ))}
            <option value="">A new job with its own reference</option>
          </select>
        </Field>
      )}
      <Err>{points.err || act.err}</Err>
      {duplicates.length > 0 && (
        <p role="status" style={{ margin: 0, fontSize: 14, lineHeight: 1.5 }}>
          Already added: {duplicates.join(", ")}. Nothing new has been added yet. Do you want to add {duplicates.length === 1 ? "it" : "them"} again?
        </p>
      )}
      <div className="ad-actions">
        {duplicates.length > 0 ? (
          <button type="button" className="ad-btn sm" disabled={act.busy} onClick={() => add(true)}>
            Add again
          </button>
        ) : (
          <button type="submit" className="ad-btn sm" disabled={act.busy || !keys.length}>
            {keys.length ? `Add ${keys.length} ${keys.length === 1 ? "service" : "services"}` : "Choose a service"}
          </button>
        )}
        <button type="button" className="ad-btn sm sec" onClick={onClose}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function ServiceWork({ s, language, save, copy }: { s: Service; language: Lang; save: Save; copy: (text: string) => void }) {
  const c = s.content;
  const questions = [...c.first.sq.map((q, i) => [`first:${i}`, q]), ...c.questions.map((q, i) => [`questions:${i}`, q])];
  const answered = questions.filter(([k]) => s.answers[k]).length;
  const ticked = (part: string) => s.ticks.filter((k) => k.startsWith(part + ":")).length;
  const status = useSaving(s.status, (v) => save({ status: v }));
  const priceType = useSaving(s.price_type, (v) => save({ price_type: v }));
  const [, statusName, tone] = STATUSES.find(([k]) => k === status.value)!;

  return (
    <div className="jb-service" role="group" aria-label={s.name_en}>
      <div className="jb-row">
        <b>{s.name_en}</b>
        <Pill tone={tone}>{statusName}</Pill>
      </div>
      <span className="ad-small ad-muted">
        {priceText(s)} · Questions {answered}/{questions.length} · Access {ticked("access")}/{c.access.length} · Checks {ticked("checks")}/{c.checks.length}
      </span>
      <button type="button" className="ad-btn sm sec" onClick={() => copy(c.first[language].join("\n"))}>
        Copy first message
      </button>
      <details>
        <summary>Questions, checks and price</summary>
        <div className="jb-body">
          <div className="ad-grid2">
            <div>
              <Field label="Status">
                <select className="ad-input" value={status.value} onChange={(e) => status.change(e.target.value as ServiceStatus)}>
                  {STATUSES.map(([k, n]) => (
                    <option key={k} value={k}>
                      {n}
                    </option>
                  ))}
                </select>
              </Field>
              <Err>{status.err}</Err>
            </div>
            <div>
              <Field label="Price type">
                <select className="ad-input" value={priceType.value} onChange={(e) => priceType.change(e.target.value as PriceType)}>
                  {PRICE_TYPES.map(([k, n]) => (
                    <option key={k} value={k}>
                      {n}
                    </option>
                  ))}
                </select>
              </Field>
              <Err>{priceType.err}</Err>
            </div>
          </div>
          <Price s={s} save={save} />

          <h4>Questions</h4>
          {questions.map(([k, q]) => (
            <Answer key={k} label={q} saved={s.answers[k] ?? ""} save={(text) => save({ answer: { key: k, text } })} />
          ))}
          {TICKS.map(([part, title]) => (
            <fieldset key={part} className="jb-list">
              <legend>{title}</legend>
              {c[part].map((text, i) => (
                <Tick key={i} label={text} saved={s.ticks.includes(`${part}:${i}`)} save={(done) => save({ tick: { key: `${part}:${i}`, done } })} />
              ))}
            </fieldset>
          ))}
          {LISTS.map(([part, title]) => (
            <div key={part}>
              <h4>{title}</h4>
              <ul>
                {c[part].map((text, i) => (
                  <li key={i}>{text}</li>
                ))}
              </ul>
            </div>
          ))}
          <div>
            <h4>Message drafts</h4>
            <p className="ad-small ad-muted">Albanian only. Fill in the [brackets] and check the text before you send it.</p>
          </div>
          {c.drafts.map((d, i) => (
            <div key={i} className="jb-row">
              <span>{d.title}</span>
              <button type="button" className="ad-btn sm sec" aria-label={`Copy ${d.title}`} onClick={() => copy(d.text)}>
                Copy
              </button>
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}

function Price({ s, save }: { s: Service; save: Save }) {
  // A text box, because a number box reports a half-typed number as empty, and that would clear the saved price.
  const price = useSaving(s.price_eur === null ? "" : String(s.price_eur), async (v) => {
    if (v && !/^[1-9]\d{0,6}$/.test(v)) throw new Error("Use a whole number from 1 up, or leave it empty.");
    await save({ price_eur: v ? Number(v) : null });
  });
  const box = useDraft(price);
  return (
    <>
      <Field label="Price (€)" hint="Leave it empty until you've agreed the price. Monthly plans are added separately.">
        <input className="ad-input" inputMode="numeric" maxLength={9} placeholder="Not set" {...box} />
      </Field>
      <Err>{price.err}</Err>
    </>
  );
}

function Answer({ label, saved, save }: { label: string; saved: string; save: (text: string) => Promise<void> }) {
  const answer = useSaving(saved, save);
  const box = useDraft(answer);
  return (
    <>
      <Field label={label}>
        <textarea className="ad-input jb-answer" maxLength={4000} {...box} />
      </Field>
      <Err>{answer.err}</Err>
    </>
  );
}

/** Keeps what's being typed, and saves it when you leave the box. */
function useDraft({ value, change }: { value: string; change: (v: string) => void }) {
  const [text, setText] = useState<string | null>(null);
  return {
    value: text ?? value,
    onChange: (e: { target: { value: string } }) => setText(e.target.value),
    onBlur: () => {
      if (text !== null && text.trim() !== value) change(text.trim());
      setText(null);
    },
  };
}

function Tick({ label, saved, save }: { label: string; saved: boolean; save: (done: boolean) => Promise<void> }) {
  const tick = useSaving(saved, save);
  return (
    <>
      <label className="ad-check">
        <input type="checkbox" checked={tick.value} onChange={(e) => tick.change(e.target.checked)} />
        {label}
      </label>
      <Err>{tick.err}</Err>
    </>
  );
}

function Papers({ job, save, copy }: { job: Job; save: (id: number, body: Record<string, unknown>) => Promise<void>; copy: CopyPaper }) {
  return (
    <details className="jb-papers">
      <summary>
        Papers {job.papers.filter((p) => p.status === "done").length}/{job.papers.length}
      </summary>
      <div className="jb-body">
        <p className="ad-small ad-muted">This only tracks where each paper is. Changing a status doesn&apos;t send anything. &ldquo;Copy text&rdquo; fills in the
          name, reference and services; fill in the other brackets yourself. &ldquo;Print&rdquo; opens the paper as a page to save as PDF.</p>
        {STAGES.map(([stage, title]) => (
          <div key={stage} className="jb-stage">
            <h4>{title}</h4>
            {job.papers
              .filter((p) => p.stage === stage)
              .map((p) => (
                <PaperRow key={p.id} p={p} save={(status) => save(p.id, { status })} copy={(lang) => copy(p.id, lang)} />
              ))}
          </div>
        ))}
      </div>
    </details>
  );
}

function PaperRow({
  p,
  save,
  copy,
}: {
  p: Paper;
  save: (status: PaperStatus) => Promise<void>;
  copy: (lang: PaperText["lang"]) => Promise<PaperText | null>;
}) {
  const status = useSaving(p.status, save);
  const [copied, setCopied] = useState<PaperText | null>(null);
  const day = p.dates[p.status];
  const copyIn = async (lang: PaperText["lang"]) => setCopied(await copy(lang));
  return (
    <div>
      <div className="jb-paper">
        <span>
          {p.name}
          {p.locked && <small>Locked until the lawyer approves it</small>}
          {day && <small>{date(day)}</small>}
        </span>
        {!p.locked && (
          <span className="jb-copy">
            <button type="button" className="ad-btn sm ghost" onClick={() => void copyIn("sq")}>
              Copy text
            </button>
            {p.has_en && (
              <button type="button" className="ad-btn sm ghost" aria-label={`Copy ${p.name} in English`} onClick={() => void copyIn("en")}>
                English
              </button>
            )}
            <a className="ad-btn sm ghost" href={`/admin/papers/${p.id}`} target="_blank" rel="noopener" aria-label={`Print ${p.name}`}>
              Print
            </a>
          </span>
        )}
        {!p.locked && (
          <select className="ad-input" aria-label={`${p.name} status`} value={status.value} onChange={(e) => status.change(e.target.value as PaperStatus)}>
            {PAPER_STATUSES.map(([k, n]) => (
              <option key={k} value={k}>
                {n}
              </option>
            ))}
          </select>
        )}
      </div>
      {copied && (
        <p className="ad-small ad-muted" role="status">
          Copied {copied.lang === "en" ? "in English" : "in Albanian"}.{" "}
          {copied.left.length ? `Fill in before sending: ${copied.left.join(", ")}` : "No brackets left to fill in."}
          {copied.draft && " Draft: a lawyer checks it before it is used with a real client."}
        </p>
      )}
      <Err>{status.err}</Err>
    </div>
  );
}
