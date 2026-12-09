// Shared page chrome for booktrace.app (Dec 2026 "cover wall" design, brand.css + article.css).
// restyle(html) puts any content page on the article layout:
//   a short dark cover-wall header (logo, nav, breadcrumb, h1, lede), a cream reading column with the
//   page's own content, then the shared "get the app" band and footer.
// It accepts pages in the old site.css/style.css markup and pages it already converted (it then only
// refreshes the shared header, band, footer and stylesheet links), so it is safe to run again.
// Used by scripts/restyle-pages.mjs (hand-written pages), scripts/build-guides.mjs and
// scripts/generate-book-pages.mjs. The homepage, /iphone/, /android/ and /about/ are hand-built.

// brand.css is shared with the hand-built pages: keep this in step with their ?v= so it is cached once.
export const BRAND_VERSION = "20261208d";
// Bump when article.css changes (GitHub Pages caches CSS for 10 minutes).
export const CSS_VERSION = "20261208c";

const APPLE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.7 12.9c0-2.6 2.1-3.9 2.2-4-1.2-1.8-3.1-2-3.8-2-1.6-.2-3.2 1-4 .9-.8 0-2-1-3.3-.9-1.7 0-3.3 1-4.2 2.5-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.5 1.3-.1 1.8-.8 3.4-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.2 3.1-2.5 1-1.4 1.4-2.9 1.4-3-.1 0-2.7-1-2.7-3.7ZM14 5.2c.7-.9 1.2-2.1 1.1-3.2-1.1 0-2.4.7-3.2 1.6-.7.8-1.3 2-1.1 3.1 1.2.1 2.4-.6 3.2-1.5Z"/></svg>';
const PLAY_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.6 2.2c-.2.2-.3.6-.3 1v17.6c0 .4.1.8.3 1l9.9-9.8-9.9-9.8Zm10.9 10.8 2.9 2.9-11.7 6.7c-.4.2-.8.3-1.1.2l9.9-9.8Zm0-2L4.6 1.2c.3-.1.7 0 1.1.2l11.7 6.7-2.9 2.9Zm3.9-2.4 3.1 1.8c.9.5.9 1.4 0 1.9l-3.1 1.8-3.1-3 3.1-2.5Z"/></svg>';

export const STORES = `<div class="stores"><a class="store" href="https://apps.apple.com/app/id6800459830">${APPLE_SVG}<span><small>Download on the</small><b>App Store</b></span></a><a class="store" href="https://play.google.com/store/apps/details?id=com.brianfisher.bookapp.android">${PLAY_SVG}<span><small>Get it on</small><b>Google Play</b></span></a></div>`;

export const HEAD_LINKS = `<link rel="preload" href="/assets/fonts/tiktok-sans-700.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/assets/fonts/tiktok-sans-500.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/assets/home/cover-wall-head.avif" as="image" type="image/avif" fetchpriority="high">
  <link rel="stylesheet" href="/brand.css?v=${BRAND_VERSION}">
  <link rel="stylesheet" href="/article.css?v=${CSS_VERSION}">`;

export const HEADER = `<header class="top">
      <a class="logo" href="/"><img src="/assets/app-icon.png" alt="" width="34" height="34">Booktrace</a>
      <nav aria-label="Main"><a href="/iphone/">iPhone</a><a href="/android/">Android</a><a href="/about/">About</a></nav>
    </header>`;

export const GET = `<section class="get on-dark art-get" id="get">
    <div class="wall" aria-hidden="true"></div>
    <h2>Get Booktrace for iPhone or Android</h2>
    ${STORES}
  </section>`;

export const FOOTER = `<footer>
    <div class="wrap"><div class="brand"><a class="logo" href="/"><img src="/assets/app-icon.png" alt="" width="34" height="34" loading="lazy">Booktrace</a><p>The book tracker that looks like your bookshelf.</p></div>
    <div class="links">
      <a href="/iphone/">iPhone</a>
      <a href="/android/">Android</a>
      <a href="/bookshelf-widget/">Bookshelf widget</a>
      <a href="/best-book-tracker-apps/">Best book tracker apps</a>
      <a href="/goodreads-alternatives/">Goodreads alternatives</a>
      <a href="/best-audiobook-tracker-app/">Audiobook trackers</a>
      <a href="/audiobook-length/">Audiobook lengths</a>
      <a href="/audiobook-tools/">Reading tools</a>
      <a href="/about/">About</a>
      <a href="/press/">Press</a>
      <a href="/support.html">Support</a>
      <a href="/privacy.html">Privacy</a>
      <a href="/terms.html">Terms</a>
      <span class="made">Made by Brian Fisher</span>
    </div></div>
  </footer>`;

// Decoration from the old designs: eyebrow labels, arrows, numbering, italic accent words, trial notes.
function stripDecoration(s) {
  s = s.replace(/<p class="eyebrow[^"]*">\s*(Updated [^<]*)<\/p>/g, '<p class="updated-note">$1</p>');
  s = s.replace(/<p class="eyebrow[^"]*">[\s\S]*?<\/p>/g, "");
  s = s.replace(/\s*<span aria-hidden="true">\s*[→↗]\s*<\/span>/g, "");
  s = s.replace(/\s+[→↗](?=\s*<)/g, "");
  s = s.replace(/(<article>)<span>\d{2}<\/span>/g, "$1");
  s = s.replace(/(<h[12][^>]*>[\s\S]*?)<br>\s*<em>([\s\S]*?)<\/em>/g, "$1 $2");
  s = s.replace(/Try Booktrace free/g, "Get Booktrace");
  s = s.replace(/<h([12])([^>]*)>([\s\S]*?)<\/h\1>/g, (m, n, a, t) => `<h${n}${a}>${t.replace(/<\/?em>/g, "")}</h${n}>`);
  s = s.replace(/\s*<p class="trial-note">[\s\S]*?<\/p>/g, "");
  return s;
}

function head(s) {
  s = s.replace(/<link rel="preload" href="\/assets\/(?:fonts\/[^"]+|home\/cover-wall-head\.avif)" as="(?:font|image)"[^>]*>\s*/g, "");
  s = s.replace(/<link rel="stylesheet" href="[^"]*(?:brand|article)\.css[^"]*">\s*/g, "");
  s = s.replace(/<link rel="stylesheet" href="[^"]*(?:style|site)\.css[^"]*">/, HEAD_LINKS);
  if (!s.includes("/article.css?v=")) s = s.replace(/(\s*)(<script src="\/analytics\.js")/, `$1${HEAD_LINKS}$1$2`);
  if (!s.includes("/article.css?v=")) s = s.replace(/(\s*)<\/head>/, `$1  ${HEAD_LINKS}$1</head>`);
  s = s.replace(/<meta name="theme-color" content="[^"]*">/, '<meta name="theme-color" content="#1b191b">');
  return s;
}

// The page's own name for the breadcrumb, when it has none: the last BreadcrumbList item, else the h1.
function crumbName(s, h1) {
  const items = [...s.matchAll(/"@type":\s*"ListItem"[^}]*?"name":\s*"([^"]+)"/g)];
  if (items.length > 1) return items[items.length - 1][1];
  return h1.replace(/<[^>]+>/g, "").trim();
}

function convert(s) {
  const bodyOpen = s.match(/<body[^>]*>/);
  const start = bodyOpen.index + bodyOpen[0].length;
  const end = s.lastIndexOf("</body>");
  let body = s.slice(start, end);

  // Shared chrome from any earlier version.
  body = body.replace(/<a class="skip(?:-link)?" href="#main">[^<]*<\/a>/, "");
  body = body.replace(/<header class="(?:page top|top|site-header|site)">[\s\S]*?<\/header>/, "");
  body = body.replace(/<footer(?: class="[^"]*")?>[\s\S]*?<\/footer>/g, "");
  body = body.replace(/<section class="get[^"]*" id="get">[\s\S]*?<\/section>/g, "");
  body = body.replace(/<section class="(?:closing|[^"]*across-closing)[^"]*"[^>]*>[\s\S]*?<\/section>/g, "");

  // The content: <main>, or the old simple documents' <div class="wrap">.
  let inner, outside, isDoc = false;
  const m = body.match(/<main([^>]*)>([\s\S]*)<\/main>/);
  if (m) {
    inner = m[2];
    isDoc = /class="[^"]*\bdoc\b/.test(m[1]);
    outside = body.slice(0, m.index) + body.slice(m.index + m[0].length);
  } else {
    const w = body.match(/<div class="wrap">([\s\S]*)<\/div>/);
    inner = w ? w[1] : body;
    isDoc = true;
    outside = w ? body.slice(0, w.index) + body.slice(w.index + w[0].length) : "";
  }
  // Only scripts may live outside the content; anything else would be lost, so stop.
  const scripts = (outside.match(/<script[\s\S]*?<\/script>/g) || []).join("\n  ");
  const rest = outside.replace(/<script[\s\S]*?<\/script>/g, "").trim();
  if (rest) throw new Error(`restyle: unexpected markup outside <main>: ${rest.slice(0, 120)}`);

  // Hero: breadcrumb, h1, then the lede and updated line that follow it, and a call-to-action button.
  const h1m = inner.match(/<h1[^>]*>[\s\S]*?<\/h1>/);
  if (!h1m) throw new Error("restyle: page has no h1");
  const h1 = h1m[0].replace(/<h1[^>]*>/, "<h1>");
  let crumbs = "";
  const bc = inner.match(/<(p|nav) class="breadcrumbs"[^>]*>[\s\S]*?<\/\1>/);
  if (bc && bc.index < h1m.index) {
    inner = inner.replace(bc[0], "");
    // brand.css styles every <span> in a breadcrumb as a separator, so the current page is plain text.
    crumbs = bc[0].replace(/<span>(?!\s*[/›>]\s*<)([^<]+)<\/span>/g, "$1");
  }
  else crumbs = `<p class="breadcrumbs"><a href="/">Booktrace</a><span>/</span>${crumbName(s, h1)}</p>`;
  const at = inner.indexOf(h1m[0]);
  let before = inner.slice(0, at), after = inner.slice(at + h1m[0].length);
  const lead = [];
  const pre = before.match(/<p class="(?:updated|updated-note)">[\s\S]*?<\/p>\s*$/);
  if (pre) { lead.push(pre[0].trim()); before = before.slice(0, pre.index); }
  const LEAD = /^\s*(<p class="(?:lede|resource-lede|updated|updated-note)[^"]*">[\s\S]*?<\/p>|<a class="button[^"]*resource-cta"[^>]*>[\s\S]*?<\/a>)/;
  for (let x; (x = after.match(LEAD)); ) { lead.push(x[1]); after = after.slice(x[0].length); }
  inner = before + after;
  const ledes = lead.filter((x) => !x.startsWith("<a")).map((x) => x.replace(/class="resource-lede"/, 'class="lede"').replace(/class="updated(?:-note)?"/, 'class="updated"'));
  const ctas = lead.filter((x) => x.startsWith("<a")).map((x) => x.replace(/class="[^"]*"/, 'class="cta"'));

  // Tidy the containers the hero came out of.
  for (let i = 0; i < 3; i++) {
    inner = inner.replace(/<div class="resource-copy">\s*<\/div>/g, "");
    inner = inner.replace(/<header class="guide-head">\s*<\/header>/g, "");
    inner = inner.replace(/<section class="resource-hero[^"]*">\s*<\/section>/g, "");
  }
  inner = inner.replace(/^\s+|\s+$/g, "");
  if (isDoc) inner = `<div class="doc">\n${inner}\n</div>`;

  const hero = `<section class="hero art-hero on-dark">
    <div class="wall" aria-hidden="true"></div>
    ${HEADER}
    <div class="art-head" id="main">
      ${crumbs}
      ${h1}
      ${ledes.join("\n      ")}${ctas.length ? `\n      <p class="ctas">${ctas.join("")}</p>` : ""}
    </div>
  </section>`;

  body = `
  <a class="skip" href="#main">Skip to content</a>
  ${hero}

  <main class="art on-light">
    <div class="art-body">
${inner}
    </div>
  </main>

  ${GET}

  ${FOOTER}${scripts ? `\n  ${scripts}` : ""}
`;
  return s.slice(0, start) + body + s.slice(end);
}

// Already on the article layout: refresh the shared pieces only.
function refresh(s) {
  s = s.replace(/<header class="top">[\s\S]*?<\/header>/, HEADER);
  s = s.replace(/<section class="get on-dark(?: art-get)?" id="get">[\s\S]*?<\/section>/, GET);
  s = s.replace(/<footer>[\s\S]*?<\/footer>/, FOOTER);
  return s;
}

export function restyle(html) {
  let s = head(stripDecoration(html));
  s = s.replace(/<body class="([^"]*)">/, (m, c) => {
    const k = c.split(/\s+/).filter((x) => x && x !== "home").join(" ");
    return k ? `<body class="${k}">` : "<body>";
  });
  return /class="hero art-hero/.test(s) ? refresh(s) : convert(s);
}
