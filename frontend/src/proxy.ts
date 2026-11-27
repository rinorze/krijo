// Hides the owner panel. Nothing on the public site links to it.
// - The sign-in page opens only at the secret path in ADMIN_LOGIN_PATH (e.g. /hyr-3f9c…), never at /admin/login.
// - Every other /admin URL answers 404 unless the browser carries a session the API confirms (owner signed in with
//   password + authenticator code).
// - Without ADMIN_LOGIN_PATH the sign-in is reachable only in local development; in production it stays closed.
// Real protection is still the API: password, authenticator code, lockouts and the security log.
import { NextResponse, type NextRequest } from "next/server";

const ADMIN_COOKIE = "krijo_admin";

function loginPath(): string {
  const p = (process.env.ADMIN_LOGIN_PATH || "").trim().replace(/^\/+|\/+$/g, "");
  return p && p !== "admin" && !p.startsWith("admin/") ? "/" + p : "";
}

async function isOwner(req: NextRequest): Promise<boolean> {
  const token = req.cookies.get(ADMIN_COOKIE)?.value;
  if (!token) return false;
  try {
    // Ask the API through the site's own /api route. BACKEND_URL is not reachable from the proxy on Vercel
    // (every signed-in /admin request answered 404); /api goes to the backend on Vercel and to API_ORIGIN locally.
    // In production the origin is fixed, never taken from the Host or X-Forwarded-Host headers, so a forged header
    // can't point this check at another server.
    const origin =
      process.env.NODE_ENV === "production"
        ? (process.env.NEXT_PUBLIC_SITE_URL || "https://www.krijo.studio").replace(/\/$/, "")
        : req.nextUrl.origin;
    const r = await fetch(new URL("/api/auth/me", origin), {
      headers: { cookie: `${ADMIN_COOKIE}=${token}`, "x-krijo": "1", accept: "application/json" },
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(8000),
    });
    return r.ok;
  } catch {
    return false;
  }
}

function hidden(res: NextResponse): NextResponse {
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("Cache-Control", "no-store");
  return res;
}

function notFound(req: NextRequest): NextResponse {
  const url = req.nextUrl.clone();
  url.pathname = "/404"; // no such route, so the site's normal 404 page answers with status 404
  url.search = "";
  return hidden(NextResponse.rewrite(url));
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const secret = loginPath();

  if (secret && (pathname === secret || pathname === secret + "/")) {
    const url = req.nextUrl.clone();
    url.pathname = "/admin/login";
    return hidden(NextResponse.rewrite(url));
  }

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    if (!secret && process.env.NODE_ENV !== "production") return hidden(NextResponse.next()); // local dev without a secret
    if (pathname !== "/admin/login" && (await isOwner(req))) return hidden(NextResponse.next());
    return notFound(req);
  }

  return NextResponse.next();
}

export const config = {
  // pages only: skip Next assets, the API, and files with an extension
  matcher: ["/((?!_next/|api/|.*\\.[a-zA-Z0-9]+$).*)"],
};
