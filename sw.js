// ============================================================
// MOONA HUB — Service Worker (app di HP + tampilan lebih cepat)
// Strategi:
// - Halaman (HTML): NETWORK-FIRST. Selalu ambil versi terbaru dari Netlify; kalau sinyal
//   lambat (>4 detik) atau putus, pakai salinan terakhir.
// - File statis (JS, CSS, gambar, ikon): langsung dari cache, diperbarui diam-diam di
//   belakang layar. Karena itu: setiap mengubah moona-core.js / moona-ui.css, naikkan
//   ?v= di semua halaman (dan daftar PRECACHE di bawah), supaya versi baru langsung dipakai.
// - Data (Apps Script / Google Sheets) tidak diurus di sini — lihat "Data cepat" di
//   moona-core.js (cache "moona-data-v1", per user, dihapus saat keluar).
// Kalau mengubah daftar PRECACHE, naikkan versi CACHE di bawah.
// ============================================================
var CACHE = 'moona-hub-v10';
var PRECACHE = [
  '/offline.html',
  '/moona-ui.css?v=17',
  '/moona-core.js?v=17',
  '/moona-logo.svg',
  '/favicon.svg',
  '/icons/icon-192.png'
];
var STATIS = /\.(?:js|css|png|jpe?g|webp|svg|ico|woff2?|webmanifest)$/i;
var TUNGGU_HTML_MS = 4000;

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(PRECACHE); }));
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      // Hanya cache lama milik service worker ini; cache data hub (moona-data-*) jangan disentuh
      return Promise.all(keys.filter(function (k) { return k.indexOf('moona-hub-') === 0 && k !== CACHE; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

function simpan(req, res) {
  if (res && res.ok && res.type === 'basic') {
    var copy = res.clone();
    caches.open(CACHE).then(function (c) { c.put(req, copy); });
  }
  return res;
}

// Halaman: jaringan dulu; >4 detik atau gagal → salinan terakhir
function halaman(req) {
  var jaringan = fetch(req).then(function (res) { return simpan(req, res); });
  var cadangan = new Promise(function (resolve) {
    setTimeout(function () {
      caches.match(req, { ignoreSearch: true }).then(function (hit) { if (hit) resolve(hit); });
    }, TUNGGU_HTML_MS);
  });
  var aman = jaringan.catch(function () {
    return caches.match(req, { ignoreSearch: true }).then(function (hit) { return hit || caches.match('/offline.html'); });
  });
  return Promise.race([aman, cadangan]);
}

// File statis: dari cache seketika, lalu diperbarui di belakang layar
function statis(e, req) {
  return caches.match(req).then(function (hit) {
    var segar = fetch(req).then(function (res) { return simpan(req, res); });
    if (hit) {
      e.waitUntil(segar.catch(function () {}));
      return hit;
    }
    return segar;
  });
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  // Hanya file milik hub sendiri. Apps Script, Google Fonts, dll dibiarkan lewat apa adanya.
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf('/__moona-data/') === 0) return;

  var html = req.mode === 'navigate' || (req.headers.get('accept') || '').indexOf('text/html') >= 0;
  if (html) { e.respondWith(halaman(req)); return; }
  if (STATIS.test(url.pathname)) { e.respondWith(statis(e, req)); return; }

  e.respondWith(
    fetch(req).then(function (res) { return simpan(req, res); }).catch(function () {
      return caches.match(req).then(function (hit) { return hit || Response.error(); });
    })
  );
});
