// English and German copies of the public site, generated from the Albanian source.
//
// The Albanian components stay the only source. This script finds every piece of user-facing text in them,
// looks it up in src/i18n/<lang>.json (id -> translation) and writes translated copies to src/i18n/gen/<lang>/,
// plus the route files under src/app/<lang>/. Text without a translation stays Albanian and is listed.
//
//   node scripts/i18n.mjs              regenerate everything (runs before dev and build)
//   node scripts/i18n.mjs --missing en list untranslated text for one language as "id<TAB>Albanian"
//   node scripts/i18n.mjs --check      exit 1 if any language has missing text
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const SRC = path.join(ROOT, "src");
const rel = (p) => path.relative(ROOT, p).replace(/\\/g, "/");

export const LANGS = {
  en: { locale: "en-GB", og: "en_GB" },
  de: { locale: "de-DE", og: "de_DE" },
};

/** Source files (relative to src/) that get a translated copy. */
const FILES = [
  "dc/Main.tsx",
  "dc/Services.tsx",
  "dc/ServiceScenes.tsx",
  "dc/Ai.tsx",
  "dc/Pricing.tsx",
  "dc/Work.tsx",
  "dc/Case.tsx",
  "dc/About.tsx",
  "dc/Contact.tsx",
  "dc/SiteNav.tsx",
  "dc/SiteFooter.tsx",
  "components/SiteChat.tsx",
  "components/ProjectForm.tsx",
  "components/AuditBox.tsx",
  "components/Tools.tsx",
  "content/tools.ts",
  "content/defaults.ts",
  "content/prices.ts",
];

/** Code changes that are not text: number formats and where the euro sign goes. */
const planNames = (names) =>
  [/export const PR = data;/, `export const PR = { ...data, web: { ...data.web, biznes: { ...data.web.biznes, name: "${names[0]}" }, dyqan: { ...data.web.dyqan, name: "${names[1]}" }, custom: { ...data.web.custom, name: "${names[2]}" }, redesign: { ...data.web.redesign, name: "${names[3]}" } }, ai: { ...data.ai, rezervime: { ...data.ai.rezervime, name: "${names[4]}" } } };`];
const PATCHES = {
  en: [[/"nga " \+ /g, '"from " + '], [/"\/muaj"/g, '"/month"'], [/l: "TVSH"/, 'l: "VAT"'], [/toLocaleString\("de-DE"\)/g, 'toLocaleString("en-GB")'], planNames(["Business", "Shop", "Custom", "Redesign", "Bookings"])],
  de: [
    [/"nga " \+ /g, '"ab " + '],
    [/"\/muaj"/g, '"/Monat"'],
    [/l: "TVSH"/, 'l: "MwSt."'],
    planNames(["Business", "Shop", "Individuell", "Redesign", "Termine"]),
    [/return "€" \+ n\.toLocaleString\("de-DE"\);/g, 'return n.toLocaleString("de-DE") + "\u00a0€";'],
    [/st\.cur === "EUR" \? "€" \+ n :/g, 'st.cur === "EUR" ? n + "\u00a0€" :'],
    [/const fmt = \(v\) => "€" \+ v;/g, 'const fmt = (v) => v + "\u00a0€";'],
  ],
};

/** Public pages: Albanian path, page component, meta id, English and German paths. Blog and legal pages stay Albanian. */
export const ROUTES = [
  { sq: "/", comp: "dc/Main", page: "home", en: "/en", de: "/de" },
  { sq: "/sherbimet", comp: "dc/Services", page: "services", en: "/en/services", de: "/de/leistungen" },
  { sq: "/ai", comp: "dc/Ai", page: "ai", en: "/en/ai-chatbot", de: "/de/ki-chatbot" },
  { sq: "/cmimet", comp: "dc/Pricing", page: "pricing", en: "/en/pricing", de: "/de/preise" },
  { sq: "/punet", comp: "dc/Work", page: "work", en: "/en/work", de: "/de/projekte" },
  { sq: "/punet/vita-dental", comp: "dc/Case", page: "case", en: "/en/work/vita-dental", de: "/de/projekte/vita-dental" },
  { sq: "/rreth-nesh", comp: "dc/About", page: "about", en: "/en/about", de: "/de/ueber-uns" },
  { sq: "/kontakt", comp: "dc/Contact", page: "contact", en: "/en/contact", de: "/de/kontakt" },
];

// ---------------------------------------------------------------- finding text

const SKIP_ATTR = new Set(["className", "style", "href", "src", "id", "key", "type", "rel", "target", "role", "name", "autoComplete", "inputMode", "htmlFor", "width", "height", "viewBox", "d", "fill", "stroke", "strokeWidth", "strokeLinecap", "strokeLinejoin", "data-k", "method", "action", "lang", "sizes", "loading", "decoding", "accept", "pattern", "enterKeyHint", "preserveAspectRatio"]);
const SKIP_PROP = new Set(["className", "href", "src", "id", "key", "bg", "fg", "color", "icon", "slug", "path", "cls", "tone", "img", "logo", "url", "k", "anchor", "lang", "code3", "rel"]);
const SKIP_CALLS = /^(api|adminApi|fetch|require|setTimeout|clearTimeout|matchMedia|window.matchMedia|cacheTag|cacheLife|useCopy|t|ed|new URL|URL|Error)$|\.(querySelector|querySelectorAll|addEventListener|removeEventListener|getItem|setItem|removeItem|closest|getElementById|startsWith|endsWith|includes|split|replace|match|test|toLocaleString|toLocaleDateString|get|set|has|delete|append|scrollTo|scrollIntoView|focus)$/;

const hash = (s) => {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
  return h.toString(36).padStart(7, "0");
};

const looksLikeText = (s) => {
  const t = s.trim();
  if (!/[A-Za-zËÇëç]{2}/.test(t)) return false;
  if (/^(https?:|mailto:|tel:|viber:|\/(?!\s)|#|@|\.{1,2}\/)/.test(t)) return false;
  if (/rgba?\(|var\(--|gradient\(|cubic-bezier|\d(px|rem|ms)\b|^[a-z-]+\(/.test(t)) return false;
  if (/^[a-z0-9_.:-]+$/.test(t)) return false; // css classes, keys, ids
  if (/^[MmLl]\s?-?\d/.test(t) || /^\(?[a-z-]+:\s/.test(t) || t === "noopener noreferrer") return false; // svg paths, media queries
  if (/^[A-Z0-9]{2,}$/.test(t)) return false; // codes like EUR, SEO
  if (/^[A-Z][A-Za-z]+$/.test(t)) return !NOT_TEXT.has(t); // one capitalised word: copy, unless it is code or a name
  return /\s/.test(t) || /[ëçËÇ]/.test(t) || /^[A-ZËÇ]/.test(t);
};
// Single capitalised words that are code or names, never copy (anything else capitalised is Albanian text).
const NOT_TEXT = new Set(["Escape", "Enter", "Tab", "Backspace", "Instagram", "Messenger", "WhatsApp", "Viber", "Email", "Facebook", "LinkedIn", "TikTok", "Google", "Figma", "Recraft", "Canva", "React", "Shopify", "Webflow", "Framer", "Vercel", "Netlify", "Cloudflare", "Claude", "Gemini", "Groq", "Make", "Resend", "Paysera", "Stripe", "PayPal", "Start", "Pro", "Standard", "Plus", "Logo", "Blog", "Studio", "Desktop", "Prizren", "Prishtina", "Krijo", "Inter", "Arial", "Helvetica", "Next", "Python", "Postgres", "Wolt", "Glovo", "Booking"]);

const keepMarked = (p) => {
  const sf = p.getSourceFile();
  return (ts.getLeadingCommentRanges(sf.text, p.getFullStart()) ?? []).some((c) => sf.text.slice(c.pos, c.end).includes("i18n: keep"));
};

/** Inside a statement marked "// i18n: keep": text that must stay Albanian, like values the backend reads. */
function kept(node) {
  for (let p = node.parent; p && !ts.isSourceFile(p); p = p.parent)
    if ((ts.isVariableStatement(p) || ts.isPropertyAssignment(p) || ts.isExpressionStatement(p)) && keepMarked(p)) return true;
  return false;
}

function skipped(node) {
  const parent = node.parent;
  if (kept(node)) return true;
  if (ts.isPropertyAssignment(parent) && parent.name === node) return true; // object key written as a string
  if (ts.isImportDeclaration(parent) || ts.isExportDeclaration(parent) || ts.isExternalModuleReference(parent)) return true;
  for (let p = parent; p; p = p.parent) {
    if (ts.isJsxAttribute(p)) return SKIP_ATTR.has(p.name.getText()) || /^on[A-Z]/.test(p.name.getText());
    if (ts.isPropertyAssignment(p) && SKIP_PROP.has(p.name.getText?.().replace(/["']/g, "") ?? "")) return true;
    if (ts.isCallExpression(p) || ts.isNewExpression(p)) {
      const callee = p.expression.getText();
      if (SKIP_CALLS.test(callee)) return true;
    }
    if (ts.isElementAccessExpression(p)) return true;
    if (ts.isBinaryExpression(p) && /^(===|!==|==|!=|in|instanceof)$/.test(p.operatorToken.getText())) return true;
    if (ts.isCaseClause(p) || ts.isTypeNode(p)) return true;
    if (ts.isBlock(p) || ts.isSourceFile(p)) break;
  }
  return false;
}

const norm = (s) => s.replace(/\s+/g, " ").trim();

/** Every translatable piece in a file: {id, text, start, end, kind, ...}. */
export function collect(file) {
  const src = fs.readFileSync(file, "utf8");
  const kind = file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true, kind);
  const out = [];
  const visit = (n) => {
    if (ts.isJsxText(n)) {
      const raw = n.getText();
      const text = norm(raw);
      if (text && /[A-Za-zËÇëç]{2}/.test(text)) out.push({ kind: "jsx", text, raw, start: n.getStart(), end: n.getEnd() });
      return;
    }
    if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) {
      if (ts.isExpressionStatement(n.parent)) return; // "use client"
      const inJsx = ts.isJsxExpression(n.parent) && /[A-Za-zËÇëç]{2}/.test(n.text) && !ts.isJsxAttribute(n.parent.parent); // {" sekonda"} between JSX
      if ((looksLikeText(n.text) || inJsx) && !skipped(n)) {
        const inAttr = ts.isJsxAttribute(n.parent);
        out.push({ kind: inAttr ? "attr" : "str", text: n.text, start: n.getStart(), end: n.getEnd() });
      }
      return;
    }
    if (ts.isTemplateExpression(n)) {
      const parts = [n.head.text, ...n.templateSpans.map((s) => s.literal.text)];
      let text = parts[0];
      n.templateSpans.forEach((_s, i) => (text += `{${i}}` + parts[i + 1]));
      if (looksLikeText(text.replace(/\{\d+\}/g, " ")) && /[A-Za-zËÇëç]{2}/.test(parts.join("")) && !skipped(n)) {
        out.push({ kind: "tpl", text, exprs: n.templateSpans.map((s) => s.expression.getText()), start: n.getStart(), end: n.getEnd() });
      }
      n.templateSpans.forEach((span) => visit(span.expression));
      return;
    }
    ts.forEachChild(n, visit);
  };
  visit(sf);
  for (const o of out) o.id = hash(o.text);
  const texts = new Set(out.map((o) => o.text));
  const look = (n) => {
    if ((ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) && texts.has(n.text) && !kept(n) && skipped(n) && !ts.isPropertyAssignment(n.parent))
      console.warn(`i18n warning: ${path.relative(SRC, file)} compares or keys on "${n.text}", which is also translated: the copies may not match`);
    ts.forEachChild(n, look);
  };
  look(sf);
  return { src, sf, items: out };
}

// ---------------------------------------------------------------- writing copies

const decode = (s) =>
  s.replace(/&apos;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#123;/g, "{").replace(/&#125;/g, "}").replace(/&lsquo;/g, "‘").replace(/&rsquo;/g, "’").replace(/&ldquo;/g, "“").replace(/&rdquo;/g, "”").replace(/&mdash;/g, "—").replace(/&ndash;/g, "–").replace(/&middot;/g, "·").replace(/&amp;/g, "&");
const jsxEscape = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\{/g, "&#123;").replace(/\}/g, "&#125;").replace(/ /g, "&nbsp;");
const tplEscape = (s) => s.replace(/\\/g, "\\\\").replace(/`/g, "\\`").replace(/\$\{/g, "\\${");

function render(item, value) {
  if (item.kind !== "jsx") value = item.text.match(/^\s*/)[0] + value.trim() + item.text.match(/\s*$/)[0]; // spaces around joined pieces stay
  if (item.kind === "jsx") {
    const lead = item.raw.match(/^\s*/)[0];
    const trail = item.raw.match(/\s*$/)[0];
    const keep = (ws) => (ws.includes("\n") ? "\n" : ws);
    return keep(lead) + jsxEscape(value) + keep(trail);
  }
  if (item.kind === "attr") return "{" + JSON.stringify(value) + "}";
  if (item.kind === "str") return JSON.stringify(value);
  // template: "{0}" placeholders may move
  const pieces = value.split(/\{(\d+)\}/);
  let s = "`" + tplEscape(pieces[0]);
  for (let i = 1; i < pieces.length; i += 2) s += "${" + item.exprs[Number(pieces[i])] + "}" + tplEscape(pieces[i + 1]);
  return s + "`";
}

const FILESET = new Set(FILES.map((f) => f.replace(/\.tsx?$/, "")));

function rewriteImports(code, fileRel, lang) {
  const dir = path.posix.dirname(fileRel);
  return code.replace(/(from\s+|import\s+)(["'])([^"']+)\2/g, (m, kw, q, spec) => {
    let target = null;
    if (spec.startsWith("@/")) target = spec.slice(2);
    else if (spec.startsWith(".")) target = path.posix.normalize(path.posix.join(dir, spec));
    if (target === null) return m;
    const bare = target.replace(/\.tsx?$/, "");
    if (!/\.\w+$/.test(bare) && FILESET.has(bare)) return `${kw}${q}@/i18n/gen/${lang}/${bare}${q}`;
    return `${kw}${q}@/${target}${q}`;
  });
}

function loadDict(lang) {
  const p = path.join(SRC, "i18n", `${lang}.json`);
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, "utf8")) : {};
}

const HEADER = (fileRel, lang) =>
  `// GENERATED by scripts/i18n.mjs from src/${fileRel} (${lang}). Do not edit: change the Albanian source or src/i18n/${lang}.json.\n`;

function generate(lang, dict, missing) {
  const outRoot = path.join(SRC, "i18n", "gen", lang);
  fs.rmSync(outRoot, { recursive: true, force: true });
  for (const f of FILES) {
    const { src, items } = collect(path.join(SRC, f));
    let code = "";
    let at = 0;
    for (const it of items) {
      const v = dict[it.id];
      code += src.slice(at, it.start);
      if (v === "=") code += src.slice(it.start, it.end); // the same in this language (names, codes)
      else if (typeof v === "string" && v !== "") code += render(it, v);
      else {
        code += src.slice(it.start, it.end);
        if (!missing.has(it.id)) missing.set(it.id, { text: decode(it.text), file: f });
      }
      at = it.end;
    }
    code += src.slice(at);
    code = rewriteImports(code, f, lang);
    for (const [from, to] of PATCHES[lang] ?? []) code = code.replace(from, to);
    // keep "// @ts-nocheck" and "use client" first
    const lines = code.split(/\r?\n/);
    let head = 0;
    while (head < lines.length && /^\s*(\/\/ @ts-nocheck|["']use client["'];?)\s*$/.test(lines[head])) head++;
    const outCode = [...lines.slice(0, head), HEADER(f, lang).trimEnd(), ...lines.slice(head)].join("\n");
    const out = path.join(outRoot, f);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, outCode);
  }
  writeRoutes(lang);
}

function writeRoutes(lang) {
  const appDir = path.join(SRC, "app", lang);
  for (const r of ROUTES) {
    const dir = path.join(appDir, ...r[lang].split("/").slice(2));
    const name = path.posix.basename(r.comp);
    const code = `${HEADER("app/(site)" + (r.sq === "/" ? "" : r.sq) + "/page.tsx", lang)}import ${name} from "@/i18n/gen/${lang}/${r.comp}";
import { pageMeta } from "@/lib/meta";

export function generateMetadata() {
  return pageMeta("${r.page}", {}, "${lang}");
}

export default function Page() {
  return <${name} />;
}
`;
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, "page.tsx"), code);
  }
}

// ---------------------------------------------------------------- main

const args = process.argv.slice(2);
if (args[0] === "--missing" || args[0] === "--list") {
  const lang = args[1] || "en";
  const dict = args[0] === "--list" ? {} : loadDict(lang);
  const only = args[2];
  const seen = new Set();
  for (const f of FILES) {
    if (only && !f.includes(only)) continue;
    const { items } = collect(path.join(SRC, f));
    const todo = [];
    for (const it of items) {
      if (dict[it.id] || seen.has(it.id)) continue;
      seen.add(it.id);
      todo.push(it);
    }
    if (!todo.length) continue;
    console.log(`## ${f}`);
    for (const it of todo) console.log(`${it.id}\t${decode(it.text)}`);
  }
} else {
  let bad = 0;
  for (const lang of Object.keys(LANGS)) {
    const dict = loadDict(lang);
    const missing = new Map();
    generate(lang, dict, missing);
    if (missing.size) {
      bad++;
      console.log(`i18n ${lang}: ${missing.size} pieces of text have no translation and stay Albanian (node scripts/i18n.mjs --missing ${lang})`);
    } else console.log(`i18n ${lang}: complete`);
  }
  if (args.includes("--check") && bad) process.exit(1);
}
