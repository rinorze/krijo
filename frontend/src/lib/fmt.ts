// English formatting for the admin panel. Times show in the studio's time zone (Europe/Belgrade).
export const TZ = "Europe/Belgrade";

const dtf = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: TZ, ...o });
const fTime = dtf({ hour: "2-digit", minute: "2-digit", hour12: false });
const fDay = dtf({ weekday: "short", day: "numeric", month: "short" });
const fDate = dtf({ day: "numeric", month: "short", year: "numeric" });
const fShort = dtf({ day: "numeric", month: "short" });
const fKey = new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" });

export const time = (iso?: string | null) => (iso ? fTime.format(new Date(iso)) : "");
export const dayShort = (iso?: string | null) => (iso ? fDay.format(new Date(iso)) : "");
export const date = (iso?: string | null) => (iso ? fDate.format(dateish(iso)) : "—");
export const dateShort = (iso?: string | null) => (iso ? fShort.format(dateish(iso)) : "—");
/** "2026-11-19" for an instant, in studio time */
export const dayKey = (d: Date | string) => fKey.format(typeof d === "string" ? new Date(d) : d);

/** date-only strings ("2026-11-19") are read at noon so they never shift a day */
function dateish(iso: string): Date {
  return iso.length === 10 ? new Date(iso + "T12:00:00Z") : new Date(iso);
}

export function ago(iso?: string | null): string {
  if (!iso) return "never";
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 86400 * 2) return "yesterday";
  if (s < 86400 * 7) return `${Math.floor(s / 86400)} days ago`;
  return dateShort(iso);
}

export function eur(n: number | null | undefined): string {
  return "€" + Math.round(n || 0).toLocaleString("de-DE");
}

/** €1.234 / 1.234 L / 1.234 ден, matching the API's money_label */
export function money(n: number, cur = "EUR"): string {
  const v = Math.round(n || 0).toLocaleString("de-DE");
  return cur === "EUR" ? "€" + v : cur === "ALL" ? v + " L" : cur === "MKD" ? v + " ден" : v + " " + cur;
}

export function initials(name?: string | null): string {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] || "") + (parts.length > 1 ? parts[parts.length - 1][0] : "")).toUpperCase() || "?";
}

export const CHANNEL: Record<string, string> = { video: "Video", phone: "Phone", office: "In office" };

/** WhatsApp link for a phone number, or "" when the country code is missing (a local 044… could open the wrong person's chat). */
export function waHref(phone: string, text = ""): string {
  const p = phone.trim().replace(/\(0\)/g, "");
  const d = p.replace(/\D/g, "");
  const full = p.startsWith("+") ? d : d.startsWith("00") ? d.slice(2) : d.startsWith("0") ? "" : d;
  if (full.length < 10 || full.length > 15) return "";
  return `https://wa.me/${full}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

/** Viber chat link for the same international numbers waHref accepts; "" when the number can't be used. */
export function viberHref(phone: string): string {
  const wa = waHref(phone);
  return wa ? `viber://chat?number=%2B${wa.slice("https://wa.me/".length)}` : "";
}
