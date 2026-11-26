// Albanian names, dates and money formatting shared by the site, admin and portal.

const TITLES = new Set(["dr", "prof", "z", "znj", "zj", "zonja", "zoti", "ing", "av", "mr", "mrs", "ms"]);

/** The word to greet someone by: "Dr. Blerta Hoxha" gives "Blerta". Empty if there is none. */
export function firstName(name?: string | null): string {
  let words = (name || "").trim().split(/\s+/).filter(Boolean);
  while (words.length > 1 && TITLES.has(words[0].replace(/\.+$/, "").toLowerCase())) words = words.slice(1);
  return (words[0] || "").replace(/[.,]+$/, "");
}

export const MONTHS = ["janar", "shkurt", "mars", "prill", "maj", "qershor", "korrik", "gusht", "shtator", "tetor", "nëntor", "dhjetor"];
export const MONTHS_SHORT = ["jan", "shk", "mar", "pri", "maj", "qer", "kor", "gus", "sht", "tet", "nën", "dhj"];
/** Monday = 0, matching the API */
export const WEEKDAYS = ["E hënë", "E martë", "E mërkurë", "E enjte", "E premte", "E shtunë", "E diel"];
export const WEEKDAYS_SHORT = ["Hën", "Mar", "Mër", "Enj", "Pre", "Sht", "Die"];

/** "2026-11-23" -> Date at local noon (avoids time-zone day shifts) */
export function day(iso: string): Date {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(y, m - 1, d, 12);
}

export function dayLabel(iso: string, weekday?: number): string {
  const d = day(iso);
  const wd = weekday ?? (d.getDay() + 6) % 7;
  return `${WEEKDAYS[wd]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

export function monthRange(isos: string[]): string {
  if (!isos.length) return "";
  const a = day(isos[0]);
  const b = day(isos[isos.length - 1]);
  const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
  if (a.getMonth() === b.getMonth()) return `${cap(MONTHS[a.getMonth()])} ${a.getFullYear()}`;
  return `${cap(MONTHS[a.getMonth()])} – ${MONTHS[b.getMonth()]} ${b.getFullYear()}`;
}

/** True for owner-facing placeholders like "[NUMRI I TELEFONIT]" that should not show on the public site. */
export function isPlaceholder(v: string | undefined | null): boolean {
  return !v || !v.trim() || /\[[^\]]+\]/.test(v);
}

export function waLink(num: string): string {
  return "https://wa.me/" + num.replace(/[^\d]/g, "");
}

/** Opens a Viber chat with the number (needs the Viber app on the device). */
export function viberLink(num: string): string {
  const digits = num.replace(/[^\d]/g, "");
  return "viber://chat?number=%2B" + digits;
}
