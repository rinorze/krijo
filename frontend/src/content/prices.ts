// The one price list. Pages, the calculator, /cmimet.md and the site assistant all read these numbers,
// so a price changes in prices.json and nowhere else.
import data from "./prices.json";

export const PR = data;

/** 1490 -> "€1.490" (the site's Albanian number format). */
export function eur(n: number): string {
  return "€" + n.toLocaleString("de-DE");
}
