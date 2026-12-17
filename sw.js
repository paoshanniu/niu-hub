/* MR.牛 · 工作台 v2 — Service Worker. Scope: /niu-hub/ (console/ has its own SW). */
const CACHE = 'mrn-hub-v2';
const SHELL = [
  './', './index.html', './manifest.webmanifest', './icon.svg',
  './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(SHELL.map((u) => new Request(u, {cache: 'reload'}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k.indexOf('mrn-hub') === 0).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // console/ is owned by its own service worker (scope console/) — never intercept it here
  if (url.pathname.indexOf('/console/') >= 0) return;

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then((r) => {
        if (r && r.ok) { const cp = r.clone(); caches.open(CACHE).then((c) => c.put('./index.html', cp)); }
        return r;
      }).catch(() => caches.match('./index.html'))
    );
    return;
  }

  // same-origin shell/assets: cache-first with background revalidate
  e.respondWith(
    caches.match(req).then((hit) => {
      if (hit) {
        e.waitUntil(fetch(req).then((r) => {
          if (r && r.ok) caches.open(CACHE).then((c) => c.put(req, r.clone()));
        }).catch(() => {}));
        return hit;
      }
      return fetch(req).then((r) => {
        if (r && r.ok) { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(req, cp)); }
        return r;
      });
    })
  );
});
