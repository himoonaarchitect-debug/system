// ============================================================
// MOONA CORE — dipakai semua halaman
// 1) URL backend (Apps Script) cukup diganti DI SINI saja kalau deployment baru.
// 2) Cek akses modul + sembunyikan menu sidebar yang tidak boleh dibuka.
// 3) Akses disegarkan dari server tiap halaman dibuka → perubahan di
//    User Management langsung berlaku tanpa login ulang.
// ============================================================
var MOONA_API = 'https://script.google.com/macros/s/AKfycbx8-PT1ZpbuCfSLoso8gF2JDpuN7nKI1zU1K-7AA4sBVZhrRyU_w_rN6KjBuQoKtGQQkw/exec';

// Daftar modul. levels:true = modul ini sudah mendukung mode "Lihat saja".
var MOONA_MODULES = [
  { key: 'dashboard',      nama: 'Dashboard',          grup: 'Utama',       file: 'moona-v2-dashboard.html' },
  { key: 'crm',            nama: 'CRM & Sales',        grup: 'Penjualan',   file: 'moona-v2-crm.html', levels: true },
  { key: 'client-portal',  nama: 'Client Portal',      grup: 'Penjualan',   file: 'moona-v2-client-portal.html' },
  { key: 'content',        nama: 'Content Planner',    grup: 'Penjualan',   file: 'moona-v2-content.html' },
  // Studio desain (khusus desain, eksterior & interior) dan Proyek & lapangan (pembangunan) — dipisah Des 2026.
  // Kunci modul tetap sama supaya hak akses role tidak berubah: laporan-design = Studio desain, projects = Proyek & lapangan.
  { key: 'laporan-design', nama: 'Studio desain',      grup: 'Operasional', file: 'moona-v2-studio.html' },
  { key: 'projects',       nama: 'Proyek & lapangan',  grup: 'Operasional', file: 'moona-v2-projects.html' },
  { key: 'laporan-build',  nama: 'Laporan Build',      grup: 'Operasional', file: 'moona-v2-laporan-build-v4.html' },
  { key: 'aset',           nama: 'Aset',               grup: 'Operasional', file: 'moona-v2-assets.html', levels: true },
  // Finance dipisah Des 2026: proyek (laba rugi per proyek, invoice) dan perusahaan (laba rugi Moona, opex).
  // Kunci 'finance' tetap supaya hak akses lama tidak berubah; 'keuangan' otomatis terbuka untuk Owner & role Finance (server).
  // Pembelian (17 Des 2026): PR → PO → acc → barang sampai → faktur → maker → rilis. Terbuka otomatis untuk Owner, Manops, SE, Finance (server).
  { key: 'pembelian',      nama: 'Pembelian',          grup: 'Keuangan',    file: 'moona-v2-pembelian.html' },
  { key: 'finance',        nama: 'Finance proyek',     grup: 'Keuangan',    file: 'moona-v2-finance.html' },
  { key: 'keuangan',       nama: 'Finance perusahaan', grup: 'Keuangan',    file: 'moona-v2-keuangan.html' },
  // Buku besar & laporan (18 Des 2026): jurnal otomatis, laba rugi, neraca, arus kas, kantong, saldo awal. Terbuka otomatis untuk Owner & role Finance (server).
  { key: 'buku',           nama: 'Buku besar & laporan', grup: 'Keuangan',  file: 'moona-v2-buku.html' },
  // perOrang: dibuka per orang (Owner + peserta di pengaturan rapat), tidak lewat matriks role
  { key: 'rapat',          nama: 'Rapat Manager',      grup: 'Tim',         file: 'moona-v2-rapat.html', perOrang: true },
  { key: 'meetings',       nama: 'Meeting Tracker',    grup: 'Tim',         file: 'moona-v2-meetings.html' },
  { key: 'playbook',       nama: 'Playbook',           grup: 'Tim',         file: 'moona-v2-playbook.html' },
  { key: 'sop',            nama: 'Pustaka dokumen',    grup: 'Tim',         file: 'moona-v2-sop.html' },
  { key: 'activity',       nama: 'Log Aktivitas',      grup: 'Admin',       file: 'moona-v2-activity.html' },
  { key: 'usermgmt',       nama: 'User Management',    grup: 'Admin',       file: 'moona-v2-usermgmt.html' }
];
// Tahap desain (Studio desain). 15 Des 2026: 6 tahap, 3D sebelum DED, serah terima tahap sendiri.
// Data lama memakai nama lama → tampilkan dengan moonaFaseDesain(). Laporan "3D dan serah terima" yang sudah
// 100% juga menyelesaikan Serah terima (moonaFaseGanda). Progres resmi tetap dihitung server.
var MOONA_FASE_DESAIN = ['Survey dan brief', 'Konsep dan denah', 'Persetujuan konsep', '3D', 'DED', 'Serah terima'];
var MOONA_BOBOT_FASE_DESAIN = { 'Survey dan brief': 5, 'Konsep dan denah': 20, 'Persetujuan konsep': 5, '3D': 30, 'DED': 35, 'Serah terima': 5 };
var MOONA_FASE_LAMA = { 'Design eksisting': 'Survey dan brief', 'Denah': 'Konsep dan denah', 'Moodboard': 'Persetujuan konsep', 'Gambar kerja': 'DED',
  'Design 3D': '3D', '3D dan serah terima': '3D' };
var MOONA_FASE_GANDA = { '3D dan serah terima': 'Serah terima' };
function moonaFaseDesain(f) { f = String(f == null ? '' : f).trim(); return MOONA_FASE_LAMA[f] || f; }
function moonaFaseGanda(f) { return MOONA_FASE_GANDA[String(f == null ? '' : f).trim()] || ''; }
// Bobot paket "a,b,c,d,e,f" (6 tahap) → objek per tahap; bobot 5 angka model lama dibaca seperti di server
function moonaBobotPaket(teks) {
  var a = String(teks == null ? '' : teks).split(/[,;\s]+/).filter(String).map(Number), o = {};
  if (a.length === 5) { var st = Math.min(5, a[4]); a = [a[0], a[1], a[2], a[4] - st, a[3], st]; }
  var sah = a.length === MOONA_FASE_DESAIN.length && a.every(function (x) { return isFinite(x) && x >= 0; });
  MOONA_FASE_DESAIN.forEach(function (f, i) { o[f] = sah ? a[i] : MOONA_BOBOT_FASE_DESAIN[f]; });
  return o;
}
// ── Struktur proyek (15 Des 2026): proyek induk = satu kontrak; bagian = lembar kerja di dalam induk (kolom Induk_ID).
// Aturannya sama dengan server (mxIndukMap_): induk harus ada dan bukan bagian; selain itu kartu dihitung proyek sendiri.
function moonaKeluarga(projects) {
  var ada = {}, induk = {}, anak = {};
  (projects || []).forEach(function (p) { var id = String((p && p.ID) || '').trim(); if (id) ada[id] = p; });
  Object.keys(ada).forEach(function (id) {
    var i = String(ada[id].Induk_ID || '').trim();
    if (i && i !== id && ada[i] && !String(ada[i].Induk_ID || '').trim()) { induk[id] = i; (anak[i] = anak[i] || []).push(id); }
    else induk[id] = id;
  });
  return { ada: ada, induk: induk, anak: anak,
    isBagian: function (id) { id = String(id || ''); return !!induk[id] && induk[id] !== id; },
    indukDari: function (id) { id = String(id || ''); return induk[id] || id; },
    bagianDari: function (id) { return anak[String(id || '')] || []; },
    // "Villa Wagir › Cafe" untuk bagian, nama biasa untuk induk/proyek biasa
    nama: function (id) {
      id = String(id || ''); var p = ada[id]; if (!p) return id;
      var i = induk[id]; return i && i !== id ? String((ada[i] || {}).NamaProyek || '') + ' › ' + String(p.NamaProyek || '') : String(p.NamaProyek || '');
    } };
}
// Hanya proyek induk & proyek biasa (untuk pilihan proyek di Finance, CRM, rapat, aset, portal klien)
function moonaProyekInduk(projects) { var k = moonaKeluarga(projects); return (projects || []).filter(function (p) { return p && p.ID && !k.isBagian(p.ID); }); }
// Urutan & judul kelompok menu
var MOONA_GROUPS = [
  { key: 'Utama',       label: '' },
  { key: 'Penjualan',   label: 'Penjualan' },
  { key: 'Operasional', label: 'Operasional' },
  { key: 'Keuangan',    label: 'Keuangan' },
  { key: 'Tim',         label: 'Tim & dokumen' },
  { key: 'Admin',       label: 'Admin' }
];

// Cadangan HANYA kalau server belum pernah mengirim data akses (mis. sesi lama).
var MOONA_FALLBACK_ACCESS = {
  Owner:              ['dashboard','crm','client-portal','projects','laporan-design','laporan-build','aset','rapat','meetings','finance','keuangan','content','playbook','sop','activity','usermgmt'],
  OperasionalManager: ['dashboard','crm','client-portal','projects','laporan-design','laporan-build','aset','meetings','finance','playbook','sop','activity'],
  StudioHead:         ['dashboard','client-portal','projects','laporan-design','laporan-build','aset','meetings','playbook','sop'],
  Designer:           ['dashboard','laporan-design','laporan-build','meetings','playbook','sop'],
  Estimator:          ['dashboard','projects','laporan-design','laporan-build','meetings','playbook','sop'],
  SiteEngineer:       ['dashboard','laporan-design','laporan-build','aset','meetings','playbook','sop'],
  Sales:              ['dashboard','crm','client-portal','projects','meetings','playbook','sop'],
  Marketing:          ['dashboard','crm','client-portal','content','meetings','playbook','sop'],
  Finance:            ['dashboard','client-portal','aset','finance','keuangan','meetings','playbook','sop']
};

// ── TANGGAL ──
// Ubah nilai tanggal apa pun (Date, "2026-09-25", "25/9/2026", "Thu Sep 25 2026 00:00:00 GMT+0700")
// jadi "YYYY-MM-DD" menurut jam lokal (WIB). Dipakai untuk <input type="date">.
// Jangan pakai toISOString() untuk ini: hasilnya UTC, jadi di WIB tanggalnya mundur 1 hari.
function moonaISODate(v) {
  if (v === null || v === undefined || v === '') return '';
  var d;
  if (v instanceof Date) d = v;
  else {
    var s = String(v).trim();
    var m = s.match(/^(\d{4})-(\d{2})-(\d{2})/); if (m) return m[1] + '-' + m[2] + '-' + m[3];
    m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/); if (m) return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
    d = new Date(s);
  }
  if (isNaN(d)) return '';
  return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
}
function moonaToday() { return moonaISODate(new Date()); }
// Baca tanggal dari format apa pun yang ada di database → Date (jam lokal), atau null.
// "2026-09-25" · "2026-09-25T10:00:00Z" · "25/9/2026, 14.30.00" · "Thu Sep 25 2026 ... GMT+0700"
function moonaParseDate(v) {
  if (v === null || v === undefined || v === '') return null;
  if (v instanceof Date) return isNaN(v) ? null : v;
  var s = String(v).trim(), m, d;
  m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[,\s]+(\d{1,2})[\.:](\d{2}))?/);
  if (m) return new Date(+m[3], +m[2] - 1, +m[1], m[4] ? +m[4] : 0, m[5] ? +m[5] : 0);
  d = new Date(s);
  return isNaN(d) ? null : d;
}
// "25 Sep 2026, 14.30"
function moonaFmtDateTime(v) {
  var d = moonaParseDate(v); if (!d) return v ? String(v) : '';
  return d.toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}
// Tampilan tanggal ringkas: "25 Sep 2026"
function moonaFmtDate(v) {
  var d = moonaParseDate(v); if (!d) return v ? String(v) : '';
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
}

function moonaSession() { try { return JSON.parse(localStorage.getItem('moona_v2_session')); } catch (e) { return null; } }

// ── Sesi server ───────────────────────────────────────────────
// Saat login, server memberi "sid" (kunci sesi bertanda tangan, berlaku 30 hari).
// Semua permintaan ke backend otomatis membawanya. Kalau server menjawab code AUTH
// (sesi habis, password diganti, atau akun dinonaktifkan) → kembali ke halaman login.
function moonaSid() { try { return localStorage.getItem('moona_v2_sid') || ''; } catch (e) { return ''; } }
function moonaClearSession() {
  try { ['moona_v2_session', 'moona_v2_access', 'moona_v2_sid', 'moona_v2_access_t'].forEach(function (k) { localStorage.removeItem(k); }); } catch (e) {}
  moonaHapusCacheData();
}
function moonaSessionExpired() {
  if (window.__moonaExpired) return; window.__moonaExpired = true;
  moonaClearSession();
  location.href = 'moona-v2-login.html?expired=1';
}

// ── Data cepat ────────────────────────────────────────────────
// Server (Apps Script) butuh ±1,5 detik per panggilan, jadi:
// 1) Permintaan data yang muncul bersamaan digabung jadi SATU panggilan (action=batch).
// 2) Jawaban disimpan di browser (per user). Halaman yang pernah dibuka langsung tampil;
//    ≤30 detik dianggap segar, lebih dari itu tampil dulu lalu diperbarui di belakang layar.
//    Kalau ternyata ada yang berubah, halaman memuat ulang datanya (moonaSaatDataBaru).
// 3) Setiap simpan (POST) menandai data lama: 15 detik sesudahnya data selalu diambil dari
//    server, jadi hasil simpan pasti langsung terlihat.
var MX_DATA_CACHE = 'moona-data-v1';
var MX_SEGAR_MS = 30000, MX_UMUR_MAKS_MS = 72 * 3600000, MX_PASCA_SIMPAN_MS = 15000;   // 72 jam: pagi/Senin tetap tampil instan
var MX_TANPA_CACHE = { getDokumenKeuangan: 1, getBuktiBayar: 1, getClientChat: 1, getActivityLog: 1, getMyAccess: 1, getNotifikasi: 1 };
var MX_LANGSUNG = { batch: 1, login: 1, validateClientToken: 1, getClientData: 1 };
var MX_BATCH_MAKS = 12, MX_URL_MAKS = 6000, MX_TEKS_MAKS = 1500000;
var mxF = window.fetch ? window.fetch.bind(window) : null;   // fetch asli (sebelum dibungkus)
var mxAntrian = [], mxAntrianTimer = null, mxSedangJalan = {}, mxPendengar = [], mxAdaBaru = false, mxBaruTimer = null, mxJagaTimer = null, mxLatar = 0;

function mxLs(k, v) {
  try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {}
  return null;
}
function mxTandaTulis() { return mxLs('moona_v2_tulis') || '0'; }
function mxTandaiTulis() { mxLs('moona_v2_tulis', Date.now() + '.' + Math.random().toString(36).slice(2, 8)); }
function mxWaktuTulis() { return Number(String(mxTandaTulis()).split('.')[0]) || 0; }
function mxCacheAda() { try { return typeof caches !== 'undefined' && location.protocol !== 'file:'; } catch (e) { return false; } }
function moonaHapusCacheData() {
  try { if (mxCacheAda()) return caches.delete(MX_DATA_CACHE).catch(function () {}); } catch (e) {}
  return Promise.resolve();
}
function mxJawaban(teks) { return new Response(teks, { status: 200, headers: { 'Content-Type': 'application/json' } }); }
function mxCekAuth(teks) { if (teks && teks.length < 400 && teks.indexOf('"code":"AUTH"') >= 0) moonaSessionExpired(); }
// URL → { action, prm (untuk batch), kunci (urutan tetap, tanpa sesi) }
function mxUraikan(url) {
  try {
    var u = new URL(url), prm = {}, bag = [];
    u.searchParams.forEach(function (v, k) { if (k !== 'sesi' && k !== 'sid' && k !== '_') prm[k] = v; });
    Object.keys(prm).sort().forEach(function (k) { bag.push(encodeURIComponent(k) + '=' + encodeURIComponent(prm[k])); });
    return prm.action ? { action: prm.action, prm: prm, kunci: bag.join('&') } : null;
  } catch (e) { return null; }
}
function mxQs(prm) { return Object.keys(prm).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(prm[k]); }).join('&'); }
function mxKunciCache(uid, kunci) { return location.origin + '/__moona-data/' + encodeURIComponent(uid) + '?' + kunci; }
function mxCacheBaca(kunci) {
  return caches.open(MX_DATA_CACHE).then(function (c) { return c.match(kunci); }).then(function (res) {
    if (!res) return null;
    var waktu = Number(res.headers.get('X-Moona-Waktu')) || 0;
    return res.text().then(function (t) { return { teks: t, waktu: waktu }; });
  });
}
function mxCacheTulis(kunci, teks) {
  try {
    caches.open(MX_DATA_CACHE).then(function (c) {
      return c.put(kunci, new Response(teks, { headers: { 'Content-Type': 'application/json', 'X-Moona-Waktu': String(Date.now()) } }));
    }).catch(function () {});
  } catch (e) {}
}
// Antrean: permintaan yang datang dalam 25 ms digabung jadi satu panggilan batch
function mxAntre(prm) {
  return new Promise(function (resolve, reject) {
    mxAntrian.push({ prm: prm, resolve: resolve, reject: reject });
    if (!mxAntrianTimer) mxAntrianTimer = setTimeout(mxKirimAntrian, 25);
  });
}
function mxKirimAntrian() {
  mxAntrianTimer = null;
  var semua = mxAntrian; mxAntrian = [];
  while (semua.length) mxKirimKelompok(semua.splice(0, MX_BATCH_MAKS));
}
function mxTunggal(x) {
  mxF(MOONA_API + '?' + mxQs(x.prm) + '&sesi=' + encodeURIComponent(moonaSid()))
    .then(function (r) { return r.text(); }).then(x.resolve, x.reject);
}
function mxKirimKelompok(kel) {
  if (kel.length === 1) return mxTunggal(kel[0]);
  var url = MOONA_API + '?action=batch&q=' + encodeURIComponent(JSON.stringify(kel.map(function (x) { return x.prm; })))
    + '&sesi=' + encodeURIComponent(moonaSid());
  if (url.length > MX_URL_MAKS) {
    var t = Math.ceil(kel.length / 2);
    mxKirimKelompok(kel.slice(0, t)); mxKirimKelompok(kel.slice(t));
    return;
  }
  mxF(url).then(function (r) { return r.text(); }).then(function (teks) {
    var d = null; try { d = JSON.parse(teks); } catch (e) {}
    if (d && d.status === 'ok' && Array.isArray(d.hasil) && d.hasil.length === kel.length) {
      kel.forEach(function (x, i) { x.resolve(JSON.stringify(d.hasil[i])); });
    } else if (d && d.code === 'AUTH') {
      kel.forEach(function (x) { x.resolve(teks); });
    } else {
      kel.forEach(mxTunggal);              // server belum kenal batch / gagal → satu per satu
    }
  }, function () { kel.forEach(mxTunggal); });
}
// Ambil dari server (digabung), simpan ke cache kalau tidak ada simpan di tengah jalan
function mxDariServer(info, kunci) {
  if (kunci && mxSedangJalan[kunci]) return mxSedangJalan[kunci];
  var tanda = mxTandaTulis();
  var p = mxAntre(info.prm).then(function (teks) {
    if (kunci && mxSedangJalan[kunci] === p) delete mxSedangJalan[kunci];
    if (kunci && mxTandaTulis() === tanda && teks.length < MX_TEKS_MAKS && /^\{"status":"ok"/.test(teks)) mxCacheTulis(kunci, teks);
    return teks;
  }, function (err) {
    if (kunci && mxSedangJalan[kunci] === p) delete mxSedangJalan[kunci];
    throw err;
  });
  if (kunci) mxSedangJalan[kunci] = p;
  return p;
}
function mxSegarkanBelakang(info, kunci, lama) {
  if (mxSedangJalan[kunci]) return;
  mxLatar++;
  setTimeout(mxTandaMemperbarui, 1500);           // hanya tampil kalau pembaruan terasa lama (server baru bangun)
  mxDariServer(info, kunci).then(function (teks) {
    if (teks !== lama && /^\{"status":"ok"/.test(teks)) mxDataBaru();
  }, function () {}).then(function () { mxLatar--; mxTandaMemperbarui(); });
}
function mxTandaMemperbarui() {
  var el = document.getElementById('mx-memperbarui');
  if (!el) {
    if (!mxLatar || !document.body) return;
    el = document.createElement('div'); el.id = 'mx-memperbarui'; el.setAttribute('role', 'status');
    el.innerHTML = '<span class="mx-titik" aria-hidden="true"></span><span>Memperbarui data…</span>';
    document.body.appendChild(el);
  }
  el.classList.toggle('on', mxLatar > 0);
}
function mxAmbilData(url, segar) {
  var info = mxUraikan(url);
  if (!info || MX_LANGSUNG[info.action]) return mxF(url).then(function (r) { return r.text(); });
  var s = moonaSession(), uid = s && s.id;
  if (MX_TANPA_CACHE[info.action] || !uid || !mxCacheAda()) return mxDariServer(info, null);
  var kunci = mxKunciCache(uid, info.kunci);
  if (segar) return mxDariServer(info, kunci);
  return mxCacheBaca(kunci).then(function (hit) {
    var now = Date.now(), tulis = mxWaktuTulis();
    if (hit && now - hit.waktu < MX_UMUR_MAKS_MS) {
      var praTulis = hit.waktu < tulis;
      if (!praTulis && now - hit.waktu < MX_SEGAR_MS) return hit.teks;
      if (!(praTulis && now - tulis < MX_PASCA_SIMPAN_MS)) { mxSegarkanBelakang(info, kunci, hit.teks); return hit.teks; }
    }
    return mxDariServer(info, kunci);
  }, function () { return mxDariServer(info, kunci); });
}

// Halaman mendaftarkan cara memuat ulang datanya; dipanggil kalau data di server ternyata berubah.
function moonaSaatDataBaru(fn) { if (typeof fn === 'function') mxPendengar.push(fn); }
function mxSibuk() {
  var m = document.querySelectorAll('.modal-overlay.open,[id^="modal-"].open,.um-modal.show,[id^="modal-"].show,[aria-modal="true"]');
  for (var i = 0; i < m.length; i++) if (m[i].getClientRects().length) return true;   // hanya yang benar-benar tampil
  var a = document.activeElement;
  return !!(a && (a.isContentEditable || (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && !/^(button|submit|checkbox|radio|file)$/.test(a.type || ''))));
}
function mxDataBaru() {
  mxAdaBaru = true;
  clearTimeout(mxBaruTimer); mxBaruTimer = setTimeout(mxTerapkanBaru, 400);
}
function mxTerapkanBaru() {
  if (!mxAdaBaru) return;
  if (!mxPendengar.length) { mxBarDataBaru(true); return; }
  if (document.hidden || mxSibuk()) {
    if (!mxJagaTimer) mxJagaTimer = setInterval(function () {
      if (document.hidden || mxSibuk()) return;
      clearInterval(mxJagaTimer); mxJagaTimer = null; mxTerapkanBaru();
    }, 1500);
    return;
  }
  mxAdaBaru = false; mxBarDataBaru(false);
  mxPendengar.forEach(function (fn) { try { var r = fn(); if (r && r.catch) r.catch(function () {}); } catch (e) {} });
}
function mxBarDataBaru(tampil) {
  var b = document.getElementById('mx-data-baru');
  if (!b && !tampil) return;
  if (!b) {
    b = document.createElement('div'); b.id = 'mx-data-baru'; b.setAttribute('role', 'status');
    b.innerHTML = '<span>Ada data terbaru</span><button type="button">Perbarui</button>';
    b.querySelector('button').addEventListener('click', function () { location.reload(); });
    document.body.appendChild(b);
  }
  b.classList.toggle('on', !!tampil);
}

(function () {
  if (window.__moonaFetchWrapped || typeof window.fetch !== 'function') return;
  // Portal klien & halaman login tidak memakai sesi tim
  if (/moona-v2-(client-view|login)(\.html)?$/.test(location.pathname)) return;
  window.__moonaFetchWrapped = true;   // pembungkus lama di tiap halaman otomatis tidak aktif
  window.fetch = function (url, opts) {
    if (typeof url !== 'string' || url.indexOf(MOONA_API) !== 0) return mxF(url, opts);
    var sid = moonaSid(), s = moonaSession();
    var method = String((opts && opts.method) || 'GET').toUpperCase();
    if (method === 'POST') {
      try {
        if (typeof opts.body === 'string') {
          var b = JSON.parse(opts.body);
          if (b && b.action) {
            if (sid) b.sid = sid;
            if (s && s.id) { if (b.actorId === undefined) b.actorId = s.id; if (b.actorRole === undefined) b.actorRole = s.role; }
            opts = Object.assign({}, opts, { body: JSON.stringify(b) });
          }
        }
      } catch (e) {}
      // Data berubah: data tersimpan sebelum ini tidak dipakai mentah-mentah lagi (semua tab)
      mxTandaiTulis();
      return mxF(url, opts).then(function (res) {
        mxTandaiTulis(); mxSedangJalan = {};
        try { res.clone().text().then(mxCekAuth, function () {}); } catch (e) {}
        return res;
      }, function (err) { mxTandaiTulis(); mxSedangJalan = {}; throw err; });
    }
    if (method === 'GET' && sid && !(opts && opts.body)) {
      if (!/[?&]sesi=/.test(url)) url += (url.indexOf('?') >= 0 ? '&' : '?') + 'sesi=' + encodeURIComponent(sid);
      return mxAmbilData(url, !!(opts && opts.cache === 'no-store')).then(function (teks) { mxCekAuth(teks); return mxJawaban(teks); });
    }
    return mxF(url, opts).then(function (res) {
      try { res.clone().text().then(mxCekAuth, function () {}); } catch (e) {}
      return res;
    });
  };
})();
// Halaman login: bersihkan data tim yang tersimpan di perangkat ini
if (/moona-v2-login(\.html)?$/.test(location.pathname)) moonaHapusCacheData();
function moonaAccess() {
  var acc = null; try { acc = JSON.parse(localStorage.getItem('moona_v2_access')); } catch (e) {}
  if (acc && acc.modules) return acc;
  var s = moonaSession();
  var mods = (s && MOONA_FALLBACK_ACCESS[s.role]) || [];
  return { modules: mods, levels: {}, default: mods.length ? moonaFileOf(mods[0]) : 'moona-v2-dashboard.html' };
}
function moonaFileOf(key) { for (var i = 0; i < MOONA_MODULES.length; i++) if (MOONA_MODULES[i].key === key) return MOONA_MODULES[i].file; return 'moona-v2-dashboard.html'; }
function moonaKeyOf(file) { for (var i = 0; i < MOONA_MODULES.length; i++) if (MOONA_MODULES[i].file === file) return MOONA_MODULES[i].key; return ''; }
function moonaHas(key) { return moonaAccess().modules.indexOf(key) >= 0; }
// 'manage' | 'view' | 'none'
function moonaLevel(key) { var a = moonaAccess(); if (a.modules.indexOf(key) < 0) return 'none'; return (a.levels && a.levels[key]) || 'manage'; }
function moonaCanManage(key) { return moonaLevel(key) === 'manage'; }

function mxModulPerOrang(key) { for (var i = 0; i < MOONA_MODULES.length; i++) if (MOONA_MODULES[i].key === key) return !!MOONA_MODULES[i].perOrang; return false; }
function moonaDenied(s, defFile) {
  document.body.innerHTML = '<div style="min-height:100vh;display:flex;align-items:center;justify-content:center;background:#F3F6FA;font-family:\'Plus Jakarta Sans\',Inter,system-ui,sans-serif;padding:20px">'
    + '<div style="max-width:440px;width:100%;background:#fff;border:1px solid #E2E8F1;border-radius:16px;padding:36px 32px;text-align:center;box-shadow:0 22px 56px -16px rgba(10,29,58,.18)">'
    + '<div style="width:52px;height:52px;border-radius:14px;background:#EEF3FB;color:#406EB6;display:flex;align-items:center;justify-content:center;margin:0 auto 16px"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg></div>'
    + '<div style="font-size:19px;font-weight:700;color:#13223A;margin-bottom:6px;letter-spacing:-.01em">Modul ini belum dibuka untukmu</div>'
    + '<div style="font-size:14px;color:#4D5C74;line-height:1.55;margin-bottom:22px">' + (mxModulPerOrang(window.__moonaModule)
        ? 'Halaman ini khusus Owner dan peserta yang dipilih Owner. Owner bisa membukanya untukmu di User Management → Akses.'
        : 'Akun <strong>' + moonaEsc(s.jobTitle || s.role) + '</strong> belum punya akses ke halaman ini. Minta admin membukanya di User Management.') + '</div>'
    + '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap">'
    + '<a href="' + defFile + '" style="display:inline-flex;align-items:center;min-height:38px;padding:0 18px;background:#406EB6;color:#fff;text-decoration:none;border-radius:8px;font-size:13.5px;font-weight:600">Buka modul utama saya</a>'
    + '<button onclick="moonaLogout()" style="min-height:38px;padding:0 18px;background:#fff;color:#4D5C74;border:1px solid #CCD5E3;border-radius:8px;font-size:13.5px;font-weight:600;cursor:pointer;font-family:inherit">Keluar</button>'
    + '</div><div style="font-size:12px;color:#7F8DA3;margin-top:18px">Masuk sebagai ' + moonaEsc(s.nama) + '</div></div></div>';
}

// ── IKON (garis 24×24, stroke mengikuti warna teks) ──
var MOONA_ICONS = {
  'dashboard':'<rect x="3.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.6"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.6"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.6"/>',
  'crm':'<path d="M3.5 5h17l-6.5 7.6v5.2l-4 2.2v-7.4L3.5 5z"/>',
  'client-portal':'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.5 3.6 5.3 3.6 8.5s-1.2 6-3.6 8.5c-2.4-2.5-3.6-5.3-3.6-8.5S9.6 6 12 3.5z"/>',
  'content':'<rect x="3.5" y="4.5" width="17" height="15" rx="2"/><circle cx="9" cy="10" r="1.7"/><path d="M20.5 15.5l-4.8-4.8-8.7 8.8"/>',
  'projects':'<path d="M3.5 11.2L12 4.5l8.5 6.7"/><path d="M5.5 9.7v9.8h13V9.7"/><path d="M10 19.5v-5h4v5"/>',
  'laporan-design':'<path d="M4.5 19.5l1-4.2L15.8 5a2.1 2.1 0 0 1 3 3L8.6 18.4l-4.1 1.1z"/><path d="M13.8 7l3 3"/>',
  'laporan-build':'<path d="M3 18.5h18"/><path d="M5 18.5v-3a7 7 0 0 1 14 0v3"/><path d="M10 8.9V6h4v2.9"/><path d="M12 9v5"/>',
  'aset':'<path d="M20.5 7.8L12 3.5 3.5 7.8 12 12.1l8.5-4.3z"/><path d="M3.5 7.8v8.4L12 20.5l8.5-4.3V7.8"/><path d="M12 12.1v8.4"/>',
  'finance':'<path d="M4 7.5V6a2 2 0 0 1 2-2h11.5v3.5"/><rect x="3.5" y="7.5" width="17" height="12.5" rx="2"/><path d="M16 13.8h2"/>',
  'keuangan':'<path d="M4 20V4"/><path d="M4 20h16.5"/><path d="M8.5 16.5v-4M13 16.5V8M17.5 16.5v-6"/>',
  'buku':'<path d="M5 4.5h11.5a2 2 0 0 1 2 2V19.5H7a2 2 0 0 1-2-2v-13z"/><path d="M5 17.5a2 2 0 0 1 2-2h11.5"/><path d="M9 8.5h6M9 11.5h4"/>',
  'meetings':'<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M16 3v4M8 3v4M3.5 10h17"/><path d="M9 15l2 2 4-4"/>',
  'rapat':'<rect x="3.5" y="4" width="17" height="11.5" rx="1.8"/><path d="M12 15.5v4M8 20.5h8"/><path d="M7.5 12l3-3 2.5 2.5 3.5-4"/>',
  'playbook':'<path d="M9 4.5l-5.5 2v13l5.5-2 6 2 5.5-2v-13l-5.5 2-6-2z"/><path d="M9 4.5v13M15 6.5v13"/>',
  'sop':'<path d="M14 3.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-10l-5-5z"/><path d="M14 3.5v5h5M8.5 13h7M8.5 16.5h5"/>',
  'activity':'<path d="M3 12h4l2.7-7 4.6 14 2.7-7h4"/>',
  'usermgmt':'<circle cx="9" cy="8.5" r="3.4"/><path d="M3 19.5a6 6 0 0 1 12 0"/><path d="M15.5 5.3a3.4 3.4 0 0 1 0 6.4M21 19.5a6 6 0 0 0-3.6-5.5"/>',
  'logout':'<path d="M9.5 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3.5"/><path d="M15.5 16.5L20 12l-4.5-4.5M20 12H9"/>',
  'menu':'<path d="M4 7h16M4 12h16M4 17h16"/>',
  'pembelian':'<path d="M3.5 4.5h2.2l2.1 10.3a1.5 1.5 0 0 0 1.5 1.2h7.6a1.5 1.5 0 0 0 1.5-1.1l1.6-6.4H6.6"/><circle cx="10" cy="19.5" r="1.2"/><circle cx="17" cy="19.5" r="1.2"/>',
  'bell':'<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15l1.5-2z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/>',
  'x':'<path d="M6 6l12 12M18 6L6 18"/>'
};
function moonaIcon(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (MOONA_ICONS[name] || '') + '</svg>';
}
function moonaEsc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function moonaInitials(nama) {
  var w = String(nama || '').trim().split(/\s+/).filter(Boolean);
  if (!w.length) return '?';
  return ((w[0][0] || '') + (w.length > 1 ? w[w.length - 1][0] : (w[0][1] || ''))).toUpperCase();
}
function moonaLogout() {
  try {
    if (localStorage.getItem('moona_push_ok') && navigator.serviceWorker && navigator.serviceWorker.controller) {
      var sid = moonaSid();
      navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) {
        if (sub) mxF(MOONA_API, { method: 'POST', keepalive: true, body: JSON.stringify({ action: 'hapusPush', endpoint: sub.endpoint, sid: sid }) });
      }).catch(function () {});
    }
    localStorage.removeItem('moona_push_ok');
  } catch (e) {}
  moonaClearSession();
  location.href = 'moona-v2-login.html';
}

// Bangun ulang panel navigasi kiri (sama di semua modul) + bilah atas HP.
function moonaBuildShell(cur) {
  var sb = document.querySelector('.sidebar');
  if (!sb || sb.classList.contains('mx-ready')) return;
  var s = moonaSession() || {}, acc = moonaAccess();
  var logo = 'moona-logo.svg';  // logo utuh: huruf m + bulan
  var home = acc.default || 'moona-v2-dashboard.html';
  var curMod = null;
  var h = '<div class="mx-brand"><a class="mx-brand-link" href="' + home + '" aria-label="Moona Hub — halaman utama"><img class="mx-logo" src="' + logo + '" alt="Moona"><span class="mx-brand-name">Hub</span></a></div>';
  h += '<nav class="mx-nav" aria-label="Menu utama">';
  MOONA_GROUPS.forEach(function (g) {
    var mods = MOONA_MODULES.filter(function (m) { return m.grup === g.key && acc.modules.indexOf(m.key) >= 0; });
    if (!mods.length) return;
    h += '<div class="mx-group">' + (g.label ? '<div class="mx-group-label">' + g.label + '</div>' : '');
    mods.forEach(function (m) {
      var on = m.key === cur; if (on) curMod = m;
      h += '<a class="mx-item' + (on ? ' active' : '') + '" href="' + m.file + '"' + (on ? ' aria-current="page"' : '') + '>'
        + moonaIcon(m.key) + '<span>' + moonaEsc(m.nama) + '</span>'
        + (m.key === 'crm' ? '<span class="mx-badge" id="nav-badge"></span>' : '') + '</a>';
    });
    h += '</div>';
  });
  h += '</nav>';
  h += '<div class="mx-user"><div class="mx-avatar" aria-hidden="true">' + moonaEsc(moonaInitials(s.nama)) + '</div>'
    + '<div class="mx-user-meta"><div class="mx-user-name">' + moonaEsc(s.nama || '') + '</div><div class="mx-user-role">' + moonaEsc(s.jobTitle || s.role || '') + '</div></div>'
    + '<button class="mx-logout" type="button" onclick="moonaLogout()" title="Keluar" aria-label="Keluar">' + moonaIcon('logout') + '</button>'
    + '<span id="sf-name" hidden></span></div>';
  sb.innerHTML = h;
  var lon = document.createElement('button'); lon.type = 'button'; lon.className = 'mx-bell mx-bell-sb'; lon.setAttribute('aria-label', 'Notifikasi'); lon.setAttribute('aria-haspopup', 'dialog');
  lon.innerHTML = moonaIcon('bell') + '<span class="mx-bell-n" hidden></span>';
  sb.querySelector('.mx-brand').appendChild(lon);
  sb.id = sb.id || 'mx-sidebar';
  sb.classList.add('mx-ready');
  document.body.classList.add('mx-app', 'mx-mod-' + cur);

  // Bilah atas + laci untuk layar kecil
  var tb = document.createElement('header');
  tb.className = 'mx-topbar';
  tb.innerHTML = '<button class="mx-burger" type="button" aria-label="Buka menu" aria-controls="' + sb.id + '" aria-expanded="false">' + moonaIcon('menu') + '</button>'
    + '<img class="mx-logo" src="' + logo + '" alt="Moona"><span class="mx-topbar-title">' + moonaEsc(curMod ? curMod.nama : '') + '</span>'
    + '<button class="mx-bell mx-bell-tb" type="button" aria-label="Notifikasi" aria-haspopup="dialog">' + moonaIcon('bell') + '<span class="mx-bell-n" hidden></span></button>';
  document.body.insertBefore(tb, document.body.firstChild);
  var scrim = document.createElement('div'); scrim.className = 'mx-scrim'; document.body.appendChild(scrim);
  var burger = tb.querySelector('.mx-burger');
  function setOpen(open) {
    document.body.classList.toggle('mx-nav-open', open);
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) { var a = sb.querySelector('.mx-item.active') || sb.querySelector('.mx-item'); if (a) a.focus(); }
  }
  burger.addEventListener('click', function () { setOpen(!document.body.classList.contains('mx-nav-open')); });
  scrim.addEventListener('click', function () { setOpen(false); burger.focus(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && document.body.classList.contains('mx-nav-open')) { setOpen(false); burger.focus(); } });
  try { mxNotifMulai(); } catch (eN) {}
}

// ══ Notifikasi (17 Des 2026): lonceng + daftar pemberitahuan + notifikasi HP (Web Push) ══
var MX_NOTIF = { data: [], belum: 0, vapid: null, siap: false, timer: null, pemicu: null };
function mxPushDukung() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
function mxIos() { return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); }
function mxStandalone() { try { return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; } }
function mxB64uKeBytes(s) { var b = atob(String(s).replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), o = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) o[i] = b.charCodeAt(i); return o; }
function mxNotifMulai() {
  if (document.getElementById('mx-notif')) return;
  var pn = document.createElement('div'); pn.id = 'mx-notif'; pn.setAttribute('role', 'dialog'); pn.setAttribute('aria-label', 'Notifikasi'); pn.hidden = true;
  document.body.appendChild(pn);
  document.querySelectorAll('.mx-bell').forEach(function (b) { b.addEventListener('click', function (e) { e.stopPropagation(); mxNotifBuka(pn.hidden, b); }); });
  document.addEventListener('click', function (e) { if (!pn.hidden && !pn.contains(e.target)) mxNotifBuka(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pn.hidden) { mxNotifBuka(false); if (MX_NOTIF.pemicu) MX_NOTIF.pemicu.focus(); } });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) mxNotifMuat(); });
  setTimeout(mxNotifMuat, 900);
  MX_NOTIF.timer = setInterval(function () { if (!document.hidden) mxNotifMuat(); }, 120000);
}
function mxNotifMuat() {
  return fetch(MOONA_API + '?action=getNotifikasi', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
    if (!d || d.status !== 'ok' || !Array.isArray(d.data)) return;      // server lama: lonceng tetap tampil tanpa angka
    MX_NOTIF.data = d.data; MX_NOTIF.belum = d.belum || 0; MX_NOTIF.vapid = d.vapid || null; MX_NOTIF.siap = true;
    mxNotifAngka(); mxNotifRender(); mxPushSinkron(); mxPushAjak();
  }).catch(function () {});
}
function mxNotifAngka() {
  var n = MX_NOTIF.belum;
  document.querySelectorAll('.mx-bell').forEach(function (b) {
    var x = b.querySelector('.mx-bell-n'); x.hidden = !n; x.textContent = n > 99 ? '99+' : String(n);
    b.setAttribute('aria-label', n ? 'Notifikasi, ' + n + ' belum dibaca' : 'Notifikasi');
  });
  try { if (navigator.setAppBadge) { if (n) navigator.setAppBadge(n); else navigator.clearAppBadge(); } } catch (e) {}
}
function mxNotifBuka(buka, pemicu) {
  var pn = document.getElementById('mx-notif'); if (!pn) return;
  pn.hidden = !buka;
  document.querySelectorAll('.mx-bell').forEach(function (b) { b.setAttribute('aria-expanded', buka ? 'true' : 'false'); });
  if (buka) { MX_NOTIF.pemicu = pemicu || null; mxNotifRender(); mxNotifMuat(); var f = pn.querySelector('button'); if (f) f.focus(); }
}
function mxWaktuLalu(t) {
  var m = String(t || '').match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/); if (!m) return String(t || '');
  var d = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]), s = (Date.now() - d.getTime()) / 60000;
  if (s < 1) return 'baru saja'; if (s < 60) return Math.floor(s) + ' menit lalu'; if (s < 1440) return Math.floor(s / 60) + ' jam lalu';
  if (s < 2880) return 'kemarin'; return d.getDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'][d.getMonth()];
}
function mxPushStatus() {
  if (!mxPushDukung()) return mxIos() && !mxStandalone() ? 'ios' : 'tidak';
  if (Notification.permission === 'denied') return 'blokir';
  if (Notification.permission === 'granted' && localStorage.getItem('moona_push_ok') === String((moonaSession() || {}).id)) return 'aktif';
  return 'belum';
}
function mxNotifRender() {
  var pn = document.getElementById('mx-notif'); if (!pn || pn.hidden) return;
  var st = mxPushStatus(), h = '<div class="mxn-head"><b>Notifikasi</b>'
    + (MX_NOTIF.belum ? '<button type="button" class="mxn-link" data-mxn="semua">Tandai semua dibaca</button>' : '')
    + '<button type="button" class="mxn-tutup" data-mxn="tutup" aria-label="Tutup">' + moonaIcon('x') + '</button></div>';
  h += '<div class="mxn-push mxn-push-' + st + '">' + ({
    aktif: '<span>✓ Notifikasi HP aktif di perangkat ini</span><button type="button" class="mxn-link" data-mxn="matikan">Matikan</button>',
    belum: '<span>Dapatkan pemberitahuan tugas dan persetujuan di HP ini.</span><button type="button" class="btn btn-primary btn-sm" data-mxn="aktifkan">Aktifkan notifikasi</button>',
    blokir: '<span>Notifikasi diblokir. Izinkan notifikasi untuk Moona Hub di pengaturan HP/browser, lalu buka lagi.</span>',
    ios: '<span>Di iPhone: buka Moona Hub dari ikon di layar utama (Bagikan → Tambahkan ke Layar Utama), lalu aktifkan di sini.</span>',
    tidak: '<span>Browser ini belum mendukung notifikasi HP. Pemberitahuan tetap muncul di lonceng ini.</span>'
  })[st] + '</div>';
  if (!MX_NOTIF.siap) h += '<div class="mxn-kosong">Memuat…</div>';
  else if (!MX_NOTIF.data.length) h += '<div class="mxn-kosong">Belum ada pemberitahuan.</div>';
  else h += '<ul class="mxn-list">' + MX_NOTIF.data.map(function (n) {
    return '<li><button type="button" class="mxn-item' + (n.dibaca ? '' : ' baru') + '" data-mxn="buka" data-id="' + moonaEsc(n.id) + '" data-link="' + moonaEsc(n.link || '') + '">'
      + '<span class="mxn-judul">' + moonaEsc(n.judul) + '</span><span class="mxn-isi">' + moonaEsc(n.isi) + '</span><span class="mxn-waktu">' + moonaEsc(mxWaktuLalu(n.dibuat)) + '</span></button></li>';
  }).join('') + '</ul>';
  pn.innerHTML = h;
  pn.onclick = function (e) {
    var b = e.target.closest('[data-mxn]'); if (!b) return; e.stopPropagation();
    var a = b.getAttribute('data-mxn');
    if (a === 'tutup') mxNotifBuka(false);
    else if (a === 'semua') mxNotifBaca({ semua: true });
    else if (a === 'aktifkan') mxPushAktifkan(b);
    else if (a === 'matikan') mxPushMatikan();
    else if (a === 'buka') { var id = b.getAttribute('data-id'), ln = b.getAttribute('data-link'); mxNotifBaca({ ids: [id] }).then(function () { if (ln) location.href = ln; }); }
  };
}
function mxNotifBaca(isi) {
  MX_NOTIF.data.forEach(function (n) { if (isi.semua || (isi.ids || []).indexOf(n.id) >= 0) n.dibaca = true; });
  MX_NOTIF.belum = MX_NOTIF.data.filter(function (n) { return !n.dibaca; }).length; mxNotifAngka(); mxNotifRender();
  return fetch(MOONA_API, { method: 'POST', body: JSON.stringify(Object.assign({ action: 'bacaNotifikasi' }, isi)) }).then(function (r) { return r.json(); }).catch(function () {});
}
function mxPushDaftar(sub) {
  return fetch(MOONA_API, { method: 'POST', body: JSON.stringify({ action: 'daftarPush', endpoint: sub.endpoint, ua: navigator.userAgent.slice(0, 160) }) }).then(function (r) { return r.json(); });
}
function mxPushAktifkan(tombol) {
  if (!MX_NOTIF.vapid) { if (typeof showToast === 'function') showToast('Server notifikasi belum siap'); return; }
  if (tombol) { tombol.disabled = true; tombol.textContent = 'Mengaktifkan…'; }
  var uid = String((moonaSession() || {}).id);
  Notification.requestPermission().then(function (izin) {
    if (izin !== 'granted') throw new Error('izin');
    return navigator.serviceWorker.ready;
  }).then(function (reg) {
    return reg.pushManager.getSubscription().then(function (ada) { return ada || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: mxB64uKeBytes(MX_NOTIF.vapid) }); });
  }).then(mxPushDaftar).then(function (d) {
    if (!d || d.status !== 'ok') throw new Error((d && d.message) || 'gagal');
    localStorage.setItem('moona_push_ok', uid); localStorage.setItem('moona_push_t', String(Date.now()));
    var aj = document.getElementById('mx-push-ajak'); if (aj) aj.remove();
    return fetch(MOONA_API, { method: 'POST', body: JSON.stringify({ action: 'tesNotifikasi' }) });
  }).then(function () { mxNotifMuat(); }).catch(function (e) {
    if (typeof showToast === 'function') showToast(e && e.message === 'izin' ? 'Notifikasi tidak diizinkan' : 'Gagal mengaktifkan notifikasi');
    mxNotifRender();
  });
}
function mxPushMatikan() {
  if (!mxPushDukung()) return;
  navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) {
    localStorage.removeItem('moona_push_ok');
    if (!sub) return;
    return fetch(MOONA_API, { method: 'POST', body: JSON.stringify({ action: 'hapusPush', endpoint: sub.endpoint }) }).then(function () { return sub.unsubscribe(); });
  }).then(mxNotifRender, mxNotifRender);
}
// HP yang sudah aktif: daftarkan ulang sehari sekali (juga kalau orang lain login di HP yang sama → notifikasi ikut pindah)
function mxPushSinkron() {
  if (!mxPushDukung() || Notification.permission !== 'granted' || !MX_NOTIF.vapid) return;
  var uid = String((moonaSession() || {}).id), t = Number(localStorage.getItem('moona_push_t') || 0);
  if (localStorage.getItem('moona_push_ok') === uid && Date.now() - t < 864e5) return;
  navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (sub) {
    if (!sub) { localStorage.removeItem('moona_push_ok'); return; }
    return mxPushDaftar(sub).then(function (d) { if (d && d.status === 'ok') { localStorage.setItem('moona_push_ok', uid); localStorage.setItem('moona_push_t', String(Date.now())); } });
  }).catch(function () {});
}
// Ajakan sekali per perangkat (bisa ditunda 7 hari)
function mxPushAjak() {
  if (mxPushStatus() !== 'belum' || document.getElementById('mx-push-ajak')) return;
  if (Date.now() < Number(localStorage.getItem('moona_push_nanti') || 0)) return;
  var b = document.createElement('div'); b.id = 'mx-push-ajak'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Aktifkan notifikasi');
  b.innerHTML = '<span class="mx-pa-ikon" aria-hidden="true">' + moonaIcon('bell') + '</span><span class="mx-pa-teks"><b>Aktifkan notifikasi HP</b>Tugas baru dan permintaan persetujuan langsung muncul di HP ini.</span>'
    + '<button type="button" class="btn btn-sm" data-pa="nanti">Nanti</button><button type="button" class="btn btn-primary btn-sm" data-pa="aktif">Aktifkan</button>';
  b.addEventListener('click', function (e) {
    var t = e.target.closest('[data-pa]'); if (!t) return;
    if (t.getAttribute('data-pa') === 'nanti') { localStorage.setItem('moona_push_nanti', String(Date.now() + 7 * 864e5)); b.remove(); }
    else mxPushAktifkan(t);
  });
  document.body.appendChild(b);
}

// Dipanggil di awal tiap modul: if (!moonaRequireAccess('crm')) throw ...
function moonaRequireAccess(currentModule) {
  var s = moonaSession();
  if (!s) { location.href = 'moona-v2-login.html'; return false; }
  window.__moonaModule = currentModule;
  moonaRefreshAccess();
  var acc = moonaAccess();
  if (acc.modules.indexOf(currentModule) >= 0) {
    try { moonaBuildShell(currentModule); } catch (e) { var sb0 = document.querySelector('.sidebar'); if (sb0) sb0.classList.add('mx-ready'); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', moonaApplyNav);
    else moonaApplyNav();
    return true;
  }
  moonaRefreshAccess(true);   // mungkin aksesnya baru saja dibuka admin → cek ulang ke server
  moonaDenied(s, acc.default || 'moona-v2-dashboard.html');
  return false;
}

// Sembunyikan menu sidebar & kartu dashboard untuk modul yang tidak dibuka.
function moonaApplyNav() {
  var acc = moonaAccess();
  // Panel lama (kalau shell gagal dibangun): sembunyikan menu yang tertutup
  var items = document.querySelectorAll('.sidebar .nav-item');
  for (var i = 0; i < items.length; i++) {
    var m = String(items[i].getAttribute('onclick') || '').match(/go\('([^']+)'\)/);
    var key = m ? moonaKeyOf(m[1]) : '';
    if (key) items[i].style.display = acc.modules.indexOf(key) >= 0 ? '' : 'none';
  }
  // Kartu modul di dashboard: sembunyikan yang tertutup, ganti singkatan dengan ikon
  var cards = document.querySelectorAll('a.mod-card[href]');
  for (var c = 0; c < cards.length; c++) {
    var k = moonaKeyOf(cards[c].getAttribute('href'));
    if (!k) continue;
    cards[c].style.display = acc.modules.indexOf(k) >= 0 ? '' : 'none';
    var ic = cards[c].querySelector('.mod-icon');
    if (ic && !ic.querySelector('svg')) ic.innerHTML = moonaIcon(k);
  }
}

// Ambil akses terbaru dari server (di belakang layar).
function moonaRefreshAccess(paksa) {
  if (window.__moonaRefreshing) return;
  var s = moonaSession(); if (!s || !s.id) return;
  var before = localStorage.getItem('moona_v2_access') || '';
  // Cukup tiap 5 menit (server tetap mengecek izin di setiap permintaan)
  if (!paksa && before && Date.now() - (Number(mxLs('moona_v2_access_t')) || 0) < 5 * 60000) return;
  window.__moonaRefreshing = true;
  fetch(MOONA_API + '?action=getMyAccess&id=' + encodeURIComponent(s.id))
    .then(function (r) { return r.json(); })
    .then(function (d) {
      if (!d || d.status !== 'ok' || !d.access) return; // backend lama → pakai yang tersimpan
      if (d.aktif === false) { moonaClearSession(); location.href = 'moona-v2-login.html'; return; }
      mxLs('moona_v2_access_t', String(Date.now()));
      var after = JSON.stringify(d.access);
      localStorage.setItem('moona_v2_access', after);
      var ns = Object.assign({}, s, { nama: d.nama || s.nama, role: d.role || s.role, jobTitle: d.jobTitle || s.jobTitle || '' });
      localStorage.setItem('moona_v2_session', JSON.stringify(ns));
      if (after !== before) {
        var mod = window.__moonaModule;
        // Akses berubah → muat ulang supaya tombol/izin di halaman ikut menyesuaikan
        if (before && mod) location.reload();
        else moonaApplyNav();
      }
    })
    .catch(function () {});
}

// ============================================================
// APP DI HP (PWA) — daftarkan service worker supaya hub bisa
// di-install ke layar utama Android & iPhone.
// Portal klien (client-view) sengaja tidak ikut.
// ============================================================
var moonaInstallPrompt = null;
function moonaIsStandalone() {
  return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
}
if (!/moona-v2-client-view(\.html)?$/.test(location.pathname)) {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('/sw.js').catch(function () {});
    });
  }
  // Android/Chrome: simpan tawaran "Install app" supaya bisa dipicu dari tombol sendiri.
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    moonaInstallPrompt = e;
    document.dispatchEvent(new Event('moona-installable'));
  });
  window.addEventListener('appinstalled', function () {
    moonaInstallPrompt = null;
    document.dispatchEvent(new Event('moona-installed'));
  });
}

// Banner kecil "Pasang Moona Hub" — hanya di HP, hanya kalau belum di-install,
// bisa ditutup (muncul lagi setelah 14 hari).
function moonaInstallBanner() {
  if (/moona-v2-client-view(\.html)?$/.test(location.pathname)) return;
  if (moonaIsStandalone() || window.innerWidth > 960) return;
  try { var d = +localStorage.getItem('moona_install_dismiss') || 0; if (Date.now() - d < 14 * 864e5) return; } catch (e) {}
  if (document.getElementById('mx-install')) return;

  var ua = navigator.userAgent;
  var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var iosSafari = ios && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
  var msg, btn = '';
  if (moonaInstallPrompt) {
    msg = 'Pasang Moona Hub di HP supaya bisa dibuka seperti aplikasi.';
    btn = '<button type="button" class="mx-install-go">Pasang</button>';
  } else if (iosSafari) {
    msg = 'Pasang di iPhone: ketuk tombol <b>Share</b> <span aria-hidden="true">⬆︎</span> lalu pilih <b>Add to Home Screen</b>.';
  } else if (ios) {
    msg = 'Untuk memasang Moona Hub di iPhone, buka halaman ini di <b>Safari</b>.';
  } else {
    return; // Android: tunggu sampai Chrome siap menawarkan install
  }
  if (!document.getElementById('mx-install-css')) {
    var st = document.createElement('style'); st.id = 'mx-install-css';
    st.textContent = '.mx-install{ position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:60; display:flex;align-items:center;gap:12px;padding:12px 10px 12px 12px; background:#fff;color:var(--mx-ink,#13223A);border:1px solid var(--mx-line,#E2E8F1);border-radius:14px; box-shadow:0 18px 40px -14px rgba(10,29,58,.35),0 2px 6px rgba(10,29,58,.08); font-family:var(--mx-font,system-ui,sans-serif);font-size:13.5px;line-height:1.45; } .mx-install-ic{width:40px;height:40px;border-radius:10px;flex-shrink:0} .mx-install-txt{flex:1;min-width:0} .mx-install-go{border:0;border-radius:9px;background:var(--mx-blue,#406EB6);color:#fff;font:inherit;font-weight:650;padding:9px 16px;cursor:pointer;flex-shrink:0} .mx-install-x{border:0;background:transparent;color:#7F8DA3;font-size:22px;line-height:1;width:32px;height:32px;border-radius:8px;cursor:pointer;flex-shrink:0} .mx-install-x:hover{background:#F3F6FA;color:#13223A}';
    document.head.appendChild(st);
  }
  var el = document.createElement('div');
  el.id = 'mx-install';
  el.className = 'mx-install';
  el.setAttribute('role', 'status');
  el.innerHTML = '<img src="/icons/icon-192.png" alt="" class="mx-install-ic"><div class="mx-install-txt">' + msg + '</div>' + btn
    + '<button type="button" class="mx-install-x" aria-label="Tutup">×</button>';
  document.body.appendChild(el);
  el.querySelector('.mx-install-x').addEventListener('click', function () {
    try { localStorage.setItem('moona_install_dismiss', String(Date.now())); } catch (e) {}
    el.remove();
  });
  var go = el.querySelector('.mx-install-go');
  if (go) go.addEventListener('click', function () {
    if (!moonaInstallPrompt) return;
    moonaInstallPrompt.prompt();
    moonaInstallPrompt.userChoice.finally(function () { moonaInstallPrompt = null; el.remove(); });
  });
}
document.addEventListener('moona-installable', moonaInstallBanner);
document.addEventListener('moona-installed', function () { var el = document.getElementById('mx-install'); if (el) el.remove(); });
window.addEventListener('load', function () { setTimeout(moonaInstallBanner, 1500); });

// ============================================================
// FOTO LAPORAN — ambil dari kamera/galeri HP, dikecilkan di HP,
// lalu diunggah ke folder Drive proyek lewat backend (aksi uploadFoto).
// Dipakai di Laporan Build, Laporan Design, dan portal klien (thumbnail).
// ============================================================
var MOONA_FOTO_SISI = 1600, MOONA_FOTO_MUTU = 0.78, MOONA_FOTO_MAKS = 12;

function moonaEsc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
// ID file Drive dari link (folder tidak dihitung sebagai file)
function moonaDriveId(url) {
  var m = String(url || '').match(/(?:\/file\/d\/|[?&]id=)([\w-]{20,})/);
  return m ? m[1] : '';
}
// Isi kolom FotoURL → daftar link unik (bisa beberapa, dipisah baris baru / koma / spasi)
function moonaFotoList(v) {
  var out = [];
  String(v || '').split(/[\s,]+/).forEach(function (u) { u = u.trim(); if (/^https?:\/\//i.test(u) && out.indexOf(u) < 0) out.push(u); });
  return out;
}
function moonaFotoThumb(url, w) {
  var id = moonaDriveId(url);
  return id ? 'https://drive.google.com/thumbnail?id=' + id + '&sz=w' + (w || 400) : '';
}
// Deretan thumbnail untuk kartu laporan & layar approval. Link yang bukan foto (folder) tampil sebagai tombol.
function moonaFotoStrip(v, opt) {
  opt = opt || {};
  var list = moonaFotoList(v);
  if (!list.length) return '';
  var max = opt.max || 8, html = '<div class="mx-thumbs">';
  list.slice(0, max).forEach(function (u) {
    var t = moonaFotoThumb(u, opt.size || 320);
    html += t
      ? '<a class="mx-thumb" href="' + moonaEsc(u) + '" target="_blank" rel="noopener"><img src="' + moonaEsc(t) + '" alt="Foto laporan" loading="lazy" onerror="this.parentNode.classList.add(\'is-link\');this.remove()"><span>Buka foto</span></a>'
      : '<a class="mx-thumb is-link" href="' + moonaEsc(u) + '" target="_blank" rel="noopener"><span>' + (/\/folders\//.test(u) ? 'Buka folder foto' : 'Buka link foto') + '</span></a>';
  });
  if (list.length > max) html += '<span class="mx-thumb-more">+' + (list.length - max) + '</span>';
  return html + '</div>';
}

// Kecilkan foto di HP: sisi terpanjang 1600 px, JPEG. Foto 4–8 MB biasanya jadi 200–500 KB.
function moonaKecilkanFoto(file) {
  return new Promise(function (resolve, reject) {
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      try {
        var w = img.naturalWidth, h = img.naturalHeight, s = Math.min(1, MOONA_FOTO_SISI / Math.max(w, h));
        var c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(w * s)); c.height = Math.max(1, Math.round(h * s));
        var g = c.getContext('2d');
        g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
        g.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        resolve(c.toDataURL('image/jpeg', MOONA_FOTO_MUTU));
      } catch (e) { URL.revokeObjectURL(url); reject(e); }
    };
    img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('"' + (file.name || 'file') + '" bukan foto atau tidak bisa dibaca')); };
    img.src = url;
  });
}

// Pesan error yang bisa dibaca tim (error jaringan bawaan browser berbahasa Inggris)
function moonaPesanError(e) {
  var m = (e && e.message) || String(e || '');
  if (!m || /failed to fetch|load failed|networkerror|network request failed|timed? ?out/i.test(m)) return 'koneksi terputus';
  return m;
}

// info.action = 'uploadBuktiBayar' → foto bukti transfer (disimpan privat di folder Keuangan, hasilnya ID file)
function moonaUnggahFoto(dataUrl, info) {
  var body = info.action === 'uploadBuktiBayar'
    ? { action: 'uploadBuktiBayar', data: dataUrl, tanggal: info.tanggal || '' }
    : { action: 'uploadFoto', data: dataUrl, projectId: info.projectId, jenis: info.jenis || 'build', tanggal: info.tanggal || '' };
  return fetch(MOONA_API, { method: 'POST', body: JSON.stringify(body) })
    .then(function (r) { return r.json(); })
    .then(function (d) {
      if (d && d.status === 'ok') return d;
      var msg = (d && d.message) || 'Upload gagal';
      if (/not defined|tidak dikenal/i.test(msg)) msg = 'fitur upload foto belum aktif di server, backend perlu di-update';
      var err = new Error(msg); err.permanen = !!(d && (d.code === 'FORBIDDEN' || d.code === 'AUTH')) || /belum aktif/.test(msg);
      throw err;
    });
}

// Pasang pemilih foto di sebuah wadah. Mengembalikan:
//   jumlah()  → banyak foto terpilih      siap() → semua foto selesai dikecilkan
//   reset()   → kosongkan
//   unggah({projectId, jenis, tanggal}, onProgress(ke, total)) → Promise<[url foto]>
//     Foto yang sudah terunggah tidak diunggah ulang saat dicoba lagi.
function moonaFotoPicker(el, opt) {
  opt = opt || {};
  var items = [], seq = 0, sibuk = false, MAKS = opt.maks || MOONA_FOTO_MAKS;
  el.innerHTML = '<div class="mx-foto"><div class="mx-foto-grid"></div>' +
    '<label class="mx-foto-add"><input type="file" accept="image/*" multiple><span class="mx-foto-add-ic" aria-hidden="true">+</span><span>Tambah foto</span></label>' +
    '<div class="mx-foto-note">' + (opt.catatan || ('Dari kamera atau galeri, maksimal ' + MAKS + ' foto. Ukuran dikecilkan otomatis.')) + '</div></div>';
  var grid = el.querySelector('.mx-foto-grid'), input = el.querySelector('input[type=file]'), add = el.querySelector('.mx-foto-add');
  function pesan(m) { if (opt.onPesan) opt.onPesan(m); }
  function render() {
    grid.innerHTML = items.map(function (it) {
      var st = it.status === 'proses' ? '<span class="mx-foto-st">Menyiapkan…</span>'
        : it.status === 'naik' ? '<span class="mx-foto-st">Mengunggah…</span>'
        : it.status === 'ok' ? '<span class="mx-foto-st ok">Terunggah</span>'
        : it.status === 'gagal' ? '<span class="mx-foto-st err">Gagal</span>' : '';
      return '<div class="mx-foto-item' + (it.status === 'gagal' ? ' is-err' : '') + '" data-id="' + it.id + '">' +
        (it.src ? '<img src="' + it.src + '" alt="">' : '') + st +
        (sibuk ? '' : '<button type="button" class="mx-foto-x" aria-label="Hapus foto">×</button>') + '</div>';
    }).join('');
    add.style.display = (items.length >= MAKS || sibuk) ? 'none' : '';
  }
  grid.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.mx-foto-x') : null;
    if (!b || sibuk) return;
    var id = +b.parentNode.getAttribute('data-id');
    items = items.filter(function (x) { return x.id !== id; });
    render();
  });
  input.addEventListener('change', function () {
    var files = Array.prototype.slice.call(input.files || []);
    input.value = '';
    var sisa = MAKS - items.length;
    if (files.length > sisa) pesan('Maksimal ' + MAKS + ' foto');
    files.slice(0, Math.max(0, sisa)).forEach(function (f) {
      var it = { id: ++seq, status: 'proses', src: '', data: '', url: '' };
      items.push(it);
      moonaKecilkanFoto(f).then(function (d) { it.data = d; it.src = d; it.status = ''; render(); })
        .catch(function (e) { items = items.filter(function (x) { return x !== it; }); render(); pesan(e.message); });
    });
    render();
  });
  render();
  return {
    jumlah: function () { return items.length; },
    siap: function () { return items.every(function (x) { return x.status !== 'proses'; }); },
    reset: function () { items = []; sibuk = false; render(); },
    unggah: function (info, onProgress) {
      var total = items.length, selesai = items.filter(function (x) { return x.status === 'ok'; }).length;
      var antre = items.filter(function (x) { return x.status !== 'ok'; }), stop = null;
      sibuk = true; render();
      var jalan = Promise.resolve();
      antre.forEach(function (it) {
        jalan = jalan.then(function () {
          if (stop) { it.status = 'gagal'; return; }
          it.status = 'naik'; render();
          if (onProgress) onProgress(selesai + 1, total);
          var coba = function (n) {
            return moonaUnggahFoto(it.data, info).catch(function (e) { if (n > 1 && !e.permanen) return coba(n - 1); throw e; });
          };
          return coba(2)
            .then(function (d) { it.status = 'ok'; it.url = d.url || d.id; selesai++; render(); })
            .catch(function (e) { it.status = 'gagal'; render(); if (e.permanen) stop = e; else if (!stop) it.err = moonaPesanError(e); });
        });
      });
      return jalan.then(function () {
        sibuk = false; render();
        var gagal = items.filter(function (x) { return x.status === 'gagal'; });
        if (gagal.length) {
          var alasan = stop ? stop.message : (gagal[0].err || 'koneksi terputus');
          throw new Error(gagal.length + ' foto gagal diunggah (' + alasan + '). Coba kirim lagi, atau hapus foto yang gagal');
        }
        return items.map(function (x) { return x.url; });
      });
    }
  };
}

// ============================================================
// UANG & DOKUMEN KEUANGAN (invoice, kwitansi)
// ============================================================
var MOONA_ROMAWI = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
// "Rp. 45.000.000" — sama dengan format dokumen Moona
function moonaRupiah(n) {
  var v = Math.round(Number(n) || 0);
  return (v < 0 ? '-' : '') + 'Rp. ' + Math.abs(v).toLocaleString('id-ID');
}
// Angka → kata: 45000000 → "empat puluh lima juta"
function moonaTerbilang(n) {
  var S = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];
  function t(x) {
    if (x < 12) return S[x];
    if (x < 20) return t(x - 10) + ' belas';
    if (x < 100) return t(Math.floor(x / 10)) + ' puluh' + (x % 10 ? ' ' + t(x % 10) : '');
    if (x < 200) return 'seratus' + (x - 100 ? ' ' + t(x - 100) : '');
    if (x < 1000) return t(Math.floor(x / 100)) + ' ratus' + (x % 100 ? ' ' + t(x % 100) : '');
    if (x < 2000) return 'seribu' + (x - 1000 ? ' ' + t(x - 1000) : '');
    if (x < 1e6) return t(Math.floor(x / 1000)) + ' ribu' + (x % 1000 ? ' ' + t(x % 1000) : '');
    if (x < 1e9) return t(Math.floor(x / 1e6)) + ' juta' + (x % 1e6 ? ' ' + t(x % 1e6) : '');
    if (x < 1e12) return t(Math.floor(x / 1e9)) + ' miliar' + (x % 1e9 ? ' ' + t(x % 1e9) : '');
    return t(Math.floor(x / 1e12)) + ' triliun' + (x % 1e12 ? ' ' + t(x % 1e12) : '');
  }
  var v = Math.floor(Math.abs(Number(n) || 0));
  return (Number(n) < 0 ? 'minus ' : '') + (v === 0 ? 'nol' : t(v));
}
// "Empat Puluh Lima Juta Rupiah"
function moonaTerbilangRupiah(n) {
  return (moonaTerbilang(n) + ' rupiah').replace(/(^|\s)\S/g, function (c) { return c.toUpperCase(); });
}
// "2 Desember 2026"
function moonaTanggalPanjang(v) {
  var d = moonaParseDate(v); if (!d) return v ? String(v) : '';
  return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
}
// Baca angka dari input yang diketik dengan titik ribuan ("45.000.000" → 45000000; boleh minus)
function moonaBacaAngka(v) {
  var s = String(v == null ? '' : v).trim(); if (!s) return 0;
  var neg = /^-/.test(s);
  s = s.replace(/[^\d,]/g, '').replace(',', '.');
  var n = parseFloat(s) || 0;
  return neg ? -n : n;
}
// Format isi input angka saat diketik: 45000000 → "45.000.000"
function moonaFormatInputAngka(el, bolehMinus) {
  var raw = String(el.value || ''), neg = bolehMinus && /^\s*-/.test(raw);
  var digit = raw.replace(/\D/g, '').replace(/^0+(?=\d)/, '');
  el.value = (neg ? '-' : '') + (digit ? Number(digit).toLocaleString('id-ID') : '');
}
