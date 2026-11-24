"use client";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { api, ApiError } from "@/lib/api";

export type Me = { id: number; name: string; email: string; recovery_left: number; recovery_stored: boolean };
export type Counts = {
  leads: number;
  new_leads: number;
  bookings: number;
  clients: number;
  projects: number;
  invoices: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- booking JSON shape varies by page
  next_booking: Record<string, any> | null;
};

type Ctx = { me: Me; counts: Counts | null; refreshCounts: () => void; logout: () => Promise<void> };
const AdminCtx = createContext<Ctx | null>(null);

export function useAdmin(): Ctx | null {
  return useContext(AdminCtx);
}

/** Admin API call: like api(), but a lost session sends the owner back to the sign-in page. */
/* eslint-disable-next-line @typescript-eslint/no-explicit-any -- callers that skip the type get raw JSON */
export async function adminApi<T = any>(path: string, opts: Parameters<typeof api>[1] = {}): Promise<T> {
  try {
    return await api<T>(path, { lang: "en", ...opts });
  } catch (e) {
    if (e instanceof ApiError && e.status === 401 && typeof window !== "undefined") {
      // a full reload on purpose: it drops every piece of state from the expired session
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = "/admin/login?next=" + encodeURIComponent(window.location.pathname);
    }
    throw e;
  }
}

export function AdminProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [me, setMe] = useState<Me | null>(null);
  const [counts, setCounts] = useState<Counts | null>(null);

  const refreshCounts = useCallback(() => {
    adminApi<Counts>("/api/admin/counts")
      .then(setCounts)
      .catch(() => {});
  }, []);

  useEffect(() => {
    let live = true;
    api<Me>("/api/auth/me")
      .then((m) => {
        if (!live) return;
        setMe(m);
        refreshCounts();
      })
      .catch(() => {
        if (live) router.replace("/admin/login?next=" + encodeURIComponent(window.location.pathname));
      });
    return () => {
      live = false;
    };
  }, [router, refreshCounts]);

  const logout = useCallback(async () => {
    await api("/api/auth/logout", { method: "POST" }).catch(() => {});
    router.replace("/"); // the sign-in page lives at a secret address, so there is no public page to send the owner to
  }, [router]);

  if (!me) {
    return (
      <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "#FAFAFB", color: "#8A919C", fontSize: 14 }}>
        Loading…
      </div>
    );
  }
  return <AdminCtx.Provider value={{ me, counts, refreshCounts, logout }}>{children}</AdminCtx.Provider>;
}
