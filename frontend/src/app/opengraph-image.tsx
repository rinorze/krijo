// The image shown when a krijo.studio link is shared on WhatsApp, Facebook, LinkedIn or X.
import { ImageResponse } from "next/og";

export const alt = "Krijo Studio: uebsajte, brende dhe asistentë AI për bizneset në Kosovë, Shqipëri dhe Maqedoni të Veriut";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#0B2A5C",
          color: "#FFFFFF",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ display: "flex", fontSize: 64, letterSpacing: "-0.05em" }}>
            krijo<span style={{ color: "#7EA4EC" }}>.</span>
          </div>
          <div style={{ display: "flex", fontSize: 26, color: "#C9D6EC", paddingLeft: 18, borderLeft: "2px solid #2F4F86" }}>studio</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ display: "flex", fontSize: 72, lineHeight: 1.05, letterSpacing: "-0.04em", maxWidth: 980 }}>
            Uebsajte që sjellin klientë, jo vetëm vizita.
          </div>
          <div style={{ display: "flex", fontSize: 30, color: "#C9D6EC" }}>Uebsajte · Brende · Asistentë AI · Çmim fiks me shkrim</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, color: "#9DB8EC" }}>
          <span>krijo.studio</span>
          <span>Kosovë · Shqipëri · Maqedoni e Veriut</span>
        </div>
      </div>
    ),
    size,
  );
}
