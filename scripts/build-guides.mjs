// Builds the long-form guide pages from scripts/guides/<slug>.html into /<slug>/index.html.
// A guide source is a full page with four tokens that are filled from scripts/chrome.mjs, so every
// guide shares the live header, footer, stylesheet version and "get the app" band, and restyle() then
// lifts the breadcrumb, h1 and lede into the dark article header:
//   {{HEAD_LINKS}}  {{HEADER}}  {{GET}}  {{FOOTER}}
// Usage: node scripts/build-guides.mjs            (all guides)
//        node scripts/build-guides.mjs <slug> ...   (some)
import { readFile, writeFile, readdir, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { HEAD_LINKS, HEADER, GET, FOOTER, restyle } from "./chrome.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const src = join(root, "scripts", "guides");
const wanted = process.argv.slice(2);
const slugs = wanted.length ? wanted : (await readdir(src)).filter((f) => f.endsWith(".html")).map((f) => f.slice(0, -5));

for (const slug of slugs) {
  let html = await readFile(join(src, `${slug}.html`), "utf8");
  html = html.replace("{{HEAD_LINKS}}", HEAD_LINKS).replace("{{HEADER}}", HEADER).replace("{{GET}}", GET).replace("{{FOOTER}}", FOOTER);
  const left = html.match(/\{\{[A-Z_]+\}\}/);
  if (left) throw new Error(`${slug}: unfilled token ${left[0]}`);
  html = restyle(html);
  await mkdir(join(root, slug), { recursive: true });
  await writeFile(join(root, slug, "index.html"), html);
  console.log(`built /${slug}/`);
}
