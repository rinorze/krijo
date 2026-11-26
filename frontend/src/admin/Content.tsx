"use client";
// Content: edit the Albanian headline, intro, button and Google text of each public page.
// Saved text is a draft; Publish puts it live. Empty fields fall back to the built-in copy (content/defaults.ts).
import { useRouter } from "next/navigation";
import { useState } from "react";
import { adminApi } from "@/components/AdminProvider";
import { Err, Field, Head, Pill, Shell, useAction, useLoad, useQueryParam } from "@/components/admin/ui";
import { DEFAULTS, PAGES, type Field as F, type PageCopy, type PageId } from "@/content/defaults";
import { ago } from "@/lib/fmt";

type Cell = { draft: string; published: string };
type Data = { pages: Record<string, Record<string, Partial<Record<F, Cell>>>>; dirty: string[]; published_at: Record<string, string | null>; revalidated?: boolean };

const LANG = "sq";
const FIELDS: { f: F; label: string; hint: string; max: number; rows: number }[] = [
  { f: "h", label: "Headline", hint: "Text after | shows on a second, grey line.", max: 200, rows: 2 },
  { f: "sub", label: "Intro", hint: "One or two sentences under the headline.", max: 600, rows: 4 },
  { f: "cta", label: "Main button", hint: "Leave empty on pages without a button.", max: 60, rows: 1 },
  { f: "seoT", label: "Google title", hint: "About 60 characters show in search results.", max: 120, rows: 1 },
  { f: "seoD", label: "Google description", hint: "About 155 characters show in search results.", max: 320, rows: 3 },
];
const KEYS = FIELDS.map((x) => x.f);

/** What the editor starts from: the saved draft if there is one, otherwise the built-in copy. */
function start(row: Partial<Record<F, Cell>> | undefined, page: PageId): PageCopy {
  return Object.fromEntries(KEYS.map((k) => [k, row?.[k]?.draft?.trim() ? row[k]!.draft : DEFAULTS[page][k]])) as PageCopy;
}

export default function Content() {
  const router = useRouter();
  const q = useQueryParam("page");
  const { data, err, set } = useLoad<Data>("/api/admin/content");
  const page = (PAGES.find((p) => p.id === q)?.id ?? "home") as PageId;
  const row = data?.pages[page]?.[LANG];

  return (
    <Shell current="content">
      <Head title="Content" sub="Change the main text of each page without touching code. Save as a draft, then publish when it reads right." />
      <Err>{err}</Err>
      {!data && !err && <div className="ad-empty">Loading…</div>}
      {data && (
        <div className="st-wrap">
          <nav className="st-nav ct-nav" aria-label="Pages">
            {PAGES.map((p) => (
              <button key={p.id} type="button" className={p.id === page ? "on" : ""} aria-current={p.id === page} onClick={() => router.replace(`/admin/content?page=${p.id}`, { scroll: false })}>
                {p.name}
                {data.dirty.includes(p.id) && <i title="Unpublished changes" aria-label="Unpublished changes" />}
              </button>
            ))}
          </nav>
          <Editor key={page + JSON.stringify(row ?? {})} page={page} row={row} data={data} onData={set} />
        </div>
      )}
    </Shell>
  );
}

function Editor({ page, row, data, onData }: { page: PageId; row: Partial<Record<F, Cell>> | undefined; data: Data; onData: (d: Data) => void }) {
  const act = useAction();
  const [v, setV] = useState<PageCopy>(() => start(row, page));
  const meta = PAGES.find((p) => p.id === page)!;
  const saved = start(row, page);
  const unsaved = KEYS.some((k) => v[k] !== saved[k]);
  const draft = data.dirty.includes(page);
  const changedFromBuiltIn = KEYS.some((k) => (row?.[k]?.published ?? "").trim() && row![k]!.published !== DEFAULTS[page][k]);
  const when = data.published_at[page];

  // Text equal to the built-in copy is stored empty, so later code changes to the defaults still show.
  const body = () => ({ fields: Object.fromEntries(KEYS.map((k) => [k, v[k].trim() === DEFAULTS[page][k] ? "" : v[k].trim()])) });

  const save = async () => {
    const d = await act.run(() => adminApi<Data>(`/api/admin/content/${page}/${LANG}`, { method: "PUT", body: body() }), "Draft saved");
    if (d) onData(d);
  };
  const publish = async () => {
    if (unsaved) {
      const d = await act.run(() => adminApi<Data>(`/api/admin/content/${page}/${LANG}`, { method: "PUT", body: body() }));
      if (!d) return;
    }
    const d = await act.run(() => adminApi<Data>(`/api/admin/content/${page}/publish`, { method: "POST" }));
    if (d) {
      onData(d);
      act.flash(d.revalidated === false ? "Published. The live page updates within a few minutes." : "Published. The page is live.");
    }
  };
  const discard = async () => {
    if (!window.confirm("Throw away the draft and go back to what is live?")) return;
    const d = await act.run(() => adminApi<Data>(`/api/admin/content/${page}/discard`, { method: "POST" }), "Draft discarded");
    if (d) onData(d);
  };

  const title = v.seoT.trim() || DEFAULTS[page].seoT;
  const desc = v.seoD.trim() || DEFAULTS[page].seoD;

  return (
    <div className="st-col">
      <section className="ad-card pad st-block">
        <div className="st-h">
          <div>
            <h2>{meta.name}</h2>
            <p>
              <a href={meta.path} target="_blank" rel="noopener noreferrer">
                krijo.studio{meta.path === "/" ? "" : meta.path}
              </a>
              {" · "}
              {when ? `last published ${ago(when)}` : changedFromBuiltIn ? "published" : "showing the built-in text"}
            </p>
          </div>
          {unsaved ? <Pill tone="amber">Not saved</Pill> : draft ? <Pill tone="blue">Draft</Pill> : <Pill tone="green">Live</Pill>}
        </div>
        <form
          className="ad-form"
          onSubmit={(e) => {
            e.preventDefault();
            void save();
          }}
        >
          {FIELDS.map(({ f, label, hint, max, rows }) => {
            const live = row?.[f]?.published?.trim() ? row[f]!.published : DEFAULTS[page][f];
            return (
              <Field key={f} label={label} hint={`${hint} ${v[f].length}/${max}`}>
                {rows > 1 ? (
                  <textarea
                    className="ad-input"
                    rows={rows}
                    maxLength={max}
                    value={v[f]}
                    onChange={(e) => setV({ ...v, [f]: e.target.value })}
                    aria-describedby={v[f] !== live ? `live-${f}` : undefined}
                  />
                ) : (
                  <input
                    className="ad-input"
                    maxLength={max}
                    value={v[f]}
                    onChange={(e) => setV({ ...v, [f]: e.target.value })}
                    aria-describedby={v[f] !== live ? `live-${f}` : undefined}
                  />
                )}
                {v[f] !== live && (
                  <small id={`live-${f}`} className="ct-live">
                    Live now: {live || "(empty)"}
                  </small>
                )}
              </Field>
            );
          })}

          <div className="ct-serp" aria-label="How it can look on Google">
            <small>krijo.studio{meta.path === "/" ? "" : ` › ${meta.path.slice(1).replace(/\//g, " › ")}`}</small>
            <b>{title.length > 62 ? title.slice(0, 60) + "…" : title}</b>
            <span>{desc.length > 158 ? desc.slice(0, 155) + "…" : desc}</span>
          </div>

          <Err>{act.err}</Err>
          <div className="ad-actions">
            <button type="button" className="ad-btn sm" disabled={act.busy || (!unsaved && !draft)} onClick={() => void publish()}>
              Publish
            </button>
            <button type="submit" className="ad-btn sm sec" disabled={act.busy || !unsaved}>
              Save draft
            </button>
            {unsaved && (
              <button type="button" className="ad-btn sm ghost" onClick={() => setV(saved)}>
                Undo changes
              </button>
            )}
            {draft && !unsaved && (
              <button type="button" className="ad-btn sm ghost danger" onClick={() => void discard()}>
                Discard draft
              </button>
            )}
          </div>
        </form>
      </section>
      <p className="ad-muted" style={{ margin: 0 }}>
        The public site is in Albanian. English and Macedonian versions are not live yet, so they are not edited here.
      </p>
      {act.Toast}
    </div>
  );
}
