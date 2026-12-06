"use client";
// Vercel Web Analytics: cookie-free page views. The owner panel and the client portal are not counted.
// Off unless NEXT_PUBLIC_VERCEL_ANALYTICS=1: with Web Analytics disabled in Vercel the script 404s on every page.
// To turn it on, enable Web Analytics for the project in Vercel, then set the variable and redeploy.
import { Analytics } from "@vercel/analytics/next";

const ON = process.env.NEXT_PUBLIC_VERCEL_ANALYTICS === "1";

export default function SiteAnalytics() {
  if (!ON) return null;
  return <Analytics beforeSend={(e) => (/^\/(admin|portal)(\/|$)/.test(new URL(e.url).pathname) ? null : e)} />;
}
