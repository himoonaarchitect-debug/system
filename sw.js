// ============================================================
// MOONA HUB — Service Worker (supaya bisa di-install sebagai app di HP)
// Strategi: NETWORK-FIRST. Selalu ambil versi terbaru dari Netlify;
// cache hanya dipakai kalau sinyal putus. Jadi setiap push ke GitHub
// langsung terlihat di app tanpa perlu install ulang.
// Data (Apps Script / Google Sheets) TIDAK pernah di-cache.
// Kalau mengubah daftar PRECACHE, naikkan versi di bawah.
// ============================================================
var CACHE = 'moona-hub-v1';
var PRECACHE = [
  '/offline.html',
  '/moona-ui.css',
  '/moona-core.js',
  '/moona-logo.svg',
  '/favicon.svg',
  '/icons/icon-192.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(PRECACHE); }));
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  // Hanya file milik hub sendiri. Apps Script, Google Fonts, dll dibiarkan lewat apa adanya.
  if (url.origin !== self.location.origin) return;

  e.respondWith(
    fetch(req).then(function (res) {
      if (res && res.ok && res.type === 'basic') {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req, { ignoreSearch: req.mode === 'navigate' }).then(function (hit) {
        if (hit) return hit;
        if (req.mode === 'navigate') return caches.match('/offline.html');
        return Response.error();
      });
    })
  );
});
