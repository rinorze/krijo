// The Krijo Studio logo. The shapes come from brand/logo/build_logo.py; see brand/kit/krijo-logo-guide.pdf for usage.
import { ICON, LOGO, LOGO_SMALL, WORDMARK } from "./logoPaths";

/** The one-line logo. Decorative: the link or text around it must carry the name. */
export function Wordmark({ height = 21, color = "#0B2A5C" }: { height?: number; color?: string }) {
  return (
    <svg
      width={Math.round(height * WORDMARK.ratio * 10) / 10}
      height={height}
      viewBox={WORDMARK.viewBox}
      fill={color}
      aria-hidden="true"
      focusable="false"
      style={{ display: "block", flex: "none" }}
    >
      <path fillRule="evenodd" d={WORDMARK.d} />
    </svg>
  );
}

/** The full two-line logo. Under 120px wide it uses the version drawn for small sizes. Keep it at 64px or more. */
export function StackedLogo({ width = 120, color = "#0B2A5C" }: { width?: number; color?: string }) {
  const logo = width < 120 ? LOGO_SMALL : LOGO;
  return (
    <svg
      width={width}
      height={Math.round((width / logo.ratio) * 10) / 10}
      viewBox={logo.viewBox}
      fill={color}
      aria-hidden="true"
      focusable="false"
      style={{ display: "block", flex: "none" }}
    >
      <path fillRule="evenodd" d={logo.d} />
    </svg>
  );
}

/** The full logo on a navy tile, for small spots beside the name. Keep it at 44px or more so STUDIO stays readable. */
export function LogoIcon({ size = 44 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${ICON.size} ${ICON.size}`}
      aria-hidden="true"
      focusable="false"
      style={{ display: "block", flex: "none" }}
    >
      <rect width={ICON.size} height={ICON.size} rx={ICON.radius} fill="#0B2A5C" />
      <path transform={ICON.transform} fillRule="evenodd" fill="#FFFFFF" d={ICON.d} />
    </svg>
  );
}
