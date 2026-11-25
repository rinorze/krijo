"use client";
// Owner sign-in: email + password, then an authenticator code. First sign-in sets up the authenticator app and
// shows recovery codes once. Visual style follows docs/design-canvas/AdminLogin.dc.html.
import Arrow from "@/components/Arrow";
import Link from "next/link";
import { useRouter } from "next/navigation";
import QRCode from "qrcode";
import { useEffect, useState, type CSSProperties } from "react";
import { api as baseApi } from "@/lib/api";

const api: typeof baseApi = (path, opts = {}) => baseApi(path, { lang: "en", ...opts });

type Step = "password" | "setup" | "code" | "recovery";

const field: CSSProperties = { height: 46, padding: "0 14px", border: "1px solid #D9DCE1", borderRadius: 10, fontSize: 15, width: "100%" };
const primary: CSSProperties = {
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  gap: 8,
  height: 46,
  border: 0,
  borderRadius: 10,
  background: "#0B2A5C",
  color: "#FFFFFF",
  fontWeight: 600,
  fontSize: 15,
  cursor: "pointer",
  width: "100%",
};
const label: CSSProperties = { display: "flex", flexDirection: "column", gap: 6, fontSize: 14, fontWeight: 500 };

function nextPath(): string {
  const n = new URLSearchParams(window.location.search).get("next") || "/admin";
  return n.startsWith("/admin") && !n.startsWith("/admin/login") ? n : "/admin";
}

export default function AdminLogin() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [useRecovery, setUseRecovery] = useState(false);
  const [setup, setSetup] = useState<{ secret: string; uri: string; qr: string } | null>(null);
  const [codes, setCodes] = useState<string[]>([]);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  // already signed in? go straight to the panel
  useEffect(() => {
    api("/api/auth/me")
      .then(() => router.replace(nextPath()))
      .catch(() => {});
  }, [router]);

  async function run(fn: () => Promise<void>) {
    setErr("");
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  const signIn = (e: { preventDefault: () => void }) => {
    e.preventDefault();
    run(async () => {
      const r = await api<{ step: "setup" | "code" }>("/api/auth/login", { body: { email, password } });
      setPassword("");
      if (r.step === "setup") {
        const s = await api<{ secret: string; uri: string }>("/api/auth/totp/setup", { method: "POST" });
        const qr = await QRCode.toDataURL(s.uri, { margin: 1, width: 200, color: { dark: "#111318", light: "#FFFFFF" } });
        setSetup({ ...s, qr });
        setStep("setup");
      } else setStep("code");
    });
  };

  const verify = (e: { preventDefault: () => void }) => {
    e.preventDefault();
    run(async () => {
      const r = await api<{ ok: boolean; recovery_codes: string[] | null }>("/api/auth/verify", { body: { code: code.replace(/\s/g, "") } });
      if (r.recovery_codes?.length) {
        setCodes(r.recovery_codes);
        setStep("recovery");
      } else router.replace(nextPath());
    });
  };

  const stored = () =>
    run(async () => {
      await api("/api/admin/security/recovery-stored", { method: "POST" });
      router.replace(nextPath());
    });

  const title = { password: "Sign in", setup: "Set up your authenticator", code: "Two-step check", recovery: "Save your recovery codes" }[step];
  const sub = {
    password: "Krijo Panel · owner access",
    setup: "Scan the code with Google Authenticator, 1Password or any authenticator app, then enter the 6-digit code.",
    code: useRecovery ? "Enter one of your recovery codes. Each code works once." : "Enter the 6-digit code from your authenticator app.",
    recovery: "Each code signs you in once if you lose your phone. They will not be shown again.",
  }[step];

  return (
    <div
      style={{
        color: "#111318",
        background: "#FAFAFB",
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "48px 16px",
      }}
    >
      <main style={{ width: "100%", maxWidth: 420, display: "flex", flexDirection: "column", gap: 20 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "center" }}>
          <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
            <rect width="32" height="32" rx="8" fill="#0B2A5C" />
            <circle cx="11" cy="16" r="4.4" fill="#FFFFFF" />
            <circle cx="21" cy="16" r="4.4" fill="#FFFFFF" />
            <rect x="11" y="14.7" width="10" height="2.6" fill="#FFFFFF" />
          </svg>
          <b style={{ fontSize: 20, fontWeight: 600, letterSpacing: "-0.03em" }}>Krijo Panel</b>
        </div>
        <div
          style={{
            background: "#FFFFFF",
            border: "1px solid #E6E8EC",
            borderRadius: 14,
            padding: 32,
            boxShadow: "0 0 0 1px rgba(17,19,24,.03), 0 24px 56px rgba(17,19,24,.08)",
            display: "flex",
            flexDirection: "column",
            gap: 18,
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 600, letterSpacing: "-0.02em" }}>{title}</h1>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: "#6E7580" }}>{sub}</p>
          </div>

          {step === "password" && (
            <form onSubmit={signIn} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <label style={label}>
                Email
                <input style={field} type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </label>
              <label style={label}>
                Password
                <input
                  style={field}
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </label>
              <button type="submit" style={{ ...primary, opacity: busy ? 0.6 : 1 }} disabled={busy}>
                {busy ? "Checking…" : "Continue"}
              </button>
            </form>
          )}

          {step === "setup" && setup && (
            <div style={{ display: "flex", flexDirection: "column", gap: 14, alignItems: "center" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={setup.qr} width={200} height={200} alt="QR code for your authenticator app" style={{ borderRadius: 8 }} />
              <details style={{ fontSize: 13, color: "#6E7580", alignSelf: "stretch" }}>
                <summary style={{ cursor: "pointer" }}>Can’t scan? Enter the key by hand</summary>
                <code style={{ display: "block", marginTop: 8, padding: 10, borderRadius: 8, background: "#F4F5F7", wordBreak: "break-all", color: "#111318" }}>
                  {setup.secret}
                </code>
              </details>
            </div>
          )}

          {(step === "setup" || step === "code") && (
            <form onSubmit={verify} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <label style={label}>
                {useRecovery ? "Recovery code" : "6-digit code"}
                <input
                  style={{ ...field, fontSize: 20, letterSpacing: useRecovery ? "0.05em" : "0.3em", textAlign: "center" }}
                  inputMode={useRecovery ? "text" : "numeric"}
                  autoComplete="one-time-code"
                  autoFocus
                  required
                  maxLength={useRecovery ? 20 : 7}
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                />
              </label>
              <button type="submit" style={{ ...primary, opacity: busy ? 0.6 : 1 }} disabled={busy}>
                {busy ? "Checking…" : "Verify and continue"}
              </button>
              {step === "code" && (
                <button
                  type="button"
                  onClick={() => {
                    setUseRecovery(!useRecovery);
                    setCode("");
                    setErr("");
                  }}
                  style={{ border: 0, background: "none", color: "#2458B3", fontSize: 14, fontWeight: 600, cursor: "pointer" }}
                >
                  {useRecovery ? "Use authenticator code instead" : "Lost your phone? Use a recovery code"}
                </button>
              )}
            </form>
          )}

          {step === "recovery" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                  gap: 8,
                  padding: 16,
                  borderRadius: 10,
                  background: "#F4F5F7",
                  fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                  fontSize: 15,
                }}
              >
                {codes.map((c) => (
                  <span key={c}>{c}</span>
                ))}
              </div>
              <button
                type="button"
                onClick={() => navigator.clipboard?.writeText(codes.join("\n"))}
                style={{ ...primary, background: "#FFFFFF", color: "#111318", boxShadow: "inset 0 0 0 1px #D9DCE1" }}
              >
                Copy codes
              </button>
              <button type="button" onClick={stored} style={primary} disabled={busy}>
                I’ve saved them, open the panel
              </button>
            </div>
          )}

          {err && (
            <p role="alert" style={{ margin: 0, fontSize: 14, color: "#B3261E" }}>
              {err}
            </p>
          )}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8, padding: "0 8px", fontSize: 13, lineHeight: 1.5, color: "#6E7580" }}>
          <span>✓ Password and authenticator code on every new device</span>
          <span>✓ 5 wrong passwords, then a 15-minute lock</span>
          <span>✓ Every sign-in is written to the security log</span>
        </div>
        <Link href="/" style={{ alignSelf: "center", fontSize: 14, color: "#111318", textDecoration: "none" }}>
          <Arrow dir="left" /> Back to krijo.studio
        </Link>
      </main>
    </div>
  );
}
