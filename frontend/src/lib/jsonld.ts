// JSON for an inline <script type="application/ld+json">. Escapes the characters that could
// close the tag or break the script, so text saved in the admin cannot inject HTML.
const ESC: Record<string, string> = {
  "<": "\\u003c",
  ">": "\\u003e",
  "&": "\\u0026",
  "\u2028": "\\u2028",
  "\u2029": "\\u2029",
};

export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/[<>&\u2028\u2029]/g, (c) => ESC[c]);
}
