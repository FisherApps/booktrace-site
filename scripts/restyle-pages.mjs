// Run restyle() over every page except /get (the social link-in-bio redirect: never touched here),
// the Search Console verification file and the third-party embeds.
// Usage: node scripts/restyle-pages.mjs
import { readFile, writeFile, readdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join, relative } from "node:path";
import { restyle } from "./chrome.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
// Pages on the Dec 2026 brand.css design are hand-built and must not be restyled back to site.css.
const SKIP = [/^get\//, /^index\.html$/, /^iphone\//, /^android\//, /^about\//, /^google[0-9a-f]+\.html$/, /\/embed\//, /^node_modules\//, /^scripts\//, /^\.git\//];

async function* walk(dir) {
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else if (e.name.endsWith(".html")) yield p;
  }
}

let changed = 0;
for await (const p of walk(root)) {
  const rel = relative(root, p);
  if (SKIP.some((r) => r.test(rel))) continue;
  const before = await readFile(p, "utf8");
  const after = restyle(before);
  if (after !== before) { await writeFile(p, after); changed++; }
}
console.log(`restyled ${changed} pages`);
