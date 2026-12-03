self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => Promise.all(SHELL.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V && k !== 'agints-models').map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (/^\/(setup|sw\.js|admin|account|login|signup|logout|forgot|reset|verify|checkout|webhooks|api|embed|pricing|demo)/.test(u.pathname)) return;
  if (u.pathname.startsWith('/assets/models/')) return; // AI models: the AI library keeps its own cache
  if (u.pathname.startsWith('/assets/vendor/')) {
    // Libraries and models: cache first, kept across app updates.
    e.respondWith(caches.open('agints-models').then(c => caches.match(r).then(m => m || fetch(r).then(res => { if (res.ok) c.put(r, res.clone()); return res; }))));
    return;
  }
  if (u.pathname.startsWith('/assets/') || u.pathname === '/favicon.svg') {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); } return res; })));
    return;
  }
  e.respondWith(fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(V).then(x => x.put(r, c)); } return res; })
    .catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('/'))));
});
