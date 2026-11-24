// @ts-nocheck
"use client";
 
// Generated from docs/design-canvas/AdminSide.dc.html, then edited by hand where the page talks to the API.
import { Fragment } from "react";
import { A, DCLogic, on, useDC } from "./runtime";
import { useAdmin } from "@/components/AdminProvider";
import { CHANNEL, dayKey, dayShort, initials, time } from "@/lib/fmt";

import "./AdminSide.css";

export class Logic extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { q: "" };
  }
  renderVals() {
    const cur = this.props.current ?? "overview";
    const q = this.state.q.trim().toLowerCase();
    const I = {
      overview: "M4 13h6V4H4zM14 20h6v-9h-6zM14 8h6V4h-6zM4 20h6v-3H4z",
      leads: "M4 5h16l-6 7v6l-4 2v-8z",
      bookings: "M5 5h14v15H5zM5 10h14M9 3v4M15 3v4",
      clients: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M17 11a3 3 0 1 0 0-6M22 21a6 6 0 0 0-4-5.6",
      projects: "M3 7h7l2 2h9v10H3z",
      invoices: "M7 3h10v18l-5-3-5 3zM10 8h4M10 12h4",
      content: "M4 5h16v14H4zM4 9h16M9 9v10",
      templates: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
      brand: "M12 3a9 9 0 1 0 0 18c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.4A4.6 4.6 0 0 0 21 9.8C21 6 17 3 12 3zM7.5 12a1 1 0 1 0 0-2M10.5 8a1 1 0 1 0 0-2M15 8a1 1 0 1 0 0-2",
      portal: "M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7zM9 12l2 2 4-4",
      settings:
        "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7 7 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z",
      security: "M6 11h12v9H6zM8 11V8a4 4 0 1 1 8 0v3",
    };
    const c = this.props.counts || {};
    const item = (id, label, href, count, hot) => ({
      label,
      href,
      icon: I[id],
      count: count || "",
      hasCount: !!count,
      cbg: hot ? "#0B2A5C" : "#EFF1F3",
      cfg: hot ? "#FFFFFF" : "#6E7580",
      current: id === cur ? "page" : "false",
    });
    const G = [
      {
        label: "Workspace",
        items: [
          item("overview", "Overview", "/admin"),
          item("leads", "Leads", "/admin/leads", c.leads, c.new_leads > 0),
          item("bookings", "Bookings", "/admin/bookings", c.bookings, c.bookings > 0),
          item("clients", "Clients", "/admin/clients", c.clients),
          item("projects", "Projects", "/admin/projects", c.projects),
          item("invoices", "Invoices", "/admin/invoices", c.invoices, c.invoices > 0),
        ],
      },
      { label: "Website", items: [item("content", "Content", "/admin/content"), item("templates", "Templates", "/admin/templates"), item("brand", "Brand kit", "/admin/brand")] },
      { label: "Clients", items: [item("portal", "Client portal", "/admin/portal")] },
      { label: "Account", items: [item("settings", "Settings", "/admin/settings"), item("security", "Security", "/admin/security")] },
    ];
    const groups = G.map((g) => ({ ...g, items: g.items.filter((i) => !q || i.label.toLowerCase().includes(q)) })).filter(
      (g) => g.items.length,
    );
    const nb = c.next_booking;
    const isToday = nb && dayKey(nb.starts_at) === dayKey(new Date());
    return {
      hasNext: !!nb,
      nextWhen: nb ? (isToday ? "Next today · " : "Next · " + dayShort(nb.starts_at) + ", ") + time(nb.starts_at) : "",
      nextTitle: nb ? nb.title + " · " + (nb.business || nb.contact_name) : "",
      nextSub: nb ? (CHANNEL[nb.channel] || nb.channel) + " · " + Math.round((new Date(nb.ends_at) - new Date(nb.starts_at)) / 60000) + " min" : "",
      meName: this.props.me?.name || "Owner",
      meIni: initials(this.props.me?.name),
      logout: this.props.logout,
      q: this.state.q,
      setQ: (e) => this.setState({ q: e.target.value }),
      groups,
      noHits: groups.length === 0,
    };
  }
}

export default function AdminSide(props: any) {
  const admin = useAdmin();
  const $v: any = useDC(Logic, { ...props, counts: admin?.counts, me: admin?.me, logout: admin?.logout });
  return (
    <div className="pg-adminside" style={{ display: "contents" }}>
      <nav
        className="as"
        aria-label="Panel navigation"
        style={{
          background: "#FAFAFB",
          borderRight: "1px solid #E6E8EC",
          boxSizing: "border-box",
          width: "100%",
          minHeight: "100vh",
          padding: "14px 12px",
          display: "flex",
          flexDirection: "column",
          gap: "2px",
        }}
      >
        <A href="/admin" style={{ display: "flex", alignItems: "center", gap: "10px", padding: "6px 8px 14px" }}>
          <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true">
            <rect width="32" height="32" rx="8" fill="#0B2A5C" />
            <circle cx="11" cy="16" r="4.4" fill="#FFFFFF" />
            <circle cx="21" cy="16" r="4.4" fill="#FFFFFF" />
            <rect x="11" y="14.7" width="10" height="2.6" fill="#FFFFFF" />
          </svg>{" "}
          <span style={{ flex: "1", display: "flex", flexDirection: "column" }}>
            <b style={{ fontSize: "14px", fontWeight: "600", letterSpacing: "-0.01em" }}>Krijo Studio</b>
            <span style={{ fontSize: "12px", color: "#8A919C" }}>Owner workspace</span>
          </span>{" "}
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#9AA0A9"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M8 9l4-4 4 4M8 15l4 4 4-4" />
          </svg>
        </A>{" "}
        <label className="as-s" style={{ marginBottom: "8px" }}>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-4-4" />
          </svg>
          <input type="search" value={$v.q ?? ""} onChange={$v.setQ} placeholder="Search" aria-label="Search the panel" />
          <span
            style={{
              fontSize: "11px",
              fontWeight: "600",
              color: "#9AA0A9",
              padding: "1px 5px",
              borderRadius: "4px",
              boxShadow: "inset 0 0 0 1px #E6E8EC",
            }}
          >
            ⌘K
          </span>
        </label>
        {($v.groups ?? []).map((g: any, g$i: number) => (
          <Fragment key={g$i}>
            <span
              style={{
                padding: "12px 10px 4px",
                fontSize: "11px",
                fontWeight: "600",
                letterSpacing: ".04em",
                textTransform: "uppercase",
                color: "#9AA0A9",
              }}
            >
              {g.label}
            </span>
            {(g.items ?? []).map((i: any, i$i: number) => (
              <Fragment key={i$i}>
                <A className="as-i" href={i.href} aria-current={i.current}>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d={i.icon} />
                  </svg>
                  <span style={{ flex: "1" }}>{i.label}</span>
                  {on(i.hasCount) && (
                    <>
                      <span
                        style={{
                          fontSize: "11px",
                          fontWeight: "600",
                          minWidth: "20px",
                          height: "20px",
                          padding: "0 6px",
                          borderRadius: "999px",
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          background: `${i.cbg}`,
                          color: `${i.cfg}`,
                        }}
                      >
                        {i.count}
                      </span>
                    </>
                  )}
                </A>
              </Fragment>
            ))}
          </Fragment>
        ))}
        {on($v.noHits) && (
          <>
            <span style={{ padding: "10px", fontSize: "13px", color: "#8A919C" }}>No page matches “{$v.q}”.</span>
          </>
        )}
        <div style={{ flex: "1" }} />{" "}
        {on($v.hasNext) && (
        <A
          href="/admin/bookings"
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "4px",
            margin: "10px 0",
            padding: "12px",
            borderRadius: "10px",
            background: "#FFFFFF",
            boxShadow: "inset 0 0 0 1px #E6E8EC",
          }}
        >
          <span style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "11px", fontWeight: "600", color: "#2458B3" }}>
            <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#1F9D61" }} />
            {$v.nextWhen}
          </span>{" "}
          <span style={{ fontSize: "13px", fontWeight: "600" }}>{$v.nextTitle}</span>{" "}
          <span style={{ fontSize: "12px", color: "#8A919C" }}>{$v.nextSub}</span>
        </A>
        )}
        <A className="as-i" href="/">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
          </svg>
          <span>View live site</span>
        </A>{" "}
        <button type="button" className="as-i" onClick={$v.logout} style={{ border: 0, background: "transparent", width: "100%", cursor: "pointer", font: "inherit", textAlign: "left" }}>
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M15 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M10 16l-4-4 4-4M6 12h10" />
          </svg>
          <span>Sign out</span>
        </button>{" "}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "12px 8px 2px",
            marginTop: "6px",
            borderTop: "1px solid #E6E8EC",
          }}
        >
          <span
            style={{
              width: "30px",
              height: "30px",
              borderRadius: "50%",
              background: "#EDF2FF",
              color: "#0B2A5C",
              display: "grid",
              placeItems: "center",
              fontSize: "12px",
              fontWeight: "600",
            }}
          >
            {$v.meIni}
          </span>{" "}
          <span style={{ display: "flex", flexDirection: "column" }}>
            <b style={{ fontSize: "13px", fontWeight: "600" }}>{$v.meName}</b>
            <span style={{ fontSize: "12px", color: "#8A919C" }}>Owner · 2-step sign-in</span>
          </span>
        </div>
      </nav>
    </div>
  );
}
