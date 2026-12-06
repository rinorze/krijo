// Albanian 404 page for any address that does not exist.
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Faqja nuk u gjet · Krijo Studio", robots: { index: false } };

const links: [string, string][] = [
  ["Ballina", "/"],
  ["Shërbimet", "/sherbimet"],
  ["Çmimet", "/cmimet"],
  ["Kontakt", "/kontakt"],
];

export default function NotFound() {
  return (
    <main
      id="main"
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "20px",
        padding: "48px 16px",
        textAlign: "center",
        background: "#FFFFFF",
        color: "#111318",
      }}
    >
      <Link href="/" style={{ fontWeight: 600, fontSize: "17px", color: "#111318", textDecoration: "none" }}>
        Krijo Studio
      </Link>
      <span style={{ fontSize: "13px", fontWeight: 600, color: "#2458B3" }}>404</span>
      <h1 style={{ margin: 0, fontSize: "clamp(32px, 6vw, 52px)", lineHeight: 1.08, letterSpacing: "-0.03em", maxWidth: "640px" }}>
        Kjo faqe nuk ekziston.
      </h1>
      <p style={{ margin: 0, fontSize: "17px", lineHeight: 1.55, color: "#4B525C", maxWidth: "460px" }}>
        Ndoshta adresa ka një gabim, ose faqja është zhvendosur. Provoni njërën nga këto, ose na shkruani.
      </p>
      <nav aria-label="Faqet kryesore" style={{ display: "flex", flexWrap: "wrap", gap: "10px", justifyContent: "center" }}>
        {links.map(([t, h], i) => (
          <Link key={h} href={h} className={i === 0 ? "btn" : "btn w"}>
            {t}
          </Link>
        ))}
      </nav>
    </main>
  );
}
