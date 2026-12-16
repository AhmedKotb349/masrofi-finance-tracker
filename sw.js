/* Masrofi service worker: app shell works offline after the first visit; free APIs are never cached here. */
const V = 'masrofi-v14', SHELL = ['./', 'index.html', 'css/style.css', 'css/bootstrap.min.css', 'css/bootstrap.rtl.min.css', 'css/all.min.css', 'webfonts/fa-solid-900.woff2', 'webfonts/fa-regular-400.woff2', 'js/bootstrap.bundle.min.js', 'js/core.js', 'js/data.js', 'js/shell.js', 'js/pages-money.js', 'js/pages-more.js', 'js/ui.js', 'js/extras.js', 'js/wallets.js', 'js/mapx.js', 'js/a11y.js', 'js/main.js', 'manifest.webmanifest', 'assets/emblem.svg', 'assets/logo-light.svg', 'assets/logo-dark.svg', 'assets/icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET') return;
  const cdn = /(^|\.)(cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com|tile\.openstreetmap\.org)$/.test(u.hostname) && !/currency-api/.test(u.pathname);
  if (u.origin !== location.origin && !cdn) return; // APIs (rates, Overpass, Photon) go straight to the network
  // app files: network first so a new upload shows at once, cache when offline. Pinned CDN files: cache first.
  e.respondWith(caches.match(e.request).then(hit => { if (hit && u.origin !== location.origin) return hit; const net = fetch(e.request, u.origin === location.origin ? { cache: 'no-cache' } : undefined).then(r => { if (r && (r.ok || r.type === 'opaque')) { const cp = r.clone(); caches.open(V).then(c => c.put(e.request, cp)); } return r; }).catch(() => hit); return net; }));
});
