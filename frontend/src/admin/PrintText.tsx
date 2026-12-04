"use client";
// Printable offer or client paper for the owner: /admin/offers/<id> and /admin/papers/<id>.
// Fill in the brackets on screen, then use the browser's print dialog to save a PDF. Nothing is saved or sent.
import { useParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useLoad } from "@/components/admin/ui";
import { Wordmark } from "@/components/Logo";

type Lang = "sq" | "en";
type PrintData = { text: string; title: string; ref: string; to: string; lang: Lang; langs: Lang[]; left?: string[]; draft?: boolean };

const BRACKET = /\[[^\]\s][^\]]*\]/g;
const L = {
  sq: { to: "Për", ref: "Referenca", print: "Printo ose ruaj PDF" },
  en: { to: "To", ref: "Reference", print: "Print or save as PDF" },
};

// A short first line with no colon and no closing punctuation is a section title ("Çmimi", "Pagesa").
const isHeading = (line: string, more: boolean) =>
  more && line.length <= 60 && !line.startsWith("- ") && !line.startsWith("|") && !line.includes(":") && !/[.!?,;]$/.test(line);

function Block({ lines }: { lines: string[] }) {
  const out: ReactNode[] = [];
  let i = 0;
  if (isHeading(lines[0], lines.length > 1)) out.push(<h2 key="h">{lines[i++]}</h2>);
  while (i < lines.length) {
    const start = i;
    if (lines[i].startsWith("- ")) {
      while (i < lines.length && lines[i].startsWith("- ")) i++;
      out.push(
        <ul key={start}>
          {lines.slice(start, i).map((l, k) => {
            const box = l.startsWith("- [ ] ");
            return (
              <li key={k} className={box ? "pt-box" : undefined}>
                {box ? `☐ ${l.slice(6)}` : l.slice(2)}
              </li>
            );
          })}
        </ul>,
      );
    } else if (lines[i].startsWith("|")) {
      while (i < lines.length && lines[i].startsWith("|")) i++;
      const rows = lines
        .slice(start, i)
        .filter((l) => !/^\|[\s:|-]+\|$/.test(l))
        .map((l) => l.replace(/^\||\|$/g, "").split("|").map((c) => c.trim()));
      out.push(
        <table key={start}>
          <tbody>
            {rows.map((r, k) => (
              <tr key={k}>{r.map((c, j) => (k === 0 ? <th key={j}>{c}</th> : <td key={j}>{c}</td>))}</tr>
            ))}
          </tbody>
        </table>,
      );
    } else {
      while (i < lines.length && !lines[i].startsWith("- ") && !lines[i].startsWith("|")) i++;
      out.push(<p key={start}>{lines.slice(start, i).join("\n")}</p>);
    }
  }
  return <section>{out}</section>;
}

function Doc({ data, text, letterhead }: { data: PrintData; text: string; letterhead: boolean }) {
  const t = L[data.lang];
  const blocks = text
    .split(/\n\s*\n/)
    .map((b) => b.split("\n").map((l) => l.trimEnd()).filter(Boolean))
    .filter((b) => b.length);
  // A one-line first block ("Ofertë: …", "Konfirmim pagese") is the document's own title.
  const own = blocks.length > 1 && blocks[0].length === 1 && blocks[0][0].length <= 80 && !/[.!?,;]$/.test(blocks[0][0]);
  const title = own ? blocks.shift()![0] : letterhead ? data.title : "";
  return (
    <article className="pt-page">
      <header className="pt-head">
        <Wordmark height={24} />
        <span>Krijo Studio · info@krijo.studio · krijo.studio</span>
      </header>
      {title && !letterhead && <h1>{title}</h1>}
      {letterhead && (
        <div className="pt-meta">
          <h1>{title}</h1>
          {data.to && (
            <span>
              {t.to}: {data.to}
            </span>
          )}
          <span>
            {t.ref}: {data.ref}
          </span>
        </div>
      )}
      {blocks.map((b, k) => (
        <Block key={k} lines={b} />
      ))}
    </article>
  );
}

export default function PrintText({ kind }: { kind: "offer" | "paper" }) {
  const { id } = useParams<{ id: string }>();
  const [lang, setLang] = useState<Lang>("sq");
  const ok = /^\d+$/.test(id);
  const path = !ok ? null : kind === "offer" ? `/api/admin/proposals/${id}/text` : `/api/admin/job-papers/${id}/text?lang=${lang}`;
  const one = useLoad<PrintData>(path);
  const [text, setText] = useState("");
  const [from, setFrom] = useState<PrintData | null>(null);
  // a new language or a reload replaces what was typed
  if (one.data && one.data !== from) {
    setFrom(one.data);
    setText(one.data.text);
  }
  useEffect(() => {
    if (one.data) document.title = [one.data.ref, one.data.title, one.data.to].filter(Boolean).join(" · ");
  }, [one.data]);
  if (!one.data) return <p style={{ padding: 32, fontFamily: "system-ui", color: "#5B6270" }}>{one.err || (ok ? "Loading…" : "Not found.")}</p>;
  const data = one.data;
  const left = [...new Set(text.match(BRACKET) ?? [])];
  return (
    <div className="pt-doc">
      <style>{`
        .pt-doc{font-family:var(--font-inter),Inter,system-ui,sans-serif;color:#111318;background:#F4F5F7;min-height:100vh;padding:32px 16px}
        .pt-page{max-width:800px;margin:0 auto;background:#fff;border:1px solid #E6E8EC;border-radius:12px;padding:48px;display:flex;flex-direction:column;gap:20px;font-size:14px;line-height:1.6}
        .pt-tools{max-width:800px;margin:0 auto 16px;display:flex;flex-direction:column;gap:12px}
        .pt-bar{display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;gap:8px}
        .pt-bar button{height:40px;padding:0 16px;border:1px solid #0B2A5C;border-radius:10px;background:#fff;color:#0B2A5C;font:600 14px inherit;font-family:inherit;cursor:pointer}
        .pt-bar button.pt-main{background:#0B2A5C;color:#fff}
        .pt-bar button[aria-pressed=true]{background:#E8EDF6}
        .pt-tools label{display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;color:#4A5059}
        .pt-tools textarea{min-height:200px;padding:12px;border:1px solid #D5D9E0;border-radius:10px;font:13px/1.5 ui-monospace,monospace;resize:vertical}
        .pt-note{margin:0;padding:10px 12px;border-radius:10px;background:#FFF6E0;color:#6B4A00;font-size:13px}
        .pt-head{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;font-size:12px;color:#5B6270;padding-bottom:16px;border-bottom:1px solid #EFF1F3}
        .pt-meta{display:flex;flex-direction:column;gap:2px;color:#4A5059}
        .pt-doc h1{margin:0 0 6px;font-size:22px;letter-spacing:-0.02em;color:#111318}
        .pt-doc h2{margin:0 0 4px;font-size:15px;font-weight:600}
        .pt-doc p{margin:0;white-space:pre-wrap}
        .pt-doc ul{margin:4px 0 0;padding-left:20px}
        .pt-doc li.pt-box{list-style:none;margin-left:-20px}
        .pt-doc table{width:100%;border-collapse:collapse;margin-top:4px}
        .pt-doc th{text-align:left;font-size:12px;font-weight:600;color:#5B6270;padding:6px 8px 6px 0;border-bottom:1px solid #E6E8EC}
        .pt-doc td{padding:8px 8px 8px 0;border-bottom:1px solid #EFF1F3;vertical-align:top}
        .pt-doc section{break-inside:avoid-page}
        @media (max-width:640px){.pt-page{padding:24px}}
        @media print{.pt-doc{background:#fff;padding:0}.pt-page{border:0;border-radius:0;padding:0;max-width:none}.pt-tools{display:none}@page{margin:18mm}}
      `}</style>
      <div className="pt-tools">
        <div className="pt-bar">
          {data.langs.length > 1 &&
            data.langs.map((l) => (
              <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)}>
                {l === "sq" ? "Shqip" : "English"}
              </button>
            ))}
          <button type="button" className="pt-main" onClick={() => window.print()}>
            {L[data.lang].print}
          </button>
        </div>
        {data.draft && <p className="pt-note">Draft: a lawyer checks it before it is used with a real client.</p>}
        {left.length > 0 && <p className="pt-note">Fill in before printing: {left.join(", ")}</p>}
        <label>
          Text (changes here only show on this page; nothing is saved)
          <textarea value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
        </label>
      </div>
      <Doc data={data} text={text} letterhead={kind === "paper"} />
    </div>
  );
}
