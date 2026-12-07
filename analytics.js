// Website analytics: PostHog in cookieless mode (nothing stored in the browser, no banner),
// plus campaign tags on every App Store and Google Play link so installs can be traced to the page.
(() => {
  const POSTHOG_KEY = 'phc_oe5J4EUxbhKcMhbEoamSsGyLmBJgoX8w2wrmpkrqxDGR';
  const APPLE_PROVIDER = '118363493';
  let calculatorTimer;

  // Campaign name for this page: its path, e.g. /best-book-tracker-app/ -> best-book-tracker-app.
  // App Store Connect accepts campaign names up to 40 characters.
  const pagePath = window.location.pathname;
  const campaign = (pagePath.replace(/index\.html$/, '').replace(/^\/+|\/+$/g, '').replace(/[^a-z0-9]+/gi, '-') || 'home')
    .toLowerCase().slice(0, 40);

  // Only Booktrace's own listings. Guides also link to other apps' store pages; those keep their
  // URLs untouched and are counted as other_app_click, so store_click stays a Booktrace-only number.
  function isBooktraceStoreLink(link) {
    return /\/id6800459830(?:[/?#]|$)/.test(link.href) || /[?&]id=com\.brianfisher\.bookapp\.android(?:&|$)/.test(link.href);
  }

  function tagStoreLink(link) {
    if (!isBooktraceStoreLink(link)) return;
    let url;
    try { url = new URL(link.href); } catch (_) { return; }
    if (url.hostname === 'apps.apple.com') {
      url.searchParams.set('pt', APPLE_PROVIDER);
      url.searchParams.set('ct', campaign);
      url.searchParams.set('mt', '8');
    } else if (url.hostname === 'play.google.com') {
      url.searchParams.set('referrer', `utm_source=booktrace.app&utm_medium=website&utm_campaign=${campaign}`);
    } else {
      return;
    }
    link.href = url.toString();
  }

  function tagAllStoreLinks() {
    document.querySelectorAll('a[href*="apps.apple.com"], a[href*="play.google.com"]').forEach(tagStoreLink);
  }

  // Load PostHog. Calls made before the library arrives are queued and replayed.
  const queue = [];
  function capture(name, properties = {}, options) {
    if (window.posthog?.__loaded) window.posthog.capture(name, properties, options);
    else queue.push([name, properties, options]);
  }

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://us-assets.i.posthog.com/static/array.js';
  script.onload = () => {
    window.posthog.init(POSTHOG_KEY, {
      api_host: 'https://us.i.posthog.com',
      cookieless_mode: 'always',
      persistence: 'memory',
      person_profiles: 'never',
      autocapture: false,
      capture_pageview: true,
      capture_pageleave: true,
      disable_session_recording: true,
      disable_surveys: true,
      advanced_disable_flags: true,
      before_send: (event) => {
        if (event) event.properties = { ...event.properties, source: 'website', page_campaign: campaign };
        return event;
      },
      loaded: () => queue.splice(0).forEach((args) => window.posthog.capture(...args))
    });
  };
  document.head.appendChild(script);

  // Store taps: which page, which store, which button.
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a');
    if (!link) return;
    const store = link.hostname === 'apps.apple.com' ? 'app_store' : link.hostname === 'play.google.com' ? 'google_play' : null;
    if (store && !isBooktraceStoreLink(link)) {
      capture('other_app_click', { store, page_path: pagePath, url: link.href.slice(0, 200) }, { transport: 'sendBeacon' });
      return;
    }
    if (store) {
      tagStoreLink(link);
      capture('store_click', {
        store,
        page_path: pagePath,
        link_text: link.textContent.trim().replace(/\s+/g, ' ').slice(0, 100),
        link_location: link.closest('header, nav') ? 'header' : link.closest('footer') ? 'footer' : 'body'
      }, { transport: 'sendBeacon' });
      return;
    }
    if (link.matches('a[download]')) {
      capture('press_asset_download', { file_url: link.href, page_path: pagePath });
    }
    if (link.href.startsWith('mailto:')) {
      capture('contact_click', { page_path: pagePath });
    }
  });

  document.addEventListener('booktrace:track', (event) => {
    if (!event.detail?.name) return;
    capture(event.detail.name, event.detail.parameters || {});
  });

  document.addEventListener('input', (event) => {
    const calculator = event.target.closest('#speed-calculator, #goal-calculator');
    if (!calculator) return;
    window.clearTimeout(calculatorTimer);
    calculatorTimer = window.setTimeout(() => {
      if (calculator.id === 'goal-calculator') {
        capture('goal_calculator_used', {
          audiobook_minutes: Math.round((Number(document.querySelector('#goal-hours')?.value) || 0) * 60 + (Number(document.querySelector('#goal-minutes')?.value) || 0)),
          playback_speed: Number(document.querySelector('#goal-speed')?.value) || 1,
          days_to_finish: Number(document.querySelector('#goal-days')?.value) || 1
        });
        return;
      }
      const hours = Number(document.querySelector('#hours')?.value) || 0;
      const minutes = Number(document.querySelector('#minutes')?.value) || 0;
      const speed = Number(document.querySelector('#speed')?.value) || 1;
      capture('calculator_used', { audiobook_minutes: Math.round(hours * 60 + minutes), playback_speed: speed });
    }, 700);
  });

  // The old consent choice is no longer used.
  try { window.localStorage.removeItem('booktrace_analytics_consent'); } catch (_) { /* ignore */ }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tagAllStoreLinks);
  else tagAllStoreLinks();
})();
