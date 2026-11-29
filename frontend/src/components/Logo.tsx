// The Krijo Studio logo. The shapes come from brand/logo/build_logo.py; see brand/kit/krijo-logo-guide.pdf for usage.
import { ICON, ICON_SMALL, WORDMARK } from "./logoPaths";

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

/** The icon: a tall K on a low bar. At 48px or less it uses the version drawn for small sizes. */
export function LogoIcon({ size = 32 }: { size?: number }) {
  const icon = size <= 48 ? ICON_SMALL : ICON;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${icon.size} ${icon.size}`}
      aria-hidden="true"
      focusable="false"
      style={{ display: "block", flex: "none" }}
    >
      <rect width={icon.size} height={icon.size} rx={icon.radius} fill="#0B2A5C" />
      <path transform={icon.transform} fillRule="evenodd" fill="#FFFFFF" d={icon.d} />
    </svg>
  );
}
