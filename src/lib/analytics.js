// Basic consent mode: do not load the Google tag until analytics is accepted.
export const CONSENT_KEY = 'csdev.analytics-consent.v1';
const paths = new Set(['/', '/services', '/portfolio', '/services/flutter-app-development', '/services/android-app-development', '/services/web-development']);
const origin = 'https://www.csdevstudio.com';
const denied = { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
export function validMeasurementId(id) {
  return typeof id === 'string' && /^G-[A-Z0-9]+$/.test(id);
}
export function publicPath(path) {
  const normalized = (path || '/').replace(/\/$/, '') || '/';
  return paths.has(normalized) ? normalized : null;
}
export function safeReferrer(referrer) {
  try {
    const u = new URL(referrer);
    if (!['http:', 'https:'].includes(u.protocol)) return '';
    if (u.origin === origin) return publicPath(u.pathname) ? origin + publicPath(u.pathname) : '';
    return u.origin;
  } catch { return ''; }
}
// A real-tag isolation test found that Google could use the raw URL despite
// explicit page_location. Never initialize on a query or arbitrary fragment.
export function safeMeasurementContext(location, referrer = '') {
  const path = publicPath(location.pathname);
  if (!path || location.search) return false;
  if (location.hash && !(path === '/' && ['#contact', '#services', '#portfolio'].includes(location.hash))) return false;
  if (referrer) {
    try {
      const u = new URL(referrer);
      if (u.search || u.hash || !safeReferrer(referrer)) return false;
      if (u.origin !== origin && u.pathname !== '/') return false;
    } catch { return false; }
  }
  return true;
}
// Expire only Google Analytics cookies belonging to this integration.
// Try host-only and domain cookies; do not clear unrelated preferences.
export function clearAnalyticsCookies(doc, id) {
  if (!validMeasurementId(id)) return;
  const names = ['_ga', '_ga_' + id.slice(2)];
  for (const name of names) {
    for (const domain of ['', '; Domain=www.csdevstudio.com', '; Domain=csdevstudio.com']) {
      try { doc.cookie = name + '=; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Path=/; Secure; SameSite=Lax' + domain; } catch { /* storage may be blocked */ }
    }
  }
}
export function createAnalytics(win, doc, id, releaseEnabled = false) {
  let enabled = false, initialized = false, lastPath = null;
  const available = releaseEnabled === true && validMeasurementId(id) && win.location.hostname === 'www.csdevstudio.com' && win.location.protocol === 'https:';
  const send = (...args) => win.gtag(...args);
  function choice() {
    try { return win.localStorage.getItem(CONSENT_KEY); } catch { return null; }
  }
  function setChoice(value) {
    try { win.localStorage.setItem(CONSENT_KEY, value); } catch { /* remain session-only */ }
  }
  function permitted(path) {
    return !!publicPath(path) && safeMeasurementContext(win.location, doc.referrer);
  }
  function trackPage(path) {
    const clean = publicPath(path);
    if (!available || !enabled || !clean || clean === lastPath || !permitted(path)) return;
    const previous = lastPath;
    lastPath = clean;
    const values = { page_location: origin + clean, page_referrer: previous ? origin + previous : safeReferrer(doc.referrer), send_to: id };
    send('set', values);
    send('event', 'page_view', values);
  }
  function accept(path) {
    if (!available) return;
    setChoice('accepted');
    if (!permitted(path)) {
      enabled = false;
      lastPath = null;
      win['ga-disable-' + id] = true;
      return;
    }
    const wasEnabled = enabled;
    win['ga-disable-' + id] = false;
    enabled = true;
    if (!initialized) {
      initialized = true;
      win.dataLayer = win.dataLayer || [];
      win.gtag = win.gtag || function () { win.dataLayer.push(arguments); };
      send('consent', 'default', denied);
      send('consent', 'update', { ...denied, analytics_storage: 'granted' });
      send('set', { page_location: origin + publicPath(path), page_referrer: safeReferrer(doc.referrer) });
      send('js', new Date());
      send('config', id, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, page_location: origin + (publicPath(path) || '/'), page_referrer: safeReferrer(doc.referrer) });
      const script = doc.createElement('script');
      script.async = true;
      script.referrerPolicy = 'no-referrer';
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
      doc.head.appendChild(script);
    } else if (!wasEnabled) {
      send('consent', 'update', { ...denied, analytics_storage: 'granted' });
    }
    trackPage(path);
  }
  function decline() {
    if (!available) return;
    setChoice('declined');
    enabled = false;
    lastPath = null;
    win['ga-disable-' + id] = true;
    // A previously loaded tag is disabled; a new visit will not load it.
    if (initialized) send('consent', 'update', denied);
    clearAnalyticsCookies(doc, id);
  }
  function lead() {
    if (!available || !enabled || !permitted(win.location.pathname)) return;
    // No name, email, message, service selection or form contents.
    send('event', 'generate_lead', { send_to: id, page_location: origin + publicPath(win.location.pathname) });
  }
  function contactClick(channel) {
    if (channel !== 'whatsapp' && channel !== 'email') return;
    if (!available || !enabled || !permitted(win.location.pathname)) return;
    // Only a fixed event name and safe page location; never send link URLs or message contents.
    send('event', channel === 'whatsapp' ? 'whatsapp_click' : 'email_click', { send_to: id, page_location: origin + publicPath(win.location.pathname) });
  }
  return { available, choice, accept, decline, trackPage, lead, contactClick };
}
const id = import.meta.env?.VITE_GA4_MEASUREMENT_ID;
export const analytics = typeof window === 'undefined' ? null : createAnalytics(window, document, id, import.meta.env?.VITE_GA4_ENABLED === 'true');
export const recordLead = () => { try { analytics?.lead(); } catch { /* analytics must never break contact submission */ } };
export const recordContactClick = (channel) => { try { analytics?.contactClick(channel); } catch { /* analytics must never interrupt contact links */ } };
