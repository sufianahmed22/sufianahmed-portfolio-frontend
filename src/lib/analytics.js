/**
 * First-party tracking. One random id per tab in sessionStorage, no cookies,
 * nothing sent anywhere but this site's own API.
 */
const BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/$/, '');
const KEY = 'portfolio.session';
const startedAt = Date.now();

function sessionId() {
  let id = sessionStorage.getItem(KEY);
  if (!id) {
    id = Math.random().toString(36).slice(2) + Date.now().toString(36);
    sessionStorage.setItem(KEY, id);
  }
  return id;
}

function send(payload, viaBeacon = false) {
  const body = JSON.stringify({ ...payload, session: sessionId() });
  const url = `${BASE}/api/analytics/collect`;
  if (viaBeacon && navigator.sendBeacon) {
    navigator.sendBeacon(url, new Blob([body], { type: 'application/json' }));
    return;
  }
  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: true,
  }).catch(() => {});
}

export function trackPageview(path = window.location.pathname) {
  if (sessionStorage.getItem('portfolio.noTrack')) return;
  send({ type: 'pageview', path, referrer: document.referrer });
}

export function trackClick(label) {
  if (sessionStorage.getItem('portfolio.noTrack')) return;
  send({ type: 'click', label, path: window.location.pathname });
}

/** Time on page, sent once as the tab closes. */
export function trackExitOnce() {
  let sent = false;
  const fire = () => {
    if (sent || document.visibilityState !== 'hidden') return;
    sent = true;
    send({ type: 'exit', path: window.location.pathname, duration: Math.round((Date.now() - startedAt) / 1000) }, true);
  };
  document.addEventListener('visibilitychange', fire);
}
