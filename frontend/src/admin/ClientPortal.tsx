"use client";
// Client portal (owner side): who can sign in for each client, what they see, messages and shared files.
// Data: /api/admin/clients, /api/admin/portal/{id}. Approvals are requested from a project (Projects screen).
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { adminApi } from "@/components/AdminProvider";
import { Err, Head, Pill, Shell, useAction, useLoad, useQueryParam } from "@/components/admin/ui";
import { ago, date } from "@/lib/fmt";
import type { Client } from "./types";

type Msg = { id: number; sender: "client" | "studio"; author_name: string; body: string; created_at: string; read_at: string | null };
type FileRow = { id: number; name: string; size: number; content_type: string; uploaded_by: string; uploader_name: string; created_at: string; url: string };
type Appr = { id: number; title: string; status: string; comment: string; created_at: string; decided_at: string | null; decided_by: string };
type Portal = {
  client: { id: number; name: string; contact_name: string; color: string };
  projects: { id: number; name: string; pct: number; current_phase: string; status: string; due_date: string | null }[];
  approvals: Appr[];
  files: FileRow[];
  invoices: { id: number; number: string; status: string }[];
  messages: Msg[];
  users: { id: number; email: string; name: string; last_seen_at: string | null }[];
  portal: Client["portal"];
  activity: { at: string; text: string }[];
  last_seen_at: string | null;
};

const SWITCHES: [keyof Client["portal"], string, string][] = [
  ["enabled", "Portal is on", "The client can sign in with a code sent to their email."],
  ["show_invoices", "Show invoices", "Sent and paid invoices, with a printable copy."],
  ["allow_uploads", "Allow uploads", "The client can send you photos, logos and documents."],
  ["approvals", "Show approvals", "Designs and pages you ask them to approve."],
  ["email_updates", "Email the client about updates", "New messages, files and approval requests."],
];
const APPR: Record<string, ["green" | "amber" | "red" | "", string]> = {
  pending: ["amber", "Waiting"],
  approved: ["green", "Approved"],
  changes: ["red", "Changes asked"],
};

function size(n: number) {
  return n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`;
}

export default function ClientPortal() {
  const router = useRouter();
  const q = useQueryParam("client");
  const list = useLoad<Client[]>("/api/admin/clients");
  const clients = list.data ?? [];
  const id = q ? Number(q) : clients[0]?.id ?? null;
  const one = useLoad<Portal>(id ? `/api/admin/portal/${id}` : null);
  const act = useAction();
  const [invite, setInvite] = useState({ email: "", name: "", send: true });
  const [msg, setMsg] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const thread = useRef<HTMLDivElement>(null);
  const p = one.data;

  useEffect(() => {
    thread.current?.scrollTo({ top: thread.current.scrollHeight });
  }, [p?.messages.length]);

  const pick = (cid: number) => router.replace(`/admin/portal?client=${cid}`, { scroll: false });

  const toggle = async (k: keyof Client["portal"]) => {
    if (!p || !id) return;
    const next = !p.portal[k];
    one.set({ ...p, portal: { ...p.portal, [k]: next } });
    const r = await act.run(() => adminApi(`/api/admin/clients/${id}`, { method: "PATCH", body: { [`portal_${k}`]: next } }), "Saved");
    if (!r) one.reload();
  };
  const sendInvite = async () => {
    if (!id || !/^\S+@\S+\.\S+$/.test(invite.email.trim())) return act.setErr("Enter the client’s email address.");
    const r = await act.run(
      () => adminApi(`/api/admin/clients/${id}/users`, { body: { email: invite.email.trim(), name: invite.name.trim(), send_email: invite.send } }),
      invite.send ? "Access given and invite sent" : "Access given",
    );
    if (r) {
      setInvite({ email: "", name: "", send: true });
      one.reload();
    }
  };
  const removeUser = async (uid: number, email: string) => {
    if (!window.confirm(`Remove portal access for ${email}?`)) return;
    if (await act.run(() => adminApi(`/api/admin/client-users/${uid}`, { method: "DELETE" }), "Access removed")) one.reload();
  };
  const send = async () => {
    const body = msg.trim();
    if (!body || !id || !p) return;
    const m = await act.run(() => adminApi<Msg>(`/api/admin/clients/${id}/messages`, { body: { body } }));
    if (m) {
      setMsg("");
      one.set({ ...p, messages: [...p.messages, m] });
    }
  };
  const upload = async (f: File) => {
    if (!id) return;
    const form = new FormData();
    form.append("file", f);
    if (await act.run(() => adminApi(`/api/admin/clients/${id}/files`, { form }), `${f.name} shared`)) one.reload();
    if (fileRef.current) fileRef.current.value = "";
  };
  const removeFile = async (f: FileRow) => {
    if (!window.confirm(`Delete ${f.name}? The client will no longer see it.`)) return;
    if (await act.run(() => adminApi(`/api/admin/files/${f.id}`, { method: "DELETE" }), "File deleted")) one.reload();
  };

  return (
    <Shell current="portal">
      <Head title="Client portal" sub="What each client sees when they sign in: progress, approvals, files, invoices and messages." />
      <Err>{list.err || one.err || act.err}</Err>
      {list.loading && !list.data && <div className="ad-empty">Loading…</div>}
      {list.data && !clients.length && (
        <div className="ad-card pad">
          <p className="ov-empty">
            No clients yet. When a lead becomes a client (Leads → Convert to client), you can give them portal access here.{" "}
            <Link href="/admin/clients">Go to clients</Link>
          </p>
        </div>
      )}

      {clients.length > 0 && (
        <div className="cp-wrap">
          <nav className="cp-list" aria-label="Clients">
            {clients.map((c) => (
              <button key={c.id} type="button" className={c.id === id ? "on" : ""} aria-current={c.id === id} onClick={() => pick(c.id)}>
                <i style={{ background: c.color || "#0B2A5C" }} aria-hidden="true">
                  {c.name.slice(0, 1)}
                </i>
                <span>
                  <b>{c.name}</b>
                  <small>{c.users.length ? `${c.users.length} with access` : "No access yet"}</small>
                </span>
              </button>
            ))}
          </nav>

          {!p && one.loading && <div className="ad-empty">Loading…</div>}
          {p && (
            <div className="cp-main">
              <div className="ov-grid">
                <section className="ad-card pad ov-col">
                  <div className="ov-h">
                    <h2>Who can sign in</h2>
                    <span className="ad-muted">{p.last_seen_at ? `Last visit ${ago(p.last_seen_at)}` : "Never visited"}</span>
                  </div>
                  {p.users.length ? (
                    <ul className="ov-list">
                      {p.users.map((u) => (
                        <li key={u.id}>
                          <span className="ov-main">
                            <span>{u.name || u.email}</span>
                            <small>
                              {u.name ? `${u.email} · ` : ""}
                              {u.last_seen_at ? `seen ${ago(u.last_seen_at)}` : "not signed in yet"}
                            </small>
                          </span>
                          <button type="button" className="ad-btn sm ghost danger" onClick={() => void removeUser(u.id, u.email)}>
                            Remove
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="ov-empty">Nobody has access yet. Add the client’s email below; they sign in with a code, no password.</p>
                  )}
                  <form
                    className="cp-invite"
                    onSubmit={(e) => {
                      e.preventDefault();
                      void sendInvite();
                    }}
                  >
                    <input className="ad-input" type="email" placeholder="client@business.com" aria-label="Client email" value={invite.email} onChange={(e) => setInvite({ ...invite, email: e.target.value })} />
                    <input className="ad-input" placeholder="Name (optional)" aria-label="Client name" value={invite.name} onChange={(e) => setInvite({ ...invite, name: e.target.value })} />
                    <label className="ad-check">
                      <input type="checkbox" checked={invite.send} onChange={() => setInvite({ ...invite, send: !invite.send })} />
                      Email them the link
                    </label>
                    <button type="submit" className="ad-btn sm" disabled={act.busy}>
                      Give access
                    </button>
                  </form>
                </section>

                <section className="ad-card pad ov-col">
                  <h2>What {p.client.name} sees</h2>
                  <div className="st-list">
                    {SWITCHES.map(([k, l, d]) => (
                      <label key={k} className="cp-switch">
                        <input type="checkbox" checked={p.portal[k]} onChange={() => void toggle(k)} />
                        <span>
                          <b>{l}</b>
                          <small>{d}</small>
                        </span>
                      </label>
                    ))}
                  </div>
                </section>
              </div>

              <div className="ov-grid">
                <section className="ad-card pad ov-col">
                  <div className="ov-h">
                    <h2>Messages</h2>
                    <span className="ad-muted">{p.messages.length}</span>
                  </div>
                  <div className="cp-thread" ref={thread}>
                    {p.messages.length ? (
                      p.messages.map((m) => (
                        <div key={m.id} className={"cp-msg " + m.sender}>
                          <p>{m.body}</p>
                          <small>
                            {m.author_name} · {ago(m.created_at)}
                          </small>
                        </div>
                      ))
                    ) : (
                      <p className="ov-empty">No messages yet. Write the first one; the client gets an email if updates are on.</p>
                    )}
                  </div>
                  <form
                    className="cp-send"
                    onSubmit={(e) => {
                      e.preventDefault();
                      void send();
                    }}
                  >
                    <textarea
                      className="ad-input"
                      rows={2}
                      placeholder={`Write to ${p.client.contact_name || p.client.name}…`}
                      aria-label="Message"
                      value={msg}
                      maxLength={4000}
                      onChange={(e) => setMsg(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) void send();
                      }}
                    />
                    <button type="submit" className="ad-btn sm" disabled={!msg.trim() || act.busy}>
                      Send
                    </button>
                  </form>
                </section>

                <section className="ad-card pad ov-col">
                  <div className="ov-h">
                    <h2>Files</h2>
                    <button type="button" className="ad-btn sm sec" onClick={() => fileRef.current?.click()} disabled={act.busy}>
                      Share a file
                    </button>
                    <input ref={fileRef} type="file" hidden onChange={(e) => e.target.files?.[0] && void upload(e.target.files[0])} />
                  </div>
                  {p.files.length ? (
                    <ul className="ov-list">
                      {p.files.map((f) => (
                        <li key={f.id}>
                          <a className="ov-main" href={f.url} target="_blank" rel="noopener noreferrer">
                            <span>{f.name}</span>
                            <small>
                              {size(f.size)} · {f.uploaded_by === "client" ? `from ${f.uploader_name || "client"}` : "shared by you"} · {ago(f.created_at)}
                            </small>
                          </a>
                          <button type="button" className="ad-x" aria-label={`Delete ${f.name}`} onClick={() => void removeFile(f)}>
                            ×
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="ov-empty">No files yet. Files you share and files the client uploads show here.</p>
                  )}
                </section>
              </div>

              <div className="ov-grid">
                <section className="ad-card pad ov-col">
                  <div className="ov-h">
                    <h2>Projects and approvals</h2>
                    <Link href={`/admin/projects`}>Projects</Link>
                  </div>
                  {p.projects.length ? (
                    p.projects.map((pr) => (
                      <Link key={pr.id} href={`/admin/projects?id=${pr.id}`} className="cp-proj">
                        <span>
                          <b>{pr.name}</b>
                          <small>
                            {pr.current_phase || (pr.pct === 100 ? "All tasks done" : "No tasks yet")}
                            {pr.due_date ? ` · due ${date(pr.due_date)}` : ""}
                          </small>
                        </span>
                        <div className="ad-bar">
                          <i style={{ width: `${pr.pct}%` }} />
                        </div>
                        <b>{pr.pct}%</b>
                      </Link>
                    ))
                  ) : (
                    <p className="ov-empty">No project yet. Start one from a template and the client sees its progress here.</p>
                  )}
                  {p.approvals.length > 0 && (
                    <ul className="ov-list">
                      {p.approvals.map((a) => (
                        <li key={a.id}>
                          <span className="ov-main">
                            <span>{a.title}</span>
                            <small>{a.comment ? `“${a.comment}”` : `Asked ${ago(a.created_at)}`}</small>
                          </span>
                          <Pill tone={APPR[a.status]?.[0] ?? ""}>{APPR[a.status]?.[1] ?? a.status}</Pill>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                <section className="ad-card pad ov-col">
                  <h2>Recent activity</h2>
                  {p.activity.length ? (
                    <ul className="ov-list">
                      {p.activity.map((a, i) => (
                        <li key={i}>
                          <span className="ov-main">
                            <span style={{ fontWeight: 500, whiteSpace: "normal" }}>{a.text}</span>
                            <small>{ago(a.at)}</small>
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="ov-empty">Nothing yet.</p>
                  )}
                </section>
              </div>
            </div>
          )}
        </div>
      )}
      {act.Toast}
    </Shell>
  );
}
