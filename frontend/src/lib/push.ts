// Phone and browser alerts for the owner (Web Push). The service worker lives at /admin-sw.js.
import { adminApi } from "@/components/AdminProvider";

export type PushStatus = {
  enabled: boolean;
  public_key: string;
  devices: { id: number; device: string; endpoint: string; created_at: string; last_ok_at: string | null }[];
};

export const pushSupported = () =>
  typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

/** iPhone and iPad only allow push from an app added to the Home Screen. */
export const isIOS = () => typeof navigator !== "undefined" && /iPhone|iPad|iPod/.test(navigator.userAgent);
export const isStandalone = () =>
  typeof window !== "undefined" &&
  (window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true);

export async function swRegistration() {
  return navigator.serviceWorker.register("/admin-sw.js", { scope: "/admin" });
}

function keyBytes(b64: string) {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

export function deviceName() {
  const ua = navigator.userAgent;
  const kind = /iPhone/.test(ua) ? "iPhone" : /iPad/.test(ua) ? "iPad" : /Android/.test(ua) ? "Android" : /Mac/.test(ua) ? "Mac" : /Windows/.test(ua) ? "Windows" : "Browser";
  const app = /Edg\//.test(ua) ? "Edge" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "";
  return [kind, app].filter(Boolean).join(" · ");
}

/** Ask for permission, subscribe this device and save it on the server. Returns the endpoint. */
export async function enablePush(publicKey: string): Promise<string> {
  const perm = await Notification.requestPermission();
  if (perm !== "granted") throw new Error("Notifications are blocked for this site. Allow them in the browser or phone settings, then try again.");
  const reg = await swRegistration();
  await navigator.serviceWorker.ready;
  const sub =
    (await reg.pushManager.getSubscription()) ??
    (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(publicKey) }));
  const json = sub.toJSON() as { endpoint: string; keys: { p256dh: string; auth: string } };
  await adminApi("/api/admin/push", { body: { endpoint: json.endpoint, keys: json.keys, device: deviceName() } });
  return json.endpoint;
}

export async function currentEndpoint(): Promise<string | null> {
  if (!pushSupported()) return null;
  const reg = await navigator.serviceWorker.getRegistration("/admin");
  const sub = await reg?.pushManager.getSubscription();
  return sub?.endpoint ?? null;
}
