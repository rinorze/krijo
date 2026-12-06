"use client";
// The chat bubble on every public page. Quick questions answer from fixed text, free text goes to the AI (with limits on
// the server), and "Dua të flas me një person" leaves a contact for the owner, who answers from /admin/chats.
// The conversation token lives in localStorage ("krijo-chat"). The server also sets an HttpOnly "krijo_chat"
// cookie that ties the chat to this browser, so a copied token alone can't open it (SEC-001).
import { usePathname } from "next/navigation";
import { Fragment, useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { useSite } from "@/components/SiteProvider";
import { sqPath } from "@/lib/i18n";
import Arrow from "@/components/Arrow";
import { api, ApiError } from "@/lib/api";
import { isPlaceholder, waLink } from "@/lib/sq";
import "./SiteChat.css";

type Msg = { role: "user" | "assistant" | "owner"; content: string; source: string; at: string };
type Stored = { token: string; seen: number };
type SendResult = { conversation: string; reply: string; messages: Msg[]; count: number; needs_contact: boolean };
type PollResult = { messages: Msg[]; count: number; status: string };

const KEY = "krijo-chat";
const PERSON = { id: "person", q: "Dua të flas me një person" };
const FAST = 6000; // poll every 6s right after activity...
const SLOW = 30000; // ...and every 30s once things are quiet
const QUIET_AFTER = 120000;
const now = () => Date.now();
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Hold a reply back so it reads like someone typing: at least ~1.1s after sending,
 * a little longer for longer answers, never more than ~2.8s. Owner messages and
 * reduced-motion users get the floor only.
 */
async function pace(started: number, incoming: Msg[]) {
  const reply = incoming.filter((m) => m.role !== "user").map((m) => m.content).join(" ");
  if (!reply) return;
  const reduced = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  const target = reduced ? 700 : Math.min(2800, 1100 + reply.length * 9);
  const left = target - (Date.now() - started);
  if (left > 0) await sleep(left);
}

/** Two overlapping speech bubbles: a real back-and-forth. */
function ChatIcon() {
  return (
    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
      <path d="M3 5.5A2.5 2.5 0 0 1 5.5 3h8A2.5 2.5 0 0 1 16 5.5v5a2.5 2.5 0 0 1-2.5 2.5H8l-3.5 3v-3A2.5 2.5 0 0 1 3 10.5z" />
      <path d="M19 8.5h.5A1.5 1.5 0 0 1 21 10v5a2.5 2.5 0 0 1-2.5 2.5V21L15 18h-4.5A2.5 2.5 0 0 1 8 15.5" />
    </svg>
  );
}

function load(): Stored | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "null");
    return v && typeof v.token === "string" ? { token: v.token, seen: Number(v.seen) || 0 } : null;
  } catch {
    return null;
  }
}

function save(v: Stored | null) {
  try {
    if (v) localStorage.setItem(KEY, JSON.stringify(v));
    else localStorage.removeItem(KEY);
  } catch {
    /* private mode: the chat still works for this page view */
  }
}

/** Turns krijo.studio/... and https:// text into links; everything else stays plain text. */
function linkify(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(https?:\/\/[^\s]+|krijo\.studio(?:\/[^\s]*)?)/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    let url = m[0];
    const trail = url.match(/[.,;:!?)]+$/)?.[0] ?? "";
    if (trail) url = url.slice(0, -trail.length);
    const i = m.index ?? 0;
    if (i > last) out.push(text.slice(last, i));
    const internal = url.startsWith("krijo.studio");
    const href = internal ? url.replace(/^krijo\.studio/, "") || "/" : url;
    out.push(
      <a key={i} href={href} {...(internal ? {} : { target: "_blank", rel: "noopener noreferrer" })}>
        {url}
      </a>,
    );
    last = i + url.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

function label(m: Msg): string {
  if (m.role === "user") return "";
  return m.source === "ai" ? "Asistenti AI" : "Krijo Studio";
}

export default function SiteChat() {
  const ctx = useSite();
  const path = usePathname() || "/";
  const chat = ctx?.site.chat;
  // On the English and German site the greeting is built in and the quick questions (answered in Albanian) are left out.
  const sq = (ctx?.lang ?? "sq") === "sq";
  const greeting = sq ? chat?.greeting : "Përshëndetje! Jam asistenti AI i Krijo Studio. Më pyetni për uebsajte, çmime ose afate, ose kërkoni të flisni me një person.";
  const wa = ctx?.site.business.whatsapp;
  const hidden = !chat?.on || sqPath(path) === "/ai"; // the AI page has its own demo

  const [open, setOpen] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [seen, setSeen] = useState(0);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [needsContact, setNeedsContact] = useState(false);
  const [contactDone, setContactDone] = useState(false);
  const [contact, setContact] = useState({ name: "", reach: "", note: "" });
  const [contactErr, setContactErr] = useState("");
  const [lastActivity, setLastActivity] = useState(0);

  const panel = useRef<HTMLDivElement>(null);
  const bubble = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const countRef = useRef(0);
  const sending = useRef(false);

  // Every answer from the server is the end of the chat, up to `count`, so messages go in by position: none is added
  // twice or skipped, even when the owner writes at the same moment.
  const merge = useCallback((r: { messages: Msg[]; count: number }) => {
    setMsgs((m) => m.slice(0, r.count - r.messages.length).concat(r.messages));
    countRef.current = r.count;
  }, []);

  const forget = useCallback(() => {
    save(null);
    setToken(null);
    setMsgs([]);
    setSeen(0);
    countRef.current = 0;
  }, []);

  // Start: stored token, or ?chat=<token> from a reply email, or #chat.
  useEffect(() => {
    const url = new URL(window.location.href);
    const fromLink = url.searchParams.get("chat");
    const stored = load();
    let t = stored?.token ?? null;
    let s = stored?.seen ?? 0;
    if (fromLink) {
      t = fromLink.slice(0, 100);
      s = 0;
      url.searchParams.delete("chat");
      window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
    }
    /* eslint-disable react-hooks/set-state-in-effect -- reading browser-only state once on mount */
    if (fromLink || window.location.hash === "#chat") setOpen(true);
    if (!t) return;
    setToken(t);
    setSeen(s);
    /* eslint-enable react-hooks/set-state-in-effect */
    api<PollResult>(`/api/public/chat/${encodeURIComponent(t)}?after=0`)
      .then((r) => {
        if (!sending.current && r.count > countRef.current) merge(r);
        save({ token: t!, seen: s });
      })
      .catch((e) => {
        if (e instanceof ApiError && e.status === 404) forget();
      });
  }, [forget, merge]);

  useEffect(() => {
    const onHash = () => window.location.hash === "#chat" && setOpen(true);
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  // While open, everything shown counts as seen.
  useEffect(() => {
    if (!open || !token) return;
    /* eslint-disable-next-line react-hooks/set-state-in-effect -- keep "seen" in step with what is on screen */
    setSeen(msgs.length);
    save({ token, seen: msgs.length });
  }, [open, token, msgs.length]);

  // Poll for the owner's replies while the panel is open and the tab is visible.
  useEffect(() => {
    if (!open || !token) return;
    let stop = false;
    let timer: ReturnType<typeof setTimeout>;
    const openedAt = now(); // opening the panel counts as activity, so polling starts fast
    const tick = async () => {
      if (stop) return;
      if (document.visibilityState === "visible" && !sending.current) {
        try {
          const r = await api<PollResult>(`/api/public/chat/${encodeURIComponent(token)}?after=${countRef.current}`);
          if (stop) return;
          // While a message is being sent, its own answer brings everything new.
          if (!sending.current && r.count > countRef.current) {
            merge(r);
            setLastActivity(now());
          }
        } catch (e) {
          if (e instanceof ApiError && e.status === 404) return forget();
        }
      }
      timer = setTimeout(tick, now() - Math.max(lastActivity, openedAt) < QUIET_AFTER ? FAST : SLOW);
    };
    timer = setTimeout(tick, FAST);
    return () => {
      stop = true;
      clearTimeout(timer);
    };
  }, [open, token, lastActivity, forget, merge]);

  // Scroll to the newest message.
  useEffect(() => {
    if (open) list.current?.scrollTo({ top: list.current.scrollHeight });
  }, [open, msgs.length, needsContact, busy]);

  // Focus the text box on open; give focus back to the bubble on close.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open) input.current?.focus();
    else if (wasOpen.current) bubble.current?.focus();
    wasOpen.current = open;
  }, [open]);

  async function send(body: { message?: string; quick?: string }) {
    if (busy) return;
    const started = now();
    setBusy(true);
    sending.current = true;
    setErr("");
    const optimistic: Msg | null = body.message ? { role: "user", content: body.message, source: "user", at: "" } : null;
    if (optimistic) setMsgs((m) => m.concat(optimistic));
    try {
      const r = await api<SendResult>("/api/public/chat", { body: { ...body, conversation: token, after: countRef.current, channel: "widget", page: path, lang: ctx?.lang ?? "sq" } });
      await pace(started, r.messages);
      merge(r);
      if (r.conversation !== token) setToken(r.conversation);
      save({ token: r.conversation, seen: r.count });
      if (r.needs_contact && !contactDone) setNeedsContact(true);
      if (body.message) setText("");
      setLastActivity(now());
    } catch (e) {
      if (optimistic) setMsgs((m) => m.slice(0, -1));
      if (e instanceof ApiError && e.status === 404) forget();
      setErr(e instanceof Error ? e.message : "Diçka shkoi keq. Provoni përsëri.");
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }

  async function sendContact() {
    if (!token || busy) return;
    const reach = contact.reach.trim();
    if (!contact.name.trim()) return setContactErr("Shkruani emrin tuaj.");
    if (!reach) return setContactErr("Na lini një email ose numër WhatsApp.");
    const isEmail = reach.includes("@");
    const started = now();
    setBusy(true);
    sending.current = true;
    setContactErr("");
    try {
      const r = await api<{ messages: Msg[]; count: number }>(`/api/public/chat/${encodeURIComponent(token)}/contact`, {
        body: { name: contact.name.trim(), email: isEmail ? reach : null, phone: isEmail ? "" : reach, note: contact.note.trim(), hp: "", after: countRef.current },
      });
      await pace(started, r.messages);
      merge(r);
      save({ token, seen: r.count });
      setNeedsContact(false);
      setContactDone(true);
      setLastActivity(now());
    } catch (e) {
      setContactErr(e instanceof Error ? e.message : "Diçka shkoi keq. Provoni përsëri.");
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }

  function onPanelKey(e: ReactKeyboardEvent<HTMLDivElement>) {
    if (e.key === "Escape") {
      e.stopPropagation();
      setOpen(false);
      return;
    }
    if (e.key !== "Tab" || !panel.current) return;
    const items = panel.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), textarea, input, [tabindex="0"]');
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  if (hidden || !chat) return null;

  const usedQuick = new Set(msgs.filter((m) => m.role === "user").map((m) => m.content));
  const chips = [...(sq ? chat.quick : []), PERSON].filter((q) => !usedQuick.has(q.q) && !(q.id === PERSON.id && (contactDone || needsContact)));
  const unseenOwner = !open && msgs.slice(seen).some((m) => m.role === "owner");
  const waHref = !isPlaceholder(wa) && wa ? waLink(wa) + "?text=" + encodeURIComponent("Përshëndetje Krijo Studio, kam një pyetje.") : "";

  return (
    <div className="kchat">
      {open && (
        <div className="kchat-panel" ref={panel} role="dialog" aria-modal="true" aria-labelledby="kchat-title" onKeyDown={onPanelKey}>
          <div className="kchat-head">
            <div>
              <div id="kchat-title" className="kchat-title">
                Krijo Studio
              </div>
              <div className="kchat-sub">Ju përgjigjemi personalisht, në ditë pune.</div>
            </div>
            <div className="kchat-head-actions">
              {waHref && (
                <a className="kchat-wa" href={waHref} target="_blank" rel="noopener noreferrer">
                  WhatsApp
                </a>
              )}
              <button type="button" className="kchat-x" aria-label="Mbyll bisedën" onClick={() => setOpen(false)}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6 6 18" />
                </svg>
              </button>
            </div>
          </div>

          <div className="kchat-list" ref={list} aria-live="polite">
            <div className="kchat-msg them">
              <span className="kchat-who">Krijo Studio</span>
              <div className="kchat-text">{greeting}</div>
            </div>
            {msgs.map((m, i) => (
              <div key={i} className={"kchat-msg " + (m.role === "user" ? "me" : m.role === "owner" ? "them owner" : "them")}>
                {label(m) && <span className="kchat-who">{label(m)}</span>}
                <div className="kchat-text">{linkify(m.content)}</div>
              </div>
            ))}
            {busy && !needsContact && (
              <div className="kchat-msg them kchat-pending">
                <span className="kchat-who">Krijo Studio</span>
                <div className="kchat-text kchat-typing" role="status" aria-label="Duke shkruar">
                  <i />
                  <i />
                  <i />
                </div>
              </div>
            )}
            {needsContact && (
              <form
                className="kchat-contact"
                onSubmit={(e) => {
                  e.preventDefault();
                  sendContact();
                }}
              >
                <label>
                  Emri
                  <input aria-label="Emri" value={contact.name} maxLength={120} autoComplete="name" onChange={(e) => setContact({ ...contact, name: e.target.value })} />
                </label>
                <label>
                  Email ose WhatsApp
                  <input aria-label="Email ose WhatsApp" value={contact.reach} maxLength={254} autoComplete="email" onChange={(e) => setContact({ ...contact, reach: e.target.value })} />
                </label>
                <label>
                  Çfarë ju duhet? <span className="kchat-opt">(nuk është e detyrueshme)</span>
                  <input aria-label="Çfarë ju duhet?" value={contact.note} maxLength={500} onChange={(e) => setContact({ ...contact, note: e.target.value })} />
                </label>
                {contactErr && (
                  <p className="kchat-err" role="alert">
                    {contactErr}
                  </p>
                )}
                <button type="submit" className="kchat-send-contact" disabled={busy}>
                  Dërgo <Arrow size="14px" />
                </button>
              </form>
            )}
            {chips.length > 0 && !busy && (
              <div className="kchat-chips">
                {chips.map((q) => (
                  <button key={q.id} type="button" className="kchat-chip" onClick={() => send({ quick: q.id })}>
                    {q.q}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form
            className="kchat-foot"
            onSubmit={(e) => {
              e.preventDefault();
              const t = text.trim();
              if (t) send({ message: t });
            }}
          >
            {err && (
              <p className="kchat-err" role="alert">
                {err}
              </p>
            )}
            <div className="kchat-row">
              <textarea
                ref={input}
                rows={1}
                value={text}
                maxLength={1000}
                placeholder="Shkruani pyetjen tuaj…"
                aria-label="Mesazhi juaj"
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    e.currentTarget.form?.requestSubmit();
                  }
                }}
              />
              <button type="submit" className="kchat-send" aria-label="Dërgo" disabled={busy || !text.trim()}>
                <Arrow size="18px" />
              </button>
            </div>
            <p className="kchat-note">
              Përgjigjet e shpejta i jep asistenti AI. Për një person, zgjidhni <Fragment>&lsquo;Dua të flas me një person&rsquo;</Fragment>.
            </p>
          </form>
        </div>
      )}

      <button
        ref={bubble}
        type="button"
        className={"kchat-bubble" + (open ? " is-open" : "")}
        aria-label={open ? "Mbyll bisedën" : "Hap bisedën"}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        ) : (
          <ChatIcon />
        )}
        {unseenOwner && <span className="kchat-dot" aria-label="Keni një përgjigje të re" />}
      </button>
    </div>
  );
}
