// Pre-publish check for one built page. Run before every commit that changes a page.
// Usage: node scripts/check-page.mjs <path>      e.g. index.html, goodreads-alternatives/ or /storygraph-vs-goodreads/
// Exits 1 if any ERROR, 0 otherwise (warnings are printed but don't fail).
import { readFile, readdir, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join, relative, dirname } from "node:path";

const root = fileURLToPath(new URL("..", import.meta.url));
const arg = process.argv[2];
if (!arg) { console.error("usage: node scripts/check-page.mjs <path>"); process.exit(2); }

const exists = async (p) => { try { return (await stat(p)).isFile(); } catch { return false; } };

// Map a site URL path (/foo/, /foo.html, /) to a file on disk, or null.
async function resolvePath(urlPath) {
  let p = decodeURIComponent(urlPath.split(/[?#]/)[0]);
  if (!p.startsWith("/")) return null;
  const f = join(root, p);
  if (p.endsWith("/")) return (await exists(join(f, "index.html"))) ? join(f, "index.html") : null;
  if (await exists(f)) return f;
  if (await exists(join(f, "index.html"))) return join(f, "index.html");
  return null;
}

let file = arg.startsWith("/") && !arg.startsWith(root) ? await resolvePath(arg) : join(root, arg.replace(root, ""));
if (file && !(await exists(file))) file = await exists(join(file, "index.html")) ? join(file, "index.html") : null;
if (!file) { console.error(`no page at ${arg}`); process.exit(2); }
const rel = relative(root, file);
const pageUrl = "/" + rel.replace(/index\.html$/, "");
const html = await readFile(file, "utf8");

const errors = [], warns = [], notes = [];
const strip = (s) => s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

// Title
const title = strip(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? "");
if (!title) errors.push("no <title>");
else {
  const core = title.replace(/\s*\|\s*Booktrace\s*$/, "");
  if (core.length > 60) errors.push(`title is ${core.length} chars before " | Booktrace" (max 60): "${core}"`);
  else notes.push(`title ${core.length} chars: "${title}"`);
}

// H1
const h1s = [...html.matchAll(/<h1[\s>][\s\S]*?<\/h1>/gi)];
if (h1s.length !== 1) errors.push(`${h1s.length} <h1> elements (want 1)`);

// Meta description
const desc = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i)?.[1];
if (!desc) errors.push("no meta description");
else if (desc.length > 160) warns.push(`meta description is ${desc.length} chars (Google shows ~155)`);

// Banned phrases (research/01-copy-rules.md). Checked on visible text + title/description.
const body = html.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, "");
const text = (title + " " + (desc ?? "") + " " + strip(body)).toLowerCase();
const banned = [
  "whether you're", "whether you’re", "in today's", "in today’s", "look no further",
  "seamless", "elevate", "journey", "dive in", "dive into", "game-changer", "game changer",
  "unlock", "effortless", "perfect for", "it's not just", "it’s not just",
];
for (const b of banned) if (text.includes(b)) errors.push(`banned phrase: "${b}"`);
if (/\bcos(y|ier|iest)\b|\bcoz(y|ier|iest)\b/.test(text)) warns.push(`"cosy/cozy" found: fine as a description, not as a selling point`);
if (/\bit[’']?s not \w+(?: \w+)?, it[’']?s\b/.test(text)) errors.push(`banned pattern: "It's not X, it's Y"`);

// Headings: fragments ending in a period read as slogans ("Make it cosy.")
for (const m of html.matchAll(/<h([1-3])[^>]*>([\s\S]*?)<\/h\1>/gi)) {
  const h = strip(m[2]);
  if (/\.$/.test(h)) warns.push(`h${m[1]} ends with a period (slogan-style?): "${h}"`);
}

// Repeated boilerplate sentences (same sentence 3+ times)
// Split on tags first so a short line in its own element ("Checked December 7, 2026.") is caught; skip header/nav/footer.
const content = body.replace(/<(header|nav|footer)[\s\S]*?<\/\1>/gi, "");
const sentences = content.split(/<[^>]+>/).map(strip).flatMap((seg) => seg.split(/(?<=[.!?])\s+/))
  .filter((s) => s.length >= 20 && !/^(App Store|Google Play|[,.\s])+$/i.test(s.replace(/App Store|Google Play/g, "App Store")));
const counts = new Map();
for (const s of sentences) counts.set(s, (counts.get(s) ?? 0) + 1);
for (const [s, n] of counts) if (n >= 3) errors.push(`sentence repeated ${n}x: "${s.slice(0, 80)}"`);

// Internal links resolve
const hrefs = [...html.matchAll(/<a\s[^>]*href="([^"]+)"/gi)].map((m) => m[1]);
const internal = new Set();
for (const h of hrefs) {
  let u = h;
  if (/^https?:\/\/(www\.)?booktrace\.app/.test(u)) u = u.replace(/^https?:\/\/(www\.)?booktrace\.app/, "") || "/";
  else if (/^(https?:|mailto:|tel:|#)/.test(u)) continue;
  else if (!u.startsWith("/")) u = "/" + join(dirname(rel), u);
  if (u.split(/[?#]/)[0] === "") continue;
  internal.add(u);
}
for (const u of internal) if (!(await resolvePath(u))) errors.push(`broken internal link: ${u}`);
notes.push(`${internal.size} internal links out`);

// Images have width and height
for (const m of html.matchAll(/<img\s[^>]*>/gi)) {
  const tag = m[0];
  if (!/\swidth="\d+"/.test(tag) || !/\sheight="\d+"/.test(tag)) errors.push(`img without width/height: ${tag.slice(0, 100)}`);
  if (!/\salt="/.test(tag)) errors.push(`img without alt: ${tag.slice(0, 100)}`);
}

// JSON-LD parses
for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi)) {
  try { JSON.parse(m[1]); } catch (e) { errors.push(`JSON-LD does not parse: ${e.message}`); }
}

// Inbound links from other pages
async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (e.name.startsWith(".") || e.name === "node_modules" || e.name === "scripts") continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (e.name.endsWith(".html")) yield p;
  }
}
const targets = new Set([pageUrl, pageUrl.replace(/\/$/, ""), "https://booktrace.app" + pageUrl]);
if (pageUrl === "/") targets.add("https://booktrace.app");
const linkers = [];
for await (const p of walk(root)) {
  if (p === file) continue;
  const h = await readFile(p, "utf8");
  for (const m of h.matchAll(/<a\s[^>]*href="([^"#?]+)/gi)) if (targets.has(m[1])) { linkers.push(relative(root, p)); break; }
}
if (linkers.length < 3) warns.push(`only ${linkers.length} other page(s) link here (want ≥3): ${linkers.join(", ")}`);
else notes.push(`${linkers.length} other pages link here`);

// Report
console.log(`check ${pageUrl} (${rel})`);
for (const n of notes) console.log(`  ok    ${n}`);
for (const w of warns) console.log(`  WARN  ${w}`);
for (const e of errors) console.log(`  ERROR ${e}`);
console.log(errors.length ? `${errors.length} error(s)` : "pass");
process.exit(errors.length ? 1 : 0);
