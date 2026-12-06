"use client";
// Chats: every conversation from the chat bubble on the site. Open one to read it and reply; the reply shows in the
// visitor's open chat, or goes by email if they left one and have closed the site. Replying turns the AI off for that chat.
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { adminApi, useAdmin } from "@/components/AdminProvider";
import { Err, Head, Pill, Seg, Shell, useAction, useLoad, useQueryParam } from "@/components/admin/ui";
import { ago, waHref } from "@/lib/fmt";
import type { ReplyLibrary } from "./replyTypes";
import { SAVED_REPLIES } from "./savedReplies";
import "./Chats.css";

type Msg = { role: "user" | "assistant" | "owner"; content: string; source: string; at: string };
type Row = {
  id: number;
  created_at: string;
  updated_at: string;
  status: "open" | "closed";
  needs_human: boolean;
  ai_paused: boolean;
  owner_unread: boolean;
  contact_name: string;
  contact_email: string;
  contact_phone: string;
  page: string;
  lead_id: number | null;
  count: number;
  last: Msg | null;
};
type Detail = Row & { messages: Msg[] };

const TAG: Record<string, string> = { quick: "Quick answer", ai: "AI", system: "Automatic", owner: "You", user: "Visitor" };
const who = (r: Row) => r.contact_name || `Visitor #${r.id}`;

function useEvery(ms: number, fn: () => void) {
  useEffect(() => {
    const t = setInterval(() => document.visibilityState === "visible" && fn(), ms);
    return () => clearInterval(t);
  }, [ms, fn]);
}

export default function Chats() {
  const router = useRouter();
  const idParam = useQueryParam("id");
  const openId = idParam ? Number(idParam) : null;
  const [filter, setFilter] = useState<"open" | "all">("open");
  const list = useLoad<{ items: Row[] }>(`/api/admin/chats?status=${filter}`);
  useEvery(15000, list.reload);

  return (
    <Shell current="chats">
      <Head title="Chats" sub="Questions from the chat bubble on the site. Reply here: the visitor sees it in their chat, or by email if they left." />
      <Err>{list.err}</Err>
      <div className={"ch-wrap" + (openId ? " has-open" : "")}>
        <div className="ch-list ad-card">
          <div className="ch-list-top">
            <Seg label="Show" value={filter} options={[["open", "Open"], ["all", "All"]]} onChange={setFilter} />
          </div>
          {!list.data && !list.err && <div className="ad-empty">Loading…</div>}
          {list.data && list.data.items.length === 0 && (
            <div className="ad-empty">{filter === "open" ? "No open chats. New ones show up here." : "No chats yet."}</div>
          )}
          <ul>
            {list.data?.items.map((r) => (
              <li key={r.id}>
                <button type="button" className={"ch-row" + (r.id === openId ? " is-on" : "")} aria-current={r.id === openId} onClick={() => router.push(`/admin/chats?id=${r.id}`)}>
                  <span className="ch-row-top">
                    <b>{who(r)}</b>
                    <time>{ago(r.updated_at)}</time>
                  </span>
                  <span className="ch-row-last">{r.last ? (r.last.role === "owner" ? "You: " : "") + r.last.content : "—"}</span>
                  <span className="ch-row-tags">
                    {r.owner_unread && <Pill tone="blue">Unread</Pill>}
                    {r.needs_human && <Pill tone="amber">Wants a person</Pill>}
                    {r.ai_paused && <Pill>AI off</Pill>}
                    {r.status === "closed" && <Pill>Closed</Pill>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        {openId ? (
          <Thread key={openId} id={openId} onBack={() => router.push("/admin/chats")} onChanged={list.reload} />
        ) : (
          <div className="ch-thread ad-card ch-none">Choose a chat to read it and reply.</div>
        )}
      </div>
    </Shell>
  );
}

function Thread({ id, onBack, onChanged }: { id: number; onBack: () => void; onChanged: () => void }) {
  const { data, err, reload, set } = useLoad<Detail>(`/api/admin/chats/${id}`);
  const library = useLoad<ReplyLibrary>("/api/admin/replies");
  const act = useAction();
  const [text, setText] = useState("");
  const admin = useAdmin();
  const refreshCounts = admin?.refreshCounts;
  const box = useRef<HTMLOListElement>(null);
  useEvery(10000, reload);

  // Opening a chat marks it read on the server, so refresh the list and the sidebar badge once it has loaded.
  const loaded = !!data;
  useEffect(() => {
    if (!loaded) return;
    onChanged();
    refreshCounts?.();
  }, [loaded, onChanged, refreshCounts]);

  // Show the newest message.
  const count = data?.messages.length ?? 0;
  useEffect(() => {
    box.current?.scrollTo({ top: box.current.scrollHeight });
  }, [count]);

  if (err) return <div className="ch-thread ad-card"><Err>{err}</Err></div>;
  if (!data) return <div className="ch-thread ad-card ch-none">Loading…</div>;

  const send = async () => {
    const r = await act.run(() => adminApi<Detail & { emailed: boolean }>(`/api/admin/chats/${id}/reply`, { method: "POST", body: { text } }));
    if (!r) return;
    set(r);
    setText("");
    act.flash(r.emailed ? "Sent and emailed" : "Sent");
    onChanged();
  };
  const patch = async (body: { status?: string; ai_paused?: boolean }, ok: string) => {
    const r = await act.run(() => adminApi<Detail>(`/api/admin/chats/${id}`, { method: "PATCH", body }), ok);
    if (r) {
      set(r);
      onChanged();
    }
  };
  const lastOwner = [...data.messages].reverse().find((m) => m.role === "owner")?.content ?? "";
  const wa = waHref(data.contact_phone, text || lastOwner);

  return (
    <div className="ch-thread ad-card">
      <div className="ch-thread-top">
        <button type="button" className="ad-btn sm ghost ch-back" onClick={onBack}>
          ← All chats
        </button>
        <div className="ch-who">
          <h2>{who(data)}</h2>
          <p>
            Started {ago(data.created_at)}
            {data.page ? ` on ${data.page}` : ""}
            {data.contact_email && (
              <>
                {" · "}
                <a href={`mailto:${data.contact_email}`}>{data.contact_email}</a>
              </>
            )}
            {data.contact_phone && ` · ${data.contact_phone}`}
          </p>
        </div>
        <div className="ch-actions">
          {data.lead_id && (
            <Link className="ad-btn sm sec" href={`/admin/leads?id=${data.lead_id}`}>
              Open lead
            </Link>
          )}
          {wa && (
            <a className="ad-btn sm sec" href={wa} target="_blank" rel="noopener noreferrer">
              Open WhatsApp
            </a>
          )}
          {data.ai_paused && (
            <button type="button" className="ad-btn sm ghost" disabled={act.busy} onClick={() => patch({ ai_paused: false }, "AI is answering this chat again")}>
              Turn AI back on
            </button>
          )}
          {data.status === "open" ? (
            <button type="button" className="ad-btn sm ghost" disabled={act.busy} onClick={() => patch({ status: "closed" }, "Chat closed")}>
              Close
            </button>
          ) : (
            <button type="button" className="ad-btn sm ghost" disabled={act.busy} onClick={() => patch({ status: "open" }, "Chat reopened")}>
              Reopen
            </button>
          )}
        </div>
      </div>

      <ol className="ch-msgs" ref={box}>
        {data.messages.map((m, i) => (
          <li key={i} className={"ch-msg " + (m.role === "user" ? "them" : m.role === "owner" ? "me" : "bot")}>
            <span className="ch-tag">
              {TAG[m.source] ?? m.source}
              {m.at && <time> · {ago(m.at)}</time>}
            </span>
            <div className="ch-bubble">{m.content}</div>
          </li>
        ))}
      </ol>

      <form
        className="ch-reply"
        onSubmit={(e) => {
          e.preventDefault();
          if (text.trim()) send();
        }}
      >
        <Err>{act.err}</Err>
        <textarea
          className="ad-input"
          rows={3}
          maxLength={2000}
          value={text}
          placeholder="Write a reply in Albanian…"
          aria-label="Reply"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) e.currentTarget.form?.requestSubmit();
          }}
        />
        <div className="ch-reply-row">
          <select
            className="ad-input ch-saved"
            aria-label="Saved replies"
            value=""
            onChange={(e) => {
              const v = e.target.value;
              const r = SAVED_REPLIES.find((x) => x.label === v)?.text ?? library.data?.groups.flatMap((g) => g.items).find((x) => x.id === v)?.text;
              if (r) setText((t) => (t.trim() ? t.trimEnd() + "\n\n" : "") + r);
            }}
          >
            <option value="">Saved replies…</option>
            <optgroup label="Shortcuts">
              {SAVED_REPLIES.map((r) => (
                <option key={r.label} value={r.label}>
                  {r.label}
                </option>
              ))}
            </optgroup>
            {library.data?.groups.map((g) => (
              <optgroup key={g.key} label={`${g.key}. ${g.title}`}>
                {g.items.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.id}. {r.title}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
          <span className="ch-hint">{data.ai_paused ? "The AI is off in this chat." : "Replying turns the AI off in this chat."}</span>
          <button type="submit" className="ad-btn sm" disabled={act.busy || !text.trim()}>
            Send
          </button>
        </div>
      </form>
      {act.Toast}
    </div>
  );
}
