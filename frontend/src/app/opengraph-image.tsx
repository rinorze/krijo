// The image shown when a krijo.studio link is shared on WhatsApp, Facebook, LinkedIn or X.
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Krijo Studio: uebsajte, brende dhe asistentë AI për bizneset në Kosovë, Shqipëri dhe Maqedoni të Veriut";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Inter, the site's typeface (SIL Open Font License). Share images can't use next/font, so they read the files.
const font = (file: string) => readFile(join(process.cwd(), "assets", file));

export default async function Image() {
  const [regular, semibold] = await Promise.all([font("Inter-Regular.ttf"), font("Inter-SemiBold.ttf")]);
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
          fontFamily: "Inter",
          color: "#FFFFFF",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <svg width="64" height="64" viewBox="0 0 32 32">
            <rect width="32" height="32" rx="8" fill="#FFFFFF" />
            <circle cx="11" cy="16" r="4.4" fill="#0B2A5C" />
            <circle cx="21" cy="16" r="4.4" fill="#0B2A5C" />
            <rect x="11" y="14.7" width="10" height="2.6" fill="#0B2A5C" />
          </svg>
          <div style={{ display: "flex", fontSize: 48, fontWeight: 600, letterSpacing: "-0.035em" }}>Krijo Studio</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 76, fontWeight: 600, lineHeight: 1.04, letterSpacing: "-0.045em" }}>
            <span>Uebsajte që sjellin klientë,</span>
            <span style={{ color: "#8FA6CC" }}>jo vetëm vizita.</span>
          </div>
          <div style={{ display: "flex", fontSize: 30, color: "#C9D6EC" }}>Uebsajte · Brende · Asistentë AI · Çmim fiks me shkrim</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24, color: "#9DB8EC" }}>
          <span>krijo.studio</span>
          <span>Kosovë · Shqipëri · Maqedoni e Veriut</span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Inter", data: regular, style: "normal", weight: 400 },
        { name: "Inter", data: semibold, style: "normal", weight: 600 },
      ],
    },
  );
}
