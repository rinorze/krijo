// Server-only reads of public site data, cached and refreshed when the owner publishes (POST /revalidate).
import { cacheLife, cacheTag } from "next/cache";
import type { Content } from "@/content/defaults";

export type SiteInfo = {
  offer: { on: boolean; pct: number; total: number; left: number };
  business: { name: string; nrb?: string; email: string; phone: string; whatsapp: string; viber?: string; address: string };
  currencies: string[];
  fx: Record<string, number>;
  // the chat bubble; quick-question answers stay on the server
  chat?: { on: boolean; greeting: string; quick: { id: string; q: string }[] };
};

export const FALLBACK_SITE: SiteInfo = {
  offer: { on: true, pct: 20, total: 10, left: 10 },
  business: { name: "Krijo Studio", email: "info@krijo.studio", phone: "", whatsapp: "+383 45 964 715", viber: "+383 45 964 715", address: "Vushtrri, Kosovë" },
  currencies: ["EUR", "ALL", "MKD"],
  fx: { EUR: 1, ALL: 98, MKD: 61.5 },
  // without the API there is no one to answer, so the bubble stays hidden
  chat: { on: false, greeting: "", quick: [] },
};

/** Where server code reaches FastAPI: the Vercel service binding in production, the local dev server otherwise. */
export function apiBase(): string {
  return (process.env.BACKEND_URL || process.env.API_ORIGIN || "http://127.0.0.1:8020").replace(/\/$/, "");
}

async function getJSON<T>(path: string): Promise<T | null> {
  try {
    const r = await fetch(apiBase() + path, { signal: AbortSignal.timeout(4000) });
    if (!r.ok) return null;
    return (await r.json()) as T;
  } catch {
    return null; // the site keeps working with built-in copy when the API is down
  }
}

// A failed read is kept for a minute, not an hour. Vercel builds can't reach the API, so every deploy starts from the
// built-in copy with the chat hidden.
export async function getContent(lang = "sq"): Promise<Content> {
  "use cache";
  cacheTag("content");
  const c = await getJSON<Content>(`/api/public/content?lang=${lang}`);
  if (c) cacheLife("hours");
  else cacheLife("minutes");
  return c ?? {};
}

export async function getSite(): Promise<SiteInfo> {
  "use cache";
  cacheTag("content");
  const s = await getJSON<SiteInfo>("/api/public/site");
  if (s) cacheLife("hours");
  else cacheLife("minutes");
  return s ? { ...FALLBACK_SITE, ...s, business: { ...FALLBACK_SITE.business, ...s.business } } : FALLBACK_SITE;
}

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.krijo.studio").replace(/\/$/, "");
