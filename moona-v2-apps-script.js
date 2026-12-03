// ============================================================
// MOONA SYSTEM v2 — Apps Script
// ============================================================

function doPost(e) {
  var data = {}, action = '', u = null, t0 = Date.now();
  try {
    data = JSON.parse(e.postData.contents);
    action = data.action;
    // Aksi publik: login, dan chat dari klien (pakai token portal klien, bukan sesi tim)
    if (action === 'login') return login(data);
    if (action === 'addClientChat') return addClientChat(data);
    // Selain itu WAJIB sesi tim yang sah + izin modul
    u = mxAuth_(data.sid);
    if (!u) return mxDenied_('AUTH');
    if (!mxCan_(u, action, true)) {
      logActivity(u.id, u.role, action, data.id || '', 'error', 'Ditolak: tidak punya akses');
      return mxDenied_('FORBIDDEN');
    }
    data.actor = u;          // identitas pelaku dari sesi (tidak bisa dipalsukan dari browser)
    delete data.sid;
    mxMulaiLacak_();
    var res = dispatchPost(action, data);
    logActivity(u.id, u.role, action, data.id || '', 'ok', '');
    mxSelesaiTulis_();       // data berubah → cache jawaban GET lama tidak dipakai lagi
    return res;
  } catch (err) {
    logActivity(u ? u.id : '', u ? u.role : '', action, (data && data.id) || '', 'error', err.toString());
    mxSelesaiTulis_();
    return response({ status: 'error', message: err.toString() });
  } finally {
    mxCatatLambat_('POST', action, t0);
  }
}

function dispatchPost(action, data) {
    // AUTH
    if (action === 'addUser') return addUser(data);
    if (action === 'updateUser') return updateUser(data);
    if (action === 'setUserActive') return setUserActive(data);
    if (action === 'resetPassword') return resetPassword(data);
    if (action === 'saveRoleAccess') return saveRoleAccess(data);
    if (action === 'deleteRole') return deleteRole(data);
    if (action === 'saveUserAccess') return saveUserAccess(data);
    // CRM
    if (action === 'addLead') return addLead(data);
    if (action === 'updateLead') return updateLead(data);
    if (action === 'addFollowUpLog') return addFollowUpLog(data);
    // PROJECTS
    if (action === 'addProject') return addProject(data);
    if (action === 'updateProject') return updateProject(data);
    if (action === 'deleteProject') return deleteProject(data);
    // RAB
    if (action === 'addRABItem') return addRABItem(data);
    if (action === 'addRABItemsBatch') return addRABItemsBatch(data);
    if (action === 'updateRABRealisasi') return updateRABRealisasi(data);
    if (action === 'updateRABItem') return updateRABItem(data);
    if (action === 'deleteRABItem') return deleteRABItem(data);
    if (action === 'renameRABKelompok') return renameRABKelompok(data);
    if (action === 'deleteRABKelompok') return deleteRABKelompok(data);
    // LAPORAN
    if (action === 'addLaporanDesign') return addLaporanDesign(data);
    if (action === 'approvalLaporanDesign') return approvalLaporanDesign(data);
    if (action === 'addLaporanBuild') return addLaporanBuild(data);
    if (action === 'addLaporanBuildBatch') return addLaporanBuildBatch(data);
    if (action === 'approvalLaporanBuild') return approvalLaporanBuild(data);
    if (action === 'approvalLaporanBuildBatch') return approvalLaporanBuildBatch(data);
    if (action === 'uploadFoto') return mxUploadFoto(data);
    // MEETINGS
    if (action === 'addMeeting') return addMeeting(data);
    if (action === 'deleteMeeting') return deleteMeeting(data);
    if (action === 'updateMeeting') return updateMeeting(data);
    if (action === 'addActionItem') return addActionItem(data);
    if (action === 'updateActionStatus') return updateActionStatus(data);
    // FINANCE
    if (action === 'addInvoice') return addInvoice(data);
    if (action === 'updateInvoiceLunas') return updateInvoiceLunas(data);
    if (action === 'addCashflow') return addCashflow(data);
    if (action === 'deleteCashflow') return deleteCashflow(data);
    if (action === 'deleteInvoice') return deleteInvoice(data);
    if (action === 'simpanInvoice') return simpanInvoice(data);
    if (action === 'terbitkanInvoice') return terbitkanInvoice(data);
    if (action === 'batalInvoice') return batalInvoice(data);
    if (action === 'uploadBuktiBayar') return uploadBuktiBayar(data);
    if (action === 'catatPembayaran') return catatPembayaran(data);
    if (action === 'batalKwitansi') return batalKwitansi(data);
    if (action === 'simpanPengaturanKeuangan') return simpanPengaturanKeuangan(data);
    // RAPAT MANAGER
    if (action === 'siapkanRapat') return siapkanRapat(data);
    if (action === 'simpanRapatPengaturan') return simpanRapatPengaturan(data);
    if (action === 'simpanMetrik') return simpanMetrik(data);
    if (action === 'hapusMetrik') return hapusMetrik(data);
    if (action === 'isiNilaiMetrik') return isiNilaiMetrik(data);
    if (action === 'ubahRapat') return ubahRapat(data);
    if (action === 'mulaiRapat') return mulaiRapat(data);
    if (action === 'pindahSegmen') return pindahSegmen(data);
    if (action === 'simpanRapatTeks') return simpanRapatTeks(data);
    if (action === 'tutupRapat') return tutupRapat(data);
    if (action === 'simpanPrioritas') return simpanPrioritas(data);
    if (action === 'simpanHeadline') return simpanHeadline(data);
    if (action === 'simpanIsu') return simpanIsu(data);
    if (action === 'simpanTodo') return simpanTodo(data);
    if (action === 'ubahStatusTodo') return ubahStatusTodo(data);
    // CONTENT
    if (action === 'addContentPlan') return addContentPlan(data);
    if (action === 'updateContentStatus') return updateContentStatus(data);
    if (action === 'deleteContent') return deleteContent(data);
    if (action === 'addSosmedMetrics') return addSosmedMetrics(data);
    if (action === 'updateSosmedMetric') return updateSosmedMetric(data);
    if (action === 'deleteSosmedMetric') return deleteSosmedMetric(data);
    // CLIENT FILES
    if (action === 'addClientFile') return addClientFile(data);
    if (action === 'addSOP') return addSOP(data);
    if (action === 'updateSOP') return updateSOP(data);
    if (action === 'approvalSOP') return approvalSOP(data);
    if (action === 'deleteSOP') return deleteSOP(data);
    if (action === 'generateClientToken') return generateClientToken(data);
    if (action === 'revokeClientAccess') return revokeClientAccess(data);
    if (action === 'activateClientAccess') return activateClientAccess(data);
    if (action === 'deleteClientAccess') return deleteClientAccess(data);
    if (action === 'addClientChat') return addClientChat(data);
    if (action === 'markChatRead') return markChatRead(data);
    if (action === 'addTaskAssign') return addTaskAssign(data);
    if (action === 'updateTaskAssign') return updateTaskAssign(data);
    if (action === 'updateTaskStatus') return updateTaskStatus(data);
    if (action === 'pauseTaskAssign') return pauseTaskAssign(data);
    if (action === 'deleteTaskAssign') return deleteTaskAssign(data);

    if (action === 'addAsset') return addAsset(data);
    if (action === 'updateAsset') return updateAsset(data);
    if (action === 'deleteAsset') return deleteAsset(data);
    if (action === 'addAgenda') return addAgenda(data);
    if (action === 'updateAgenda') return updateAgenda(data);
    if (action === 'deleteAgenda') return deleteAgenda(data);
    return response({ status: 'error', message: 'Action tidak dikenal: ' + action });
}

function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) || '', t0 = Date.now();
  try {
    if (!action) return response({ status: 'ok', message: 'Moona API v2 aktif', versi: MX_VERSI });
    // Login lewat URL (GET) dimatikan: password tidak boleh muncul di alamat.
    if (action === 'login') return response({ status: 'error', code: 'LOGIN_POST', message: 'Muat ulang halaman login lalu coba lagi.' });
    // Aksi publik untuk portal klien (pakai token portal klien)
    if (action === 'validateClientToken') return validateClientToken(e.parameter);
    if (action === 'getClientData') return getClientData(e.parameter);
    // Kunci sesi di URL bernama "sesi". Nama "sid" TIDAK bisa dipakai: server Google
    // memblokir permintaan yang membawa parameter sid (fetch gagal sebelum script jalan).
    var u = mxAuth_(e.parameter.sesi || e.parameter.sid);
    if (action === 'getClientChat' && !u) return getClientChatPublic_(e.parameter);
    if (!u) return mxDenied_('AUTH');
    if (action === 'batch') return mxBatch_(e, u);
    if (!mxCan_(u, action, false)) return mxDenied_('FORBIDDEN');
    return mxGetCepat_(e, u);
  } catch (err) {
    return response({ status: 'error', message: err.toString() });
  } finally {
    mxCatatLambat_('GET', action, t0, e);
  }
}

function routeGet_(e, u) {
  const action = e.parameter.action;
  if (action === 'getUsers') return getUsers();
  if (action === 'getLeads') return getLeads();
  if (action === 'getFollowUpLogs') return getFollowUpLogs();
  if (action === 'getProjects') return getProjects();
  if (action === 'getRAB') return getRAB(e.parameter);
  if (action === 'getLaporanDesign') return getLaporanDesign(e.parameter);
  if (action === 'getLaporanBuild') return getLaporanBuild(e.parameter);
  if (action === 'getMeetings') return getMeetings();
  if (action === 'getActionItems') return getActionItems(e.parameter);
  if (action === 'getInvoices') return getInvoices();
  if (action === 'getCashflows') return getCashflows();
  if (action === 'getKwitansi') return getKwitansi();
  if (action === 'getPengaturanKeuangan') return getPengaturanKeuangan();
  if (action === 'getDokumenKeuangan') return getDokumenKeuangan(e.parameter);
  if (action === 'getBuktiBayar') return getBuktiBayar(e.parameter);
  if (action === 'getContentPlan') return getContentPlan(u);
  if (action === 'getClientChat') return getClientChat(e.parameter);
  if (action === 'getClientAccess') return getClientAccess();
  if (action === 'getSosmedMetrics') return getSosmedMetrics();
  if (action === 'getSOP') return getSOP();
  if (action === 'getClientFiles') return getClientFiles(e.parameter);
  if (action === 'getTaskAssign') return getTaskAssign(e.parameter);
  if (action === 'getAssets') return getAssets();
  if (action === 'getAssetAgenda') return getAssetAgenda();
  if (action === 'getActivityLog') return getActivityLog(e.parameter);
  if (action === 'getActivityRecap') return getActivityRecap(e.parameter);
  if (action === 'getAccessMap') return getAccessMap();
  if (action === 'getAllUsers') return getAllUsers();
  if (action === 'getMyAccess') return getMyAccess({ id: u.id });
  // ── PLAYBOOK MODULE ──
  if (action === 'getPlaybooks')      return getPlaybooks();
  if (action === 'getPlaybookDetail') return getPlaybookDetail(e.parameter);
  // ── RAPAT MANAGER ──
  if (action === 'getRapatDaftar') return getRapatDaftar();
  if (action === 'getRapat') return getRapat(e.parameter);
  if (action === 'getRapatAngka') return getRapatAngka(e.parameter);
  if (action === 'getTodoSaya') return getTodoSaya(u);
  return response({ status: 'ok', message: 'Moona API v2 aktif' });
}

// ════════════════════════════════════════════════════
// KECEPATAN — cache jawaban GET di server (CacheService)
// ════════════════════════════════════════════════════
// Jawaban GET disimpan per "versi data". Setiap simpan lewat hub (doPost) dan setiap edit manual
// langsung di Google Sheets (onEdit) menaikkan versi, jadi jawaban lama otomatis tidak dipakai:
// data yang dikirim ke hub tidak pernah basi. Izin tetap dicek (mxCan_) sebelum cache dibaca.
// Nilai 1 = sama untuk semua user, 2 = berbeda per user.
var MX_CACHE_GET = {
  getUsers: 1, getLeads: 1, getFollowUpLogs: 1, getProjects: 1, getRAB: 1, getLaporanDesign: 1, getLaporanBuild: 1,
  getMeetings: 1, getActionItems: 1, getInvoices: 1, getCashflows: 1, getKwitansi: 1, getPengaturanKeuangan: 1,
  getClientAccess: 1, getSosmedMetrics: 1, getSOP: 1, getClientFiles: 1, getTaskAssign: 1, getAssets: 1,
  getAssetAgenda: 1, getActivityRecap: 1, getAccessMap: 1, getAllUsers: 1, getPlaybooks: 1, getPlaybookDetail: 1,
  getRapatDaftar: 1, getRapat: 1, getRapatAngka: 1,
  getContentPlan: 2, getMyAccess: 2, getTodoSaya: 2
};
var MX_CACHE_TTL = 1200;          // detik; batas atas untuk perubahan yang tidak lewat hub maupun edit manual
var MX_CACHE_POTONG = 30000;      // karakter per kunci (batas CacheService 100 KB per nilai)
var MX_LAMBAT_MS = 2500;          // permintaan lebih lama dari ini dicatat di log eksekusi

function mxVersiData_() {
  var c = CacheService.getScriptCache(), v = c.get('mx_versi_data');
  if (!v) { v = String(Date.now()); c.put('mx_versi_data', v, 21600); }
  return v;
}
function mxNaikkanVersi_() {
  try { CacheService.getScriptCache().put('mx_versi_data', String(Date.now()) + '-' + Math.floor(Math.random() * 1e6), 21600); } catch (e) {}
}
// ── Versi per sheet ──
// Setiap jawaban GET mencatat sheet yang dibacanya. Simpan (POST) hanya menandai usang sheet yang
// disentuhnya, jadi data dari sheet lain tetap diambil dari cache (mis. simpan invoice tidak membuang
// cache RAB, Leads, Laporan). Sheet "disentuh" = dibuka lewat sheet()/mxSheetDari_ (baca atau tulis).
var MX_SH = null;                                     // sheet yang disentuh selama dilacak (null = tidak melacak)
function mxLacak_(nama) { if (MX_SH && nama) MX_SH[String(nama)] = 1; }
function mxMulaiLacak_() { MX_SH = {}; }
function mxSelesaiLacak_() { var d = MX_SH ? Object.keys(MX_SH) : []; MX_SH = null; return d; }
function mxVersiSheet_(names) {
  var c = CacheService.getScriptCache(), keys = names.map(function (n) { return 'mx_vs_' + n; });
  var all = keys.length ? c.getAll(keys) : {}, baru = {}, out = {};
  names.forEach(function (n, i) {
    var v = all[keys[i]];
    // belum ada / terbuang dari cache → buat versi baru (jawaban lama tidak akan pernah cocok)
    if (v === null || v === undefined) { v = 'i' + Date.now() + '-' + Math.floor(Math.random() * 1e6); baru[keys[i]] = v; }
    out[n] = v;
  });
  if (Object.keys(baru).length) c.putAll(baru, 21600);
  return out;
}
function mxNaikkanSheet_(names) {
  if (!names.length) return;
  var obj = {}, v = Date.now() + '-' + Math.floor(Math.random() * 1e6);
  names.forEach(function (n) { obj['mx_vs_' + n] = v; });
  try { CacheService.getScriptCache().putAll(obj, 21600); } catch (e) { mxNaikkanVersi_(); }
}
// Dipanggil setelah setiap simpan: tulis dulu ke sheet, baru versi sheet yang disentuh dinaikkan
function mxSelesaiTulis_() {
  var disentuh = mxSelesaiLacak_();
  try { SpreadsheetApp.flush(); } catch (e) {}
  if (disentuh.length) mxNaikkanSheet_(disentuh); else mxNaikkanVersi_();   // tidak diketahui → semua usang
}
// Edit langsung di Google Sheets (bukan lewat hub) → cache sheet itu dianggap usang
function onEdit(e) {
  try { mxNaikkanSheet_([e.range.getSheet().getName()]); } catch (err) { mxNaikkanVersi_(); }
}

function mxCacheSimpan_(key, teks, dep) {
  var c = CacheService.getScriptCache();
  if (teks.length <= MX_CACHE_POTONG) { c.put(key + '_d', dep || '{}', MX_CACHE_TTL); c.put(key, teks, MX_CACHE_TTL); return; }
  var n = Math.ceil(teks.length / MX_CACHE_POTONG);
  if (n > 60) return;                                   // > ±1,8 juta karakter: tidak di-cache
  var obj = {};
  obj[key + '_d'] = dep || '{}';
  for (var i = 0; i < n; i++) obj[key + '_' + i] = teks.slice(i * MX_CACHE_POTONG, (i + 1) * MX_CACHE_POTONG);
  c.putAll(obj, MX_CACHE_TTL);
  c.put(key, '#potong:' + n, MX_CACHE_TTL);             // penanda ditulis terakhir
}
function mxCacheBaca_(key) {
  var c = CacheService.getScriptCache(), v = c.get(key);
  if (v === null || v === undefined) return null;
  var m = /^#potong:(\d+)$/.exec(v);
  if (!m) return v;
  var keys = [];
  for (var i = 0; i < Number(m[1]); i++) keys.push(key + '_' + i);
  var all = c.getAll(keys), parts = [];
  for (var j = 0; j < keys.length; j++) {
    if (all[keys[j]] === null || all[keys[j]] === undefined) return null;
    parts.push(all[keys[j]]);
  }
  return parts.join('');
}
function mxGetCepat_(e, u, versi) {
  var action = e.parameter.action, jenis = MX_CACHE_GET[action], key = null, c = null;
  if (!jenis) return routeGet_(e, u);
  var tebakan = null, vAwal = null;
  try {
    c = CacheService.getScriptCache();
    var p = [];
    Object.keys(e.parameter).sort().forEach(function (k) {
      if (['sesi', 'sid', '_', 'action'].indexOf(k) < 0) p.push(k + '=' + e.parameter[k]);
    });
    // MX_VERSI ikut kunci: setiap deploy backend baru otomatis memakai cache baru (jawaban versi lama tidak terpakai)
    var mentah = MX_VERSI + '|' + action + '|' + p.join('&') + (jenis === 2 ? '|u=' + u.id : '');
    key = 'mxr_' + (versi || mxVersiData_()) + '_' + Utilities.base64EncodeWebSafe(
      Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, mentah, Utilities.Charset.UTF_8)).replace(/=+$/, '');
    var dep = c.get(key + '_d'), hit = dep ? mxCacheBaca_(key) : null;
    if (hit !== null) {
      var simpan = JSON.parse(dep), skr = mxVersiSheet_(Object.keys(simpan)), sama = true;
      Object.keys(simpan).forEach(function (n) { if (skr[n] !== simpan[n]) sama = false; });
      if (sama) return ContentService.createTextOutput(hit).setMimeType(ContentService.MimeType.JSON);
    }
    // versi sheet yang biasa dibaca aksi ini, diambil SEBELUM membaca data (penjaga balapan dengan simpan)
    tebakan = JSON.parse(c.get('mx_dep_' + action) || 'null');
    if (tebakan) vAwal = mxVersiSheet_(tebakan);
  } catch (err) { key = null; }
  mxMulaiLacak_();
  var out;
  try { out = routeGet_(e, u); } finally { var dibaca = mxSelesaiLacak_(); }
  if (key && dibaca.length) {
    try {
      var teks = out.getContent();
      var lengkap = tebakan && dibaca.every(function (n) { return tebakan.indexOf(n) >= 0; });
      if (!lengkap) {
        // aksi baru / membaca sheet lain dari biasanya: catat dulu, cache mulai permintaan berikutnya
        var gabung = (tebakan || []).concat(dibaca.filter(function (n) { return !tebakan || tebakan.indexOf(n) < 0; }));
        c.put('mx_dep_' + action, JSON.stringify(gabung), 21600);
      } else if (/^\{"status":"ok"/.test(teks)) {
        var vAkhir = mxVersiSheet_(dibaca), aman = true, catat = {};
        dibaca.forEach(function (n) { if (vAkhir[n] !== vAwal[n]) aman = false; catat[n] = vAkhir[n]; });
        if (aman) mxCacheSimpan_(key, teks, JSON.stringify(catat));   // ada yang simpan di tengah jalan → jangan di-cache
      }
    } catch (err2) { /* cache hanya pelengkap */ }
  }
  return out;
}
// Banyak GET dalam satu permintaan: q = [{"action":"getProjects"}, {"action":"getRAB","projectId":"…"}].
// Satu halaman biasanya butuh 4–7 data; digabung jadi satu panggilan supaya tidak antre di server Google.
var MX_BATCH_MAKS = 12;
function mxBatch_(e, u) {
  var q;
  try { q = JSON.parse(e.parameter.q || '[]'); } catch (err) { return response({ status: 'error', message: 'Format batch salah' }); }
  if (!Array.isArray(q) || !q.length || q.length > MX_BATCH_MAKS) return response({ status: 'error', message: 'Isi batch 1–' + MX_BATCH_MAKS + ' permintaan' });
  var versi = mxVersiData_();
  var bagian = q.map(function (item) {
    try {
      var prm = {};
      Object.keys(item || {}).forEach(function (k) { if (k !== 'sesi' && k !== 'sid') prm[k] = String(item[k]); });
      var a = prm.action || '';
      if (!a || a === 'batch' || a === 'login') return '{"status":"error","message":"Aksi tidak valid"}';
      if (!mxCan_(u, a, false)) return mxDenied_('FORBIDDEN').getContent();
      return mxGetCepat_({ parameter: prm }, u, versi).getContent();
    } catch (err) {
      return JSON.stringify({ status: 'error', message: String(err) });
    }
  });
  return ContentService.createTextOutput('{"status":"ok","hasil":[' + bagian.join(',') + ']}').setMimeType(ContentService.MimeType.JSON);
}

// ── Pemicu pendukung kecepatan ──
// 1) Jaga hangat: setelah lama tidak dipakai, permintaan pertama ke web app bisa ±18 detik
//    (server Google memuat ulang script). Tiap 5 menit pada jam kerja web app dipanggil sekali.
// 2) Perubahan struktur sheet (hapus/sisip baris, urutkan, dsb.) tidak memicu onEdit,
//    jadi pemicu onChange ikut menandai cache data hub usang.
var MX_URL_WEBAPP = 'https://script.google.com/macros/s/AKfycbx8-PT1ZpbuCfSLoso8gF2JDpuN7nKI1zU1K-7AA4sBVZhrRyU_w_rN6KjBuQoKtGQQkw/exec';
var MX_PEMICU_CEPAT = ['mxJagaHangat', 'mxSaatSheetBerubah'];
function mxJagaHangat() {
  var jam = Number(Utilities.formatDate(new Date(), 'Asia/Jakarta', 'HH'));
  if (jam < 6 || jam >= 22) return;                    // malam: biarkan tidur
  try { UrlFetchApp.fetch(MX_URL_WEBAPP, { muteHttpExceptions: true, followRedirects: true }); } catch (e) {}
}
function mxSaatSheetBerubah(e) { mxNaikkanVersi_(); }
// Jalankan sekali dari editor (akun hi.moonaarchitect). Aman diulang: pemicu lama diganti, tidak dobel.
function mxPasangPemicuCepat() {
  mxCopotPemicuCepat();
  ScriptApp.newTrigger('mxJagaHangat').timeBased().everyMinutes(5).create();
  ScriptApp.newTrigger('mxSaatSheetBerubah').forSpreadsheet(ss()).onChange().create();
  mxJagaHangat();
  var pesan = 'Pemicu terpasang: jaga hangat tiap 5 menit (06.00–22.00 WIB) + tanda data berubah saat struktur sheet diubah';
  Logger.log(pesan);
  return pesan;
}
function mxCopotPemicuCepat() {
  var n = 0;
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (MX_PEMICU_CEPAT.indexOf(t.getHandlerFunction()) >= 0) { ScriptApp.deleteTrigger(t); n++; }
  });
  return n + ' pemicu kecepatan dihapus';
}

function mxCatatLambat_(jenis, action, t0, e) {
  var ms = Date.now() - t0;
  if (ms < MX_LAMBAT_MS) return;
  if (action === 'batch') {
    try { action = 'batch[' + JSON.parse(e.parameter.q).map(function (x) { return x.action; }).join(',') + ']'; } catch (err) {}
  }
  console.log('[lambat] ' + jenis + ' ' + (action || '-') + ' ' + ms + ' ms');
}
// Utilitas (hanya membaca): ukuran & waktu baca tiap sheet. Jalankan dari editor, hasil di Log eksekusi.
function mxProfilKecepatan() {
  var t0 = Date.now(), s = ss(), out = ['buka spreadsheet ' + (Date.now() - t0) + ' ms'], total = 0;
  s.getSheets().forEach(function (sh) {
    var a = Date.now(), v = sh.getDataRange().getValues(), ms = Date.now() - a;
    total += ms;
    out.push(sh.getName() + ': ' + v.length + ' baris x ' + ((v[0] || []).length) + ' kolom (grid ' + sh.getMaxRows() + 'x' + sh.getMaxColumns() + '), baca ' + ms + ' ms');
  });
  var c = CacheService.getScriptCache(), x = Date.now();
  c.put('mx_tes_kecepatan', 'x', 60); c.get('mx_tes_kecepatan');
  out.push('total baca semua sheet ' + total + ' ms; cache tulis+baca ' + (Date.now() - x) + ' ms');
  Logger.log(out.join('\n'));
  return out;
}

// ── HELPER ──
function ss() { return SpreadsheetApp.getActiveSpreadsheet(); }
function sheet(name) { mxLacak_(name); return ss().getSheetByName(name); }
function mxSheetDari_(s, name) { mxLacak_(name); return s.getSheetByName(name); }

function norm(rows) {
  if (rows.length <= 1) return [];
  const headers = rows[0];
  return rows.slice(1)
    .filter(row => row.some(cell => cell !== '' && cell !== null))
    .map(row => {
      let obj = {};
      headers.forEach((h, i) => { obj[String(h).trim()] = row[i] !== undefined ? String(row[i]) : ''; });
      return obj;
    });
}

function getById(sheetName, id) {
  const s = sheet(sheetName);
  const rows = s.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(id)) return { row: i + 1, data: rows[i], headers: rows[0] };
  }
  return null;
}

function updateCol(sheetName, id, colName, value) {
  const s = sheet(sheetName);
  const rows = s.getDataRange().getValues();
  const headers = rows[0];
  const col = headers.indexOf(colName);
  if (col < 0) return false;
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(id)) {
      s.getRange(i + 1, col + 1).setValue(value);
      return true;
    }
  }
  return false;
}

function updateCols(sheetName, id, updates) {
  const s = sheet(sheetName);
  const rows = s.getDataRange().getValues();
  const headers = rows[0];
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(id)) {
      for (const [colName, value] of Object.entries(updates)) {
        const col = headers.indexOf(colName);
        if (col >= 0) s.getRange(i + 1, col + 1).setValue(value);
      }
      return true;
    }
  }
  return false;
}

function nowId() { return new Date().getTime(); }
function nowStr() { return new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }); }

function response(data) {
  return ContentService
    .createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}

// ════════════════════════════════════════════════════
// KEAMANAN — sesi bertanda tangan + izin per aksi + hash password
// ════════════════════════════════════════════════════
// Alur: login (POST) → server memberi "sid" bertanda tangan HMAC (berlaku 30 hari).
// Setiap permintaan lain wajib membawa sid; server mengecek tanda tangan, status akun,
// lalu izin modul untuk aksi itu. Ganti password = semua sid lama orang itu gugur.
// Kunci rahasia dibuat otomatis sekali di Script Properties (MOONA_SESSION_SECRET).
var MX_SESSION_DAYS = 30;
// Penanda versi backend (tampil di <URL web app> tanpa parameter) — untuk cek deploy sudah masuk
var MX_VERSI = '2026-12-04 cache-ikut-versi';

// Aksi → modul yang boleh memakainya. Baca = punya akses modul (Lihat/Kelola).
// Tulis = level Kelola. '*' = semua akun yang login. Owner selalu boleh.
var MX_PERM = {
  // baca
  getUsers: '*', getMyAccess: '*',
  getLeads: 'crm', getFollowUpLogs: 'crm',
  getProjects: 'projects,aset,client-portal,dashboard,finance,laporan-build,laporan-design,meetings',
  getRAB: 'projects,finance,laporan-build',
  getLaporanDesign: 'laporan-design,projects', getLaporanBuild: 'laporan-build,projects',
  getMeetings: 'meetings,crm,dashboard', getActionItems: 'meetings,dashboard',
  getInvoices: 'finance', getCashflows: 'finance',
  getKwitansi: 'finance', getPengaturanKeuangan: 'finance', getDokumenKeuangan: 'finance', getBuktiBayar: 'finance',
  getContentPlan: 'content,dashboard', getSosmedMetrics: 'content',
  getClientAccess: 'client-portal', getClientFiles: 'client-portal', getClientChat: 'client-portal',
  getSOP: 'sop', getTaskAssign: 'projects,dashboard',
  getAssets: 'aset', getAssetAgenda: 'aset',
  getActivityLog: 'activity', getActivityRecap: 'activity',
  getAccessMap: 'usermgmt', getAllUsers: 'usermgmt',
  getPlaybooks: 'playbook', getPlaybookDetail: 'playbook',
  getRapatDaftar: 'rapat', getRapat: 'rapat', getRapatAngka: 'rapat', getTodoSaya: '*',
  // tulis
  addUser: 'usermgmt', updateUser: 'usermgmt', setUserActive: 'usermgmt', resetPassword: 'usermgmt',
  saveRoleAccess: 'usermgmt', deleteRole: 'usermgmt', saveUserAccess: 'usermgmt',
  addLead: 'crm', updateLead: 'crm', addFollowUpLog: 'crm',
  addProject: 'projects', updateProject: 'projects', deleteProject: 'projects',
  addRABItem: 'projects', addRABItemsBatch: 'projects', updateRABRealisasi: 'projects,laporan-build',
  updateRABItem: 'projects', deleteRABItem: 'projects', renameRABKelompok: 'projects', deleteRABKelompok: 'projects',
  addLaporanDesign: 'laporan-design', approvalLaporanDesign: 'laporan-design',
  addLaporanBuild: 'laporan-build', addLaporanBuildBatch: 'laporan-build', approvalLaporanBuild: 'laporan-build',
  approvalLaporanBuildBatch: 'laporan-build',
  uploadFoto: 'laporan-design,laporan-build',
  addMeeting: 'meetings,crm', deleteMeeting: 'meetings', updateMeeting: 'meetings',
  addActionItem: 'meetings', updateActionStatus: 'meetings',
  addInvoice: 'finance', updateInvoiceLunas: 'finance', addCashflow: 'finance', deleteCashflow: 'finance', deleteInvoice: 'finance',
  simpanInvoice: 'finance', terbitkanInvoice: 'finance', batalInvoice: 'finance', uploadBuktiBayar: 'finance',
  catatPembayaran: 'finance', batalKwitansi: 'finance', simpanPengaturanKeuangan: 'finance',
  addContentPlan: 'content', updateContentStatus: 'content', deleteContent: 'content',
  addSosmedMetrics: 'content', updateSosmedMetric: 'content', deleteSosmedMetric: 'content',
  addClientFile: 'client-portal', generateClientToken: 'client-portal', revokeClientAccess: 'client-portal',
  activateClientAccess: 'client-portal', deleteClientAccess: 'client-portal', markChatRead: 'client-portal',
  addSOP: 'sop', updateSOP: 'sop', approvalSOP: 'sop', deleteSOP: 'sop',
  addTaskAssign: 'projects', updateTaskAssign: 'projects', updateTaskStatus: 'projects,dashboard',
  pauseTaskAssign: 'projects', deleteTaskAssign: 'projects',
  addAsset: 'aset', updateAsset: 'aset', deleteAsset: 'aset', addAgenda: 'aset', updateAgenda: 'aset', deleteAgenda: 'aset',
  // Rapat Manager: modul 'rapat' hanya terbuka untuk Owner & peserta (lihat getAccessForUser)
  siapkanRapat: 'rapat', simpanRapatPengaturan: 'rapat', simpanMetrik: 'rapat', hapusMetrik: 'rapat', isiNilaiMetrik: 'rapat',
  ubahRapat: 'rapat', mulaiRapat: 'rapat', pindahSegmen: 'rapat', simpanRapatTeks: 'rapat', tutupRapat: 'rapat',
  simpanPrioritas: 'rapat', simpanHeadline: 'rapat', simpanIsu: 'rapat', simpanTodo: 'rapat', ubahStatusTodo: '*'
};
// Aksi persetujuan: hanya role tertentu (Owner selalu boleh). [] = hanya Owner.
var MX_ROLE_ONLY = {
  approvalLaporanDesign: ['StudioHead'],
  approvalLaporanBuild: ['OperasionalManager'],
  approvalLaporanBuildBatch: ['OperasionalManager'],
  approvalSOP: [],
  deleteSOP: [],
  // Rekening tujuan transfer & pembatalan dokumen keuangan: hanya Finance (dan Owner)
  simpanPengaturanKeuangan: ['Finance'],
  batalInvoice: ['Finance'],
  batalKwitansi: ['Finance'],
  // Peserta, jadwal & daftar metrik Rapat Manager: hanya Owner
  simpanRapatPengaturan: [], simpanMetrik: [], hapusMetrik: []
};

function mxDenied_(code) {
  return response(code === 'AUTH'
    ? { status: 'error', code: 'AUTH', message: 'Sesi berakhir. Silakan masuk lagi.' }
    : { status: 'error', code: 'FORBIDDEN', message: 'Akunmu tidak punya akses untuk aksi ini.' });
}
var MX_SECRET_MEMO_ = null;
function mxSecret_() {
  if (MX_SECRET_MEMO_) return MX_SECRET_MEMO_;
  var props = PropertiesService.getScriptProperties();
  var sec = props.getProperty('MOONA_SESSION_SECRET');
  if (!sec) {
    // dibuat sekali saja; kunci supaya dua permintaan pertama tidak membuat kunci berbeda
    var lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      sec = props.getProperty('MOONA_SESSION_SECRET');
      if (!sec) { sec = Utilities.getUuid() + Utilities.getUuid(); props.setProperty('MOONA_SESSION_SECRET', sec); }
    } finally { lock.releaseLock(); }
  }
  MX_SECRET_MEMO_ = sec;
  return sec;
}
function mxB64_(bytes) { return Utilities.base64EncodeWebSafe(bytes).replace(/=+$/, ''); }
function mxSign_(text) { return mxB64_(Utilities.computeHmacSha256Signature(String(text), mxSecret_())); }
function mxHex_(bytes) { return bytes.map(function (b) { return ('0' + ((b + 256) % 256).toString(16)).slice(-2); }).join(''); }

// Password disimpan sebagai sha256$<salt>$<hash> (200 putaran). Teks biasa lama tetap bisa
// dipakai login sekali, lalu otomatis diganti hash.
function mxHashPw_(pw, salt) {
  salt = salt || Utilities.getUuid().replace(/-/g, '').slice(0, 16);
  var h = salt + '|' + String(pw).trim();
  for (var k = 0; k < 200; k++) h = mxHex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, h, Utilities.Charset.UTF_8));
  return 'sha256$' + salt + '$' + h;
}
function mxCheckPw_(stored, pw) {
  stored = String(stored == null ? '' : stored);
  if (stored.indexOf('sha256$') === 0) return mxHashPw_(pw, stored.split('$')[1]) === stored;
  return stored.trim() !== '' && stored.trim() === String(pw).trim();
}

// sid = v1.<userId>.<kedaluwarsa>.<tanda tangan>; tanda tangan ikut password tersimpan.
function mxMakeSid_(userId, pwStored) {
  var base = String(userId) + '.' + (Date.now() + MX_SESSION_DAYS * 86400000);
  return 'v1.' + base + '.' + mxSign_(base + '|' + String(pwStored));
}
function mxUserById_(id) {
  var cache = CacheService.getScriptCache(), key = 'mxu_' + id, hit = cache.get(key);
  if (hit) { try { return JSON.parse(hit); } catch (e) {} }
  var rows = sheet('Users').getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) !== String(id)) continue;
    var u = {
      id: String(rows[i][0]), nama: String(rows[i][1]), username: String(rows[i][2]), pw: String(rows[i][3]),
      role: String(rows[i][4]), aktif: String(rows[i][5]).trim().toUpperCase() === 'TRUE', jobTitle: String(rows[i][6] || ''),
      access: getAccessForUser(rows[i], rows[0])
    };
    cache.put(key, JSON.stringify(u), 60);   // perubahan role/akses berlaku ≤ 1 menit
    return u;
  }
  return null;
}
function mxForgetUser_(id) { try { CacheService.getScriptCache().remove('mxu_' + id); } catch (e) {} }
function mxAuth_(sid) {
  if (!sid) return null;
  var p = String(sid).split('.');
  if (p.length !== 4 || p[0] !== 'v1') return null;
  var exp = Number(p[2]);
  if (!exp || exp < Date.now()) return null;
  var u = mxUserById_(p[1]);
  if (!u || !u.aktif) return null;
  if (mxSign_(p[1] + '.' + p[2] + '|' + u.pw) !== p[3]) return null;
  return u;
}
function mxCan_(u, action, isWrite) {
  if (u.role === 'Owner') return true;
  var only = MX_ROLE_ONLY[action];
  if (only && only.indexOf(u.role) < 0) return false;
  var spec = MX_PERM[action];
  if (!spec) return false;               // aksi tak dikenal: hanya Owner
  if (spec === '*') return true;
  var lv = (u.access && u.access.levels) || {};
  return spec.split(',').some(function (m) { var l = lv[m.trim()]; return l && (!isWrite || l === 'manage'); });
}
// ── Utilitas (jalankan manual dari editor Apps Script, SETELAH versi ini di-deploy) ──
// Ubah semua password yang masih teks biasa menjadi hash sekaligus.
// (Tanpa ini pun, password otomatis di-hash saat orangnya login.)
function mxHashAllPasswords() {
  var sh = sheet('Users'), rows = sh.getDataRange().getValues(), n = 0;
  for (var i = 1; i < rows.length; i++) {
    var pw = String(rows[i][3] == null ? '' : rows[i][3]);
    if (!rows[i][0] || !pw.trim() || pw.indexOf('sha256$') === 0) continue;
    sh.getRange(i + 1, 4).setValue(mxHashPw_(pw)); mxForgetUser_(rows[i][0]); n++;
  }
  Logger.log(n + ' password diubah ke hash');
  return n;
}
// Paksa SEMUA orang login ulang (misal ada HP/laptop tim yang hilang).
function mxResetSemuaSesi() {
  PropertiesService.getScriptProperties().deleteProperty('MOONA_SESSION_SECRET');
  MX_SECRET_MEMO_ = null;
  Logger.log('Semua sesi diputus. Semua orang perlu login lagi.');
}

function mxIsOwner_(data) { return !!(data && data.actor && data.actor.role === 'Owner'); }
function mxUserRole_(id) {
  var rows = sheet('Users').getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) if (String(rows[i][0]) === String(id)) return String(rows[i][4]);
  return '';
}
// Akun Owner hanya boleh diubah oleh Owner (mencegah admin lain menaikkan dirinya jadi Owner).
function mxGuardOwnerTarget_(data, targetId, newRole) {
  if (mxIsOwner_(data)) return null;
  if (newRole === 'Owner' || (targetId && mxUserRole_(targetId) === 'Owner'))
    return response({ status: 'error', code: 'FORBIDDEN', message: 'Hanya Owner yang boleh mengubah akun atau role Owner.' });
  return null;
}

// ── AUTH ──
function login(data) {
  var uname = String(data.username || '').trim().toLowerCase(), pw = String(data.password || '');
  if (!uname || !pw.trim()) return response({ status: 'error', message: 'Login gagal' });
  var cache = CacheService.getScriptCache(), fk = 'mxlf_' + uname, fails = Number(cache.get(fk) || 0);
  if (fails >= 8) return response({ status: 'error', code: 'LOCKED', message: 'Terlalu banyak percobaan gagal. Coba lagi 15 menit lagi.' });
  var sh = sheet('Users'), rows = sh.getDataRange().getValues(), known = null;
  for (var i = 1; i < rows.length; i++) {
    var r = rows[i];
    if (String(r[2]).trim().toLowerCase() !== uname) continue;
    known = known || r;
    if (String(r[5]).trim().toUpperCase() !== 'TRUE' || !mxCheckPw_(r[3], pw)) continue;
    var stored = String(r[3]);
    if (stored.indexOf('sha256$') !== 0) { stored = mxHashPw_(pw); sh.getRange(i + 1, 4).setValue(stored); }  // upgrade ke hash
    cache.remove(fk); mxForgetUser_(r[0]);
    logActivity(r[0], r[4], 'login', '', 'ok', '');
    return response({
      status: 'ok', id: r[0], nama: r[1], username: r[2], role: r[4], jobTitle: String(r[6] || ''),
      access: getAccessForUser(r, rows[0]), sid: mxMakeSid_(String(r[0]), stored)
    });
  }
  cache.put(fk, String(fails + 1), 900);
  if (known) logActivity(known[0], known[4], 'login', '', 'error', fails + 1 >= 8 ? 'Login gagal 8x berturut-turut — dikunci 15 menit' : 'Password salah / akun nonaktif');
  return response({ status: 'error', message: 'Login gagal' });
}

function getUsers() {
  const rows = sheet('Users').getDataRange().getValues();
  if (rows.length <= 1) return response({ status: 'ok', data: [] });
  const users = rows.slice(1)
    .filter(r => String(r[5]).trim().toUpperCase() === 'TRUE')
    .map(r => ({ id: String(r[0]), nama: String(r[1]), role: String(r[4]), jobTitle: String(r[6] || '') }));
  return response({ status: 'ok', data: users });
}

function addUser(data) {
  var g = mxGuardOwnerTarget_(data, null, data.role); if (g) return g;
  if (!String(data.password || '').trim()) return response({ status: 'error', message: 'Password awal wajib diisi' });
  const s = sheet('Users');
  const id = 'USR-' + nowId();
  s.appendRow([id, data.nama, data.username, mxHashPw_(data.password), data.role, 'TRUE', data.jobTitle || '']);
  return response({ status: 'ok', id });
}

// ── CRM ──
function addLead(data) {
  const s = sheet('Leads');
  const id = 'LEAD-' + nowId();
  // Tanggal masuk: kalau user kirim manual (format YYYY-MM-DD dari input date), pakai itu.
  // Kalau tidak, default ke nowStr().
  const tgl = (data.tglMasuk && String(data.tglMasuk).trim()) ? String(data.tglMasuk).trim() : nowStr();
  s.appendRow([
    id, data.nama, data.wa, data.alamat || '', data.sumber,
    data.layanan, data.proyek, data.tahap || 'Consultation',
    tgl, tgl, data.followup || '', '', '', data.nilai || '', ''
  ]);
  return response({ status: 'ok', id });
}

function getLeads() {
  return response({ status: 'ok', data: norm(sheet('Leads').getDataRange().getValues()) });
}

function updateLead(data) {
  const updates = {};
  if (data.tahap !== undefined) {
    updates['TahapPipeline'] = data.tahap;
    updates['TanggalMasukTahap'] = nowStr();
  }
  if (data.status !== undefined) {
    updates['StatusAkhir'] = data.status;
    if (data.status === 'Deal') updates['TanggalClosing'] = nowStr();
  }
  if (data.alasanLost !== undefined) updates['AlasanLost'] = data.alasanLost;
  if (data.followup !== undefined) updates['FollowUpBerikutnya'] = data.followup;
  if (data.nilai !== undefined) updates['NilaiKontrak'] = data.nilai;
  if (data.alamat !== undefined) updates['Alamat'] = data.alamat;
  if (data.nama !== undefined) updates['Nama'] = data.nama;
  if (data.wa !== undefined) updates['NoWA'] = data.wa;
  if (data.sumber !== undefined) updates['Sumber'] = data.sumber;
  if (data.layanan !== undefined) updates['TipeLayanan'] = data.layanan;
  if (data.proyek !== undefined) updates['TipeProyek'] = data.proyek;
  if (data.tglMasuk !== undefined) updates['TanggalMasuk'] = data.tglMasuk;
  updateCols('Leads', data.id, updates);
  return response({ status: 'ok' });
}

function addFollowUpLog(data) {
  const id = 'FU-' + nowId();
  sheet('FollowUpLog').appendRow([id, data.leadId, data.catatan, nowStr(), data.pic || '']);
  if (data.followupNext) updateCol('Leads', data.leadId, 'FollowUpBerikutnya', data.followupNext);
  return response({ status: 'ok', id });
}

function getFollowUpLogs() {
  return response({ status: 'ok', data: norm(sheet('FollowUpLog').getDataRange().getValues()) });
}

// ── PROJECTS ──
function addProject(data) {
  const s = sheet('Projects');
  const id = 'PRJ-' + nowId();
  s.appendRow([
    id, data.leadId || '', data.nama, data.klien,
    data.tipeProyek, data.tipeLayanan, data.segmen,
    data.pic, data.mulai, data.target, data.nilai || '',
    'Aktif', data.catatan || '', nowStr(), data.folderFoto || ''
  ]);
  return response({ status: 'ok', id });
}

function getProjects() {
  return response({ status: 'ok', data: norm(sheet('Projects').getDataRange().getValues()) });
}

function updateProject(data) {
  const updates = { TanggalUpdate: nowStr() };
  ['StatusProyek','PIC','TargetSelesai','CatatanProyek','NilaiKontrak','FolderFoto','NamaProyek','TanggalMulai','NamaKlien','TipeLayanan','Segmen','TipeProyek'].forEach(k => {
    if (data[k] !== undefined) updates[k] = data[k];
  });
  updateCols('Projects', data.id, updates);
  return response({ status: 'ok' });
}

// Hapus proyek + cascade delete data terkait (RAB, TaskAssign, LaporanDesign, LaporanBuild)
function deleteProject(data) {
  const projectId = data.id;
  if (!projectId) return response({ status: 'error', message: 'Project ID kosong.' });
  const summary = { rab: 0, task: 0, lapDesign: 0, lapBuild: 0, project: 0 };
  // 1) Hapus item RAB
  summary.rab = deleteRowsByCol('RAB', 'Project_ID', projectId);
  // 2) Hapus task assignments
  summary.task = deleteRowsByCol('TaskAssign', 'Project_ID', projectId);
  // 3) Hapus laporan design
  summary.lapDesign = deleteRowsByCol('LaporanDesign', 'Project_ID', projectId);
  // 4) Hapus laporan build
  summary.lapBuild = deleteRowsByCol('LaporanBuild', 'Project_ID', projectId);
  // 5) Hapus baris proyeknya sendiri
  summary.project = deleteRowsByCol('Projects', 'ID', projectId);
  return response({ status: 'ok', summary });
}

// Helper: hapus semua row di sheet tertentu yang kolomnya cocok dengan value tertentu.
// Iterasi dari belakang biar deleteRow tidak shift index baris di atasnya.
function deleteRowsByCol(sheetName, colName, value) {
  let s;
  try { s = sheet(sheetName); } catch (e) { return 0; }
  const rows = s.getDataRange().getValues();
  if (!rows.length) return 0;
  const headers = rows[0];
  const colIdx = headers.indexOf(colName);
  if (colIdx < 0) return 0;
  let count = 0;
  for (let i = rows.length - 1; i >= 1; i--) {
    if (String(rows[i][colIdx]) === String(value)) { s.deleteRow(i + 1); count++; }
  }
  return count;
}

// ── RAB ──
function addRABItem(data) {
  const id = 'RAB-' + nowId();
  const total = (parseFloat(data.volume) || 0) * (parseFloat(data.harga) || 0);
  sheet('RAB').appendRow([
    id, data.projectId, data.kelompok || '', data.nama,
    data.volume, data.satuan, data.harga, total, 0, 0
  ]);
  // Recalculate all bobot for this project
  recalcRABBobot(data.projectId);
  return response({ status: 'ok', id, total });
}

// Batch insert multiple items in same kelompok — dipakai dari modal Tambah Item RAB
// Payload: { projectId, kelompok, items: [{nama, volume, satuan, harga}, ...] }
function addRABItemsBatch(data) {
  if (!data.items || !Array.isArray(data.items) || data.items.length === 0) {
    return response({ status: 'error', message: 'Tidak ada item untuk disimpan.' });
  }
  const s = sheet('RAB');
  const ids = [];
  const baseId = nowId();
  data.items.forEach((it, idx) => {
    const id = 'RAB-' + baseId + '-' + idx;
    const vol = parseFloat(it.volume) || 0;
    const harga = parseFloat(it.harga) || 0;
    const total = vol * harga;
    s.appendRow([
      id, data.projectId, data.kelompok || '', it.nama,
      it.volume, it.satuan, it.harga, total, 0, 0
    ]);
    ids.push(id);
  });
  recalcRABBobot(data.projectId);
  return response({ status: 'ok', ids, count: ids.length });
}

// Rename semua item dengan kelompok lama → kelompok baru pada satu proyek
function renameRABKelompok(data) {
  const s = sheet('RAB');
  const rows = s.getDataRange().getValues();
  const headers = rows[0];
  const pidCol = headers.indexOf('Project_ID');
  const kelompokCol = headers.indexOf('KelompokPekerjaan');
  if (pidCol < 0 || kelompokCol < 0) return response({ status: 'error', message: 'Kolom RAB tidak lengkap.' });
  let count = 0;
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][pidCol]) === String(data.projectId) && String(rows[i][kelompokCol]) === String(data.oldName)) {
      s.getRange(i + 1, kelompokCol + 1).setValue(data.newName || '');
      count++;
    }
  }
  return response({ status: 'ok', count });
}

// Hapus seluruh item di satu kelompok pada satu proyek (sekaligus recalc bobot)
function deleteRABKelompok(data) {
  const s = sheet('RAB');
  const rows = s.getDataRange().getValues();
  const headers = rows[0];
  const pidCol = headers.indexOf('Project_ID');
  const kelompokCol = headers.indexOf('KelompokPekerjaan');
  if (pidCol < 0 || kelompokCol < 0) return response({ status: 'error', message: 'Kolom RAB tidak lengkap.' });
  // Iterate dari belakang biar deleteRow tidak shift index untuk row di atasnya
  let count = 0;
  for (let i = rows.length - 1; i >= 1; i--) {
    if (String(rows[i][pidCol]) === String(data.projectId) && String(rows[i][kelompokCol]) === String(data.kelompok)) {
      s.deleteRow(i + 1);
      count++;
    }
  }
  if (count > 0) recalcRABBobot(data.projectId);
  return response({ status: 'ok', count });
}


function updateRABItem(data) {
  updateCols('RAB', data.id, {
    NamaItem: data.nama,
    KelompokPekerjaan: data.kelompok || '',
    Volume: data.volume,
    Satuan: data.satuan,
    HargaSatuan: data.harga,
    Total: (parseFloat(data.volume)||0) * (parseFloat(data.harga)||0)
  });
  // Recalculate bobot for all items in this project
  const rows = norm(sheet('RAB').getDataRange().getValues());
  const item = rows.find(r => r['ID'] === data.id);
  if(item) recalcRABBobot(item['Project_ID']);
  return response({ status: 'ok' });
}
function recalcRABBobot(projectId) {
  const sh = sheet('RAB');
  const rows = sh.getDataRange().getValues();
  const headers = rows[0];
  const pidCol = headers.indexOf('Project_ID');
  const totalCol = headers.indexOf('Total');
  const bobotCol = headers.indexOf('Bobot');
  // Sum total for project
  let sumTotal = 0;
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][pidCol]) === String(projectId)) {
      sumTotal += parseFloat(rows[i][totalCol]) || 0;
    }
  }
  if (sumTotal === 0) return;
  // Update bobot for each row
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][pidCol]) === String(projectId)) {
      const rowTotal = parseFloat(rows[i][totalCol]) || 0;
      const bobot = sumTotal > 0 ? Math.round((rowTotal / sumTotal) * 10000) / 100 : 0;
      sh.getRange(i + 1, bobotCol + 1).setValue(bobot);
    }
  }
}

function deleteRABItem(data) {
  const sh = sheet('RAB');
  const rows = sh.getDataRange().getValues();
  let projectId = '';
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(data.id)) {
      projectId = String(rows[i][1]);
      sh.deleteRow(i + 1);
      break;
    }
  }
  if (projectId) recalcRABBobot(projectId);
  return response({ status: 'ok' });
}

function getRAB(params) {
  const data = norm(sheet('RAB').getDataRange().getValues());
  const filtered = params.projectId ? data.filter(r => r['Project_ID'] === params.projectId) : data;
  return response({ status: 'ok', data: filtered });
}

function updateRABRealisasi(data) {
  updateCol('RAB', data.id, 'Realisasi', data.realisasi);
  return response({ status: 'ok' });
}

// ── LAPORAN DESIGN ──
function addLaporanDesign(data) {
  const id = 'LPD-' + nowId();
  sheet('LaporanDesign').appendRow([
    id, data.projectId, nowStr(), data.pic,
    data.fase, data.persentase, data.deskripsi || '',
    data.fotoUrl || '', data.assignKe || '',
    'Pending', ''
  ]);
  return response({ status: 'ok', id });
}

function getLaporanDesign(params) {
  const data = norm(sheet('LaporanDesign').getDataRange().getValues());
  const filtered = params.projectId ? data.filter(r => r['Project_ID'] === params.projectId) : data;
  return response({ status: 'ok', data: filtered });
}

function approvalLaporanDesign(data) {
  updateCols('LaporanDesign', data.id, {
    StatusApproval: data.status,
    CatatanApproval: data.catatan || ''
  });
  return response({ status: 'ok' });
}

// ── LAPORAN BUILD ──
function addLaporanBuild(data) {
  const id = 'LPB-' + nowId();
  sheet('LaporanBuild').appendRow([
    id, data.projectId, nowStr(), data.pic,
    data.rabId || '', data.namaItem,
    data.progressItem, data.keterangan || '',
    data.fotoUrl || '', data.jumlahTukang || '0',
    'Pending',                  // StatusApproval (K)
    ''                          // CatatanApproval (L)
  ]);
  // Update realisasi RAB hanya kalau auto-approve (untuk sekarang: tidak)
  // Realisasi RAB di-sync saat approval, bukan saat submit
  return response({ status: 'ok', id });
}

function getLaporanBuild(params) {
  const data = norm(sheet('LaporanBuild').getDataRange().getValues());
  const filtered = params.projectId ? data.filter(r => r['Project_ID'] === params.projectId) : data;
  return response({ status: 'ok', data: filtered });
}

function approvalLaporanBuild(data) {
  const sh = sheet('LaporanBuild');
  const rows = sh.getDataRange().getValues();
  const headers = rows[0];
  let target = null;
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(data.id)) {
      target = {};
      headers.forEach((h, idx) => target[h] = rows[i][idx]);
      break;
    }
  }
  if (!target) return response({ status: 'error', message: 'Laporan tidak ditemukan' });

  // Update status & catatan approval (kolom K & L di sheet)
  updateCols('LaporanBuild', data.id, {
    StatusApproval: data.status,
    CatatanApproval: data.catatan || ''
  });

  // Kalau Approved, sync realisasi RAB
  if (data.status === 'Approved' && target['RAB_ID']) {
    const progress = parseFloat(target['ProgressItem'] || 0);
    if (!isNaN(progress)) {
      updateCol('RAB', String(target['RAB_ID']), 'Realisasi', progress);
    }
  }

  return response({ status: 'ok' });
}

// Satu laporan harian = satu kali kirim, berisi banyak item pekerjaan.
// Kolom tambahan (dibuat otomatis kalau belum ada): Laporan_ID, TanggalLaporan, Kendala.
// Anti-duplikat: browser mengirim laporanId yang sama saat kirim ulang (misal sinyal putus),
// jadi laporan yang sudah tersimpan tidak tercatat dua kali.
function addLaporanBuildBatch(data) {
  var items = Array.isArray(data.items) ? data.items : [];
  if (!data.projectId) return response({ status: 'error', message: 'Proyek wajib dipilih' });
  if (!items.length) return response({ status: 'error', message: 'Tambahkan minimal 1 item pekerjaan' });
  if (items.length > 50) return response({ status: 'error', message: 'Maksimal 50 item per laporan' });
  for (var v = 0; v < items.length; v++) {
    var pv = parseFloat(items[v].progressItem);
    if (isNaN(pv) || pv < 0 || pv > 100) return response({ status: 'error', message: 'Item ' + (v + 1) + ': progress harus 0-100' });
  }
  var sh = sheet('LaporanBuild');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var headers = mxEnsureCols_(sh, ['Laporan_ID', 'TanggalLaporan', 'Kendala']);
    var cLap = headers.indexOf('Laporan_ID'), cTgl = headers.indexOf('TanggalLaporan'), cKen = headers.indexOf('Kendala');
    var laporanId = String(data.laporanId || '').replace(/[^\w-]/g, '').slice(0, 60) || ('LAP-' + nowId());
    var rows = sh.getDataRange().getValues(), lama = [];
    for (var r = 1; r < rows.length; r++) if (String(rows[r][cLap]) === laporanId) lama.push(String(rows[r][0]));
    if (lama.length) { data.id = laporanId; return response({ status: 'ok', ids: lama, laporanId: laporanId, duplikat: true }); }

    var tgl = mxIsoDate_(data.tanggalLaporan) || mxToday_();
    var pic = String(data.pic || (data.actor && data.actor.nama) || '');
    var base = nowId(), waktu = nowStr(), out = [], ids = [];
    for (var i = 0; i < items.length; i++) {
      var it = items[i], id = 'LPB-' + base + '-' + i;
      var row = [
        id, data.projectId, waktu, pic,
        it.rabId || '', it.namaItem || '',
        it.progressItem, it.keterangan || '',
        data.fotoUrl || '', data.jumlahTukang || '0',
        'Pending',                // StatusApproval (K)
        ''                        // CatatanApproval (L)
      ];
      while (row.length < headers.length) row.push('');
      row[cLap] = laporanId;
      row[cTgl] = "'" + tgl;      // tanda ' = simpan sebagai teks, supaya formatnya tetap YYYY-MM-DD
      row[cKen] = String(data.kendala || '').slice(0, 2000);
      out.push(row);
      ids.push(id);
    }
    sh.getRange(sh.getLastRow() + 1, 1, out.length, headers.length).setValues(out);
    data.id = laporanId;          // dicatat di Log Aktivitas
    return response({ status: 'ok', ids: ids, laporanId: laporanId });
  } finally {
    lock.releaseLock();
  }
}

// Approve / reject banyak item sekaligus (tombol "Approve semua" per laporan).
// Hanya item yang masih Pending yang diubah. Item yang di-approve meng-update realisasi RAB.
function approvalLaporanBuildBatch(data) {
  var ids = (Array.isArray(data.ids) ? data.ids : []).map(String).filter(function (x) { return x; });
  var status = String(data.status || '');
  var catatan = String(data.catatan || '').slice(0, 2000);
  if (!ids.length) return response({ status: 'error', message: 'Pilih minimal 1 item' });
  if (status !== 'Approved' && status !== 'Rejected') return response({ status: 'error', message: 'Status tidak valid' });
  if (status === 'Rejected' && !catatan.trim()) return response({ status: 'error', message: 'Reject wajib disertai catatan' });
  var sh = sheet('LaporanBuild');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var rows = sh.getDataRange().getValues(), h = rows[0].map(function (x) { return String(x).trim(); });
    var cSt = h.indexOf('StatusApproval'), cCat = h.indexOf('CatatanApproval');
    var cRab = h.indexOf('RAB_ID'), cProg = h.indexOf('ProgressItem'), cLap = h.indexOf('Laporan_ID');
    if (cSt < 0 || cCat < 0) return response({ status: 'error', message: 'Kolom StatusApproval/CatatanApproval tidak ditemukan' });
    var mau = {}; ids.forEach(function (x) { mau[x] = true; });
    var diubah = [], dilewati = 0, rab = {}, lapId = '';
    for (var i = 1; i < rows.length; i++) {
      var id = String(rows[i][0]);
      if (!mau[id]) continue;
      var st = String(rows[i][cSt] || 'Pending');
      if (st !== 'Pending') { dilewati++; continue; }
      sh.getRange(i + 1, cSt + 1).setValue(status);
      sh.getRange(i + 1, cCat + 1).setValue(catatan);
      diubah.push(id);
      if (!lapId && cLap >= 0) lapId = String(rows[i][cLap] || '');
      if (status === 'Approved' && cRab >= 0 && rows[i][cRab] !== '') {
        var prog = parseFloat(rows[i][cProg]);
        if (!isNaN(prog)) rab[String(rows[i][cRab])] = prog;
      }
    }
    var rabDiubah = 0, rabIds = Object.keys(rab);
    if (rabIds.length) {
      var rs = sheet('RAB'), rr = rs.getDataRange().getValues();
      var cReal = rr[0].map(function (x) { return String(x).trim(); }).indexOf('Realisasi');
      if (cReal >= 0) {
        for (var j = 1; j < rr.length; j++) {
          var rid = String(rr[j][0]);
          if (rab.hasOwnProperty(rid)) { rs.getRange(j + 1, cReal + 1).setValue(rab[rid]); rabDiubah++; }
        }
      }
    }
    data.id = lapId || diubah.join(',').slice(0, 200);   // dicatat di Log Aktivitas
    return response({ status: 'ok', updated: diubah.length, ids: diubah, skipped: dilewati, rabUpdated: rabDiubah });
  } finally {
    lock.releaseLock();
  }
}

// ════════════════════════════════════════════════════
// FOTO LAPORAN — upload langsung dari HP
// ════════════════════════════════════════════════════
// Browser mengecilkan foto dulu (±1600 px, JPEG), lalu mengirimnya sebagai base64.
// Disimpan ke folder Drive proyek:  <folder proyek>/<Laporan Build|Laporan Design>/<YYYY-MM-DD>/
// Folder proyek = link di kolom FolderFoto proyek; kalau kosong/tidak bisa diakses, dibuat otomatis
// di "Moona Hub — Foto Proyek" (dan linknya diisikan ke FolderFoto kalau kolom itu masih kosong).
var MX_FOTO_MAX_BYTES = 8 * 1024 * 1024;
function mxUploadFoto(data) {
  var b64 = String(data.data || ''), mime = String(data.mimeType || 'image/jpeg');
  var m = b64.match(/^data:([\w.+-]+\/[\w.+-]+);base64,/);
  if (m) { mime = m[1]; b64 = b64.slice(m[0].length); }
  if (!/^image\/(jpeg|png|webp|gif|heic|heif)$/.test(mime)) return response({ status: 'error', message: 'Format foto tidak didukung' });
  if (!b64) return response({ status: 'error', message: 'Foto kosong' });
  if (b64.length > MX_FOTO_MAX_BYTES * 4 / 3) return response({ status: 'error', message: 'Foto terlalu besar (maks 8 MB)' });
  var proj = data.projectId ? getById('Projects', String(data.projectId)) : null;
  if (!proj) return response({ status: 'error', message: 'Proyek tidak ditemukan' });

  var jenis = data.jenis === 'design' ? 'Laporan Design' : 'Laporan Build';
  var tgl = mxIsoDate_(data.tanggal) || mxToday_();
  var ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : mime === 'image/gif' ? 'gif' : 'jpg';
  var nama = tgl + '_' + Utilities.formatDate(new Date(), 'Asia/Jakarta', 'HHmmss') + '_' + Math.floor(Math.random() * 9000 + 1000) + '.' + ext;
  var blob = Utilities.newBlob(Utilities.base64Decode(b64), mime, nama);

  var file = mxFolderFotoLaporan_(proj, jenis, tgl).createFile(blob);
  var publik = true;
  // Supaya thumbnail tampil di hub & portal klien. Sama seperti cara lama ("Anyone with link"),
  // tapi per file, bukan seluruh folder.
  try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) { publik = false; }
  var fid = file.getId();
  data.id = fid;                  // dicatat di Log Aktivitas
  return response({
    status: 'ok', id: fid, publik: publik,
    url: 'https://drive.google.com/file/d/' + fid + '/view',
    thumb: 'https://drive.google.com/thumbnail?id=' + fid + '&sz=w800'
  });
}

function mxFolderFotoLaporan_(proj, jenis, tgl) {
  var lock = LockService.getScriptLock();   // cegah folder tanggal dobel saat beberapa foto diunggah bersamaan
  lock.waitLock(20000);
  try {
    var h = proj.headers.map(function (x) { return String(x).trim(); }), row = proj.data;
    var cNama = h.indexOf('NamaProyek'), cFolder = h.indexOf('FolderFoto');
    var link = cFolder >= 0 ? String(row[cFolder] || '').trim() : '';
    var kandidat = [];
    var fid = mxDriveId_(link);
    if (fid) { try { kandidat.push(DriveApp.getFolderById(fid)); } catch (e) {} }
    for (var k = 0; k < kandidat.length; k++) {
      try { return mxSubfolder_(mxSubfolder_(kandidat[k], jenis), tgl); } catch (e) {}   // folder proyek tidak bisa ditulisi → pakai cadangan
    }
    var namaProyek = (cNama >= 0 ? String(row[cNama] || '') : '') || String(row[0]);
    var folderProyek = mxSubfolder_(mxFolderRoot_('MOONA_FOTO_FOLDER', 'Moona Hub — Foto Proyek'), mxNamaAman_(namaProyek) + ' (' + row[0] + ')');
    if (cFolder >= 0 && !link) sheet('Projects').getRange(proj.row, cFolder + 1).setValue(folderProyek.getUrl());
    return mxSubfolder_(mxSubfolder_(folderProyek, jenis), tgl);
  } finally {
    lock.releaseLock();
  }
}

// ════════════════════════════════════════════════════
// BACKUP HARIAN DATABASE
// ════════════════════════════════════════════════════
// Setiap hari ±01.00 WIB: seluruh spreadsheet diekspor ke file .xlsx di folder Drive
// "Moona Hub — Backup Database". Backup lebih dari 30 hari dibuang ke Sampah otomatis.
// PASANG SEKALI: di editor Apps Script pilih fungsi mxPasangBackupHarian → Jalankan → izinkan akses.
// Memulihkan data: buka file backup tanggal sebelum kejadian, salin baris/sheet yang hilang.
var MX_BACKUP_HARI = 30, MX_BACKUP_AWALAN = 'Moona Hub DB ';
function mxPasangBackupHarian() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'mxBackupHarian') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('mxBackupHarian').timeBased().everyDays(1).atHour(1).inTimezone('Asia/Jakarta').create();
  var hasil = mxBackupHarian();
  var pesan = 'Backup harian terpasang (setiap hari ±01.00 WIB). Backup pertama: ' + hasil +
    '. Folder: ' + mxFolderRoot_('MOONA_BACKUP_FOLDER', 'Moona Hub — Backup Database').getUrl();
  Logger.log(pesan);
  return pesan;
}

function mxBackupHarian() {
  try {
    var ssx = ss(), tgl = mxToday_(), nama = MX_BACKUP_AWALAN + tgl;
    var folder = mxFolderRoot_('MOONA_BACKUP_FOLDER', 'Moona Hub — Backup Database');
    ['.xlsx', ''].forEach(function (akhiran) {   // dijalankan ulang di hari yang sama → ganti file hari itu
      var lama = folder.getFilesByName(nama + akhiran);
      while (lama.hasNext()) lama.next().setTrashed(true);
    });
    var cara = 'xlsx';
    try {
      var res = UrlFetchApp.fetch('https://docs.google.com/spreadsheets/d/' + ssx.getId() + '/export?format=xlsx', {
        headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true
      });
      if (res.getResponseCode() !== 200) throw new Error('HTTP ' + res.getResponseCode());
      folder.createFile(res.getBlob().setName(nama + '.xlsx'));
    } catch (e) {
      cara = 'salinan Sheets';          // cadangan: salinan file utuh
      DriveApp.getFileById(ssx.getId()).makeCopy(nama, folder);
    }
    var batas = new Date(Date.now() - MX_BACKUP_HARI * 864e5), it = folder.getFiles(), dibuang = 0;
    while (it.hasNext()) {
      var f = it.next();
      if (f.getName().indexOf(MX_BACKUP_AWALAN) === 0 && f.getDateCreated() < batas) { f.setTrashed(true); dibuang++; }
    }
    logActivity('', 'Sistem', 'backupHarian', '', 'ok', nama + ' (' + cara + '), ' + dibuang + ' backup lama dibuang');
    return nama + ' (' + cara + ')';
  } catch (err) {
    logActivity('', 'Sistem', 'backupHarian', '', 'error', err.toString());
    throw err;                          // Google mengirim email ke pemilik script kalau trigger gagal
  }
}

// ── Utilitas kecil ──
function mxToday_() { return Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd'); }
function mxIsoDate_(v) { var s = String(v || '').trim(); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : ''; }
function mxDriveId_(url) { var m = String(url || '').match(/(?:\/folders\/|\/d\/|[?&]id=)([\w-]{20,})/); return m ? m[1] : ''; }
function mxNamaAman_(s) { return String(s || '').replace(/[\\\/:*?"<>|#]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) || 'Proyek'; }
function mxSubfolder_(induk, nama) { var it = induk.getFoldersByName(nama); return it.hasNext() ? it.next() : induk.createFolder(nama); }
// Folder utama yang ID-nya disimpan di Script Properties (dibuat sekali di Drive pemilik script)
function mxFolderRoot_(kunci, nama) {
  var props = PropertiesService.getScriptProperties(), id = props.getProperty(kunci);
  if (id) { try { var f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (e) {} }
  var baru = DriveApp.createFolder(nama);
  props.setProperty(kunci, baru.getId());
  return baru;
}
// Pastikan kolom-kolom ini ada di baris judul (ditambahkan di ujung kanan). Mengembalikan daftar judul.
function mxEnsureCols_(sh, names) {
  var lastCol = Math.max(sh.getLastColumn(), 1);
  var headers = sh.getRange(1, 1, 1, lastCol).getValues()[0].map(function (x) { return String(x).trim(); });
  while (headers.length && headers[headers.length - 1] === '') headers.pop();
  var kurang = names.filter(function (n) { return headers.indexOf(n) < 0; });
  if (kurang.length) {
    sh.getRange(1, headers.length + 1, 1, kurang.length).setValues([kurang]);
    headers = headers.concat(kurang);
  }
  return headers;
}

// ── MEETINGS ──
function addMeeting(data) {
  const id = 'MTG-' + nowId();
  sheet('Meetings').appendRow([
    id, data.judul, data.tipe, data.projectId || '',
    nowStr(), data.peserta || '', data.keputusan || '', data.catatan || '',
    data.tanggalMeeting || '', data.lokasi || '',
    data.pesertaHadir || '', data.visibleToClient || 'No'
  ]);
  return response({ status: 'ok', id });
}

// Hanya kolom yang dikirim yang diubah. Dulu semua kolom ditulis ulang, jadi reschedule/batal
// (yang hanya mengirim 2–3 field) menghapus peserta, keputusan, catatan, dan proyek.
var MX_MEETING_KOLOM = { judul: 'Judul', tipe: 'Tipe', projectId: 'Project_ID', peserta: 'Peserta', keputusan: 'Keputusan', catatan: 'Catatan',
  tanggalMeeting: 'TanggalMeeting', lokasi: 'Lokasi', pesertaHadir: 'PesertaHadir', visibleToClient: 'VisibleToClient', status: 'Status' };
function updateMeeting(data) {
  var ubah = {};
  Object.keys(MX_MEETING_KOLOM).forEach(function (k) { if (data[k] !== undefined && data[k] !== null) ubah[MX_MEETING_KOLOM[k]] = data[k]; });
  if (ubah.Status !== undefined) {
    if (['', 'Terjadwal', 'Selesai', 'Batal'].indexOf(String(ubah.Status)) < 0) return mxGagal_('Status meeting tidak valid');
    mxEnsureCols_(sheet('Meetings'), ['Status']);
  }
  if (!Object.keys(ubah).length) return mxGagal_('Tidak ada yang diubah');
  if (!updateCols('Meetings', data.id, ubah)) return mxGagal_('Meeting tidak ditemukan');
  return response({ status: 'ok' });
}

function getMeetings() {
  return response({ status: 'ok', data: norm(sheet('Meetings').getDataRange().getValues()) });
}

function addActionItem(data) {
  const id = 'ACT-' + nowId();
  sheet('ActionItems').appendRow([id, data.meetingId, data.deskripsi, data.pic, data.deadline, 'Open', '']);
  return response({ status: 'ok', id });
}

function getActionItems(params) {
  const data = norm(sheet('ActionItems').getDataRange().getValues());
  const filtered = params.meetingId ? data.filter(r => r['Meeting_ID'] === params.meetingId) : data;
  return response({ status: 'ok', data: filtered });
}

function updateActionStatus(data) {
  updateCols('ActionItems', data.id, { Status: data.status, Catatan: data.catatan || '' });
  return response({ status: 'ok' });
}

// ── FINANCE ──
function addInvoice(data) {
  const id = 'INV-' + nowId();
  sheet('Invoice').appendRow([
    id, data.projectId, data.termin, data.nominal,
    data.kirim, data.tempo, data.status || 'Menunggu',
    data.lunas || '', data.oleh || '', data.catatan || ''
  ]);
  return response({ status: 'ok', id });
}

function getInvoices() {
  return response({ status: 'ok', data: norm(sheet('Invoice').getDataRange().getValues()) });
}

// Cara lama (tombol "Lunas"): hanya untuk invoice lama. Invoice format baru dibayar lewat catatPembayaran.
function updateInvoiceLunas(data) {
  var inv = mxCari_(mxInvTabel_(), data.id);
  if (inv && String(inv.StatusDok || '').trim()) return mxGagal_('Invoice ini dibayar lewat Catat pembayaran supaya kwitansinya ikut terbit.');
  updateCols('Invoice', data.id, { StatusBayar: 'Lunas', TanggalLunas: data.tgl });
  return response({ status: 'ok' });
}

function addCashflow(data) {
  const id = 'CF-' + nowId();
  sheet('Cashflow').appendRow([id, data.projectId || '', data.minggu || '', data.tgl, data.masuk || '0', data.keluar || '0', data.kategori || '', data.ket || '']);
  return response({ status: 'ok', id });
}

function deleteCashflow(data) {
  const sh = sheet('Cashflow');
  const rows = sh.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(data.id)) { sh.deleteRow(i + 1); break; }
  }
  return response({ status: 'ok' });
}

// Hanya draft atau invoice lama tanpa nomor & tanpa kwitansi. Invoice bernomor → batalInvoice.
function deleteInvoice(data) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var tb = mxInvTabel_(), inv = mxCari_(tb, data.id);
    if (!inv) return response({ status: 'ok' });
    if (String(inv.NoInvoice || '').trim()) return mxGagal_('Invoice bernomor tidak bisa dihapus. Pakai Batalkan supaya nomornya tetap tercatat.');
    var punya = mxKwiTabel_().rows.some(function (k) { return String(k.Invoice_ID) === String(inv.ID); });
    if (punya) return mxGagal_('Invoice ini sudah punya kwitansi, jadi tidak bisa dihapus.');
    tb.sh.deleteRow(inv._row);
    return response({ status: 'ok' });
  } finally {
    lock.releaseLock();
  }
}

function getCashflows() {
  return response({ status: 'ok', data: norm(sheet('Cashflow').getDataRange().getValues()) });
}

// ════════════════════════════════════════════════════
// INVOICE & KWITANSI — mengikuti format dokumen Moona
// ════════════════════════════════════════════════════
// Alur: invoice Draft (masih bisa diubah) → Terbit (dapat nomor, terkunci) → setiap uang masuk
// dicatat sebagai Kwitansi (boleh dicicil, foto bukti transfer wajib) → status invoice Sebagian/Lunas
// dihitung otomatis dari kwitansi aktif.
// Nomor: <urut>/INV/<kode proyek>/<bulan romawi>/<2 digit tahun>; urut berjalan per tahun untuk
// semua proyek (KWI sama). Dokumen bernomor tidak dihapus: kalau salah, Batalkan lalu buat baru.
// Baris invoice lama (sebelum fitur ini) tidak punya StatusDok → dianggap sudah terbit tanpa nomor.
// Foto bukti transfer TIDAK dibagikan (berisi data rekening klien); dibuka lewat getBuktiBayar.
var MX_INV_BASE = ['ID', 'Project_ID', 'Termin', 'Nominal', 'TanggalKirim', 'JatuhTempo', 'StatusBayar', 'TanggalLunas', 'DibuatOleh', 'Catatan'];
var MX_INV_COLS = ['NoInvoice', 'StatusDok', 'Items', 'Subtotal', 'Adjustment', 'PPN', 'Dibayar', 'AdjBayar', 'KodeProyek',
  'KepadaNama', 'KepadaAlamat', 'PembuatID', 'PembuatNama', 'TanggalTerbit', 'DisetujuiNama', 'AlasanBatal', 'Diubah'];
var MX_KWI_HEAD = ['ID', 'NoKwitansi', 'Invoice_ID', 'Project_ID', 'TanggalBayar', 'Jumlah', 'Adjustment', 'Metode', 'Rekening',
  'Keterangan', 'BuktiFoto', 'Status', 'AlasanBatal', 'PembuatID', 'PembuatNama', 'Dibuat', 'Ref'];
var MX_SETEL_HEAD = ['Kunci', 'Nilai', 'Diubah', 'Oleh'];
var MX_ROMAWI = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
var MX_NOMOR_RE = /^(\d+)\/(INV|KWI)\/[^\/]+\/[IVX]+\/(\d{2})$/;
var MX_SETEL_DEFAULT = {
  penyetuju_nama: 'Elfira Kusuma Wardani',
  rekening: '[{"bank":"BCA","atasNama":"CV MOONA STUDIO","nomor":""}]',
  kode_file: 'MG_KFI'
};

function mxGagal_(m) { return response({ status: 'error', message: m }); }
function mxNum_(v) {
  if (typeof v === 'number') return isFinite(v) ? v : 0;
  var s = String(v == null ? '' : v).trim();
  if (!s) return 0;
  if (/^-?\d+(\.\d+)?$/.test(s)) return parseFloat(s);
  var neg = /^-/.test(s);
  s = s.replace(/[^\d,]/g, '').replace(',', '.');
  var n = parseFloat(s) || 0;
  return neg ? -n : n;
}
function mxRpTeks_(n) {
  var v = Math.round(n), s = String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return (v < 0 ? '-' : '') + 'Rp ' + s;
}
// Tanggal apa pun di sheet (Date, "2026-12-02", "2/12/2026, 10.00.00") → "YYYY-MM-DD"
function mxTglIso_(v) {
  if (v instanceof Date) return isNaN(v) ? '' : Utilities.formatDate(v, 'Asia/Jakarta', 'yyyy-MM-dd');
  var s = String(v == null ? '' : v).trim(), m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) return m[1] + '-' + m[2] + '-' + m[3];
  m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (m) return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
  if (!s) return '';
  var d = new Date(s);
  return isNaN(d) ? '' : Utilities.formatDate(d, 'Asia/Jakarta', 'yyyy-MM-dd');
}
// Nilai sel: teks disimpan apa adanya (tidak diubah Sheets jadi tanggal, angka, atau rumus)
function mxSel_(v) {
  if (v instanceof Date || typeof v === 'number' || typeof v === 'boolean') return v;
  var s = String(v == null ? '' : v);
  return s === '' ? '' : "'" + s;
}
function mxSheet_(name, head) {
  var sh = sheet(name);
  if (!sh) {
    sh = ss().insertSheet(name);
    sh.appendRow(head);
    try { sh.setFrozenRows(1); } catch (e) {}
    return sh;
  }
  mxEnsureCols_(sh, head);
  return sh;
}
// Seluruh sheet sebagai objek {judul: nilai}; _row = nomor baris di sheet
function mxTabel_(sh) {
  var v = sh.getDataRange().getValues(), h = (v[0] || []).map(function (x) { return String(x).trim(); }), rows = [];
  for (var i = 1; i < v.length; i++) {
    if (!v[i].some(function (c) { return c !== '' && c !== null; })) continue;
    var o = { _row: i + 1, _raw: v[i] };
    for (var j = 0; j < h.length; j++) if (h[j]) o[h[j]] = v[i][j] === undefined ? '' : v[i][j];
    rows.push(o);
  }
  return { sh: sh, h: h, rows: rows };
}
function mxCari_(tb, id) {
  for (var i = 0; i < tb.rows.length; i++) if (String(tb.rows[i].ID) === String(id)) return tb.rows[i];
  return null;
}
// Ubah beberapa kolom; satu baris ditulis ulang sekaligus (kolom tanpa judul tidak disentuh)
function mxTulis_(tb, row, obj) {
  for (var k in obj) row[k] = obj[k];
  var arr = tb.h.map(function (k, j) {
    if (!k) return (row._raw && row._raw[j] !== undefined) ? row._raw[j] : '';
    return mxSel_(row.hasOwnProperty(k) ? row[k] : '');
  });
  tb.sh.getRange(row._row, 1, 1, tb.h.length).setValues([arr]);
}
function mxTambah_(tb, obj) {
  tb.sh.appendRow(tb.h.map(function (k) { return mxSel_(k && obj.hasOwnProperty(k) ? obj[k] : ''); }));
  obj._row = tb.sh.getLastRow();
  tb.rows.push(obj);
  return obj;
}
function mxObjTeks_(r) {
  var o = {};
  for (var k in r) {
    if (k === '_row' || k === '_raw') continue;
    var v = r[k];
    o[k] = v instanceof Date ? mxTglIso_(v) : String(v == null ? '' : v);
  }
  return o;
}
function mxInvTabel_() { return mxTabel_(mxSheet_('Invoice', MX_INV_BASE.concat(MX_INV_COLS))); }
function mxKwiTabel_() { return mxTabel_(mxSheet_('Kwitansi', MX_KWI_HEAD)); }
function mxStatusDok_(inv) { return String(inv.StatusDok || '').trim() || 'Lama'; }
function mxKolomProyek_(proj, nama) {
  if (!proj) return '';
  var i = proj.headers.map(function (x) { return String(x).trim(); }).indexOf(nama);
  return i >= 0 ? String(proj.data[i] == null ? '' : proj.data[i]).trim() : '';
}
// Kode proyek & alamat klien disimpan di data proyek supaya invoice berikutnya terisi sendiri
function mxSimpanInfoProyek_(projId, kode, alamat) {
  try {
    var sh = sheet('Projects'), h = mxEnsureCols_(sh, ['KodeProyek', 'AlamatKlien']), p = getById('Projects', projId);
    if (!p) return;
    var ck = h.indexOf('KodeProyek'), ca = h.indexOf('AlamatKlien');
    if (kode && String(p.data[ck] || '') !== kode) sh.getRange(p.row, ck + 1).setValue(mxSel_(kode));
    if (alamat && String(p.data[ca] || '') !== alamat) sh.getRange(p.row, ca + 1).setValue(mxSel_(alamat));
  } catch (e) { /* info tambahan; tidak boleh menggagalkan simpan invoice */ }
}

// ── Pengaturan keuangan (sheet PengaturanKeuangan: Kunci | Nilai) ──
function mxSetelan_() {
  var tb = mxTabel_(mxSheet_('PengaturanKeuangan', MX_SETEL_HEAD)), o = {};
  for (var k in MX_SETEL_DEFAULT) o[k] = MX_SETEL_DEFAULT[k];
  tb.rows.forEach(function (r) { var key = String(r.Kunci || '').trim(); if (key) o[key] = String(r.Nilai == null ? '' : r.Nilai); });
  return o;
}
function mxSetelSimpan_(pairs, oleh) {
  var tb = mxTabel_(mxSheet_('PengaturanKeuangan', MX_SETEL_HEAD));
  for (var key in pairs) {
    var r = null;
    for (var i = 0; i < tb.rows.length; i++) if (String(tb.rows[i].Kunci).trim() === key) { r = tb.rows[i]; break; }
    var obj = { Kunci: key, Nilai: String(pairs[key]), Diubah: nowStr(), Oleh: String(oleh || '') };
    if (r) mxTulis_(tb, r, obj); else mxTambah_(tb, obj);
  }
}
function mxRekening_(set) {
  try { var a = JSON.parse(set.rekening || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
}
function mxSetelPublik_(set) {
  return { penyetujuNama: set.penyetuju_nama || '', rekening: mxRekening_(set), kodeFile: set.kode_file || 'MG_KFI' };
}

// ── Penomoran ──
// Nomor terakhir = angka tertinggi antara pengaturan (diisi Finance untuk melanjutkan nomor manual)
// dan nomor yang sudah tercatat di sheet, jadi nomor tidak pernah dobel.
function mxNomorTerakhir_(jenis, tahun, set, tbDok, kolom) {
  var n = parseInt(set['nomor_terakhir_' + jenis + '_' + tahun], 10) || 0, yy = String(tahun).slice(2);
  tbDok.rows.forEach(function (r) {
    var m = String(r[kolom] || '').trim().match(MX_NOMOR_RE);
    if (m && m[2] === jenis && m[3] === yy) n = Math.max(n, parseInt(m[1], 10));
  });
  return n;
}
// Panggil di dalam LockService. tgl = tanggal dokumen (YYYY-MM-DD).
function mxNomorBaru_(jenis, tgl, kode, tbDok, kolom, oleh) {
  var th = tgl.slice(0, 4), set = mxSetelan_();
  var n = mxNomorTerakhir_(jenis, th, set, tbDok, kolom) + 1, pair = {};
  pair['nomor_terakhir_' + jenis + '_' + th] = n;
  mxSetelSimpan_(pair, oleh);
  return n + '/' + jenis + '/' + kode + '/' + MX_ROMAWI[parseInt(tgl.slice(5, 7), 10) - 1] + '/' + th.slice(2);
}

// ── Isi invoice ──
function mxItemsDari_(v) {
  var a = v;
  if (typeof a === 'string') { try { a = JSON.parse(a || '[]'); } catch (e) { a = []; } }
  return Array.isArray(a) ? a : [];
}
function mxItemsBersih_(arr) {
  var out = [], salah = '';
  mxItemsDari_(arr).slice(0, 40).forEach(function (it, i) {
    it = it || {};
    var nama = String(it.nama || '').trim().slice(0, 300);
    var kts = (it.kts === undefined || it.kts === null || String(it.kts).trim() === '') ? 1 : mxNum_(it.kts);
    var harga = Math.round(mxNum_(it.harga)), adj = Math.round(mxNum_(it.adj));
    if (!nama && !harga && !adj) return;
    if (!salah && !nama) salah = 'Uraian baris ' + (i + 1) + ' masih kosong';
    if (!salah && !(kts > 0)) salah = 'Kts baris ' + (i + 1) + ' harus lebih dari 0';
    if (!salah && harga < 0) salah = '@Harga baris ' + (i + 1) + ' tidak boleh minus';
    out.push({ nama: nama, kts: kts, harga: harga, adj: adj, total: Math.round(kts * harga) + adj });
  });
  if (!salah && out.length > 20) salah = 'Maksimal 20 baris per invoice';
  return { items: out, salah: salah };
}
// Pembayaran satu invoice dari kwitansi aktif. Invoice lama berstatus Lunas tanpa kwitansi = lunas penuh.
// sampai(k) opsional: hanya hitung kwitansi yang lolos (untuk riwayat per tanggal kwitansi).
function mxBayarInvoice_(inv, kwiRows, sampai) {
  var dibayar = 0, adj = 0, akhir = '', ada = false;
  kwiRows.forEach(function (k) {
    if (String(k.Invoice_ID) !== String(inv.ID) || String(k.Status || 'Aktif') === 'Batal') return;
    if (sampai && !sampai(k)) return;
    ada = true;
    dibayar += mxNum_(k.Jumlah); adj += mxNum_(k.Adjustment);
    var t = mxTglIso_(k.TanggalBayar); if (t > akhir) akhir = t;
  });
  var total = mxNum_(inv.Nominal);
  if (!ada && String(inv.StatusBayar) === 'Lunas') { dibayar = total; akhir = mxTglIso_(inv.TanggalLunas); }
  return { total: total, dibayar: dibayar, adj: adj, sisa: Math.max(0, total - dibayar - adj), akhir: akhir, adaKwitansi: ada };
}
function mxSegarkanInvoice_(tbInv, inv, kwiRows) {
  var b = mxBayarInvoice_(inv, kwiRows);
  if (!b.adaKwitansi && String(inv.StatusBayar) === 'Lunas') { b.status = 'Lunas'; return b; }   // lunas cara lama
  var status = (b.dibayar + b.adj) <= 0 ? 'Menunggu' : (b.sisa <= 0 ? 'Lunas' : 'Sebagian');
  mxTulis_(tbInv, inv, { Dibayar: b.dibayar, AdjBayar: b.adj, StatusBayar: status, TanggalLunas: status === 'Lunas' ? b.akhir : '', Diubah: nowStr() });
  b.status = status;
  return b;
}
function mxTerbitkan_(tbInv, inv, actor) {
  var tgl = mxTglIso_(inv.TanggalKirim) || mxToday_();
  var no = mxNomorBaru_('INV', tgl, String(inv.KodeProyek).trim(), tbInv, 'NoInvoice', actor.nama);
  mxTulis_(tbInv, inv, { NoInvoice: no, StatusDok: 'Terbit', TanggalTerbit: mxToday_(), DisetujuiNama: mxSetelan_().penyetuju_nama || '', Diubah: nowStr() });
  return no;
}

// Buat / ubah invoice. data: {id?, projectId, kodeProyek, kepadaNama, kepadaAlamat, termin, tanggal,
// jatuhTempo, items:[{nama,kts,harga,adj}], adjustment, catatan, terbitkan}
function simpanInvoice(data) {
  var actor = data.actor || {};
  var proj = getById('Projects', String(data.projectId || ''));
  if (!proj) return mxGagal_('Proyek tidak ditemukan');
  var bersih = mxItemsBersih_(data.items);
  if (bersih.salah) return mxGagal_(bersih.salah);
  if (!bersih.items.length) return mxGagal_('Isi minimal satu baris tagihan');
  var termin = String(data.termin || '').trim().slice(0, 60);
  if (!termin) return mxGagal_('Termin wajib diisi');
  var tgl = mxIsoDate_(data.tanggal) || mxToday_(), tempo = mxIsoDate_(data.jatuhTempo);
  if (tempo && tempo < tgl) return mxGagal_('Jatuh tempo tidak boleh sebelum tanggal invoice');
  var kode = String(data.kodeProyek || '').toUpperCase().replace(/\s+/g, '');
  if (kode && !/^[A-Z0-9-]{2,12}$/.test(kode)) return mxGagal_('Kode proyek hanya huruf, angka, atau tanda minus (2–12 karakter)');
  if (data.terbitkan && !kode) return mxGagal_('Isi kode proyek dulu sebelum menerbitkan');
  var kepada = String(data.kepadaNama || '').trim().slice(0, 120), alamat = String(data.kepadaAlamat || '').trim().slice(0, 300);
  if (!kepada) return mxGagal_('Nama klien (Kepada) wajib diisi');
  var subtotal = 0;
  bersih.items.forEach(function (it) { subtotal += it.total; });
  var adj = Math.round(mxNum_(data.adjustment)), total = subtotal + adj;
  if (total <= 0) return mxGagal_('Total tagihan harus lebih dari 0');
  var projId = String(proj.data[0]), hasil;

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var tbInv = mxInvTabel_(), inv = null;
    if (data.id) {
      inv = mxCari_(tbInv, data.id);
      if (!inv) return mxGagal_('Invoice tidak ditemukan');
      if (mxStatusDok_(inv) === 'Batal') return mxGagal_('Invoice ini sudah dibatalkan');
      if (String(inv.NoInvoice || '').trim()) return mxGagal_('Invoice yang sudah terbit tidak bisa diubah. Batalkan lalu buat invoice baru.');
      var tbK = mxKwiTabel_(), b = mxBayarInvoice_(inv, tbK.rows);
      if (b.adaKwitansi && String(inv.Project_ID) !== projId) return mxGagal_('Invoice yang sudah dibayar tidak bisa dipindah ke proyek lain');
      if (b.dibayar + b.adj > total) return mxGagal_('Total tidak boleh lebih kecil dari yang sudah dibayar (' + mxRpTeks_(b.dibayar + b.adj) + ')');
    }
    var o = {
      Project_ID: projId, Termin: termin, Nominal: total, TanggalKirim: tgl, JatuhTempo: tempo,
      Catatan: String(data.catatan || '').trim().slice(0, 500), Items: JSON.stringify(bersih.items), Subtotal: subtotal,
      Adjustment: adj, PPN: 0, KodeProyek: kode, KepadaNama: kepada, KepadaAlamat: alamat, Diubah: nowStr()
    };
    if (!inv) {
      o.ID = 'INV-' + nowId(); o.StatusDok = 'Draft'; o.StatusBayar = 'Menunggu'; o.Dibayar = 0; o.AdjBayar = 0;
      o.PembuatID = String(actor.id || ''); o.PembuatNama = String(actor.nama || ''); o.DibuatOleh = String(actor.nama || '');
      inv = mxTambah_(tbInv, o);
    } else {
      // Invoice lama yang dilengkapi tetap berstatus lama sampai diterbitkan
      if (!String(inv.PembuatNama || '').trim()) o.PembuatNama = String(inv.DibuatOleh || actor.nama || '');
      mxTulis_(tbInv, inv, o);
    }
    if (data.terbitkan) mxTerbitkan_(tbInv, inv, actor);
    hasil = { status: 'ok', id: String(inv.ID), noInvoice: String(inv.NoInvoice || ''), statusDok: mxStatusDok_(inv) };
  } finally {
    lock.releaseLock();
  }
  data.id = hasil.id;
  mxSimpanInfoProyek_(projId, kode, alamat);
  return response(hasil);
}

function terbitkanInvoice(data) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var tb = mxInvTabel_(), inv = mxCari_(tb, data.id);
    if (!inv) return mxGagal_('Invoice tidak ditemukan');
    if (String(inv.NoInvoice || '').trim()) return mxGagal_('Invoice ini sudah terbit dengan nomor ' + inv.NoInvoice);
    if (mxStatusDok_(inv) === 'Batal') return mxGagal_('Invoice ini sudah dibatalkan');
    if (!mxItemsDari_(inv.Items).length) return mxGagal_('Lengkapi rincian tagihan invoice ini dulu');
    if (!String(inv.KodeProyek || '').trim()) return mxGagal_('Isi kode proyek dulu sebelum menerbitkan');
    if (!String(inv.KepadaNama || '').trim()) return mxGagal_('Isi nama klien dulu sebelum menerbitkan');
    var no = mxTerbitkan_(tb, inv, data.actor || {});
    data.id = String(inv.ID);
    return response({ status: 'ok', id: String(inv.ID), noInvoice: no });
  } finally {
    lock.releaseLock();
  }
}

function batalInvoice(data) {
  var alasan = String(data.alasan || '').trim().slice(0, 300);
  if (alasan.length < 3) return mxGagal_('Tulis alasan pembatalan');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var tb = mxInvTabel_(), inv = mxCari_(tb, data.id);
    if (!inv) return mxGagal_('Invoice tidak ditemukan');
    if (mxStatusDok_(inv) === 'Batal') return mxGagal_('Invoice ini sudah dibatalkan');
    var aktif = mxKwiTabel_().rows.filter(function (k) { return String(k.Invoice_ID) === String(inv.ID) && String(k.Status || 'Aktif') !== 'Batal'; });
    if (aktif.length) return mxGagal_('Invoice ini punya ' + aktif.length + ' kwitansi aktif. Batalkan kwitansinya dulu.');
    mxTulis_(tb, inv, { StatusDok: 'Batal', AlasanBatal: alasan, Diubah: nowStr() });
    data.id = String(inv.ID);
    return response({ status: 'ok' });
  } finally {
    lock.releaseLock();
  }
}

// ── Bukti transfer: folder "Moona Hub — Keuangan/Bukti Transfer/<YYYY-MM>", tidak dibagikan ──
function uploadBuktiBayar(data) {
  var b64 = String(data.data || ''), mime = 'image/jpeg';
  var m = b64.match(/^data:([\w.+-]+\/[\w.+-]+);base64,/);
  if (m) { mime = m[1]; b64 = b64.slice(m[0].length); }
  if (!/^image\/(jpeg|png|webp|heic|heif)$/.test(mime)) return mxGagal_('Format foto tidak didukung');
  if (!b64) return mxGagal_('Foto kosong');
  if (b64.length > MX_FOTO_MAX_BYTES * 4 / 3) return mxGagal_('Foto terlalu besar (maks 8 MB)');
  var tgl = mxIsoDate_(data.tanggal) || mxToday_();
  var ext = mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
  var nama = 'bukti_' + tgl + '_' + Utilities.formatDate(new Date(), 'Asia/Jakarta', 'HHmmss') + '_' + Math.floor(Math.random() * 9000 + 1000) + '.' + ext;
  var folder = mxSubfolder_(mxSubfolder_(mxFolderRoot_('MOONA_KEU_FOLDER', 'Moona Hub — Keuangan'), 'Bukti Transfer'), tgl.slice(0, 7));
  var file = folder.createFile(Utilities.newBlob(Utilities.base64Decode(b64), mime, nama));
  data.id = file.getId();
  return response({ status: 'ok', id: file.getId() });
}
// File harus berada di bawah folder keuangan (mencegah kwitansi menautkan file Drive lain)
function mxFileDiKeuangan_(id) {
  try {
    var root = PropertiesService.getScriptProperties().getProperty('MOONA_KEU_FOLDER');
    if (!root) return false;
    var antre = [], it = DriveApp.getFileById(id).getParents();
    while (it.hasNext()) antre.push({ f: it.next(), d: 0 });
    while (antre.length) {
      var x = antre.shift();
      if (x.f.getId() === root) return true;
      if (x.d >= 3) continue;
      var p = x.f.getParents();
      while (p.hasNext()) antre.push({ f: p.next(), d: x.d + 1 });
    }
  } catch (e) {}
  return false;
}

// Catat uang masuk → kwitansi bernomor. data: {invoiceId, tanggal, jumlah, adjustment, metode,
// rekening, keterangan, bukti:[fileId], kodeProyek?, ref}. ref mencegah kwitansi dobel saat kirim ulang.
function catatPembayaran(data) {
  var actor = data.actor || {};
  var tgl = mxIsoDate_(data.tanggal);
  if (!tgl) return mxGagal_('Tanggal bayar wajib diisi');
  if (tgl > mxToday_()) return mxGagal_('Tanggal bayar tidak boleh lebih dari hari ini');
  var jumlah = Math.round(mxNum_(data.jumlah)), adj = Math.round(mxNum_(data.adjustment));
  if (!(jumlah > 0)) return mxGagal_('Jumlah pembayaran harus lebih dari 0');
  if (adj < 0) return mxGagal_('Adjustment tidak boleh minus');
  var metode = String(data.metode) === 'Tunai' ? 'Tunai' : 'Transfer';
  var bukti = (Array.isArray(data.bukti) ? data.bukti : []).map(function (x) { return String(x).trim(); })
    .filter(function (x) { return /^[\w-]{10,}$/.test(x); }).slice(0, 6);
  if (metode === 'Transfer' && !bukti.length) return mxGagal_('Lampirkan foto bukti transfer');
  for (var i = 0; i < bukti.length; i++) if (!mxFileDiKeuangan_(bukti[i])) return mxGagal_('Foto bukti tidak dikenali. Unggah ulang fotonya.');
  var rekening = metode === 'Tunai' ? '' : String(data.rekening || '').trim().slice(0, 150);
  var ref = String(data.ref || '').trim().slice(0, 60), hasil, projId = '', kodeBaru = '';

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var tbInv = mxInvTabel_(), inv = mxCari_(tbInv, data.invoiceId);
    if (!inv) return mxGagal_('Invoice tidak ditemukan');
    var st = mxStatusDok_(inv);
    if (st === 'Draft') return mxGagal_('Terbitkan invoice ini dulu sebelum mencatat pembayaran');
    if (st === 'Batal') return mxGagal_('Invoice ini sudah dibatalkan');
    var tbKwi = mxKwiTabel_();
    if (ref) {
      var lama = tbKwi.rows.filter(function (k) { return String(k.Ref) === ref; })[0];
      if (lama) { data.id = String(lama.ID); return response({ status: 'ok', id: String(lama.ID), noKwitansi: String(lama.NoKwitansi), duplikat: true }); }
    }
    var b = mxBayarInvoice_(inv, tbKwi.rows);
    if (jumlah + adj > b.sisa) return mxGagal_(b.sisa <= 0 ? 'Invoice ini sudah lunas' : 'Melebihi sisa tagihan (' + mxRpTeks_(b.sisa) + ')');
    projId = String(inv.Project_ID);
    var proj = getById('Projects', projId);
    var kode = String(inv.KodeProyek || '').trim() || mxKolomProyek_(proj, 'KodeProyek');
    if (!kode) { kode = String(data.kodeProyek || '').toUpperCase().replace(/\s+/g, ''); kodeBaru = kode; }
    if (!/^[A-Z0-9-]{2,12}$/.test(kode)) return mxGagal_('Isi kode proyek dulu (dipakai di nomor kwitansi)');
    var namaProyek = mxKolomProyek_(proj, 'NamaProyek');
    var no = mxNomorBaru_('KWI', tgl, kode, tbKwi, 'NoKwitansi', actor.nama);
    var k = mxTambah_(tbKwi, {
      ID: 'KWI-' + nowId(), NoKwitansi: no, Invoice_ID: String(inv.ID), Project_ID: projId, TanggalBayar: tgl,
      Jumlah: jumlah, Adjustment: adj, Metode: metode, Rekening: rekening,
      Keterangan: String(data.keterangan || '').trim().slice(0, 200) || ('Pembayaran ' + String(inv.Termin || '') + (namaProyek ? ' ' + namaProyek : '')),
      BuktiFoto: bukti.join(','), Status: 'Aktif', AlasanBatal: '', PembuatID: String(actor.id || ''), PembuatNama: String(actor.nama || ''),
      Dibuat: nowStr(), Ref: ref
    });
    if (!String(inv.KodeProyek || '').trim()) inv.KodeProyek = kode;
    var hb = mxSegarkanInvoice_(tbInv, inv, tbKwi.rows);
    hasil = { status: 'ok', id: String(k.ID), noKwitansi: no, statusBayar: hb.status, sisa: hb.sisa };
  } finally {
    lock.releaseLock();
  }
  data.id = hasil.id;
  if (kodeBaru) mxSimpanInfoProyek_(projId, kodeBaru, '');
  return response(hasil);
}

function batalKwitansi(data) {
  var alasan = String(data.alasan || '').trim().slice(0, 300);
  if (alasan.length < 3) return mxGagal_('Tulis alasan pembatalan');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var tbKwi = mxKwiTabel_(), k = mxCari_(tbKwi, data.id);
    if (!k) return mxGagal_('Kwitansi tidak ditemukan');
    if (String(k.Status) === 'Batal') return mxGagal_('Kwitansi ini sudah dibatalkan');
    mxTulis_(tbKwi, k, { Status: 'Batal', AlasanBatal: alasan });
    var tbInv = mxInvTabel_(), inv = mxCari_(tbInv, k.Invoice_ID);
    if (inv) mxSegarkanInvoice_(tbInv, inv, tbKwi.rows);
    data.id = String(k.ID);
    return response({ status: 'ok' });
  } finally {
    lock.releaseLock();
  }
}

function getKwitansi() {
  return response({ status: 'ok', data: mxKwiTabel_().rows.map(mxObjTeks_) });
}

function getPengaturanKeuangan() {
  var set = mxSetelan_(), th = mxToday_().slice(0, 4), out = mxSetelPublik_(set);
  out.tahun = th;
  out.nomorTerakhirInv = mxNomorTerakhir_('INV', th, set, mxInvTabel_(), 'NoInvoice');
  out.nomorTerakhirKwi = mxNomorTerakhir_('KWI', th, set, mxKwiTabel_(), 'NoKwitansi');
  return response({ status: 'ok', data: out });
}

// data: {penyetujuNama, rekening:[{bank, atasNama, nomor}], kodeFile, nomorTerakhirInv, nomorTerakhirKwi}
function simpanPengaturanKeuangan(data) {
  var nama = String(data.penyetujuNama || '').trim().slice(0, 80);
  if (!nama) return mxGagal_('Nama penyetuju wajib diisi');
  var rek = (Array.isArray(data.rekening) ? data.rekening : []).slice(0, 3).map(function (r) {
    r = r || {};
    return {
      bank: String(r.bank || '').trim().slice(0, 40), atasNama: String(r.atasNama || '').trim().slice(0, 80),
      nomor: String(r.nomor || '').replace(/[^\d\s.-]/g, '').trim().slice(0, 30)
    };
  }).filter(function (r) { return r.bank || r.atasNama || r.nomor; });
  for (var i = 0; i < rek.length; i++) {
    if (!rek[i].bank || !rek[i].atasNama || !rek[i].nomor) return mxGagal_('Lengkapi bank, atas nama, dan nomor untuk setiap rekening');
  }
  var kodeFile = String(data.kodeFile || '').toUpperCase().replace(/[^A-Z0-9_]/g, '').slice(0, 20) || 'MG_KFI';
  var th = mxToday_().slice(0, 4);
  var pairs = { penyetuju_nama: nama, rekening: JSON.stringify(rek), kode_file: kodeFile };
  var jenis = [['Inv', 'INV'], ['Kwi', 'KWI']];
  for (var j = 0; j < jenis.length; j++) {
    var v = data['nomorTerakhir' + jenis[j][0]];
    if (v === undefined || v === null || String(v).trim() === '') continue;
    var n = Number(v);
    if (!(n >= 0 && n <= 99999 && Math.floor(n) === n)) return mxGagal_('Nomor terakhir harus angka bulat 0–99999');
    pairs['nomor_terakhir_' + jenis[j][1] + '_' + th] = n;
  }
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    mxSetelSimpan_(pairs, (data.actor || {}).nama);
  } finally {
    lock.releaseLock();
  }
  return response({ status: 'ok' });
}

// Satu panggilan berisi semua yang dibutuhkan halaman cetak. params: {jenis: 'inv'|'kwi', id}
function getDokumenKeuangan(params) {
  var jenis = params.jenis === 'kwi' ? 'kwi' : 'inv', id = String(params.id || '');
  var tbInv = mxInvTabel_(), tbKwi = mxKwiTabel_(), set = mxSetelan_(), kwi = null, inv;
  if (jenis === 'kwi') {
    kwi = mxCari_(tbKwi, id);
    if (!kwi) return mxGagal_('Kwitansi tidak ditemukan');
    inv = mxCari_(tbInv, kwi.Invoice_ID);
  } else inv = mxCari_(tbInv, id);
  if (!inv) return mxGagal_('Invoice tidak ditemukan');
  var proj = getById('Projects', String(inv.Project_ID)), projObj = {};
  if (proj) proj.headers.forEach(function (h, i) {
    h = String(h).trim();
    if (h) projObj[h] = proj.data[i] instanceof Date ? mxTglIso_(proj.data[i]) : String(proj.data[i] == null ? '' : proj.data[i]);
  });
  var out = { jenis: jenis, invoice: mxDokInvoice_(inv, tbKwi.rows), proyek: projObj, pengaturan: mxSetelPublik_(set) };
  if (kwi) {
    var urut = function (k) { return mxTglIso_(k.TanggalBayar) + '|' + String(k.ID); };
    var batas = urut(kwi), tglK = mxTglIso_(kwi.TanggalBayar);
    var sebelum = function (k) { return urut(k) <= batas; };
    out.kwitansi = mxObjTeks_(kwi);
    out.kwitansi.TanggalBayar = tglK;
    // Riwayat: invoice proyek yang sudah terbit sampai tanggal kwitansi, dengan pembayaran per saat itu
    var invProyek = tbInv.rows.filter(function (r) {
      if (String(r.Project_ID) !== String(inv.Project_ID)) return false;
      if (['Draft', 'Batal'].indexOf(mxStatusDok_(r)) >= 0) return false;
      return String(r.ID) === String(inv.ID) || mxTglIso_(r.TanggalKirim) <= tglK;
    }).sort(function (a, b) { var x = mxTglIso_(a.TanggalKirim) + a.ID, y = mxTglIso_(b.TanggalKirim) + b.ID; return x < y ? -1 : x > y ? 1 : 0; });
    out.riwayat = invProyek.map(function (r, i) {
      var b = mxBayarInvoice_(r, tbKwi.rows, sebelum);
      return { ke: i + 1, id: String(r.ID), noInvoice: String(r.NoInvoice || ''), termin: String(r.Termin || ''), tanggal: mxTglIso_(r.TanggalKirim),
        nilai: b.total, dibayar: b.dibayar, adj: b.adj, sisa: b.sisa };
    });
    // Foto bukti semua kwitansi aktif proyek ini sampai kwitansi ini (halaman 2 dan seterusnya)
    var kwiProyek = tbKwi.rows.filter(function (k) {
      return String(k.Project_ID) === String(inv.Project_ID) && String(k.Status || 'Aktif') !== 'Batal' && sebelum(k);
    }).sort(function (a, b) { return urut(a) < urut(b) ? -1 : 1; });
    var foto = [], bytes = 0;
    kwiProyek.forEach(function (k) {
      var ke = 0;
      out.riwayat.forEach(function (r) { if (r.id === String(k.Invoice_ID)) ke = r.ke; });
      String(k.BuktiFoto || '').split(',').filter(Boolean).forEach(function (fid) {
        if (foto.length >= 12 || bytes > 9000000) return;
        var info = { kwitansiId: String(k.ID), noKwitansi: String(k.NoKwitansi), invoiceKe: ke, tanggal: mxTglIso_(k.TanggalBayar), jumlah: mxNum_(k.Jumlah) };
        try {
          var blob = DriveApp.getFileById(fid).getBlob(), by = blob.getBytes();
          bytes += by.length;
          info.mime = blob.getContentType() || 'image/jpeg';
          info.data = Utilities.base64Encode(by);
        } catch (e) { info.gagal = true; }
        foto.push(info);
      });
    });
    out.bukti = foto;
  }
  return response({ status: 'ok', data: out });
}
function mxDokInvoice_(inv, kwiRows) {
  var o = mxObjTeks_(inv);
  o.items = mxItemsDari_(inv.Items);
  o.bayar = mxBayarInvoice_(inv, kwiRows);
  o.statusDok = mxStatusDok_(inv);
  o.tanggal = mxTglIso_(inv.TanggalKirim);
  o.jatuhTempo = mxTglIso_(inv.JatuhTempo);
  return o;
}

// Foto bukti satu kwitansi (untuk dilihat di halaman Finance)
function getBuktiBayar(params) {
  var k = mxCari_(mxKwiTabel_(), String(params.id || ''));
  if (!k) return mxGagal_('Kwitansi tidak ditemukan');
  var out = [];
  String(k.BuktiFoto || '').split(',').filter(Boolean).slice(0, 6).forEach(function (fid) {
    try {
      var blob = DriveApp.getFileById(fid).getBlob();
      out.push({ mime: blob.getContentType() || 'image/jpeg', data: Utilities.base64Encode(blob.getBytes()) });
    } catch (e) { out.push({ gagal: true }); }
  });
  return response({ status: 'ok', data: out });
}

// ── CONTENT PLANNER ──
function addContentPlan(data) {
  const id = 'CNT-' + nowId();
  sheet('ContentPlan').appendRow([
    id, data.tanggal, data.platform, data.jenisKonten, data.tipeKonten,
    data.judul, data.copywriting || '', data.caption || '',
    data.brief || '', data.referensi || '', data.linkFile || '',
    data.linkPost || '', data.status || 'Idea', data.pic || '', data.catatan || ''
  ]);
  return response({ status: 'ok', id });
}

function getContentPlan(u) {
  var rows = norm(sheet('ContentPlan').getDataRange().getValues());
  // Tanpa akses Content Planner (mis. dari Dashboard): hanya konten yang di-PIC ke orang itu
  if (u && u.role !== 'Owner' && !(u.access && u.access.levels && u.access.levels.content)) {
    var me = String(u.nama || '').trim().toLowerCase();
    rows = rows.filter(function (r) { return me && String(r['PIC'] || '').trim().toLowerCase() === me; });
  }
  return response({ status: 'ok', data: rows });
}

function updateContentStatus(data) {
  const updates = {
    Judul: data.judul, Tanggal: data.tanggal, Platform: data.platform,
    JenisKonten: data.jenisKonten || '', TipeKonten: data.tipeKonten || '',
    Brief: data.brief || '', Copywriting: data.copywriting || '',
    Caption: data.caption || '', Referensi: data.referensi || '',
    LinkFile: data.linkFile || '', LinkPost: data.linkPost || '',
    StatusKonten: data.status, PIC: data.pic || '', Catatan: data.catatan || ''
  };
  updateCols('ContentPlan', data.id, updates);
  return response({ status: 'ok' });
}

function deleteContent(data) {
  const sh = sheet('ContentPlan');
  const rows = sh.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(data.id)) { sh.deleteRow(i + 1); break; }
  }
  return response({ status: 'ok' });
}

function updateSosmedMetric(data) {
  // Schema sheet baru:
  // ID | Tanggal | Platform | Followers | Reach | Impressions | Engagement | Catatan
  // | Views | Interactions | PostViews | ProfileViews | Likes | Comments | Shares | Audience | Messaging
  updateCols('SosmedMetrics', data.id, {
    Tanggal: data.tanggal, Platform: data.platform,
    Followers: data.followers || '', Reach: data.reach || '',
    Impressions: data.impressions || '', Engagement: data.engagement || '',
    Catatan: data.catatan || '',
    Views: data.views || '', Interactions: data.interactions || '',
    PostViews: data.postViews || '', ProfileViews: data.profileViews || '',
    Likes: data.likes || '', Comments: data.comments || '', Shares: data.shares || '',
    Audience: data.audience || '', Messaging: data.messaging || ''
  });
  return response({ status: 'ok' });
}

function deleteSosmedMetric(data) {
  const sh = sheet('SosmedMetrics');
  const rows = sh.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(data.id)) { sh.deleteRow(i + 1); break; }
  }
  return response({ status: 'ok' });
}

function addSosmedMetrics(data) {
  const id = 'SM-' + nowId();
  // Urut kolom HARUS sama dengan header sheet:
  // ID | Tanggal | Platform | Followers | Reach | Impressions | Engagement | Catatan
  // | Views | Interactions | PostViews | ProfileViews | Likes | Comments | Shares | Audience | Messaging
  sheet('SosmedMetrics').appendRow([
    id, data.tanggal, data.platform,
    data.followers || '', data.reach || '', data.impressions || '',
    data.engagement || '', data.catatan || '',
    data.views || '', data.interactions || '',
    data.postViews || '', data.profileViews || '',
    data.likes || '', data.comments || '', data.shares || '',
    data.audience || '', data.messaging || ''
  ]);
  return response({ status: 'ok', id });
}

function getSosmedMetrics() {
  return response({ status: 'ok', data: norm(sheet('SosmedMetrics').getDataRange().getValues()) });
}

// ── CLIENT FILES ──
function addClientFile(data) {
  const id = 'CLF-' + nowId();
  sheet('ClientFiles').appendRow([
    id, data.projectId, data.namaFile, data.tipeFile,
    data.linkFile, nowStr(), data.keterangan || ''
  ]);
  return response({ status: 'ok', id });
}

function getClientFiles(params) {
  const data = norm(sheet('ClientFiles').getDataRange().getValues());
  const filtered = params.projectId ? data.filter(r => r['Project_ID'] === params.projectId) : data;
  return response({ status: 'ok', data: filtered });
}


// ── SOP & DOKUMEN ──
function addSOP(data) {
  const id = 'SOP-' + nowId();
  // Schema sheet 'SOP':
  // ID | Judul | Kategori | Divisi | Deskripsi | LinkDokumen | Uploader | TanggalUpload
  // | Tag | Versi | StatusApproval | CatatanApproval | ApprovedBy | TanggalApproval | SubKategori
  sheet('SOP').appendRow([
    id, data.judul, data.kategori, data.divisi || '',
    data.deskripsi || '', data.linkDokumen, data.uploader,
    nowStr(), data.tag || '', data.versi || '1.0',
    'Pending Review', '', '', '',
    data.subKategori || ''
  ]);
  return response({ status: 'ok', id });
}

function getSOP() {
  return response({ status: 'ok', data: norm(sheet('SOP').getDataRange().getValues()) });
}

function updateSOP(data) {
  var cur = getById('SOP', data.id);
  if (cur && String(cur.data[cur.headers.indexOf('StatusApproval')]) === 'Published' && !mxIsOwner_(data))
    return response({ status: 'error', code: 'FORBIDDEN', message: 'Dokumen sudah disahkan — hanya Owner yang bisa mengubahnya.' });
  updateCols('SOP', data.id, {
    Judul: data.judul, Kategori: data.kategori, Divisi: data.divisi || '',
    Deskripsi: data.deskripsi || '', LinkDokumen: data.linkDokumen,
    Tag: data.tag || '', Versi: data.versi || '1.0',
    SubKategori: data.subKategori || ''
  });
  return response({ status: 'ok' });
}

function approvalSOP(data) {
  updateCols('SOP', data.id, {
    StatusApproval: data.status,
    CatatanApproval: data.catatan || '',
    ApprovedBy: data.approvedBy,
    TanggalApproval: nowStr()
  });
  return response({ status: 'ok' });
}

function deleteSOP(data) {
  const sh = sheet('SOP');
  const rows = sh.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(data.id)) { sh.deleteRow(i + 1); break; }
  }
  return response({ status: 'ok' });
}



function deleteMeeting(data) {
  const sh = sheet('Meetings');
  const rows = sh.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(data.id)) { sh.deleteRow(i + 1); break; }
  }
  return response({ status: 'ok' });
}
// ── CLIENT PORTAL ──
function generateClientToken(data) {
  const id = 'CLA-' + nowId();
  const token = 'mna_' + Utilities.getUuid().replace(/-/g, '').substring(0, 24);
  sheet('ClientAccess').appendRow([
    id, data.namaKlien, data.email || '', data.phone || '',
    token, data.createdBy, nowStr(), '', 'Active'
  ]);
  return response({ status: 'ok', id: id, token: token });
}

function getClientAccess() {
  return response({ status: 'ok', data: norm(sheet('ClientAccess').getDataRange().getValues()) });
}

function revokeClientAccess(data) {
  updateCols('ClientAccess', data.id, { Status: 'Revoked' });
  return response({ status: 'ok' });
}

function activateClientAccess(data) {
  updateCols('ClientAccess', data.id, { Status: 'Active' });
  return response({ status: 'ok' });
}

function deleteClientAccess(data) {
  const sh = sheet('ClientAccess');
  const rows = sh.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(data.id)) { sh.deleteRow(i + 1); break; }
  }
  return response({ status: 'ok' });
}

function validateClientToken(params) {
  const token = params.token;
  if (!token) return response({ status: 'error', message: 'Token tidak valid' });
  const rows = norm(sheet('ClientAccess').getDataRange().getValues());
  const acc = rows.find(r => r['Token'] === token);
  if (!acc) return response({ status: 'error', message: 'Token tidak ditemukan' });
  if (acc['Status'] === 'Revoked') return response({ status: 'error', message: 'Akses sudah dinonaktifkan' });
  // Update LastAccess
  updateCols('ClientAccess', acc['ID'], { LastAccess: nowStr() });
  return response({ status: 'ok', data: acc });
}

function getClientData(params) {
  const token = params.token;
  if (!token) return response({ status: 'error', message: 'Token tidak valid' });
  const accRows = norm(sheet('ClientAccess').getDataRange().getValues());
  const acc = accRows.find(r => r['Token'] === token);
  if (!acc || acc['Status'] === 'Revoked') return response({ status: 'error', message: 'Akses tidak valid' });

  const namaKlien = acc['NamaKlien'];
  // Ambil semua proyek untuk klien ini
  const allProjects = norm(sheet('Projects').getDataRange().getValues());
  const myProjects = allProjects.filter(p => String(p['NamaKlien']).toLowerCase().trim() === String(namaKlien).toLowerCase().trim());
  const projIds = myProjects.map(p => p['ID']);

  // Ambil data terkait
  const rab = norm(sheet('RAB').getDataRange().getValues()).filter(r => projIds.indexOf(r['Project_ID']) >= 0);
  const lapDesign = norm(sheet('LaporanDesign').getDataRange().getValues()).filter(r => projIds.indexOf(r['Project_ID']) >= 0 && r['StatusApproval'] === 'Approved');
  const lapBuild = norm(sheet('LaporanBuild').getDataRange().getValues()).filter(r => projIds.indexOf(r['Project_ID']) >= 0 && r['StatusApproval'] === 'Approved');
  const meetings = norm(sheet('Meetings').getDataRange().getValues()).filter(r => {
    return projIds.indexOf(r['Project_ID']) >= 0 && r['VisibleToClient'] === 'Yes';
  });
  // Draft & invoice batal tidak pernah tampil ke klien; kolom internal (catatan, pembuat) tidak dikirim
  const KOLOM_INV_KLIEN = ['ID', 'Project_ID', 'NoInvoice', 'Termin', 'Nominal', 'TanggalKirim', 'JatuhTempo', 'StatusBayar', 'TanggalLunas', 'Dibayar', 'AdjBayar'];
  const invoices = norm(sheet('Invoice').getDataRange().getValues())
    .filter(r => projIds.indexOf(r['Project_ID']) >= 0 && ['Draft', 'Batal'].indexOf(String(r['StatusDok'] || '').trim()) < 0)
    .map(r => { const o = {}; KOLOM_INV_KLIEN.forEach(k => { if (r[k] !== undefined) o[k] = r[k]; }); return o; });
  const files = norm(sheet('ClientFiles').getDataRange().getValues()).filter(r => projIds.indexOf(r['Project_ID']) >= 0);

  return response({
    status: 'ok',
    data: {
      access: acc,
      projects: myProjects,
      rab: rab,
      lapDesign: lapDesign,
      lapBuild: lapBuild,
      meetings: meetings,
      invoices: invoices,
      files: files
    }
  });
}

function getClientChat(params) {
  const token = params.token;
  if (!token) return response({ status: 'error', message: 'Token tidak valid' });
  const rows = norm(sheet('ClientChat').getDataRange().getValues());
  const filtered = rows.filter(r => r['Token'] === token);
  if (params.projectId) {
    return response({ status: 'ok', data: filtered.filter(r => r['ProjectId'] === params.projectId || !r['ProjectId']) });
  }
  return response({ status: 'ok', data: filtered });
}

// Akses portal klien yang masih aktif untuk token ini (null kalau tidak ada / dinonaktifkan)
function clientAccessByToken_(token) {
  if (!token) return null;
  var rows = norm(sheet('ClientAccess').getDataRange().getValues());
  var acc = rows.find(function (r) { return r['Token'] === token; });
  if (!acc || acc['Status'] === 'Revoked') return null;
  return acc;
}
// Dipanggil dari portal klien (tanpa sesi tim). Nama klien & peran diambil dari server, bukan dari browser.
function addClientChat(data) {
  var acc = clientAccessByToken_(data.token);
  if (!acc) return response({ status: 'error', message: 'Akses portal tidak valid' });
  var pesan = String(data.pesan || '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, 2000);
  var pengirim = String(data.pengirim || '').trim().slice(0, 80) || acc['NamaKlien'];
  if (!pesan) return response({ status: 'error', message: 'Pesan kosong' });
  const id = 'CHT-' + nowId();
  sheet('ClientChat').appendRow([
    id, data.token, acc['NamaKlien'] || '', String(data.projectId || '').slice(0, 40),
    pengirim, 'Klien', pesan, nowStr(), 'No'
  ]);
  return response({ status: 'ok', id: id });
}
// Klien membaca chat miliknya sendiri (token harus aktif)
function getClientChatPublic_(params) {
  if (!clientAccessByToken_(params.token)) return response({ status: 'error', message: 'Akses portal tidak valid' });
  return getClientChat(params);
}

function markChatRead(data) {
  const sh = sheet('ClientChat');
  const rows = sh.getDataRange().getValues();
  const headers = rows[0];
  const tokenCol = headers.indexOf('Token');
  const readCol = headers.indexOf('DibacaOlehTim');
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][tokenCol] === data.token) {
      sh.getRange(i + 1, readCol + 1).setValue('Yes');
    }
  }
  return response({ status: 'ok' });
}

function addClientFileUpdated(data) {
  const id = 'CLF-' + nowId();
  sheet('ClientFiles').appendRow([
    id, data.projectId, data.namaFile, data.tipeFile,
    data.linkFile, nowStr(), data.keterangan || ''
  ]);
  return response({ status: 'ok', id: id });
}


// ── TASK ASSIGN ──
function addTaskAssign(data) {
  const id = 'TSK-' + nowId();
  sheet('TaskAssign').appendRow([
    id, data.projectId, data.staffNama, data.faseDesign || '',
    data.tanggalMulai, data.tanggalSelesai,
    data.durasi || '', data.status || 'Belum mulai',
    data.assignedBy, nowStr(),
    data.parentId || '',           // Parent_ID
    data.urutanSegment || 1,       // UrutanSegment
    '',                            // PausedAt
    ''                             // PauseReason
  ]);
  return response({ status: 'ok', id });
}

function getTaskAssign(params) {
  const rows = norm(sheet('TaskAssign').getDataRange().getValues());
  if (params && params.staffNama) {
    return response({ status: 'ok', data: rows.filter(r => r['StaffNama'] === params.staffNama) });
  }
  if (params && params.projectId) {
    return response({ status: 'ok', data: rows.filter(r => r['Project_ID'] === params.projectId) });
  }
  return response({ status: 'ok', data: rows });
}

function updateTaskAssign(data) {
  updateCols('TaskAssign', data.id, {
    StaffNama: data.staffNama,
    FaseDesign: data.faseDesign || '',
    TanggalMulai: data.tanggalMulai,
    TanggalSelesai: data.tanggalSelesai,
    Durasi: data.durasi || '',
    Status: data.status || 'Belum mulai'
  });
  return response({ status: 'ok' });
}

function updateTaskStatus(data) {
  updateCols('TaskAssign', data.id, { Status: data.status });
  return response({ status: 'ok' });
}

function deleteTaskAssign(data) {
  const sh = sheet('TaskAssign');
  const rows = sh.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(data.id)) { sh.deleteRow(i + 1); break; }
  }
  return response({ status: 'ok' });
}

// ── PAUSE & SPLIT TASK ──
function pauseTaskAssign(data) {
  const sh = sheet('TaskAssign');
  const rows = sh.getDataRange().getValues();
  const headers = rows[0];

  let oldTask = null;
  for (let i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(data.id)) {
      oldTask = {};
      headers.forEach((h, idx) => oldTask[h] = rows[i][idx]);
      break;
    }
  }
  if (!oldTask) return response({ status: 'error', message: 'Tugas tidak ditemukan' });

  const curStatus = String(oldTask['Status']);
  if (curStatus === 'Paused') return response({ status: 'error', message: 'Tugas ini sudah dalam status Paused' });
  if (curStatus === 'Selesai') return response({ status: 'error', message: 'Tugas yang sudah Selesai tidak bisa di-pause' });

  const tglPauseStr = String(data.tanggalPause).substring(0, 10);
  const tglResumeStr = String(data.tanggalResume).substring(0, 10);
  const tglSelesaiOld = formatDateOnly(oldTask['TanggalSelesai']);
  const tglMulaiOld = formatDateOnly(oldTask['TanggalMulai']);

  if (diffDaysISO(tglPauseStr, tglResumeStr) <= 0) {
    return response({ status: 'error', message: 'Tanggal resume harus setelah tanggal pause' });
  }
  if (diffDaysISO(tglMulaiOld, tglPauseStr) < 0) {
    return response({ status: 'error', message: 'Tanggal pause tidak boleh sebelum tanggal mulai tugas' });
  }
  if (diffDaysISO(tglPauseStr, tglSelesaiOld) < 0) {
    return response({ status: 'error', message: 'Tanggal pause tidak boleh setelah tanggal selesai tugas' });
  }

  const sisaHari = Math.max(1, diffDaysISO(tglPauseStr, tglSelesaiOld) + 1);
  const durasiLama = Math.max(1, diffDaysISO(tglMulaiOld, tglPauseStr) + 1);
  const tglSelesaiBaru = addDaysISO(tglResumeStr, sisaHari - 1);
  const parentId = oldTask['Parent_ID'] ? String(oldTask['Parent_ID']) : String(oldTask['ID']);
  const newUrut = (parseFloat(oldTask['UrutanSegment']) || 1) + 1;

  // 1) Update tugas lama: status Paused, TanggalSelesai jadi tglPause, simpan alasan
  updateCols('TaskAssign', data.id, {
    Status: 'Paused',
    TanggalSelesai: tglPauseStr,
    Durasi: durasiLama,
    PausedAt: nowStr(),
    PauseReason: data.alasan || ''
  });

  // 2) Buat segment baru sebagai lanjutan
  const newId = 'TSK-' + nowId();
  sh.appendRow([
    newId,
    String(oldTask['Project_ID']),
    String(oldTask['StaffNama']),
    String(oldTask['FaseDesign']),
    tglResumeStr,
    tglSelesaiBaru,
    sisaHari,
    'Belum mulai',
    String(oldTask['AssignedBy']),
    nowStr(),
    parentId,
    newUrut,
    '',
    ''
  ]);

  return response({ status: 'ok', newId: newId, sisaHari: sisaHari, parentId: parentId });
}

function formatDateOnly(val) {
  if (!val) return '';
  if (val instanceof Date) return Utilities.formatDate(val, 'Asia/Jakarta', 'yyyy-MM-dd');
  return String(val).substring(0, 10);
}

function diffDaysISO(d1, d2) {
  const [y1, m1, dd1] = d1.split('-').map(Number);
  const [y2, m2, dd2] = d2.split('-').map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, dd2) - Date.UTC(y1, m1 - 1, dd1)) / 86400000);
}

function addDaysISO(d, n) {
  const [y, m, dd] = d.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, dd));
  dt.setUTCDate(dt.getUTCDate() + n);
  return dt.toISOString().substring(0, 10);
}


// ════════════════════════════════════════════════════
// MODUL ASET — Fase 1 (Register). AssetAgenda di-seed untuk Fase 2.
// ════════════════════════════════════════════════════

// Jalankan SEKALI dari editor Apps Script untuk membuat sheet.
function setupAssetSheets() {
  const ssx = ss();
  if (!mxSheetDari_(ssx, 'Assets')) {
    const sh = ssx.insertSheet('Assets');
    sh.appendRow(['ID','KodeAset','NamaAset','Kategori','Lokasi','LokasiProyek_ID','PenanggungJawab_ID','Kondisi','Status','Catatan','TanggalBeli','NilaiBeli','UmurEkonomisTahun','NilaiResidu','CreatedAt']);
    sh.setFrozenRows(1);
  }
  if (!mxSheetDari_(ssx, 'AssetAgenda')) {
    const sh2 = ssx.insertSheet('AssetAgenda');
    sh2.appendRow(['ID','Asset_ID','JenisAgenda','Judul','TanggalJatuhTempo','Status','TanggalSelesai','Biaya','UlangTiap','PIC_ID','Catatan','CreatedAt']);
    sh2.setFrozenRows(1);
  }
  return 'Sheet Assets & AssetAgenda siap.';
}

function getAssets() {
  return response({ status: 'ok', data: norm(sheet('Assets').getDataRange().getValues()) });
}

function addAsset(data) {
  const s = sheet('Assets');
  const id = 'AST-' + nowId();
  s.appendRow([
    id, data.kode || '', data.nama, data.kategori, data.lokasi,
    data.lokasiProyekId || '', data.pjId || '', data.kondisi || 'Baik', data.status || 'Aktif', data.catatan || '',
    data.tglBeli || '', data.nilaiBeli || '', data.umur || '', data.residu || '', nowStr()
  ]);
  return response({ status: 'ok', id });
}

function updateAsset(data) {
  const map = {
    kode: 'KodeAset', nama: 'NamaAset', kategori: 'Kategori', lokasi: 'Lokasi',
    lokasiProyekId: 'LokasiProyek_ID', pjId: 'PenanggungJawab_ID', kondisi: 'Kondisi', status: 'Status',
    catatan: 'Catatan', tglBeli: 'TanggalBeli', nilaiBeli: 'NilaiBeli', umur: 'UmurEkonomisTahun', residu: 'NilaiResidu'
  };
  const updates = {};
  Object.keys(map).forEach(k => { if (data[k] !== undefined) updates[map[k]] = data[k]; });
  updateCols('Assets', data.id, updates);
  return response({ status: 'ok' });
}

function deleteAsset(data) {
  const id = data.id;
  if (!id) return response({ status: 'error', message: 'Asset ID kosong.' });
  const summary = { agenda: 0, asset: 0 };
  summary.agenda = deleteRowsByCol('AssetAgenda', 'Asset_ID', id); // cascade (Fase 2)
  summary.asset = deleteRowsByCol('Assets', 'ID', id);
  return response({ status: 'ok', summary });
}

// ── MODUL ASET — Fase 2 (Agenda & Pengingat) ──
function getAssetAgenda() {
  return response({ status: 'ok', data: norm(sheet('AssetAgenda').getDataRange().getValues()) });
}

function addAgenda(data) {
  const s = sheet('AssetAgenda');
  const id = 'AGN-' + nowId();
  s.appendRow([
    id, data.assetId, data.jenis, data.judul, data.jatuhTempo,
    data.status || 'Terjadwal', data.tglSelesai || '', data.biaya || '', data.ulangTiap || '', data.picId || '', data.catatan || '', nowStr()
  ]);
  return response({ status: 'ok', id });
}

function updateAgenda(data) {
  const map = {
    assetId: 'Asset_ID', jenis: 'JenisAgenda', judul: 'Judul', jatuhTempo: 'TanggalJatuhTempo',
    status: 'Status', tglSelesai: 'TanggalSelesai', biaya: 'Biaya', ulangTiap: 'UlangTiap', picId: 'PIC_ID', catatan: 'Catatan'
  };
  const updates = {};
  Object.keys(map).forEach(k => { if (data[k] !== undefined) updates[map[k]] = data[k]; });
  updateCols('AssetAgenda', data.id, updates);
  // Recurrence: kalau ditandai Selesai & punya UlangTiap → otomatis buat agenda berikutnya
  if (data.status === 'Selesai') {
    const row = findRowObj('AssetAgenda', data.id);
    if (row && row['UlangTiap'] && row['UlangTiap'] !== 'Tidak berulang') {
      const nextDue = addInterval(row['TanggalJatuhTempo'], row['UlangTiap']);
      if (nextDue) {
        sheet('AssetAgenda').appendRow([
          'AGN-' + nowId(), row['Asset_ID'], row['JenisAgenda'], row['Judul'], nextDue,
          'Terjadwal', '', '', row['UlangTiap'], row['PIC_ID'], row['Catatan'], nowStr()
        ]);
      }
    }
  }
  return response({ status: 'ok' });
}

function deleteAgenda(data) {
  if (!data.id) return response({ status: 'error', message: 'Agenda ID kosong.' });
  const n = deleteRowsByCol('AssetAgenda', 'ID', data.id);
  return response({ status: 'ok', deleted: n });
}

// Helper: ambil 1 baris sebagai objek by ID
function findRowObj(sheetName, id) {
  const arr = norm(sheet(sheetName).getDataRange().getValues());
  return arr.find(r => String(r['ID']) === String(id)) || null;
}
// Helper: tambah interval ("1 bulan"/"6 bulan"/"1 tahun") ke tanggal YYYY-MM-DD
function addInterval(dateStr, ulang) {
  const mm = String(dateStr || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  const rep = String(ulang || '').match(/(\d+)\s*(bulan|tahun)/i);
  if (!mm || !rep) return '';
  let y = parseInt(mm[1]), mo = parseInt(mm[2]) - 1, da = parseInt(mm[3]);
  const n = parseInt(rep[1]);
  if (/tahun/i.test(rep[2])) y += n; else mo += n;
  const d = new Date(y, mo, da);
  const MM = String(d.getMonth() + 1).padStart(2, '0'), DD = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + MM + '-' + DD;
}

// ════════════════════════════════════════════════════
// MODUL LOG AKTIVITAS (Audit + Rekap)
// ════════════════════════════════════════════════════

// Jalankan SEKALI dari editor untuk membuat sheet.
function setupActivityLog() {
  var ssx = ss();
  if (!mxSheetDari_(ssx, 'ActivityLog')) {
    var sh = ssx.insertSheet('ActivityLog');
    sh.appendRow(['ID','Waktu','User_ID','Role','Modul','Aksi','Target_ID','Hasil','Ringkasan']);
    sh.setFrozenRows(1);
  }
  return 'Sheet ActivityLog siap.';
}

// Catat satu kejadian. Aman: error logging tidak boleh mengganggu operasi utama.
function logActivity(actorId, actorRole, action, targetId, result, summary) {
  try {
    if (!action) return;
    var sh = mxSheetDari_(ss(), 'ActivityLog');
    if (!sh) return; // belum di-setup
    sh.appendRow([
      'LOG-' + nowId(), nowStr(), actorId || '', actorRole || '',
      moduleOf(action), action, targetId || '', result || 'ok', summary || ''
    ]);
  } catch (e) { /* sengaja diabaikan */ }
}

// Turunkan nama modul dari nama action.
function moduleOf(action) {
  var a = String(action || '');
  if (a === 'login') return 'Auth';
  if (a === 'backupHarian') return 'Sistem';
  if (a.indexOf('Lead') >= 0 || a.indexOf('FollowUp') >= 0) return 'CRM';
  if (a.indexOf('Project') >= 0 || a.indexOf('RAB') >= 0) return 'Projects';
  if (a.indexOf('LaporanDesign') >= 0) return 'Laporan Design';
  if (a.indexOf('LaporanBuild') >= 0 || a === 'uploadFoto') return 'Laporan Build';
  if (a.indexOf('Meeting') >= 0 || a.indexOf('ActionItem') >= 0 || a.indexOf('ActionStatus') >= 0) return 'Meetings';
  if (a.indexOf('Invoice') >= 0 || a.indexOf('Cashflow') >= 0) return 'Finance';
  if (a.indexOf('Kwitansi') >= 0 || a.indexOf('Pembayaran') >= 0 || a.indexOf('BuktiBayar') >= 0 || a.indexOf('Keuangan') >= 0) return 'Finance';
  if (a.indexOf('Content') >= 0 || a.indexOf('Sosmed') >= 0) return 'Content';
  if (a.indexOf('SOP') >= 0 || a.indexOf('ClientFile') >= 0) return 'SOP & Dokumen';
  if (a.indexOf('Client') >= 0 || a.indexOf('Chat') >= 0) return 'Client Portal';
  if (a.indexOf('Task') >= 0) return 'Tasks';
  if (a.indexOf('Asset') >= 0 || a.indexOf('Agenda') >= 0) return 'Aset';
  if (a.indexOf('User') >= 0) return 'Auth';
  if (a.indexOf('Playbook') >= 0) return 'Playbook';
  return 'Lainnya';
}

// FASE 2 — Audit: kembalikan log (terbaru dulu, dibatasi).
function getActivityLog(params) {
  var sh = mxSheetDari_(ss(), 'ActivityLog');
  if (!sh) return response({ status: 'ok', data: [] });
  var data = norm(sh.getDataRange().getValues());
  data.reverse(); // terbaru dulu
  var limit = (params && params.limit) ? parseInt(params.limit) : 1500;
  if (data.length > limit) data = data.slice(0, limit);
  return response({ status: 'ok', data: data });
}

// FASE 3 — Rekap: agregasi dihitung di server.
function getActivityRecap(params) {
  var sh = mxSheetDari_(ss(), 'ActivityLog');
  if (!sh) return response({ status: 'ok', data: { perModul: {}, perUser: [], perDay: {}, total: 0 } });
  var rows = norm(sh.getDataRange().getValues());

  // nama user dari sheet Users
  var urows = sheet('Users').getDataRange().getValues();
  var nameOf = {};
  for (var i = 1; i < urows.length; i++) {
    nameOf[String(urows[i][0])] = { nama: String(urows[i][1] || ''), role: String(urows[i][4] || '') };
  }

  var perModul = {}, perUserMap = {}, perDay = {};
  rows.forEach(function (r) {
    var modul = r['Modul'] || 'Lainnya';
    perModul[modul] = (perModul[modul] || 0) + 1;

    var uid = r['User_ID'] || '(tak diketahui)';
    if (!perUserMap[uid]) {
      perUserMap[uid] = {
        userId: uid,
        nama: nameOf[uid] ? nameOf[uid].nama : uid,
        role: r['Role'] || (nameOf[uid] ? nameOf[uid].role : ''),
        total: 0, write: 0, login: 0, lastActive: ''
      };
    }
    var u = perUserMap[uid];
    u.total++;
    if (r['Aksi'] === 'login') u.login++; else u.write++;
    u.lastActive = r['Waktu']; // rows urut append → yang terakhir = paling baru

    var d = isoDay(r['Waktu']);
    if (d) perDay[d] = (perDay[d] || 0) + 1;
  });

  var perUser = Object.keys(perUserMap).map(function (k) { return perUserMap[k]; })
    .sort(function (a, b) { return b.total - a.total; });

  return response({ status: 'ok', data: { perModul: perModul, perUser: perUser, perDay: perDay, total: rows.length } });
}

// Normalisasi tanggal lokal "D/M/YYYY, ..." → "YYYY-MM-DD" (untuk grouping & sort)
function isoDay(waktu) {
  var m = String(waktu || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
  if (!m) return '';
  return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
}

// ════════════════════════════════════════════════════
// MODUL USER MANAGEMENT (RoleAccess + User CRUD)
// ════════════════════════════════════════════════════

// Jalankan SEKALI dari editor. Seed = persis MOONA_ACCESS sekarang (akses tidak berubah hari pertama).
function setupRoleAccess() {
  var ssx = ss();
  var sh = mxSheetDari_(ssx, 'RoleAccess');
  if (!sh) {
    sh = ssx.insertSheet('RoleAccess');
    sh.appendRow(['Role', 'DefaultModule', 'Modules', 'Aktif']);
    sh.setFrozenRows(1);
    var seed = [
      ['Owner', 'moona-v2-dashboard.html', 'dashboard,crm,client-portal,projects,laporan-design,laporan-build,aset,meetings,finance,content,sop,activity,usermgmt', 'TRUE'],
      ['OperasionalManager', 'moona-v2-dashboard.html', 'dashboard,crm,client-portal,projects,laporan-design,laporan-build,aset,meetings,finance,sop,activity', 'TRUE'],
      ['StudioHead', 'moona-v2-dashboard.html', 'dashboard,client-portal,projects,laporan-design,laporan-build,aset,meetings,sop', 'TRUE'],
      ['Designer', 'moona-v2-laporan-design-v4.html', 'dashboard,laporan-design,laporan-build,meetings,sop', 'TRUE'],
      ['Estimator', 'moona-v2-projects.html', 'dashboard,projects,laporan-design,laporan-build,meetings,sop', 'TRUE'],
      ['SiteEngineer', 'moona-v2-laporan-build-v4.html', 'dashboard,laporan-design,laporan-build,aset,meetings,sop', 'TRUE'],
      ['Sales', 'moona-v2-crm.html', 'dashboard,crm,client-portal,projects,meetings,sop', 'TRUE'],
      ['Marketing', 'moona-v2-content.html', 'dashboard,crm,client-portal,content,meetings,sop', 'TRUE'],
      ['Finance', 'moona-v2-finance.html', 'dashboard,client-portal,aset,finance,meetings,sop', 'TRUE']
    ];
    seed.forEach(function (r) { sh.appendRow(r); });
  }
  return 'Sheet RoleAccess siap.';
}

// Akses 1 role → {modules:[...], default:'file'} ; null kalau tak ada.
function getAccessForRole(role) {
  try {
    var sh = mxSheetDari_(ss(), 'RoleAccess');
    if (!sh) return null;
    var vals = sh.getDataRange().getValues();
    for (var i = 1; i < vals.length; i++) {
      if (String(vals[i][0]).trim() === String(role).trim()) {
        if (String(vals[i][3]).trim().toUpperCase() === 'FALSE') return null;
        var toks = String(vals[i][2] || '').split(',').map(function (x) { return x.trim(); }).filter(function (x) { return x; });
        var mods = [], levels = {};
        toks.forEach(function (t) { var p = t.split(':'); var k = p[0].trim(); if (k) { mods.push(k); levels[k] = (p[1] || 'manage').trim(); } });
        return { modules: mods, levels: levels, default: String(vals[i][1] || 'moona-v2-dashboard.html') };
      }
    }
    return null;
  } catch (e) { return null; }
}

// Seluruh matriks untuk UI.
function getAccessMap() {
  var sh = mxSheetDari_(ss(), 'RoleAccess');
  if (!sh) return response({ status: 'ok', data: [] });
  var vals = sh.getDataRange().getValues();
  var out = [];
  for (var i = 1; i < vals.length; i++) {
    if (!vals[i][0]) continue;
    var toks = String(vals[i][2] || '').split(',').map(function (x) { return x.trim(); }).filter(function (x) { return x; });
    var mods = [], levels = {};
    toks.forEach(function (t) { var p = t.split(':'); var k = p[0].trim(); if (k) { mods.push(k); levels[k] = (p[1] || 'manage').trim(); } });
    out.push({
      role: String(vals[i][0]),
      defaultModule: String(vals[i][1] || ''),
      modules: mods,
      levels: levels,
      aktif: String(vals[i][3]).trim().toUpperCase() !== 'FALSE'
    });
  }
  return response({ status: 'ok', data: out });
}

// Simpan akses 1 role (update / insert).
function saveRoleAccess(data) {
  if (String(data.role).trim() === 'Owner' && !mxIsOwner_(data)) return response({ status: 'error', code: 'FORBIDDEN', message: 'Hanya Owner yang boleh mengubah akses role Owner.' });
  var sh = mxSheetDari_(ss(), 'RoleAccess');
  if (!sh) return response({ status: 'error', message: 'Sheet RoleAccess belum ada' });
  var mods = Array.isArray(data.modules) ? data.modules.join(',') : String(data.modules || '');
  var def = data.defaultModule || 'moona-v2-dashboard.html';
  var vals = sh.getDataRange().getValues();
  for (var i = 1; i < vals.length; i++) {
    if (String(vals[i][0]).trim() === String(data.role).trim()) {
      sh.getRange(i + 1, 2).setValue(def);
      sh.getRange(i + 1, 3).setValue(mods);
      return response({ status: 'ok' });
    }
  }
  sh.appendRow([data.role, def, mods, 'TRUE']);
  return response({ status: 'ok' });
}

// --- User CRUD (index-based; kolom: 1=ID 2=Nama 3=Username 4=Password 5=Role 6=Aktif 7=JobTitle) ---
function findUserRow_(id) {
  var sh = sheet('Users');
  var vals = sh.getDataRange().getValues();
  for (var i = 1; i < vals.length; i++) {
    if (String(vals[i][0]) === String(id)) return { sh: sh, row: i + 1 };
  }
  return null;
}
function updateUser(data) {
  var g = mxGuardOwnerTarget_(data, data.id, data.role); if (g) return g;
  var r = findUserRow_(data.id);
  if (!r) return response({ status: 'error', message: 'User tidak ditemukan' });
  mxForgetUser_(data.id);
  if (data.nama !== undefined) r.sh.getRange(r.row, 2).setValue(data.nama);
  if (data.username !== undefined) r.sh.getRange(r.row, 3).setValue(data.username);
  if (data.role !== undefined) r.sh.getRange(r.row, 5).setValue(data.role);
  if (data.jobTitle !== undefined) r.sh.getRange(r.row, 7).setValue(data.jobTitle);
  return response({ status: 'ok' });
}
function setUserActive(data) {
  var g = mxGuardOwnerTarget_(data, data.id, null); if (g) return g;
  var r = findUserRow_(data.id);
  if (!r) return response({ status: 'error', message: 'User tidak ditemukan' });
  mxForgetUser_(data.id);
  var v = (data.aktif === true || String(data.aktif).toUpperCase() === 'TRUE') ? 'TRUE' : 'FALSE';
  r.sh.getRange(r.row, 6).setValue(v);
  return response({ status: 'ok' });
}
function resetPassword(data) {
  var g = mxGuardOwnerTarget_(data, data.id, null); if (g) return g;
  if (!String(data.password || '').trim()) return response({ status: 'error', message: 'Password baru wajib diisi' });
  var r = findUserRow_(data.id);
  if (!r) return response({ status: 'error', message: 'User tidak ditemukan' });
  r.sh.getRange(r.row, 4).setValue(mxHashPw_(data.password));   // sesi lama orang ini otomatis gugur
  mxForgetUser_(data.id);
  return response({ status: 'ok' });
}

// Semua user (termasuk nonaktif) + field lengkap untuk modul User Management. Password tidak diekspos.
function getAllUsers() {
  var rows = sheet('Users').getDataRange().getValues();
  var col = aksesKhususCol_(rows[0]);
  var out = [], rp = {};
  // Peran di Rapat Manager (Growth/Delivery/Engine/Fasilitator) — ditampilkan di tab Akses User Management
  try {
    var st = mxRpSetelan_();
    (st.peserta || []).forEach(function (p) { if (p && p.id) rp[String(p.id)] = p.divisi || 'Peserta'; });
    if (st.fasilitator) rp[String(st.fasilitator)] = rp[String(st.fasilitator)] || 'Fasilitator';
  } catch (eRp) {}
  for (var i = 1; i < rows.length; i++) {
    if (!rows[i][0]) continue;
    out.push({
      id: String(rows[i][0]), nama: String(rows[i][1]), username: String(rows[i][2]),
      role: String(rows[i][4]), aktif: String(rows[i][5]).trim().toUpperCase() === 'TRUE',
      jobTitle: String(rows[i][6] || ''),
      aksesKhusus: col >= 0 ? String(rows[i][col] || '') : '',
      rapatPeran: rp[String(rows[i][0])] || ''
    });
  }
  return response({ status: 'ok', data: out });
}

// ── AKSES KHUSUS PER USER ──
// Kolom "AksesKhusus" di sheet Users (dibuat otomatis saat pertama disimpan).
// Format: "crm:manage,finance:none" — menimpa akses role untuk user itu saja.
// Level: manage = kelola, view = lihat saja, none = ditutup.
function aksesKhususCol_(headers) {
  for (var c = 0; c < headers.length; c++) {
    if (String(headers[c]).trim() === 'AksesKhusus') return c;
  }
  return -1;
}
function parseAksesTokens_(str) {
  var levels = {};
  String(str || '').split(',').forEach(function (t) {
    t = t.trim(); if (!t) return;
    var p = t.split(':'); var k = p[0].trim(); if (!k) return;
    levels[k] = (p[1] || 'manage').trim();
  });
  return levels;
}
// Akses efektif 1 user = akses role + akses khusus user.
function getAccessForUser(userRow, headers) {
  var role = String(userRow[4] || '');
  var base = getAccessForRole(role) || { modules: [], levels: {}, default: 'moona-v2-dashboard.html' };
  var col = aksesKhususCol_(headers || sheet('Users').getRange(1, 1, 1, sheet('Users').getLastColumn()).getValues()[0]);
  var levels = {};
  base.modules.forEach(function (m) { levels[m] = base.levels[m] || 'manage'; });
  var over = col >= 0 ? parseAksesTokens_(userRow[col]) : {};
  Object.keys(over).forEach(function (k) {
    if (over[k] === 'none') delete levels[k]; else levels[k] = over[k];
  });
  // Rapat Manager dibuka per ORANG, tidak pernah ikut role (supaya satu role tidak otomatis membuka rapat):
  // Owner, peserta & fasilitator rapat selalu Kelola; orang lain hanya lewat akses khusus di User Management.
  try {
    if (role === 'Owner' || mxRpPesertaIds_()[String(userRow[0])]) levels['rapat'] = 'manage';
    else if (over['rapat'] === 'manage' || over['rapat'] === 'view') levels['rapat'] = over['rapat'];
    else delete levels['rapat'];
  } catch (eRp) { if (role === 'Owner') levels['rapat'] = 'manage'; else delete levels['rapat']; }
  var mods = Object.keys(levels);
  var def = base.default;
  var defKey = moduleKeyFromFile_(def);
  if (defKey && mods.indexOf(defKey) < 0) def = mods.length ? fileFromModuleKey_(mods[0]) : 'moona-v2-dashboard.html';
  return { modules: mods, levels: levels, default: def, overrides: over };
}
var MODULE_FILES_ = {
  'dashboard': 'moona-v2-dashboard.html', 'crm': 'moona-v2-crm.html', 'client-portal': 'moona-v2-client-portal.html',
  'projects': 'moona-v2-projects.html', 'laporan-design': 'moona-v2-laporan-design-v4.html',
  'laporan-build': 'moona-v2-laporan-build-v4.html', 'aset': 'moona-v2-assets.html', 'meetings': 'moona-v2-meetings.html',
  'finance': 'moona-v2-finance.html', 'content': 'moona-v2-content.html', 'playbook': 'moona-v2-playbook.html',
  'sop': 'moona-v2-sop.html', 'activity': 'moona-v2-activity.html', 'usermgmt': 'moona-v2-usermgmt.html',
  'rapat': 'moona-v2-rapat.html'
};
function fileFromModuleKey_(k) { return MODULE_FILES_[k] || 'moona-v2-dashboard.html'; }
function moduleKeyFromFile_(f) {
  for (var k in MODULE_FILES_) { if (MODULE_FILES_[k] === f) return k; }
  return '';
}

// Dipanggil tiap halaman dibuka → perubahan akses langsung berlaku tanpa login ulang.
function getMyAccess(params) {
  var rows = sheet('Users').getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][0]) === String(params.id)) {
      return response({
        status: 'ok',
        aktif: String(rows[i][5]).trim().toUpperCase() === 'TRUE',
        nama: String(rows[i][1]), role: String(rows[i][4]), jobTitle: String(rows[i][6] || ''),
        access: getAccessForUser(rows[i], rows[0])
      });
    }
  }
  return response({ status: 'error', message: 'User tidak ditemukan' });
}

function saveUserAccess(data) {
  var g = mxGuardOwnerTarget_(data, data.id, null); if (g) return g;
  mxForgetUser_(data.id);
  var sh = sheet('Users');
  var headers = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  var col = aksesKhususCol_(headers);
  if (col < 0) {
    col = Math.max(headers.length, 7);
    sh.getRange(1, col + 1).setValue('AksesKhusus');
  }
  var r = findUserRow_(data.id);
  if (!r) return response({ status: 'error', message: 'User tidak ditemukan' });
  var val = Array.isArray(data.akses) ? data.akses.join(',') : String(data.akses || '');
  // Akses Rapat Manager hanya boleh diubah Owner: selain Owner, nilai rapat yang lama dipertahankan.
  if (!data.actor || data.actor.role !== 'Owner') {
    var lama = parseAksesTokens_(sh.getRange(r.row, col + 1).getValues()[0][0]);
    var tok = val.split(',').map(function (t) { return t.trim(); }).filter(function (t) { return t && t.split(':')[0].trim() !== 'rapat'; });
    if (lama['rapat']) tok.push('rapat:' + lama['rapat']);
    val = tok.join(',');
  }
  sh.getRange(r.row, col + 1).setValue(val);
  return response({ status: 'ok' });
}

// Hapus role — hanya kalau tidak ada user yang masih memakainya.
function deleteRole(data) {
  var role = String(data.role || '').trim();
  if (!role) return response({ status: 'error', message: 'Nama role kosong' });
  if (role === 'Owner') return response({ status: 'error', message: 'Role Owner tidak boleh dihapus' });
  var users = sheet('Users').getDataRange().getValues();
  for (var i = 1; i < users.length; i++) {
    if (String(users[i][4]).trim() === role) return response({ status: 'error', message: 'Masih ada user dengan role ini. Pindahkan dulu user-nya.' });
  }
  var sh = mxSheetDari_(ss(), 'RoleAccess');
  var vals = sh.getDataRange().getValues();
  for (var j = vals.length - 1; j >= 1; j--) {
    if (String(vals[j][0]).trim() === role) sh.deleteRow(j + 1);
  }
  return response({ status: 'ok' });
}

// Jalankan SEKALI dari editor untuk menulis ulang RoleAccess dengan level (key:level).
// MENIMPA isi RoleAccess. Aman dijalankan karena belum ada kustomisasi.
function reseedRoleAccessLevels() {
  var ssx = ss();
  var sh = mxSheetDari_(ssx, 'RoleAccess');
  if (!sh) { sh = ssx.insertSheet('RoleAccess'); }
  sh.clear();
  sh.appendRow(['Role', 'DefaultModule', 'Modules', 'Aktif']);
  sh.setFrozenRows(1);
  var seed = [
    ['Owner', 'moona-v2-dashboard.html', 'dashboard:manage,crm:manage,client-portal:manage,projects:manage,laporan-design:manage,laporan-build:manage,aset:manage,meetings:manage,finance:manage,content:manage,sop:manage,activity:manage,usermgmt:manage', 'TRUE'],
    ['OperasionalManager', 'moona-v2-dashboard.html', 'dashboard:manage,crm:manage,client-portal:manage,projects:manage,laporan-design:manage,laporan-build:manage,aset:manage,meetings:manage,finance:manage,sop:manage,activity:manage', 'TRUE'],
    ['StudioHead', 'moona-v2-dashboard.html', 'dashboard:manage,client-portal:manage,projects:manage,laporan-design:manage,laporan-build:manage,aset:view,meetings:manage,sop:manage', 'TRUE'],
    ['Designer', 'moona-v2-laporan-design-v4.html', 'dashboard:manage,laporan-design:manage,laporan-build:manage,meetings:manage,sop:manage', 'TRUE'],
    ['Estimator', 'moona-v2-projects.html', 'dashboard:manage,projects:manage,laporan-design:manage,laporan-build:manage,meetings:manage,sop:manage', 'TRUE'],
    ['SiteEngineer', 'moona-v2-laporan-build-v4.html', 'dashboard:manage,laporan-design:manage,laporan-build:manage,aset:view,meetings:manage,sop:manage', 'TRUE'],
    ['Sales', 'moona-v2-crm.html', 'dashboard:manage,crm:manage,client-portal:manage,projects:manage,meetings:manage,sop:manage', 'TRUE'],
    ['Marketing', 'moona-v2-content.html', 'dashboard:manage,crm:view,client-portal:manage,content:manage,meetings:manage,sop:manage', 'TRUE'],
    ['Finance', 'moona-v2-finance.html', 'dashboard:manage,client-portal:manage,aset:view,finance:manage,meetings:manage,sop:manage', 'TRUE']
  ];
  seed.forEach(function (r) { sh.appendRow(r); });
  return 'RoleAccess ditulis ulang dengan level.';
}


// ─── PLAYBOOK SETUP & SEED ───────────────────────────────────

function setupPlaybookSheets() {
  var ssx = ss();
  var sheets = [
    { name: 'Playbooks',          headers: ['ID','NamaPlaybook','Versi','Layanan','TanggalTerbit','Status','Pengantar','CaraBaca'] },
    { name: 'PlaybookKebijakan',  headers: ['ID','Playbook_ID','Urutan','Judul','Deskripsi'] },
    { name: 'PlaybookFase',       headers: ['ID','Playbook_ID','Nomor','Eyebrow','Nama','Lede','SVG','CRMStage'] },
    { name: 'PlaybookAktivitas',  headers: ['ID','Playbook_ID','Fase_ID','Kode','Nama','Lane','Pemilik','SOPInduk_Kode','IK_Kode','Gelombang','Urutan','CRMStage'] },
    { name: 'PlaybookGate',       headers: ['ID','Playbook_ID','Kode','Nama','Subtitle','Owner','Checklist','Urutan'] },
    { name: 'PlaybookSOPItem',    headers: ['ID','Playbook_ID','Kode','Nama','Jenis','Pemilik','Status','DipanggilDi','Dok_ID','Urutan'] },
    { name: 'PlaybookDiskusi',    headers: ['ID','Playbook_ID','Tipe','Urutan','Judul','Deskripsi','RefKode'] },
    { name: 'PlaybookChangelog',  headers: ['ID','Playbook_ID','Versi','Urutan','Ringkasan'] }
  ];
  var created = [], exist = [];
  sheets.forEach(function(spec){
    var sh = mxSheetDari_(ssx, spec.name);
    if (sh) { exist.push(spec.name); return; }
    sh = ssx.insertSheet(spec.name);
    sh.appendRow(spec.headers);
    sh.setFrozenRows(1);
    created.push(spec.name);
  });
  return 'Created: ' + (created.length ? created.join(', ') : '(none)') + ' | Already exist: ' + (exist.length ? exist.join(', ') : '(none)');
}

// Tambah module 'playbook' ke RoleAccess untuk role-role yang butuh.
// Default: Owner, OperasionalManager, StudioHead → manage. Sales, Designer, Estimator, SiteEngineer, Marketing, Finance → manage (read-only di praktiknya).
// Aman dijalankan berulang kali — kalau sudah ada, di-skip.
function grantPlaybookAccess() {
  var sh = mxSheetDari_(ss(), 'RoleAccess');
  if (!sh) return 'Sheet RoleAccess belum ada — jalankan setupRoleAccess() dulu.';
  var vals = sh.getDataRange().getValues();
  var changes = [];
  for (var i = 1; i < vals.length; i++) {
    var role = String(vals[i][0] || '').trim();
    if (!role) continue;
    var modules = String(vals[i][2] || '');
    var toks = modules.split(',').map(function(x){return x.trim();}).filter(function(x){return x;});
    var keys = toks.map(function(t){ return t.split(':')[0].trim(); });
    if (keys.indexOf('playbook') >= 0) continue; // sudah ada
    // Tambahkan 'playbook' (level default — manage)
    toks.push('playbook');
    sh.getRange(i + 1, 3).setValue(toks.join(','));
    changes.push(role);
  }
  return changes.length ? ('Added playbook access to: ' + changes.join(', ')) : 'Semua role sudah punya akses playbook.';
}

// Dangerous: wipe semua data playbook (kecuali RoleAccess). Untuk reseed.
function wipePlaybookData() {
  var names = ['Playbooks','PlaybookKebijakan','PlaybookFase','PlaybookAktivitas','PlaybookGate','PlaybookSOPItem','PlaybookDiskusi','PlaybookChangelog'];
  var wiped = [];
  names.forEach(function(n){
    var sh = mxSheetDari_(ss(), n);
    if (!sh) return;
    var last = sh.getLastRow();
    if (last > 1) {
      sh.getRange(2, 1, last - 1, sh.getLastColumn()).clearContent();
      wiped.push(n);
    }
  });
  return 'Wiped data rows in: ' + wiped.join(', ');
}

// ─── PLAYBOOK GETTERS (frontend API) ─────────────────────────

// List semua playbook (metadata saja, untuk switcher).
function getPlaybooks() {
  var sh = mxSheetDari_(ss(), 'Playbooks');
  if (!sh) return response({ status: 'ok', data: [] });
  return response({ status: 'ok', data: norm(sh.getDataRange().getValues()) });
}

// Detail lengkap 1 playbook (semua tab join). Params: ?id=PB-xxx atau ?layanan=Interior
function getPlaybookDetail(params) {
  var pid = String(params.id || '').trim();
  var layanan = String(params.layanan || '').trim();
  // Resolve playbook id
  var pbSh = mxSheetDari_(ss(), 'Playbooks');
  if (!pbSh) return response({ status: 'error', message: 'Sheet Playbooks belum ada' });
  var playbooks = norm(pbSh.getDataRange().getValues());
  var pb = null;
  if (pid) {
    for (var i = 0; i < playbooks.length; i++) { if (playbooks[i]['ID'] === pid) { pb = playbooks[i]; break; } }
  } else if (layanan) {
    for (var j = 0; j < playbooks.length; j++) { if (String(playbooks[j]['Layanan']).toLowerCase() === layanan.toLowerCase()) { pb = playbooks[j]; break; } }
  } else if (playbooks.length) {
    pb = playbooks[0]; // default: first
  }
  if (!pb) return response({ status: 'error', message: 'Playbook tidak ditemukan' });
  pid = pb['ID'];

  function rowsFor(name) {
    var sh = mxSheetDari_(ss(), name);
    if (!sh) return [];
    return norm(sh.getDataRange().getValues()).filter(function(r){ return r['Playbook_ID'] === pid; });
  }
  function sortByUrutan(a, b) {
    return (parseInt(a['Urutan']) || 0) - (parseInt(b['Urutan']) || 0);
  }

  return response({ status: 'ok', data: {
    playbook:    pb,
    kebijakan:   rowsFor('PlaybookKebijakan').sort(sortByUrutan),
    fase:        rowsFor('PlaybookFase').sort(function(a,b){ return (parseInt(a['Nomor'])||0) - (parseInt(b['Nomor'])||0); }),
    aktivitas:   rowsFor('PlaybookAktivitas').sort(sortByUrutan),
    gate:        rowsFor('PlaybookGate').sort(sortByUrutan),
    sop:         rowsFor('PlaybookSOPItem').sort(sortByUrutan),
    diskusi:     rowsFor('PlaybookDiskusi').sort(sortByUrutan),
    changelog:   rowsFor('PlaybookChangelog').sort(sortByUrutan)
  } });
}


// ─── SEEDER: Peta Sistem Interior v2.2 ──────────────────────
//
// Idempotent partial: kalau Playbooks sudah punya entry layanan='Interior',
// fungsi ini akan tolak (untuk safety). Pakai wipePlaybookData() kalau mau reseed.
function seedPlaybook_Interior_v2_2() {
  var pbSh = sheet('Playbooks');
  if (!pbSh) return 'Sheet Playbooks belum ada — jalankan setupPlaybookSheets() dulu.';
  // Cek duplikat
  var existing = norm(pbSh.getDataRange().getValues());
  for (var e = 0; e < existing.length; e++) {
    if (String(existing[e]['Layanan']).toLowerCase() === 'interior') {
      return 'Playbook layanan Interior sudah ada (' + existing[e]['ID'] + '). Hapus dulu atau pakai wipePlaybookData().';
    }
  }

  var PID = 'PB-INT';  // fixed ID untuk Peta Interior — mudah di-reference

  // ── 1. PLAYBOOK METADATA ──
  pbSh.appendRow([
    PID,
    'Peta Sistem Operasional — Layanan Interior',
    'v2.2',
    'Interior',
    'Juni 2026',
    'Locked',
    'Peta sistem operasional untuk semua project layanan interior Moona. Dokumen ini menjadi guideline tim — bukan sekadar referensi, tapi sumber kebenaran untuk siapa-melakukan-apa-kapan. Tiga lapis dokumen: Peta (helikopter, dokumen ini) → SOP (proses lintas peran per fase) → IK (cara satu orang mengerjakan satu kotak, langkah demi langkah).',
    'Alur dibaca dari atas ke bawah. Setiap kolom (lane) adalah satu peran — kotak di kolom itu berarti tugasnya peran tersebut. Panah lintas kolom = serah terima antar divisi. Tiap kotak biru memikul dua kode — SOP induk & IK. Peta hanya memuat hal yang berlaku untuk semua project; variasi per-project (jumlah tahap desain, jenis kanal komunikasi) hidup di dalam SOP.'
  ]);

  // ── 2. KEBIJAKAN KUNCI ──
  var kebSh = sheet('PlaybookKebijakan');
  var kebijakan = [
    ['Respon lead < 2 jam',            'SLA first response oleh Account Manager.'],
    ['Survey wajib',                   'Tidak ada jalur tanpa survey untuk project interior.'],
    ['Biaya survey deductible',        'Dipotong dari nilai kontrak saat deal — bukan hangus.'],
    ['No-addendum',                    'Harga kontrak terkunci. Konsekuensinya: RAB wajib akurat sebelum kontrak.'],
    ['RAB oleh Estimator',             'Penyusunan RAB dipegang Hilmi (Estimator & Cost Control), bukan Manops.'],
    ['Handover Sales → Ops di Gate 1', 'Brief signed adalah dokumen serah terimanya.'],
    ['Desain bertahap, approval per tahap', 'Jumlah tahap mengikuti scope project; presisi RAB naik tiap tahap; effort render selalu di tahap belakang.'],
    ['Termin cair sebelum instalasi',  'Barang tidak keluar workshop sebelum pembayaran termin masuk.'],
    ['QC workshop 3 lapis = gate uang','Lolos berurut SE → Arsitek → Manops baru termin ditagih. Manops pemegang sign-off final.'],
    ['Walkthrough & BAST satu aktivitas', 'Punch list harus nol baru BAST diteken; BAST memicu pelunasan. Punch list hanya cacat-vs-scope, bukan permintaan baru.']
  ];
  kebijakan.forEach(function(k, i){
    kebSh.appendRow(['KEB-INT-' + (i+1), PID, i+1, k[0], k[1]]);
  });

  // ── 3. FASE (dengan SVG snapshot) ──
  var fsSh = sheet('PlaybookFase');
  var faseData = [
    {
      no: 1,
      eyebrow: 'Fase 1 · Akuisisi',
      nama: 'Dari lead masuk sampai brief signed',
      lede: 'Lead datang dari dua arah — klien menghubungi (inbound) atau Moona menghubungi (outbound) — keduanya di-fuel konten Marketing di hulu (SOP-MKT-01). Begitu biaya survey cair, Admin Client langsung menyiapkan kanal komunikasi project: grup WA internal, grup WA klien, dan link portal klien di Moona System. Fase ditutup dengan serah terima resmi ke Operasional di Gate 1.',
      svg: `<svg viewBox="0 0 680 790" role="img" xmlns="http://www.w3.org/2000/svg">
  <title>Swimlane Fase 1 Akuisisi v2.2</title>
  <defs><marker id="ar1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>
  <rect x="16" y="16" width="156" height="32" rx="8" fill="#0C2D5C"/><text class="bt" x="94" y="32" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Klien</text>
  <rect x="180" y="16" width="156" height="32" rx="8" fill="#0C2D5C"/><text class="bt" x="258" y="32" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Sales</text>
  <rect x="344" y="16" width="156" height="32" rx="8" fill="#0C2D5C"/><text class="bt" x="422" y="32" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Studio</text>
  <rect x="508" y="16" width="156" height="32" rx="8" fill="#0C2D5C"/><text class="bt" x="586" y="32" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Finance</text>
  <line x1="176" y1="56" x2="176" y2="708" stroke="#D8E3F4" stroke-dasharray="5 5"/>
  <line x1="340" y1="56" x2="340" y2="708" stroke="#D8E3F4" stroke-dasharray="5 5"/>
  <line x1="504" y1="56" x2="504" y2="708" stroke="#D8E3F4" stroke-dasharray="5 5"/>
  <rect x="20" y="70" width="148" height="72" rx="8" fill="#2665D6"/>
  <text class="bt" x="94" y="88" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Lead masuk</text>
  <text class="bs" x="94" y="110" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">klien hubungi /</text>
  <text class="bs" x="94" y="126" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">Moona hubungi</text>
  <line x1="168" y1="106" x2="184" y2="106" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar1)"/>
  <rect x="184" y="70" width="148" height="72" rx="8" fill="#2665D6"/>
  <text class="bt" x="258" y="88" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Capture &amp; tag</text>
  <text class="bs" x="258" y="110" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">Admin Client</text>
  <text class="bs" x="258" y="126" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">respon &lt;2 jam (AM)</text>
  <line x1="258" y1="142" x2="258" y2="166" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar1)"/>
  <rect x="184" y="166" width="148" height="72" rx="8" fill="#2665D6"/>
  <text class="bt" x="258" y="184" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Konsultasi</text>
  <text class="bs" x="258" y="206" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">Account Manager</text>
  <text class="bs" x="258" y="222" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">+ kalkulator</text>
  <line x1="258" y1="238" x2="258" y2="262" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar1)"/>
  <rect x="184" y="262" width="148" height="56" rx="8" fill="#0C2D5C"/>
  <text class="bt" x="258" y="282" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Klien lanjut?</text>
  <text class="bs" x="258" y="300" text-anchor="middle" dominant-baseline="central" fill="#9DB7E0">ya ↓ · tidak ←</text>
  <line x1="184" y1="294" x2="168" y2="294" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar1)"/>
  <rect x="20" y="258" width="148" height="72" rx="8" fill="#2B2B28"/>
  <text class="bt" x="94" y="276" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Loss leads</text>
  <text class="bs" x="94" y="298" text-anchor="middle" dominant-baseline="central" fill="#BDBBB2">follow-up [AM]</text>
  <text class="bs" x="94" y="314" text-anchor="middle" dominant-baseline="central" fill="#BDBBB2">end · database</text>
  <path d="M258 318 L258 342 L586 342 L586 364" fill="none" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar1)"/>
  <rect x="512" y="364" width="148" height="72" rx="8" fill="#2665D6"/>
  <text class="bt" x="586" y="382" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Biaya survey</text>
  <text class="bs" x="586" y="404" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">Admin Finance</text>
  <text class="bs" x="586" y="420" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">cair · deductible</text>
  <line x1="586" y1="436" x2="586" y2="456" stroke="#8A6206" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#ar1)"/>
  <rect x="512" y="456" width="148" height="56" rx="8" fill="#E9AE24" stroke="#8A6206" stroke-dasharray="5 4" stroke-width="1.2"/>
  <text class="bt" x="586" y="476" text-anchor="middle" dominant-baseline="central" fill="#3A2A03">SOP penerimaan</text>
  <text class="bs" x="586" y="494" text-anchor="middle" dominant-baseline="central" fill="#5F4607">pembayaran · FIN-01</text>
  <path d="M512 400 L258 400 L258 420" fill="none" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar1)"/>
  <rect x="184" y="420" width="148" height="72" rx="8" fill="#2665D6"/>
  <text class="bt" x="258" y="438" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Setup kanal</text>
  <text class="bs" x="258" y="460" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">Admin Client</text>
  <text class="bs" x="258" y="476" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">WA + portal klien</text>
  <path d="M258 492 L258 510 L422 510 L422 528" fill="none" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar1)"/>
  <rect x="348" y="528" width="148" height="56" rx="8" fill="#2665D6"/>
  <text class="bt" x="422" y="548" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Site survey</text>
  <text class="bs" x="422" y="566" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">Head of Studio</text>
  <path d="M422 584 L422 602 L258 602 L258 618" fill="none" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar1)"/>
  <rect x="184" y="618" width="148" height="72" rx="8" fill="#2665D6"/>
  <text class="bt" x="258" y="636" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Brief detail</text>
  <text class="bs" x="258" y="658" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">AM + klien ttd</text>
  <text class="bs" x="258" y="674" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">output: brief fix</text>
  <line x1="258" y1="690" x2="258" y2="718" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar1)"/>
  <rect x="12" y="718" width="656" height="48" rx="8" fill="#E9AE24"/>
  <text class="bt" x="340" y="734" text-anchor="middle" dominant-baseline="central" fill="#3A2A03">Gate 1 — handover Sales → Operasional</text>
  <text class="bs" x="340" y="752" text-anchor="middle" dominant-baseline="central" fill="#5F4607">brief signed · biaya survey cair · kanal komunikasi aktif</text>
  </svg>`
    },
    {
      no: 2,
      eyebrow: 'Fase 2 · Desain',
      nama: 'Dari kickoff desain sampai siap produksi',
      lede: 'Design development berjalan sebagai loop bertahap: jumlah tahap ditentukan di kickoff berdasarkan scope project (kecil 2 tahap, kompleks 3–4 tahap). Empat aturan main di tiap project: (1) Approval tiap tahap — tidak ada tahap berikutnya tanpa persetujuan klien; (2) Presisi RAB naik tiap tahap — dari kisaran ke detail & lock di tahap final; (3) Effort mahal di belakang — render & detailing hanya setelah arah & budget disepakati; (4) Tahap final = siap penawaran — output: desain final + RAB detail.',
      svg: `<svg viewBox="0 0 680 694" role="img" xmlns="http://www.w3.org/2000/svg">
  <title>Swimlane Fase 2 Desain v2.2</title>
  <defs><marker id="ar2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>
  <rect x="16" y="16" width="156" height="32" rx="8" fill="#0C2D5C"/><text class="bt" x="94" y="32" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Studio</text>
  <rect x="180" y="16" width="156" height="32" rx="8" fill="#0C2D5C"/><text class="bt" x="258" y="32" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Sales &amp; Direktur</text>
  <rect x="344" y="16" width="156" height="32" rx="8" fill="#0C2D5C"/><text class="bt" x="422" y="32" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Klien</text>
  <rect x="508" y="16" width="156" height="32" rx="8" fill="#0C2D5C"/><text class="bt" x="586" y="32" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Finance</text>
  <line x1="176" y1="56" x2="176" y2="612" stroke="#D8E3F4" stroke-dasharray="5 5"/>
  <line x1="340" y1="56" x2="340" y2="612" stroke="#D8E3F4" stroke-dasharray="5 5"/>
  <line x1="504" y1="56" x2="504" y2="612" stroke="#D8E3F4" stroke-dasharray="5 5"/>
  <rect x="20" y="70" width="148" height="72" rx="8" fill="#2665D6"/>
  <text class="bt" x="94" y="88" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Kickoff desain</text>
  <text class="bs" x="94" y="110" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">tentukan jumlah</text>
  <text class="bs" x="94" y="126" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">tahap dari scope</text>
  <line x1="94" y1="142" x2="94" y2="166" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar2)"/>
  <rect x="20" y="166" width="148" height="72" rx="8" fill="#2665D6"/>
  <text class="bt" x="94" y="184" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Desain tahap-n</text>
  <text class="bs" x="94" y="206" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">tim studio</text>
  <text class="bs" x="94" y="222" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">makin detail</text>
  <line x1="94" y1="238" x2="94" y2="262" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar2)"/>
  <rect x="20" y="262" width="148" height="72" rx="8" fill="#2665D6"/>
  <text class="bt" x="94" y="280" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">RAB tahap-n</text>
  <text class="bs" x="94" y="302" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">Estimator (Hilmi)</text>
  <text class="bs" x="94" y="318" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">presisi naik</text>
  <line x1="168" y1="298" x2="184" y2="298" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar2)"/>
  <rect x="184" y="262" width="148" height="72" rx="8" fill="#2665D6"/>
  <text class="bt" x="258" y="280" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Presentasi</text>
  <text class="bs" x="258" y="302" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">desain + RAB</text>
  <text class="bs" x="258" y="318" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">tahap berjalan</text>
  <line x1="332" y1="298" x2="348" y2="298" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar2)"/>
  <rect x="348" y="262" width="148" height="72" rx="8" fill="#0C2D5C"/>
  <text class="bt" x="422" y="280" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Approve tahap?</text>
  <text class="bs" x="422" y="302" text-anchor="middle" dominant-baseline="central" fill="#9DB7E0">tahap final: ↓</text>
  <text class="bs" x="422" y="318" text-anchor="middle" dominant-baseline="central" fill="#9DB7E0">selain itu: ↻</text>
  <path d="M422 262 L422 202 L168 202" fill="none" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar2)"/>
  <text class="bs" x="295" y="188" text-anchor="middle" dominant-baseline="central" fill="#5A6B86">↻ tahap berikut / revisi</text>
  <path d="M422 334 L422 350 L258 350 L258 366" fill="none" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar2)"/>
  <rect x="184" y="366" width="148" height="72" rx="8" fill="#2665D6"/>
  <text class="bt" x="258" y="384" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Penawaran</text>
  <text class="bs" x="258" y="406" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">AM + Direktur</text>
  <text class="bs" x="258" y="422" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">nego harga</text>
  <line x1="332" y1="402" x2="348" y2="402" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar2)"/>
  <rect x="348" y="366" width="148" height="72" rx="8" fill="#2665D6"/>
  <text class="bt" x="422" y="384" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Ttd kontrak</text>
  <text class="bs" x="422" y="406" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">harga lock</text>
  <text class="bs" x="422" y="422" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">no-addendum</text>
  <path d="M422 438 L422 458 L586 458 L586 474" fill="none" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar2)"/>
  <rect x="512" y="474" width="148" height="56" rx="8" fill="#2665D6"/>
  <text class="bt" x="586" y="494" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">DP cair</text>
  <text class="bs" x="586" y="512" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">Admin Finance</text>
  <line x1="586" y1="530" x2="586" y2="550" stroke="#8A6206" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#ar2)"/>
  <rect x="512" y="550" width="148" height="56" rx="8" fill="#E9AE24" stroke="#8A6206" stroke-dasharray="5 4" stroke-width="1.2"/>
  <text class="bt" x="586" y="570" text-anchor="middle" dominant-baseline="central" fill="#3A2A03">SOP penerimaan</text>
  <text class="bs" x="586" y="588" text-anchor="middle" dominant-baseline="central" fill="#5F4607">pembayaran · FIN-01</text>
  <path d="M512 502 L94 502 L94 526" fill="none" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar2)"/>
  <rect x="20" y="526" width="148" height="72" rx="8" fill="#2665D6"/>
  <text class="bt" x="94" y="544" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Gambar kerja</text>
  <text class="bs" x="94" y="566" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">Drafter + SE</text>
  <text class="bs" x="94" y="582" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">pengadaan: Manops</text>
  <line x1="94" y1="598" x2="94" y2="622" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar2)"/>
  <rect x="12" y="622" width="656" height="48" rx="8" fill="#E9AE24"/>
  <text class="bt" x="340" y="638" text-anchor="middle" dominant-baseline="central" fill="#3A2A03">Gate 2 — siap produksi</text>
  <text class="bs" x="340" y="656" text-anchor="middle" dominant-baseline="central" fill="#5F4607">kontrak ttd · DP cair · gambar kerja final</text>
  </svg>`
    },
    {
      no: 3,
      eyebrow: 'Fase 3 · Produksi',
      nama: 'Dari pengadaan sampai instalasi tuntas',
      lede: 'Penagihan termin pindah ke setelah produksi workshop, sebelum instalasi site — barang tidak keluar workshop sebelum termin cair. Konsekuensinya QC terjadi dua kali: QC workshop (dasar penagihan termin) dan QC site (syarat Gate 3). QC workshop kini tiga lapis berurut — SE (mutu bangun) → Arsitek (kesetiaan desain) → Manops (scope/RAB & sign-off final) — karena dia gate uang, bukan QC biasa. SOP pendukung paling banyak dipanggil di fase ini.',
      svg: `<svg viewBox="0 0 680 654" role="img" xmlns="http://www.w3.org/2000/svg">
  <title>Swimlane Fase 3 Produksi v2.2</title>
  <defs><marker id="ar3" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>
  <rect x="16" y="16" width="156" height="32" rx="8" fill="#0C2D5C"/><text class="bt" x="94" y="32" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Manops</text>
  <rect x="180" y="16" width="156" height="32" rx="8" fill="#0C2D5C"/><text class="bt" x="258" y="32" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Site Engineer</text>
  <rect x="344" y="16" width="156" height="32" rx="8" fill="#0C2D5C"/><text class="bt" x="422" y="32" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Finance</text>
  <rect x="508" y="16" width="156" height="32" rx="8" fill="#0C2D5C"/><text class="bt" x="586" y="32" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">SOP pendukung</text>
  <line x1="176" y1="56" x2="176" y2="572" stroke="#D8E3F4" stroke-dasharray="5 5"/>
  <line x1="340" y1="56" x2="340" y2="572" stroke="#D8E3F4" stroke-dasharray="5 5"/>
  <line x1="504" y1="56" x2="504" y2="572" stroke="#D8E3F4" stroke-dasharray="5 5"/>
  <rect x="20" y="70" width="148" height="56" rx="8" fill="#2665D6"/>
  <text class="bt" x="94" y="90" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Pengadaan</text>
  <text class="bs" x="94" y="108" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">material &amp; vendor</text>
  <line x1="168" y1="98" x2="508" y2="98" stroke="#8A6206" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#ar3)"/>
  <rect x="512" y="70" width="148" height="56" rx="8" fill="#E9AE24" stroke="#8A6206" stroke-dasharray="5 4" stroke-width="1.2"/>
  <text class="bt" x="586" y="90" text-anchor="middle" dominant-baseline="central" fill="#3A2A03">SOP PR · PO</text>
  <text class="bs" x="586" y="108" text-anchor="middle" dominant-baseline="central" fill="#5F4607">terima barang</text>
  <path d="M94 126 L94 146 L258 146 L258 162" fill="none" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar3)"/>
  <rect x="184" y="162" width="148" height="72" rx="8" fill="#2665D6"/>
  <text class="bt" x="258" y="180" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Produksi</text>
  <text class="bs" x="258" y="202" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">workshop</text>
  <text class="bs" x="258" y="218" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">furniture custom</text>
  <line x1="332" y1="198" x2="508" y2="198" stroke="#8A6206" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#ar3)"/>
  <rect x="512" y="170" width="148" height="56" rx="8" fill="#E9AE24" stroke="#8A6206" stroke-dasharray="5 4" stroke-width="1.2"/>
  <text class="bt" x="586" y="190" text-anchor="middle" dominant-baseline="central" fill="#3A2A03">Dokumentasi</text>
  <text class="bs" x="586" y="208" text-anchor="middle" dominant-baseline="central" fill="#5F4607">konten · MKT-02</text>
  <path d="M258 234 L258 254 L94 254 L94 270" fill="none" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar3)"/>
  <rect x="20" y="270" width="148" height="72" rx="8" fill="#2665D6"/>
  <text class="bt" x="94" y="288" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">QC workshop</text>
  <text class="bs" x="94" y="310" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">SE→Arsitek→Manops</text>
  <text class="bs" x="94" y="326" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">↻ fail: perbaikan</text>
  <line x1="168" y1="306" x2="348" y2="306" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar3)"/>
  <rect x="348" y="270" width="148" height="72" rx="8" fill="#2665D6"/>
  <text class="bt" x="422" y="288" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Tagih termin</text>
  <text class="bs" x="422" y="310" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">Admin Finance</text>
  <text class="bs" x="422" y="326" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">sblm kirim barang</text>
  <line x1="496" y1="306" x2="512" y2="306" stroke="#8A6206" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#ar3)"/>
  <rect x="512" y="278" width="148" height="56" rx="8" fill="#E9AE24" stroke="#8A6206" stroke-dasharray="5 4" stroke-width="1.2"/>
  <text class="bt" x="586" y="298" text-anchor="middle" dominant-baseline="central" fill="#3A2A03">SOP invoicing</text>
  <text class="bs" x="586" y="316" text-anchor="middle" dominant-baseline="central" fill="#5F4607">&amp; kwitansi · FIN-02</text>
  <path d="M422 342 L422 362 L258 362 L258 378" fill="none" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar3)"/>
  <rect x="184" y="378" width="148" height="72" rx="8" fill="#2665D6"/>
  <text class="bt" x="258" y="396" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Instalasi</text>
  <text class="bs" x="258" y="418" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">Site Engineer</text>
  <text class="bs" x="258" y="434" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">stlh termin cair</text>
  <path d="M258 450 L258 470 L94 470 L94 486" fill="none" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar3)"/>
  <rect x="20" y="486" width="148" height="72" rx="8" fill="#2665D6"/>
  <text class="bt" x="94" y="504" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Progress &amp; QC</text>
  <text class="bs" x="94" y="526" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">site · Manops+AIC</text>
  <text class="bs" x="94" y="542" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">↻ fail: perbaikan</text>
  <line x1="94" y1="558" x2="94" y2="582" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar3)"/>
  <rect x="12" y="582" width="656" height="48" rx="8" fill="#E9AE24"/>
  <text class="bt" x="340" y="598" text-anchor="middle" dominant-baseline="central" fill="#3A2A03">Gate 3 — produksi tuntas</text>
  <text class="bs" x="340" y="616" text-anchor="middle" dominant-baseline="central" fill="#5F4607">QC site passed · termin terbayar</text>
  </svg>`
    },
    {
      no: 4,
      eyebrow: 'Fase 4 · Handover',
      nama: 'Dari walkthrough sampai garansi & closure',
      lede: 'Walkthrough & BAST digabung jadi satu aktivitas (F4-01) — kalau ada catatan, perbaikan dikerjakan langsung lalu walkthrough ulang sampai punch list nol, baru BAST diteken. Dua rem yang dikunci: BAST = gate uang (memicu pelunasan), dan punch list hanya untuk cacat-vs-scope kontrak, bukan permintaan baru — permintaan baru jadi penawaran terpisah, melindungi no-addendum di garis finish. Setelah serah terima: styling & foto jadi amunisi konten, garansi jadi alasan klien tenang, lessons learned jadi input perbaikan sistem.',
      svg: `<svg viewBox="0 0 680 452" role="img" xmlns="http://www.w3.org/2000/svg">
  <title>Swimlane Fase 4 Handover v2.2</title>
  <defs><marker id="ar4" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></marker></defs>
  <rect x="16" y="16" width="156" height="32" rx="8" fill="#0C2D5C"/><text class="bt" x="94" y="32" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Manops</text>
  <rect x="180" y="16" width="156" height="32" rx="8" fill="#0C2D5C"/><text class="bt" x="258" y="32" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Klien</text>
  <rect x="344" y="16" width="156" height="32" rx="8" fill="#0C2D5C"/><text class="bt" x="422" y="32" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Finance</text>
  <rect x="508" y="16" width="156" height="32" rx="8" fill="#0C2D5C"/><text class="bt" x="586" y="32" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Sales</text>
  <line x1="176" y1="56" x2="176" y2="390" stroke="#D8E3F4" stroke-dasharray="5 5"/>
  <line x1="340" y1="56" x2="340" y2="390" stroke="#D8E3F4" stroke-dasharray="5 5"/>
  <line x1="504" y1="56" x2="504" y2="390" stroke="#D8E3F4" stroke-dasharray="5 5"/>

  <!-- merged-activity band: walkthrough + BAST = satu aktivitas, loop tetap tampak -->
  <rect x="10" y="84" width="332" height="208" rx="14" fill="#EAF1FC"/>
  <text class="bs" x="16" y="76" text-anchor="start" fill="#1D4FAE" style="font-weight:700">Satu aktivitas · F4-01 — loop perbaikan tetap tampak</text>

  <rect x="16" y="96" width="140" height="48" rx="8" fill="#2665D6"/>
  <text class="bt" x="86" y="114" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Walkthrough</text>
  <text class="bs" x="86" y="132" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">+ punch list</text>
  <line x1="86" y1="144" x2="86" y2="162" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar4)"/>

  <rect x="16" y="162" width="140" height="48" rx="8" fill="#0C2D5C"/>
  <text class="bt" x="86" y="180" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Punch list nol?</text>
  <text class="bs" x="86" y="196" text-anchor="middle" dominant-baseline="central" fill="#9DB7E0">ya → · belum ↻</text>
  <line x1="86" y1="210" x2="86" y2="228" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar4)"/>

  <rect x="16" y="228" width="140" height="48" rx="8" fill="#2665D6"/>
  <text class="bt" x="86" y="246" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Perbaikan</text>
  <text class="bs" x="86" y="264" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">ulangi walkthrough</text>
  <path d="M156 252 L172 252 L172 120 L156 120" fill="none" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar4)"/>
  <text class="bs" x="177" y="150" text-anchor="start" fill="#5A6B86">↻</text>

  <rect x="188" y="162" width="140" height="48" rx="8" fill="#2665D6"/>
  <text class="bt" x="258" y="180" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">BAST ttd</text>
  <text class="bs" x="258" y="196" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">serah terima</text>
  <line x1="156" y1="186" x2="188" y2="186" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar4)"/>

  <line x1="328" y1="186" x2="352" y2="186" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar4)"/>
  <rect x="352" y="162" width="140" height="48" rx="8" fill="#2665D6"/>
  <text class="bt" x="422" y="180" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Pelunasan</text>
  <text class="bs" x="422" y="196" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">Admin Finance</text>
  <line x1="422" y1="210" x2="422" y2="228" stroke="#8A6206" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#ar4)"/>
  <rect x="352" y="228" width="140" height="48" rx="8" fill="#E9AE24" stroke="#8A6206" stroke-dasharray="5 4" stroke-width="1.2"/>
  <text class="bt" x="422" y="246" text-anchor="middle" dominant-baseline="central" fill="#3A2A03">SOP penerimaan</text>
  <text class="bs" x="422" y="264" text-anchor="middle" dominant-baseline="central" fill="#5F4607">pembayaran · FIN-01</text>

  <path d="M258 162 L258 124 L512 124" fill="none" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar4)"/>
  <rect x="512" y="96" width="148" height="56" rx="8" fill="#2665D6"/>
  <text class="bt" x="586" y="114" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Styling &amp; foto</text>
  <text class="bs" x="586" y="132" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">Marketing + AM</text>
  <line x1="586" y1="152" x2="586" y2="172" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar4)"/>
  <rect x="512" y="172" width="148" height="56" rx="8" fill="#2665D6"/>
  <text class="bt" x="586" y="190" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Garansi</text>
  <text class="bs" x="586" y="208" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">after-sales · AM</text>
  <path d="M586 228 L586 300 L86 300 L86 320" fill="none" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar4)"/>

  <rect x="16" y="320" width="140" height="56" rx="8" fill="#2665D6"/>
  <text class="bt" x="86" y="340" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Closure</text>
  <text class="bs" x="86" y="358" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">lessons + Direktur</text>
  <line x1="86" y1="376" x2="86" y2="396" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar4)"/>
  <rect x="12" y="396" width="656" height="48" rx="8" fill="#E9AE24"/>
  <text class="bt" x="340" y="412" text-anchor="middle" dominant-baseline="central" fill="#3A2A03">Closing gate — project selesai</text>
  <text class="bs" x="340" y="430" text-anchor="middle" dominant-baseline="central" fill="#5F4607">BAST ttd · lunas · dokumentasi terarsip</text>
  </svg>`
    }
  ];
  faseData.forEach(function(f){
    fsSh.appendRow(['FASE-INT-' + f.no, PID, f.no, f.eyebrow, f.nama, f.lede, f.svg, '']);
  });

  // ── 4. AKTIVITAS (19 kotak; lane assignment dari swimlane) ──
  var akSh = sheet('PlaybookAktivitas');
  var aktivitas = [
    // FASE 1 — 4 aktivitas
    ['AK-INT-F1-01', 1, 'F1-01', 'Lead masuk & capture',          'Sales',  'Admin Client',         'SOP-INT-F1-01', 'IK-INT-F1-01',     'Gel.2', 1],
    ['AK-INT-F1-02', 1, 'F1-02', 'Konsultasi & kalkulator',       'Sales',  'Account Manager',      'SOP-INT-F1-01', 'IK-INT-F1-02',     'Gel.2', 2],
    ['AK-INT-F1-03', 1, 'F1-04', 'Site survey',                   'Studio', 'Head of Studio',       'SOP-INT-F1-02', 'IK-INT-F1-04',     'Gel.1', 3],
    ['AK-INT-F1-04', 1, 'F1-05', 'Brief detail & approval',       'Sales',  'AM + Klien',           'SOP-INT-F1-03', 'IK-INT-F1-05',     'Gel.2', 4],
    // FASE 2 — 5 aktivitas
    ['AK-INT-F2-01', 2, 'F2-01', 'Kickoff & desain tahap-n',      'Studio', 'HoS + Studio',         'SOP-INT-F2-01', 'IK-INT-F2-01/02',  'Gel.2', 1],
    ['AK-INT-F2-02', 2, 'F2-03', 'Penyusunan RAB tahap-n',        'Studio', 'Estimator (Hilmi)',    'SOP-INT-F2-02', 'IK-INT-F2-03',     'Gel.1', 2],
    ['AK-INT-F2-03', 2, 'F2-04', 'Presentasi & approval desain',  'Sales',  'AM + Studio',          'SOP-INT-F2-03', 'IK-INT-F2-04',     'Gel.2', 3],
    ['AK-INT-F2-04', 2, 'F2-05', 'Penawaran & kontrak',           'Sales',  'AM + Direktur',        'SOP-INT-F2-04', 'IK-INT-F2-05/06',  'Gel.2', 4],
    ['AK-INT-F2-05', 2, 'F2-07', 'Gambar kerja & rencana pengadaan', 'Studio', 'Drafter + SE',      'SOP-INT-F2-05', 'IK-INT-F2-07',     'Gel.1', 5],
    // FASE 3 — 5 aktivitas
    ['AK-INT-F3-01', 3, 'F3-01', 'Pengadaan material & vendor',   'Manops', 'Manops',               'SOP-INT-F3-01', 'IK-INT-F3-01',     'Gel.2', 1],
    ['AK-INT-F3-02', 3, 'F3-02', 'Produksi workshop',             'SE',     'Site Engineer',        'SOP-INT-F3-02', 'IK-INT-F3-02',     'Gel.2', 2],
    ['AK-INT-F3-03', 3, 'F3-03', 'QC workshop (3 lapis)',         'Manops', 'SE → Arsitek → Manops','SOP-INT-F3-04', 'IK-INT-F3-03',     'Gel.1', 3],
    ['AK-INT-F3-04', 3, 'F3-05', 'Instalasi site',                'SE',     'Site Engineer',        'SOP-INT-F3-03', 'IK-INT-F3-05',     'Gel.1', 4],
    ['AK-INT-F3-05', 3, 'F3-06', 'Progress & QC site',            'Manops', 'Manops + AIC',         'SOP-INT-F3-04', 'IK-INT-F3-06',     'Gel.1', 5],
    // FASE 4 — 4 aktivitas
    ['AK-INT-F4-01', 4, 'F4-01', 'Walkthrough, punch list & BAST','Manops', 'Manops + AM',          'SOP-INT-F4-01', 'IK-INT-F4-01',     'Gel.1', 1],
    ['AK-INT-F4-02', 4, 'F4-02', 'Styling, foto & testimonial',   'Sales',  'Marketing + AM',       'SOP-INT-F4-02', 'IK-INT-F4-02',     'Gel.3', 2],
    ['AK-INT-F4-03', 4, 'F4-03', 'After-sales & garansi',         'Sales',  'Account Manager',      'SOP-INT-F4-03', 'IK-INT-F4-03',     'Gel.3', 3],
    ['AK-INT-F4-04', 4, 'F4-04', 'Closure & lessons learned',     'Manops', 'Manops + Direktur',    'SOP-INT-F4-04', 'IK-INT-F4-04',     'Gel.3', 4],
    // LINTAS FASE — pelaporan klien (panggilan dari F2 & F3)
    ['AK-INT-X-01',  0, 'MKT-04','Pelaporan progres klien',       'Lintas','Darma (kemas & kirim)', 'SOP-MKT-04',    'IK-MKT-04',        'Gel.2', 1]
  ];
  aktivitas.forEach(function(a){
    var faseId = a[1] === 0 ? '' : ('FASE-INT-' + a[1]);
    akSh.appendRow([a[0], PID, faseId, a[2], a[3], a[4], a[5], a[6], a[7], a[8], a[9], '']);
  });

  // ── 5. GATE (4 gate + checklist) ──
  var gtSh = sheet('PlaybookGate');
  var gates = [
    ['GT-INT-G1', 'CHK-G1', 'Gate 1', 'Akuisisi → Desain (handover Sales → Ops)',
      'Manager Operational',
      'Brief detail ditandatangani klien;Biaya survey cair & tercatat (deductible);Data survey lengkap di Drive Project;Kanal komunikasi aktif: grup WA internal, grup WA klien, portal klien Moona System',
      1],
    ['GT-INT-G2', 'CHK-G2', 'Gate 2', 'Desain → Produksi',
      'Manager Operational',
      'Seluruh tahap desain approved klien (sampai tahap final);Kontrak ditandatangani (harga lock, no-addendum);DP cair & tercatat;Gambar kerja final & procurement plan disetujui Manops',
      2],
    ['GT-INT-G3', 'CHK-G3', 'Gate 3', 'Produksi → Handover',
      'Manager Operational',
      'QC workshop lolos sebelum barang dikirim;Termin cair sebelum instalasi dimulai;QC site lolos (Manops + AIC);Laporan progres & dokumentasi konten lengkap',
      3],
    ['GT-INT-G4', 'CHK-G4', 'Closing gate', 'Project resmi selesai',
      'Manager Operational',
      'BAST ditandatangani klien;Pelunasan masuk & tercatat;Foto, testimonial & arsip dokumen lengkap;Lessons learned tercatat (Manops + Direktur)',
      4]
  ];
  gates.forEach(function(g){
    gtSh.appendRow([g[0], PID, g[1], g[2], g[3], g[4], g[5], g[6]]);
  });

  // ── 6. SOP MASTER LIST (16 spine + 11 pendukung) ──
  var spSh = sheet('PlaybookSOPItem');
  var sopItems = [
    // SPINE — Fase 1
    ['SOP-INT-F1-01', 'Lead Management & Konsultasi', 'Spine', 'Admin Client + AM',          'Update Canva lama', 'Lead masuk · Capture & tag · Konsultasi · Klien lanjut? · Setup kanal'],
    ['SOP-INT-F1-02', 'Site Survey Interior',         'Spine', 'Head of Studio',             'Baru',              'Site survey'],
    ['SOP-INT-F1-03', 'Brief Detail & Approval',      'Spine', 'AM + Klien',                 'Baru',              'Brief detail'],
    // SPINE — Fase 2
    ['SOP-INT-F2-01', 'Design Development',           'Spine', 'HoS + AIC + Drafter',        'Baru',              'Kickoff · Desain tahap-n'],
    ['SOP-INT-F2-02', 'Penyusunan RAB',               'Spine', 'Estimator (Hilmi)',          'Baru',              'RAB tahap-n'],
    ['SOP-INT-F2-03', 'Presentasi & Approval Desain', 'Spine', 'AM + Studio',                'Baru',              'Presentasi · Approve tahap?'],
    ['SOP-INT-F2-04', 'Penawaran & Kontrak',          'Spine', 'AM + Direktur',              'Baru',              'Penawaran · Ttd kontrak'],
    ['SOP-INT-F2-05', 'Gambar Kerja & Rencana Pengadaan', 'Spine', 'Drafter + SE + Manops',  'Baru',              'Gambar kerja'],
    // SPINE — Fase 3
    ['SOP-INT-F3-01', 'Pengadaan Material & Vendor',  'Spine', 'Manops',                     'Baru',              'Pengadaan'],
    ['SOP-INT-F3-02', 'Produksi Workshop',            'Spine', 'Site Engineer',              'Baru',              'Produksi workshop'],
    ['SOP-INT-F3-03', 'Instalasi Site',               'Spine', 'Site Engineer',              'Baru',              'Instalasi'],
    ['SOP-INT-F3-04', 'Progress Report & QC',         'Spine', 'SE → Arsitek → Manops',      'Baru',              'QC workshop · Tagih termin · Progress & QC site'],
    // SPINE — Fase 4
    ['SOP-INT-F4-01', 'Walkthrough, Punch List & BAST','Spine','Manops + AM',                'Baru',              'Walkthrough · Punch list · BAST (satu aktivitas)'],
    ['SOP-INT-F4-02', 'Styling, Foto & Testimonial',  'Spine', 'Marketing + AM',             'Baru',              'Styling & foto'],
    ['SOP-INT-F4-03', 'After-Sales & Garansi',        'Spine', 'Account Manager',            'Baru',              'Garansi'],
    ['SOP-INT-F4-04', 'Closure & Lessons Learned',    'Spine', 'Manops + Direktur',          'Baru',              'Closure'],
    // PENDUKUNG — Finance
    ['SOP-FIN-01', 'Penerimaan Pembayaran',           'Pendukung', 'Finance',                'Update Canva lama', 'Biaya survey (F1) · DP (F2) · Pelunasan (F4)'],
    ['SOP-FIN-02', 'Invoicing & Kwitansi',            'Pendukung', 'Finance',                'Update Canva lama', 'Termin (F3, setelah QC workshop) · semua penagihan'],
    ['SOP-FIN-03', 'Pembayaran Vendor',               'Pendukung', 'Finance',                'Update Canva lama', 'Pengadaan (F3)'],
    // PENDUKUNG — Procurement
    ['SOP-PRC-01', 'Purchase Request',                'Pendukung', 'Manops',                 'Update Canva lama', 'F3-01'],
    ['SOP-PRC-02', 'Purchase Order',                  'Pendukung', 'Manops',                 'Update Canva lama', 'F3-01'],
    ['SOP-PRC-03', 'Penerimaan Barang',               'Pendukung', 'Manops',                 'Update Canva lama', 'F3-01'],
    ['SOP-PRC-04', 'Dokumentasi Pembelian',           'Pendukung', 'Manops',                 'Update Canva lama', 'F3-01'],
    // PENDUKUNG — Marketing
    ['SOP-MKT-01', 'Lead Generation Content',         'Pendukung', 'Marketing',              'Baru',              'Hulu, sebelum F1'],
    ['SOP-MKT-02', 'Dokumentasi Konten Lapangan',     'Pendukung', 'Marketing',              'Baru',              'F3'],
    ['SOP-MKT-03', 'Kalkulator Interior',             'Pendukung', 'Marketing',              'Baru',              'Konsultasi (F1)'],
    ['SOP-MKT-04', 'Pelaporan Progres Klien',         'Pendukung', 'Darma (kemas & kirim)',  'Baru',              'Approval tiap tahap desain (F2) · milestone produksi (F3)']
  ];
  sopItems.forEach(function(s, i){
    spSh.appendRow(['SP-' + s[0], PID, s[0], s[1], s[2], s[3], s[4], s[5], '', i+1]);
  });

  // ── 7. DISKUSI (titik diskusi + risk note) ──
  var dkSh = sheet('PlaybookDiskusi');
  var diskusi = [
    ['Diskusi', 'Bobot % per milestone untuk laporan progres', 'Laporan ke klien pakai persen ditimbang per milestone (bukan rata-rata kasar) supaya angka tidak jadi sumber sengketa di bawah no-addendum. Pembagian bobotnya perlu dikunci: mis. desain disetujui 20 — material datang 30 — produksi workshop 30 — instalasi 15 — BAST 5. Angka finalnya berapa, dan sama untuk semua ukuran project?', 'SOP-MKT-04'],
    ['Diskusi', 'Konfirmasi daftar IK gelombang 1', 'Tujuh IK diusulkan ditulis duluan atas dasar risiko: site survey, RAB, gambar kerja, QC workshop 3-lapis, instalasi, QC site, walkthrough/BAST. Ada yang harus naik/turun prioritas menurut lapangan? IK ditulis bertahap, bukan sekaligus.', 'IK gelombang 1'],
    ['Diskusi', 'Rumah SOP pelaporan klien — Marketing atau Client-Relations', 'Pelaporan progres untuk sementara ditaruh di bawah Marketing (MKT-04) karena belum ada bucket khusus. Tapi fungsinya klien-facing murni, bukan akuisisi. Begitu volume relasi-klien bertambah, layak dipertimbangkan bucket Client-Relations sendiri. Buat sekarang atau nanti?', 'SOP-MKT-04'],
    ['Diskusi', 'Urutan & override sign-off QC workshop 3-lapis', 'QC workshop berurut SE→Arsitek→Manops, Manops pemegang sign-off final (gate uang, memicu termin). Pertanyaan: kalau SE atau Arsitek menolak tapi Manops mau lolos demi jadwal — siapa yang menang? Usulan: temuan SE/Arsitek bersifat blocking, Manops tidak bisa override mutu/desain, hanya scope. Setuju?', 'SOP-INT-F3-04'],
    ['Diskusi', 'Batas revisi per tahap desain', 'Dengan desain bertahap, batas revisi bisa dibedakan: tahap awal longgar (effort murah, belum render), tahap final ketat (render ulang mahal) — misal maksimal 2x lalu berbayar. Angka finalnya berapa?', 'SOP-INT-F2-03'],
    ['Diskusi', 'Struktur pembayaran termin', 'Posisi termin sudah dikunci: setelah QC workshop, sebelum instalasi, dan instalasi menunggu termin cair. Yang tersisa: komposisi pembayaran (mis. DP 40 — termin 40 — pelunasan 20) dan apakah komposisinya sama untuk semua ukuran project.', 'SOP-INT-F3-04 · FIN-02'],
    ['Diskusi', 'Posisi styling & testimonial', 'Diusulkan jadi alur utama (bukan SOP pendukung Marketing) karena klien-facing dan punya urutan wajib — momen foto harus sebelum serah terima penuh. Setuju?', 'SOP-INT-F4-02'],
    ['Diskusi', 'SLA respon lead <2 jam', 'Realistis di luar jam kerja? Perlu definisi jam operasional respon (mis. 08.00–20.00) supaya SLA-nya bisa diukur adil.', 'SOP-INT-F1-01'],
    ['Diskusi', 'Flag kontrol: double-hat Account Manager + Finance Manager', 'Saat ini satu orang memegang negosiasi penjualan sekaligus kontrol uang. Aman untuk ukuran tim sekarang, tapi begitu tim bertambah, validasi pembayaran harus dipisah dari fungsi penjualan. Dicatat sebagai agenda struktur, bukan masalah hari ini.', ''],
    ['Risk', 'Klien mundur setelah tahap final desain', 'Klien mundur setelah tahap final desain (render sudah jadi, harga detail sudah keluar). Keputusan saat ini: status quo — approval per tahap tanpa fee komitmen tambahan; biaya survey deductible hanya menutup effort tahap awal. Bila terjadi kasus nyata, opsi yang sudah disiapkan: komitmen tertulis saat approval tiap tahap, atau design fee tahap lanjut yang juga bersifat deductible.', '']
  ];
  diskusi.forEach(function(d, i){
    dkSh.appendRow(['DSK-INT-' + (i+1), PID, d[0], i+1, d[1], d[2], d[3]]);
  });

  // ── 8. CHANGELOG ──
  var clSh = sheet('PlaybookChangelog');
  var changelog = [
    ['v2.2', 'Review tim lanjutan: (1) tiap kotak aktivitas kini bertanda kode SOP induk + IK satu-halaman — model dokumen 3 lapis Peta→SOP→IK; (2) QC workshop dipertegas 3 lapis berurut SE→Arsitek→Manops, Manops sign-off final sebagai gate uang (anti-diffusion); (3) walkthrough + BAST digabung jadi satu aktivitas F4-01 dengan loop perbaikan terlihat, BAST hanya diteken saat punch list nol, BAST memicu pelunasan; (4) SOP-MKT-04 Pelaporan Progres Klien ditambah — input di sumber (SE/Studio log ke Hub), Darma mengemas & mengirim, persen ditimbang per milestone; (5) titik diskusi & changelog disesuaikan.'],
    ['v2.1', 'Hasil review tim: (1) "Buat grup WA" jadi "Setup kanal komunikasi" — WA internal, WA klien, portal klien Moona System, semua di satu titik setelah biaya survey cair; (2) design development jadi loop bertahap generik, jumlah tahap by scope; (3) penagihan termin pindah ke setelah QC workshop, sebelum instalasi — instalasi menunggu termin cair; (4) QC jadi dua titik (workshop & site); (5) checklist gate & titik diskusi disesuaikan; (6) catatan risiko ditambahkan.'],
    ['v2.0', 'Draft awal: peta sistem 4 fase + gate, master list 16 SOP spine + 10 SOP pendukung + 4 checklist gate, 6 titik diskusi.']
  ];
  changelog.forEach(function(c, i){
    clSh.appendRow(['CL-INT-' + (i+1), PID, c[0], i+1, c[1]]);
  });

  return 'Seeded Peta Sistem Interior v2.2 (ID: ' + PID + ') — 1 playbook, 10 kebijakan, 4 fase, 19 aktivitas, 4 gate, 27 SOP item, 10 diskusi/risk, 3 changelog.';
}

// ════════════════════════════════════════════════════
// RAPAT MANAGER MINGGUAN (format rapat Lokalè Hub / EOS Level 10)
// ════════════════════════════════════════════════════
// Rapat 90 menit tiap minggu: Owner (fasilitator) + manager Growth, Delivery, Engine
// (struktur organisasi Okt 2026). Akses per ORANG, bukan per role: hanya Owner dan peserta
// di Pengaturan rapat (supaya admin dengan role yang sama tidak ikut bisa membuka).
// Scorecard diambil otomatis dari data hub; angka yang belum ada di hub diisi PIC sebelum rapat.
// Angka dibekukan saat rapat ditutup, jadi rapat berikutnya membandingkan angka yang sama.
var MX_RP_HEAD = ['ID', 'Tanggal', 'Jam', 'Status', 'Fasilitator_ID', 'Notulis_ID', 'MulaiAt', 'SelesaiAt', 'SegmenAktif', 'WaktuSegmen',
  'KabarBaik', 'NilaiRapat', 'PesanTim', 'Catatan', 'MingguReview', 'CreatedAt', 'Diubah'];
var MX_RP_METRIK_HEAD = ['ID', 'Nama', 'Divisi', 'PIC_ID', 'Target', 'Arah', 'Satuan', 'Sumber', 'Urutan', 'Aktif', 'CreatedAt', 'Diubah'];
var MX_RP_NILAI_HEAD = ['ID', 'Metrik_ID', 'Minggu', 'Nilai', 'Otomatis', 'DiisiOleh', 'DiisiAt'];
var MX_RP_PRIO_HEAD = ['ID', 'Kuartal', 'Judul', 'PIC_ID', 'Divisi', 'Status', 'Catatan', 'CreatedAt', 'Diubah'];
var MX_RP_HL_HEAD = ['ID', 'Rapat_ID', 'Divisi', 'Isi', 'Oleh_ID', 'Status', 'CreatedAt'];
var MX_RP_ISU_HEAD = ['ID', 'Judul', 'Detail', 'Divisi', 'Dari_ID', 'Sumber', 'Status', 'Prioritas', 'Keputusan', 'Rapat_ID', 'CreatedAt', 'SelesaiAt'];
var MX_RP_TODO_HEAD = ['ID', 'Rapat_ID', 'Isu_ID', 'Deskripsi', 'PIC_ID', 'Tenggat', 'Status', 'SelesaiAt', 'CreatedAt', 'CreatedBy'];
var MX_RP_DIVISI = ['Growth', 'Delivery', 'Engine'];
var MX_RP_MINGGU = 13;                 // kolom scorecard: 13 minggu terakhir
// Metrik awal: [nama, divisi, target, arah, satuan, sumber]. Target & PIC bisa diubah Owner di "Atur metrik".
var MX_RP_METRIK_AWAL = [
  ['Lead masuk', 'Growth', '15', '>=', 'angka', 'lead_masuk'],
  ['Meeting klien', 'Growth', '4', '>=', 'angka', 'meeting_klien'],
  ['Deal baru', 'Growth', '1', '>=', 'angka', 'deal_baru'],
  ['Follow-up lewat jadwal', 'Growth', '0', '<=', 'angka', 'followup_telat'],
  ['Konten tayang', 'Growth', '5', '>=', 'angka', 'konten_tayang'],
  ['Tugas desain lewat target', 'Delivery', '0', '<=', 'angka', 'tugas_desain_telat'],
  ['Laporan design menunggu approve', 'Delivery', '0', '<=', 'angka', 'laporan_design_pending'],
  ['Tahap desain disetujui klien', 'Delivery', '2', '>=', 'angka', 'manual'],
  ['Kenaikan progres fisik', 'Delivery', '5', '>=', 'persen', 'progres_fisik'],
  ['Laporan harian masuk', 'Delivery', '90', '>=', 'persen', 'laporan_harian'],
  ['Kendala dilaporkan', 'Delivery', '', '<=', 'angka', 'kendala'],
  ['Uang masuk', 'Engine', '', '>=', 'rupiah', 'uang_masuk'],
  ['Piutang', 'Engine', '', '<=', 'rupiah', 'piutang'],
  ['Invoice telat', 'Engine', '0', '<=', 'angka', 'invoice_telat'],
  ['Keterlambatan tim', 'Engine', '5', '<=', 'angka', 'manual'],
  ['PIVOT masuk', 'Engine', '', '>=', 'angka', 'manual'],
  ['Posisi terbuka', 'Engine', '', '<=', 'angka', 'manual']
];
// Sumber angka otomatis. alir = dihitung per minggu dari data bertanggal (bisa mundur ke minggu lalu);
// potret = kondisi saat rapat (dibekukan saat rapat ditutup).
var MX_RP_SUMBER = {
  lead_masuk: { nama: 'Lead masuk (CRM)', jenis: 'alir' },
  meeting_klien: { nama: 'Meeting dengan klien (Meeting Tracker)', jenis: 'alir' },
  deal_baru: { nama: 'Deal baru (CRM)', jenis: 'alir' },
  followup_telat: { nama: 'Follow-up lead lewat jadwal (CRM)', jenis: 'potret' },
  konten_tayang: { nama: 'Konten tayang (Content Planner)', jenis: 'alir' },
  tugas_desain_telat: { nama: 'Tugas proyek lewat target', jenis: 'potret' },
  laporan_design_pending: { nama: 'Laporan design menunggu approve', jenis: 'potret' },
  laporan_build_pending: { nama: 'Laporan build menunggu approve', jenis: 'potret' },
  progres_fisik: { nama: 'Kenaikan progres fisik proyek build (%)', jenis: 'alir' },
  laporan_harian: { nama: 'Laporan harian masuk (%)', jenis: 'alir' },
  kendala: { nama: 'Kendala dilaporkan (Laporan Build)', jenis: 'alir' },
  uang_masuk: { nama: 'Uang masuk dari kwitansi', jenis: 'alir' },
  invoice_terbit: { nama: 'Invoice terbit (nilai)', jenis: 'alir' },
  pengeluaran: { nama: 'Pengeluaran proyek (Finance)', jenis: 'alir' },
  piutang: { nama: 'Piutang', jenis: 'potret' },
  invoice_telat: { nama: 'Invoice lewat jatuh tempo', jenis: 'potret' }
};

function mxRpJson_(s, dflt) { try { var v = JSON.parse(String(s == null ? '' : s)); return v == null ? dflt : v; } catch (e) { return dflt; } }
function mxRpTambahHari_(iso, n) { var p = String(iso).split('-').map(Number); return new Date(Date.UTC(p[0], p[1] - 1, p[2] + n)).toISOString().slice(0, 10); }
function mxRpSenin_(iso) { var p = String(iso).split('-').map(Number), d = new Date(Date.UTC(p[0], p[1] - 1, p[2])); return mxRpTambahHari_(iso, -((d.getUTCDay() + 6) % 7)); }
function mxRpMingguReview_(tgl) { return mxRpTambahHari_(mxRpSenin_(tgl), -7); }      // minggu yang dibahas = minggu lalu (Senin–Minggu)
function mxRpDaftarMinggu_(akhir, n) { var out = []; for (var i = n - 1; i >= 0; i--) out.push(mxRpTambahHari_(akhir, -7 * i)); return out; }
function mxRpHariKe_(senin, hari) { return mxRpTambahHari_(senin, (Number(hari) + 6) % 7); }   // hari: 0 = Minggu … 6 = Sabtu
function mxRpKuartal_(tgl) { var p = String(tgl).split('-'); return p[0] + '-Q' + (Math.floor((Number(p[1]) - 1) / 3) + 1); }
function mxRpKunci_(fn) { var lock = LockService.getScriptLock(); lock.waitLock(20000); try { return fn(); } finally { lock.releaseLock(); } }
function mxRpId_(awal) { return awal + '-' + nowId() + '-' + Math.floor(Math.random() * 1000); }
function mxRpTabel_(nama, head) { var sh = sheet(nama); return sh ? mxTabel_(sh) : { sh: null, h: head, rows: [] }; }
function mxRpTambahBanyak_(tb, objs) {
  if (!objs.length) return;
  var awal = tb.sh.getLastRow() + 1;
  tb.sh.getRange(awal, 1, objs.length, tb.h.length).setValues(objs.map(function (o) {
    return tb.h.map(function (k) { return mxSel_(k && o.hasOwnProperty(k) ? o[k] : ''); });
  }));
  objs.forEach(function (o, i) { o._row = awal + i; tb.rows.push(o); });
}

// ── Pengaturan & peserta ──
function mxRpSetelanMentah_() {
  var sh = sheet('RapatPengaturan'), out = {};
  if (!sh) return out;
  var v = sh.getDataRange().getValues();
  for (var i = 1; i < v.length; i++) if (String(v[i][0]).trim()) out[String(v[i][0]).trim()] = String(v[i][1] == null ? '' : v[i][1]);
  return out;
}
// Peserta awal sesuai struktur organisasi Okt 2026 (bisa diubah Owner di Pengaturan rapat)
function mxRpPesertaAwal_() {
  var rows = sheet('Users').getDataRange().getValues(), peserta = [], fas = '', owner1 = '';
  var aktif = function (r) { return String(r[5]).trim().toUpperCase() === 'TRUE'; };
  [['Growth', /\bdarma\b/i], ['Delivery', /\b(nuli|antina|nuliantika)\b/i], ['Engine', /\belfira\b/i]].forEach(function (pp) {
    for (var i = 1; i < rows.length; i++) if (aktif(rows[i]) && pp[1].test(String(rows[i][1]))) { peserta.push({ id: String(rows[i][0]), divisi: pp[0] }); return; }
  });
  for (var j = 1; j < rows.length; j++) {
    if (!aktif(rows[j]) || String(rows[j][4]) !== 'Owner') continue;
    if (!owner1) owner1 = String(rows[j][0]);
    if (/\b(adhim|fauzan)\b/i.test(String(rows[j][1]))) { fas = String(rows[j][0]); break; }
  }
  return { peserta: peserta, fasilitator: fas || owner1 };
}
function mxRpSetelan_() {
  var raw = mxRpSetelanMentah_();
  var set = {
    peserta: mxRpJson_(raw.peserta, null), fasilitator: raw.fasilitator || '',
    hari: raw.hari === undefined || raw.hari === '' ? 2 : Number(raw.hari),
    jam: raw.jam || '09:00', targetMenit: Number(raw.targetMenit) || 90,
    urutanNotulis: mxRpJson_(raw.urutanNotulis, null), tersimpan: !!raw.peserta
  };
  if (!Array.isArray(set.peserta) || !set.fasilitator) {
    var awal = mxRpPesertaAwal_();
    if (!Array.isArray(set.peserta)) set.peserta = awal.peserta;
    if (!set.fasilitator) set.fasilitator = awal.fasilitator;
  }
  var ids = set.peserta.map(function (p) { return String(p.id); });
  if (!Array.isArray(set.urutanNotulis)) set.urutanNotulis = [];
  set.urutanNotulis = set.urutanNotulis.map(String).filter(function (id) { return ids.indexOf(id) >= 0; });
  ids.forEach(function (id) { if (set.urutanNotulis.indexOf(id) < 0) set.urutanNotulis.push(id); });
  return set;
}
function mxRpSimpanSetelan_(set, actor) {
  var tb = mxTabel_(mxSheet_('RapatPengaturan', MX_SETEL_HEAD));
  var nilai = { peserta: JSON.stringify(set.peserta), fasilitator: String(set.fasilitator || ''), hari: String(set.hari), jam: String(set.jam),
    targetMenit: String(set.targetMenit), urutanNotulis: JSON.stringify(set.urutanNotulis || []) };
  Object.keys(nilai).forEach(function (k) {
    var row = null;
    for (var i = 0; i < tb.rows.length; i++) if (String(tb.rows[i].Kunci).trim() === k) { row = tb.rows[i]; break; }
    var isi = { Kunci: k, Nilai: nilai[k], Diubah: nowStr(), Oleh: actor ? actor.nama : '' };
    if (row) mxTulis_(tb, row, isi); else mxTambah_(tb, isi);
  });
  try { CacheService.getScriptCache().remove('mx_rapat_peserta'); } catch (e) {}
}
// {userId: divisi} — dipakai cek akses di setiap permintaan, jadi disimpan di cache
function mxRpPesertaIds_() {
  var c = CacheService.getScriptCache(), hit = c.get('mx_rapat_peserta');
  if (hit) { try { return JSON.parse(hit); } catch (e) {} }
  var set = mxRpSetelan_(), m = {};
  set.peserta.forEach(function (p) { if (p && p.id) m[String(p.id)] = p.divisi || ''; });
  if (set.fasilitator) m[String(set.fasilitator)] = m[String(set.fasilitator)] || 'Fasilitator';
  c.put('mx_rapat_peserta', JSON.stringify(m), set.tersimpan ? 21600 : 600);
  return m;
}
function mxRpBoleh_(u) {
  return !!u && (u.role === 'Owner' || !!mxRpPesertaIds_()[String(u.id)] || !!(u.access && u.access.levels && u.access.levels.rapat === 'manage'));
}
function mxRpOrang_() {
  var rows = sheet('Users').getDataRange().getValues(), out = [];
  for (var i = 1; i < rows.length; i++) if (rows[i][0]) out.push({ id: String(rows[i][0]), nama: String(rows[i][1]), role: String(rows[i][4]), aktif: String(rows[i][5]).trim().toUpperCase() === 'TRUE' });
  return out;
}
function mxRpGiliranNotulis_(set, sesudahId) {
  var u = set.urutanNotulis;
  if (!u.length) return '';
  var i = u.indexOf(String(sesudahId || ''));
  return i < 0 ? u[0] : u[(i + 1) % u.length];
}

// ── Angka otomatis ──
// minggu: daftar Senin (naik). review: Senin minggu yang dibahas. hariIni: YYYY-MM-DD.
// perlu: {sumber: 1}. Hasil: {sumber: {Senin: angka|null}}; metrik potret hanya untuk minggu review.
function mxRpHitung_(minggu, review, hariIni, perlu) {
  var hasil = {}, ada = {}, cache = {};
  minggu.forEach(function (m) { ada[m] = 1; });
  function tb(nama) { if (!(nama in cache)) { var sh = sheet(nama); cache[nama] = sh ? mxTabel_(sh).rows : []; } return cache[nama]; }
  function kosong() { var o = {}; minggu.forEach(function (m) { o[m] = 0; }); return o; }
  function tambah(o, iso, n) { if (!iso) return; var s = mxRpSenin_(iso); if (ada[s]) o[s] += (n === undefined ? 1 : n); }
  function hitungAlir(kunci, fn) { if (!perlu[kunci]) return; var o = kosong(); fn(o); hasil[kunci] = o; }
  function potret(kunci, fn) { if (!perlu[kunci]) return; var o = {}; o[review] = fn(); hasil[kunci] = o; }

  hitungAlir('lead_masuk', function (o) { tb('Leads').forEach(function (l) { tambah(o, mxTglIso_(l.TanggalMasuk)); }); });
  hitungAlir('deal_baru', function (o) {
    tb('Leads').forEach(function (l) { if (String(l.StatusAkhir).trim() === 'Deal') tambah(o, mxTglIso_(l.TanggalClosing || l.TanggalMasukTahap)); });
  });
  hitungAlir('meeting_klien', function (o) {
    tb('Meetings').forEach(function (m) {
      if (String(m.Tipe).trim() !== 'Klien' || String(m.Status || '') === 'Batal' || /^\[CANCELLED\]/.test(String(m.Catatan || ''))) return;
      tambah(o, mxTglIso_(m.TanggalMeeting || m.Tanggal));
    });
  });
  hitungAlir('konten_tayang', function (o) { tb('ContentPlan').forEach(function (k) { if (String(k.StatusKonten).trim() === 'Posted') tambah(o, mxTglIso_(k.Tanggal)); }); });
  hitungAlir('kendala', function (o) {
    var sudah = {};
    tb('LaporanBuild').forEach(function (r) {
      if (!String(r.Kendala || '').trim()) return;
      var k = String(r.Laporan_ID || r.ID); if (sudah[k]) return; sudah[k] = 1;
      tambah(o, mxTglIso_(r.TanggalLaporan || r.Tanggal));
    });
  });
  hitungAlir('uang_masuk', function (o) {
    tb('Kwitansi').forEach(function (k) { if (String(k.Status || 'Aktif') !== 'Batal') tambah(o, mxTglIso_(k.TanggalBayar), mxNum_(k.Jumlah)); });
  });
  hitungAlir('invoice_terbit', function (o) {
    tb('Invoice').forEach(function (inv) { var st = mxStatusDok_(inv); if (st === 'Terbit' || st === 'Lama') tambah(o, mxTglIso_(inv.TanggalTerbit || inv.TanggalKirim), mxNum_(inv.Nominal)); });
  });
  hitungAlir('pengeluaran', function (o) { tb('Cashflow').forEach(function (c) { tambah(o, mxTglIso_(c.Tanggal), mxNum_(c.Keluar)); }); });

  // Proyek build yang sedang berjalan: aktif, layanan build, sudah pernah ada laporan lapangan
  if (perlu.laporan_harian || perlu.progres_fisik) {
    var lap = tb('LaporanBuild'), punyaLap = {};
    lap.forEach(function (r) { punyaLap[String(r.Project_ID)] = 1; });
    var proyek = tb('Projects').filter(function (p) {
      var st = String(p.StatusProyek || 'Aktif').trim(), lay = (String(p.TipeProyek || '') + '|' + String(p.TipeLayanan || '')).toLowerCase();
      return (st === '' || st === 'Aktif') && lay.indexOf('build') >= 0 && punyaLap[String(p.ID)];
    }).map(function (p) { return String(p.ID); });

    if (perlu.laporan_harian) {
      var o = {};
      minggu.forEach(function (m) {
        var hari = 0;
        for (var d = 0; d < 6; d++) if (mxRpTambahHari_(m, d) <= hariIni) hari++;      // Senin–Sabtu sampai hari ini
        if (!proyek.length || !hari) { o[m] = null; return; }
        var isi = 0;
        proyek.forEach(function (pid) {
          var tgl = {};
          lap.forEach(function (r) {
            if (String(r.Project_ID) !== pid) return;
            var t = mxTglIso_(r.TanggalLaporan || r.Tanggal);
            if (t && t >= m && t <= mxRpTambahHari_(m, 5) && t <= hariIni) tgl[t] = 1;
          });
          isi += Math.min(Object.keys(tgl).length, hari);
        });
        o[m] = Math.round(isi / (proyek.length * hari) * 100);
      });
      hasil.laporan_harian = o;
    }
    if (perlu.progres_fisik) {
      // Kenaikan per proyek = Σ bobot × (progres item tertinggi yang disetujui s/d akhir minggu − sebelum minggu) ÷ Σ bobot
      var rab = tb('RAB'), approved = lap.filter(function (r) { return String(r.StatusApproval) === 'Approved' && r.RAB_ID; });
      var o2 = {};
      minggu.forEach(function (m) {
        if (!proyek.length) { o2[m] = null; return; }
        var akhir = mxRpTambahHari_(m, 6), total = 0;
        proyek.forEach(function (pid) {
          var item = rab.filter(function (x) { return String(x.Project_ID) === pid; }), bobot = 0, naik = 0;
          item.forEach(function (it) {
            var b = mxNum_(it.Bobot), sebelum = 0, sesudah = 0;
            bobot += b;
            approved.forEach(function (r) {
              if (String(r.RAB_ID) !== String(it.ID)) return;
              var t = mxTglIso_(r.TanggalLaporan || r.Tanggal), v = mxNum_(r.ProgressItem);
              if (!t) return;
              if (t < m && v > sebelum) sebelum = v;
              if (t <= akhir && v > sesudah) sesudah = v;
            });
            naik += b * Math.max(0, sesudah - sebelum);
          });
          total += bobot > 0 ? naik / bobot : 0;
        });
        o2[m] = Math.round(total / proyek.length * 10) / 10;
      });
      hasil.progres_fisik = o2;
    }
  }

  potret('followup_telat', function () {
    return tb('Leads').filter(function (l) {
      var t = mxTglIso_(l.FollowUpBerikutnya);
      return !String(l.StatusAkhir || '').trim() && t && t < hariIni;
    }).length;
  });
  potret('tugas_desain_telat', function () {
    return tb('TaskAssign').filter(function (t) {
      var st = String(t.Status || '').trim(), s = mxTglIso_(t.TanggalSelesai);
      return st !== 'Selesai' && st !== 'Done' && st !== 'Paused' && s && s < hariIni;
    }).length;
  });
  potret('laporan_design_pending', function () {
    return tb('LaporanDesign').filter(function (l) { return (String(l.StatusApproval || '').trim() || 'Pending') === 'Pending'; }).length;
  });
  potret('laporan_build_pending', function () {
    var k = {};
    tb('LaporanBuild').forEach(function (l) { if ((String(l.StatusApproval || '').trim() || 'Pending') === 'Pending') k[String(l.Laporan_ID || l.ID)] = 1; });
    return Object.keys(k).length;
  });
  if (perlu.piutang || perlu.invoice_telat) {
    var kwi = tb('Kwitansi'), sisa = 0, telat = 0;
    tb('Invoice').forEach(function (inv) {
      var st = mxStatusDok_(inv);
      if (st !== 'Terbit' && st !== 'Lama') return;
      var b = mxBayarInvoice_(inv, kwi);
      if (b.sisa <= 0) return;
      sisa += b.sisa;
      var jt = mxTglIso_(inv.JatuhTempo);
      if (jt && jt < hariIni) telat++;
    });
    potret('piutang', function () { return sisa; });
    potret('invoice_telat', function () { return telat; });
  }
  return hasil;
}

// Kendala lapangan minggu review → saran isu
function mxRpKendalaMinggu_(review) {
  var sh = sheet('LaporanBuild');
  if (!sh) return [];
  var akhir = mxRpTambahHari_(review, 6), sudah = {}, out = [], nama = {};
  var pr = sheet('Projects');
  if (pr) mxTabel_(pr).rows.forEach(function (p) { nama[String(p.ID)] = String(p.NamaProyek || ''); });
  mxTabel_(sh).rows.forEach(function (r) {
    var ken = String(r.Kendala || '').trim(); if (!ken) return;
    var t = mxTglIso_(r.TanggalLaporan || r.Tanggal); if (!t || t < review || t > akhir) return;
    var k = String(r.Laporan_ID || r.ID); if (sudah[k]) return; sudah[k] = 1;
    out.push({ id: k, proyek: nama[String(r.Project_ID)] || String(r.Project_ID || ''), kendala: ken, tanggal: t });
  });
  return out.slice(-15);
}

// ── Baca ──
function mxRpUrutMetrik_(rows) {
  return rows.filter(function (m) { return String(m.Aktif).toUpperCase() !== 'FALSE'; }).sort(function (a, b) {
    var da = MX_RP_DIVISI.indexOf(String(a.Divisi)), db = MX_RP_DIVISI.indexOf(String(b.Divisi));
    if (da !== db) return (da < 0 ? 9 : da) - (db < 0 ? 9 : db);
    return mxNum_(a.Urutan) - mxNum_(b.Urutan);
  });
}
function mxRpRapatTeks_(r) {
  var o = mxObjTeks_(r);
  o.WaktuSegmen = mxRpJson_(o.WaktuSegmen, []);
  o.KabarBaik = mxRpJson_(o.KabarBaik, {});
  o.NilaiRapat = mxRpJson_(o.NilaiRapat, {});
  o.MingguReview = o.MingguReview || mxRpMingguReview_(o.Tanggal);
  return o;
}
function getRapatDaftar() {
  var tb = mxRpTabel_('RapatManager', MX_RP_HEAD), todo = mxRpTabel_('RapatTodo', MX_RP_TODO_HEAD).rows, isu = mxRpTabel_('RapatIsu', MX_RP_ISU_HEAD).rows;
  var nama = {}; mxRpOrang_().forEach(function (o) { nama[o.id] = o.nama; });
  var out = tb.rows.map(function (r) {
    var o = mxRpRapatTeks_(r), nilai = Object.keys(o.NilaiRapat).map(function (k) { return mxNum_(o.NilaiRapat[k]); }).filter(function (v) { return v > 0; });
    return {
      ID: o.ID, Tanggal: o.Tanggal, Jam: o.Jam, Status: o.Status, FasilitatorNama: nama[o.Fasilitator_ID] || '', NotulisNama: nama[o.Notulis_ID] || '',
      MulaiAt: o.MulaiAt, SelesaiAt: o.SelesaiAt, RataNilai: nilai.length ? Math.round(nilai.reduce(function (s, v) { return s + v; }, 0) / nilai.length * 10) / 10 : '',
      TodoBaru: todo.filter(function (t) { return String(t.Rapat_ID) === o.ID && String(t.Status) !== 'Batal'; }).length,
      IsuSelesai: isu.filter(function (x) { return String(x.Rapat_ID) === o.ID && String(x.Status) === 'Selesai'; }).length
    };
  }).sort(function (a, b) { return a.Tanggal < b.Tanggal ? 1 : a.Tanggal > b.Tanggal ? -1 : 0; });
  var set = mxRpSetelan_();
  return response({ status: 'ok', data: out, setelan: { hari: set.hari, jam: set.jam, targetMenit: set.targetMenit, tersimpan: set.tersimpan } });
}
function getRapat(p) {
  var tb = mxRpTabel_('RapatManager', MX_RP_HEAD);
  var r = p.id ? mxCari_(tb, p.id) : null;
  if (!r) {
    var aktif = tb.rows.filter(function (x) { return String(x.Status) !== 'Selesai'; }).sort(function (a, b) { return String(a.Tanggal) < String(b.Tanggal) ? -1 : 1; });
    r = aktif[0] || null;
  }
  if (!r) return response({ status: 'ok', data: null });
  var rapat = mxRpRapatTeks_(r), set = mxRpSetelan_(), orang = mxRpOrang_();
  var review = rapat.MingguReview, minggu = mxRpDaftarMinggu_(review, MX_RP_MINGGU), adaMinggu = {};
  minggu.forEach(function (m) { adaMinggu[m] = 1; });
  var metrik = mxRpUrutMetrik_(mxRpTabel_('RapatMetrik', MX_RP_METRIK_HEAD).rows).map(mxObjTeks_);
  var idMetrik = {}; metrik.forEach(function (m) { idMetrik[m.ID] = 1; });
  var nilai = mxRpTabel_('RapatNilai', MX_RP_NILAI_HEAD).rows.map(mxObjTeks_).filter(function (n) { return idMetrik[n.Metrik_ID] && adaMinggu[n.Minggu]; })
    .map(function (n) { return { Metrik_ID: n.Metrik_ID, Minggu: n.Minggu, Nilai: n.Nilai, Otomatis: n.Otomatis, DiisiOleh: n.DiisiOleh }; });
  var kuartal = mxRpKuartal_(rapat.Tanggal);
  var prioritas = mxRpTabel_('RapatPrioritas', MX_RP_PRIO_HEAD).rows.map(mxObjTeks_).filter(function (x) { return x.Kuartal === kuartal && x.Status !== 'Dihapus'; });
  var headline = mxRpTabel_('RapatHeadline', MX_RP_HL_HEAD).rows.map(mxObjTeks_).filter(function (x) { return x.Rapat_ID === rapat.ID && x.Status !== 'Dihapus'; });
  var isu = mxRpTabel_('RapatIsu', MX_RP_ISU_HEAD).rows.map(mxObjTeks_).filter(function (x) { return x.Status === 'Terbuka' || (x.Status === 'Selesai' && x.Rapat_ID === rapat.ID); });
  // Rapat sebelumnya (yang sudah selesai) → to-do yang dibahas di "Review to-do"
  var sebelum = tb.rows.map(mxRpRapatTeks_).filter(function (x) { return x.Status === 'Selesai' && x.ID !== rapat.ID && x.Tanggal <= rapat.Tanggal; })
    .sort(function (a, b) { return a.Tanggal < b.Tanggal ? 1 : -1; })[0] || null;
  var batasSelesai = sebelum ? Number(sebelum.SelesaiAt) || 0 : 0;
  var tanggalRapat = {}; tb.rows.forEach(function (x) { tanggalRapat[String(x.ID)] = String(x.Tanggal); });
  var todo = mxRpTabel_('RapatTodo', MX_RP_TODO_HEAD).rows.map(mxObjTeks_).filter(function (t) {
    if (t.Status === 'Batal') return false;
    if (t.Rapat_ID === rapat.ID) return true;
    if ((tanggalRapat[t.Rapat_ID] || '') > rapat.Tanggal) return false;
    if (sebelum && t.Rapat_ID === sebelum.ID) return true;          // semua to-do minggu lalu dibahas, selesai atau belum
    return t.Status === 'Terbuka' || (Number(t.SelesaiAt) || 0) >= batasSelesai;
  });
  return response({
    status: 'ok',
    data: {
      rapat: rapat, minggu: minggu, review: review, kuartal: kuartal,
      setelan: { peserta: set.peserta, fasilitator: set.fasilitator, hari: set.hari, jam: set.jam, targetMenit: set.targetMenit, urutanNotulis: set.urutanNotulis, tersimpan: set.tersimpan },
      orang: orang.filter(function (o) { return o.aktif; }).map(function (o) { return { id: o.id, nama: o.nama, role: o.role }; }),
      metrik: metrik, nilai: nilai, prioritas: prioritas, headline: headline, isu: isu, todo: todo,
      sebelum: sebelum ? { ID: sebelum.ID, Tanggal: sebelum.Tanggal } : null,
      berikut: (function () {
        var b = tb.rows.map(mxRpRapatTeks_).filter(function (x) { return x.Status !== 'Selesai' && x.ID !== rapat.ID; })
          .sort(function (a, b2) { return a.Tanggal < b2.Tanggal ? -1 : 1; })[0];
        return b ? { ID: b.ID, Tanggal: b.Tanggal, Notulis_ID: b.Notulis_ID } : null;
      })(),
      sumber: MX_RP_SUMBER
    }
  });
}
// Angka otomatis dipisah dari getRapat: perhitungannya membaca banyak sheet, sedangkan data rapat
// berubah terus selama rapat. Jadi simpan isu/to-do tidak membuat angka dihitung ulang.
function getRapatAngka(p) {
  var tb = mxRpTabel_('RapatManager', MX_RP_HEAD), r = mxCari_(tb, p.id);
  if (!r) return mxGagal_('Rapat tidak ditemukan');
  var rapat = mxRpRapatTeks_(r), review = rapat.MingguReview, minggu = mxRpDaftarMinggu_(review, MX_RP_MINGGU);
  var metrik = mxRpUrutMetrik_(mxRpTabel_('RapatMetrik', MX_RP_METRIK_HEAD).rows), perlu = {};
  var selesai = String(rapat.Status) === 'Selesai';
  metrik.forEach(function (m) {
    var s = String(m.Sumber), info = MX_RP_SUMBER[s];
    if (!info) return;
    if (info.jenis === 'potret' && selesai) return;     // rapat selesai → pakai angka yang dibekukan
    perlu[s] = 1;
  });
  var hitung = mxRpHitung_(minggu, review, mxToday_(), perlu), nilai = {};
  metrik.forEach(function (m) { var h = hitung[String(m.Sumber)]; if (h) nilai[String(m.ID)] = h; });
  return response({ status: 'ok', data: { minggu: minggu, review: review, nilai: nilai, kendala: selesai ? [] : mxRpKendalaMinggu_(review) } });
}
// To-do rapat milik orang yang login (untuk Dashboard). Isi rapat lain tidak ikut terkirim.
function getTodoSaya(u) {
  var sh = sheet('RapatTodo');
  if (!sh) return response({ status: 'ok', data: [] });
  var tanggal = {}, rp = sheet('RapatManager');
  if (rp) mxTabel_(rp).rows.forEach(function (x) { tanggal[String(x.ID)] = mxTglIso_(x.Tanggal); });
  var out = mxTabel_(sh).rows.map(mxObjTeks_).filter(function (t) { return t.PIC_ID === String(u.id) && t.Status === 'Terbuka'; })
    .map(function (t) { return { ID: t.ID, Deskripsi: t.Deskripsi, Tenggat: t.Tenggat, Rapat_ID: t.Rapat_ID, RapatTanggal: tanggal[t.Rapat_ID] || '' }; });
  return response({ status: 'ok', data: out });
}

// ── Tulis ──
// Pastikan pengaturan, metrik awal, dan satu rapat terjadwal sudah ada (aman dipanggil berulang).
function siapkanRapat(data) {
  return mxRpKunci_(function () {
    var set = mxRpSetelan_();
    if (!set.tersimpan) mxRpSimpanSetelan_(set, data.actor);
    var tbM = mxTabel_(mxSheet_('RapatMetrik', MX_RP_METRIK_HEAD));
    if (!tbM.rows.length) {
      mxRpTambahBanyak_(tbM, MX_RP_METRIK_AWAL.map(function (m, i) {
        return { ID: 'RMT-' + nowId() + '-' + i, Nama: m[0], Divisi: m[1], PIC_ID: '', Target: m[2], Arah: m[3], Satuan: m[4], Sumber: m[5],
          Urutan: String(i + 1), Aktif: 'TRUE', CreatedAt: nowStr(), Diubah: '' };
      }));
    }
    var tb = mxTabel_(mxSheet_('RapatManager', MX_RP_HEAD));
    var aktif = tb.rows.filter(function (x) { return String(x.Status) !== 'Selesai'; }).sort(function (a, b) { return String(a.Tanggal) < String(b.Tanggal) ? -1 : 1; });
    if (aktif.length) return response({ status: 'ok', id: String(aktif[0].ID), baru: false });
    var hariIni = mxToday_(), tgl = mxRpHariKe_(mxRpSenin_(hariIni), set.hari);
    if (tgl < hariIni) tgl = mxRpTambahHari_(tgl, 7);
    var terakhir = tb.rows.slice().sort(function (a, b) { return String(a.Tanggal) < String(b.Tanggal) ? 1 : -1; })[0];
    var r = mxRpBuat_(tb, tgl, set, terakhir ? String(terakhir.Notulis_ID) : '');
    return response({ status: 'ok', id: r.ID, baru: true });
  });
}
function mxRpBuat_(tb, tgl, set, notulisSebelum) {
  return mxTambah_(tb, {
    ID: mxRpId_('RPM'), Tanggal: tgl, Jam: set.jam, Status: 'Terjadwal', Fasilitator_ID: set.fasilitator,
    Notulis_ID: mxRpGiliranNotulis_(set, notulisSebelum), MulaiAt: '', SelesaiAt: '', SegmenAktif: '', WaktuSegmen: '[]',
    KabarBaik: '{}', NilaiRapat: '{}', PesanTim: '', Catatan: '', MingguReview: mxRpMingguReview_(tgl), CreatedAt: nowStr(), Diubah: ''
  });
}
function simpanRapatPengaturan(data) {
  var orang = {}; mxRpOrang_().forEach(function (o) { if (o.aktif) orang[o.id] = o; });
  var peserta = (Array.isArray(data.peserta) ? data.peserta : []).map(function (p) { return { id: String(p.id || ''), divisi: String(p.divisi || '') }; })
    .filter(function (p) { return p.id; });
  if (!peserta.length) return mxGagal_('Pilih minimal satu peserta');
  for (var i = 0; i < peserta.length; i++) {
    if (!orang[peserta[i].id]) return mxGagal_('Peserta tidak ditemukan atau nonaktif');
    if (MX_RP_DIVISI.indexOf(peserta[i].divisi) < 0) return mxGagal_('Divisi peserta harus Growth, Delivery, atau Engine');
  }
  var fas = String(data.fasilitator || '');
  if (!orang[fas]) return mxGagal_('Pilih fasilitator');
  var hari = Number(data.hari);
  if (!(hari >= 0 && hari <= 6)) return mxGagal_('Hari rapat tidak valid');
  var jam = String(data.jam || '09:00');
  if (!/^\d{2}:\d{2}$/.test(jam)) return mxGagal_('Jam rapat tidak valid');
  var lama = mxRpSetelan_();
  var set = { peserta: peserta, fasilitator: fas, hari: hari, jam: jam, targetMenit: Math.max(15, Number(data.targetMenit) || 90),
    urutanNotulis: (Array.isArray(data.urutanNotulis) ? data.urutanNotulis : peserta.map(function (p) { return p.id; })).map(String) };
  mxRpKunci_(function () { mxRpSimpanSetelan_(set, data.actor); });
  // Akses ikut berubah: lupakan cache user lama & baru, tandai jawaban getMyAccess usang
  lama.peserta.concat(peserta).concat([{ id: lama.fasilitator }, { id: fas }]).forEach(function (p) { if (p && p.id) mxForgetUser_(p.id); });
  mxNaikkanSheet_(['Users']);
  return response({ status: 'ok' });
}
function simpanMetrik(data) {
  var nama = String(data.nama || '').trim();
  if (!nama) return mxGagal_('Nama metrik wajib diisi');
  if (MX_RP_DIVISI.indexOf(String(data.divisi)) < 0) return mxGagal_('Pilih divisi');
  var sumber = String(data.sumber || 'manual');
  if (sumber !== 'manual' && !MX_RP_SUMBER[sumber]) return mxGagal_('Sumber angka tidak dikenal');
  var arah = ['>=', '<='].indexOf(String(data.arah)) >= 0 ? String(data.arah) : '>=';
  var satuan = ['angka', 'rupiah', 'persen'].indexOf(String(data.satuan)) >= 0 ? String(data.satuan) : 'angka';
  var target = String(data.target == null ? '' : data.target).trim();
  if (target !== '' && !/^-?\d+(\.\d+)?$/.test(target)) return mxGagal_('Target harus angka (kosongkan kalau tidak ada target)');
  return mxRpKunci_(function () {
    var tb = mxTabel_(mxSheet_('RapatMetrik', MX_RP_METRIK_HEAD));
    var isi = { Nama: nama, Divisi: String(data.divisi), PIC_ID: String(data.picId || ''), Target: target, Arah: arah, Satuan: satuan, Sumber: sumber, Diubah: nowStr() };
    if (data.urutan !== undefined && data.urutan !== '') isi.Urutan = String(mxNum_(data.urutan));
    if (data.id) {
      var r = mxCari_(tb, data.id);
      if (!r) return mxGagal_('Metrik tidak ditemukan');
      mxTulis_(tb, r, isi);
      return response({ status: 'ok', id: String(r.ID) });
    }
    isi.ID = mxRpId_('RMT'); isi.Aktif = 'TRUE'; isi.CreatedAt = nowStr();
    if (!isi.Urutan) isi.Urutan = String(tb.rows.length + 1);
    mxTambah_(tb, isi);
    return response({ status: 'ok', id: isi.ID });
  });
}
function hapusMetrik(data) {
  return mxRpKunci_(function () {
    var tb = mxTabel_(mxSheet_('RapatMetrik', MX_RP_METRIK_HEAD)), r = mxCari_(tb, data.id);
    if (!r) return mxGagal_('Metrik tidak ditemukan');
    mxTulis_(tb, r, { Aktif: 'FALSE', Diubah: nowStr() });        // riwayat angkanya tetap tersimpan
    return response({ status: 'ok' });
  });
}
function isiNilaiMetrik(data) {
  var minggu = mxIsoDate_(data.minggu);
  if (!minggu || mxRpSenin_(minggu) !== minggu) return mxGagal_('Minggu tidak valid');
  var nilai = String(data.nilai == null ? '' : data.nilai).trim();
  if (nilai !== '' && !/^-?\d+(\.\d+)?$/.test(nilai)) return mxGagal_('Isi dengan angka');
  return mxRpKunci_(function () {
    var m = mxCari_(mxRpTabel_('RapatMetrik', MX_RP_METRIK_HEAD), data.metrikId);
    if (!m) return mxGagal_('Metrik tidak ditemukan');
    if (String(m.Sumber) !== 'manual') return mxGagal_('Angka metrik ini diambil otomatis dari hub');
    var tb = mxTabel_(mxSheet_('RapatNilai', MX_RP_NILAI_HEAD)), r = null;
    for (var i = 0; i < tb.rows.length; i++) if (String(tb.rows[i].Metrik_ID) === String(data.metrikId) && mxTglIso_(tb.rows[i].Minggu) === minggu) { r = tb.rows[i]; break; }
    var isi = { Metrik_ID: String(data.metrikId), Minggu: minggu, Nilai: nilai, Otomatis: 'N', DiisiOleh: data.actor.nama, DiisiAt: nowStr() };
    if (r) mxTulis_(tb, r, isi); else { isi.ID = mxRpId_('RNL'); mxTambah_(tb, isi); }
    return response({ status: 'ok' });
  });
}
function mxRpAmbil_(id) {
  var tb = mxTabel_(mxSheet_('RapatManager', MX_RP_HEAD)), r = mxCari_(tb, id);
  return { tb: tb, r: r };
}
function ubahRapat(data) {
  return mxRpKunci_(function () {
    var x = mxRpAmbil_(data.id); if (!x.r) return mxGagal_('Rapat tidak ditemukan');
    if (String(x.r.Status) === 'Selesai') return mxGagal_('Rapat sudah selesai');
    var isi = { Diubah: nowStr() };
    if (data.tanggal !== undefined) {
      var t = mxIsoDate_(data.tanggal); if (!t) return mxGagal_('Tanggal tidak valid');
      if (String(x.r.Status) !== 'Terjadwal') return mxGagal_('Tanggal hanya bisa diganti sebelum rapat dimulai');
      isi.Tanggal = t; isi.MingguReview = mxRpMingguReview_(t);
    }
    if (data.jam !== undefined) { if (!/^\d{2}:\d{2}$/.test(String(data.jam))) return mxGagal_('Jam tidak valid'); isi.Jam = String(data.jam); }
    if (data.notulisId !== undefined) isi.Notulis_ID = String(data.notulisId);
    if (data.catatan !== undefined) isi.Catatan = String(data.catatan);
    mxTulis_(x.tb, x.r, isi);
    return response({ status: 'ok' });
  });
}
function mulaiRapat(data) {
  return mxRpKunci_(function () {
    var x = mxRpAmbil_(data.id); if (!x.r) return mxGagal_('Rapat tidak ditemukan');
    if (String(x.r.Status) === 'Selesai') return mxGagal_('Rapat sudah selesai');
    if (String(x.r.Status) === 'Berjalan') return response({ status: 'ok', mulaiAt: String(x.r.MulaiAt) });
    var t = String(Date.now());
    mxTulis_(x.tb, x.r, { Status: 'Berjalan', MulaiAt: t, SegmenAktif: '1', WaktuSegmen: JSON.stringify([[1, Number(t)]]), Diubah: nowStr() });
    return response({ status: 'ok', mulaiAt: t });
  });
}
function pindahSegmen(data) {
  var no = Number(data.segmen);
  if (!(no >= 1 && no <= 7)) return mxGagal_('Segmen tidak valid');
  return mxRpKunci_(function () {
    var x = mxRpAmbil_(data.id); if (!x.r) return mxGagal_('Rapat tidak ditemukan');
    if (String(x.r.Status) !== 'Berjalan') return mxGagal_('Rapat belum dimulai');
    if (Number(x.r.SegmenAktif) === no) return response({ status: 'ok' });
    var log = mxRpJson_(x.r.WaktuSegmen, []); log.push([no, Date.now()]);
    mxTulis_(x.tb, x.r, { SegmenAktif: String(no), WaktuSegmen: JSON.stringify(log), Diubah: nowStr() });
    return response({ status: 'ok' });
  });
}
// Kabar baik & nilai rapat per orang digabung (bukan ditimpa), jadi peserta bisa mengisi bersamaan
function simpanRapatTeks(data) {
  return mxRpKunci_(function () {
    var x = mxRpAmbil_(data.id); if (!x.r) return mxGagal_('Rapat tidak ditemukan');
    var isi = { Diubah: nowStr() };
    if (data.kabarBaik && typeof data.kabarBaik === 'object') {
      var kb = mxRpJson_(x.r.KabarBaik, {});
      Object.keys(data.kabarBaik).forEach(function (k) { kb[String(k)] = String(data.kabarBaik[k] || '').slice(0, 2000); });
      isi.KabarBaik = JSON.stringify(kb);
    }
    if (data.nilaiRapat && typeof data.nilaiRapat === 'object') {
      var nr = mxRpJson_(x.r.NilaiRapat, {});
      Object.keys(data.nilaiRapat).forEach(function (k) {
        var v = Math.round(mxNum_(data.nilaiRapat[k]));
        if (v >= 1 && v <= 10) nr[String(k)] = v; else delete nr[String(k)];
      });
      isi.NilaiRapat = JSON.stringify(nr);
    }
    if (data.pesanTim !== undefined) isi.PesanTim = String(data.pesanTim).slice(0, 5000);
    if (data.catatan !== undefined) isi.Catatan = String(data.catatan).slice(0, 5000);
    mxTulis_(x.tb, x.r, isi);
    return response({ status: 'ok' });
  });
}
function tutupRapat(data) {
  return mxRpKunci_(function () {
    var x = mxRpAmbil_(data.id); if (!x.r) return mxGagal_('Rapat tidak ditemukan');
    if (String(x.r.Status) === 'Selesai') return response({ status: 'ok' });
    var rapat = mxRpRapatTeks_(x.r), review = rapat.MingguReview, set = mxRpSetelan_();
    // 1) Bekukan angka otomatis minggu yang dibahas
    var metrik = mxRpUrutMetrik_(mxRpTabel_('RapatMetrik', MX_RP_METRIK_HEAD).rows), perlu = {};
    metrik.forEach(function (m) { if (MX_RP_SUMBER[String(m.Sumber)]) perlu[String(m.Sumber)] = 1; });
    var hitung = mxRpHitung_([review], review, mxToday_(), perlu);
    var tbN = mxTabel_(mxSheet_('RapatNilai', MX_RP_NILAI_HEAD)), baru = [];
    metrik.forEach(function (m) {
      var h = hitung[String(m.Sumber)]; if (!h || h[review] === undefined || h[review] === null) return;
      var isi = { Metrik_ID: String(m.ID), Minggu: review, Nilai: String(h[review]), Otomatis: 'Y', DiisiOleh: 'Otomatis', DiisiAt: nowStr() }, r = null;
      for (var i = 0; i < tbN.rows.length; i++) if (String(tbN.rows[i].Metrik_ID) === String(m.ID) && mxTglIso_(tbN.rows[i].Minggu) === review) { r = tbN.rows[i]; break; }
      if (r) mxTulis_(tbN, r, isi); else { isi.ID = mxRpId_('RNL'); baru.push(isi); }
    });
    mxRpTambahBanyak_(tbN, baru);
    // 2) Isu prioritas yang belum selesai kembali ke antrean untuk rapat berikutnya
    var shI = sheet('RapatIsu');
    if (shI) {
      var tbI = mxTabel_(shI);
      tbI.rows.forEach(function (i) { if (String(i.Status) === 'Terbuka' && String(i.Prioritas)) mxTulis_(tbI, i, { Prioritas: '' }); });
    }
    // 3) Tutup rapat & jadwalkan rapat berikutnya (hari default minggu depan, notulis giliran berikutnya)
    mxTulis_(x.tb, x.r, { Status: 'Selesai', SelesaiAt: String(Date.now()), Diubah: nowStr() });
    var berikut = x.tb.rows.filter(function (y) { return String(y.Status) !== 'Selesai'; })[0];
    if (!berikut) berikut = mxRpBuat_(x.tb, mxRpHariKe_(mxRpTambahHari_(mxRpSenin_(rapat.Tanggal), 7), set.hari), set, rapat.Notulis_ID);
    return response({ status: 'ok', berikut: String(berikut.ID) });
  });
}
function simpanPrioritas(data) {
  var judul = String(data.judul || '').trim();
  if (data.id === undefined && !judul) return mxGagal_('Judul prioritas wajib diisi');
  return mxRpKunci_(function () {
    var tb = mxTabel_(mxSheet_('RapatPrioritas', MX_RP_PRIO_HEAD)), isi = { Diubah: nowStr() };
    if (judul) isi.Judul = judul;
    if (data.picId !== undefined) isi.PIC_ID = String(data.picId);
    if (data.divisi !== undefined) isi.Divisi = String(data.divisi);
    if (data.catatan !== undefined) isi.Catatan = String(data.catatan);
    if (data.status !== undefined) {
      if (['On track', 'Off track', 'Selesai', 'Tidak tercapai', 'Dihapus'].indexOf(String(data.status)) < 0) return mxGagal_('Status tidak valid');
      isi.Status = String(data.status);
    }
    if (data.id) {
      var r = mxCari_(tb, data.id); if (!r) return mxGagal_('Prioritas tidak ditemukan');
      mxTulis_(tb, r, isi); return response({ status: 'ok', id: String(r.ID) });
    }
    if (!/^\d{4}-Q[1-4]$/.test(String(data.kuartal || ''))) return mxGagal_('Kuartal tidak valid');
    isi.ID = mxRpId_('RPR'); isi.Kuartal = String(data.kuartal); isi.Status = isi.Status || 'On track'; isi.CreatedAt = nowStr();
    mxTambah_(tb, isi);
    return response({ status: 'ok', id: isi.ID });
  });
}
function simpanHeadline(data) {
  return mxRpKunci_(function () {
    var tb = mxTabel_(mxSheet_('RapatHeadline', MX_RP_HL_HEAD));
    if (data.id) {
      var r = mxCari_(tb, data.id); if (!r) return mxGagal_('Headline tidak ditemukan');
      var isi = {};
      if (data.isi !== undefined) isi.Isi = String(data.isi).trim();
      if (data.divisi !== undefined) isi.Divisi = String(data.divisi);
      if (data.hapus) isi.Status = 'Dihapus';
      mxTulis_(tb, r, isi); return response({ status: 'ok', id: String(r.ID) });
    }
    var teks = String(data.isi || '').trim();
    if (!teks) return mxGagal_('Isi headline wajib diisi');
    if (!data.rapatId) return mxGagal_('Rapat tidak ditemukan');
    var baru = { ID: mxRpId_('RHL'), Rapat_ID: String(data.rapatId), Divisi: String(data.divisi || ''), Isi: teks, Oleh_ID: data.actor.id, Status: 'Aktif', CreatedAt: nowStr() };
    mxTambah_(tb, baru);
    return response({ status: 'ok', id: baru.ID });
  });
}
function simpanIsu(data) {
  return mxRpKunci_(function () {
    var tb = mxTabel_(mxSheet_('RapatIsu', MX_RP_ISU_HEAD));
    if (data.id) {
      var r = mxCari_(tb, data.id); if (!r) return mxGagal_('Isu tidak ditemukan');
      var isi = {};
      ['judul', 'detail', 'divisi', 'keputusan'].forEach(function (k) {
        if (data[k] !== undefined) isi[k.charAt(0).toUpperCase() + k.slice(1)] = String(data[k]);
      });
      if (isi.Judul !== undefined && !isi.Judul.trim()) return mxGagal_('Judul isu wajib diisi');
      if (data.prioritas !== undefined) {
        var pr = String(data.prioritas);
        if (['', '1', '2', '3'].indexOf(pr) < 0) return mxGagal_('Prioritas 1–3');
        if (pr) tb.rows.forEach(function (o) { if (o !== r && String(o.Status) === 'Terbuka' && String(o.Prioritas) === pr) mxTulis_(tb, o, { Prioritas: '' }); });
        isi.Prioritas = pr;
      }
      if (data.status !== undefined) {
        var st = String(data.status);
        if (['Terbuka', 'Selesai', 'Dihapus'].indexOf(st) < 0) return mxGagal_('Status tidak valid');
        isi.Status = st;
        if (st === 'Selesai') { isi.SelesaiAt = String(Date.now()); isi.Rapat_ID = String(data.rapatId || ''); isi.Prioritas = ''; }
        if (st === 'Terbuka') { isi.SelesaiAt = ''; isi.Rapat_ID = ''; }
      }
      mxTulis_(tb, r, isi); return response({ status: 'ok', id: String(r.ID) });
    }
    var judul = String(data.judul || '').trim();
    if (!judul) return mxGagal_('Judul isu wajib diisi');
    var sumber = String(data.sumber || 'manual');
    if (sumber !== 'manual') {
      for (var i = 0; i < tb.rows.length; i++) if (String(tb.rows[i].Sumber) === sumber && String(tb.rows[i].Status) === 'Terbuka') return response({ status: 'ok', id: String(tb.rows[i].ID), sudahAda: true });
    }
    var baru = { ID: mxRpId_('RIS'), Judul: judul, Detail: String(data.detail || ''), Divisi: String(data.divisi || ''), Dari_ID: data.actor.id, Sumber: sumber,
      Status: 'Terbuka', Prioritas: '', Keputusan: '', Rapat_ID: '', CreatedAt: nowStr(), SelesaiAt: '' };
    mxTambah_(tb, baru);
    return response({ status: 'ok', id: baru.ID });
  });
}
function simpanTodo(data) {
  return mxRpKunci_(function () {
    var tb = mxTabel_(mxSheet_('RapatTodo', MX_RP_TODO_HEAD));
    if (data.id) {
      var r = mxCari_(tb, data.id); if (!r) return mxGagal_('To-do tidak ditemukan');
      var isi = {};
      if (data.deskripsi !== undefined) { if (!String(data.deskripsi).trim()) return mxGagal_('Isi to-do wajib diisi'); isi.Deskripsi = String(data.deskripsi).trim(); }
      if (data.picId !== undefined) isi.PIC_ID = String(data.picId);
      if (data.tenggat !== undefined) { var tg = mxIsoDate_(data.tenggat); if (!tg) return mxGagal_('Tenggat tidak valid'); isi.Tenggat = tg; }
      mxTulis_(tb, r, isi); return response({ status: 'ok', id: String(r.ID) });
    }
    var desk = String(data.deskripsi || '').trim();
    if (!desk) return mxGagal_('Isi to-do wajib diisi');
    if (!data.picId) return mxGagal_('Pilih PIC');
    var x = mxCari_(mxRpTabel_('RapatManager', MX_RP_HEAD), data.rapatId);
    if (!x) return mxGagal_('Rapat tidak ditemukan');
    var tenggat = mxIsoDate_(data.tenggat) || mxRpTambahHari_(mxTglIso_(x.Tanggal), 7);
    var baru = { ID: mxRpId_('RTD'), Rapat_ID: String(data.rapatId), Isu_ID: String(data.isuId || ''), Deskripsi: desk, PIC_ID: String(data.picId),
      Tenggat: tenggat, Status: 'Terbuka', SelesaiAt: '', CreatedAt: nowStr(), CreatedBy: data.actor.id };
    mxTambah_(tb, baru);
    return response({ status: 'ok', id: baru.ID });
  });
}
// Peserta rapat boleh mengubah to-do siapa pun; orang lain hanya to-do miliknya (dari Dashboard)
function ubahStatusTodo(data) {
  var st = String(data.status || '');
  if (['Terbuka', 'Selesai', 'Batal'].indexOf(st) < 0) return mxGagal_('Status tidak valid');
  return mxRpKunci_(function () {
    var sh = sheet('RapatTodo'); if (!sh) return mxGagal_('To-do tidak ditemukan');
    var tb = mxTabel_(sh), r = mxCari_(tb, data.id);
    if (!r) return mxGagal_('To-do tidak ditemukan');
    if (!mxRpBoleh_(data.actor) && String(r.PIC_ID) !== String(data.actor.id)) return mxDenied_('FORBIDDEN');
    if (st === 'Batal' && !mxRpBoleh_(data.actor)) return mxDenied_('FORBIDDEN');
    mxTulis_(tb, r, { Status: st, SelesaiAt: st === 'Selesai' ? String(Date.now()) : '' });
    return response({ status: 'ok' });
  });
}
