"use client";
// Vercel Web Analytics: cookie-free page views. The owner panel and the client portal are not counted.
import { Analytics } from "@vercel/analytics/next";

export default function SiteAnalytics() {
  return <Analytics beforeSend={(e) => (/^\/(admin|portal)(\/|$)/.test(new URL(e.url).pathname) ? null : e)} />;
}
