"use client";
// Printable invoice for the owner: /admin/invoices/<id>. Use the browser's print dialog to save a PDF.
import { useParams } from "next/navigation";
import { useEffect } from "react";
import { useLoad } from "@/components/admin/ui";
import InvoiceDoc, { type InvoiceData } from "@/components/InvoiceDoc";

export default function InvoicePrint() {
  const { id } = useParams<{ id: string }>();
  const one = useLoad<InvoiceData>(/^\d+$/.test(id) ? `/api/admin/invoices/${id}` : null);
  useEffect(() => {
    if (one.data) document.title = `${one.data.invoice.number} · ${one.data.client.name}`;
  }, [one.data]);
  if (!one.data) return <p style={{ padding: 32, fontFamily: "system-ui", color: "#5B6270" }}>{one.err || "Loading…"}</p>;
  return <InvoiceDoc data={one.data} />;
}
