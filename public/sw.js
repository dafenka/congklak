// Congklak service worker: HTML network-first (updates arrive), assets cache-first (offline play).
// Naikkan CACHE setiap kali berkas selain index.html berubah.
const CACHE = 'congklak-v3';
// '/' dan bukan '/index.html': Cloudflare Pages mengalihkan /index.html ke /, dan browser menolak jawaban hasil pengalihan untuk membuka halaman.
const HOME = '/';
const CORE = [HOME, '/manifest.webmanifest', '/vendor/three@0.160.0/three.module.min.js', '/fonts/gaegu-latin-400.woff2', '/fonts/gaegu-latin-700.woff2', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/favicon-32.png', '/favicon.ico'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((r) => {
      // hanya halaman permainan yang disimpan, bukan halaman 404
      if (r.ok && !r.redirected && url.pathname === HOME) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(HOME, copy))); }
      return r;
    }).catch(() => caches.match(HOME)));
    return;
  }
  e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((r) => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(req, copy))); }
    return r;
  })));
});
