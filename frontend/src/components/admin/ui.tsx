// Small building blocks for Krijo Panel screens (imported by client components only). Styling lives in ./admin.css.
import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import AdminSide from "@/dc/AdminSide";
import { adminApi, useAdmin } from "@/components/AdminProvider";
import "./admin.css";

export type NavId =
  | "overview"
  | "leads"
  | "bookings"
  | "clients"
  | "projects"
  | "invoices"
  | "content"
  | "templates"
  | "brand"
  | "portal"
  | "settings"
  | "security";

/** Sidebar + main column. On phones the sidebar opens from a menu button. */
export function Shell({ current, children }: { current: NavId; children: ReactNode }) {
  // The menu belongs to the page it was opened on, so moving to another page closes it.
  const path = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path;
  const setOpen = (v: boolean) => setOpenOn(v ? path : null);
  return (
    <div className="ad">
      <div className="ad-top">
        <button type="button" className="ad-x" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}>
          ☰
        </button>
        <b style={{ fontSize: 16, fontWeight: 600 }}>Krijo Panel</b>
      </div>
      {open && <button type="button" className="ad-scrim" aria-label="Close menu" onClick={() => setOpen(false)} />}
      <div className={"ad-side" + (open ? " open" : "")}>
        <AdminSide current={current} />
      </div>
      <main className="ad-main">{children}</main>
    </div>
  );
}

export function Head({ title, sub, children }: { title: ReactNode; sub?: ReactNode; children?: ReactNode }) {
  return (
    <div className="ad-head">
      <div>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {children && <div className="ad-actions">{children}</div>}
    </div>
  );
}

export function Seg<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: [T, string][];
  onChange: (v: T) => void;
}) {
  return (
    <div className="ad-seg" role="group" aria-label={label}>
      {options.map(([k, n]) => (
        <button key={k} type="button" aria-pressed={k === value} onClick={() => onChange(k)}>
          {n}
        </button>
      ))}
    </div>
  );
}

export function Kpi({ label, value, note, tone }: { label: string; value: ReactNode; note?: ReactNode; tone?: "good" | "bad" }) {
  return (
    <div className="ad-kpi">
      <span>{label}</span>
      <b>{value}</b>
      {note !== undefined && <small className={tone}>{note}</small>}
    </div>
  );
}

export type Tone = "" | "blue" | "green" | "amber" | "red" | "navy";
export function Pill({ tone = "", children }: { tone?: Tone; children: ReactNode }) {
  return <span className={"ad-pill " + tone}>{children}</span>;
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="ad-field">
      {label}
      {children}
      {hint && <small>{hint}</small>}
    </label>
  );
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div className="ad-modal" role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
          <h2>{title}</h2>
          <button type="button" className="ad-x" aria-label="Close" onClick={onClose}>
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Err({ children }: { children?: ReactNode }) {
  return children ? (
    <p role="alert" className="ad-err">
      {children}
    </p>
  ) : null;
}

/** Loads an admin API path. Pass null to skip. `reload()` fetches again, `set` edits the cached value. */
export function useLoad<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [err, setErr] = useState("");
  const [n, setN] = useState(0);
  const [done, setDone] = useState<string | null>(null); // which path + reload count finished last
  const key = path ? `${path}#${n}` : null;
  const loading = key !== null && done !== key;
  useEffect(() => {
    if (!path) return;
    let live = true;
    adminApi<T>(path)
      .then((d) => {
        if (!live) return;
        setData(d);
        setErr("");
      })
      .catch((e) => live && setErr(e.message))
      .finally(() => live && setDone(`${path}#${n}`));
    return () => {
      live = false;
    };
  }, [path, n]);
  const reload = useCallback(() => setN((x) => x + 1), []);
  return { data, err, loading, reload, set: setData };
}

/** Runs an action with a busy flag, an error message and a short toast on success. Refreshes sidebar badges. */
export function useAction() {
  const admin = useAdmin();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [toast, setToast] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flash = useCallback((msg: string) => {
    setToast(msg);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(""), 2600);
  }, []);
  const run = useCallback(
    async <R,>(fn: () => Promise<R>, ok?: string): Promise<R | undefined> => {
      setBusy(true);
      setErr("");
      try {
        const r = await fn();
        if (ok) flash(ok);
        admin?.refreshCounts();
        return r;
      } catch (e) {
        setErr(e instanceof Error ? e.message : "Something went wrong.");
        return undefined;
      } finally {
        setBusy(false);
      }
    },
    [admin, flash],
  );
  const Toast = toast ? (
    <div className="ad-toast" role="status">
      {toast}
    </div>
  ) : null;
  return { busy, err, setErr, run, flash, Toast };
}

/** Read ?key=value from the address bar. Follows router.replace/push, so screens can switch on it.
 * Safe without a Suspense boundary: panel screens render only in the browser, after AdminProvider confirms the session. */
export function useQueryParam(key: string): string | null {
  return useSearchParams().get(key);
}

/** Runs `onValue` once each time ?key changes to a new value, e.g. to open the item a link points to.
 * Runs during render (React's "adjust state when a prop changes" pattern), so it only sets this component's state. */
export function useQueryChange(key: string, onValue: (v: string) => void): string | null {
  const v = useQueryParam(key);
  const [seen, setSeen] = useState<string | null>(null);
  if (v !== seen) {
    setSeen(v);
    if (v) onValue(v);
  }
  return v;
}

export const COUNTRIES: [string, string][] = [
  ["KS", "Kosovo"],
  ["AL", "Albania"],
  ["MK", "N. Macedonia"],
];
