"use client";
// Brand kit: the studio's documents, logo and social images, email signature and ready-to-paste profile texts.
import { useState } from "react";
import { adminApi } from "@/components/AdminProvider";
import { Err, Head, Shell, useAction, useLoad } from "@/components/admin/ui";
import { isPlaceholder } from "@/lib/sq";
import { DOCS, LOGO_FILES, PLATFORMS, SOCIAL_FILES, signatureHtml, signatureText, type BrandFile } from "./kitData";
import type { Reply, ReplyLibrary } from "./replyTypes";

type Site = { business: { whatsapp?: string } };

/** Copies plain text, or rich HTML with a plain-text fallback, and says so for two seconds. */
function CopyButton({ text, html, label = "Copy" }: { text: string; html?: string; label?: string }) {
  const [state, setState] = useState<"" | "done" | "fail">("");
  const copy = async () => {
    try {
      if (html && typeof ClipboardItem !== "undefined") {
        await navigator.clipboard.write([
          new ClipboardItem({ "text/html": new Blob([html], { type: "text/html" }), "text/plain": new Blob([text], { type: "text/plain" }) }),
        ]);
      } else {
        await navigator.clipboard.writeText(text);
      }
      setState("done");
    } catch {
      setState("fail");
    }
    setTimeout(() => setState(""), 2000);
  };
  return (
    <button type="button" className="ad-btn sm sec" onClick={copy} aria-live="polite">
      {state === "done" ? "Copied" : state === "fail" ? "Couldn't copy" : label}
    </button>
  );
}

function Files({ title, files }: { title: string; files: BrandFile[] }) {
  return (
    <section className="bk-sec">
      <h2>{title}</h2>
      <div className="bk-files">
        {files.map((f) => {
          const href = "/brand/" + f.file;
          return (
            <a key={f.file} href={href} download className="bk-file">
              <span className="bk-thumb">
                {/* eslint-disable-next-line @next/next/no-img-element -- static brand files shown at their own aspect ratio */}
                <img src={href} alt="" loading="lazy" />
              </span>
              <span className="bk-cap">
                <b>{f.name}</b>
                <span className="ad-small ad-muted">
                  {f.size === "SVG" ? "SVG" : f.size + " · PNG"} · Download
                </span>
              </span>
            </a>
          );
        })}
      </div>
    </section>
  );
}

/** DASH-025: the A to E replies from emails-sq.md. Edit one to change it everywhere in the admin; Reset brings back the document's text. */
function SavedReplies() {
  const lib = useLoad<ReplyLibrary>("/api/admin/replies");
  const act = useAction();
  const [group, setGroup] = useState("B");
  const [edit, setEdit] = useState<{ id: string; text: string } | null>(null);
  const g = lib.data?.groups.find((x) => x.key === group);
  const run = async (r: Reply, method: "PUT" | "DELETE", ok: string) => {
    const res = await act.run(() => adminApi<ReplyLibrary>(`/api/admin/replies/${r.id}`, method === "PUT" ? { method, body: { text: edit?.text ?? "" } } : { method }), ok);
    if (res) {
      lib.set(res);
      setEdit(null);
    }
  };
  return (
    <section className="bk-sec" aria-label="Saved replies">
      <h2>Saved replies</h2>
      <Err>{lib.err}</Err>
      {lib.data && (
        <>
          <div className="ad-seg" role="group" aria-label="Group">
            {lib.data.groups.map((x) => (
              <button key={x.key} type="button" aria-pressed={x.key === group} onClick={() => setGroup(x.key)}>
                {x.key}
              </button>
            ))}
          </div>
          {g && <p className="bk-group">{g.title}</p>}
          <div className="bk-texts">
            {g?.items.map((r) => (
              <div key={r.id} className="ad-card pad bk-text">
                <div className="bk-text-head">
                  <b>
                    {r.id}. {r.title}
                    {r.edited && <span className="ad-small ad-muted"> · edited</span>}
                  </b>
                  <CopyButton text={r.text} />
                </div>
                {r.when && <p className="ad-small ad-muted" style={{ margin: 0 }}>{r.when}</p>}
                {edit?.id === r.id ? (
                  <form
                    className="ad-form"
                    onSubmit={(e) => {
                      e.preventDefault();
                      run(r, "PUT", "Reply saved");
                    }}
                  >
                    <textarea className="ad-input" maxLength={4000} aria-label={`Text of ${r.id}`} value={edit.text} onChange={(e) => setEdit({ id: r.id, text: e.target.value })} />
                    <Err>{act.err}</Err>
                    <div className="ad-actions">
                      <button type="submit" className="ad-btn sm" disabled={act.busy || !edit.text.trim()}>
                        Save
                      </button>
                      <button type="button" className="ad-btn sm sec" onClick={() => setEdit(null)}>
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <pre>{r.text}</pre>
                    <div className="ad-actions">
                      <button type="button" className="ad-btn sm sec" onClick={() => setEdit({ id: r.id, text: r.text })}>
                        Edit
                      </button>
                      {r.edited && (
                        <button
                          type="button"
                          className="ad-btn sm sec"
                          disabled={act.busy}
                          onClick={() => window.confirm(`Bring back the text of ${r.id} from emails-sq.md?`) && run(r, "DELETE", "Reply reset")}
                        >
                          Reset
                        </button>
                      )}
                    </div>
                  </>
                )}
                {r.after && <p className="ad-small ad-muted" style={{ margin: 0 }}>After the answer: {r.after}</p>}
              </div>
            ))}
          </div>
          {lib.data.locked && (
            <p role="note" className="ad-warn" style={{ margin: 0 }}>
              {lib.data.locked.key}. {lib.data.locked.title}: {lib.data.locked.note}
            </p>
          )}
          <p className="ad-small ad-muted" style={{ margin: 0 }}>
            Fill the [brackets] before sending. Replies never name a time for our answer: the site says only &ldquo;në ditë pune&rdquo;.
          </p>
        </>
      )}
      {act.Toast}
    </section>
  );
}

export default function BrandKit() {
  const site = useLoad<Site>("/api/public/site");
  const raw = site.data?.business.whatsapp ?? "";
  const whatsapp = isPlaceholder(raw) ? "" : raw.trim();
  const [platform, setPlatform] = useState(PLATFORMS[0].id);
  const p = PLATFORMS.find((x) => x.id === platform) ?? PLATFORMS[0];

  return (
    <Shell current="brand">
      <Head title="Brand kit" sub="Your documents, logo files, social images, email signature and the texts for every profile, in one place." />

      <section className="bk-sec">
        <h2>Documents</h2>
        <div className="bk-docs">
          {DOCS.map((d) => (
            <a key={d.url} href={d.url} target="_blank" rel="noopener noreferrer" className="ad-card pad bk-doc">
              <b>{d.name} ↗</b>
              <span className="ad-small ad-muted">{d.note}</span>
            </a>
          ))}
        </div>
        <p className="ad-small ad-muted">
          Each opens in Claude, where you can edit it, share it and export it to Word or PDF. Make a copy per client and fill the [BRACKETS]. Have
          a lawyer or accountant in Kosovo read the agreement once before the first client.
        </p>
      </section>

      <section className="bk-sec">
        <h2>Email signature</h2>
        <div className="ad-card pad bk-sig">
          {/* Our own markup from signatureHtml(); the WhatsApp number in it is escaped. */}
          <div dangerouslySetInnerHTML={{ __html: signatureHtml(whatsapp, "/brand/logo/krijo-mark-96.png") }} />
          <div className="ad-actions">
            <CopyButton label="Copy signature" text={signatureText(whatsapp)} html={signatureHtml(whatsapp)} />
            <CopyButton label="Copy HTML" text={signatureHtml(whatsapp)} />
          </div>
        </div>
        <p className="ad-small ad-muted">
          In Gmail: Settings → General → Signature → Create new, then paste, and set it as the default for info@. The logo loads from krijo.studio, so in sent
          emails it shows once the site is live.{" "}
          {whatsapp ? "The WhatsApp line comes from Settings → Business." : "The WhatsApp line appears once you set the number in Settings → Business."}
        </p>
      </section>

      <section className="bk-sec">
        <h2>Profile texts</h2>
        <div className="ad-seg" role="group" aria-label="Platform">
          {PLATFORMS.map((x) => (
            <button key={x.id} type="button" aria-pressed={x.id === platform} onClick={() => setPlatform(x.id)}>
              {x.name}
            </button>
          ))}
        </div>
        {p.note && <p className="ad-small ad-muted">{p.note}</p>}
        <div className="bk-texts">
          {p.fields.map((f) => {
            const n = [...f.text].length;
            return (
              <div key={f.label} className="ad-card pad bk-text">
                <div className="bk-text-head">
                  <b>{f.label}</b>
                  {f.max && (
                    <span className={"ad-small " + (n > f.max ? "bk-over" : "ad-muted")}>
                      {n} / {f.max}
                    </span>
                  )}
                  <CopyButton text={f.text} />
                </div>
                <pre>{f.text}</pre>
              </div>
            );
          })}
        </div>
      </section>

      <SavedReplies />

      <Files title="Logo" files={LOGO_FILES} />
      <Files title="Social images" files={SOCIAL_FILES} />
      <p className="ad-small ad-muted">To change a text on an image, edit brand/build.py and run python brand/build.py.</p>

      <style>{`
        .bk-sec{display:flex;flex-direction:column;gap:12px;margin-bottom:36px}
        .bk-sec h2{margin:0;font-size:16px;font-weight:600;letter-spacing:-.01em}
        .bk-docs{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(240px,100%),1fr));gap:12px}
        .bk-doc{display:flex;flex-direction:column;gap:6px;text-decoration:none;color:#111318}
        .bk-doc:hover{border-color:#c9d3e6}
        .bk-doc b{color:#2458B3;font-weight:600}
        .bk-sig{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:16px}
        .bk-texts{display:flex;flex-direction:column;gap:12px}
        .bk-text{display:flex;flex-direction:column;gap:10px;min-width:0}
        .bk-text-head{display:flex;align-items:center;gap:12px}
        .bk-text-head b{flex:1;font-weight:600;font-size:14px}
        .bk-text pre{margin:0;white-space:pre-wrap;word-break:break-word;font:14px/1.55 inherit;font-family:inherit;color:#30353D;background:#FAFAFB;border-radius:8px;padding:12px 14px}
        .bk-over{color:#B3261E;font-weight:600}
        .bk-text textarea{min-height:120px}
        .bk-group{margin:8px 0 0;font-size:14px;font-weight:600}
        .bk-files{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(200px,100%),1fr));gap:12px}
        .bk-file{display:flex;flex-direction:column;gap:8px;text-decoration:none;color:#111318;min-width:0}
        .bk-thumb{aspect-ratio:4/3;border:1px solid #E6E8EC;border-radius:10px;background:#F4F5F7;display:flex;align-items:center;justify-content:center;padding:12px;overflow:hidden}
        .bk-file:hover .bk-thumb{border-color:#c9d3e6}
        .bk-thumb img{max-width:100%;max-height:100%;object-fit:contain;display:block}
        .bk-cap{display:flex;flex-direction:column;gap:2px;font-size:14px}
        .bk-cap b{font-weight:600}
      `}</style>
    </Shell>
  );
}
