// Browser-side calls to FastAPI. Same origin, cookies included; the X-Krijo header is the CSRF guard the API expects.

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

type Opts = { method?: string; body?: unknown; form?: FormData; signal?: AbortSignal; lang?: "sq" | "en" };

const MSG = {
  sq: {
    offline: "Nuk u lidhëm dot me serverin. Kontrolloni internetin dhe provoni përsëri.",
    generic: "Diçka shkoi keq. Provoni përsëri.",
    busy: "Shumë kërkesa në pak kohë. Provoni përsëri pas pak minutash.",
    email: "Kontrolloni adresën e emailit.",
  },
  en: {
    offline: "Couldn't reach the server. Check your connection and try again.",
    generic: "Something went wrong. Try again.",
    busy: "Too many requests. Try again in a few minutes.",
    email: "Check the email address.",
  },
};

/* eslint-disable-next-line @typescript-eslint/no-explicit-any -- callers that skip the type get raw JSON */
export async function api<T = any>(path: string, opts: Opts = {}): Promise<T> {
  const m = MSG[opts.lang ?? "sq"];
  const headers: Record<string, string> = { "X-Krijo": "1", Accept: "application/json" };
  let body: BodyInit | undefined;
  if (opts.form) body = opts.form;
  else if (opts.body !== undefined) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(opts.body);
  }
  let r: Response;
  try {
    r = await fetch(path.startsWith("/api") ? path : `/api${path}`, {
      method: opts.method ?? (body ? "POST" : "GET"),
      headers,
      body,
      credentials: "same-origin",
      signal: opts.signal,
    });
  } catch {
    throw new ApiError(0, m.offline);
  }
  if (r.status === 204) return undefined as T;
  const data = await r.json().catch(() => null);
  if (!r.ok) {
    let msg = m.generic;
    const d = data?.detail;
    if (typeof d === "string") msg = d;
    else if (Array.isArray(d) && d[0]?.msg) msg = humanize(d[0], m.email);
    else if (r.status === 429) msg = m.busy;
    throw new ApiError(r.status, msg);
  }
  return data as T;
}

function humanize(e: { loc?: string[]; msg: string }, emailMsg: string): string {
  const field = e.loc?.[e.loc.length - 1];
  if (field === "email") return emailMsg;
  return e.msg.replace(/^Value error, /, "");
}

/** Hidden honeypot field value: real visitors never fill it. */
export function honeypot(form?: HTMLFormElement | null): string {
  const el = form?.querySelector<HTMLInputElement>('input[name="hp"]');
  return el?.value ?? "";
}
