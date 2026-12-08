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
export function createAnalytics(win, doc, id) {
  let enabled = false, initialized = false, lastPath = null;
  const available = validMeasurementId(id) && win.location.hostname === 'www.csdevstudio.com' && win.location.protocol === 'https:';
  const send = (...args) => win.gtag(...args);
  function choice() {
    try { return win.localStorage.getItem(CONSENT_KEY); } catch { return null; }
  }
  function setChoice(value) {
    try { win.localStorage.setItem(CONSENT_KEY, value); } catch { /* remain session-only */ }
  }
  function trackPage(path) {
    const clean = publicPath(path);
    if (!available || !enabled || !clean || clean === lastPath) return;
    const previous = lastPath;
    lastPath = clean;
    const values = { page_location: origin + clean, page_referrer: previous ? origin + previous : safeReferrer(doc.referrer), send_to: id };
    send('set', values);
    send('event', 'page_view', values);
  }
  function accept(path) {
    if (!available) return;
    setChoice('accepted');
    win['ga-disable-' + id] = false;
    enabled = true;
    if (!initialized) {
      initialized = true;
      win.dataLayer = win.dataLayer || [];
      win.gtag = win.gtag || function () { win.dataLayer.push(arguments); };
      send('consent', 'default', denied);
      send('consent', 'update', { ...denied, analytics_storage: 'granted' });
      send('js', new Date());
      send('config', id, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false, page_location: origin + (publicPath(path) || '/'), page_referrer: safeReferrer(doc.referrer) });
      const script = doc.createElement('script');
      script.async = true;
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
      doc.head.appendChild(script);
    } else {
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
  }
  function lead() {
    if (!available || !enabled || !publicPath(win.location.pathname)) return;
    // No name, email, message, service selection or form contents.
    send('event', 'generate_lead', { send_to: id, page_location: origin + publicPath(win.location.pathname) });
  }
  return { available, choice, accept, decline, trackPage, lead };
}
const id = import.meta.env?.VITE_GA4_MEASUREMENT_ID;
export const analytics = typeof window === 'undefined' ? null : createAnalytics(window, document, id);
export const recordLead = () => { try { analytics?.lead(); } catch { /* analytics must never break contact submission */ } };
