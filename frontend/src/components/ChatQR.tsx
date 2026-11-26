"use client";
// A QR code that opens a WhatsApp chat, so someone on a computer can continue on their phone.
// Shown only on wide screens (on a phone the button itself opens WhatsApp).
import { useEffect, useState } from "react";
import QRCode from "qrcode";

export default function ChatQR({ url, label }: { url: string; label: string }) {
  const [svg, setSvg] = useState("");
  useEffect(() => {
    let live = true;
    QRCode.toString(url, { type: "svg", margin: 0, errorCorrectionLevel: "M", color: { dark: "#111318", light: "#FFFFFF" } })
      .then((s) => live && setSvg(s))
      .catch(() => live && setSvg(""));
    return () => {
      live = false;
    };
  }, [url]);
  if (!svg) return null;
  return (
    <figure className="chat-qr" style={{ margin: 0, display: "flex", alignItems: "center", gap: "14px" }}>
      <span role="img" aria-label={label} style={{ width: "92px", height: "92px", flex: "none" }} dangerouslySetInnerHTML={{ __html: svg }} />
      <figcaption className="xs">Jeni në kompjuter? Skanojeni me telefon dhe vazhdoni në WhatsApp.</figcaption>
    </figure>
  );
}
