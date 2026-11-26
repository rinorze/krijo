// Shell for the Privacy and Terms pages: site nav, a reading column, site footer.
import type { ReactNode } from "react";
import { A } from "@/dc/runtime";
import SiteFooter from "@/dc/SiteFooter";
import SiteNav from "@/dc/SiteNav";
import "./Legal.css";

export const LEGAL_UPDATED = "26 nëntor 2026";

export default function LegalPage({ title, lead, crumb, children }: { title: string; lead: string; crumb: string; children: ReactNode }) {
  return (
    <div className="pg-legal" style={{ display: "contents" }}>
      <div className="k">
        <SiteNav current="" />
        <main id="main" className="wrap">
          <header className="lg-head">
            <nav className="crumb" aria-label="Ku jeni">
              <A href="/">Ballina</A>
              {" / "}
              <span style={{ color: "#111318" }}>{crumb}</span>
            </nav>
            <h1>{title}</h1>
            <p className="lead">{lead}</p>
            <span className="meta">Përditësuar më {LEGAL_UPDATED}</span>
          </header>
          <div className="lg-body">{children}</div>
        </main>
        <SiteFooter band="no" />
      </div>
    </div>
  );
}
