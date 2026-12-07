// Shared page chrome for booktrace.app (Dec 2026 design).
// restyle(html) moves any page built on the old style.css onto site.css: new header, footer and
// "get the app" band, and strips the old design's decoration (eyebrow labels, arrows, numbering).
// It is idempotent, so it is safe to run on pages that were already converted.
// Used by scripts/restyle-pages.mjs (all hand-written pages) and scripts/generate-book-pages.mjs.

export const CSS_VERSION = "20261207e";

const APPLE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16.7 12.9c0-2.6 2.1-3.9 2.2-4-1.2-1.8-3.1-2-3.8-2-1.6-.2-3.2 1-4 .9-.8 0-2-1-3.3-.9-1.7 0-3.3 1-4.2 2.5-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.5 1.3-.1 1.8-.8 3.4-.8 1.6 0 2 .8 3.4.8 1.4 0 2.3-1.2 3.1-2.5 1-1.4 1.4-2.9 1.4-3-.1 0-2.7-1-2.7-3.7ZM14 5.2c.7-.9 1.2-2.1 1.1-3.2-1.1 0-2.4.7-3.2 1.6-.7.8-1.3 2-1.1 3.1 1.2.1 2.4-.6 3.2-1.5Z"/></svg>';
const PLAY_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.6 2.2c-.2.2-.3.6-.3 1v17.6c0 .4.1.8.3 1l9.9-9.8-9.9-9.8Zm10.9 10.8 2.9 2.9-11.7 6.7c-.4.2-.8.3-1.1.2l9.9-9.8Zm0-2L4.6 1.2c.3-.1.7 0 1.1.2l11.7 6.7-2.9 2.9Zm3.9-2.4 3.1 1.8c.9.5.9 1.4 0 1.9l-3.1 1.8-3.1-3 3.1-2.5Z"/></svg>';

export const STORES = `<div class="stores">
          <a class="store" href="https://apps.apple.com/app/id6800459830">${APPLE_SVG}<span><small>Download on the</small><b>App Store</b></span></a>
          <a class="store" href="https://play.google.com/store/apps/details?id=com.brianfisher.bookapp.android">${PLAY_SVG}<span><small>Get it on</small><b>Google Play</b></span></a>
        </div>`;

export const HEAD_LINKS = `<link rel="preload" href="/assets/fonts/tiktok-sans-700.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="/assets/fonts/tiktok-sans-500.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/site.css?v=${CSS_VERSION}">`;

export const HEADER = `<header class="page top">
    <a class="logo" href="/"><img src="/assets/app-icon.png" alt="" width="34" height="34">Booktrace</a>
    <nav aria-label="Main">
      <a href="/iphone/">iPhone</a>
      <a href="/android/">Android</a>
      <a href="/about/">About</a>
    </nav>
    <a class="cta" href="#get">Get the app</a>
  </header>`;

export const GET = `<section class="get" id="get">
      <div class="page">
        <h2>Put your books on a shelf.</h2>
        ${STORES}
      </div>
    </section>`;

export const FOOTER = `<footer>
    <div class="page brand"><a class="logo" href="/"><img src="/assets/app-icon.png" alt="" width="34" height="34" loading="lazy">Booktrace</a><p>The book tracker that looks like your bookshelf.</p></div>
    <div class="page links">
      <a href="/iphone/">iPhone</a>
      <a href="/android/">Android</a>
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
    </div>
  </footer>`;

export function restyle(html) {
  let s = html;

  // Stylesheet, fonts, theme colour.
  s = s.replace(/<link rel="preload" href="\/assets\/fonts\/[^"]+" as="font"[^>]*>\s*/g, "");
  s = s.replace(/<link rel="stylesheet" href="[^"]*(?:style|site)\.css[^"]*">/, HEAD_LINKS);
  s = s.replace(/<meta name="theme-color" content="[^"]*">/, '<meta name="theme-color" content="#ffffff">');

  // Body class: drop the old theme switch.
  s = s.replace(/<body class="([^"]*)">/, (m, c) => {
    const k = c.split(/\s+/).filter((x) => x && x !== "home").join(" ");
    return k ? `<body class="${k}">` : "<body>";
  });

  // Simple documents (support, privacy, terms, 404): <div class="wrap"><header class="site">…</header> … <footer class="site">…</footer></div>
  if (/<div class="wrap">/.test(s)) {
    s = s.replace(/<body([^>]*)>\s*<div class="wrap">\s*<header class="site">[\s\S]*?<\/header>/,
      `<body$1>\n  <a class="skip" href="#main">Skip to content</a>\n  ${HEADER}\n\n  <main id="main" class="page doc">`);
    s = s.replace(/\s*<footer class="site">[\s\S]*?<\/footer>\s*<\/div>\s*<\/body>/, `\n  </main>\n\n  ${GET}\n\n  ${FOOTER}\n</body>`);
  }

  // Header and footer.
  s = s.replace(/<a class="skip-link" href="#main">/, '<a class="skip" href="#main">');
  s = s.replace(/<header class="site-header">[\s\S]*?<\/header>/, HEADER);
  s = s.replace(/<footer class="site-footer">[\s\S]*?<\/footer>/, FOOTER);
  s = s.replace(/<footer>\s*<div class="page( brand)?"[\s\S]*?<\/footer>/, FOOTER);

  // Old closing call-to-action sections give way to the standard get band.
  s = s.replace(/\s*<section class="closing[^"]*"[^>]*>[\s\S]*?<\/section>/g, "");
  s = s.replace(/\s*<section class="[^"]*across-closing[^"]*"[^>]*>[\s\S]*?<\/section>/g, "");
  if (!/id="get"/.test(s)) s = s.replace(/\n\s*<\/main>/, `\n\n    ${GET}\n  </main>`);

  // Decoration from the old design.
  s = s.replace(/<p class="eyebrow[^"]*">\s*(Updated [^<]*)<\/p>/g, '<p class="updated-note">$1</p>');
  s = s.replace(/<p class="eyebrow[^"]*">[\s\S]*?<\/p>/g, "");
  s = s.replace(/\s*<span aria-hidden="true">\s*[→↗]\s*<\/span>/g, "");
  s = s.replace(/\s+[→↗](?=\s*<)/g, "");
  s = s.replace(/(<article>)<span>\d{2}<\/span>/g, "$1");
  s = s.replace(/(<h[12][^>]*>[\s\S]*?)<br>\s*<em>([\s\S]*?)<\/em>/g, "$1 $2");
  s = s.replace(/Try Booktrace free/g, "Get Booktrace");
  // Italic accent words in headlines, and middle-dot fact strings under buttons.
  s = s.replace(/<h([12])([^>]*)>([\s\S]*?)<\/h\1>/g, (m, n, a, t) => `<h${n}${a}>${t.replace(/<\/?em>/g, "")}</h${n}>`);
  s = s.replace(/\s*<p class="trial-note">[\s\S]*?<\/p>/g, "");

  return s;
}
