// Agints service worker: app shell offline, file tools and subscription finder work without a connection.
const V = 'agints-v1';
const SHELL = ['/', '/scam', '/subscriptions', '/files', '/split', '/care', '/warranty', '/privacy',
  '/assets/css/app.css?v=1.0.0', '/assets/js/app.js?v=1.0.0', '/assets/js/subs.js?v=1.0.0', '/assets/js/files.js?v=1.0.0', '/assets/vendor/pdf-lib.min.js',
  '/assets/img/logo.svg', '/assets/img/icon-192.png', '/favicon.svg'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (/^\/(split|care|warranty|setup|tg|api)\//.test(u.pathname)) return; // private and live pages: always network
  if (u.pathname.startsWith('/assets/') || u.pathname === '/favicon.svg') {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); return res; })));
    return;
  }
  e.respondWith(fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); } return res; })
    .catch(() => caches.match(r).then(m => m || caches.match('/'))));
});
