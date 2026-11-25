// One arrow icon for every link on the site, drawn as SVG so it stays sharp and matches the text colour.
// It sizes itself to the surrounding text and nudges 2px on hover (see .arw in globals.css).
export default function Arrow({ dir = "right", size = "1em" }: { dir?: "right" | "left"; size?: string }) {
  return (
    <svg
      className={"arw arw-" + dir}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {dir === "left" ? <path d="M19 12H5m7 7-7-7 7-7" /> : <path d="M5 12h14m-7-7 7 7-7 7" />}
    </svg>
  );
}
