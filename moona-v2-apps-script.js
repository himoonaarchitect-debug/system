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
    MX_LOG_RINGKAS = '';     // diisi aksi tertentu (mis. revisi laporan) untuk kolom Ringkasan Log Aktivitas
    var sebelumNotif = null; try { sebelumNotif = mxNotifSebelum_(action, data); } catch (eN) {}
    var res = dispatchPost(action, data);
    logActivity(u.id, u.role, action, data.id || '', 'ok', MX_LOG_RINGKAS || '');
    try { mxNotifSesudah_(action, data, u, res, sebelumNotif); } catch (eN2) { console.log('notifikasi gagal: ' + eN2); }   // pemberitahuan tidak boleh menggagalkan aksi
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
    if (action === 'crmLeadBaru') return crmLeadBaru(data);
    if (action === 'crmSimpanKlien') return crmSimpanKlien(data);
    if (action === 'crmTambahPeluang') return crmTambahPeluang(data);
    if (action === 'crmPindahTahap') return crmPindahTahap(data);
    if (action === 'crmTutupPeluang') return crmTutupPeluang(data);
    if (action === 'crmBukaLagi') return crmBukaLagi(data);
    if (action === 'crmUbahPeluang') return crmUbahPeluang(data);
    if (action === 'crmCatatAktivitas') return crmCatatAktivitas(data);
    if (action === 'crmHapusAktivitas') return crmHapusAktivitas(data);
    if (action === 'crmHapusPeluang') return crmHapusPeluang(data);
    if (action === 'crmHapusKlien') return crmHapusKlien(data);
    if (action === 'crmSimpanSetelan') return crmSimpanSetelan(data);
    // PROJECTS
    if (action === 'addProject') return addProject(data);
    if (action === 'updateProject') return updateProject(data);
    if (action === 'deleteProject') return deleteProject(data);
    if (action === 'restoreProject') return restoreProject(data);
    if (action === 'aturBagian') return aturBagian(data);
    if (action === 'aturGrup') return aturGrup(data);
    if (action === 'simpanAddendum') return simpanAddendum(data);
    if (action === 'cekAddendum') return cekAddendum(data);
    if (action === 'batalAddendum') return batalAddendum(data);
    if (action === 'pindahUang') return pindahUang(data);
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
    if (action === 'revisiLaporanBuild') return revisiLaporanBuild(data);
    if (action === 'revisiLaporanDesign') return revisiLaporanDesign(data);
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
    if (action === 'updateCashflow') return updateCashflow(data);
    if (action === 'addCashflowBatch') return addCashflowBatch(data);
    if (action === 'pecahCashflow') return pecahCashflow(data);
    if (action === 'simpanOpex') return simpanOpex(data);
    if (action === 'hapusOpex') return hapusOpex(data);
    if (action === 'simpanCoa') return simpanCoa(data);
    if (action === 'simpanRapProyek') return simpanRapProyek(data);
    if (action === 'simpanHargaJual') return simpanHargaJual(data);
    if (action === 'bacaNotifikasi') return bacaNotifikasi(data);
    if (action === 'daftarPush') return daftarPush(data);
    if (action === 'hapusPush') return hapusPush(data);
    if (action === 'tesNotifikasi') return tesNotifikasi(data);
    if (action === 'simpanPR') return simpanPR(data);
    if (action === 'accPO') return accPO(data);
    if (action === 'batalPR') return batalPR(data);
    if (action === 'kirimPenerimaan') return kirimPenerimaan(data);
    if (action === 'verifikasiPenerimaan') return verifikasiPenerimaan(data);
    if (action === 'buatFaktur') return buatFaktur(data);
    if (action === 'batalFaktur') return batalFaktur(data);
    if (action === 'buatMaker') return buatMaker(data);
    if (action === 'rilisPembayaran') return rilisPembayaran(data);
    if (action === 'batalPembayaran') return batalPembayaran(data);
    if (action === 'simpanPemasok') return simpanPemasok(data);
    if (action === 'simpanPengaturanPersetujuan') return simpanPengaturanPersetujuan(data);
    if (action === 'uploadBerkasPembelian') return uploadBerkasPembelian(data);
    if (action === 'simpanNotaKk') return simpanNotaKk(data);
    if (action === 'hapusNotaKk') return hapusNotaKk(data);
    if (action === 'kirimLpjKk') return kirimLpjKk(data);
    if (action === 'verifikasiNotaKk') return verifikasiNotaKk(data);
    if (action === 'buatDanaKk') return buatDanaKk(data);
    if (action === 'rilisDanaKk') return rilisDanaKk(data);
    if (action === 'batalDanaKk') return batalDanaKk(data);
    if (action === 'catatPengembalianKk') return catatPengembalianKk(data);
    if (action === 'simpanTagihanRutin') return simpanTagihanRutin(data);
    if (action === 'bayarTagihan') return bayarTagihan(data);
    if (action === 'simpanBiayaKantor') return simpanBiayaKantor(data);
    if (action === 'accBiayaKantor') return accBiayaKantor(data);
    if (action === 'makerBiayaKantor') return makerBiayaKantor(data);
    if (action === 'rilisBiayaKantor') return rilisBiayaKantor(data);
    if (action === 'batalBiayaKantor') return batalBiayaKantor(data);
    // BUKU BESAR & LAPORAN KEUANGAN (18 Des 2026)
    if (action === 'simpanPembagianKantong') return simpanPembagianKantong(data);
    if (action === 'batalPembagianKantong') return batalPembagianKantong(data);
    if (action === 'simpanPindahDana') return simpanPindahDana(data);
    if (action === 'batalPindahDana') return batalPindahDana(data);
    if (action === 'simpanJurnal') return simpanJurnal(data);
    if (action === 'batalJurnal') return batalJurnal(data);
    if (action === 'hitungSaldoAwal') return hitungSaldoAwal(data);
    if (action === 'simpanSaldoAwal') return simpanSaldoAwal(data);
    if (action === 'hapusSaldoAwal') return hapusSaldoAwal(data);
    if (action === 'kunciSaldoAwal') return kunciSaldoAwal(data);
    if (action === 'bukaKunciSaldoAwal') return bukaKunciSaldoAwal(data);
    if (action === 'simpanMulaiBuku') return simpanMulaiBuku(data);
    if (action === 'simpanPersenKantong') return simpanPersenKantong(data);
    if (action === 'deleteCashflow') return deleteCashflow(data);
    if (action === 'deleteInvoice') return deleteInvoice(data);
    if (action === 'simpanInvoice') return simpanInvoice(data);
    if (action === 'terbitkanInvoice') return terbitkanInvoice(data);
    if (action === 'batalInvoice') return batalInvoice(data);
    if (action === 'uploadBuktiBayar') return uploadBuktiBayar(data);
    if (action === 'catatPembayaran') return catatPembayaran(data);
    if (action === 'batalKwitansi') return batalKwitansi(data);
    if (action === 'ubahInvoiceTerbit') return ubahInvoiceTerbit(data);
    if (action === 'ubahKwitansi') return ubahKwitansi(data);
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
    if (action === 'pindahStatusKonten') return pindahStatusKonten(data);
    if (action === 'simpanLaporanLive') return simpanLaporanLive(data);
    if (action === 'hapusLaporanLive') return hapusLaporanLive(data);
    if (action === 'imporTikTok') return imporTikTok(data);
    if (action === 'simpanGoogleReview') return simpanGoogleReview(data);
    if (action === 'hapusGoogleReview') return hapusGoogleReview(data);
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
    if (action === 'balasChatKlien') return balasChatKlien(data);
    if (action === 'simpanDesainProyek') return simpanDesainProyek(data);
    if (action === 'catatRevisiDesain') return catatRevisiDesain(data);
    if (action === 'hapusRevisiDesain') return hapusRevisiDesain(data);
    if (action === 'simpanPaketDesain') return simpanPaketDesain(data);
    if (action === 'ubahProyekDesain') return ubahProyekDesain(data);
    if (action === 'hapusProyekDesain') return hapusProyekDesain(data);
    if (action === 'addTaskAssign') return addTaskAssign(data);
    if (action === 'updateTaskAssign') return updateTaskAssign(data);
    if (action === 'updateTaskStatus') return updateTaskStatus(data);
    if (action === 'pauseTaskAssign') return pauseTaskAssign(data);
    if (action === 'deleteTaskAssign') return deleteTaskAssign(data);

    if (action === 'addAsset') return addAsset(data);
    if (action === 'updateAsset') return updateAsset(data);
    if (action === 'pindahAsset') return pindahAsset(data);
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
    if (action === 'getNotifPush') return getNotifPush(e.parameter);   // service worker HP, dikenali dari alamat langganan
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
  if (action === 'getCrm') return getCrm();
  if (action === 'getCrmRingkas') return getCrmRingkas();
  if (action === 'getProjects') return getProjects();
  if (action === 'getProgresProyek') return getProgresProyek();
  if (action === 'getKesehatanProyek') return getKesehatanProyek();
  if (action === 'getStudio') return getStudio();
  if (action === 'getArsipProyek') return getArsipProyek();
  if (action === 'getAddendum') return getAddendum();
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
  if (action === 'getLaporanLive') return getLaporanLive();
  if (action === 'getClientFiles') return getClientFiles(e.parameter);
  if (action === 'getTaskAssign') return getTaskAssign(e.parameter);
  if (action === 'getAssets') return getAssets();
  if (action === 'getAssetAgenda') return getAssetAgenda();
  if (action === 'getAssetMutasi') return getAssetMutasi();
  if (action === 'getTikTok') return getTikTok();
  if (action === 'getGoogleReview') return getGoogleReview();
  if (action === 'getKeuanganProyek') return getKeuanganProyek();
  if (action === 'getOpex') return getOpex();
  if (action === 'getRap') return getRap(e.parameter);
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
  if (action === 'getNotifikasi') return getNotifikasi(e.parameter, u);
  if (action === 'getPembelian') return getPembelian(e.parameter, u);
  if (action === 'getBerkasPembelian') return getBerkasPembelian(e.parameter);
  if (action === 'getDokumenPembelian') return getDokumenPembelian(e.parameter, u);
  if (action === 'getBukuBesar') return getBukuBesar(e.parameter, u);
  if (action === 'getSaldoAwal') return getSaldoAwal(e.parameter, u);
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
  getClientAccess: 1, getSosmedMetrics: 1, getSOP: 1, getLaporanLive: 1, getClientFiles: 1, getTaskAssign: 1, getAssets: 1,
  getAssetAgenda: 1, getActivityRecap: 1, getAccessMap: 1, getAllUsers: 1, getPlaybooks: 1, getPlaybookDetail: 1,
  getRapatDaftar: 1, getRapat: 1, getRapatAngka: 1, getCrm: 1, getCrmRingkas: 1, getProgresProyek: 1, getKesehatanProyek: 1, getStudio: 1,
  getAssetMutasi: 1, getTikTok: 1, getGoogleReview: 1, getKeuanganProyek: 1, getOpex: 1, getRap: 1, getAddendum: 1,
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
var MX_VERSI = '2026-12-19 cetak-pengingat';

// Aksi → modul yang boleh memakainya. Baca = punya akses modul (Lihat/Kelola).
// Tulis = level Kelola. '*' = semua akun yang login. Owner selalu boleh.
var MX_PERM = {
  // baca
  getUsers: '*', getMyAccess: '*',
  getLeads: 'crm', getFollowUpLogs: 'crm', getCrm: 'crm', getCrmRingkas: 'crm',
  getProjects: 'projects,aset,client-portal,dashboard,finance,laporan-build,laporan-design,meetings',
  getProgresProyek: 'projects,client-portal,laporan-build,laporan-design', getArsipProyek: 'projects', getAddendum: 'projects,finance',
  getStudio: 'laporan-design,projects', simpanDesainProyek: 'laporan-design,projects', catatRevisiDesain: 'laporan-design,projects',
  hapusRevisiDesain: 'laporan-design,projects', simpanPaketDesain: 'laporan-design,projects',
  ubahProyekDesain: 'laporan-design,projects', hapusProyekDesain: 'laporan-design,projects',
  getRAB: 'projects,finance,laporan-build',
  getLaporanDesign: 'laporan-design,projects', getLaporanBuild: 'laporan-build,projects',
  getMeetings: 'meetings,crm,dashboard', getActionItems: 'meetings,dashboard',
  getInvoices: 'finance', getCashflows: 'finance,keuangan', getKesehatanProyek: 'finance',
  getKwitansi: 'finance', getPengaturanKeuangan: 'finance', getDokumenKeuangan: 'finance', getBuktiBayar: 'finance',
  getContentPlan: 'content,dashboard', getSosmedMetrics: 'content',
  getClientAccess: 'client-portal', getClientFiles: 'client-portal', getClientChat: 'client-portal',
  getKeuanganProyek: 'finance,keuangan', getOpex: 'keuangan', getRap: 'projects,finance,keuangan',
  getTikTok: 'content', getGoogleReview: 'content', getAssetMutasi: 'aset',
  getSOP: 'sop', getLaporanLive: 'content', getTaskAssign: 'projects,dashboard,laporan-design',
  getAssets: 'aset', getAssetAgenda: 'aset',
  getActivityLog: 'activity', getActivityRecap: 'activity',
  getAccessMap: 'usermgmt', getAllUsers: 'usermgmt',
  getPlaybooks: 'playbook', getPlaybookDetail: 'playbook',
  getRapatDaftar: 'rapat', getRapat: 'rapat', getRapatAngka: 'rapat', getTodoSaya: '*', getPembelian: 'pembelian', getBerkasPembelian: 'pembelian', simpanPR: 'pembelian', accPO: 'pembelian', batalPR: 'pembelian', kirimPenerimaan: 'pembelian', verifikasiPenerimaan: 'pembelian', buatFaktur: 'pembelian', batalFaktur: 'pembelian', buatMaker: 'pembelian', rilisPembayaran: 'pembelian', batalPembayaran: 'pembelian', simpanPemasok: 'pembelian', simpanPengaturanPersetujuan: 'pembelian', uploadBerkasPembelian: 'pembelian', simpanNotaKk: 'pembelian', hapusNotaKk: 'pembelian', kirimLpjKk: 'pembelian', verifikasiNotaKk: 'pembelian', buatDanaKk: 'pembelian', rilisDanaKk: 'pembelian', batalDanaKk: 'pembelian', catatPengembalianKk: 'pembelian', simpanTagihanRutin: 'pembelian', bayarTagihan: 'pembelian', simpanBiayaKantor: 'pembelian', accBiayaKantor: 'pembelian', makerBiayaKantor: 'pembelian', rilisBiayaKantor: 'pembelian', batalBiayaKantor: 'pembelian', getNotifikasi: '*', bacaNotifikasi: '*', daftarPush: '*', hapusPush: '*', tesNotifikasi: '*',
  // tulis
  addUser: 'usermgmt', updateUser: 'usermgmt', setUserActive: 'usermgmt', resetPassword: 'usermgmt',
  saveRoleAccess: 'usermgmt', deleteRole: 'usermgmt', saveUserAccess: 'usermgmt',
  addLead: 'crm', updateLead: 'crm', addFollowUpLog: 'crm',
  crmLeadBaru: 'crm', crmSimpanKlien: 'crm', crmTambahPeluang: 'crm', crmPindahTahap: 'crm', crmTutupPeluang: 'crm', crmBukaLagi: 'crm',
  crmUbahPeluang: 'crm', crmCatatAktivitas: 'crm', crmHapusAktivitas: 'crm', crmHapusPeluang: 'crm', crmHapusKlien: 'crm', crmSimpanSetelan: 'crm',
  addProject: 'projects', updateProject: 'projects', deleteProject: 'projects', restoreProject: 'projects',
  aturBagian: 'projects', aturGrup: 'projects', simpanAddendum: 'projects', cekAddendum: 'finance,projects', batalAddendum: 'projects', pindahUang: 'projects,finance',
  addRABItem: 'projects', addRABItemsBatch: 'projects', updateRABRealisasi: 'projects,laporan-build',
  updateRABItem: 'projects', deleteRABItem: 'projects', renameRABKelompok: 'projects', deleteRABKelompok: 'projects',
  addLaporanDesign: 'laporan-design', approvalLaporanDesign: 'laporan-design',
  addLaporanBuild: 'laporan-build', addLaporanBuildBatch: 'laporan-build', approvalLaporanBuild: 'laporan-build',
  approvalLaporanBuildBatch: 'laporan-build',
  revisiLaporanBuild: 'laporan-build,projects', revisiLaporanDesign: 'laporan-design,projects',
  uploadFoto: 'laporan-design,laporan-build',
  addMeeting: 'meetings,crm', deleteMeeting: 'meetings', updateMeeting: 'meetings',
  addActionItem: 'meetings', updateActionStatus: 'meetings',
  addInvoice: 'finance', updateInvoiceLunas: 'finance', addCashflow: 'finance,keuangan', updateCashflow: 'finance,keuangan', deleteCashflow: 'finance,keuangan', deleteInvoice: 'finance',
  addCashflowBatch: 'finance,keuangan', pecahCashflow: 'finance,keuangan', simpanOpex: 'keuangan', hapusOpex: 'keuangan', simpanCoa: 'finance,keuangan', simpanRapProyek: 'projects,finance', simpanHargaJual: 'projects',
  simpanInvoice: 'finance', terbitkanInvoice: 'finance', batalInvoice: 'finance', uploadBuktiBayar: 'finance',
  catatPembayaran: 'finance', batalKwitansi: 'finance', simpanPengaturanKeuangan: 'finance',
  ubahInvoiceTerbit: 'finance', ubahKwitansi: 'finance',
  addContentPlan: 'content', updateContentStatus: 'content', pindahStatusKonten: 'content', deleteContent: 'content',
  simpanLaporanLive: 'content', hapusLaporanLive: 'content', imporTikTok: 'content', simpanGoogleReview: 'content', hapusGoogleReview: 'content',
  addSosmedMetrics: 'content', updateSosmedMetric: 'content', deleteSosmedMetric: 'content',
  addClientFile: 'client-portal', generateClientToken: 'client-portal', revokeClientAccess: 'client-portal',
  activateClientAccess: 'client-portal', deleteClientAccess: 'client-portal', markChatRead: 'client-portal', balasChatKlien: 'client-portal',
  addSOP: 'sop', updateSOP: 'sop', approvalSOP: 'sop', deleteSOP: 'sop',
  addTaskAssign: 'projects', updateTaskAssign: 'projects', updateTaskStatus: 'projects,dashboard',
  pauseTaskAssign: 'projects', deleteTaskAssign: 'projects',
  addAsset: 'aset', updateAsset: 'aset', pindahAsset: 'aset', deleteAsset: 'aset', addAgenda: 'aset', updateAgenda: 'aset', deleteAgenda: 'aset',
  // Rapat Manager: modul 'rapat' hanya terbuka untuk Owner & peserta (lihat getAccessForUser)
  siapkanRapat: 'rapat', simpanRapatPengaturan: 'rapat', simpanMetrik: 'rapat', hapusMetrik: 'rapat', isiNilaiMetrik: 'rapat',
  ubahRapat: 'rapat', mulaiRapat: 'rapat', pindahSegmen: 'rapat', simpanRapatTeks: 'rapat', tutupRapat: 'rapat',
  simpanPrioritas: 'rapat', simpanHeadline: 'rapat', simpanIsu: 'rapat', simpanTodo: 'rapat', ubahStatusTodo: '*'
};
// Aksi persetujuan: hanya role tertentu (Owner selalu boleh). [] = hanya Owner.
var MX_ROLE_ONLY = {
  approvalLaporanDesign: ['StudioHead'],
  simpanDesainProyek: ['StudioHead', 'OperasionalManager'], simpanPaketDesain: ['StudioHead'],
  // Ubah & hapus (arsip) kartu proyek dari Studio desain: Head of Studio & Manajer Operasional (15 Des 2026)
  ubahProyekDesain: ['StudioHead', 'OperasionalManager'], hapusProyekDesain: ['StudioHead', 'OperasionalManager'],
  approvalLaporanBuild: ['OperasionalManager'],
  approvalLaporanBuildBatch: ['OperasionalManager'],
  // Revisi laporan design & lapangan yang sudah diputuskan (15 Des 2026): Manajer Operasional (dan Owner)
  revisiLaporanBuild: ['OperasionalManager'], revisiLaporanDesign: ['OperasionalManager'],
  approvalSOP: [],
  deleteSOP: [],
  // Rekening tujuan transfer & pembatalan dokumen keuangan: hanya Finance (dan Owner)
  simpanPengaturanKeuangan: ['Finance'],
  batalInvoice: ['Finance'],
  batalKwitansi: ['Finance'],
  // Ubah tanggal & keterangan invoice / kwitansi yang sudah bernomor (17 Des 2026): role Finance (Owner selalu boleh)
  ubahInvoiceTerbit: ['Finance'], ubahKwitansi: ['Finance'],
  // Opex & daftar akun: hanya Finance (dan Owner). RAP (harga pokok) tidak untuk semua yang bisa membuka proyek.
  simpanOpex: ['Finance'], hapusOpex: ['Finance'], simpanCoa: ['Finance'],
  getRap: ['OperasionalManager', 'Finance', 'Estimator'], simpanRapProyek: ['OperasionalManager', 'Finance', 'Estimator'], simpanHargaJual: ['OperasionalManager', 'Estimator'], simpanPengaturanPersetujuan: ['Owner'],
  // Peserta, jadwal & daftar metrik Rapat Manager: hanya Owner
  simpanRapatPengaturan: [], simpanMetrik: [], hapusMetrik: [],
  // Pemegang peluang default CRM: hanya Owner
  crmSimpanSetelan: [],
  // Hapus proyek (pindah ke Arsip) & memulihkannya: hanya Manajer Operasional (dan Owner)
  deleteProject: ['OperasionalManager'], restoreProject: ['OperasionalManager'], getArsipProyek: ['OperasionalManager'],
  // Struktur proyek (15 Des 2026): susunan induk/bagian/grup & catat addendum oleh Manajer Operasional; cek addendum oleh Finance.
  // Membuat induk vs bagian dibedakan di addProject (MX_PERAN_INDUK / MX_PERAN_BAGIAN).
  aturBagian: ['OperasionalManager'], aturGrup: ['OperasionalManager'], simpanAddendum: ['OperasionalManager'],
  batalAddendum: ['OperasionalManager'], cekAddendum: ['Finance'],
  // Pindah uang & biaya kartu dobel ke kartu yang dipertahankan
  pindahUang: ['OperasionalManager', 'Finance']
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

// ── CRM LAMA (arsip) ──
// Sejak CRM per layanan aktif (sheet Peluang berisi data), Leads & FollowUpLog jadi arsip: masih bisa dibaca,
// tapi tidak bisa ditulis lagi, supaya tidak ada lead yang tercecer di sheet lama (mis. dari halaman lama yang masih terbuka).
function crmLamaTerkunci_() {
  return crmBaru_() ? response({ status: 'error', code: 'CRM_PINDAH', message: 'CRM sudah pindah ke versi per layanan. Muat ulang halaman CRM.' }) : null;
}
function addLead(data) {
  var kunci = crmLamaTerkunci_(); if (kunci) return kunci;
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
  var kunci = crmLamaTerkunci_(); if (kunci) return kunci;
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
  var kunci = crmLamaTerkunci_(); if (kunci) return kunci;
  const id = 'FU-' + nowId();
  sheet('FollowUpLog').appendRow([id, data.leadId, data.catatan, nowStr(), data.pic || '']);
  if (data.followupNext) updateCol('Leads', data.leadId, 'FollowUpBerikutnya', data.followupNext);
  return response({ status: 'ok', id });
}

function getFollowUpLogs() {
  return response({ status: 'ok', data: norm(sheet('FollowUpLog').getDataRange().getValues()) });
}

// ════════════════════════════════════════════════════
// CRM PER LAYANAN (Tahap A, Des 2026)
// ════════════════════════════════════════════════════
// Model: Klien (satu orang, kunci = nomor WA) → Peluang per jalur layanan → riwayat tahap → aktivitas.
// Satu klien bisa punya beberapa peluang (desain eksterior → build eksterior → interior), sumber lead ikut ke semuanya.
// Tahap mengikuti Peta Sistem Interior v2.2 & Eksterior v0.2: Fase 1 Akuisisi + bagian jual di Fase 2.
// Pengerjaan proyek (desain setelah kontrak, eksekusi, handover) bukan tahap CRM lagi — tempatnya di modul Proyek.
var CRM_SH = { klien: 'Klien', peluang: 'Peluang', riwayat: 'PeluangRiwayat', aktivitas: 'Aktivitas', setelan: 'CrmPengaturan' };
var CRM_HEAD = {
  klien: ['ID', 'Nama', 'NoWA', 'Kota', 'Alamat', 'Sumber', 'KodeAtribusi', 'Kebutuhan', 'BudgetKoridor', 'Catatan',
    'TanggalMasuk', 'Pemegang_ID', 'LeadLama', 'DibuatOleh', 'CreatedAt', 'Diubah'],
  peluang: ['ID', 'Klien_ID', 'Jalur', 'Tahap', 'TahapSejak', 'Status', 'Nilai', 'Paket', 'LuasM2', 'DesainKe', 'DesainDari',
    'CostCheck', 'Alasan', 'TanggalTutup', 'Induk_ID', 'Proyek_ID', 'FollowUp', 'AksiBerikutnya', 'Pemegang_ID', 'TanggalMasuk',
    'ResponPertama', 'Catatan', 'LeadLama', 'DibuatOleh', 'CreatedAt', 'Diubah', 'NilaiDesain'],
  riwayat: ['ID', 'Peluang_ID', 'Klien_ID', 'Dari', 'Ke', 'Status', 'Waktu', 'Oleh', 'Sumber', 'Catatan'],
  aktivitas: ['ID', 'Klien_ID', 'Peluang_ID', 'Jenis', 'Catatan', 'Waktu', 'Oleh', 'Oleh_ID', 'Sumber', 'CreatedAt']
};
var CRM_JALUR = {
  'Interior': ['Lead & konsultasi', 'Biaya survey dibayar', 'Survey & brief', 'Penawaran desain', 'Desain bertahap', 'Penawaran & nego'],
  'Eksterior desain': ['Lead & konsultasi', 'Biaya survey dibayar', 'Survey, brief & budget', 'Penawaran desain'],
  'Eksterior build': ['Menunggu desain', 'Penawaran build'],
  'Belum dipilah': ['Lead & konsultasi']
};
var CRM_STATUS_TUTUP = ['Menang', 'Kalah', 'Design-only', 'Ditunda'];
var CRM_JENIS_AKT = ['Follow-up', 'Telepon', 'Konsultasi', 'Meeting', 'Survey', 'Catatan'];
// Alasan kalah menurut tahap tempat klien berhenti ("Lainnya" selalu bisa dipilih di halaman)
var CRM_ALASAN = {
  'Lead & konsultasi': ['Tidak ada respons', 'Hanya tanya harga', 'Budget belum cocok', 'Belum siap / masih lama', 'Di luar area layanan', 'Pilih jasa lain'],
  'Biaya survey dibayar': ['Batal survey', 'Budget belum cocok', 'Pilih jasa lain', 'Tidak ada respons'],
  'Survey & brief': ['Budget tidak sesuai hasil survey', 'Brief tidak disepakati', 'Pilih jasa lain', 'Tidak ada respons'],
  'Survey, brief & budget': ['Budget tidak sesuai hasil survey', 'Brief tidak disepakati', 'Pilih jasa lain', 'Tidak ada respons'],
  'Desain bertahap': ['Mundur setelah desain final', 'RAB di atas budget', 'Pilih kontraktor lain', 'Tidak ada respons'],
  'Penawaran & nego': ['Harga tidak sepakat', 'Pilih kontraktor lain', 'Proyek ditunda klien', 'Tidak ada respons'],
  'Penawaran desain': ['Harga desain', 'Pilih jasa lain', 'Belum siap bangun', 'Tidak ada respons'],
  'Menunggu desain': ['Desain berhenti di tengah', 'Tidak ada respons'],
  'Penawaran build': ['Harga build tidak sepakat', 'Tidak ada respons']
};
// Design-only = klien berhenti di DED + 3D (exit sukses, bukan kalah)
var CRM_ALASAN_DESIGN_ONLY = ['Bangun dengan kontraktor sendiri', 'Dana belum siap', 'Bangun bertahap nanti', 'Memang hanya butuh desain'];

// ── Utilitas ──
var CRM_UBAH = null;          // baris yang berubah dalam satu aksi → dikirim balik, halaman tidak perlu memuat ulang semua data
function crmMulai_() { CRM_UBAH = { klien: [], peluang: [], riwayat: [], aktivitas: [], hapus: { klien: [], peluang: [], riwayat: [], aktivitas: [] } }; }
function crmCatatUbah_(jenis, row) {
  if (!CRM_UBAH) return;
  var o = mxObjTeks_(row), arr = CRM_UBAH[jenis];
  for (var i = 0; i < arr.length; i++) if (arr[i].ID === o.ID) { arr[i] = o; return; }
  arr.push(o);
}
function crmSelesai_(extra) {
  var o = { status: 'ok', ubah: CRM_UBAH || {} };
  for (var k in (extra || {})) o[k] = extra[k];
  CRM_UBAH = null;
  return response(o);
}
function crmGagal_(m, extra) { CRM_UBAH = null; var o = { status: 'error', message: m }; for (var k in (extra || {})) o[k] = extra[k]; return response(o); }
function crmTb_(kunci) { return mxTabel_(mxSheet_(CRM_SH[kunci], CRM_HEAD[kunci])); }
function crmTbBaca_(kunci) { var sh = sheet(CRM_SH[kunci]); return sh ? mxTabel_(sh).rows : []; }   // tidak membuat sheet
function crmBaru_() { var sh = sheet(CRM_SH.peluang); return !!sh && sh.getLastRow() > 1; }
function crmTambah_(jenis, tb, obj) { mxTambah_(tb, obj); crmCatatUbah_(jenis, obj); return obj; }
function crmTulis_(jenis, tb, row, obj) { mxTulis_(tb, row, obj); crmCatatUbah_(jenis, row); return row; }
function crmSekarang_() { return Utilities.formatDate(new Date(), 'Asia/Jakarta', 'yyyy-MM-dd HH:mm'); }
function crmPad_(n) { return ('000' + n).slice(-Math.max(4, String(n).length)); }
function crmIdBaru_(tb, awalan) {
  var maks = 0, re = new RegExp('^' + awalan + '-(\\d+)$');
  tb.rows.forEach(function (r) { var m = re.exec(String(r.ID)); if (m && +m[1] > maks) maks = +m[1]; });
  return awalan + '-' + crmPad_(maks + 1);
}
// Nomor WA → 08xxxxxxxx (kunci unik klien); '' kalau bukan nomor HP Indonesia yang masuk akal.
// Sheets sering membuang angka 0 di depan (812… → 0812…).
function crmWa_(v) {
  var d = String(v == null ? '' : v).replace(/\D/g, '');
  if (d.indexOf('62') === 0) d = '0' + d.slice(2);
  else if (d.indexOf('8') === 0) d = '0' + d;
  return /^08\d{7,11}$/.test(d) ? d : '';
}
// Waktu dari sel mana pun (Date, "2026-03-12", "12/3/2026, 10.15.00", "Thu Mar 12 2026 …") → "yyyy-MM-dd HH:mm" WIB,
// atau "yyyy-MM-dd" kalau jamnya tidak diketahui (00:00).
function crmWaktuDari_(v) {
  if (v === null || v === undefined || v === '') return '';
  var d = null;
  if (Object.prototype.toString.call(v) === '[object Date]') d = v;
  else {
    var s = String(v).trim(), m;
    if (!s) return '';
    m = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/);
    if (m && !/[zZ]|[+-]\d{2}:?\d{2}$/.test(s)) return m[1] + '-' + m[2] + '-' + m[3] + (m[4] && (m[4] + m[5]) !== '0000' ? ' ' + m[4] + ':' + m[5] : '');
    m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[,\s]+(\d{1,2})[\.:](\d{2}))?/);
    if (m) {
      var jam = m[4] ? ('0' + m[4]).slice(-2) + ':' + m[5] : '';
      return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2) + (jam && jam !== '00:00' ? ' ' + jam : '');
    }
    d = new Date(s);
  }
  if (!d || isNaN(d.getTime())) return '';
  var w = new Date(d.getTime() + 7 * 3600000);
  var tgl = w.getUTCFullYear() + '-' + ('0' + (w.getUTCMonth() + 1)).slice(-2) + '-' + ('0' + w.getUTCDate()).slice(-2);
  var hm = ('0' + w.getUTCHours()).slice(-2) + ':' + ('0' + w.getUTCMinutes()).slice(-2);
  return hm === '00:00' ? tgl : tgl + ' ' + hm;
}
// Isian datetime-local / date dari halaman → "yyyy-MM-dd HH:mm" / "yyyy-MM-dd"
function crmWaktuInput_(v, dflt) {
  var m = /^(\d{4}-\d{2}-\d{2})(?:[T ](\d{2}):(\d{2}))?/.exec(String(v == null ? '' : v).trim());
  return m ? m[1] + (m[2] ? ' ' + m[2] + ':' + m[3] : '') : dflt;
}
function crmTgl_(v) { var t = crmWaktuInput_(v, ''); return t ? t.slice(0, 10) : ''; }
function crmAngka_(v) { var s = String(v == null ? '' : v).trim(); if (s === '') return ''; var n = mxNum_(s); return isFinite(n) ? n : ''; }
function crmTeks_(v, maks) { return String(v == null ? '' : v).replace(/\s+$/g, '').replace(/^\s+/g, '').slice(0, maks || 500); }
function crmMenit_(s) {
  var m = /^(\d{4})-(\d{2})-(\d{2})(?: (\d{2}):(\d{2}))?/.exec(String(s || ''));
  return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0)) / 60000 : null;
}
function crmPunyaJam_(s) { return /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(String(s || '')); }
// Nama untuk mencocokkan klien ↔ proyek: buang keterangan sesudah "/" atau "(" dan sapaan (Pak, Bu, Mr., Mrs., …)
function crmNamaKunci_(s) {
  return String(s || '').split(/[\/(]/)[0].toLowerCase()
    .replace(/\b(bapak|bpk|pak|ibu|bu|bunda|mbak|mba|mas|kak|mr|mrs|ms|miss|mister|tuan|nyonya|ny|dr|drg|ir|h|hj|sdr|sdri)\b\.?/g, ' ')
    .replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
}
function crmBolehHapus_(actor, row) { return !!actor && (actor.role === 'Owner' || String(row.DibuatOleh) === String(actor.id)); }

// Pengaturan CRM. Pemegang peluang default = manager Growth di Rapat Manager (Account Manager), bisa diganti Owner.
function crmSetelan_() {
  var sh = sheet(CRM_SH.setelan), o = {};
  if (sh) mxTabel_(sh).rows.forEach(function (r) { var k = String(r.Kunci || '').trim(); if (k) o[k] = String(r.Nilai == null ? '' : r.Nilai); });
  if (!o.pemegang) {
    try {
      var g = mxRpSetelan_().peserta.filter(function (p) { return p.divisi === 'Growth'; })[0];
      if (g && g.id) o.pemegang = String(g.id);
    } catch (e) {}
    if (!o.pemegang) {
      var rows = sheet('Users').getDataRange().getValues();
      for (var i = 1; i < rows.length; i++) if (String(rows[i][5]).trim().toUpperCase() === 'TRUE' && /\bdarma\b/i.test(String(rows[i][1]))) { o.pemegang = String(rows[i][0]); break; }
    }
    o.pemegangOtomatis = '1';
  }
  return o;
}

function crmRiwayat_(tbR, p, dari, ke, status, actor, sumber, catatan, waktu) {
  return crmTambah_('riwayat', tbR, { ID: mxRpId_('RWY'), Peluang_ID: p.ID, Klien_ID: p.Klien_ID, Dari: dari || '', Ke: ke || '', Status: status || '',
    Waktu: waktu || crmSekarang_(), Oleh: actor ? actor.nama : 'Sistem', Sumber: sumber || 'manual', Catatan: crmTeks_(catatan, 300) });
}
function crmPeluangBaru_(tbP, tbR, isi, actor, sumber, catatan) {
  var now = crmSekarang_(), jalur = isi.Jalur, tahap = isi.Tahap || CRM_JALUR[jalur][0], masuk = isi.TanggalMasuk || now;
  var p = crmTambah_('peluang', tbP, {
    ID: crmIdBaru_(tbP, 'PLG'), Klien_ID: isi.Klien_ID, Jalur: jalur, Tahap: tahap, TahapSejak: masuk, Status: 'Terbuka',
    Nilai: isi.Nilai === undefined ? '' : isi.Nilai, Paket: isi.Paket || '', LuasM2: isi.LuasM2 === undefined ? '' : isi.LuasM2,
    DesainKe: '', DesainDari: '', CostCheck: '', Alasan: '', TanggalTutup: '', Induk_ID: isi.Induk_ID || '', Proyek_ID: '',
    FollowUp: isi.FollowUp || '', AksiBerikutnya: isi.AksiBerikutnya || '', Pemegang_ID: isi.Pemegang_ID || '',
    TanggalMasuk: masuk, ResponPertama: isi.ResponPertama || '', Catatan: isi.Catatan || '', LeadLama: '',
    DibuatOleh: actor ? actor.id : 'sistem', CreatedAt: now, Diubah: now
  });
  crmRiwayat_(tbR, p, '', tahap, 'Terbuka', actor, sumber || 'manual', catatan || '', masuk);
  return p;
}

// ── Baca ──
function getCrm() {
  var teks = function (rows) { return rows.map(mxObjTeks_); }, proyek = [];
  var pr = sheet('Projects'), prRows = pr ? mxTabel_(pr).rows : [], kmC = mxIndukMap_(prRows);
  prRows.forEach(function (p) {
    if (!String(p.ID || '').trim() || kmC.induk[String(p.ID).trim()] !== String(p.ID).trim()) return;   // bagian tidak ditautkan ke CRM
    proyek.push({ ID: String(p.ID), NamaProyek: String(p.NamaProyek || ''), NamaKlien: String(p.NamaKlien || ''), TipeProyek: String(p.TipeProyek || ''),
      TipeLayanan: String(p.TipeLayanan || ''), StatusProyek: String(p.StatusProyek || ''), TanggalMulai: mxTglIso_(p.TanggalMulai) });
  });
  return response({ status: 'ok', data: {
    baru: crmBaru_(), hariIni: mxToday_(),
    klien: teks(crmTbBaca_('klien')), peluang: teks(crmTbBaca_('peluang')), riwayat: teks(crmTbBaca_('riwayat')), aktivitas: teks(crmTbBaca_('aktivitas')),
    orang: mxRpOrang_().map(function (o) { return { id: o.id, nama: o.nama, role: o.role, aktif: o.aktif }; }),
    proyek: proyek, setelan: crmSetelan_(),
    jalur: CRM_JALUR, alasan: CRM_ALASAN, alasanDesignOnly: CRM_ALASAN_DESIGN_ONLY, jenisAktivitas: CRM_JENIS_AKT
  } });
}
// Ringkas untuk Dashboard: peluang terbuka + follow-up jatuh tempo (hari ini & terlambat)
function getCrmRingkas() {
  var hariIni = mxToday_(), out = { baru: crmBaru_(), aktif: 0, fuJumlah: 0, fuTelat: 0, fu: [] };
  if (out.baru) {
    var nama = {}, orang = {};
    crmTbBaca_('klien').forEach(function (k) { nama[String(k.ID)] = String(k.Nama || ''); });
    mxRpOrang_().forEach(function (o) { orang[o.id] = o.nama; });
    crmTbBaca_('peluang').forEach(function (p) {
      var st = String(p.Status || 'Terbuka');
      if (st === 'Terbuka') out.aktif++;
      if (st !== 'Terbuka' && st !== 'Ditunda') return;
      var t = mxTglIso_(p.FollowUp);
      if (!t || t > hariIni) return;
      out.fuJumlah++; if (t < hariIni) out.fuTelat++;
      out.fu.push({ Klien_ID: String(p.Klien_ID), Peluang_ID: String(p.ID), Nama: nama[String(p.Klien_ID)] || '', Jalur: String(p.Jalur), Tahap: String(p.Tahap),
        Status: st, FollowUp: t, Pemegang: orang[String(p.Pemegang_ID)] || '' });
    });
  } else {
    var sh = sheet('Leads');
    (sh ? mxTabel_(sh).rows : []).forEach(function (l) {
      if (String(l.StatusAkhir || '').trim()) return;
      out.aktif++;
      var t = mxTglIso_(l.FollowUpBerikutnya);
      if (!t || t > hariIni) return;
      out.fuJumlah++; if (t < hariIni) out.fuTelat++;
      out.fu.push({ Klien_ID: '', Peluang_ID: '', Nama: String(l.Nama || ''), Jalur: String(l.TipeLayanan || ''), Tahap: String(l.TahapPipeline || ''), Status: 'Terbuka', FollowUp: t, Pemegang: '' });
    });
  }
  out.fu.sort(function (a, b) { return a.FollowUp < b.FollowUp ? -1 : a.FollowUp > b.FollowUp ? 1 : 0; });
  out.fu = out.fu.slice(0, 8);
  return response({ status: 'ok', data: out });
}

// ── Tulis ──
var CRM_KLIEN_KOLOM = { nama: 'Nama', kota: 'Kota', alamat: 'Alamat', sumber: 'Sumber', kodeAtribusi: 'KodeAtribusi', kebutuhan: 'Kebutuhan',
  budget: 'BudgetKoridor', catatan: 'Catatan', pemegang: 'Pemegang_ID' };
function crmCekWa_(tbK, wa, kecualiId) {
  return tbK.rows.filter(function (r) { return String(r.ID) !== String(kecualiId || '') && crmWa_(r.NoWA) === wa; })[0] || null;
}
// Lead baru: klien baru (atau klien lama dengan peluang baru) + peluang di tahap pertama jalurnya
function crmLeadBaru(data) {
  var nama = crmTeks_(data.nama, 120), jalur = String(data.jalur || 'Belum dipilah');
  if (!nama && !data.klienId) return mxGagal_('Nama klien wajib diisi');
  if (!CRM_JALUR[jalur] || jalur === 'Eksterior build') return mxGagal_('Pilih layanan: Interior, Eksterior desain, atau belum tahu');
  var wa = crmWa_(data.wa);
  if (String(data.wa || '').trim() && !wa) return mxGagal_('Nomor WhatsApp tidak valid (contoh 0812 3456 7890)');
  return mxRpKunci_(function () {
    crmMulai_();
    var tbK = crmTb_('klien'), tbP = crmTb_('peluang'), tbR = crmTb_('riwayat'), tbA = crmTb_('aktivitas');
    var actor = data.actor, now = crmSekarang_(), set = crmSetelan_(), k = null;
    var masuk = crmWaktuInput_(data.tanggalMasuk, now);
    if (data.klienId) {
      k = mxCari_(tbK, data.klienId);
      if (!k) return crmGagal_('Klien tidak ditemukan');
    } else if (wa && !data.tetapBaru) {
      var sama = crmCekWa_(tbK, wa);
      if (sama) return crmGagal_('Nomor ini sudah terdaftar atas nama ' + sama.Nama, { code: 'DUPLIKAT', klien: { ID: String(sama.ID), Nama: String(sama.Nama) } });
    }
    var pemegang = String(data.pemegang || (k && k.Pemegang_ID) || set.pemegang || '');
    if (!k) {
      k = crmTambah_('klien', tbK, { ID: crmIdBaru_(tbK, 'KLN'), Nama: nama, NoWA: wa, Kota: crmTeks_(data.kota, 60), Alamat: crmTeks_(data.alamat, 200),
        Sumber: crmTeks_(data.sumber, 40), KodeAtribusi: crmTeks_(data.kodeAtribusi, 40), Kebutuhan: crmTeks_(data.kebutuhan, 160),
        BudgetKoridor: crmTeks_(data.budget, 60), Catatan: '', TanggalMasuk: masuk, Pemegang_ID: pemegang, LeadLama: '',
        DibuatOleh: actor.id, CreatedAt: now, Diubah: now });
    }
    var respon = data.sudahRespon ? crmWaktuInput_(data.responPertama, now) : '';
    var p = crmPeluangBaru_(tbP, tbR, { Klien_ID: k.ID, Jalur: jalur, Nilai: crmAngka_(data.nilai), Paket: crmTeks_(data.paket, 30),
      LuasM2: crmAngka_(data.luas), FollowUp: crmTgl_(data.followUp), AksiBerikutnya: crmTeks_(data.aksiBerikutnya, 200), Pemegang_ID: pemegang,
      TanggalMasuk: masuk, ResponPertama: respon }, actor, 'manual', 'Lead masuk' + (k.Sumber ? ' · ' + k.Sumber : ''));
    var cat = crmTeks_(data.catatan, 2000);
    if (cat) crmTambah_('aktivitas', tbA, { ID: mxRpId_('AKT'), Klien_ID: k.ID, Peluang_ID: p.ID, Jenis: 'Konsultasi', Catatan: cat,
      Waktu: respon || masuk, Oleh: actor.nama, Oleh_ID: actor.id, Sumber: 'manual', CreatedAt: now });
    return crmSelesai_({ klienId: String(k.ID), peluangId: String(p.ID) });
  });
}
function crmSimpanKlien(data) {
  return mxRpKunci_(function () {
    crmMulai_();
    var tbK = crmTb_('klien'), k = mxCari_(tbK, data.id);
    if (!k) return crmGagal_('Klien tidak ditemukan');
    var ubah = {};
    Object.keys(CRM_KLIEN_KOLOM).forEach(function (key) { if (data[key] !== undefined && data[key] !== null) ubah[CRM_KLIEN_KOLOM[key]] = crmTeks_(data[key], key === 'catatan' ? 2000 : 200); });
    if (ubah.Nama !== undefined && !ubah.Nama) return crmGagal_('Nama klien wajib diisi');
    if (data.wa !== undefined) {
      var wa = crmWa_(data.wa);
      if (String(data.wa || '').trim() && !wa) return crmGagal_('Nomor WhatsApp tidak valid (contoh 0812 3456 7890)');
      var sama = wa && !data.tetapBaru ? crmCekWa_(tbK, wa, k.ID) : null;
      if (sama) return crmGagal_('Nomor ini sudah dipakai klien ' + sama.Nama, { code: 'DUPLIKAT', klien: { ID: String(sama.ID), Nama: String(sama.Nama) } });
      ubah.NoWA = wa;
    }
    if (!Object.keys(ubah).length) return crmGagal_('Tidak ada yang diubah');
    var pemegangLama = String(k.Pemegang_ID || '');
    ubah.Diubah = crmSekarang_();
    crmTulis_('klien', tbK, k, ubah);
    // pemegang klien berganti → peluang yang masih berjalan ikut pindah
    if (ubah.Pemegang_ID !== undefined && ubah.Pemegang_ID !== pemegangLama) {
      var tbP = crmTb_('peluang');
      tbP.rows.forEach(function (p) {
        var st = String(p.Status || 'Terbuka');
        if (String(p.Klien_ID) === String(k.ID) && (st === 'Terbuka' || st === 'Ditunda')) crmTulis_('peluang', tbP, p, { Pemegang_ID: ubah.Pemegang_ID, Diubah: ubah.Diubah });
      });
    }
    return crmSelesai_();
  });
}
function crmTambahPeluang(data) {
  var jalur = String(data.jalur || '');
  if (!CRM_JALUR[jalur]) return mxGagal_('Pilih jalur layanan');
  return mxRpKunci_(function () {
    crmMulai_();
    var tbK = crmTb_('klien'), k = mxCari_(tbK, data.klienId);
    if (!k) return crmGagal_('Klien tidak ditemukan');
    var tahap = String(data.tahap || CRM_JALUR[jalur][0]);
    if (CRM_JALUR[jalur].indexOf(tahap) < 0) return crmGagal_('Tahap tidak dikenal untuk jalur ' + jalur);
    var tbP = crmTb_('peluang'), tbR = crmTb_('riwayat'), now = crmSekarang_();
    var induk = data.indukId ? mxCari_(tbP, data.indukId) : null;
    var p = crmPeluangBaru_(tbP, tbR, { Klien_ID: k.ID, Jalur: jalur, Tahap: tahap, Nilai: crmAngka_(data.nilai), Paket: crmTeks_(data.paket, 30),
      LuasM2: crmAngka_(data.luas), FollowUp: crmTgl_(data.followUp), AksiBerikutnya: crmTeks_(data.aksiBerikutnya, 200),
      Pemegang_ID: String(data.pemegang || k.Pemegang_ID || crmSetelan_().pemegang || ''), TanggalMasuk: crmWaktuInput_(data.tanggalMasuk, now),
      Induk_ID: induk ? induk.ID : '', Catatan: crmTeks_(data.catatan, 2000) }, data.actor, 'manual', 'Peluang baru untuk klien lama');
    return crmSelesai_({ peluangId: String(p.ID) });
  });
}
// Pindah tahap (atau catat kemajuan di tahap yang sama: tahap desain n dari N, cost-check)
function crmPindahTahap(data) {
  return mxRpKunci_(function () {
    crmMulai_();
    var tbP = crmTb_('peluang'), tbR = crmTb_('riwayat'), p = mxCari_(tbP, data.id);
    if (!p) return crmGagal_('Peluang tidak ditemukan');
    var st = String(p.Status || 'Terbuka'), daftar = CRM_JALUR[String(p.Jalur)] || [], dari = String(p.Tahap), tahap = String(data.tahap || dari);
    if (st !== 'Terbuka' && st !== 'Ditunda') return crmGagal_('Peluang ini sudah ditutup (' + st + '). Buka lagi dulu.');
    if (daftar.indexOf(tahap) < 0) return crmGagal_('Tahap "' + tahap + '" tidak ada di jalur ' + p.Jalur);
    var now = crmSekarang_(), ubah = {}, cat = [];
    if (tahap !== dari) { ubah.Tahap = tahap; ubah.TahapSejak = now; }
    if (st === 'Ditunda') { ubah.Status = 'Terbuka'; ubah.Alasan = ''; ubah.TanggalTutup = ''; cat.push('Dilanjutkan dari ditunda'); }
    var n = function (k) { return data[k] === undefined || data[k] === null ? undefined : crmAngka_(data[k]); };
    var dKe = n('desainKe'), dDari = n('desainDari'), cc = n('costCheck'), nilai = n('nilai'), luas = n('luas'), nd = n('nilaiDesain');
    if (dKe !== undefined && String(dKe) !== String(p.DesainKe)) ubah.DesainKe = dKe;
    if (dDari !== undefined && String(dDari) !== String(p.DesainDari)) ubah.DesainDari = dDari;
    if (cc !== undefined && String(cc) !== String(p.CostCheck)) ubah.CostCheck = cc;
    if (nilai !== undefined && String(nilai) !== String(p.Nilai)) ubah.Nilai = nilai;
    if (nd !== undefined && String(nd) !== String(p.NilaiDesain || '')) ubah.NilaiDesain = nd;
    if (luas !== undefined && String(luas) !== String(p.LuasM2)) ubah.LuasM2 = luas;
    if (data.paket !== undefined && crmTeks_(data.paket, 30) !== String(p.Paket || '')) ubah.Paket = crmTeks_(data.paket, 30);
    if (data.followUp !== undefined) ubah.FollowUp = crmTgl_(data.followUp);
    if (data.aksiBerikutnya !== undefined) ubah.AksiBerikutnya = crmTeks_(data.aksiBerikutnya, 200);
    var ke = ubah.DesainKe !== undefined ? ubah.DesainKe : p.DesainKe, dr = ubah.DesainDari !== undefined ? ubah.DesainDari : p.DesainDari;
    if (ubah.DesainKe !== undefined || ubah.DesainDari !== undefined) if (ke !== '') cat.push('Tahap desain ' + ke + (dr !== '' && dr !== undefined ? ' dari ' + dr : '') + ' disetujui');
    if (ubah.CostCheck !== undefined && ubah.CostCheck !== '') cat.push('cost-check ' + (ubah.CostCheck > 0 ? '+' : '') + ubah.CostCheck + '%');
    if (ubah.Nilai !== undefined && ubah.Nilai !== '') cat.push('nilai ' + mxRpTeks_(ubah.Nilai));
    if (ubah.NilaiDesain !== undefined && ubah.NilaiDesain !== '') cat.push('penawaran desain ' + mxRpTeks_(ubah.NilaiDesain));
    var catatan = crmTeks_(data.catatan, 300); if (catatan) cat.push(catatan);
    if (!Object.keys(ubah).length && !catatan) return crmGagal_('Tidak ada yang diubah');
    ubah.Diubah = now;
    crmTulis_('peluang', tbP, p, ubah);
    if (tahap !== dari || cat.length) crmRiwayat_(tbR, p, dari, tahap, 'Terbuka', data.actor, 'manual', cat.join(' · '));
    return crmSelesai_();
  });
}
// Tutup peluang: Menang / Kalah / Design-only (build eksterior) / Ditunda (wajib tanggal follow-up)
function crmTutupPeluang(data) {
  var status = String(data.status || '');
  if (CRM_STATUS_TUTUP.indexOf(status) < 0) return mxGagal_('Status tidak valid');
  return mxRpKunci_(function () {
    crmMulai_();
    var tbP = crmTb_('peluang'), tbR = crmTb_('riwayat'), p = mxCari_(tbP, data.id);
    if (!p) return crmGagal_('Peluang tidak ditemukan');
    var jalur = String(p.Jalur), st = String(p.Status || 'Terbuka');
    if (st !== 'Terbuka' && st !== 'Ditunda') return crmGagal_('Peluang ini sudah ditutup (' + st + ')');
    if (status === 'Design-only' && jalur !== 'Eksterior build') return crmGagal_('Design-only hanya untuk peluang build eksterior');
    var alasan = crmTeks_(data.alasan, 200), fu = crmTgl_(data.followUp), now = crmSekarang_(), waktu = crmWaktuInput_(data.tanggal, now);
    if ((status === 'Kalah' || status === 'Design-only') && !alasan) return crmGagal_('Pilih alasannya');
    if (status === 'Ditunda' && !fu) return crmGagal_('Isi tanggal untuk menghubungi lagi');
    var ubah = { Status: status, Alasan: alasan, TanggalTutup: waktu, FollowUp: status === 'Ditunda' ? fu : '', Diubah: now };
    if (status !== 'Ditunda') ubah.AksiBerikutnya = '';
    if (data.nilai !== undefined && String(data.nilai).trim() !== '') ubah.Nilai = crmAngka_(data.nilai);
    if (data.proyekId !== undefined) ubah.Proyek_ID = String(data.proyekId || '');
    crmTulis_('peluang', tbP, p, ubah);
    crmRiwayat_(tbR, p, String(p.Tahap), String(p.Tahap), status, data.actor, 'manual', [alasan, crmTeks_(data.catatan, 200)].filter(function (x) { return x; }).join(' · '), waktu);
    var build = null;
    // Desain eksterior menang (DP desain cair) → peluang build dibuat otomatis untuk AM
    if (status === 'Menang' && jalur === 'Eksterior desain') {
      var ada = tbP.rows.filter(function (r) { return String(r.Induk_ID) === String(p.ID); })[0];
      if (!ada) build = crmPeluangBaru_(tbP, tbR, { Klien_ID: p.Klien_ID, Jalur: 'Eksterior build', Induk_ID: p.ID, Pemegang_ID: String(p.Pemegang_ID || ''),
        Paket: String(p.Paket || ''), LuasM2: p.LuasM2, TanggalMasuk: waktu }, data.actor, 'sistem', 'Dibuat otomatis: desain eksterior menang');
    }
    return crmSelesai_({ buildId: build ? String(build.ID) : '' });
  });
}
function crmBukaLagi(data) {
  return mxRpKunci_(function () {
    crmMulai_();
    var tbP = crmTb_('peluang'), tbR = crmTb_('riwayat'), p = mxCari_(tbP, data.id);
    if (!p) return crmGagal_('Peluang tidak ditemukan');
    var st = String(p.Status || 'Terbuka');
    if (st === 'Terbuka') return crmGagal_('Peluang ini masih terbuka');
    var daftar = CRM_JALUR[String(p.Jalur)] || [], dari = String(p.Tahap), tahap = String(data.tahap || dari);
    if (daftar.indexOf(tahap) < 0) tahap = daftar.indexOf(dari) >= 0 ? dari : daftar[0];
    var now = crmSekarang_();
    crmTulis_('peluang', tbP, p, { Status: 'Terbuka', Alasan: '', TanggalTutup: '', Tahap: tahap, TahapSejak: tahap !== dari ? now : p.TahapSejak,
      FollowUp: crmTgl_(data.followUp), Diubah: now });
    crmRiwayat_(tbR, p, dari, tahap, 'Terbuka', data.actor, 'manual', 'Dibuka lagi (sebelumnya ' + st + ')' + (data.catatan ? ' · ' + crmTeks_(data.catatan, 200) : ''));
    return crmSelesai_();
  });
}
var CRM_PELUANG_KOLOM = { nilai: 'Nilai', paket: 'Paket', luas: 'LuasM2', desainKe: 'DesainKe', desainDari: 'DesainDari', costCheck: 'CostCheck',
  followUp: 'FollowUp', aksiBerikutnya: 'AksiBerikutnya', pemegang: 'Pemegang_ID', proyekId: 'Proyek_ID', catatan: 'Catatan',
  responPertama: 'ResponPertama', tanggalMasuk: 'TanggalMasuk', alasan: 'Alasan', nilaiDesain: 'NilaiDesain' };
function crmUbahPeluang(data) {
  return mxRpKunci_(function () {
    crmMulai_();
    var tbP = crmTb_('peluang'), tbR = crmTb_('riwayat'), p = mxCari_(tbP, data.id);
    if (!p) return crmGagal_('Peluang tidak ditemukan');
    var ubah = {}, cat = [], dari = String(p.Tahap);
    Object.keys(CRM_PELUANG_KOLOM).forEach(function (k) {
      if (data[k] === undefined || data[k] === null) return;
      var v = data[k];
      if (/^(nilai|nilaiDesain|luas|desainKe|desainDari|costCheck)$/.test(k)) v = crmAngka_(v);
      else if (k === 'followUp') v = crmTgl_(v);
      else if (k === 'responPertama' || k === 'tanggalMasuk') v = crmWaktuInput_(v, '');
      else v = crmTeks_(v, k === 'catatan' ? 2000 : 200);
      if (String(v) !== String(p[CRM_PELUANG_KOLOM[k]] == null ? '' : p[CRM_PELUANG_KOLOM[k]])) ubah[CRM_PELUANG_KOLOM[k]] = v;
    });
    if (ubah.TanggalMasuk === '') return crmGagal_('Tanggal masuk tidak valid');
    if (data.jalur !== undefined && String(data.jalur) !== String(p.Jalur)) {
      var jl = String(data.jalur);
      if (!CRM_JALUR[jl] || jl === 'Eksterior build' || String(p.Jalur) === 'Eksterior build') return crmGagal_('Jalur build eksterior tidak bisa ditukar');
      ubah.Jalur = jl;
      if (CRM_JALUR[jl].indexOf(dari) < 0) { ubah.Tahap = CRM_JALUR[jl][0]; ubah.TahapSejak = crmSekarang_(); }
      cat.push('Jalur: ' + p.Jalur + ' → ' + jl);
    }
    if (!Object.keys(ubah).length) return crmGagal_('Tidak ada yang diubah');
    ubah.Diubah = crmSekarang_();
    crmTulis_('peluang', tbP, p, ubah);
    if (cat.length) crmRiwayat_(tbR, p, dari, String(p.Tahap), String(p.Status || 'Terbuka'), data.actor, 'manual', cat.join(' · '));
    return crmSelesai_();
  });
}
function crmCatatAktivitas(data) {
  var jenis = String(data.jenis || 'Follow-up'), catatan = crmTeks_(data.catatan, 2000);
  if (CRM_JENIS_AKT.indexOf(jenis) < 0) return mxGagal_('Jenis aktivitas tidak dikenal');
  if (!catatan) return mxGagal_('Isi catatannya dulu');
  return mxRpKunci_(function () {
    crmMulai_();
    var tbK = crmTb_('klien'), k = mxCari_(tbK, data.klienId);
    if (!k) return crmGagal_('Klien tidak ditemukan');
    var tbP = null, p = null, now = crmSekarang_(), waktu = crmWaktuInput_(data.waktu, now);
    if (data.peluangId) {
      tbP = crmTb_('peluang'); p = mxCari_(tbP, data.peluangId);
      if (!p || String(p.Klien_ID) !== String(k.ID)) return crmGagal_('Peluang tidak ditemukan');
    }
    crmTambah_('aktivitas', crmTb_('aktivitas'), { ID: mxRpId_('AKT'), Klien_ID: k.ID, Peluang_ID: p ? p.ID : '', Jenis: jenis, Catatan: catatan,
      Waktu: waktu, Oleh: data.actor.nama, Oleh_ID: data.actor.id, Sumber: 'manual', CreatedAt: now });
    if (p) {
      var ubah = {};
      if (data.followUp !== undefined) ubah.FollowUp = crmTgl_(data.followUp);
      if (data.aksiBerikutnya !== undefined) ubah.AksiBerikutnya = crmTeks_(data.aksiBerikutnya, 200);
      // lead baru (dicatat dengan jam): kontak pertama sesudah lead masuk = respons pertama
      if (!String(p.ResponPertama || '').trim() && !String(p.LeadLama || '').trim() && crmPunyaJam_(p.TanggalMasuk) && jenis !== 'Catatan') ubah.ResponPertama = waktu;
      if (Object.keys(ubah).length) { ubah.Diubah = now; crmTulis_('peluang', tbP, p, ubah); }
    }
    return crmSelesai_();
  });
}
function crmHapusAktivitas(data) {
  return mxRpKunci_(function () {
    crmMulai_();
    var tbA = crmTb_('aktivitas'), a = mxCari_(tbA, data.id);
    if (!a) return crmGagal_('Catatan tidak ditemukan');
    if (data.actor.role !== 'Owner' && String(a.Oleh_ID) !== String(data.actor.id)) return crmGagal_('Hanya pembuat catatan atau Owner yang bisa menghapus');
    tbA.sh.deleteRow(a._row);
    CRM_UBAH.hapus.aktivitas.push(String(a.ID));
    return crmSelesai_();
  });
}
function crmHapusBaris_(jenis, tb, cocok) {
  var kena = tb.rows.filter(cocok);
  kena.map(function (r) { return r._row; }).sort(function (a, b) { return b - a; }).forEach(function (n) { tb.sh.deleteRow(n); });
  kena.forEach(function (r) { CRM_UBAH.hapus[jenis].push(String(r.ID)); });
  return kena.length;
}
// Hapus peluang yang salah input. Riwayatnya ikut terhapus; catatan aktivitas tetap di klien.
function crmHapusPeluang(data) {
  return mxRpKunci_(function () {
    crmMulai_();
    var tbP = crmTb_('peluang'), p = mxCari_(tbP, data.id);
    if (!p) return crmGagal_('Peluang tidak ditemukan');
    if (!crmBolehHapus_(data.actor, p)) return crmGagal_('Hanya Owner atau yang membuat peluang ini yang bisa menghapus');
    if (tbP.rows.some(function (r) { return String(r.Induk_ID) === String(p.ID); })) return crmGagal_('Hapus dulu peluang build yang dibuat dari peluang ini');
    var tbA = crmTb_('aktivitas');
    tbA.rows.forEach(function (a) { if (String(a.Peluang_ID) === String(p.ID)) crmTulis_('aktivitas', tbA, a, { Peluang_ID: '' }); });
    crmHapusBaris_('riwayat', crmTb_('riwayat'), function (r) { return String(r.Peluang_ID) === String(p.ID); });
    tbP.sh.deleteRow(p._row);
    CRM_UBAH.hapus.peluang.push(String(p.ID));
    return crmSelesai_();
  });
}
// Hapus klien yang salah input (duplikat / tes) beserta peluang, riwayat, dan catatannya
function crmHapusKlien(data) {
  return mxRpKunci_(function () {
    crmMulai_();
    var tbK = crmTb_('klien'), k = mxCari_(tbK, data.id);
    if (!k) return crmGagal_('Klien tidak ditemukan');
    if (!crmBolehHapus_(data.actor, k)) return crmGagal_('Hanya Owner atau yang membuat klien ini yang bisa menghapus');
    var tbP = crmTb_('peluang'), punya = tbP.rows.filter(function (r) { return String(r.Klien_ID) === String(k.ID); });
    if (data.actor.role !== 'Owner' && punya.some(function (r) { return String(r.Status) === 'Menang'; })) return crmGagal_('Klien dengan peluang menang hanya bisa dihapus Owner');
    var milik = function (r) { return String(r.Klien_ID) === String(k.ID); };
    crmHapusBaris_('riwayat', crmTb_('riwayat'), milik);
    crmHapusBaris_('aktivitas', crmTb_('aktivitas'), milik);
    crmHapusBaris_('peluang', tbP, milik);
    tbK.sh.deleteRow(k._row);
    CRM_UBAH.hapus.klien.push(String(k.ID));
    return crmSelesai_();
  });
}
// Pengaturan CRM (Owner): pemegang peluang default
function crmSimpanSetelan(data) {
  var id = String(data.pemegang || '');
  var ok = mxRpOrang_().filter(function (o) { return o.id === id && o.aktif; })[0];
  if (!ok) return mxGagal_('Pilih akun yang aktif');
  var tb = mxTabel_(mxSheet_(CRM_SH.setelan, MX_SETEL_HEAD)), row = null;
  for (var i = 0; i < tb.rows.length; i++) if (String(tb.rows[i].Kunci).trim() === 'pemegang') { row = tb.rows[i]; break; }
  var isi = { Kunci: 'pemegang', Nilai: id, Diubah: nowStr(), Oleh: data.actor ? data.actor.nama : '' };
  if (row) mxTulis_(tb, row, isi); else mxTambah_(tb, isi);
  return response({ status: 'ok', setelan: crmSetelan_() });
}

// ── Migrasi dari CRM lama (Leads + FollowUpLog) ──
// Jalankan dari editor Apps Script (akun hi.moonaarchitect): crmMigrasiCoba() dulu (tidak menulis apa pun, hanya ringkasan
// di log), lalu crmMigrasiJalankan() sekali. Sheet Leads & FollowUpLog tidak diubah; sesudah migrasi jadi arsip baca saja.
var CRM_MIG_INTERIOR = { 'Consultation': 0, 'Proposal Sent': 0, 'Site visit': 2, 'Design': 4, 'Kontrak build': 5 };
var CRM_MIG_EKSEKUSI = { 'Eksekusi': 1, 'Eksekusi build': 1, 'Handover': 1, 'After sales': 1 };
// Eksterior lama → ['d', indeks tahap peluang desain] atau ['b', indeks tahap build | 'm' = build sudah jalan] (desain sudah menang)
var CRM_MIG_EKSTERIOR = { 'Consultation': ['d', 0], 'Proposal Sent': ['d', 0], 'Site visit': ['d', 2], 'Design moodboard': ['d', 3],
  'Kontrak design': ['d', 3], 'Design': ['b', 0], 'Design handover': ['b', 0], 'Build costing': ['b', 1], 'Kontrak build': ['b', 1],
  'Eksekusi build': ['b', 'm'], 'Eksekusi': ['b', 'm'], 'Handover': ['b', 'm'], 'After sales': ['b', 'm'] };
var CRM_TAK_DIKETAHUI = /^(-+|\?+|belum diketahui|tidak diketahui|tidak tahu|tdk diketahui|n\/?a)$/i;
function crmKotaDari_(alamat) {
  var a = String(alamat == null ? '' : alamat).trim();
  if (!a || CRM_TAK_DIKETAHUI.test(a)) return { kota: '', alamat: '' };
  if (a.length <= 25 && !/\d/.test(a) && a.split(/\s+/).length <= 3) return { kota: a, alamat: '' };
  return { kota: '', alamat: a };
}
function crmProyekCocok_(jalur, pr) {
  var tp = String(pr.TipeProyek || '').toLowerCase(), tl = String(pr.TipeLayanan || '').toLowerCase();
  if (jalur === 'Interior') return tl.indexOf('interior') >= 0;
  if (jalur === 'Eksterior desain') return tl.indexOf('eksterior') >= 0 && /design|desain/.test(tp);
  if (jalur === 'Eksterior build') return tl.indexOf('eksterior') >= 0 && tp.indexOf('build') >= 0;
  return true;
}
// Fungsi murni (tanpa layanan Google): baris Leads + FollowUpLog + Projects → baris model baru + ringkasan
function crmPetakanLeads_(leads, logs, projects, opsi) {
  opsi = opsi || {};
  var pemegang = String(opsi.pemegang || ''), waktuMig = String(opsi.waktu || ''), hariIni = waktuMig.slice(0, 10);
  var klien = [], peluang = [], riwayat = [], aktivitas = [], perWa = {}, perLead = {}, nK = 0, nP = 0, nR = 0, nA = 0;
  var R = { lead: 0, klien: 0, klienGabung: 0, leadDigabung: 0, tanpaWa: 0, peluang: {}, buildDibuat: 0, riwayat: 0, aktivitas: 0,
    logTanpaLead: 0, proyekTertaut: 0, menang: 0, terbuka: 0, terbukaFuLewat: 0, terbukaTanpaFu: 0, ditunda: 0, tahapTakDikenal: {} };
  function rw(p, dari, ke, status, waktu, catatan) {
    riwayat.push({ ID: 'RWY-M' + crmPad_(++nR), Peluang_ID: p.ID, Klien_ID: p.Klien_ID, Dari: dari, Ke: ke, Status: status, Waktu: waktu,
      Oleh: 'CRM lama', Sumber: 'migrasi', Catatan: catatan || '' });
  }
  function buatP(k, l, jalur, tahap, status, o) {
    var buka = status === 'Terbuka' || status === 'Ditunda', fu = crmWaktuDari_(l.FollowUpBerikutnya).slice(0, 10);
    var desainJalan = jalur === 'Eksterior build' && tahap === CRM_JALUR['Eksterior build'][0] && status === 'Terbuka';
    if (desainJalan) fu = '';                  // build menunggu desain: yang dipantau tahap desain, bukan follow-up lead lama
    var p = { ID: 'PLG-' + crmPad_(++nP), Klien_ID: k.ID, Jalur: jalur, Tahap: tahap, TahapSejak: o.sejak, Status: status,
      Nilai: o.nilai === undefined ? '' : o.nilai, Paket: '', LuasM2: '', DesainKe: '', DesainDari: '', CostCheck: '',
      Alasan: o.alasan || '', TanggalTutup: status === 'Terbuka' ? '' : (o.tutup || o.sejak), Induk_ID: o.induk || '', Proyek_ID: '',
      FollowUp: buka ? fu : '', AksiBerikutnya: '', Pemegang_ID: buka ? pemegang : '', TanggalMasuk: o.masuk, ResponPertama: '',
      Catatan: o.catatan || '', LeadLama: String(l.ID), DibuatOleh: 'migrasi', CreatedAt: waktuMig, Diubah: waktuMig };
    peluang.push(p);
    var awal = CRM_JALUR[jalur][0];
    rw(p, '', awal, 'Terbuka', o.masuk, o.induk ? 'Dibuat dari desain eksterior yang menang' : 'Lead masuk (CRM lama)');
    if (tahap !== awal) rw(p, awal, tahap, 'Terbuka', o.sejak, o.catatanTahap || '');
    if (status !== 'Terbuka') rw(p, tahap, tahap, status, p.TanggalTutup, o.alasan || '');
    var kunci = jalur + ' · ' + status;
    R.peluang[kunci] = (R.peluang[kunci] || 0) + 1;
    if (status === 'Menang') R.menang++;
    if (status === 'Ditunda') R.ditunda++;
    if (status === 'Terbuka') { R.terbuka++; if (!p.FollowUp) { if (!desainJalan) R.terbukaTanpaFu++; } else if (hariIni && p.FollowUp < hariIni) R.terbukaFuLewat++; }
    return p;
  }
  function takDikenal(lama) { if (lama) R.tahapTakDikenal[lama] = (R.tahapTakDikenal[lama] || 0) + 1; }
  var urut = (leads || []).map(function (l, i) { return { l: l, i: i, t: crmWaktuDari_(l.TanggalMasuk) }; })
    .filter(function (x) { return String(x.l.ID || '').trim(); })
    .sort(function (a, b) { var ta = a.t || '9999', tb = b.t || '9999'; return ta < tb ? -1 : ta > tb ? 1 : a.i - b.i; });
  urut.forEach(function (x) {
    var l = x.l, masuk = x.t || hariIni, wa = crmWa_(l.NoWA), nama = String(l.Nama || '').trim() || '(tanpa nama)';
    var lok = crmKotaDari_(l.Alamat), tp = String(l.TipeProyek || '').trim();
    if (CRM_TAK_DIKETAHUI.test(tp)) tp = '';
    R.lead++;
    var k = wa ? perWa[wa] : null;
    if (!k) {
      k = { ID: 'KLN-' + crmPad_(++nK), Nama: nama, NoWA: wa, Kota: lok.kota, Alamat: lok.alamat, Sumber: String(l.Sumber || '').trim(),
        KodeAtribusi: '', Kebutuhan: tp, BudgetKoridor: '', Catatan: '', TanggalMasuk: masuk, Pemegang_ID: pemegang,
        LeadLama: String(l.ID), DibuatOleh: 'migrasi', CreatedAt: waktuMig, Diubah: waktuMig };
      klien.push(k);
      if (wa) perWa[wa] = k; else R.tanpaWa++;
    } else {
      if (k.LeadLama.indexOf(',') < 0) R.klienGabung++;
      R.leadDigabung++;
      k.LeadLama += ',' + l.ID;
      if (nama !== '(tanpa nama)') k.Nama = nama;                    // nama terbaru dipakai
      if (!k.Kota && lok.kota) k.Kota = lok.kota;
      if (!k.Alamat && lok.alamat) k.Alamat = lok.alamat;
      if (!k.Kebutuhan && tp) k.Kebutuhan = tp;
    }
    var lay = String(l.TipeLayanan || '').trim().toLowerCase(), lama = String(l.TahapPipeline || '').trim(), st = String(l.StatusAkhir || '').trim();
    var status = st === 'Deal' ? 'Menang' : st === 'Lost' ? 'Kalah' : st === 'On Hold' ? 'Ditunda' : 'Terbuka';
    var sejak = crmWaktuDari_(l.TanggalMasukTahap) || masuk; if (sejak < masuk) sejak = masuk;
    var tutupDeal = crmWaktuDari_(l.TanggalClosing) || sejak;
    var alasanLama = String(l.AlasanLost || '').trim() || 'Lainnya';
    var nilai = crmAngka_(l.NilaiKontrak), catTahap = lama ? 'Tahap di CRM lama: ' + lama : '', utama;
    if (lay === 'eksterior') {
      var e = CRM_MIG_EKSTERIOR[lama], dJ = CRM_JALUR['Eksterior desain'], bJ = CRM_JALUR['Eksterior build'];
      if (!e) { takDikenal(lama); e = ['d', 0]; }
      if (e[0] === 'd') {
        utama = buatP(k, l, 'Eksterior desain', dJ[e[1]], status, { masuk: masuk, sejak: sejak, tutup: status === 'Menang' ? tutupDeal : sejak,
          alasan: status === 'Kalah' ? alasanLama : '', nilai: nilai, catatanTahap: catTahap });
        if (status === 'Menang') {
          buatP(k, l, 'Eksterior build', bJ[0], 'Terbuka', { masuk: tutupDeal, sejak: tutupDeal, induk: utama.ID, nilai: '' });
          R.buildDibuat++;
        }
      } else {
        // desain sudah berjalan → peluang desain menang; status lama menentukan nasib peluang build
        var dealDesain = st === 'Deal' && e[1] !== 'm' && lama !== 'Kontrak build';
        var tDesain = dealDesain ? tutupDeal : sejak;
        utama = buatP(k, l, 'Eksterior desain', dJ[dJ.length - 1], 'Menang', { masuk: masuk, sejak: tDesain, tutup: tDesain,
          nilai: dealDesain ? nilai : '', catatanTahap: 'Desain sudah berjalan di CRM lama (' + lama + ')' });
        var bTahap = e[1] === 'm' ? bJ[1] : bJ[e[1]], bStatus = 'Terbuka', bAlasan = '';
        if (e[1] === 'm') { bStatus = st === 'Lost' ? 'Kalah' : 'Menang'; if (st === 'Lost') bAlasan = alasanLama; }
        else if (st === 'Deal') bStatus = lama === 'Kontrak build' ? 'Menang' : 'Terbuka';
        else if (st === 'Lost') { bStatus = lama === 'Design' ? 'Kalah' : 'Design-only'; bAlasan = alasanLama; }
        else if (st === 'On Hold') bStatus = 'Ditunda';
        buatP(k, l, 'Eksterior build', bTahap, bStatus, { masuk: tDesain, sejak: sejak < tDesain ? tDesain : sejak,
          tutup: bStatus === 'Menang' && st === 'Deal' ? tutupDeal : sejak, induk: utama.ID, alasan: bAlasan,
          nilai: dealDesain ? '' : nilai, catatanTahap: catTahap });
        R.buildDibuat++;
      }
    } else {
      var jalur = lay === 'interior' ? 'Interior' : 'Belum dipilah', daftar = CRM_JALUR[jalur], idx = CRM_MIG_INTERIOR[lama];
      if (CRM_MIG_EKSEKUSI[lama]) { idx = daftar.length - 1; if (status === 'Terbuka') status = 'Menang'; }
      if (idx === undefined) { takDikenal(lama); idx = 0; }
      if (idx >= daftar.length) idx = daftar.length - 1;
      utama = buatP(k, l, jalur, daftar[idx], status, { masuk: masuk, sejak: sejak, tutup: status === 'Menang' ? tutupDeal : sejak,
        alasan: status === 'Kalah' ? alasanLama : '', nilai: nilai, catatanTahap: catTahap });
    }
    perLead[String(l.ID).trim()] = { k: k, p: utama };
  });
  // Proyek yang sudah ada: tautkan ke peluang menang bila nama klien sama persis (tanpa sapaan) & jenisnya cocok
  var klienPorId = {}, prjPorNama = {};
  klien.forEach(function (k) { klienPorId[k.ID] = k; });
  (projects || []).forEach(function (pr) {
    var key = crmNamaKunci_(pr.NamaKlien);
    if (key && String(pr.ID || '').trim()) (prjPorNama[key] = prjPorNama[key] || []).push(pr);
  });
  var namaProyek = Object.keys(prjPorNama);
  function proyekUntuk(kk) {
    if (!kk) return [];
    if (prjPorNama[kk]) return prjPorNama[kk];
    // nama sebagian ("imam" ↔ "imam hidayat"): dipakai hanya kalau calonnya satu nama klien proyek
    var calon = namaProyek.filter(function (key) { return key.indexOf(kk + ' ') === 0 || kk.indexOf(key + ' ') === 0; });
    return calon.length === 1 ? prjPorNama[calon[0]] : [];
  }
  peluang.forEach(function (p) {
    if (p.Status !== 'Menang') return;
    var cocok = proyekUntuk(crmNamaKunci_(klienPorId[p.Klien_ID].Nama)).filter(function (pr) { return crmProyekCocok_(p.Jalur, pr); });
    if (!cocok.length) return;
    cocok.sort(function (a, b) { var ta = crmWaktuDari_(a.TanggalMulai), tb = crmWaktuDari_(b.TanggalMulai); return ta > tb ? -1 : ta < tb ? 1 : 0; });
    p.Proyek_ID = String(cocok[0].ID).trim();
    R.proyekTertaut++;
  });
  (logs || []).forEach(function (g) {
    var info = perLead[String(g.Lead_ID || '').trim()], cat = String(g.Catatan || '').trim();
    if (!info) { R.logTanpaLead++; return; }
    if (!cat) return;
    aktivitas.push({ ID: 'AKT-M' + crmPad_(++nA), Klien_ID: info.k.ID, Peluang_ID: info.p.ID, Jenis: 'Follow-up', Catatan: cat,
      Waktu: crmWaktuDari_(g.Tanggal), Oleh: String(g.PIC || '').trim(), Oleh_ID: '', Sumber: 'migrasi', CreatedAt: waktuMig });
  });
  R.klien = klien.length; R.peluangTotal = peluang.length; R.riwayat = riwayat.length; R.aktivitas = aktivitas.length;
  return { klien: klien, peluang: peluang, riwayat: riwayat, aktivitas: aktivitas, ringkas: R };
}
function crmRingkasTeks_(R) {
  var baris = ['Lead lama: ' + R.lead + ' → klien ' + R.klien + ' (' + R.leadDigabung + ' lead digabung ke ' + R.klienGabung + ' klien yang nomor WA-nya sama; ' + R.tanpaWa + ' tanpa WA valid)',
    'Peluang: ' + R.peluangTotal + ' (build eksterior dibuat dari desain: ' + R.buildDibuat + '; menang ' + R.menang + '; terbuka ' + R.terbuka + ', follow-up lewat ' + R.terbukaFuLewat + ', tanpa follow-up ' + R.terbukaTanpaFu + '; ditunda ' + R.ditunda + ')'];
  Object.keys(R.peluang).sort().forEach(function (k) { baris.push('  ' + k + ': ' + R.peluang[k]); });
  baris.push('Riwayat tahap: ' + R.riwayat + ' · Aktivitas dari FollowUpLog: ' + R.aktivitas + (R.logTanpaLead ? ' (' + R.logTanpaLead + ' log tanpa lead)' : ''));
  baris.push('Proyek tertaut ke peluang menang: ' + R.proyekTertaut);
  var td = Object.keys(R.tahapTakDikenal);
  if (td.length) baris.push('Tahap lama tak dikenal (dipetakan ke tahap pertama): ' + td.map(function (k) { return k + ' ' + R.tahapTakDikenal[k]; }).join(', '));
  return baris.join('\n');
}
function crmMigrasiHitung_() {
  var baca = function (n) { var sh = sheet(n); return sh ? mxTabel_(sh).rows : []; };
  return crmPetakanLeads_(baca('Leads'), baca('FollowUpLog'), baca('Projects'), { pemegang: crmSetelan_().pemegang || '', waktu: crmSekarang_() });
}
// Jalankan dari editor: hanya menghitung & menulis ringkasan ke log (tidak mengubah sheet apa pun)
function crmMigrasiCoba() {
  var pesan = 'COBA (tidak menulis apa pun)\n' + crmRingkasTeks_(crmMigrasiHitung_().ringkas);
  Logger.log(pesan);
  return pesan;
}
// Jalankan dari editor, sekali. Menolak kalau sheet Peluang sudah berisi data.
function crmMigrasiJalankan() {
  return mxRpKunci_(function () {
    if (crmBaru_()) throw new Error('Migrasi sudah pernah dijalankan: sheet Peluang sudah berisi data.');
    var h = crmMigrasiHitung_();
    ['klien', 'peluang', 'riwayat', 'aktivitas'].forEach(function (kunci) { mxRpTambahBanyak_(crmTb_(kunci), h[kunci]); });
    SpreadsheetApp.flush();
    mxNaikkanVersi_();
    var pesan = 'MIGRASI SELESAI\n' + crmRingkasTeks_(h.ringkas);
    logActivity('', 'Sistem', 'crmMigrasi', '', 'ok', pesan.slice(0, 450));
    Logger.log(pesan);
    return pesan;
  });
}
// Batalkan migrasi (hapus 4 sheet CRM baru) — hanya kalau belum ada data yang diinput tim sesudah migrasi.
function crmMigrasiBatalkan() {
  return mxRpKunci_(function () {
    var baru = 0;
    ['klien', 'peluang'].forEach(function (k) { baru += crmTbBaca_(k).filter(function (r) { return String(r.DibuatOleh) !== 'migrasi'; }).length; });
    ['riwayat', 'aktivitas'].forEach(function (k) { baru += crmTbBaca_(k).filter(function (r) { return String(r.Sumber) !== 'migrasi'; }).length; });
    if (baru) throw new Error('Sudah ada ' + baru + ' baris yang diinput sesudah migrasi; migrasi tidak dibatalkan.');
    ['riwayat', 'aktivitas', 'peluang', 'klien'].forEach(function (k) { var sh = sheet(CRM_SH[k]); if (sh) ss().deleteSheet(sh); });
    mxNaikkanVersi_();
    Logger.log('Migrasi dibatalkan: sheet Klien, Peluang, PeluangRiwayat, Aktivitas dihapus. Leads & FollowUpLog tidak tersentuh.');
    return 'ok';
  });
}

// ── PROJECTS ──
function addProject(data) {
  var peran = mxPeran_(data), indukId = String(data.indukId || '').trim(), nama = String(data.nama || '').trim();
  if (!nama) return mxGagal_(indukId ? 'Isi nama bagian (mis. Cafe, Pool, Single cabin 5)' : 'Isi nama proyek');
  return mxRpKunci_(function () {
    var sh = sheet('Projects'), h = mxEnsureCols_(sh, MX_PRJ_STRUKTUR), tb = mxTabel_(sh), km = mxIndukMap_(tb.rows);
    var id = 'PRJ-' + nowId(), o;
    while (km.ada[id]) id = 'PRJ-' + (Number(id.slice(4)) + 1);    // dua kartu di milidetik yang sama
    if (indukId) {
      // Bagian = lembar kerja di dalam induk: ikut klien & layanan induk, tanpa nilai kontrak
      if (MX_PERAN_BAGIAN.indexOf(peran) < 0) return mxGagal_('Bagian proyek ditambah Manajer Operasional atau Estimator');
      var ind = km.ada[indukId];
      if (!ind) return mxGagal_('Proyek induk tidak ditemukan. Muat ulang halaman.');
      if (km.induk[indukId] !== indukId) return mxGagal_('Pilih proyek induknya, bukan bagian');
      var grup = mxNamaGrupBersih_(data.grup), daftar = mxGrupDaftar_(ind);
      if (grup) {
        var sama = daftar.filter(function (g) { return g.toLowerCase() === grup.toLowerCase(); })[0];
        if (sama) grup = sama;
        else { daftar.push(grup); mxTulis_(tb, mxCari_(tb, indukId), { GrupDaftar: JSON.stringify(daftar) }); }
      }
      o = { ID: id, Lead_ID: '', NamaProyek: nama, NamaKlien: ind.NamaKlien, TipeProyek: 'Build', TipeLayanan: ind.TipeLayanan, Segmen: ind.Segmen,
        PIC: data.pic || '', TanggalMulai: data.mulai || ind.TanggalMulai, TargetSelesai: data.target || ind.TargetSelesai, NilaiKontrak: '',
        StatusProyek: 'Aktif', CatatanProyek: data.catatan || '', TanggalUpdate: nowStr(), FolderFoto: data.folderFoto || ind.FolderFoto || '',
        KodeProyek: ind.KodeProyek || '', Induk_ID: indukId, Grup: grup };
    } else {
      // Proyek induk = satu kontrak dengan satu klien
      if (MX_PERAN_INDUK.indexOf(peran) < 0) return mxGagal_('Proyek induk (kontrak baru) dibuat Manajer Operasional. Untuk lembar kerja, buka proyek induknya lalu Tambah bagian.');
      var klien = String(data.klien || '').trim();
      if (!klien) return mxGagal_('Pilih atau isi nama klien');
      if (!data.kontrakBaru) {
        var aktif = tb.rows.filter(function (p) {
          var st = String(p.StatusProyek || 'Aktif').trim();
          return km.induk[String(p.ID)] === String(p.ID) && String(p.NamaKlien || '').trim().toLowerCase() === klien.toLowerCase() && (st === '' || st === 'Aktif' || st === 'Hold');
        }).map(function (p) { return { id: String(p.ID), nama: String(p.NamaProyek || '') }; });
        if (aktif.length) return response({ status: 'error', code: 'KLIEN_AKTIF', proyek: aktif,
          message: klien + ' sudah punya proyek aktif: ' + aktif.map(function (x) { return x.nama; }).join(', ') + '. Ini kontrak baru, atau bagian/addendum dari proyek itu?' });
      }
      o = { ID: id, Lead_ID: data.leadId || '', NamaProyek: nama, NamaKlien: klien, TipeProyek: data.tipeProyek, TipeLayanan: data.tipeLayanan,
        Segmen: data.segmen, PIC: data.pic, TanggalMulai: data.mulai, TargetSelesai: data.target, NilaiKontrak: data.nilai || '',
        StatusProyek: 'Aktif', CatatanProyek: data.catatan || '', TanggalUpdate: nowStr(), FolderFoto: data.folderFoto || '', Induk_ID: '', Grup: '' };
    }
    sh.appendRow(h.map(function (k) { return k && o.hasOwnProperty(k) && o[k] !== undefined && o[k] !== null ? o[k] : ''; }));
    data.id = id;
    return response({ status: 'ok', id: id });
  });
}

function getProjects() {
  return response({ status: 'ok', data: norm(sheet('Projects').getDataRange().getValues()) });
}

// ── PROGRES PROYEK: satu rumus untuk hub & portal klien ──
// Desain: laporan design yang DISETUJUI, angka tertinggi per tahap × bobot tahap (5/20/5/30/35/5).
// Build : Σ bobot item RAB × realisasi ÷ Σ bobot (tanpa bobot → ditimbang nilai item).
// Design+Build: tahap aktif = Build begitu ada progres fisik (atau desain sudah 100%), sebelum itu Desain.
// Tahap desain (Studio desain). 15 Des 2026: 6 tahap, 3D sebelum DED, serah terima tahap sendiri (keputusan Adhim).
// Data lama memakai nama lama (LaporanDesign.FaseDesign, TaskAssign.FaseDesign, DesainRevisi.Fase): dibaca sebagai
// nama baru lewat mxFaseDesain_ — data di sheet tidak diubah. Laporan "3D dan serah terima" (4–15 Des) yang sudah 100%
// juga dianggap menyelesaikan Serah terima. Tiap paket boleh punya bobot sendiri (sheet DesainPaket, kolom Bobot
// "5,20,5,30,35,5"); bobot 5 angka model lama dibaca ulang lewat mxBobotParse_.
var MX_FASE_DESAIN = ['Survey dan brief', 'Konsep dan denah', 'Persetujuan konsep', '3D', 'DED', 'Serah terima'];
var MX_BOBOT_FASE_DESAIN = { 'Survey dan brief': 5, 'Konsep dan denah': 20, 'Persetujuan konsep': 5, '3D': 30, 'DED': 35, 'Serah terima': 5 };
var MX_FASE_LAMA = { 'Design eksisting': 'Survey dan brief', 'Denah': 'Konsep dan denah', 'Moodboard': 'Persetujuan konsep', 'Gambar kerja': 'DED',
  'Design 3D': '3D', '3D dan serah terima': '3D' };
var MX_FASE_GANDA = { '3D dan serah terima': 'Serah terima' };   // nama lama yang 100% ikut menyelesaikan tahap ini
function mxFaseDesain_(f) { f = String(f == null ? '' : f).trim(); return MX_FASE_LAMA[f] || f; }
// Bobot 6 tahap (total 100). Bobot 5 angka model lama [survey, konsep, persetujuan, DED, 3D+serah terima]
// diubah jadi [survey, konsep, persetujuan, 3D, DED, serah terima] dengan 5 poin dari "3D dan serah terima" ke serah terima.
function mxBobotParse_(v) {
  var a = Array.isArray(v) ? v.map(Number) : String(v == null ? '' : v).split(/[,;\s]+/).filter(String).map(Number);
  if (a.some(function (x) { return !isFinite(x) || x < 0; })) return null;
  if (a.length === 5) { var st = Math.min(5, a[4]); a = [a[0], a[1], a[2], a[4] - st, a[3], st]; }
  if (a.length !== MX_FASE_DESAIN.length) return null;
  return Math.round(a.reduce(function (t, x) { return t + x; }, 0)) === 100 ? a : null;
}
// Bobot fase satu proyek: bobot paketnya (kalau valid), selain itu bobot bawaan
function mxBobotProyek_(pid, sctx) {
  var d = sctx && sctx.desain[String(pid)], pk = d && sctx.paket[String(d.Paket_ID || '')], arr = pk ? mxBobotParse_(pk.Bobot) : null, o = {};
  MX_FASE_DESAIN.forEach(function (f, i) { o[f] = arr ? arr[i] : MX_BOBOT_FASE_DESAIN[f]; });
  return o;
}
function mxLayananProyek_(pr) {
  var s = (String(pr.TipeProyek || '') + '|' + String(pr.TipeLayanan || '')).toLowerCase();
  var build = s.indexOf('build') >= 0, desain = s.indexOf('design') >= 0;
  if (!build && !desain) build = true;          // data tanpa keterangan: dihitung dari RAB (seperti sebelumnya)
  return { desain: desain, build: build };
}
// Fase sekarang: tahap yang sudah mulai tapi belum 100%; kalau tidak ada, tahap pertama yang belum selesai
// sesudah tahap pertama yang pernah dilaporkan (survey yang jarang dilaporkan tidak dianggap "sekarang").
// Proyek yang dulu mengerjakan DED lebih dulu (urutan 4–15 Des) tetap menunjuk 3D yang belum beres.
function mxFaseAktif_(fase) {
  var F = MX_FASE_DESAIN, i, awal = -1;
  for (i = 0; i < F.length; i++) if (fase[F[i]] > 0 && fase[F[i]] < 100) return F[i];
  for (i = 0; i < F.length; i++) if (fase[F[i]] > 0) { awal = i; break; }
  if (awal < 0) return '';
  for (i = awal; i < F.length; i++) if (fase[F[i]] < 100) return F[i];
  for (i = 0; i < F.length; i++) if (fase[F[i]] < 100) return F[i];   // tahap awal yang tidak pernah dilaporkan
  return '';
}
// anggota = {ID: 1} seluruh keluarga induk (induk + bagian); null = proyek biasa / bagian dihitung sendiri.
function mxProgresProyek_(pr, rab, lapDesain, sctx, anggota) {
  var lay = mxLayananProyek_(pr), pid = String(pr.ID), out = { desain: null, build: null, tahap: '', progres: 0 };
  var keluarga = !!anggota && Object.keys(anggota).length > 1;
  if (keluarga) lay = { desain: lay.desain, build: true };
  if (lay.desain) {
    var fase = {}, bobot = mxBobotProyek_(pid, sctx);
    MX_FASE_DESAIN.forEach(function (f) { fase[f] = 0; });
    (lapDesain || []).forEach(function (l) {
      if (String(l.Project_ID) !== pid || String(l.StatusApproval) !== 'Approved') return;
      var mentah = String(l.FaseDesign == null ? '' : l.FaseDesign).trim(), f = mxFaseDesain_(mentah), v = Math.max(0, Math.min(100, mxNum_(l.Persentase)));
      if (fase.hasOwnProperty(f) && v > fase[f]) fase[f] = v;
      var ganda = MX_FASE_GANDA[mentah];
      if (ganda && v >= 100 && fase.hasOwnProperty(ganda)) fase[ganda] = 100;
    });
    var d = 0;
    MX_FASE_DESAIN.forEach(function (f) { d += fase[f] / 100 * bobot[f]; });
    out.desain = Math.round(d);
    out.fase = fase;
    out.bobot = bobot;
    out.faseAktif = out.desain >= 100 ? 'Desain selesai' : mxFaseAktif_(fase);
  }
  if (lay.build) {
    var sb = 0, sr = 0, st = 0, srt = 0;
    (rab || []).forEach(function (r) {
      if (keluarga ? !anggota[String(r.Project_ID)] : String(r.Project_ID) !== pid) return;
      var b = mxNum_(r.Bobot), t = mxNum_(r.Total), re = Math.max(0, Math.min(100, mxNum_(r.Realisasi)));
      sb += b; sr += b * re / 100; st += t; srt += t * re / 100;
    });
    // bobot per lembar berjumlah 100 masing-masing, jadi keluarga ditimbang nilai item
    if (keluarga) { out.build = st > 0 ? Math.round(srt / st * 100) : sb > 0 ? Math.round(sr / sb * 100) : 0; out.bagian = Object.keys(anggota).length - 1; }
    else out.build = sb > 0 ? Math.round(sr / sb * 100) : st > 0 ? Math.round(srt / st * 100) : 0;
  }
  if (lay.desain && lay.build) out.tahap = (out.build > 0 || out.desain >= 100) ? 'Build' : 'Desain';
  else out.tahap = lay.build ? 'Build' : 'Desain';
  out.progres = out.tahap === 'Build' ? out.build : out.desain;
  return out;
}
// ── KESEHATAN PROYEK (Project Management, hanya akses Finance) ──
// nilai = nilai kontrak (kosong → total RAB jual); anggaran biaya sementara = nilai × (1 − target margin);
// biaya = jumlah catatan pengeluaran proyek; ditagih = invoice terbit (tanpa draft & batal);
// diterima = pembayaran nyata (kwitansi aktif; invoice lama berstatus Lunas). Build: selisih = % biaya terpakai
// − % progres fisik → ≥ 15 poin Boncos, ≥ 5 Waspada, selain itu Sehat. Desain saja: kesehatan dari jadwal (di halaman).
var MX_SELISIH_WASPADA = 5, MX_SELISIH_BONCOS = 15;
function getKesehatanProyek() {
  var set = mxSetelan_(), margin = mxTargetMargin_(set);
  var pr = norm(sheet('Projects').getDataRange().getValues());
  var rab = norm(sheet('RAB').getDataRange().getValues());
  var ld = norm(sheet('LaporanDesign').getDataRange().getValues()), sctx = mxStudioKonteks_();
  var cfSh = sheet('Cashflow'), cf = cfSh ? norm(cfSh.getDataRange().getValues()) : [];
  var inv = mxInvTabel_().rows, kwi = mxKwiTabel_().rows;
  var per = {}, km = mxIndukMap_(pr), addN = mxAddendumNilai_(km);   // bagian dihitung ke induknya
  pr.forEach(function (p) { if (p.ID) per[p.ID] = { rabJual: 0, biaya: 0, setoranHO: 0, biayaJenis: {}, ditagih: 0, diterima: 0, piutang: 0, bayarTerakhir: '', items: [] }; });
  rab.forEach(function (r) { var o = per[mxAkar_(km, r.Project_ID)]; if (o) { o.rabJual += mxNum_(r.Total); o.items.push(r); } });
  var petaRap = mxRapPeta_();
  cf.forEach(function (c) {
    var o = per[mxAkar_(km, c.Project_ID)], v = mxNum_(c.Keluar);
    if (!o || !(v > 0)) return;
    var k = mxAkunCf_(c);
    if (k === MX_AKUN_HO) { o.setoranHO += v; return; }          // uang klien yang dioper ke Kas HO: bukan biaya
    if (k === MX_AKUN_KOSONG) k = 'Tanpa jenis';
    o.biaya += v; o.biayaJenis[k] = (o.biayaJenis[k] || 0) + v;
  });
  inv.forEach(function (i) {
    var o = per[mxAkar_(km, i.Project_ID)];
    if (!o || ['Draft', 'Batal'].indexOf(String(i.StatusDok || '').trim()) >= 0) return;
    var b = mxBayarInvoice_(i, kwi);
    o.ditagih += b.total; o.diterima += b.dibayar; o.piutang += b.sisa;
    if (b.akhir > o.bayarTerakhir) o.bayarTerakhir = b.akhir;
  });
  var out = {};
  pr.forEach(function (p) {
    if (!p.ID || km.induk[p.ID] !== String(p.ID)) return;        // bagian tidak punya angka uang sendiri
    var o = per[p.ID], prog = mxProgresProyek_(p, rab, ld, sctx, mxPunyaBagian_(km, p.ID) ? mxAnggota_(km, p.ID) : null);
    var awal = mxNum_(p.NilaiKontrak), ad = addN[p.ID] || { total: 0, n: 0, belumDicek: 0, menunggu: 0 };
    var nilai = awal > 0 ? awal + ad.total : o.rabJual, rk = mxRapRingkas_(o.items, petaRap, margin), pakaiRap = rk.terisi > 0;
    var anggaran = Math.round(pakaiRap ? rk.rap : nilai * (1 - margin / 100));
    var x = {
      nilai: nilai, nilaiDariRab: !(awal > 0) && o.rabJual > 0, rabJual: o.rabJual, anggaran: anggaran,
      nilaiAwal: awal, addendum: ad.total, addendumN: ad.n, addendumBelumDicek: ad.belumDicek, addendumMenunggu: ad.menunggu, bagian: (km.anak[p.ID] || []).length,
      biaya: o.biaya, biayaJenis: o.biayaJenis, ditagih: o.ditagih, diterima: o.diterima, piutang: o.piutang,
      belumDitagih: Math.max(0, nilai - o.ditagih), saldoKas: o.diterima - o.biaya - o.setoranHO, setoranHO: o.setoranHO, bayarTerakhir: o.bayarTerakhir,
      // RAB (harga jual) vs RAP (harga pokok): terpasang = RAB × progres, hppProgres = RAP yang semestinya terpakai sampai progres ini
      rap: pakaiRap ? Math.round(rk.rap) : null, rapItem: rk.item, rapTerisi: rk.terisi, hppProgres: pakaiRap ? Math.round(rk.hppProgres) : null, terpasang: Math.round(rk.terpasang), anggaranDari: pakaiRap ? 'RAP' : 'margin',
      biayaPct: anggaran > 0 ? Math.round(o.biaya / anggaran * 1000) / 10 : null,
      diterimaPct: nilai > 0 ? Math.round(o.diterima / nilai * 1000) / 10 : null,
      kesehatan: '', selisih: null, proyeksiBiaya: null, proyeksiMargin: null
    };
    if (prog.build !== null) {
      if (o.biaya <= 0 && !(prog.build > 0)) x.kesehatan = 'Belum mulai';
      else if (x.biayaPct === null) x.kesehatan = 'Tanpa nilai';
      else {
        // dengan RAP, pembandingnya porsi RAP yang semestinya sudah terpakai; tanpa RAP, persen progres fisik
        var patokan = pakaiRap && rk.rap > 0 ? rk.hppProgres / rk.rap * 100 : prog.build;
        x.selisih = Math.round((x.biayaPct - patokan) * 10) / 10;
        x.kesehatan = x.selisih >= MX_SELISIH_BONCOS ? 'Boncos' : x.selisih >= MX_SELISIH_WASPADA ? 'Waspada' : 'Sehat';
      }
      if (prog.build >= 10 && o.biaya > 0) {
        x.proyeksiBiaya = Math.round(pakaiRap && rk.hppProgres > 0 ? o.biaya / rk.hppProgres * rk.rap : o.biaya / (prog.build / 100));
        if (nilai > 0) x.proyeksiMargin = Math.round((nilai - x.proyeksiBiaya) / nilai * 1000) / 10;
      }
    }
    out[p.ID] = x;
  });
  return response({ status: 'ok', data: { targetMargin: margin, batas: { waspada: MX_SELISIH_WASPADA, boncos: MX_SELISIH_BONCOS }, proyek: out } });
}

function getProgresProyek() {
  var pr = norm(sheet('Projects').getDataRange().getValues());
  var rab = norm(sheet('RAB').getDataRange().getValues());
  var ld = norm(sheet('LaporanDesign').getDataRange().getValues()), sctx = mxStudioKonteks_();
  var out = {}, km = mxIndukMap_(pr);
  pr.forEach(function (p) {
    if (!p.ID) return;
    var id = String(p.ID), punya = mxPunyaBagian_(km, id), g = mxProgresProyek_(p, rab, ld, sctx, punya ? mxAnggota_(km, id) : null);
    if (punya) g.grup = mxRingkasGrup_(km, id, rab);
    if (km.induk[id] !== id) g.induk = km.induk[id];
    out[id] = g;
  });
  return response({ status: 'ok', data: out });
}

// ════════════════════════════════════════════════════
// STUDIO DESAIN (Des 2026) — paket, data desain per proyek, catatan revisi
// ════════════════════════════════════════════════════
// Satu proyek tetap satu ID (sheet Projects). Data khusus desain di sheet terpisah:
//   DesainPaket  — daftar paket per layanan (harga/m², deliverable, bobot 6 tahap). Kosong → paket bawaan.
//   DesainProyek — per proyek: paket, luas, status deliverable (JSON), catatan.
//   DesainRevisi — catatan revisi (tahap, minor/mayor). Belum ada batas revisi: dicatat dulu untuk analisa.
var MX_PAKET_HEAD = ['ID', 'Layanan', 'Nama', 'HargaM2', 'Deliverable', 'Bobot', 'Urutan', 'Aktif', 'Diubah', 'DiubahOleh'];
var MX_DESAIN_HEAD = ['Project_ID', 'Paket_ID', 'LuasM2', 'Deliverable', 'Catatan', 'Diubah', 'DiubahOleh'];
var MX_REVISI_HEAD = ['ID', 'Project_ID', 'Fase', 'Jenis', 'Tanggal', 'Catatan', 'DicatatOleh', 'DicatatOleh_ID', 'CreatedAt'];
var MX_PAKET_DEFAULT = [
  { ID: 'PKT-EXT-LITE', Layanan: 'Eksterior', Nama: 'Lite', HargaM2: 75000, Urutan: 1, Aktif: 'TRUE', Bobot: '5,20,5,30,35,5',
    Deliverable: 'Survey lokasi;DED arsitektural dasar;DED struktural dasar;DED MEP dasar;3D eksterior' },
  { ID: 'PKT-EXT-STD', Layanan: 'Eksterior', Nama: 'Standard', HargaM2: 100000, Urutan: 2, Aktif: 'TRUE', Bobot: '5,20,5,30,35,5',
    Deliverable: 'DED arsitektural;DED struktural;DED mekanikal;3D eksterior;3D interior sederhana' },
  { ID: 'PKT-EXT-PRM', Layanan: 'Eksterior', Nama: 'Premium', HargaM2: 125000, Urutan: 3, Aktif: 'TRUE', Bobot: '5,20,5,30,35,5',
    Deliverable: 'DED arsitektural;DED struktural;DED mekanikal;3D eksterior;3D interior lengkap;RAB eksterior;Perhitungan struktur;Gambar kerja untuk SLF' },
  { ID: 'PKT-INT-CUSTOM', Layanan: 'Interior', Nama: 'Interior (custom)', HargaM2: '', Urutan: 4, Aktif: 'TRUE', Bobot: '5,20,5,30,35,5', Deliverable: '' }
];
var MX_STATUS_DELIV = ['belum', 'berjalan', 'selesai'];
function mxPaketDesain_() {
  var sh = sheet('DesainPaket'), rows = sh ? norm(sh.getDataRange().getValues()) : [], bawaan = !rows.length;
  if (bawaan) rows = MX_PAKET_DEFAULT;
  return rows.map(function (r) {
    return { ID: String(r.ID || ''), Layanan: String(r.Layanan || ''), Nama: String(r.Nama || ''), HargaM2: mxNum_(r.HargaM2) || '',
      Deliverable: String(r.Deliverable || ''), Bobot: (mxBobotParse_(r.Bobot) || String(r.Bobot || '').split(',')).join(','), Urutan: mxNum_(r.Urutan),
      Aktif: String(r.Aktif).toUpperCase() !== 'FALSE', Bawaan: bawaan };
  }).filter(function (r) { return r.ID; }).sort(function (a, b) { return a.Urutan - b.Urutan; });
}
function mxStudioKonteks_() {
  var paket = {}, desain = {}, sh = sheet('DesainProyek');
  mxPaketDesain_().forEach(function (p) { paket[p.ID] = p; });
  if (sh) norm(sh.getDataRange().getValues()).forEach(function (r) { if (r.Project_ID) desain[String(r.Project_ID)] = r; });
  return { paket: paket, desain: desain };
}
function mxDelivJson_(v) {
  var o = {}; try { o = typeof v === 'object' && v ? v : JSON.parse(String(v || '{}')) || {}; } catch (e) { o = {}; }
  var out = {};
  Object.keys(o).slice(0, 40).forEach(function (k) {
    var nama = String(k).trim().slice(0, 80), st = String(o[k] || '').toLowerCase();
    if (nama && MX_STATUS_DELIV.indexOf(st) >= 0) out[nama] = st;
  });
  return out;
}
function getStudio() {
  var sctx = mxStudioKonteks_(), desain = {};
  Object.keys(sctx.desain).forEach(function (pid) {
    var r = sctx.desain[pid];
    desain[pid] = { paket: String(r.Paket_ID || ''), luas: mxNum_(r.LuasM2) || '', deliverable: mxDelivJson_(r.Deliverable),
      catatan: String(r.Catatan || ''), diubah: String(r.Diubah || ''), oleh: String(r.DiubahOleh || '') };
  });
  var rsh = sheet('DesainRevisi'), revisi = rsh ? norm(rsh.getDataRange().getValues()).map(function (r) {
    return { id: String(r.ID), projectId: String(r.Project_ID), fase: mxFaseDesain_(r.Fase), jenis: String(r.Jenis || 'Minor'),
      tanggal: mxTglIso_(r.Tanggal), catatan: String(r.Catatan || ''), oleh: String(r.DicatatOleh || ''), olehId: String(r.DicatatOleh_ID || '') };
  }) : [];
  // Paket & luas dari CRM (peluang yang sudah ditautkan ke proyek) untuk mengisi awal
  var crm = {}, psh = sheet(CRM_SH.peluang);
  if (psh) norm(psh.getDataRange().getValues()).forEach(function (p) {
    var pid = String(p.Proyek_ID || '').trim();
    if (pid && (p.Paket || p.LuasM2) && String(p.Jalur) !== 'Eksterior build') crm[pid] = { paket: String(p.Paket || ''), luas: mxNum_(p.LuasM2) || '', jalur: String(p.Jalur) };
  });
  return response({ status: 'ok', data: {
    fase: MX_FASE_DESAIN.map(function (f) { return { nama: f, bobot: MX_BOBOT_FASE_DESAIN[f] }; }), faseLama: MX_FASE_LAMA,
    paket: mxPaketDesain_(), desain: desain, revisi: revisi, crm: crm } });
}
function simpanDesainProyek(data) {
  var pid = String(data.projectId || '').trim();
  if (!pid) return mxGagal_('Proyek belum dipilih');
  if (!mxCari_(mxTabel_(sheet('Projects')), pid)) return mxGagal_('Proyek tidak ditemukan. Muat ulang halaman.');
  var ubah = { Diubah: crmSekarang_(), DiubahOleh: String((data.actor && data.actor.nama) || '') };
  if (data.paket !== undefined) {
    var pk = String(data.paket || '').trim();
    if (pk && !mxPaketDesain_().some(function (x) { return x.ID === pk; })) return mxGagal_('Paket tidak dikenal. Muat ulang halaman.');
    ubah.Paket_ID = pk;
  }
  if (data.luas !== undefined) {
    var luas = String(data.luas).trim() === '' ? '' : mxNum_(data.luas);
    if (luas !== '' && !(luas > 0 && luas <= 100000)) return mxGagal_('Luas harus angka m² yang masuk akal');
    ubah.LuasM2 = luas;
  }
  if (data.deliverable !== undefined) ubah.Deliverable = JSON.stringify(mxDelivJson_(data.deliverable));
  if (data.catatan !== undefined) ubah.Catatan = String(data.catatan || '').trim().slice(0, 500);
  return mxRpKunci_(function () {
    var tb = mxTabel_(mxSheet_('DesainProyek', MX_DESAIN_HEAD)), row = null;
    tb.rows.forEach(function (r) { if (String(r.Project_ID) === pid) row = r; });
    if (row) mxTulis_(tb, row, ubah); else { ubah.Project_ID = pid; row = mxTambah_(tb, ubah); }
    return response({ status: 'ok', data: { projectId: pid, paket: String(row.Paket_ID || ''), luas: mxNum_(row.LuasM2) || '',
      deliverable: mxDelivJson_(row.Deliverable), catatan: String(row.Catatan || ''), diubah: ubah.Diubah, oleh: ubah.DiubahOleh } });
  });
}
function catatRevisiDesain(data) {
  var pid = String(data.projectId || '').trim(), fase = mxFaseDesain_(data.fase), jenis = String(data.jenis || '');
  if (!pid || !mxCari_(mxTabel_(sheet('Projects')), pid)) return mxGagal_('Proyek tidak ditemukan. Muat ulang halaman.');
  if (MX_FASE_DESAIN.indexOf(fase) < 0) return mxGagal_('Pilih tahap yang direvisi');
  if (['Minor', 'Mayor'].indexOf(jenis) < 0) return mxGagal_('Pilih jenis revisi: minor atau mayor');
  var tgl = mxIsoDate_(data.tanggal) || mxToday_();
  if (tgl > mxToday_()) return mxGagal_('Tanggal revisi tidak boleh lewat dari hari ini');
  var a = data.actor || {}, obj = { ID: mxRpId_('REV'), Project_ID: pid, Fase: fase, Jenis: jenis, Tanggal: tgl,
    Catatan: String(data.catatan || '').trim().slice(0, 500), DicatatOleh: String(a.nama || ''), DicatatOleh_ID: String(a.id || ''), CreatedAt: crmSekarang_() };
  mxTambah_(mxTabel_(mxSheet_('DesainRevisi', MX_REVISI_HEAD)), obj);
  return response({ status: 'ok', data: { id: obj.ID, projectId: pid, fase: fase, jenis: jenis, tanggal: tgl, catatan: obj.Catatan, oleh: obj.DicatatOleh, olehId: obj.DicatatOleh_ID } });
}
function hapusRevisiDesain(data) {
  var sh = sheet('DesainRevisi'); if (!sh) return mxGagal_('Catatan revisi tidak ditemukan');
  var tb = mxTabel_(sh), r = mxCari_(tb, data.id), a = data.actor || {};
  if (!r) return mxGagal_('Catatan revisi tidak ditemukan. Muat ulang halaman.');
  var boleh = ['Owner', 'StudioHead', 'OperasionalManager'].indexOf(a.role) >= 0 || String(r.DicatatOleh_ID) === String(a.id);
  if (!boleh) return response({ status: 'error', code: 'FORBIDDEN', message: 'Hanya pencatat, Head of Studio, atau Manajer Operasional yang bisa menghapus.' });
  sh.deleteRow(r._row);
  return response({ status: 'ok' });
}
// ── Ubah & hapus kartu proyek dari Studio desain (15 Des 2026) ──
// Head of Studio & Manajer Operasional (Owner selalu boleh). Hanya proyek yang punya layanan desain.
// Nilai kontrak & data keuangan tidak diubah dari sini. Hapus = pindah ke Arsip (bisa dipulihkan dari
// Proyek & lapangan → Arsip); proyek desain + build tidak dihapus dari Studio karena punya data pembangunan.
var MX_STATUS_PROYEK = ['Aktif', 'Hold', 'Finish', 'Cancel'];
function ubahProyekDesain(data) {
  var pid = String(data.id || '').trim();
  if (!pid) return mxGagal_('Proyek belum dipilih');
  return mxRpKunci_(function () {
    var tb = mxTabel_(sheet('Projects')), pr = mxCari_(tb, pid);
    if (!pr) return mxGagal_('Proyek tidak ditemukan. Muat ulang halaman.');
    if (!mxLayananProyek_(mxObjTeks_(pr)).desain) return mxGagal_('Ini bukan proyek desain. Ubah dari Proyek & lapangan.');
    var ubah = {};
    if (data.nama !== undefined) { var nm = String(data.nama || '').trim(); if (!nm) return mxGagal_('Nama proyek wajib diisi'); ubah.NamaProyek = nm.slice(0, 120); }
    if (data.klien !== undefined) { var kl = String(data.klien || '').trim(); if (!kl) return mxGagal_('Nama klien wajib diisi'); ubah.NamaKlien = kl.slice(0, 120); }
    if (data.layanan !== undefined) {
      var ly = String(data.layanan || '').trim();
      if (['Interior', 'Eksterior'].indexOf(ly) < 0) return mxGagal_('Layanan harus Interior atau Eksterior');
      ubah.TipeLayanan = ly;
    }
    var tg = { mulai: 'TanggalMulai', target: 'TargetSelesai' };
    for (var k in tg) {
      if (data[k] === undefined) continue;
      var t = String(data[k] || '').trim();
      if (t && !mxIsoDate_(t)) return mxGagal_('Format tanggal harus YYYY-MM-DD');
      ubah[tg[k]] = t;
    }
    if (ubah.TanggalMulai && ubah.TargetSelesai && ubah.TargetSelesai < ubah.TanggalMulai) return mxGagal_('Target selesai tidak boleh sebelum tanggal masuk');
    if (data.pic !== undefined) ubah.PIC = String(data.pic || '').trim().slice(0, 80);
    if (data.catatan !== undefined) ubah.CatatanProyek = String(data.catatan || '').trim().slice(0, 1000);
    if (data.status !== undefined) {
      if (MX_STATUS_PROYEK.indexOf(String(data.status)) < 0) return mxGagal_('Status tidak dikenal');
      ubah.StatusProyek = String(data.status);
    }
    if (!Object.keys(ubah).length) return mxGagal_('Tidak ada yang diubah');
    ubah.TanggalUpdate = nowStr();
    mxTulis_(tb, pr, ubah);
    data.id = pid;
    return response({ status: 'ok', data: mxObjTeks_(pr) });
  });
}
function hapusProyekDesain(data) {
  var pid = String(data.id || '').trim();
  if (!pid) return mxGagal_('Proyek belum dipilih');
  var pr = mxCari_(mxTabel_(sheet('Projects')), pid);
  if (!pr) return mxGagal_('Proyek tidak ditemukan (mungkin sudah dihapus).');
  var lay = mxLayananProyek_(mxObjTeks_(pr));
  if (!lay.desain) return mxGagal_('Ini bukan proyek desain. Hapus dari Proyek & lapangan.');
  if (lay.build) return mxGagal_('Proyek desain + build punya data pembangunan, jadi dihapus dari Proyek & lapangan oleh Manajer Operasional.');
  return deleteProject(data);
}
// Simpan seluruh daftar paket (Owner / Head of Studio). Paket yang sudah dipakai proyek tidak boleh dihapus — nonaktifkan saja.
function simpanPaketDesain(data) {
  var list = Array.isArray(data.paket) ? data.paket : null;
  if (!list || !list.length || list.length > 30) return mxGagal_('Daftar paket kosong atau terlalu banyak');
  var bersih = [], kunci = {}, err = '';
  list.forEach(function (x, i) {
    if (err) return;
    var lay = String(x.Layanan || '').trim(), nama = String(x.Nama || '').trim().slice(0, 40);
    if (['Eksterior', 'Interior'].indexOf(lay) < 0) { err = 'Layanan paket ke-' + (i + 1) + ' harus Eksterior atau Interior'; return; }
    if (!nama) { err = 'Nama paket ke-' + (i + 1) + ' masih kosong'; return; }
    var k = lay + '|' + nama.toLowerCase(); if (kunci[k]) { err = 'Nama paket ' + nama + ' dobel di ' + lay; return; } kunci[k] = 1;
    var harga = String(x.HargaM2 == null ? '' : x.HargaM2).trim() === '' ? '' : mxNum_(x.HargaM2);
    if (harga !== '' && !(harga >= 0 && harga <= 100000000)) { err = 'Harga per m² paket ' + nama + ' tidak masuk akal'; return; }
    var bobot = mxBobotParse_(x.Bobot);
    if (!bobot) { err = 'Bobot 6 tahap paket ' + nama + ' harus angka dan totalnya 100'; return; }
    var dv = (Array.isArray(x.Deliverable) ? x.Deliverable : String(x.Deliverable || '').split(/[;\n]/)).map(function (d) { return String(d).replace(/;/g, ',').trim().slice(0, 80); }).filter(String).slice(0, 20);
    var id = /^PKT-[\w-]{1,40}$/.test(String(x.ID || '')) ? String(x.ID) : 'PKT-' + nowId() + '-' + i;
    bersih.push({ ID: id, Layanan: lay, Nama: nama, HargaM2: harga, Deliverable: dv.join(';'), Bobot: bobot.join(','), Urutan: i + 1, Aktif: x.Aktif === false || String(x.Aktif).toUpperCase() === 'FALSE' ? 'FALSE' : 'TRUE' });
  });
  if (err) return mxGagal_(err);
  return mxRpKunci_(function () {
    var dipakai = {}, dsh = sheet('DesainProyek');
    if (dsh) norm(dsh.getDataRange().getValues()).forEach(function (r) { var k = String(r.Paket_ID || ''); if (k) dipakai[k] = (dipakai[k] || 0) + 1; });
    var ada = {}; bersih.forEach(function (b) { ada[b.ID] = 1; });
    var hilang = Object.keys(dipakai).filter(function (k) { return !ada[k]; });
    if (hilang.length) {
      var lama = {}; mxPaketDesain_().forEach(function (p) { lama[p.ID] = p.Nama; });
      return mxGagal_('Paket ' + hilang.map(function (k) { return lama[k] || k; }).join(', ') + ' masih dipakai proyek. Nonaktifkan saja, jangan dihapus.');
    }
    var sh = mxSheet_('DesainPaket', MX_PAKET_HEAD), head = mxEnsureCols_(sh, MX_PAKET_HEAD), nb = sh.getLastRow();
    if (nb > 1) sh.getRange(2, 1, nb - 1, head.length).clearContent();
    var waktu = crmSekarang_(), oleh = String((data.actor && data.actor.nama) || '');
    var nilai = bersih.map(function (b) { b.Diubah = waktu; b.DiubahOleh = oleh; return head.map(function (h) { return mxSel_(b[h] === undefined ? '' : b[h]); }); });
    sh.getRange(2, 1, nilai.length, head.length).setValues(nilai);
    return response({ status: 'ok', data: mxPaketDesain_() });
  });
}

function updateProject(data) {
  const updates = { TanggalUpdate: nowStr() };
  ['StatusProyek','PIC','TargetSelesai','CatatanProyek','NilaiKontrak','FolderFoto','NamaProyek','TanggalMulai','NamaKlien','TipeLayanan','Segmen','TipeProyek'].forEach(k => {
    if (data[k] !== undefined) updates[k] = data[k];
  });
  var km = mxIndukMapSheet_(), id = String(data.id || '');
  if (km.induk[id] && km.induk[id] !== id) {
    if (updates.NilaiKontrak !== undefined && String(updates.NilaiKontrak).trim() !== '') return mxGagal_('Bagian tidak punya nilai kontrak sendiri. Isi nilai kontrak di proyek induknya.');
    delete updates.NilaiKontrak;
  }
  updateCols('Projects', data.id, updates);
  // klien, layanan & segmen induk berlaku juga untuk bagian-bagiannya
  var ikut = {};
  ['NamaKlien', 'TipeLayanan', 'Segmen'].forEach(function (k) { if (updates[k] !== undefined) ikut[k] = updates[k]; });
  if (Object.keys(ikut).length && mxPunyaBagian_(km, id)) km.anak[id].forEach(function (b) { updateCols('Projects', b, ikut); });
  return response({ status: 'ok' });
}

// ── HAPUS PROYEK = PINDAH KE ARSIP ──
// Hanya Owner & Manajer Operasional (MX_ROLE_ONLY). Proyek + RAB, tugas, laporan design & build
// disalin utuh ke sheet ArsipProyek (1 baris arsip per baris data), lalu dihapus dari sheet aslinya,
// jadi modul lain bersikap seperti proyek itu tidak ada. Bisa dipulihkan lewat restoreProject.
// Proyek yang punya invoice terbit atau kwitansi aktif tidak bisa dihapus (data keuangan harus utuh).
var MX_ARSIP_SUMBER = [['Projects', 'ID'], ['RAB', 'Project_ID'], ['TaskAssign', 'Project_ID'], ['LaporanDesign', 'Project_ID'], ['LaporanBuild', 'Project_ID'], ['Addendum', 'Project_ID']];
var MX_ARSIP_HEAD = ['Arsip_ID', 'Project_ID', 'NamaProyek', 'Sheet', 'Data', 'DihapusOleh', 'DihapusPada', 'Alasan', 'Dipulihkan'];
function mxArsipNilai_(v) { return Object.prototype.toString.call(v) === '[object Date]' ? { __d: v.getTime() } : v; }
function mxArsipBalik_(v) { return (v && typeof v === 'object' && v.__d !== undefined) ? new Date(v.__d) : v; }
function deleteProject(data) {
  var pid = String(data.id || '').trim();
  if (!pid) return mxGagal_('Project ID kosong.');
  return mxRpKunci_(function () {
    var prSh = sheet('Projects'), prTb = mxTabel_(prSh), pr = mxCari_(prTb, pid), km = mxIndukMap_(prTb.rows);
    if (!pr) return mxGagal_('Proyek tidak ditemukan (mungkin sudah dihapus).');
    if (mxPunyaBagian_(km, pid)) return mxGagal_('Proyek ini induk dari ' + km.anak[pid].length + ' bagian. Pindahkan atau hapus bagiannya dulu.');
    var inv = sheet('Invoice') ? mxTabel_(sheet('Invoice')).rows.filter(function (r) {
      return String(r.Project_ID) === pid && ['Draft', 'Batal'].indexOf(String(r.StatusDok || '').trim()) < 0;
    }).length : 0;
    var kwi = sheet('Kwitansi') ? mxTabel_(sheet('Kwitansi')).rows.filter(function (r) {
      return String(r.Project_ID) === pid && String(r.Status || '') !== 'Batal';
    }).length : 0;
    if (inv || kwi) return mxGagal_('Proyek ini punya ' + (inv ? inv + ' invoice' : '') + (inv && kwi ? ' dan ' : '') + (kwi ? kwi + ' kwitansi' : '') +
      '. Data keuangan harus tetap punya proyeknya: ubah status proyek jadi Finish atau Cancel, atau kalau ini kartu dobel, pindahkan dulu uang & biayanya ke kartu yang dipertahankan (Info proyek → Pindahkan uang & biaya).');
    var arsipId = 'ARS-' + nowId(), oleh = (data.actor && data.actor.nama) || '', waktu = nowStr();
    var alasan = String(data.alasan || '').slice(0, 500), nama = String(pr.NamaProyek || '');
    var ark = mxSheet_('ArsipProyek', MX_ARSIP_HEAD), arkH = mxEnsureCols_(ark, MX_ARSIP_HEAD), baru = [], ringkas = {}, hapus = {};
    MX_ARSIP_SUMBER.forEach(function (s) {
      var sh = sheet(s[0]);
      if (!sh) return;
      var v = sh.getDataRange().getValues(), h = (v[0] || []).map(function (x) { return String(x).trim(); }), c = h.indexOf(s[1]), idx = [];
      if (c < 0) return;
      for (var i = 1; i < v.length; i++) {
        if (String(v[i][c]) !== pid) continue;
        var o = {};
        h.forEach(function (k, j) { if (k) o[k] = mxArsipNilai_(v[i][j] === undefined ? '' : v[i][j]); });
        var isi = { Arsip_ID: arsipId, Project_ID: pid, NamaProyek: nama, Sheet: s[0], Data: JSON.stringify(o), DihapusOleh: oleh, DihapusPada: waktu, Alasan: alasan, Dipulihkan: '' };
        baru.push(arkH.map(function (k) { return mxSel_(isi.hasOwnProperty(k) ? isi[k] : ''); }));
        idx.push(i + 1);
      }
      ringkas[s[0]] = idx.length;
      if (idx.length) hapus[s[0]] = idx;   // dihapus SESUDAH arsip tersimpan
    });
    if (baru.length) ark.getRange(ark.getLastRow() + 1, 1, baru.length, arkH.length).setValues(baru);
    Object.keys(hapus).forEach(function (nm) { mxHapusBaris_(sheet(nm), hapus[nm]); });
    data.id = pid;   // dicatat di Log Aktivitas
    return response({ status: 'ok', arsipId: arsipId, summary: {
      project: ringkas.Projects || 0, rab: ringkas.RAB || 0, task: ringkas.TaskAssign || 0, lapDesign: ringkas.LaporanDesign || 0, lapBuild: ringkas.LaporanBuild || 0 } });
  });
}
// Hapus baris-baris (nomor baris sheet) dari bawah ke atas; baris berurutan dihapus sekaligus.
function mxHapusBaris_(sh, nomor) {
  var n = nomor.slice().sort(function (a, b) { return b - a; }), i = 0;
  while (i < n.length) {
    var akhir = n[i], awal = akhir;
    while (i + 1 < n.length && n[i + 1] === awal - 1) { i++; awal = n[i]; }
    if (akhir === awal) sh.deleteRow(awal); else sh.deleteRows(awal, akhir - awal + 1);
    i++;
  }
}
// Daftar proyek yang dihapus (belum dipulihkan) untuk tab Arsip di Project Management
function getArsipProyek() {
  var sh = sheet('ArsipProyek');
  if (!sh) return response({ status: 'ok', data: [] });
  var per = {};
  mxTabel_(sh).rows.forEach(function (r) {
    if (String(r.Dipulihkan || '').trim()) return;
    var id = String(r.Arsip_ID);
    if (!per[id]) per[id] = { arsipId: id, projectId: String(r.Project_ID), nama: String(r.NamaProyek || ''), oleh: String(r.DihapusOleh || ''),
      waktu: String(r.DihapusPada || ''), alasan: String(r.Alasan || ''), jumlah: {} };
    var s = String(r.Sheet);
    per[id].jumlah[s] = (per[id].jumlah[s] || 0) + 1;
    if (s === 'Projects') { try { var o = JSON.parse(r.Data); per[id].klien = String(o.NamaKlien || ''); per[id].tipe = String(o.TipeProyek || ''); } catch (e) {} }
  });
  var out = Object.keys(per).map(function (k) { return per[k]; }).sort(function (a, b) { return a.arsipId < b.arsipId ? 1 : -1; });
  return response({ status: 'ok', data: out });
}
function restoreProject(data) {
  var arsipId = String(data.arsipId || '').trim();
  if (!arsipId) return mxGagal_('Arsip tidak dipilih');
  return mxRpKunci_(function () {
    var ark = sheet('ArsipProyek');
    if (!ark) return mxGagal_('Arsip proyek masih kosong');
    var tb = mxTabel_(ark), rows = tb.rows.filter(function (r) { return String(r.Arsip_ID) === arsipId && !String(r.Dipulihkan || '').trim(); });
    if (!rows.length) return mxGagal_('Arsip tidak ditemukan atau sudah dipulihkan');
    var pid = String(rows[0].Project_ID);
    if (mxCari_(mxTabel_(sheet('Projects')), pid)) return mxGagal_('Proyek ' + pid + ' sudah ada di daftar proyek');
    var ringkas = {};
    MX_ARSIP_SUMBER.forEach(function (s) {
      var isi = rows.filter(function (r) { return String(r.Sheet) === s[0]; }).map(function (r) { try { return JSON.parse(r.Data); } catch (e) { return null; } })
        .filter(function (o) { return o; });
      if (!isi.length) return;
      var sh = sheet(s[0]);
      if (!sh) return;
      var h = mxEnsureCols_(sh, Object.keys(isi[0]));
      var arr = isi.map(function (o) { return h.map(function (k) { return k && o.hasOwnProperty(k) ? mxSel_(mxArsipBalik_(o[k])) : ''; }); });
      sh.getRange(sh.getLastRow() + 1, 1, arr.length, h.length).setValues(arr);
      ringkas[s[0]] = arr.length;
    });
    var tanda = nowStr() + ' oleh ' + ((data.actor && data.actor.nama) || ''), cD = tb.h.indexOf('Dipulihkan') + 1;
    var no = rows.map(function (r) { return r._row; }).sort(function (a, b) { return a - b; }), i = 0;
    while (i < no.length) {                 // baris arsip berurutan → ditulis sekaligus
      var awal = no[i], n = 1;
      while (i + n < no.length && no[i + n] === awal + n) n++;
      var isiKolom = []; for (var k = 0; k < n; k++) isiKolom.push([mxSel_(tanda)]);
      ark.getRange(awal, cD, n, 1).setValues(isiKolom);
      i += n;
    }
    data.id = pid;
    return response({ status: 'ok', projectId: pid, summary: ringkas });
  });
}

// ════════════════════════════════════════════════════
// STRUKTUR PROYEK — induk, bagian, grup, addendum (15 Des 2026, keputusan Adhim)
// ════════════════════════════════════════════════════
// • Proyek induk = satu kontrak dengan satu klien: nilai kontrak, termin, invoice, kwitansi, biaya. Hanya induk yang dibaca
//   Finance, portal klien, dashboard, dan Rapat Manager. Dibuat Manajer Operasional (Owner tetap bisa).
// • Bagian = lembar kerja di dalam induk (Projects.Induk_ID): RAB, laporan build SE, jadwal. Tanpa nilai kontrak dan invoice.
//   Ditambah Manajer Operasional/Estimator; dipindah ke induk lain oleh Manajer Operasional (RAB & laporannya ikut, karena
//   tetap memakai ID kartunya sendiri).
// • Grup = nama bebas per induk: daftar berurutan di Projects.GrupDaftar milik induk (JSON), pilihan tiap bagian di Projects.Grup.
// • Addendum = sheet Addendum (nomor & tanggal surat, nilai ±) + item RAB bertanda RAB.Addendum_ID.
//   Nilai kontrak = nilai awal (Projects.NilaiKontrak induk) + Σ addendum yang tidak batal. Dicatat Manajer Operasional,
//   dicek Finance sebelum ditagih.
// • Uang & biaya yang terlanjur tercatat di kartu yang kemudian jadi bagian dihitung ke induknya (dibaca per keluarga):
//   tidak ada baris keuangan yang dipindah, dan melepas bagian mengembalikan semuanya seperti semula.
// • Progres induk = semua item RAB keluarga, ditimbang nilai item (Total).
var MX_PRJ_STRUKTUR = ['Induk_ID', 'Grup', 'GrupDaftar'];
var MX_ADD_HEAD = ['ID', 'Project_ID', 'Nomor', 'Tanggal', 'Nilai', 'Keterangan', 'Status', 'DicatatOleh', 'DicatatPada', 'DicekOleh', 'DicekPada', 'Alasan'];
var MX_PERAN_INDUK = ['Owner', 'OperasionalManager'], MX_PERAN_BAGIAN = ['Owner', 'OperasionalManager', 'Estimator'];
var MX_GRUP_UTAMA = 'Pekerjaan utama', MX_GRUP_TANPA = 'Tanpa grup';

// Peta keluarga dari baris Projects (objek): induk[id] = induknya (proyek biasa & induk = dirinya), anak[indukId] = [bagian].
// Induk harus ada dan bukan bagian (tidak bertingkat); selain itu kartu dihitung sebagai proyek sendiri.
function mxIndukMap_(rows) {
  var ada = {}, induk = {}, anak = {};
  (rows || []).forEach(function (p) { var id = String(p.ID || '').trim(); if (id) ada[id] = p; });
  Object.keys(ada).forEach(function (id) {
    var i = String(ada[id].Induk_ID || '').trim();
    if (i && i !== id && ada[i] && !String(ada[i].Induk_ID || '').trim()) { induk[id] = i; (anak[i] = anak[i] || []).push(id); }
    else induk[id] = id;
  });
  return { induk: induk, anak: anak, ada: ada };
}
function mxIndukMapSheet_() { return mxIndukMap_(norm(sheet('Projects').getDataRange().getValues())); }
function mxAkar_(km, pid) { pid = String(pid == null ? '' : pid); return km.induk[pid] || pid; }
function mxAnggota_(km, id) { var o = {}; o[id] = 1; (km.anak[id] || []).forEach(function (x) { o[x] = 1; }); return o; }
function mxPunyaBagian_(km, id) { return !!(km.anak[id] && km.anak[id].length); }
function mxGrupDaftar_(p) {
  var a = mxRpJson_(p && p.GrupDaftar, []);
  return Array.isArray(a) ? a.map(function (x) { return String(x == null ? '' : x).trim(); }).filter(function (x) { return x; }) : [];
}
function mxNamaKeluarga_(km, pid) {
  pid = String(pid || ''); var p = km.ada[pid]; if (!p) return pid;
  var i = km.induk[pid];
  return i && i !== pid ? String((km.ada[i] || {}).NamaProyek || '') + ' › ' + String(p.NamaProyek || '') : String(p.NamaProyek || '');
}
function mxAddendumRows_() { var sh = sheet('Addendum'); return sh ? norm(sh.getDataRange().getValues()).filter(function (a) { return a.ID; }) : []; }
// Σ nilai addendum per induk. Keputusan Adhim 18 Des 23.49 (pilihan B): nilai addendum baru masuk angka keuangan
// (nilai kontrak, pendapatan, sisa piutang, kesehatan proyek, persen termin) setelah DICEK Finance.
// total = yang sudah dicek; menunggu = dicatat Manops tapi belum dicek; n = semua yang tidak batal;
// dicek = [[tanggal cek, nilai], …] untuk buku besar (berlaku mulai tanggal cek, periode sebelumnya tidak berubah).
// Addendum yang diubah Manops kembali "Dicatat" (simpanAddendum), jadi keluar dari angka sampai dicek lagi.
function mxAddendumNilai_(km, rows) {
  var o = {};
  (rows || mxAddendumRows_()).forEach(function (a) {
    var st = String(a.Status); if (st === 'Batal') return;
    var k = mxAkar_(km, a.Project_ID), x = o[k] = o[k] || { total: 0, n: 0, belumDicek: 0, menunggu: 0, dicek: [] }, v = mxNum_(a.Nilai);
    x.n++;
    if (st === 'Dicek') { x.total += v; x.dicek.push([mxAddTglCek_(a), v]); }
    else { x.belumDicek++; x.menunggu += v; }
  });
  return o;
}
function mxAddTglCek_(a) { return mxTglIso_(a.DicekPada) || mxTglIso_(a.Tanggal) || mxToday_(); }
// Ringkasan per grup untuk satu induk: [{ nama, nilai, progres, bagian: [{ id, nama, nilai, progres }] }].
// Item RAB milik induk sendiri = "Pekerjaan utama"; bagian tanpa grup = "Tanpa grup". Progres ditimbang nilai item.
function mxRingkasGrup_(km, indukId, rab) {
  var anggota = mxAnggota_(km, indukId), nilai = {}, real = {}, per = {};
  (rab || []).forEach(function (r) {
    var pid = String(r.Project_ID); if (!anggota[pid]) return;
    var t = mxNum_(r.Total), re = Math.max(0, Math.min(100, mxNum_(r.Realisasi)));
    nilai[pid] = (nilai[pid] || 0) + t; real[pid] = (real[pid] || 0) + t * re / 100;
  });
  [indukId].concat(km.anak[indukId] || []).forEach(function (pid) {
    var utama = pid === indukId;
    if (utama && !nilai[pid]) return;
    var g = utama ? MX_GRUP_UTAMA : (String(km.ada[pid].Grup || '').trim() || MX_GRUP_TANPA), x = per[g] = per[g] || { nama: g, nilai: 0, real: 0, bagian: [] };
    x.nilai += nilai[pid] || 0; x.real += real[pid] || 0;
    x.bagian.push({ id: pid, nama: utama ? MX_GRUP_UTAMA : String(km.ada[pid].NamaProyek || ''), nilai: nilai[pid] || 0,
      progres: nilai[pid] ? Math.round(real[pid] / nilai[pid] * 100) : 0 });
  });
  var urut = mxGrupDaftar_(km.ada[indukId]), rank = function (g) { return g === MX_GRUP_UTAMA ? -1 : g === MX_GRUP_TANPA ? 1e6 : (urut.indexOf(g) >= 0 ? urut.indexOf(g) : 5e5); };
  return Object.keys(per).sort(function (a, b) { return rank(a) - rank(b) || a.localeCompare(b); }).map(function (g) {
    var x = per[g];
    x.bagian.sort(function (a, b) { return a.nama.localeCompare(b.nama, 'id', { numeric: true }); });
    return { nama: g, nilai: x.nilai, progres: x.nilai ? Math.round(x.real / x.nilai * 100) : 0, bagian: x.bagian };
  });
}
function mxPeran_(data) { return String(((data && data.actor) || {}).role || ''); }
function mxNamaGrupBersih_(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().slice(0, 60); }

// Daftar addendum (semua status) untuk Proyek & lapangan dan Finance
function getAddendum() {
  return response({ status: 'ok', data: mxAddendumRows_().map(function (a) {
    var o = mxObjTeks_(a); o.Tanggal = mxTglIso_(a.Tanggal); o.Nilai = mxNum_(a.Nilai); return o;
  }) });
}

// Jadikan kartu bagian dari induk (indukId kosong = lepas jadi proyek sendiri). Hanya Manajer Operasional (MX_ROLE_ONLY).
// Satu kartu: { id, indukId, grup }. Banyak kartu sekaligus (tarik kartu lama ke induk): { indukId, daftar: [{ id, grup }] };
// semua dicek dulu, kalau ada satu yang salah tidak ada yang diubah.
function aturBagian(data) {
  var indukId = String(data.indukId || '').trim(), banyak = Array.isArray(data.daftar);
  var daftar = banyak ? data.daftar.slice(0, 80).map(function (x) { return { id: String((x && x.id) || '').trim(), grup: mxNamaGrupBersih_(x && x.grup) }; }).filter(function (x) { return x.id; })
    : [{ id: String(data.id || '').trim(), grup: mxNamaGrupBersih_(data.grup) }];
  if (!daftar.length || !daftar[0].id) return mxGagal_('Kartu belum dipilih');
  if (banyak && !indukId) return mxGagal_('Pilih proyek induknya');
  return mxRpKunci_(function () {
    var sh = sheet('Projects'); mxEnsureCols_(sh, MX_PRJ_STRUKTUR);
    var tb = mxTabel_(sh), km = mxIndukMap_(tb.rows), catatan = [], salah = [];
    var kartu = daftar.map(function (x) { return mxCari_(tb, x.id); });
    if (kartu.some(function (k) { return !k; })) return mxGagal_('Kartu tidak ditemukan. Muat ulang halaman.');
    if (!indukId) {
      mxTulis_(tb, kartu[0], { Induk_ID: '', Grup: '', TanggalUpdate: nowStr() });
      return response({ status: 'ok', data: { id: daftar[0].id, indukId: '', grup: '' } });
    }
    var ind = mxCari_(tb, indukId);
    if (!ind) return mxGagal_('Proyek induk tidak ditemukan. Muat ulang halaman.');
    if (String(ind.Induk_ID || '').trim()) return mxGagal_(String(ind.NamaProyek || indukId) + ' sendiri adalah bagian dari proyek lain. Pilih proyek induknya.');
    daftar.forEach(function (x, i) {
      var nm = String(kartu[i].NamaProyek || x.id);
      if (x.id === indukId) salah.push(nm + ': tidak bisa jadi bagian dari dirinya sendiri');
      else if (mxPunyaBagian_(km, x.id)) salah.push(nm + ': induk dari ' + km.anak[x.id].length + ' bagian. Pindahkan bagiannya dulu sebelum kartu ini dijadikan bagian.');
    });
    if (salah.length) return mxGagal_(banyak ? salah.join('; ') : 'Kartu ini ' + salah[0].split(': ').slice(1).join(': '));
    var grupInduk = mxGrupDaftar_(ind), grupAwal = grupInduk.length;
    daftar.forEach(function (x) {
      if (!x.grup) return;
      var sama = grupInduk.filter(function (g) { return g.toLowerCase() === x.grup.toLowerCase(); })[0];
      if (sama) x.grup = sama; else grupInduk.push(x.grup);
    });
    if (grupInduk.length > 40) return mxGagal_('Grup sudah lebih dari 40; pakai grup yang ada');
    if (grupInduk.length !== grupAwal) mxTulis_(tb, ind, { GrupDaftar: JSON.stringify(grupInduk) });
    // Catatan untuk yang memindahkan: nilai kontrak kartu lama tidak dihitung lagi, uang & biayanya ikut induk
    var inv = sheet('Invoice') ? mxInvTabel_().rows : [], cf = sheet('Cashflow') ? mxTabel_(sheet('Cashflow')).rows : [];
    daftar.forEach(function (x, i) {
      var pr = kartu[i], nm = banyak ? String(pr.NamaProyek || x.id) + ': ' : '', nilai = mxNum_(pr.NilaiKontrak);
      if (nilai > 0) catatan.push(nm + 'Nilai kontrak kartu ini (' + mxRpTeks_(nilai) + ') tidak dihitung lagi; nilai kontrak dibaca dari induk.');
      var nInv = inv.filter(function (r) { return String(r.Project_ID) === x.id && String(r.StatusDok || '').trim() !== 'Batal'; }).length;
      var nCf = cf.filter(function (r) { return String(r.Project_ID) === x.id; }).length;
      if (nInv || nCf) catatan.push(nm + (nInv ? nInv + ' invoice' : '') + (nInv && nCf ? ' dan ' : '') + (nCf ? nCf + ' catatan uang/biaya' : '') + ' kartu ini sekarang dihitung ke ' + String(ind.NamaProyek || indukId) + '.');
      var ubah = { Induk_ID: indukId, Grup: x.grup, TanggalUpdate: nowStr() };
      if (String(ind.NamaKlien || '').trim()) ubah.NamaKlien = ind.NamaKlien;
      mxTulis_(tb, pr, ubah);
    });
    data.id = banyak ? indukId : daftar[0].id;
    return response({ status: 'ok', data: banyak ? { indukId: indukId, jumlah: daftar.length, grup: grupInduk } : { id: daftar[0].id, indukId: indukId, grup: daftar[0].grup }, catatan: catatan });
  });
}

// Kartu dobel (mis. kartu lama ber-invoice + kartu baru yang dipakai tim): pindahkan uang & biayanya ke kartu yang
// dipertahankan, lalu kartu lama bisa diarsipkan. Yang dipindah hanya Invoice, Kwitansi, catatan biaya (Cashflow), dan
// tautan CRM; RAB, laporan, dan jadwal tetap di kartu asal (ikut arsip kalau kartunya dihapus). Kode proyek, alamat
// klien, dan nilai kontrak kartu asal disalin bila kartu tujuan belum punya. Manajer Operasional & Finance (dan Owner).
var MX_PINDAH_UANG = [['Invoice', 'Project_ID'], ['Kwitansi', 'Project_ID'], ['Cashflow', 'Project_ID'], ['Peluang', 'Proyek_ID']];
function pindahUang(data) {
  var dari = String(data.dari || data.id || '').trim(), ke = String(data.ke || '').trim();
  if (!dari || !ke || dari === ke) return mxGagal_('Pilih kartu asal dan kartu tujuan yang berbeda');
  return mxRpKunci_(function () {
    var prSh = sheet('Projects'), prTb = mxTabel_(prSh), km = mxIndukMap_(prTb.rows), a = mxCari_(prTb, dari), b = mxCari_(prTb, ke);
    if (!a || !b) return mxGagal_('Kartu tidak ditemukan. Muat ulang halaman.');
    if (km.induk[ke] !== ke) return mxGagal_('Kartu tujuan harus proyek induk atau proyek biasa, bukan bagian');
    var kA = String(a.NamaKlien || '').trim(), kB = String(b.NamaKlien || '').trim();
    if (kA && kB && kA.toLowerCase() !== kB.toLowerCase() && !data.bedaKlien)
      return response({ status: 'error', code: 'BEDA_KLIEN', message: 'Klien kedua kartu berbeda (' + kA + ' dan ' + kB + '). Kalau memang benar, centang "klien berbeda" lalu simpan lagi.' });
    var hasil = {}, total = 0;
    MX_PINDAH_UANG.forEach(function (s) {
      var sh = sheet(s[0]); if (!sh) return;
      var v = sh.getDataRange().getValues(), h = (v[0] || []).map(function (x) { return String(x).trim(); }), c = h.indexOf(s[1]), n = 0;
      if (c < 0 || v.length < 2) return;
      var kolom = v.slice(1).map(function (r) { if (String(r[c]).trim() === dari) { n++; return [mxSel_(ke)]; } return [r[c]]; });
      if (n) sh.getRange(2, c + 1, kolom.length, 1).setValues(kolom);
      hasil[s[0]] = n; total += n;
    });
    if (!total) return mxGagal_('Kartu ini tidak punya invoice, kwitansi, atau catatan biaya untuk dipindah');
    var salin = {};
    ['KodeProyek', 'AlamatKlien'].forEach(function (k) { if (!String(b[k] || '').trim() && String(a[k] || '').trim()) salin[k] = a[k]; });
    if (!(mxNum_(b.NilaiKontrak) > 0) && mxNum_(a.NilaiKontrak) > 0) salin.NilaiKontrak = mxNum_(a.NilaiKontrak);
    if (Object.keys(salin).length) { mxEnsureCols_(prSh, Object.keys(salin)); prTb = mxTabel_(prSh); mxTulis_(prTb, mxCari_(prTb, ke), salin); }
    data.id = dari;
    return response({ status: 'ok', data: { dari: dari, ke: ke, jumlah: hasil, disalin: Object.keys(salin) } });
  });
}

// Atur grup satu induk: grup = daftar nama berurutan; ganti = {namaLama: namaBaru} (ikut mengganti grup di bagiannya).
// Grup yang dibuang harus sudah kosong. Hanya Manajer Operasional.
function aturGrup(data) {
  var indukId = String(data.indukId || '').trim();
  var daftar = (Array.isArray(data.grup) ? data.grup : []).map(mxNamaGrupBersih_).filter(function (g) { return g; });
  var lower = daftar.map(function (g) { return g.toLowerCase(); });
  if (lower.some(function (g, i) { return lower.indexOf(g) !== i; })) return mxGagal_('Ada nama grup yang sama dua kali');
  if (lower.some(function (g) { return g === MX_GRUP_UTAMA.toLowerCase() || g === MX_GRUP_TANPA.toLowerCase(); })) return mxGagal_('"' + MX_GRUP_UTAMA + '" dan "' + MX_GRUP_TANPA + '" dipakai sistem; pilih nama lain');
  if (daftar.length > 40) return mxGagal_('Maksimal 40 grup');
  var ganti = {};
  Object.keys(data.ganti || {}).forEach(function (k) { var b = mxNamaGrupBersih_(data.ganti[k]); if (mxNamaGrupBersih_(k) && b) ganti[mxNamaGrupBersih_(k)] = b; });
  return mxRpKunci_(function () {
    var sh = sheet('Projects'); mxEnsureCols_(sh, MX_PRJ_STRUKTUR);
    var tb = mxTabel_(sh), km = mxIndukMap_(tb.rows), ind = mxCari_(tb, indukId);
    if (!ind) return mxGagal_('Proyek induk tidak ditemukan. Muat ulang halaman.');
    if (km.induk[indukId] !== indukId) return mxGagal_('Grup diatur di proyek induknya');
    var anak = (km.anak[indukId] || []).map(function (id) { return mxCari_(tb, id); }).filter(function (r) { return r; });
    var dipakai = {};
    anak.forEach(function (r) { var g = String(r.Grup || '').trim(); if (g) { g = ganti[g] || g; dipakai[g] = (dipakai[g] || 0) + 1; } });
    var hilang = Object.keys(dipakai).filter(function (g) { return daftar.indexOf(g) < 0; });
    if (hilang.length) return mxGagal_('Grup ' + hilang.map(function (g) { return '"' + g + '"'; }).join(', ') + ' masih dipakai ' +
      hilang.map(function (g) { return dipakai[g]; }).reduce(function (a, b) { return a + b; }, 0) + ' bagian. Pindahkan bagiannya ke grup lain dulu.');
    anak.forEach(function (r) { var g = String(r.Grup || '').trim(); if (g && ganti[g] && ganti[g] !== g) mxTulis_(tb, r, { Grup: ganti[g] }); });
    mxTulis_(tb, ind, { GrupDaftar: JSON.stringify(daftar) });
    data.id = indukId;
    return response({ status: 'ok', data: { indukId: indukId, grup: daftar } });
  });
}

// Catat / ubah addendum di proyek induk (Manajer Operasional). Addendum yang diubah sesudah dicek kembali menunggu cek Finance.
function simpanAddendum(data) {
  var pid = String(data.projectId || '').trim(), nomor = String(data.nomor || '').trim().slice(0, 60), tgl = mxIsoDate_(data.tanggal);
  var nilai = Math.round(mxNum_(data.nilai)), ket = String(data.keterangan || '').trim().slice(0, 500);
  if (!pid) return mxGagal_('Pilih proyek induknya');
  if (!nomor) return mxGagal_('Isi nomor surat addendum');
  if (!tgl) return mxGagal_('Isi tanggal surat addendum');
  if (tgl > mxToday_()) return mxGagal_('Tanggal addendum tidak boleh lewat dari hari ini');
  if (!nilai) return mxGagal_('Isi nilai addendum (pakai minus untuk pekerjaan yang dikurangi)');
  return mxRpKunci_(function () {
    var km = mxIndukMapSheet_();
    if (!km.ada[pid]) return mxGagal_('Proyek tidak ditemukan. Muat ulang halaman.');
    if (km.induk[pid] !== pid) return mxGagal_('Addendum dicatat di proyek induknya: ' + String((km.ada[km.induk[pid]] || {}).NamaProyek || ''));
    var tb = mxTabel_(mxSheet_('Addendum', MX_ADD_HEAD)), a = data.actor || {}, row;
    if (data.id) {
      row = mxCari_(tb, data.id);
      if (!row || String(row.Project_ID) !== pid) return mxGagal_('Addendum tidak ditemukan. Muat ulang halaman.');
      if (String(row.Status) === 'Batal') return mxGagal_('Addendum ini sudah dibatalkan');
      mxTulis_(tb, row, { Nomor: nomor, Tanggal: tgl, Nilai: nilai, Keterangan: ket, Status: 'Dicatat', DicekOleh: '', DicekPada: '' });
    } else {
      var dobel = tb.rows.some(function (r) { return String(r.Project_ID) === pid && String(r.Status) !== 'Batal' && String(r.Nomor).trim().toLowerCase() === nomor.toLowerCase(); });
      if (dobel) return mxGagal_('Addendum nomor ' + nomor + ' sudah tercatat di proyek ini');
      row = mxTambah_(tb, { ID: mxRpId_('ADD'), Project_ID: pid, Nomor: nomor, Tanggal: tgl, Nilai: nilai, Keterangan: ket, Status: 'Dicatat',
        DicatatOleh: String(a.nama || ''), DicatatPada: crmSekarang_(), DicekOleh: '', DicekPada: '', Alasan: '' });
    }
    data.id = row.ID;
    return response({ status: 'ok', data: { ID: String(row.ID), Project_ID: pid, Nomor: nomor, Tanggal: tgl, Nilai: nilai, Keterangan: ket, Status: 'Dicatat' } });
  });
}
// Finance (dan Owner) menandai addendum sudah dicek terhadap surat aslinya
function cekAddendum(data) {
  return mxRpKunci_(function () {
    var sh = sheet('Addendum'); if (!sh) return mxGagal_('Addendum tidak ditemukan');
    var tb = mxTabel_(sh), row = mxCari_(tb, data.id);
    if (!row) return mxGagal_('Addendum tidak ditemukan. Muat ulang halaman.');
    if (String(row.Status) === 'Batal') return mxGagal_('Addendum ini sudah dibatalkan');
    mxTulis_(tb, row, { Status: 'Dicek', DicekOleh: String((data.actor || {}).nama || ''), DicekPada: crmSekarang_() });
    return response({ status: 'ok' });
  });
}
// Batalkan addendum (salah catat / surat batal). Item RAB yang memakainya harus dipindah dulu.
function batalAddendum(data) {
  return mxRpKunci_(function () {
    var sh = sheet('Addendum'); if (!sh) return mxGagal_('Addendum tidak ditemukan');
    var tb = mxTabel_(sh), row = mxCari_(tb, data.id);
    if (!row) return mxGagal_('Addendum tidak ditemukan. Muat ulang halaman.');
    var rab = norm(sheet('RAB').getDataRange().getValues()).filter(function (r) { return String(r.Addendum_ID || '') === String(row.ID); }).length;
    if (rab) return mxGagal_('Masih ada ' + rab + ' item RAB di addendum ini. Pindahkan itemnya ke pekerjaan utama (atau volume 0) dulu.');
    mxTulis_(tb, row, { Status: 'Batal', Alasan: String(data.alasan || '').trim().slice(0, 300) });
    return response({ status: 'ok' });
  });
}
// Addendum yang boleh dipakai item RAB satu lembar kerja: milik induk keluarganya dan tidak batal
function mxCekAddendumLembar_(addId, pid) {
  addId = String(addId || '').trim(); if (!addId) return '';
  var km = mxIndukMapSheet_(), a = mxAddendumRows_().filter(function (x) { return String(x.ID) === addId; })[0];
  if (!a || String(a.Status) === 'Batal') return 'Addendum tidak ditemukan atau sudah batal. Muat ulang halaman.';
  if (mxAkar_(km, pid) !== mxAkar_(km, a.Project_ID)) return 'Addendum ini milik proyek lain';
  return '';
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
  if (data.addendumId) { var eA = mxCekAddendumLembar_(data.addendumId, data.projectId); if (eA) return mxGagal_(eA); return addRABItemsBatch({ projectId: data.projectId, kelompok: data.kelompok, addendumId: data.addendumId, items: [{ nama: data.nama, volume: data.volume, satuan: data.satuan, harga: data.harga }] }); }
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
  const addId = String(data.addendumId || '').trim();
  if (addId) { var eA = mxCekAddendumLembar_(addId, data.projectId); if (eA) return mxGagal_(eA); }
  const h = addId ? mxEnsureCols_(s, ['Addendum_ID']) : null;
  data.items.forEach((it, idx) => {
    const id = 'RAB-' + baseId + '-' + idx;
    const vol = parseFloat(it.volume) || 0;
    const harga = parseFloat(it.harga) || 0;
    const total = vol * harga;
    const baris = [
      id, data.projectId, data.kelompok || '', it.nama,
      it.volume, it.satuan, it.harga, total, 0, 0
    ];
    if (h) { while (baris.length < h.length) baris.push(''); baris[h.indexOf('Addendum_ID')] = addId; }
    s.appendRow(baris);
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
  const ubah = {
    NamaItem: data.nama,
    KelompokPekerjaan: data.kelompok || '',
    Volume: data.volume,
    Satuan: data.satuan,
    HargaSatuan: data.harga,
    Total: (parseFloat(data.volume)||0) * (parseFloat(data.harga)||0)
  };
  const lama = norm(sheet('RAB').getDataRange().getValues()).find(r => r['ID'] === data.id);
  // Harga diubah lewat form = harga jual sudah diisi (lihat mxBelumHargaJual_)
  if (lama && mxNum_(lama['HargaSatuan']) !== mxNum_(data.harga)) {
    mxEnsureCols_(sheet('RAB'), ['HargaJualPada', 'HargaJualOleh']);
    ubah.HargaJualPada = mxSel_(crmSekarang_()); ubah.HargaJualOleh = mxSel_(String((data.actor || {}).nama || ''));
  }
  if (data.addendumId !== undefined) {
    if (!lama) return mxGagal_('Item RAB tidak ditemukan. Muat ulang halaman.');
    const eA = mxCekAddendumLembar_(data.addendumId, lama['Project_ID']); if (eA) return mxGagal_(eA);
    mxEnsureCols_(sheet('RAB'), ['Addendum_ID']);
    ubah.Addendum_ID = String(data.addendumId || '').trim();
  }
  updateCols('RAB', data.id, ubah);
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

  // Realisasi RAB = laporan disetujui dengan tanggal laporan paling baru (bukan yang terakhir di-approve)
  if (target['RAB_ID']) {
    mxTulisRealisasi_(mxRealisasiTerbaru_(sheet('LaporanBuild').getDataRange().getValues(), [String(target['RAB_ID'])]));
  }

  return response({ status: 'ok' });
}

// Progres item RAB (kolom Realisasi) = ProgressItem dari laporan yang DISETUJUI dengan tanggal laporan
// paling baru; tanggal sama → yang dikirim belakangan. Jadi laporan lama yang baru di-approve belakangan
// tidak menurunkan progres. Item tanpa laporan disetujui sama sekali: realisasinya tidak diubah.
function mxRealisasiTerbaru_(rows, rabIds) {
  var best = {};
  if (!rows || !rows.length) return best;
  var h = rows[0].map(function (x) { return String(x).trim(); });
  var cRab = h.indexOf('RAB_ID'), cProg = h.indexOf('ProgressItem'), cSt = h.indexOf('StatusApproval');
  var cTglL = h.indexOf('TanggalLaporan'), cTgl = h.indexOf('Tanggal');
  if (cRab < 0 || cProg < 0 || cSt < 0) return best;
  var mau = {}; (rabIds || []).forEach(function (x) { mau[String(x)] = 1; });
  for (var i = 1; i < rows.length; i++) {
    var rid = String(rows[i][cRab] || '');
    if (!rid || !mau[rid] || String(rows[i][cSt]) !== 'Approved') continue;
    var v = parseFloat(rows[i][cProg]);
    if (isNaN(v)) continue;
    var t = mxTglIso_((cTglL >= 0 && rows[i][cTglL]) ? rows[i][cTglL] : (cTgl >= 0 ? rows[i][cTgl] : '')) || '';
    if (!best[rid] || t >= best[rid].t) best[rid] = { t: t, v: v };   // baris lebih bawah = dikirim belakangan
  }
  return best;
}
function mxTulisRealisasi_(best) {
  var ids = Object.keys(best || {});
  if (!ids.length) return 0;
  var rs = sheet('RAB'), rr = rs.getDataRange().getValues();
  var cReal = rr[0].map(function (x) { return String(x).trim(); }).indexOf('Realisasi');
  if (cReal < 0) return 0;
  var n = 0;
  for (var j = 1; j < rr.length; j++) {
    var rid = String(rr[j][0]);
    if (!best.hasOwnProperty(rid)) continue;
    if (String(rr[j][cReal]) !== String(best[rid].v)) rs.getRange(j + 1, cReal + 1).setValue(best[rid].v);
    n++;
  }
  return n;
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
    var headers = mxEnsureCols_(sh, ['Laporan_ID', 'TanggalLaporan', 'Kendala', 'CatatanLaporan']);
    var cLap = headers.indexOf('Laporan_ID'), cTgl = headers.indexOf('TanggalLaporan'), cKen = headers.indexOf('Kendala'), cCat = headers.indexOf('CatatanLaporan');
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
      row[cCat] = mxSel_(String(data.catatan || '').trim().slice(0, 2000));   // catatan umum laporan (17 Des 2026)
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
      rows[i][cSt] = status;                 // dipakai menghitung realisasi di bawah (tanpa baca ulang sheet)
      diubah.push(id);
      if (!lapId && cLap >= 0) lapId = String(rows[i][cLap] || '');
      if (status === 'Approved' && cRab >= 0 && rows[i][cRab] !== '') rab[String(rows[i][cRab])] = 1;
    }
    // Realisasi = laporan disetujui dengan tanggal laporan paling baru (lihat mxRealisasiTerbaru_)
    var rabDiubah = Object.keys(rab).length ? mxTulisRealisasi_(mxRealisasiTerbaru_(rows, Object.keys(rab))) : 0;
    data.id = lapId || diubah.join(',').slice(0, 200);   // dicatat di Log Aktivitas
    return response({ status: 'ok', updated: diubah.length, ids: diubah, skipped: dilewati, rabUpdated: rabDiubah });
  } finally {
    lock.releaseLock();
  }
}

// ════════════════════════════════════════════════════
// REVISI LAPORAN — laporan yang sudah diputuskan bisa direvisi Manajer Operasional (15 Des 2026)
// ════════════════════════════════════════════════════
// Permintaan Adhim: laporan design & lapangan bisa direvisi Nuli walau sudah di-approve.
// - Hanya laporan berstatus Approved / Rejected (yang masih Pending lewat Review & approve biasa).
// - Build: progres item, item RAB (dalam lembar kerja yang sama), keputusan, catatan approval.
//   Design: persentase, tahap, keputusan, catatan approval. Alasan revisi wajib.
// - Setiap revisi dicatat di sheet RevisiLaporan (nilai lama → baru per kolom, siapa, kapan, alasan) dan
//   ringkasan revisi terakhir di baris laporan (RevisiKe, RevisiOleh, RevisiPada, RevisiCatatan, RevisiAlasan).
// - Build: Realisasi item RAB dihitung ulang dari laporan disetujui bertanggal terbaru (mxRealisasiTerbaru_).
//   Item yang tidak punya laporan disetujui lagi dan Realisasi-nya masih angka dari laporan lama → 0.
// - Design: progres dihitung langsung dari laporan disetujui (mxProgresProyek_), jadi otomatis ikut.
var MX_REVISI_LAP_HEAD = ['ID', 'Jenis', 'Baris_ID', 'Laporan_ID', 'Project_ID', 'Perubahan', 'Alasan', 'Oleh', 'Oleh_ID', 'Pada'];
var MX_REVISI_LAP_KOLOM = ['RevisiKe', 'RevisiOleh', 'RevisiPada', 'RevisiCatatan', 'RevisiAlasan'];
var MX_LOG_RINGKAS = '';

function revisiLaporanBuild(data) { return mxRevisiLaporan_('Build', data); }
function revisiLaporanDesign(data) { return mxRevisiLaporan_('Design', data); }

function mxRevisiLaporan_(jenis, data) {
  var build = jenis === 'Build';
  var id = String(data.id || '').trim(), alasan = String(data.alasan || '').trim().slice(0, 500);
  if (!id) return mxGagal_('Pilih laporan yang mau direvisi');
  if (alasan.length < 3) return mxGagal_('Tulis alasan revisi');
  return mxRpKunci_(function () {
    var sh = sheet(build ? 'LaporanBuild' : 'LaporanDesign');
    if (!sh) return mxGagal_('Laporan tidak ditemukan. Muat ulang halaman.');
    mxEnsureCols_(sh, MX_REVISI_LAP_KOLOM);
    var rows = sh.getDataRange().getValues(), c = {};
    rows[0].forEach(function (x, j) { var k = String(x).trim(); if (k && !c.hasOwnProperty(k)) c[k] = j; });
    var kAngka = build ? 'ProgressItem' : 'Persentase';
    if (!c.hasOwnProperty('StatusApproval') || !c.hasOwnProperty(kAngka)) return mxGagal_('Kolom laporan tidak lengkap (StatusApproval / ' + kAngka + ')');
    var i = -1;
    for (var r = 1; r < rows.length; r++) if (String(rows[r][0]) === id) { i = r; break; }
    if (i < 0) return mxGagal_('Laporan tidak ditemukan. Muat ulang halaman.');
    var row = rows[i];
    function ambil(k) { return c.hasOwnProperty(k) ? row[c[k]] : ''; }
    var stLama = String(ambil('StatusApproval') || 'Pending').trim();
    if (stLama !== 'Approved' && stLama !== 'Rejected') return mxGagal_('Laporan ini masih menunggu approval. Pakai tombol Review & approve.');
    // Penjaga: isi laporan berubah sejak halaman dibuka (mis. direvisi dari HP lain)
    var sb = data.sebelum;
    if (sb && typeof sb === 'object') {
      var beda = (sb.status !== undefined && String(sb.status) !== stLama) ||
        (sb.angka !== undefined && mxNum_(sb.angka) !== mxNum_(ambil(kAngka))) ||
        (build && sb.rabId !== undefined && String(sb.rabId).trim() !== String(ambil('RAB_ID') || '').trim()) ||
        (!build && sb.fase !== undefined && String(sb.fase).trim() !== String(ambil('FaseDesign') || '').trim()) ||
        (sb.revisiKe !== undefined && Math.round(mxNum_(sb.revisiKe)) !== Math.round(mxNum_(ambil('RevisiKe'))));
      if (beda) return response({ status: 'error', code: 'BERUBAH', message: 'Laporan ini baru saja diubah. Data dimuat ulang, cek lalu ulangi revisinya.' });
    }
    var ubah = {}, ringkas = [];
    // 1. angka progres / persentase
    if (data.angka !== undefined && data.angka !== null && String(data.angka).trim() !== '') {
      var nb = Number(String(data.angka).trim().replace(',', '.'));
      if (!isFinite(nb) || nb < 0 || nb > 100) return mxGagal_((build ? 'Progres' : 'Persentase') + ' harus 0–100');
      nb = Math.round(nb * 100) / 100;
      var nl = mxNum_(ambil(kAngka));
      if (nb !== nl) { ubah[kAngka] = [nl, nb]; ringkas.push((build ? 'Progres ' : 'Persentase ') + mxAngkaID_(nl) + '% → ' + mxAngkaID_(nb) + '%'); }
    }
    // 2. build: item RAB (lembar kerja yang sama) · design: tahap
    if (build && data.rabId !== undefined && String(data.rabId || '').trim() !== String(ambil('RAB_ID') || '').trim()) {
      var rabBaru = String(data.rabId || '').trim();
      if (!rabBaru) return mxGagal_('Pilih item pekerjaan');
      var item = norm(sheet('RAB').getDataRange().getValues()).filter(function (x) { return String(x.ID) === rabBaru; })[0];
      if (!item) return mxGagal_('Item RAB tidak ditemukan. Muat ulang halaman.');
      if (String(item.Project_ID) !== String(ambil('Project_ID'))) return mxGagal_('Item itu milik proyek / lembar kerja lain');
      ubah.RAB_ID = [String(ambil('RAB_ID') || ''), rabBaru];
      if (c.hasOwnProperty('NamaItem')) ubah.NamaItem = [String(ambil('NamaItem') || ''), String(item.NamaItem || '')];
      ringkas.push('Item ' + (String(ambil('NamaItem') || '') || '–') + ' → ' + (String(item.NamaItem || '') || '–'));
    }
    if (!build && data.fase !== undefined && String(data.fase || '').trim() !== '') {
      var fb = String(data.fase).trim(), mentah = String(ambil('FaseDesign') || '').trim();
      if (MX_FASE_DESAIN.indexOf(fb) < 0) return mxGagal_('Tahap tidak dikenal: ' + fb);
      if (!c.hasOwnProperty('FaseDesign')) return mxGagal_('Kolom FaseDesign tidak ditemukan');
      if (fb !== mxFaseDesain_(mentah)) { ubah.FaseDesign = [mentah, fb]; ringkas.push('Tahap ' + (mxFaseDesain_(mentah) || '–') + ' → ' + fb); }
    }
    // 3. keputusan
    var stBaru = data.status ? String(data.status).trim() : stLama;
    if (stBaru !== 'Approved' && stBaru !== 'Rejected') return mxGagal_('Keputusan tidak valid');
    if (stBaru !== stLama) { ubah.StatusApproval = [stLama, stBaru]; ringkas.push(stBaru === 'Approved' ? 'Ditolak → Disetujui' : 'Disetujui → Ditolak'); }
    // 4. catatan approval (dibaca pelapor). Ditolak tanpa catatan → alasan revisi jadi catatannya.
    if (c.hasOwnProperty('CatatanApproval')) {
      var catLama = String(ambil('CatatanApproval') || ''), catBaru = data.catatan !== undefined && data.catatan !== null ? String(data.catatan).trim().slice(0, 2000) : catLama;
      if (stBaru === 'Rejected' && !catBaru.trim()) catBaru = alasan;
      if (catBaru !== catLama) { ubah.CatatanApproval = [catLama, catBaru]; ringkas.push('Catatan approval diubah'); }
    }
    if (!ringkas.length) return mxGagal_('Belum ada yang diubah');
    var a = data.actor || {}, pada = crmSekarang_(), ke = Math.round(mxNum_(ambil('RevisiKe'))) + 1;
    var tulis = {}, rowBaru = row.slice();
    Object.keys(ubah).forEach(function (k) { tulis[k] = ubah[k][1]; });
    tulis.RevisiKe = ke; tulis.RevisiOleh = String(a.nama || ''); tulis.RevisiPada = pada;
    tulis.RevisiCatatan = ringkas.join('; '); tulis.RevisiAlasan = alasan;
    Object.keys(tulis).forEach(function (k) {
      if (!c.hasOwnProperty(k)) return;
      var v = tulis[k];
      rowBaru[c[k]] = v;
      sh.getRange(i + 1, c[k] + 1).setValue(typeof v === 'number' ? v : mxSel_(v));
    });
    var log = mxSheet_('RevisiLaporan', MX_REVISI_LAP_HEAD), lh = mxEnsureCols_(log, MX_REVISI_LAP_HEAD);
    var catat = { ID: mxRpId_('RVL'), Jenis: jenis, Baris_ID: id, Laporan_ID: String(ambil('Laporan_ID') || ''), Project_ID: String(ambil('Project_ID') || ''),
      Perubahan: JSON.stringify(ubah), Alasan: alasan, Oleh: String(a.nama || ''), Oleh_ID: String(a.id || ''), Pada: pada };
    log.appendRow(lh.map(function (k) { return mxSel_(catat.hasOwnProperty(k) ? catat[k] : ''); }));
    // Realisasi RAB ikut laporan yang disetujui
    var rabN = 0;
    if (build && (ubah.ProgressItem || ubah.RAB_ID || ubah.StatusApproval)) {
      var ids = {};
      [String(ambil('RAB_ID') || '').trim(), ubah.RAB_ID ? ubah.RAB_ID[1] : ''].forEach(function (x) { if (x) ids[x] = 1; });
      var sesudah = rows.slice(); sesudah[i] = rowBaru;
      rabN = mxRealisasiUlang_(rows, sesudah, Object.keys(ids));
    }
    data.id = id;
    MX_LOG_RINGKAS = ringkas.join('; ') + ' · alasan: ' + alasan;
    return response({ status: 'ok', data: { id: id, ringkas: ringkas.join('; '), revisiKe: ke, oleh: String(a.nama || ''), pada: pada, rabUpdated: rabN } });
  });
}
// Angka Indonesia ringkas: 12.5 → "12,5"
function mxAngkaID_(n) { return String(Math.round(Number(n) * 100) / 100).replace('.', ','); }
// Hitung ulang Realisasi item RAB sesudah laporan build diubah. rowsLama / rowsBaru = isi sheet LaporanBuild (dengan header).
function mxRealisasiUlang_(rowsLama, rowsBaru, rabIds) {
  if (!rabIds || !rabIds.length) return 0;
  var lama = mxRealisasiTerbaru_(rowsLama, rabIds), baru = mxRealisasiTerbaru_(rowsBaru, rabIds);
  var rs = sheet('RAB'); if (!rs) return 0;
  var rr = rs.getDataRange().getValues(), cReal = rr[0].map(function (x) { return String(x).trim(); }).indexOf('Realisasi');
  if (cReal < 0) return 0;
  var mau = {}; rabIds.forEach(function (x) { mau[String(x)] = 1; });
  var n = 0;
  for (var j = 1; j < rr.length; j++) {
    var rid = String(rr[j][0]), v;
    if (!mau[rid]) continue;
    if (baru[rid]) v = baru[rid].v;
    else if (lama[rid] && mxNum_(rr[j][cReal]) === lama[rid].v) v = 0;   // laporan disetujui satu-satunya dibatalkan / dipindah
    else continue;
    if (String(rr[j][cReal]) !== String(v)) { rs.getRange(j + 1, cReal + 1).setValue(v); n++; }
  }
  return n;
}

// ── Ubah invoice / kwitansi yang sudah bernomor (17 Des 2026) ──
// Permintaan Adhim: manager finance bisa memperbarui tanggal dokumen yang sudah terbit. Nomor dan nominal tetap
// (nominal salah → batalkan lalu buat baru). Setiap perubahan dicatat di sheet RevisiLaporan (Jenis Invoice/Kwitansi).
function mxCatatRevisiDok_(jenis, row, ubah, alasan, actor) {
  var log = mxSheet_('RevisiLaporan', MX_REVISI_LAP_HEAD), lh = mxEnsureCols_(log, MX_REVISI_LAP_HEAD);
  var c = { ID: mxRpId_('RVD'), Jenis: jenis, Baris_ID: String(row.ID), Laporan_ID: String(row.NoInvoice || row.NoKwitansi || ''), Project_ID: String(row.Project_ID || ''),
    Perubahan: JSON.stringify(ubah), Alasan: alasan, Oleh: String((actor || {}).nama || ''), Oleh_ID: String((actor || {}).id || ''), Pada: crmSekarang_() };
  log.appendRow(lh.map(function (k) { return mxSel_(c.hasOwnProperty(k) ? c[k] : ''); }));
}
function mxTeksUbah_(label, lama, baru) { return label + ' ' + (String(lama || '') || '–') + ' → ' + (String(baru || '') || '–'); }
// data: {id, tanggal?, jatuhTempo?, termin?, kepadaNama?, kepadaAlamat?, catatan?, alasan}
function ubahInvoiceTerbit(data) {
  var alasan = String(data.alasan || '').trim().slice(0, 300);
  if (alasan.length < 3) return mxGagal_('Tulis alasan perubahan');
  return mxRpKunci_(function () {
    var tb = mxInvTabel_(), inv = mxCari_(tb, data.id);
    if (!inv) return mxGagal_('Invoice tidak ditemukan. Muat ulang halaman.');
    var st = mxStatusDok_(inv);
    if (st === 'Batal') return mxGagal_('Invoice ini sudah dibatalkan');
    if (st === 'Draft') return mxGagal_('Invoice draft diubah lewat tombol Edit');
    var ubah = {}, tulis = {}, ringkas = [];
    function cek(kolom, label, baru, lama) { if (baru === undefined || baru === null) return; if (String(baru) !== String(lama)) { ubah[kolom] = [lama, baru]; tulis[kolom] = baru; ringkas.push(mxTeksUbah_(label, lama, baru)); } }
    var tglLama = mxTglIso_(inv.TanggalKirim), tempoLama = mxTglIso_(inv.JatuhTempo);
    var tgl = data.tanggal !== undefined ? mxIsoDate_(data.tanggal) : tglLama;
    if (data.tanggal !== undefined && !tgl) return mxGagal_('Tanggal invoice tidak valid');
    var tempo = data.jatuhTempo !== undefined ? (String(data.jatuhTempo || '').trim() ? mxIsoDate_(data.jatuhTempo) : '') : tempoLama;
    if (data.jatuhTempo !== undefined && String(data.jatuhTempo || '').trim() && !tempo) return mxGagal_('Jatuh tempo tidak valid');
    if (tempo && tgl && tempo < tgl) return mxGagal_('Jatuh tempo tidak boleh sebelum tanggal invoice');
    cek('TanggalKirim', 'Tanggal', tgl, tglLama);
    cek('JatuhTempo', 'Jatuh tempo', tempo, tempoLama);
    if (data.termin !== undefined) { var tm = String(data.termin || '').trim().slice(0, 60); if (!tm) return mxGagal_('Termin wajib diisi'); cek('Termin', 'Termin', tm, String(inv.Termin || '')); }
    if (data.kepadaNama !== undefined) { var kn = String(data.kepadaNama || '').trim().slice(0, 120); if (!kn) return mxGagal_('Nama klien (Kepada) wajib diisi'); cek('KepadaNama', 'Kepada', kn, String(inv.KepadaNama || '')); }
    if (data.kepadaAlamat !== undefined) cek('KepadaAlamat', 'Alamat', String(data.kepadaAlamat || '').trim().slice(0, 300), String(inv.KepadaAlamat || ''));
    if (data.catatan !== undefined) cek('Catatan', 'Catatan', String(data.catatan || '').trim().slice(0, 500), String(inv.Catatan || ''));
    if (!ringkas.length) return mxGagal_('Belum ada yang diubah');
    tulis.Diubah = nowStr();
    mxTulis_(tb, inv, tulis);
    mxCatatRevisiDok_('Invoice', inv, ubah, alasan, data.actor);
    data.id = String(inv.ID);
    MX_LOG_RINGKAS = ringkas.join('; ') + ' · alasan: ' + alasan;
    return response({ status: 'ok', data: { id: String(inv.ID), ringkas: ringkas.join('; ') } });
  });
}
// data: {id, tanggal?, metode?, rekening?, keterangan?, alasan}
function ubahKwitansi(data) {
  var alasan = String(data.alasan || '').trim().slice(0, 300);
  if (alasan.length < 3) return mxGagal_('Tulis alasan perubahan');
  return mxRpKunci_(function () {
    var tbK = mxKwiTabel_(), k = mxCari_(tbK, data.id);
    if (!k) return mxGagal_('Kwitansi tidak ditemukan. Muat ulang halaman.');
    if (String(k.Status) === 'Batal') return mxGagal_('Kwitansi ini sudah dibatalkan');
    var ubah = {}, tulis = {}, ringkas = [];
    function cek(kolom, label, baru, lama) { if (baru === undefined || baru === null) return; if (String(baru) !== String(lama)) { ubah[kolom] = [lama, baru]; tulis[kolom] = baru; ringkas.push(mxTeksUbah_(label, lama, baru)); } }
    var tglLama = mxTglIso_(k.TanggalBayar);
    if (data.tanggal !== undefined) {
      var tgl = mxIsoDate_(data.tanggal);
      if (!tgl) return mxGagal_('Tanggal bayar tidak valid');
      if (tgl > mxToday_()) return mxGagal_('Tanggal bayar tidak boleh lebih dari hari ini');
      cek('TanggalBayar', 'Tanggal', tgl, tglLama);
    }
    var metode = data.metode !== undefined ? (String(data.metode) === 'Tunai' ? 'Tunai' : 'Transfer') : String(k.Metode || 'Transfer');
    cek('Metode', 'Metode', metode, String(k.Metode || ''));
    if (data.rekening !== undefined || metode === 'Tunai') cek('Rekening', 'Rekening', metode === 'Tunai' ? '' : String(data.rekening || '').trim().slice(0, 150), String(k.Rekening || ''));
    if (data.keterangan !== undefined) { var kt = String(data.keterangan || '').trim().slice(0, 200); if (!kt) return mxGagal_('Keterangan wajib diisi'); cek('Keterangan', 'Keterangan', kt, String(k.Keterangan || '')); }
    if (!ringkas.length) return mxGagal_('Belum ada yang diubah');
    mxTulis_(tbK, k, tulis);
    if (tulis.TanggalBayar) { var tbInv = mxInvTabel_(), inv = mxCari_(tbInv, k.Invoice_ID); if (inv) mxSegarkanInvoice_(tbInv, inv, tbK.rows); }   // tanggal lunas ikut
    mxCatatRevisiDok_('Kwitansi', k, ubah, alasan, data.actor);
    data.id = String(k.ID);
    MX_LOG_RINGKAS = ringkas.join('; ') + ' · alasan: ' + alasan;
    return response({ status: 'ok', data: { id: String(k.ID), ringkas: ringkas.join('; ') } });
  });
}

// ── Pindah RAB → RAP (17 Des 2026) ──
// Nuli selama ini mengisi RAB proyek build dengan harga pokok (RAP). Fungsi ini menyalin harga satuan RAB tiap item
// ke sheet RAP untuk proyek Build / Design+Build. Proyek yang RAP-nya sudah terisi (mis. BMK) dilewati, RAB tidak diubah.
// Jalankan dari editor: rabKeRapCoba() hanya menghitung (Log eksekusi), rabKeRapJalankan() menulis (sekali; kedua kali menolak).
function mxRabKeRap_(jalankan) {
  var pr = norm(sheet('Projects').getDataRange().getValues()), rab = norm(sheet('RAB').getDataRange().getValues());
  var rapSh = mxSheet_('RAP', MX_RAP_HEAD), tb = mxTabel_(rapSh), adaRap = {}, punyaRap = {};
  tb.rows.forEach(function (r) { if (mxLiveTeks_(r.HargaSatuan) !== '') { adaRap[mxLiveTeks_(r.RAB_ID)] = 1; punyaRap[mxLiveTeks_(r.Project_ID)] = 1; } });
  var build = {}; pr.forEach(function (p) { if (/build/i.test(String(p.TipeProyek || ''))) build[String(p.ID)] = p; });
  var per = {}, baris = [], now = crmSekarang_();
  rab.forEach(function (r) {
    var pid = String(r.Project_ID || ''), id = String(r.ID || '');
    if (!id || !build[pid]) return;
    var x = per[pid] = per[pid] || { id: pid, nama: String(build[pid].NamaProyek || ''), status: String(build[pid].StatusProyek || ''), item: 0, rab: 0, salin: 0, rap: 0, lewat: !!punyaRap[pid] };
    x.item++; x.rab += mxNum_(r.Total);
    if (x.lewat || adaRap[id]) return;
    var h = mxNum_(r.HargaSatuan); if (!(h > 0)) return;
    x.salin++; x.rap += h * mxNum_(r.Volume);
    baris.push({ RAB_ID: id, Project_ID: pid, HargaSatuan: h, Diubah: now, DiubahOleh: 'Pindah RAB ke RAP 17 Des 2026' });
  });
  var hasil = Object.keys(per).map(function (k) { return per[k]; }).sort(function (a, b) { return a.nama < b.nama ? -1 : 1; });
  if (jalankan) {
    if (PropertiesService.getScriptProperties().getProperty('MX_RAB_KE_RAP')) throw new Error('Pindah RAB ke RAP sudah pernah dijalankan (' + PropertiesService.getScriptProperties().getProperty('MX_RAB_KE_RAP') + ')');
    var lock = LockService.getScriptLock(); lock.waitLock(30000);
    try {
      baris.forEach(function (b) { tb.rows.push(b); });
      mxTulisSemua_(tb);
      SpreadsheetApp.flush();
      mxNaikkanSheet_(['RAP']);   // cache jawaban yang membaca RAP jadi usang
      PropertiesService.getScriptProperties().setProperty('MX_RAB_KE_RAP', now + ' · ' + baris.length + ' item');
    } finally { lock.releaseLock(); }
    logActivity('', 'Sistem', 'rabKeRap', '', 'ok', baris.length + ' item RAB disalin jadi RAP, ' + hasil.filter(function (x) { return x.salin; }).length + ' proyek');
  }
  return { item: baris.length, proyek: hasil };
}
function rabKeRapCoba() {
  var h = mxRabKeRap_(false);
  Logger.log('Akan disalin: ' + h.item + ' item');
  h.proyek.forEach(function (x) { Logger.log((x.lewat ? '[lewat, RAP sudah ada] ' : '') + x.nama + ' (' + x.status + '): ' + x.salin + '/' + x.item + ' item, RAB Rp ' + Math.round(x.rab) + ' → RAP Rp ' + Math.round(x.rap)); });
  return h;
}
function rabKeRapJalankan() { var h = mxRabKeRap_(true); Logger.log('Selesai: ' + h.item + ' item disalin'); return h; }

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
  // Meeting dari CRM: tautkan ke klien & catat di aktivitas klien (dulu nama klien hilang karena kolomnya tidak ada)
  if (data.klienId) {
    try {
      mxEnsureCols_(sheet('Meetings'), ['Klien_ID']);
      updateCols('Meetings', id, { Klien_ID: String(data.klienId) });
      var k = mxCari_(crmTb_('klien'), data.klienId);
      if (k) mxTambah_(crmTb_('aktivitas'), { ID: mxRpId_('AKT'), Klien_ID: k.ID, Peluang_ID: String(data.peluangId || ''), Jenis: 'Meeting',
        Catatan: 'Meeting dijadwalkan: ' + crmTeks_(data.judul, 120) + (data.tanggalMeeting ? ' · ' + String(data.tanggalMeeting).replace('T', ' ').slice(0, 16) : '') + (data.lokasi ? ' · ' + crmTeks_(data.lokasi, 80) : ''),
        Waktu: crmSekarang_(), Oleh: data.actor ? data.actor.nama : '', Oleh_ID: data.actor ? data.actor.id : '', Sumber: 'meeting', CreatedAt: crmSekarang_() });
    } catch (e) { /* tautan tambahan; meeting tetap tersimpan */ }
  }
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

// Pengeluaran: setiap simpan = 1 catatan baru. Biaya proyek = jumlah semua catatan proyek itu.
// Memperbaiki angka yang salah lewat updateCashflow (bukan menambah catatan baru).
function addCashflow(data) {
  if (!mxIsoDate_(data.tgl)) return mxGagal_('Tanggal catat wajib diisi');
  if (mxIsoDate_(data.tgl) >= mxBbMulai_(mxSetelan_())) return mxGagal_('Muat ulang halaman: catatan sejak buku dimulai memakai formulir Catat pengeluaran terbaru');
  if (!(mxNum_(data.keluar) > 0) && !(mxNum_(data.masuk) > 0)) return mxGagal_('Nominal harus lebih dari 0');
  const id = 'CF-' + nowId();
  sheet('Cashflow').appendRow([id, data.projectId || '', mxSel_(String(data.minggu || '').slice(0, 60)), data.tgl, data.masuk || '0', data.keluar || '0',
    mxSel_(String(data.kategori || '').slice(0, 40)), mxSel_(String(data.ket || '').slice(0, 500))]);
  data.id = id;
  return response({ status: 'ok', id });
}

// Catatan biaya dari faktur pembelian (Ref FK:...) hanya berubah lewat menu Pembelian, supaya faktur & biaya proyek tetap sama
var MX_CF_DARI_FAKTUR = 'Catatan ini dibuat otomatis dari faktur pembelian / nota petty cash. Ubah atau batalkan lewat menu Pembelian.';
function mxCfDariFaktur_(r) { return !!r && /^(FK|KK):/.test(mxLiveTeks_(r.Ref)); }
function updateCashflow(data) {
  var sh = sheet('Cashflow'), tb = mxTabel_(sh), r = mxCari_(tb, data.id);
  if (!r) return mxGagal_('Catatan pengeluaran tidak ditemukan');
  if (mxCfDariFaktur_(r)) return mxGagal_(MX_CF_DARI_FAKTUR);
  // Sejak buku dimulai: koreksi hanya Finance/Owner; selain ganti akun saja, wajib alasan & rekening (18 Des 2026)
  var tLama = mxTglPeriode_(mxLiveTeks_(r.Minggu), r.Tanggal instanceof Date ? r.Tanggal : mxLiveTeks_(r.Tanggal)), tBaru = data.tgl !== undefined ? mxIsoDate_(data.tgl) : tLama;
  var hanyaAkun = data.kategori !== undefined && ['tgl', 'keluar', 'projectId', 'minggu', 'ket', 'rekening'].every(function (k) { return data[k] === undefined; });
  var cekM = hanyaAkun ? mxBbCekManual_({ actor: data.actor, alasan: 'ganti akun', rekening: 'BCA HO' }, tBaru, tLama) : mxBbCekManual_(data, tBaru, tLama);
  if (cekM) return mxGagal_(cekM);
  var isi = {};
  if (!hanyaAkun && ((tBaru && tBaru >= mxBbMulai_(mxSetelan_())) || (tLama && tLama >= mxBbMulai_(mxSetelan_())))) {
    var hC = mxEnsureCols_(sh, ['Oleh', 'Ref', 'Rekening', 'Alasan']); tb = mxTabel_(sh); r = mxCari_(tb, data.id);
    isi.Rekening = String(data.rekening); isi.Alasan = String(data.alasan || '').trim().slice(0, 300);
  }
  if (data.tgl !== undefined) { if (!mxIsoDate_(data.tgl)) return mxGagal_('Tanggal tidak valid'); isi.Tanggal = data.tgl; }
  if (data.keluar !== undefined) { if (!(mxNum_(data.keluar) > 0)) return mxGagal_('Nominal harus lebih dari 0'); isi.Keluar = mxNum_(data.keluar); }
  if (data.projectId !== undefined) isi.Project_ID = String(data.projectId || '');
  if (data.minggu !== undefined) isi.Minggu = String(data.minggu || '').slice(0, 60);
  if (data.kategori !== undefined) isi.Kategori = String(data.kategori || '').slice(0, 40);
  if (data.ket !== undefined) isi.Keterangan = String(data.ket || '').slice(0, 500);
  mxTulis_(tb, r, isi);
  return response({ status: 'ok', id: String(data.id) });
}

function deleteCashflow(data) {
  const sh = sheet('Cashflow');
  const rH = mxCari_(mxTabel_(sh), data.id);
  if (mxCfDariFaktur_(rH)) return mxGagal_(MX_CF_DARI_FAKTUR);
  if (rH) {
    var tH = mxTglPeriode_(mxLiveTeks_(rH.Minggu), rH.Tanggal instanceof Date ? rH.Tanggal : mxLiveTeks_(rH.Tanggal));
    var cekH = mxBbCekManual_({ actor: data.actor, alasan: 'hapus', rekening: 'BCA HO' }, tH, '');
    if (cekH) return mxGagal_(cekH);
    MX_LOG_RINGKAS = 'Hapus catatan pengeluaran ' + tH + ' · ' + mxRpTeks_(mxNum_(rH.Keluar)) + ' · ' + mxLiveTeks_(rH.Kategori) + ' · ' + mxLiveTeks_(rH.Keterangan).slice(0, 80);
  }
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
  return { penyetujuNama: set.penyetuju_nama || '', rekening: mxRekening_(set), kodeFile: set.kode_file || 'MG_KFI', targetMargin: mxTargetMargin_(set) };
}
// Target margin proyek (%) untuk anggaran biaya sementara = nilai kontrak × (1 − target margin). Bawaan 25%.
function mxTargetMargin_(set) {
  var n = Number(String((set || {}).target_margin == null ? '' : set.target_margin).replace(',', '.'));
  return (String((set || {}).target_margin || '').trim() !== '' && n >= 0 && n <= 60) ? n : 25;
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
  var cInduk = proj.headers.indexOf('Induk_ID'), indukInv = cInduk >= 0 ? String(proj.data[cInduk] || '').trim() : '';
  if (indukInv && getById('Projects', indukInv)) return mxGagal_('Kartu ini bagian dari proyek induk. Invoice dibuat di proyek induknya.');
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
  if (data.targetMargin !== undefined && data.targetMargin !== null && String(data.targetMargin).trim() !== '') {
    var tm = Number(String(data.targetMargin).replace(',', '.'));
    if (!(tm >= 0 && tm <= 60)) return mxGagal_('Target margin harus 0–60%');
    pairs.target_margin = tm;
  }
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
    // Sisa piutang kontrak (17 Des 2026): nilai kontrak (+ addendum yang tidak batal) − semua pembayaran proyek sampai kwitansi ini
    var nk = mxNum_(projObj.NilaiKontrak), addm = 0;
    try { var adm = mxAddendumNilai_(mxIndukMapSheet_())[String(inv.Project_ID)]; addm = adm ? adm.total : 0; } catch (e) { addm = 0; }
    var dib = 0, adjK = 0;
    out.riwayat.forEach(function (r) { dib += r.dibayar; adjK += r.adj; });
    out.kontrak = { nilai: nk > 0 ? nk + addm : 0, awal: nk, addendum: addm, dibayar: dib, adj: adjK, sisa: nk > 0 ? Math.max(0, nk + addm - dib - adjK) : null };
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

// Kartu konten baru boleh masuk Posted kalau link postingannya ada: link itu kunci untuk
// mencocokkan data performa (import CSV TikTok Studio) ke konten yang direncanakan.
var MX_STATUS_KONTEN = ['Idea', 'On Progress', 'Review', 'Approved', 'Posted'];
function mxKontenPerluLink_(statusBaru, statusLama, link) {
  return statusBaru === 'Posted' && statusLama !== 'Posted' && !String(link || '').trim();
}
function updateContentStatus(data) {
  var tb = mxTabel_(sheet('ContentPlan')), lama = mxCari_(tb, data.id);
  if (lama && mxKontenPerluLink_(data.status, String(lama.StatusKonten || ''), data.linkPost))
    return response({ status: 'error', code: 'PERLU_LINK', message: 'Isi link postingan dulu sebelum status diubah ke Posted.' });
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

// Geser kartu di papan konten: hanya status (dan link postingan bila diisi saat pindah ke Posted).
function pindahStatusKonten(data) {
  var status = String(data.status || '');
  if (MX_STATUS_KONTEN.indexOf(status) < 0) return mxGagal_('Status konten tidak dikenal');
  var tb = mxTabel_(sheet('ContentPlan')), r = mxCari_(tb, data.id);
  if (!r) return mxGagal_('Konten tidak ditemukan. Muat ulang halaman.');
  var adaLink = data.linkPost !== undefined && data.linkPost !== null;
  var link = adaLink ? String(data.linkPost).trim() : String(r.LinkPost || '').trim();
  if (adaLink && link && !/^https?:\/\/\S+$/i.test(link)) return mxGagal_('Link postingan harus berupa alamat lengkap (diawali https://)');
  if (mxKontenPerluLink_(status, String(r.StatusKonten || ''), link))
    return response({ status: 'error', code: 'PERLU_LINK', message: 'Isi link postingan dulu sebelum dipindah ke Posted.' });
  var cSt = tb.h.indexOf('StatusKonten'), cLink = tb.h.indexOf('LinkPost');
  if (cSt < 0) return mxGagal_('Kolom StatusKonten tidak ada di sheet ContentPlan');
  tb.sh.getRange(r._row, cSt + 1).setValue(status);
  if (adaLink && cLink >= 0) tb.sh.getRange(r._row, cLink + 1).setValue(mxSel_(link));
  return response({ status: 'ok', data: { id: String(r.ID), status: status, linkPost: link } });
}

// ── LIVE TIKTOK: laporan manual setelah live (Content Planner) ──
// Kolom mengikuti spreadsheet "Report Harian Live" tim live; durasi, omset, target, dan ketepatan lapor dihitung server.
var MX_LIVE_HEAD = ['ID', 'Tanggal', 'Host', 'JamMulai', 'JamSelesai', 'DurasiMenit', 'PenontonPuncak', 'TotalPenonton', 'FollowerBaru',
  'KomenDenah', 'LeadDM', 'OrderDenah', 'HargaDenah', 'Omset', 'Kendala', 'DicatatOleh', 'DicatatOleh_ID', 'DicatatPada', 'MenitLapor', 'Diubah', 'DiubahOleh',
  'TotalKomen'];
var MX_LIVE_HARGA_DENAH = 500000;   // offer Denah Konsep (fix)
var MX_LIVE_TARGET_DENAH = 5;       // komentar "DENAH" per sesi
var MX_LIVE_BATAS_LAPOR = 60;       // menit setelah live selesai
var MX_LIVE_ANGKA = [['puncak', 'PenontonPuncak', 'Penonton puncak', true], ['totalPenonton', 'TotalPenonton', 'Total penonton', false],
  ['follower', 'FollowerBaru', 'Follower baru', false], ['komen', 'KomenDenah', 'Komentar "DENAH"', true],
  ['leadDM', 'LeadDM', 'Lead masuk DM', true], ['order', 'OrderDenah', 'Order Denah Konsep', true],
  ['totalKomen', 'TotalKomen', 'Total komentar', false]];
function mxMenit_(jam) { var x = String(jam).split(':'); return (+x[0]) * 60 + (+x[1]); }
function mxJam_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, 'Asia/Jakarta', 'HH:mm');
  var m = String(v == null ? '' : v).replace(/^'/, '').trim().match(/^(\d{1,2})[:.](\d{2})$/);
  if (!m || +m[1] > 23 || +m[2] > 59) return '';
  return ('0' + (+m[1])).slice(-2) + ':' + m[2];
}
function mxLiveTgl_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, 'Asia/Jakarta', 'yyyy-MM-dd');
  return mxIsoDate_(String(v == null ? '' : v).replace(/^'/, ''));
}
function mxLiveTeks_(v) { return String(v == null ? '' : v).replace(/^'/, '').trim(); }
function mxLiveAngka_(v) { var s = String(v == null ? '' : v).replace(/^'/, '').trim(); return s === '' ? '' : mxNum_(s); }
// Waktu laporan pertama dikirim, "yyyy-MM-dd HH:mm" (WIB)
function mxLiveWaktu_(v) { return v instanceof Date ? Utilities.formatDate(v, 'Asia/Jakarta', 'yyyy-MM-dd HH:mm') : mxLiveTeks_(v); }
// Menit dari jam selesai live (WIB) sampai laporan dikirim (WIB). Live lewat tengah malam → selesai keesokan harinya.
function mxLiveMenitLapor_(tgl, mulai, selesai, dikirim) {
  var t = tgl.split('-'), j = selesai.split(':'), m = String(dikirim || '').match(/^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})/);
  if (!m) return '';
  var akhir = Date.UTC(+t[0], +t[1] - 1, +t[2], +j[0], +j[1]);
  if (selesai < mulai) akhir += 864e5;
  var kirim = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]);
  return Math.max(0, Math.round((kirim - akhir) / 60000));
}
// Ketepatan lapor selalu dihitung dari waktu laporan PERTAMA dikirim (DicatatPada) terhadap tanggal & jam live yang
// berlaku sekarang. Jadi kalau tanggal/jam salah ketik lalu dibetulkan, ketepatan lapor ikut benar; waktu kirimnya tetap.
function mxLiveBaris_(r) {
  var tgl = mxLiveTgl_(r.Tanggal), jm = mxJam_(r.JamMulai), js = mxJam_(r.JamSelesai), dicatat = mxLiveWaktu_(r.DicatatPada);
  var hitung = tgl && jm && js ? mxLiveMenitLapor_(tgl, jm, js, dicatat) : '';
  var menit = hitung !== '' ? hitung : mxLiveAngka_(r.MenitLapor), komen = mxLiveAngka_(r.KomenDenah) || 0;
  return { id: mxLiveTeks_(r.ID), tanggal: tgl, host: mxLiveTeks_(r.Host), jamMulai: jm, jamSelesai: js,
    durasi: mxLiveAngka_(r.DurasiMenit), puncak: mxLiveAngka_(r.PenontonPuncak), totalPenonton: mxLiveAngka_(r.TotalPenonton), follower: mxLiveAngka_(r.FollowerBaru),
    komen: komen, leadDM: mxLiveAngka_(r.LeadDM) || 0, order: mxLiveAngka_(r.OrderDenah) || 0, harga: mxLiveAngka_(r.HargaDenah) || MX_LIVE_HARGA_DENAH,
    omset: mxLiveAngka_(r.Omset) || 0, kendala: mxLiveTeks_(r.Kendala), oleh: mxLiveTeks_(r.DicatatOleh), olehId: mxLiveTeks_(r.DicatatOleh_ID),
    dicatatPada: dicatat, menitLapor: menit, tepatWaktu: menit === '' ? null : menit <= MX_LIVE_BATAS_LAPOR,
    capaiTarget: komen >= MX_LIVE_TARGET_DENAH, diubah: mxLiveWaktu_(r.Diubah), diubahOleh: mxLiveTeks_(r.DiubahOleh),
    totalKomen: mxLiveAngka_(r.TotalKomen) };
}
function mxLiveBolehUbah_(r, a) {
  a = a || {};
  return a.role === 'Owner' || a.role === 'Marketing' || (String(a.id || '') !== '' && mxLiveTeks_(r.DicatatOleh_ID) === String(a.id));
}
function getLaporanLive() {
  var sh = sheet('LiveTikTok'), rows = sh ? mxTabel_(sh).rows.map(mxLiveBaris_).filter(function (x) { return x.id && x.tanggal; }) : [];
  rows.sort(function (a, b) { return (b.tanggal + b.jamMulai).localeCompare(a.tanggal + a.jamMulai); });
  return response({ status: 'ok', data: { laporan: rows, harga: MX_LIVE_HARGA_DENAH, target: MX_LIVE_TARGET_DENAH, batasLapor: MX_LIVE_BATAS_LAPOR } });
}
function simpanLaporanLive(data) {
  var tgl = mxIsoDate_(data.tanggal), host = String(data.host || '').replace(/\s+/g, ' ').trim().slice(0, 60);
  var mulai = mxJam_(data.jamMulai), selesai = mxJam_(data.jamSelesai);
  if (!tgl) return mxGagal_('Isi tanggal live');
  if (tgl > mxToday_()) return mxGagal_('Tanggal live tidak boleh lewat dari hari ini');
  if (!host) return mxGagal_('Isi nama host');
  if (!mulai || !selesai) return mxGagal_('Isi jam mulai dan jam selesai, mis. 13:00');
  var dur = mxMenit_(selesai) - mxMenit_(mulai);
  if (dur <= 0) dur += 1440;
  if (dur > 720) return mxGagal_('Durasi live lebih dari 12 jam. Cek lagi jam mulai dan jam selesai.');
  var obj = {}, err = '';
  MX_LIVE_ANGKA.forEach(function (f) {
    if (err) return;
    var v = data[f[0]], kosong = v === undefined || v === null || String(v).trim() === '';
    if (kosong) { if (f[3]) err = 'Isi ' + f[2] + ' (tulis 0 kalau tidak ada)'; else obj[f[1]] = ''; return; }
    var n = Number(String(v).replace(/[.\s]/g, '').replace(',', '.'));
    if (!(n >= 0) || Math.floor(n) !== n || n > 10000000) { err = f[2] + ' harus angka bulat 0 atau lebih'; return; }
    obj[f[1]] = n;
  });
  if (err) return mxGagal_(err);
  if (obj.TotalPenonton !== '' && obj.TotalPenonton < obj.PenontonPuncak)
    return mxGagal_('Total penonton tidak mungkin lebih kecil dari penonton puncak. Total = semua penonton selama live, puncak = terbanyak di waktu yang sama.');
  if (obj.TotalKomen !== '' && obj.TotalKomen < obj.KomenDenah)
    return mxGagal_('Total komentar tidak mungkin lebih kecil dari komentar "DENAH".');
  obj.Tanggal = tgl; obj.Host = host; obj.JamMulai = mulai; obj.JamSelesai = selesai; obj.DurasiMenit = dur;
  obj.Kendala = String(data.kendala || '').trim().slice(0, 500);
  var a = data.actor || {}, now = crmSekarang_(), id = String(data.id || '').trim();
  return mxRpKunci_(function () {
    var tb = mxTabel_(mxSheet_('LiveTikTok', MX_LIVE_HEAD)), row = id ? mxCari_(tb, id) : null;
    if (id && !row) return mxGagal_('Laporan tidak ditemukan. Muat ulang halaman.');
    var kunci = tgl + '|' + host.toLowerCase() + '|' + mulai;
    var dobel = tb.rows.filter(function (r) { return r !== row && mxLiveTgl_(r.Tanggal) + '|' + mxLiveTeks_(r.Host).toLowerCase() + '|' + mxJam_(r.JamMulai) === kunci; })[0];
    if (dobel) return mxGagal_('Laporan live ' + host + ' tanggal ini jam ' + mulai + ' sudah ada. Ubah laporan yang sudah ada saja.');
    if (row) {
      if (!mxLiveBolehUbah_(row, a)) return response({ status: 'error', code: 'FORBIDDEN', message: 'Hanya pelapor, tim Marketing, atau Owner yang bisa mengubah laporan ini.' });
      obj.HargaDenah = mxLiveAngka_(row.HargaDenah) || MX_LIVE_HARGA_DENAH;
      obj.Omset = obj.OrderDenah * obj.HargaDenah;
      obj.Diubah = now; obj.DiubahOleh = String(a.nama || '');
      var menitBaru = mxLiveMenitLapor_(tgl, mulai, selesai, mxLiveWaktu_(row.DicatatPada));
      if (menitBaru !== '') obj.MenitLapor = menitBaru;   // waktu kirim tetap; hanya acuan jam selesai yang dibetulkan
      mxTulis_(tb, row, obj);
    } else {
      obj.ID = mxRpId_('LIVE'); obj.HargaDenah = MX_LIVE_HARGA_DENAH; obj.Omset = obj.OrderDenah * MX_LIVE_HARGA_DENAH;
      obj.DicatatOleh = String(a.nama || ''); obj.DicatatOleh_ID = String(a.id || ''); obj.DicatatPada = now;
      obj.MenitLapor = mxLiveMenitLapor_(tgl, mulai, selesai, now);
      row = mxTambah_(tb, obj);
    }
    return response({ status: 'ok', data: mxLiveBaris_(row) });
  });
}
function hapusLaporanLive(data) {
  var sh = sheet('LiveTikTok'); if (!sh) return mxGagal_('Laporan tidak ditemukan');
  var tb = mxTabel_(sh), r = mxCari_(tb, data.id);
  if (!r) return mxGagal_('Laporan tidak ditemukan. Muat ulang halaman.');
  if (!mxLiveBolehUbah_(r, data.actor)) return response({ status: 'error', code: 'FORBIDDEN', message: 'Hanya pelapor, tim Marketing, atau Owner yang bisa menghapus laporan ini.' });
  sh.deleteRow(r._row);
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

// ════════════════════════════════════════════════════
// ANALISA TIKTOK (V49) — impor CSV/ZIP ekspor TikTok Studio
// ════════════════════════════════════════════════════
// Browser membaca file ekspor (Overview, Content, Viewers, Followers), server hanya menyimpan hasilnya:
//   TikTokVideo   satu baris per video (angka terbaru)          kunci: ID video
//   TikTokRiwayat angka per video per tanggal data (kenaikan)    kunci: Video_ID + Tanggal
//   TikTokHarian  angka akun per hari                            kunci: Tanggal
//   TikTokAudiens jam aktif, gender, wilayah follower (JSON)     kunci: Jenis
// Impor ulang file yang sama tidak membuat data dobel.
var MX_TT_VIDEO = ['ID', 'Judul', 'Link', 'TanggalPost', 'JamPost', 'Views', 'Likes', 'Comments', 'Shares', 'TanggalData', 'Diubah', 'DiubahOleh'];
var MX_TT_RIWAYAT = ['Kunci', 'Video_ID', 'Tanggal', 'Views', 'Likes', 'Comments', 'Shares'];
var MX_TT_HARIAN = ['Tanggal', 'Views', 'ProfileViews', 'Likes', 'Comments', 'Shares', 'Followers', 'FollowerBaru', 'Penonton', 'PenontonBaru', 'PenontonLama', 'Diubah'];
var MX_TT_AUDIENS = ['Jenis', 'Tanggal', 'Data', 'Diubah', 'DiubahOleh'];
// Tulis ulang seluruh isi tabel sekaligus (satu kali setValues) — untuk impor banyak baris
function mxTulisSemua_(tb) {
  var sh = tb.sh, n = tb.rows.length, w = tb.h.length, lama = sh.getLastRow() - 1;
  if (n) sh.getRange(2, 1, n, w).setValues(tb.rows.map(function (r) { return tb.h.map(function (k) { return mxSel_(k && r[k] !== undefined && r[k] !== null ? r[k] : ''); }); }));
  for (var i = lama + 1; i > n + 1; i--) sh.deleteRow(i);
}
// Gabungkan baris baru ke tabel menurut kolom kunci. kolomIsi kosong/undefined pada baris baru tidak menimpa yang lama.
function mxGabung_(tb, kunci, baris) {
  var ix = {}, baru = 0, ubah = 0;
  tb.rows.forEach(function (r) { ix[mxLiveTeks_(r[kunci] instanceof Date ? mxTglIso_(r[kunci]) : r[kunci])] = r; });
  baris.forEach(function (b) {
    var r = ix[String(b[kunci])];
    if (!r) { r = {}; tb.rows.push(r); ix[String(b[kunci])] = r; baru++; } else ubah++;
    for (var k in b) if (b[k] !== undefined && b[k] !== null && b[k] !== '') r[k] = b[k];
  });
  return { baru: baru, ubah: ubah };
}
function mxTtAngka_(v) { if (v === undefined || v === null || String(v).trim() === '') return ''; var n = Math.round(Number(v)); return isFinite(n) && n >= -1e9 && n <= 1e10 ? n : ''; }
function imporTikTok(data) {
  var a = data.actor || {}, now = crmSekarang_(), hariIni = mxToday_(), tglData = mxIsoDate_(data.tanggalData) || hariIni;
  if (tglData > hariIni) tglData = hariIni;
  var video = Array.isArray(data.video) ? data.video.slice(0, 500) : [], harian = Array.isArray(data.harian) ? data.harian.slice(0, 800) : [];
  var aud = data.audiens && typeof data.audiens === 'object' ? data.audiens : {};
  var barisV = [], barisH = [], barisA = [];
  video.forEach(function (v) {
    var id = String((v && v.id) || '').trim();
    if (!/^\d{10,25}$/.test(id)) return;
    barisV.push({ ID: id, Judul: String(v.judul || '').trim().slice(0, 400), Link: /^https:\/\//.test(String(v.link || '')) ? String(v.link).slice(0, 200) : '',
      TanggalPost: mxIsoDate_(v.tanggal), JamPost: mxJam_(v.jam), Views: mxTtAngka_(v.views), Likes: mxTtAngka_(v.likes), Comments: mxTtAngka_(v.comments), Shares: mxTtAngka_(v.shares) });
  });
  harian.forEach(function (h) {
    var t = mxIsoDate_(h && h.tanggal);
    if (!t || t > hariIni) return;
    barisH.push({ Tanggal: t, Views: mxTtAngka_(h.views), ProfileViews: mxTtAngka_(h.profileViews), Likes: mxTtAngka_(h.likes), Comments: mxTtAngka_(h.comments), Shares: mxTtAngka_(h.shares),
      Followers: mxTtAngka_(h.followers), FollowerBaru: mxTtAngka_(h.followerBaru), Penonton: mxTtAngka_(h.penonton), PenontonBaru: mxTtAngka_(h.penontonBaru), PenontonLama: mxTtAngka_(h.penontonLama), Diubah: now });
  });
  ['jam', 'gender', 'wilayah'].forEach(function (j) {
    if (!aud[j] || typeof aud[j] !== 'object') return;
    var teks = JSON.stringify(aud[j]);
    if (teks.length < 5000) barisA.push({ Jenis: j, Tanggal: tglData, Data: teks, Diubah: now, DiubahOleh: String(a.nama || '') });
  });
  if (!barisV.length && !barisH.length && !barisA.length) return mxGagal_('Tidak ada data TikTok yang bisa disimpan dari file itu');
  return mxRpKunci_(function () {
    var out = { video: { baru: 0, ubah: 0 }, harian: { baru: 0, ubah: 0 } };
    if (barisV.length) {
      var tbV = mxTabel_(mxSheet_('TikTokVideo', MX_TT_VIDEO)), lama = {};
      tbV.rows.forEach(function (r) { lama[mxLiveTeks_(r.ID)] = mxLiveTeks_(r.TanggalData instanceof Date ? mxTglIso_(r.TanggalData) : r.TanggalData); });
      // data yang lebih lama dari yang tersimpan tidak menurunkan angka terbaru, tapi tetap masuk riwayat
      var pakai = barisV.filter(function (b) { return !lama[b.ID] || lama[b.ID] <= tglData; });
      pakai.forEach(function (b) { b.TanggalData = tglData; b.Diubah = now; b.DiubahOleh = String(a.nama || ''); });
      out.video = mxGabung_(tbV, 'ID', pakai);
      mxTulisSemua_(tbV);
      var tbR = mxTabel_(mxSheet_('TikTokRiwayat', MX_TT_RIWAYAT));
      mxGabung_(tbR, 'Kunci', barisV.map(function (b) { return { Kunci: b.ID + '|' + tglData, Video_ID: b.ID, Tanggal: tglData, Views: b.Views, Likes: b.Likes, Comments: b.Comments, Shares: b.Shares }; }));
      mxTulisSemua_(tbR);
    }
    if (barisH.length) {
      var tbH = mxTabel_(mxSheet_('TikTokHarian', MX_TT_HARIAN));
      out.harian = mxGabung_(tbH, 'Tanggal', barisH);
      tbH.rows.sort(function (x, y) { return mxTglIso_(x.Tanggal) < mxTglIso_(y.Tanggal) ? -1 : 1; });
      mxTulisSemua_(tbH);
    }
    if (barisA.length) { var tbA = mxTabel_(mxSheet_('TikTokAudiens', MX_TT_AUDIENS)); mxGabung_(tbA, 'Jenis', barisA); mxTulisSemua_(tbA); }
    return response({ status: 'ok', data: out });
  });
}
function getTikTok() {
  var baca = function (n) { var sh = sheet(n); return sh ? mxTabel_(sh).rows : []; };
  var ang = function (v) { return mxLiveAngka_(v); }, tgl = function (v) { return mxTglIso_(v instanceof Date ? v : mxLiveTeks_(v)); };
  var aud = {};
  baca('TikTokAudiens').forEach(function (r) { try { aud[String(r.Jenis)] = JSON.parse(mxLiveTeks_(r.Data)); } catch (e) {} });
  var diubah = '', oleh = '';
  var video = baca('TikTokVideo').map(function (r) {
    if (mxLiveTeks_(r.Diubah) > diubah) { diubah = mxLiveTeks_(r.Diubah); oleh = mxLiveTeks_(r.DiubahOleh); }
    return { id: mxLiveTeks_(r.ID), judul: mxLiveTeks_(r.Judul), link: mxLiveTeks_(r.Link), tanggal: tgl(r.TanggalPost), jam: mxJam_(r.JamPost),
      views: ang(r.Views) || 0, likes: ang(r.Likes) || 0, comments: ang(r.Comments) || 0, shares: ang(r.Shares) || 0, data: tgl(r.TanggalData) };
  }).filter(function (x) { return x.id; });
  var riwayat = baca('TikTokRiwayat').map(function (r) { return { id: mxLiveTeks_(r.Video_ID), t: tgl(r.Tanggal), v: ang(r.Views) || 0, l: ang(r.Likes) || 0, c: ang(r.Comments) || 0, s: ang(r.Shares) || 0 }; });
  var harian = baca('TikTokHarian').map(function (r) {
    if (mxLiveTeks_(r.Diubah) > diubah) diubah = mxLiveTeks_(r.Diubah);
    return { t: tgl(r.Tanggal), views: ang(r.Views), profil: ang(r.ProfileViews), likes: ang(r.Likes), comments: ang(r.Comments), shares: ang(r.Shares),
      followers: ang(r.Followers), fBaru: ang(r.FollowerBaru), penonton: ang(r.Penonton), pBaru: ang(r.PenontonBaru), pLama: ang(r.PenontonLama) };
  }).filter(function (x) { return x.t; }).sort(function (x, y) { return x.t < y.t ? -1 : 1; });
  return response({ status: 'ok', data: { video: video, riwayat: riwayat, harian: harian, audiens: aud, diubah: diubah, oleh: oleh } });
}

// ── GOOGLE REVIEW (V49): dicatat manual, satu catatan per tanggal ──
var MX_GR_HEAD = ['ID', 'Tanggal', 'Rating', 'Jumlah', 'Catatan', 'DicatatOleh', 'DicatatOleh_ID', 'DicatatPada', 'Diubah', 'DiubahOleh'];
function mxGrBaris_(r) {
  return { id: mxLiveTeks_(r.ID), tanggal: mxTglIso_(r.Tanggal instanceof Date ? r.Tanggal : mxLiveTeks_(r.Tanggal)), rating: Number(String(mxLiveTeks_(r.Rating)).replace(',', '.')) || 0,
    jumlah: mxLiveAngka_(r.Jumlah) || 0, catatan: mxLiveTeks_(r.Catatan), oleh: mxLiveTeks_(r.DicatatOleh), olehId: mxLiveTeks_(r.DicatatOleh_ID), pada: mxLiveTeks_(r.DicatatPada) };
}
function getGoogleReview() {
  var sh = sheet('GoogleReview'), rows = sh ? mxTabel_(sh).rows.map(mxGrBaris_).filter(function (x) { return x.id && x.tanggal; }) : [];
  rows.sort(function (a, b) { return a.tanggal < b.tanggal ? -1 : 1; });
  return response({ status: 'ok', data: rows });
}
function simpanGoogleReview(data) {
  var tgl = mxIsoDate_(data.tanggal), rating = Number(String(data.rating == null ? '' : data.rating).replace(',', '.')), jml = Number(String(data.jumlah == null ? '' : data.jumlah).replace(/[.\s]/g, ''));
  if (!tgl) return mxGagal_('Isi tanggal pengecekan');
  if (tgl > mxToday_()) return mxGagal_('Tanggal tidak boleh lewat dari hari ini');
  if (!(rating >= 1 && rating <= 5)) return mxGagal_('Rating harus 1,0 sampai 5,0 (lihat di Google Maps)');
  if (String(data.jumlah == null ? '' : data.jumlah).trim() === '' || !(jml >= 0) || Math.floor(jml) !== jml || jml > 100000) return mxGagal_('Jumlah ulasan harus angka bulat');
  rating = Math.round(rating * 10) / 10;
  var a = data.actor || {}, now = crmSekarang_(), cat = String(data.catatan || '').trim().slice(0, 300), id = String(data.id || '').trim();
  return mxRpKunci_(function () {
    var tb = mxTabel_(mxSheet_('GoogleReview', MX_GR_HEAD)), row = id ? mxCari_(tb, id) : null;
    if (id && !row) return mxGagal_('Catatan tidak ditemukan. Muat ulang halaman.');
    var sama = tb.rows.filter(function (r) { return r !== row && mxGrBaris_(r).tanggal === tgl; })[0];
    if (sama && row) return mxGagal_('Tanggal itu sudah punya catatan. Ubah catatan yang itu saja.');
    if (sama) row = sama;                       // tanggal sama → catatan tanggal itu diperbarui, tidak dobel
    var isi = { Tanggal: tgl, Rating: String(rating), Jumlah: jml, Catatan: cat };
    if (row) { isi.Diubah = now; isi.DiubahOleh = String(a.nama || ''); mxTulis_(tb, row, isi); }
    else { isi.ID = mxRpId_('GRV'); isi.DicatatOleh = String(a.nama || ''); isi.DicatatOleh_ID = String(a.id || ''); isi.DicatatPada = now; row = mxTambah_(tb, isi); }
    return response({ status: 'ok', data: mxGrBaris_(row) });
  });
}
function hapusGoogleReview(data) {
  var sh = sheet('GoogleReview'); if (!sh) return mxGagal_('Catatan tidak ditemukan');
  var tb = mxTabel_(sh), r = mxCari_(tb, data.id);
  if (!r) return mxGagal_('Catatan tidak ditemukan. Muat ulang halaman.');
  sh.deleteRow(r._row);
  return response({ status: 'ok' });
}

// ════════════════════════════════════════════════════
// ASET — pindah lokasi + riwayat (V49). Kode aset & kategori tidak pernah disentuh di sini.
// ════════════════════════════════════════════════════
var MX_MUTASI_HEAD = ['ID', 'Asset_ID', 'Tanggal', 'DariLokasi', 'DariProyek_ID', 'KeLokasi', 'KeProyek_ID', 'PJ_ID', 'Catatan', 'Oleh', 'Oleh_ID', 'DicatatPada'];
var MX_LOKASI_ASET = ['Kantor Situbondo', 'Kantor Malang', 'Workshop', 'Proyek'];
function mxCatatMutasi_(baris) {
  if (!baris.length) return;
  var sh = mxSheet_('AssetMutasi', MX_MUTASI_HEAD), tb = mxTabel_(sh);
  var nilai = baris.map(function (b) { return tb.h.map(function (k) { return mxSel_(b[k] === undefined ? '' : b[k]); }); });
  sh.getRange(sh.getLastRow() + 1, 1, nilai.length, tb.h.length).setValues(nilai);
}
function mxBarisMutasi_(r, lokasi, proyekId, data, i) {
  var a = data.actor || {};
  return { ID: mxRpId_('MTA') + (i ? '-' + i : ''), Asset_ID: String(r.ID), Tanggal: mxIsoDate_(data.tanggal) || mxToday_(), DariLokasi: String(r.Lokasi || ''), DariProyek_ID: String(r.LokasiProyek_ID || ''),
    KeLokasi: lokasi, KeProyek_ID: proyekId, PJ_ID: String(data.pjId || ''), Catatan: String(data.catatanPindah || '').trim().slice(0, 300), Oleh: String(a.nama || ''), Oleh_ID: String(a.id || ''), DicatatPada: crmSekarang_() };
}
function pindahAsset(data) {
  var ids = (Array.isArray(data.ids) ? data.ids : []).map(String).filter(function (x) { return x; }), lokasi = String(data.lokasi || ''), pid = lokasi === 'Proyek' ? String(data.lokasiProyekId || '') : '';
  if (!ids.length) return mxGagal_('Pilih aset yang mau dipindah');
  if (ids.length > 300) return mxGagal_('Maksimal 300 aset sekali pindah');
  if (MX_LOKASI_ASET.indexOf(lokasi) < 0) return mxGagal_('Pilih lokasi tujuan');
  if (lokasi === 'Proyek' && !mxCari_(mxTabel_(sheet('Projects')), pid)) return mxGagal_('Pilih proyek tujuan');
  if (data.tanggal && mxIsoDate_(data.tanggal) > mxToday_()) return mxGagal_('Tanggal pindah tidak boleh lewat dari hari ini');
  return mxRpKunci_(function () {
    var sh = sheet('Assets'), tb = mxTabel_(sh), mau = {}, catat = [], n = 0;
    ids.forEach(function (x) { mau[x] = 1; });
    var cL = tb.h.indexOf('Lokasi'), cP = tb.h.indexOf('LokasiProyek_ID'), cJ = tb.h.indexOf('PenanggungJawab_ID');
    if (cL < 0 || cP < 0) return mxGagal_('Kolom lokasi tidak ada di sheet Assets');
    tb.rows.forEach(function (r) {
      if (!mau[String(r.ID)]) return;
      var samaLok = String(r.Lokasi || '') === lokasi && String(r.LokasiProyek_ID || '') === pid;
      if (samaLok && !(data.pjId && String(r.PenanggungJawab_ID || '') !== String(data.pjId))) return;
      catat.push(mxBarisMutasi_(r, lokasi, pid, data, ++n));
      // hanya sel lokasi & penanggung jawab yang ditulis; kode, nama, kategori tidak disentuh
      sh.getRange(r._row, cL + 1).setValue(lokasi);
      sh.getRange(r._row, cP + 1).setValue(pid);
      if (data.pjId && cJ >= 0) sh.getRange(r._row, cJ + 1).setValue(String(data.pjId));
    });
    if (!n) return mxGagal_('Aset yang dipilih sudah ada di lokasi itu');
    mxCatatMutasi_(catat);
    data.id = ids.slice(0, 20).join(',');
    return response({ status: 'ok', pindah: n });
  });
}
function getAssetMutasi() {
  var sh = sheet('AssetMutasi');
  return response({ status: 'ok', data: sh ? mxTabel_(sh).rows.map(mxObjTeks_).reverse().slice(0, 1500) : [] });
}

// ════════════════════════════════════════════════════
// KEUANGAN (V49) — COA, pengeluaran proyek per akun, opex, RAP, laba rugi
// ════════════════════════════════════════════════════
// Finance proyek  (modul 'finance')  : laba rugi per proyek, invoice, kwitansi, pengeluaran proyek.
// Finance perusahaan (modul 'keuangan'): laba rugi perusahaan per minggu/bulan/kuartal/tahun, opex, COA.
// Pengeluaran proyek tetap di sheet Cashflow (kolom Kategori = nama akun HPP); opex di sheet Opex.
// "Setoran ke HO" (uang klien yang dioper ke Kas HO) dulu ikut dicatat sebagai pengeluaran proyek → bukan biaya:
// dikenali dari teksnya dan tidak dihitung di laba rugi maupun kesehatan proyek.
var MX_COA_HEAD = ['Kode', 'Nama', 'Kelompok', 'Urutan', 'Aktif', 'Diubah', 'DiubahOleh'];
var MX_COA_DEFAULT = [
  ['5-101', 'Material', 'HPP'], ['5-102', 'Jasa tukang harian', 'HPP'], ['5-103', 'Jasa tukang borongan', 'HPP'], ['5-104', 'Subkon', 'HPP'],
  ['5-105', 'Sewa alat', 'HPP'], ['5-106', 'Transport & pengiriman', 'HPP'], ['5-107', 'Operasional lapangan', 'HPP'], ['5-108', 'Survey & cetak', 'HPP'], ['5-199', 'Lain-lain proyek', 'HPP'],
  ['6-101', 'Gaji & tunjangan', 'OPEX'], ['6-102', 'Uang makan & transport tim', 'OPEX'], ['6-103', 'Bonus & THR', 'OPEX'], ['6-104', 'Sewa kantor & workshop', 'OPEX'],
  ['6-105', 'Listrik, air & internet', 'OPEX'], ['6-106', 'ATK & perlengkapan kantor', 'OPEX'], ['6-107', 'Software & langganan', 'OPEX'], ['6-108', 'Marketing & iklan', 'OPEX'],
  ['6-109', 'Perjalanan dinas', 'OPEX'], ['6-110', 'Perawatan aset & kendaraan', 'OPEX'], ['6-111', 'Pajak, legal & perizinan', 'OPEX'], ['6-112', 'Biaya bank & admin', 'OPEX'], ['6-199', 'Lain-lain kantor', 'OPEX']
];
var MX_AKUN_HO = 'Setoran ke HO', MX_AKUN_KOSONG = 'Belum dikategorikan';
var MX_AKUN_LAMA = { 'Upah tukang harian': 'Jasa tukang harian', 'Borongan': 'Jasa tukang borongan', 'Operasional': 'Operasional lapangan', 'Lainnya': 'Lain-lain proyek' };
function mxCoa_() {
  var sh = sheet('COA'), rows = sh ? mxTabel_(sh).rows : [];
  if (!rows.length) return MX_COA_DEFAULT.map(function (x, i) { return { kode: x[0], nama: x[1], kelompok: x[2], urutan: i + 1, aktif: true }; });
  return rows.map(function (r) { return { kode: mxLiveTeks_(r.Kode), nama: mxLiveTeks_(r.Nama), kelompok: mxLiveTeks_(r.Kelompok), urutan: mxNum_(r.Urutan), aktif: String(r.Aktif).toUpperCase() !== 'FALSE' }; })
    .filter(function (x) { return x.kode && x.nama; }).sort(function (a, b) { return a.urutan - b.urutan; });
}
function mxAkunSah_(nama, kelompok) { return mxCoa_().some(function (x) { return x.nama === nama && x.kelompok === kelompok; }); }
function mxAkunCf_(c) {
  var k = mxLiveTeks_(c.Kategori);
  if (k) return MX_AKUN_LAMA[k] || k;
  if (/^\s*HO\b/i.test(mxLiveTeks_(c.Minggu)) || /pembayaran ke HO/i.test(mxLiveTeks_(c.Keterangan))) return MX_AKUN_HO;
  return MX_AKUN_KOSONG;
}
// Tanggal biaya: catatan lama menulis periode sebagai teks ("19-24 Oktober 2026") dan Tanggal = kapan diinput.
// Dipakai hari terakhir periode itu; kalau teksnya bukan tanggal → kolom Tanggal.
var MX_BULAN_ID = { jan: 1, feb: 2, mar: 3, apr: 4, mei: 5, may: 5, jun: 6, jul: 7, agu: 8, agt: 8, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, des: 12, dec: 12 };
function mxTglPeriode_(teks, catat) {
  var iso = mxTglIso_(catat), re = /(\d{1,2})\s+([A-Za-z]{3,})\.?(?:\s*(\d{4})|\s+(\d{2})(?!\d|\s+[A-Za-z]))?/g, m, akhir = null;
  teks = String(teks == null ? '' : teks).replace(/[-–—\/]/g, ' ');
  while ((m = re.exec(teks))) { var b = MX_BULAN_ID[m[2].slice(0, 3).toLowerCase()]; if (b && +m[1] >= 1 && +m[1] <= 31) akhir = { d: +m[1], b: b, y: m[3] ? +m[3] : m[4] ? 2000 + +m[4] : 0 }; }
  if (!akhir) return iso;
  var th = akhir.y || +(iso || mxToday_()).slice(0, 4), t = th + '-' + ('0' + akhir.b).slice(-2) + '-' + ('0' + akhir.d).slice(-2);
  if (!akhir.y && iso && t > mxRpTambahHari_(iso, 45)) t = (th - 1) + t.slice(4);
  return t;
}
// RAP (HPP per item) disimpan terpisah dari sheet RAB, supaya harga pokok tidak ikut terkirim ke portal klien.
var MX_RAP_HEAD = ['RAB_ID', 'Project_ID', 'HargaSatuan', 'Diubah', 'DiubahOleh', 'Asal'];
// ── Harga jual RAB (17 Des 2026) ──
// Sampai 17 Des, RAB proyek build diisi harga pokok. Harga itu disalin ke RAP (rabKeRapJalankan, 17 Des 01.32 WIB),
// lalu Manops mengisi ulang RAB dengan harga jual per item (permintaan Adhim: diisi manual per item).
// Item "belum harga jual" = salinan pindah RAP (atau item lama di proyek yang ikut pindah) yang belum disimpan ulang
// lewat Isi harga jual / ubah harga di form RAB. Portal klien baru menampilkan nilai per kelompok kalau tidak ada lagi.
var MX_RAB_KE_RAP_MS = Date.UTC(2026, 11, 16, 18, 32, 46);   // 17 Des 2026 01.32.46 WIB
var MX_PINDAH_RAP = /^Pindah RAB ke RAP/;
function mxBelumHargaJual_(rab) {
  var sh = sheet('RAP'), pindah = {}, proyek = {}, out = {};
  if (sh) mxTabel_(sh).rows.forEach(function (r) {
    if (MX_PINDAH_RAP.test(mxLiveTeks_(r.Asal)) || MX_PINDAH_RAP.test(mxLiveTeks_(r.DiubahOleh))) { pindah[mxLiveTeks_(r.RAB_ID)] = 1; proyek[mxLiveTeks_(r.Project_ID)] = 1; }
  });
  (rab || []).forEach(function (r) {
    var id = String(r.ID || ''), pid = String(r.Project_ID || '');
    if (!id || mxLiveTeks_(r.HargaJualPada) !== '') return;
    if (pindah[id]) { out[id] = 1; return; }
    // RAP item ini sudah diubah/dihapus sesudah pindah: tetap belum kalau itemnya sudah ada sebelum pindah
    var m = id.match(/^RAB-(\d{12,})/);
    if (proyek[pid] && m && Number(m[1]) < MX_RAB_KE_RAP_MS && mxNum_(r.HargaSatuan) > 0) out[id] = 1;
  });
  return out;
}
function mxRpTeks_(n) { return 'Rp ' + String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
// Simpan harga jual per item RAB (satu kartu). Total = volume × harga; bobot dihitung ulang seperti ubah item RAB.
function simpanHargaJual(data) {
  var pid = String(data.projectId || ''), items = Array.isArray(data.items) ? data.items.slice(0, 1000) : [];
  if (!pid || !items.length) return mxGagal_('Tidak ada harga jual yang dikirim');
  var ubah = {}, err = '';
  items.forEach(function (x) {
    var id = String((x && x.rabId) || ''), v = x && x.harga;
    if (!id) { err = 'Item RAB tidak dikenal. Muat ulang halaman.'; return; }
    if (v === '' || v === null || v === undefined) { err = 'Harga jual tidak boleh kosong'; return; }
    var n = mxNum_(v); if (!(n >= 0 && n <= 1e11)) { err = 'Harga jual harus angka 0 atau lebih'; return; }
    ubah[id] = n;
  });
  if (err) return mxGagal_(err);
  return mxRpKunci_(function () {
    var sh = sheet('RAB'), h = mxEnsureCols_(sh, ['HargaJualPada', 'HargaJualOleh']), v = sh.getDataRange().getValues();
    var c = {}; ['ID', 'Project_ID', 'Volume', 'HargaSatuan', 'Total', 'HargaJualPada', 'HargaJualOleh'].forEach(function (k) { c[k] = h.indexOf(k); });
    var baris = [], ketemu = {};
    for (var i = 1; i < v.length; i++) {
      var id = String(v[i][c.ID]); if (!ubah.hasOwnProperty(id)) continue;
      if (String(v[i][c.Project_ID]) !== pid) return mxGagal_('Item RAB tidak ditemukan di proyek ini. Muat ulang halaman.');
      ketemu[id] = 1; baris.push(i);
    }
    if (Object.keys(ubah).some(function (id) { return !ketemu[id]; })) return mxGagal_('Item RAB tidak ditemukan di proyek ini. Muat ulang halaman.');
    var now = mxSel_(crmSekarang_()), oleh = mxSel_(String((data.actor || {}).nama || '')), lama = 0, baru = 0, beda = 0;
    baris.forEach(function (i) {
      var id = String(v[i][c.ID]), tot = mxNum_(v[i][c.Volume]) * ubah[id];
      lama += mxNum_(v[i][c.Total]); baru += tot; if (mxNum_(v[i][c.HargaSatuan]) !== ubah[id]) beda++;
      sh.getRange(i + 1, c.HargaSatuan + 1).setValue(ubah[id]);
      sh.getRange(i + 1, c.Total + 1).setValue(tot);
      sh.getRange(i + 1, c.HargaJualPada + 1).setValue(now);
      sh.getRange(i + 1, c.HargaJualOleh + 1).setValue(oleh);
    });
    recalcRABBobot(pid);
    data.id = pid;
    MX_LOG_RINGKAS = baris.length + ' item harga jual (' + beda + ' harga berubah) · total ' + mxRpTeks_(lama) + ' → ' + mxRpTeks_(baru);
    return response({ status: 'ok', data: { item: baris.length, berubah: beda, totalLama: lama, totalBaru: baru } });
  });
}
function mxRapPeta_() {
  var sh = sheet('RAP'), o = {};
  if (sh) mxTabel_(sh).rows.forEach(function (r) { var v = mxLiveTeks_(r.HargaSatuan); if (v !== '') o[mxLiveTeks_(r.RAB_ID)] = mxNum_(v); });
  return o;
}
// Ringkasan RAB vs RAP satu proyek. Item tanpa RAP diperkirakan dari target margin supaya totalnya tetap bisa dibaca.
function mxRapRingkas_(items, peta, margin) {
  var o = { rab: 0, rap: 0, rapTerisi: 0, item: 0, terisi: 0, hppProgres: 0, terpasang: 0 };
  items.forEach(function (r) {
    var jual = mxNum_(r.Total), re = Math.max(0, Math.min(100, mxNum_(r.Realisasi))) / 100, ada = peta.hasOwnProperty(String(r.ID));
    var pokok = ada ? mxNum_(r.Volume) * peta[String(r.ID)] : jual * (1 - margin / 100);
    o.item++; o.rab += jual; o.rap += pokok; if (ada) { o.terisi++; o.rapTerisi += pokok; }
    o.hppProgres += pokok * re; o.terpasang += jual * re;
  });
  return o;
}
function getRap(params) {
  var peta = mxRapPeta_(), pid = params && params.projectId ? String(params.projectId) : '', out = {}, belum = {};
  var rab = norm(sheet('RAB').getDataRange().getValues()), semua = mxBelumHargaJual_(rab);
  if (!pid) return response({ status: 'ok', data: peta, belumJual: semua });
  rab.forEach(function (r) { if (String(r.Project_ID) !== pid) return; if (peta.hasOwnProperty(String(r.ID))) out[r.ID] = peta[r.ID]; if (semua[r.ID]) belum[r.ID] = 1; });
  return response({ status: 'ok', data: out, belumJual: belum });
}
function simpanRapProyek(data) {
  var pid = String(data.projectId || ''), items = Array.isArray(data.items) ? data.items.slice(0, 1000) : [];
  if (!pid || !items.length) return mxGagal_('Tidak ada harga RAP yang dikirim');
  var punya = {}, err = '', ubah = {};
  norm(sheet('RAB').getDataRange().getValues()).forEach(function (r) { if (String(r.Project_ID) === pid) punya[String(r.ID)] = 1; });
  items.forEach(function (x) {
    var id = String((x && x.rabId) || ''), v = x && x.harga;
    if (!punya[id]) { err = 'Item RAB tidak ditemukan di proyek ini. Muat ulang halaman.'; return; }
    if (v === '' || v === null || v === undefined) { ubah[id] = ''; return; }
    var n = mxNum_(v); if (!(n >= 0 && n <= 1e11)) { err = 'Harga RAP harus angka 0 atau lebih'; return; }
    ubah[id] = n;
  });
  if (err) return mxGagal_(err);
  return mxRpKunci_(function () {
    var tb = mxTabel_(mxSheet_('RAP', MX_RAP_HEAD)), now = crmSekarang_(), oleh = String((data.actor || {}).nama || '');
    var baris = Object.keys(ubah).map(function (id) { return { RAB_ID: id, Project_ID: pid, HargaSatuan: ubah[id], Diubah: now, DiubahOleh: oleh }; });
    var ix = {}; tb.rows.forEach(function (r) { ix[mxLiveTeks_(r.RAB_ID)] = r; });
    // Tanda salinan "Pindah RAB ke RAP" dipertahankan di kolom Asal supaya status harga jual tidak hilang saat RAP diubah
    baris.forEach(function (b) { var r = ix[b.RAB_ID]; if (r) { if (!mxLiveTeks_(r.Asal) && MX_PINDAH_RAP.test(mxLiveTeks_(r.DiubahOleh))) r.Asal = mxLiveTeks_(r.DiubahOleh); for (var k in b) r[k] = b[k]; } else tb.rows.push(b); });
    tb.rows = tb.rows.filter(function (r) { return mxLiveTeks_(r.HargaSatuan) !== ''; });
    mxTulisSemua_(tb);
    data.id = pid;
    return response({ status: 'ok', data: ubah });
  });
}

// Nilai proyek: nilai kontrak → total RAB jual → paket × luas → invoice yang sudah terbit
function mxNilaiProyek_(p, rabJual, ditagih, sctx, ad) {
  var n = mxNum_(p.NilaiKontrak), tam = ad ? ad.total : 0;   // addendum yang sudah dicek Finance saja
  if (n > 0) return { nilai: n + tam, dari: 'kontrak', awal: n, addendum: tam, menunggu: ad ? ad.menunggu || 0 : 0 };
  if (rabJual > 0) return { nilai: rabJual, dari: 'RAB' };
  var d = sctx.desain[String(p.ID)], pk = d && sctx.paket[String(d.Paket_ID || '')], v = pk ? mxNum_(pk.HargaM2) * mxNum_(d.LuasM2) : 0;
  if (v > 0) return { nilai: v, dari: 'paket' };
  return ditagih > 0 ? { nilai: ditagih, dari: 'invoice' } : { nilai: 0, dari: '' };
}
// Progres proyek dari waktu ke waktu: [[tanggal, persen], …] dari laporan yang disetujui (build: bobot RAB; desain: fase tertinggi)
function mxDeretProgres_(p, prog, rabP, lapB, lapD, sctx, keluarga) {
  var out = [], mulai = mxTglIso_(p.TanggalMulai) || '2026-01-01', akhir = 0;
  function titik(t, v) { v = Math.round(v * 10) / 10; if (v === akhir) return; if (out.length && out[out.length - 1][0] === t) out[out.length - 1][1] = v; else out.push([t, v]); akhir = v; }
  if (prog.tahap === 'Build') {
    var bobot = {}, sb = 0, nyata = {}, pernah = {};
    if (!keluarga) rabP.forEach(function (r) { var b = mxNum_(r.Bobot) || 0; bobot[r.ID] = b; sb += b; });
    // keluarga (induk + bagian): bobot tiap lembar berjumlah 100 sendiri-sendiri, jadi ditimbang nilai item
    if (!(sb > 0)) { sb = 0; rabP.forEach(function (r) { bobot[r.ID] = mxNum_(r.Total); sb += bobot[r.ID]; }); }
    if (!(sb > 0) && keluarga) { sb = 0; rabP.forEach(function (r) { bobot[r.ID] = mxNum_(r.Bobot) || 0; sb += bobot[r.ID]; }); }
    if (!(sb > 0)) return out;
    var rows = lapB.filter(function (l) { return String(l.StatusApproval) === 'Approved' && bobot.hasOwnProperty(l.RAB_ID) && !isNaN(parseFloat(l.ProgressItem)); })
      .map(function (l, i) { return { t: mxTglIso_(l.TanggalLaporan || l.Tanggal), id: l.RAB_ID, v: Math.max(0, Math.min(100, parseFloat(l.ProgressItem))), i: i }; })
      .filter(function (x) { return x.t; }).sort(function (a, b) { return a.t < b.t ? -1 : a.t > b.t ? 1 : a.i - b.i; });
    rows.forEach(function (x) { pernah[x.id] = 1; });
    // realisasi yang diisi langsung tanpa laporan → dianggap sudah ada sejak proyek mulai
    rabP.forEach(function (r) { if (!pernah[r.ID]) { var v = Math.max(0, Math.min(100, mxNum_(r.Realisasi))); if (v > 0) nyata[r.ID] = v; } });
    var hitung = function () { var s = 0; for (var k in nyata) s += bobot[k] * nyata[k] / 100; return s / sb * 100; };
    if (Object.keys(nyata).length) titik(mulai, hitung());
    rows.forEach(function (x, i) { nyata[x.id] = x.v; if (i === rows.length - 1 || rows[i + 1].t !== x.t) titik(x.t, hitung()); });
    return out;
  }
  var bf = mxBobotProyek_(String(p.ID), sctx), fase = {};
  lapD.filter(function (l) { return String(l.StatusApproval) === 'Approved'; }).map(function (l, i) { return { t: mxTglIso_(l.Tanggal), f: mxFaseDesain_(l.FaseDesign), v: Math.max(0, Math.min(100, mxNum_(l.Persentase))), i: i }; })
    .filter(function (x) { return x.t && bf.hasOwnProperty(x.f); }).sort(function (a, b) { return a.t < b.t ? -1 : a.t > b.t ? 1 : a.i - b.i; })
    .forEach(function (x) { if (x.v > (fase[x.f] || 0)) fase[x.f] = x.v; var s = 0; for (var k in fase) s += bf[k] * fase[k] / 100; titik(x.t, s); });
  return out;
}
// Semua bahan laba rugi proyek; pengelompokan per minggu/bulan/kuartal/tahun dihitung di halaman.
function getKeuanganProyek() {
  var baca = function (n) { var sh = sheet(n); return sh ? norm(sh.getDataRange().getValues()) : []; };
  var grup = function (rows, k) { var o = {}; rows.forEach(function (r) { var x = String(r[k] || ''); (o[x] = o[x] || []).push(r); }); return o; };
  var set = mxSetelan_(), margin = mxTargetMargin_(set), sctx = mxStudioKonteks_(), peta = mxRapPeta_();
  var pr = baca('Projects'), km = mxIndukMap_(pr), addN = mxAddendumNilai_(km);
  // bagian dihitung ke induknya: RAB, laporan, uang masuk, dan biaya dikelompokkan per keluarga
  var grupK = function (rows) { var o = {}; rows.forEach(function (r) { var x = mxAkar_(km, r.Project_ID); (o[x] = o[x] || []).push(r); }); return o; };
  var rab = grupK(baca('RAB')), lb = grupK(baca('LaporanBuild')), ld = grup(baca('LaporanDesign'), 'Project_ID');
  var inv = mxInvTabel_().rows, kwi = mxKwiTabel_().rows, masuk = [], tagih = {}, piutang = {};
  var kwiInv = {}; kwi.forEach(function (k) { if (String(k.Status || 'Aktif') !== 'Batal') (kwiInv[String(k.Invoice_ID)] = kwiInv[String(k.Invoice_ID)] || []).push(k); });
  inv.forEach(function (i) {
    if (['Draft', 'Batal'].indexOf(String(i.StatusDok || '').trim()) >= 0) return;
    var pid = mxAkar_(km, i.Project_ID), b = mxBayarInvoice_(i, kwi), ket = String(i.Termin || '');
    tagih[pid] = (tagih[pid] || 0) + b.total; piutang[pid] = (piutang[pid] || 0) + b.sisa;
    if (kwiInv[String(i.ID)]) kwiInv[String(i.ID)].forEach(function (k) { masuk.push({ pid: pid, t: mxTglIso_(k.TanggalBayar), n: mxNum_(k.Jumlah), ket: ket }); });
    else if (b.dibayar > 0) masuk.push({ pid: pid, t: b.akhir || mxTglIso_(i.TanggalKirim), n: b.dibayar, ket: ket });
  });
  var biaya = baca('Cashflow').filter(function (c) { return mxNum_(c.Keluar) > 0; }).map(function (c) {
    var asal = String(c.Project_ID || ''), akar = asal ? mxAkar_(km, asal) : '';
    return { id: String(c.ID), pid: akar, asal: akar !== asal ? mxNamaKeluarga_(km, asal) : '', t: mxTglPeriode_(c.Minggu, c.Tanggal), akun: mxAkunCf_(c), n: mxNum_(c.Keluar), ket: String(c.Keterangan || ''), per: String(c.Minggu || ''), catat: mxTglIso_(c.Tanggal), rek: mxLiveTeks_(c.Rekening), fk: /^(FK|KK):/.test(mxLiveTeks_(c.Ref)) ? 1 : 0, sumber: /^FK:/.test(mxLiveTeks_(c.Ref)) ? 'Faktur' : /^KK:/.test(mxLiveTeks_(c.Ref)) ? 'Petty cash' : '' };
  });
  var proyek = pr.filter(function (p) { return p.ID && km.induk[String(p.ID)] === String(p.ID); }).map(function (p) {
    var id = String(p.ID), rp = rab[id] || [], kel = mxPunyaBagian_(km, id), prog = mxProgresProyek_(p, rp, ld[id] || [], sctx, kel ? mxAnggota_(km, id) : null);
    var rk = mxRapRingkas_(rp, peta, margin), nl = mxNilaiProyek_(p, rk.rab, tagih[id] || 0, sctx, addN[id]);
    return { id: id, nama: String(p.NamaProyek || ''), klien: String(p.NamaKlien || ''), tipe: String(p.TipeProyek || ''), layanan: String(p.TipeLayanan || ''), status: String(p.StatusProyek || 'Aktif'), mulai: mxTglIso_(p.TanggalMulai),
      nilai: nl.nilai, nilaiDari: nl.dari, rab: rk.rab, rap: Math.round(rk.rap), rapItem: rk.item, rapTerisi: rk.terisi, hppProgres: Math.round(rk.hppProgres),
      tahap: prog.tahap, progres: prog.progres || 0, ditagih: tagih[id] || 0, piutang: piutang[id] || 0, deret: mxDeretProgres_(p, prog, rp, lb[id] || [], ld[id] || [], sctx, kel),
      nilaiAwal: nl.awal || 0, addendum: nl.addendum || 0, addendumMenunggu: nl.menunggu || 0, bagian: (km.anak[id] || []).length };
  });
  return response({ status: 'ok', data: { hariIni: mxToday_(), mulaiBuku: mxBbMulai_(set), targetMargin: margin, proyek: proyek, biaya: biaya, masuk: masuk, akunHO: MX_AKUN_HO, akunKosong: MX_AKUN_KOSONG,
    coa: mxCoa_().filter(function (x) { return x.kelompok === 'HPP'; }) } });
}

// ── Pengeluaran proyek per akun ──
function mxBarisBiaya_(list, kelompok) {
  var out = [], err = '', akun = {};
  mxCoa_().forEach(function (x) { if (x.kelompok === kelompok && x.aktif) akun[x.nama] = 1; });
  if (kelompok === 'HPP') akun[MX_AKUN_HO] = 1;
  (Array.isArray(list) ? list : []).slice(0, 40).forEach(function (b, i) {
    if (err) return;
    var nm = String((b && b.akun) || '').trim(), n = Math.round(mxNum_(b && b.jumlah)), ket = String((b && b.ket) || '').trim().slice(0, 500);
    if (!nm && !n && !ket) return;
    if (!akun[nm]) { err = 'Baris ' + (i + 1) + ': pilih akun biayanya'; return; }
    if (!(n > 0)) { err = 'Baris ' + (i + 1) + ' (' + nm + '): nominal harus lebih dari 0'; return; }
    out.push({ akun: nm, n: n, ket: ket, sebar: String((b && b.sebar) || '') === 'bulan' ? 'bulan' : '' });
  });
  if (!err && !out.length) err = 'Isi minimal satu baris biaya';
  return { baris: out, err: err };
}
function addCashflowBatch(data) {
  var tgl = mxIsoDate_(data.tgl), pid = String(data.projectId || ''), x = mxBarisBiaya_(data.baris, 'HPP'), ref = String(data.ref || '').replace(/[^\w-]/g, '').slice(0, 40);
  if (!tgl) return mxGagal_('Tanggal wajib diisi');
  if (tgl > mxToday_()) return mxGagal_('Tanggal tidak boleh lewat dari hari ini');
  if (!pid || !mxCari_(mxTabel_(sheet('Projects')), pid)) return mxGagal_('Pilih proyeknya dulu');
  if (x.err) return mxGagal_(x.err);
  // Sejak buku dimulai (1 Jan 2027): hanya koreksi oleh Finance, wajib alasan & rekening; "Setoran ke HO" lewat Pindah dana (18 Des 2026)
  var cekM = mxBbCekManual_(data, tgl, ''), manual = tgl >= mxBbMulai_(mxSetelan_());
  if (cekM) return mxGagal_(cekM);
  if (manual && x.baris.some(function (b) { return b.akun === MX_AKUN_HO; })) return mxGagal_('Setoran ke HO dicatat lewat Buku besar → Pindah dana');
  return mxRpKunci_(function () {
    var sh = sheet('Cashflow'), h = mxEnsureCols_(sh, ['Oleh', 'Ref', 'Rekening', 'Alasan']);
    if (ref) { var cR = h.indexOf('Ref'), ada = sh.getDataRange().getValues().some(function (r, i) { return i > 0 && String(r[cR] || '') === ref; }); if (ada) return response({ status: 'ok', duplikat: true }); }
    // Peringatan dobel: biaya sama yang sudah tercatat otomatis dari faktur / petty cash (±7 hari, proyek sama)
    if (!data.abaikanDobel) {
      var kmD = mxIndukMapSheet_(), akarD = mxAkar_(kmD, pid), rowsD = mxTabel_(sh).rows, mirip = [];
      x.baris.forEach(function (b) { mirip = mirip.concat(mxBbMirip_(rowsD, function (r) { return mxAkar_(kmD, mxLiveTeks_(r.Project_ID)) === akarD; }, b.n, tgl, 'Keluar', 'Tanggal', 'Ref')); });
      if (mirip.length) return mxBbDobel_(mirip);
    }
    var base = nowId(), oleh = String((data.actor || {}).nama || '');
    var nilai = x.baris.map(function (b, i) {
      var o = { ID: 'CF-' + base + '-' + i, Project_ID: pid, Minggu: '', Tanggal: tgl, Masuk: '0', Keluar: b.n, Kategori: b.akun, Keterangan: b.ket, Oleh: oleh, Ref: ref,
        Rekening: manual ? String(data.rekening) : '', Alasan: manual ? String(data.alasan || '').trim().slice(0, 300) : '' };
      return h.map(function (k) { return mxSel_(o[k] === undefined ? '' : o[k]); });
    });
    sh.getRange(sh.getLastRow() + 1, 1, nilai.length, h.length).setValues(nilai);
    data.id = 'CF-' + base;
    return response({ status: 'ok', jumlah: nilai.length });
  });
}
// Catatan lama yang campur (mis. "bahan material + upah tukang") dipecah per akun; totalnya harus sama.
function pecahCashflow(data) {
  var x = mxBarisBiaya_(data.baris, 'HPP');
  if (x.err) return mxGagal_(x.err);
  return mxRpKunci_(function () {
    var sh = sheet('Cashflow'), h = mxEnsureCols_(sh, ['Oleh', 'Ref']), tb = mxTabel_(sh), r = mxCari_(tb, data.id);
    if (!r) return mxGagal_('Catatan tidak ditemukan. Muat ulang halaman.');
    if (mxCfDariFaktur_(r)) return mxGagal_(MX_CF_DARI_FAKTUR);
    var cekP = mxBbCekManual_({ actor: data.actor, alasan: 'pecah per akun', rekening: 'BCA HO' }, mxTglPeriode_(mxLiveTeks_(r.Minggu), r.Tanggal instanceof Date ? r.Tanggal : mxLiveTeks_(r.Tanggal)), '');
    if (cekP) return mxGagal_(cekP);
    var total = x.baris.reduce(function (t, b) { return t + b.n; }, 0), asal = Math.round(mxNum_(r.Keluar));
    if (total !== asal) return mxGagal_('Jumlah pecahan ' + mxRpTeks_(total) + ' belum sama dengan catatan asal ' + mxRpTeks_(asal));
    var base = nowId(), ketAsal = String(r.Keterangan || '');
    var tambahan = x.baris.slice(1).map(function (b, i) {
      var o = { ID: 'CF-' + base + '-' + i, Project_ID: r.Project_ID, Minggu: r.Minggu, Tanggal: r.Tanggal, Masuk: '0', Keluar: b.n, Kategori: b.akun, Keterangan: b.ket || ketAsal, Oleh: String((data.actor || {}).nama || ''), Rekening: r.Rekening || '', Alasan: r.Alasan || '' };
      return h.map(function (k) { return mxSel_(o[k] === undefined ? '' : o[k]); });
    });
    mxTulis_(tb, r, { Keluar: x.baris[0].n, Kategori: x.baris[0].akun, Keterangan: x.baris[0].ket || ketAsal });
    if (tambahan.length) sh.getRange(sh.getLastRow() + 1, 1, tambahan.length, h.length).setValues(tambahan);
    return response({ status: 'ok', jumlah: x.baris.length });
  });
}

// ── Opex perusahaan ──
var MX_OPEX_OTOMATIS = 'Catatan ini dibuat otomatis dari faktur PR kantor / tagihan / petty cash. Ubah lewat menu Pembelian.';
var MX_OPEX_HEAD = ['ID', 'Tanggal', 'Akun', 'Jumlah', 'Keterangan', 'Sebar', 'Oleh', 'Oleh_ID', 'DicatatPada', 'Diubah', 'DiubahOleh', 'Ref'];
function mxOpexBaris_(r) {
  var ref = mxLiveTeks_(r.Ref);
  return { id: mxLiveTeks_(r.ID), t: mxTglIso_(r.Tanggal instanceof Date ? r.Tanggal : mxLiveTeks_(r.Tanggal)), akun: mxLiveTeks_(r.Akun), n: mxNum_(r.Jumlah), ket: mxLiveTeks_(r.Keterangan), sebar: mxLiveTeks_(r.Sebar), oleh: mxLiveTeks_(r.Oleh), rek: mxLiveTeks_(r.Rekening), asal: /^BK:/.test(ref) ? 'Biaya kantor' : /^KK:/.test(ref) ? 'Petty cash' : /^FK:/.test(ref) ? 'Faktur' : '' };
}
function getOpex() {
  var sh = sheet('Opex');
  return response({ status: 'ok', data: { opex: sh ? mxTabel_(sh).rows.map(mxOpexBaris_).filter(function (x) { return x.id && x.t; }) : [], coa: mxCoa_(), mulaiBuku: mxBbMulai_(mxSetelan_()) } });
}
function simpanOpex(data) {
  var tgl = mxIsoDate_(data.tgl), x = mxBarisBiaya_(data.baris, 'OPEX'), ref = String(data.ref || '').replace(/[^\w-]/g, '').slice(0, 40), id = String(data.id || '').trim(), a = data.actor || {};
  if (!tgl) return mxGagal_('Tanggal wajib diisi');
  if (tgl > mxRpTambahHari_(mxToday_(), 31)) return mxGagal_('Tanggal terlalu jauh ke depan');
  if (x.err) return mxGagal_(x.err);
  return mxRpKunci_(function () {
    var sh = mxSheet_('Opex', MX_OPEX_HEAD.concat(['Rekening', 'Alasan'])), tb = mxTabel_(sh), mulai = mxBbMulai_(mxSetelan_());
    if (id) {
      var r = mxCari_(tb, id); if (!r) return mxGagal_('Catatan opex tidak ditemukan. Muat ulang halaman.');
      if (/^(BK|KK|FK):/.test(mxLiveTeks_(r.Ref))) return mxGagal_(MX_OPEX_OTOMATIS);
      var cekU = mxBbCekManual_(data, tgl, mxBbTgl_(r.Tanggal)); if (cekU) return mxGagal_(cekU);
      var isiU = { Tanggal: tgl, Akun: x.baris[0].akun, Jumlah: x.baris[0].n, Keterangan: x.baris[0].ket, Sebar: x.baris[0].sebar, Diubah: crmSekarang_(), DiubahOleh: String(a.nama || '') };
      if (tgl >= mulai || mxBbTgl_(r.Tanggal) >= mulai) { isiU.Rekening = String(data.rekening); isiU.Alasan = String(data.alasan || '').trim().slice(0, 300); }
      mxTulis_(tb, r, isiU);
      return response({ status: 'ok', jumlah: 1 });
    }
    // Sejak buku dimulai, opex per transaksi lewat PR kantor / tagihan rutin / petty cash; manual hanya koreksi Finance dengan alasan & rekening
    var cekM = mxBbCekManual_(data, tgl, ''), manual = tgl >= mulai; if (cekM) return mxGagal_(cekM);
    if (ref && tb.rows.some(function (r2) { return mxLiveTeks_(r2.Ref) === ref; })) return response({ status: 'ok', duplikat: true });
    if (!data.abaikanDobel) {
      var mirip = [];
      x.baris.forEach(function (b) { mirip = mirip.concat(mxBbMirip_(tb.rows, function () { return true; }, b.n, tgl, 'Jumlah', 'Tanggal', 'Ref')); });
      if (mirip.length) return mxBbDobel_(mirip);
    }
    var base = nowId(), now = crmSekarang_();
    var nilai = x.baris.map(function (b, i) {
      var o = { ID: 'OPX-' + base + '-' + i, Tanggal: tgl, Akun: b.akun, Jumlah: b.n, Keterangan: b.ket, Sebar: b.sebar, Oleh: String(a.nama || ''), Oleh_ID: String(a.id || ''), DicatatPada: now, Ref: ref,
        Rekening: manual ? String(data.rekening) : '', Alasan: manual ? String(data.alasan || '').trim().slice(0, 300) : '' };
      return tb.h.map(function (k) { return mxSel_(o[k] === undefined ? '' : o[k]); });
    });
    sh.getRange(sh.getLastRow() + 1, 1, nilai.length, tb.h.length).setValues(nilai);
    data.id = 'OPX-' + base;
    return response({ status: 'ok', jumlah: nilai.length });
  });
}
function hapusOpex(data) {
  var sh = sheet('Opex'); if (!sh) return mxGagal_('Catatan opex tidak ditemukan');
  var tb = mxTabel_(sh), r = mxCari_(tb, data.id);
  if (!r) return mxGagal_('Catatan opex tidak ditemukan. Muat ulang halaman.');
  if (/^(BK|KK|FK):/.test(mxLiveTeks_(r.Ref))) return mxGagal_(MX_OPEX_OTOMATIS);
  MX_LOG_RINGKAS = 'Hapus opex ' + mxBbTgl_(r.Tanggal) + ' · ' + mxRpTeks_(mxNum_(r.Jumlah)) + ' · ' + mxLiveTeks_(r.Akun) + ' · ' + mxLiveTeks_(r.Keterangan).slice(0, 80);
  sh.deleteRow(r._row);
  return response({ status: 'ok' });
}
// ── COA (daftar akun) ──
function simpanCoa(data) {
  var list = Array.isArray(data.akun) ? data.akun : [], bersih = [], kd = {}, nm = {}, err = '';
  if (!list.length || list.length > 80) return mxGagal_('Daftar akun kosong atau terlalu banyak');
  list.forEach(function (x, i) {
    if (err) return;
    var kode = String(x.kode || '').trim().slice(0, 12), nama = String(x.nama || '').replace(/\s+/g, ' ').trim().slice(0, 50), kel = String(x.kelompok || '');
    if (!kode || !nama) { err = 'Baris ' + (i + 1) + ': kode dan nama akun wajib diisi'; return; }
    if (['HPP', 'OPEX'].indexOf(kel) < 0) { err = 'Kelompok akun ' + nama + ' harus HPP atau OPEX'; return; }
    if (kd[kode]) { err = 'Kode ' + kode + ' dipakai dua kali'; return; }
    if (nm[nama.toLowerCase()] || nama === MX_AKUN_HO || nama === MX_AKUN_KOSONG) { err = 'Nama akun "' + nama + '" sudah dipakai'; return; }
    kd[kode] = 1; nm[nama.toLowerCase()] = 1;
    bersih.push({ kode: kode, nama: nama, kelompok: kel, aktif: !(x.aktif === false || String(x.aktif).toUpperCase() === 'FALSE') });
  });
  if (err) return mxGagal_(err);
  return mxRpKunci_(function () {
    var lama = {}, ganti = {}, adaKode = {};
    mxCoa_().forEach(function (x) { lama[x.kode] = x; });
    bersih.forEach(function (b) { adaKode[b.kode] = 1; if (lama[b.kode] && lama[b.kode].nama !== b.nama) ganti[lama[b.kode].nama] = b.nama; });
    var cf = mxTabel_(sheet('Cashflow')), opSh = sheet('Opex'), op = opSh ? mxTabel_(opSh) : { rows: [], h: [] }, dipakai = {};
    cf.rows.forEach(function (r) { dipakai[mxAkunCf_(r)] = 1; }); op.rows.forEach(function (r) { dipakai[mxLiveTeks_(r.Akun)] = 1; });
    var hilang = Object.keys(lama).filter(function (k) { return !adaKode[k] && dipakai[lama[k].nama]; });
    if (hilang.length) return mxGagal_('Akun ' + hilang.map(function (k) { return lama[k].nama; }).join(', ') + ' sudah dipakai catatan biaya. Nonaktifkan saja, jangan dihapus.');
    // ganti nama akun → catatan lama ikut memakai nama baru
    if (Object.keys(ganti).length) {
      var cK = cf.h.indexOf('Kategori'), cA = op.h.indexOf('Akun');
      cf.rows.forEach(function (r) { var k = mxLiveTeks_(r.Kategori); k = MX_AKUN_LAMA[k] || k; if (k && ganti[k] && cK >= 0) cf.sh.getRange(r._row, cK + 1).setValue(mxSel_(ganti[k])); });
      op.rows.forEach(function (r) { var k = mxLiveTeks_(r.Akun); if (ganti[k] && cA >= 0) op.sh.getRange(r._row, cA + 1).setValue(mxSel_(ganti[k])); });
    }
    var tb = mxTabel_(mxSheet_('COA', MX_COA_HEAD)), now = crmSekarang_(), oleh = String((data.actor || {}).nama || '');
    tb.rows = bersih.map(function (b, i) { return { Kode: b.kode, Nama: b.nama, Kelompok: b.kelompok, Urutan: i + 1, Aktif: b.aktif ? 'TRUE' : 'FALSE', Diubah: now, DiubahOleh: oleh }; });
    mxTulisSemua_(tb);
    return response({ status: 'ok', data: mxCoa_() });
  });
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
  var ubah = {
    Judul: data.judul, Kategori: data.kategori, Divisi: data.divisi || '',
    Deskripsi: data.deskripsi || '', LinkDokumen: data.linkDokumen,
    Tag: data.tag || '', Versi: data.versi || '1.0',
    SubKategori: data.subKategori || ''
  };
  // Dokumen yang ditolak lalu diperbaiki masuk antrean review lagi (catatan penolakan tetap tersimpan)
  if (cur && String(cur.data[cur.headers.indexOf('StatusApproval')]) === 'Rejected') ubah.StatusApproval = 'Pending Review';
  updateCols('SOP', data.id, ubah);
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
  const allProjects = norm(sheet('Projects').getDataRange().getValues()), km = mxIndukMap_(allProjects);
  const myProjects = allProjects.filter(p => String(p['NamaKlien']).toLowerCase().trim() === String(namaKlien).toLowerCase().trim() && km.induk[String(p['ID'])] === String(p['ID']));
  const projIds = myProjects.map(p => p['ID']);
  // Bagian (lembar kerja) tidak tampil sebagai proyek sendiri: barisnya dipindah ke induk, kelompoknya = grup/bagian,
  // bobot dihitung ulang terhadap seluruh keluarga (ditimbang nilai) supaya progres per grup di portal benar.
  const famIds = {}, famRab = {};
  myProjects.forEach(p => { const id = String(p['ID']); famIds[id] = id; (km.anak[id] || []).forEach(b => { famIds[b] = id; }); });
  const keIndukP = r => { const akar = famIds[String(r['Project_ID'])]; if (!akar || akar === String(r['Project_ID'])) return r; const o = Object.assign({}, r); o['Project_ID'] = akar; return o; };
  const rabSemua = norm(sheet('RAB').getDataRange().getValues());
  const rab = rabSemua.filter(r => famIds[String(r['Project_ID'])]).map(r => {
    const pid = String(r['Project_ID']), akar = famIds[pid];
    if (!mxPunyaBagian_(km, akar)) return r;
    const o = Object.assign({}, r);
    o['Project_ID'] = akar;
    o['KelompokPekerjaan'] = pid === akar ? MX_GRUP_UTAMA : (String(km.ada[pid]['Grup'] || '').trim() || String(km.ada[pid]['NamaProyek'] || ''));
    famRab[akar] = (famRab[akar] || 0) + mxNum_(r['Total']);
    return o;
  });
  rab.forEach(r => { const t = famRab[String(r['Project_ID'])]; if (t) r['Bobot'] = String(Math.round(mxNum_(r['Total']) / t * 10000) / 100); });
  const lapDesign = norm(sheet('LaporanDesign').getDataRange().getValues()).filter(r => famIds[String(r['Project_ID'])] && r['StatusApproval'] === 'Approved').map(keIndukP);
  const lapBuild = norm(sheet('LaporanBuild').getDataRange().getValues()).filter(r => famIds[String(r['Project_ID'])] && r['StatusApproval'] === 'Approved').map(r => {
    const akar = famIds[String(r['Project_ID'])]; if (akar === String(r['Project_ID'])) return r;
    const o = keIndukP(r); o['NamaItem'] = String(km.ada[String(r['Project_ID'])]['NamaProyek'] || '') + ' · ' + String(r['NamaItem'] || ''); return o;
  });
  const meetings = norm(sheet('Meetings').getDataRange().getValues()).filter(r => {
    return famIds[String(r['Project_ID'])] && r['VisibleToClient'] === 'Yes';
  }).map(keIndukP);
  // Draft & invoice batal tidak pernah tampil ke klien; kolom internal (catatan, pembuat) tidak dikirim
  const KOLOM_INV_KLIEN = ['ID', 'Project_ID', 'NoInvoice', 'Termin', 'Nominal', 'TanggalKirim', 'JatuhTempo', 'StatusBayar', 'TanggalLunas', 'Dibayar', 'AdjBayar'];
  const invoices = norm(sheet('Invoice').getDataRange().getValues())
    .filter(r => famIds[String(r['Project_ID'])] && ['Draft', 'Batal'].indexOf(String(r['StatusDok'] || '').trim()) < 0)
    .map(r => { const o = {}; KOLOM_INV_KLIEN.forEach(k => { if (r[k] !== undefined) o[k] = r[k]; }); return keIndukP(o); });
  const files = norm(sheet('ClientFiles').getDataRange().getValues()).filter(r => famIds[String(r['Project_ID'])]).map(keIndukP);
  // Progres dihitung server dengan rumus yang sama dengan hub tim (getProgresProyek)
  const progres = {};
  const sctx = mxStudioKonteks_();
  myProjects.forEach(p => { const id = String(p['ID']), kel = mxPunyaBagian_(km, id); progres[id] = mxProgresProyek_(p, kel ? rabSemua : rab, lapDesign, sctx, kel ? mxAnggota_(km, id) : null); if (kel) progres[id].grup = mxRingkasGrup_(km, id, rabSemua); });
  // Nilai RAB (harga jual) per kelompok, hanya kalau semua item proyek sudah berisi harga jual (17 Des 2026).
  // Harga per item tidak pernah dikirim ke klien; selama masih ada harga pokok, nilai tidak dikirim sama sekali.
  const belumJual = mxBelumHargaJual_(rabSemua), nilaiRab = {};
  myProjects.forEach(p => { nilaiRab[String(p['ID'])] = { siap: true, total: 0, kelompok: {} }; });
  rab.forEach(r => {
    const x = nilaiRab[String(r['Project_ID'])]; if (!x) return;
    if (belumJual[String(r['ID'])]) x.siap = false;
    const t = mxNum_(r['Total']), k = String(r['KelompokPekerjaan'] || '').trim() || 'Lainnya';
    x.total += t; x.kelompok[k] = (x.kelompok[k] || 0) + t;
  });
  Object.keys(nilaiRab).forEach(id => {
    const x = nilaiRab[id];
    if (!x.siap || !(x.total > 0)) { nilaiRab[id] = { siap: false }; return; }
    x.total = Math.round(x.total); Object.keys(x.kelompok).forEach(k => { x.kelompok[k] = Math.round(x.kelompok[k]); });
  });
  const RAB_KLIEN = ['ID', 'Project_ID', 'KelompokPekerjaan', 'NamaItem', 'Volume', 'Satuan', 'Bobot', 'Realisasi'];
  const rabKlien = rab.map(r => { const o = {}; RAB_KLIEN.forEach(k => { if (r[k] !== undefined) o[k] = r[k]; }); return o; });

  return response({
    status: 'ok',
    data: {
      access: acc,
      projects: myProjects,
      rab: rabKlien,
      nilaiRab: nilaiRab,
      lapDesign: lapDesign,
      lapBuild: lapBuild,
      meetings: meetings,
      invoices: invoices,
      files: files,
      progres: progres
    }
  });
}

function getClientChat(params) {
  const token = params.token;
  if (!token) return response({ status: 'error', message: 'Token tidak valid' });
  const rows = norm(sheet('ClientChat').getDataRange().getValues());
  // Tim (lewat sesi, modul Client Portal): token=all → semua percakapan dalam 1 panggilan.
  // Portal klien tidak bisa memakai ini (getClientChatPublic_ menolak token yang tidak aktif).
  if (token === 'all') return response({ status: 'ok', data: rows, semua: true });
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

// Balasan tim ke klien (halaman Client Portal). Pengirim diambil dari sesi, bukan dari browser.
// Membalas = sudah membaca: pesan klien di percakapan itu ikut ditandai dibaca.
function balasChatKlien(data) {
  var acc = clientAccessByToken_(data.token);
  if (!acc) return mxGagal_('Akses portal klien ini sudah tidak aktif');
  var pesan = String(data.pesan || '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, 2000);
  if (!pesan) return mxGagal_('Pesan kosong');
  var sh = sheet('ClientChat'), id = 'CHT-' + nowId();
  var nama = (data.actor && data.actor.nama) || 'Tim Moona';
  sh.appendRow([id, data.token, acc['NamaKlien'] || '', String(data.projectId || '').slice(0, 40), mxSel_(nama), 'Tim', mxSel_(pesan), nowStr(), 'Yes']);
  var rows = sh.getDataRange().getValues(), h = rows[0].map(function (x) { return String(x).trim(); });
  var cTok = h.indexOf('Token'), cRole = h.indexOf('Role'), cBaca = h.indexOf('DibacaOlehTim');
  if (cTok >= 0 && cBaca >= 0) {
    for (var i = 1; i < rows.length; i++) {
      if (rows[i][cTok] === data.token && (cRole < 0 || rows[i][cRole] === 'Klien') && rows[i][cBaca] !== 'Yes') sh.getRange(i + 1, cBaca + 1).setValue('Yes');
    }
  }
  data.id = id;
  return response({ status: 'ok', id: id, pengirim: nama });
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

// Catat tanggal tugas selesai (untuk "tenggat fase tepat waktu" di Studio desain). Kosong lagi kalau dibuka ulang.
function mxTugasSelesaiPada_(id, status) {
  var sh = sheet('TaskAssign'); if (!sh) return;
  mxEnsureCols_(sh, ['SelesaiPada']);
  var tb = mxTabel_(sh), r = mxCari_(tb, id); if (!r) return;
  var c = tb.h.indexOf('SelesaiPada'), ada = String(r.SelesaiPada || '').trim();
  if (status === 'Selesai' && !ada) sh.getRange(r._row, c + 1).setValue(mxSel_(mxToday_()));
  else if (status && status !== 'Selesai' && ada) sh.getRange(r._row, c + 1).setValue('');
}
function updateTaskAssign(data) {
  mxTugasSelesaiPada_(data.id, data.status || 'Belum mulai');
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
  mxTugasSelesaiPada_(data.id, data.status);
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
  if (data.lokasi !== undefined) {
    const lama = mxCari_(mxTabel_(sheet('Assets')), data.id), pidBaru = String(data.lokasi) === 'Proyek' ? String(data.lokasiProyekId || '') : '';
    if (lama && (String(lama.Lokasi || '') !== String(data.lokasi) || String(lama.LokasiProyek_ID || '') !== pidBaru))
      mxCatatMutasi_([mxBarisMutasi_(lama, String(data.lokasi), pidBaru, { actor: data.actor, catatanPindah: 'Lewat form Edit' })]);
  }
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
  if (a === 'backupHarian' || a === 'pengingatHarian') return 'Sistem';
  if (/Opex$|Coa$|^simpanRapProyek$/.test(a)) return 'Finance';
  if (/Kantong$|PindahDana$|Jurnal$|SaldoAwal$|MulaiBuku$/.test(a)) return 'Buku besar';
  if (/TikTok|GoogleReview/.test(a)) return 'Content';
  if (a.indexOf('Lead') >= 0 || a.indexOf('FollowUp') >= 0 || /^crm/.test(a)) return 'CRM';
  if (a.indexOf('Project') >= 0 || a.indexOf('RAB') >= 0) return 'Projects';
  if (a.indexOf('LaporanDesign') >= 0) return 'Laporan Design';
  if (a.indexOf('LaporanBuild') >= 0 || a === 'uploadFoto') return 'Laporan Build';
  if (a.indexOf('Meeting') >= 0 || a.indexOf('ActionItem') >= 0 || a.indexOf('ActionStatus') >= 0) return 'Meetings';
  if (a.indexOf('Invoice') >= 0 || a.indexOf('Cashflow') >= 0) return 'Finance';
  if (a.indexOf('Kwitansi') >= 0 || a.indexOf('Pembayaran') >= 0 || a.indexOf('BuktiBayar') >= 0 || a.indexOf('Keuangan') >= 0) return 'Finance';
  if (a.indexOf('Content') >= 0 || a.indexOf('Sosmed') >= 0 || a.indexOf('Konten') >= 0 || a.indexOf('LaporanLive') >= 0) return 'Content';
  if (a.indexOf('Desain') >= 0) return 'Studio desain';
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

// Modul baru 'keuangan' (Finance perusahaan): sebelum diatur di User Management, terbuka untuk Owner dan role Finance saja
// (mengikuti level modul finance-nya). Role yang sengaja ditutup tersimpan sebagai 'keuangan:none'.
function mxAksesKeuangan_(role, mods, levels) {
  if (levels['keuangan'] === 'none') { delete levels['keuangan']; mods.splice(mods.indexOf('keuangan'), 1); return; }
  if (levels['keuangan']) return;
  if (String(role).trim() === 'Owner') { mods.push('keuangan'); levels['keuangan'] = 'manage'; }
  else if (String(role).trim() === 'Finance' && levels['finance']) { mods.push('keuangan'); levels['keuangan'] = levels['finance']; }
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
        mxAksesKeuangan_(role, mods, levels); mxAksesPembelian_(role, mods, levels); mxAksesBuku_(role, mods, levels);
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
    mxAksesKeuangan_(String(vals[i][0]), mods, levels); mxAksesPembelian_(String(vals[i][0]), mods, levels); mxAksesBuku_(String(vals[i][0]), mods, levels);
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
  // Pembelian juga dibuka per ORANG: pembuat PR kantor & pemegang petty cash (Pembelian → Pengaturan), kecuali ditutup (pembelian:none)
  try { if (!levels['pembelian'] && over['pembelian'] !== 'none' && mxPbAksesOrang_()[String(userRow[0])]) levels['pembelian'] = 'manage'; } catch (ePb) {}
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
  'finance': 'moona-v2-finance.html', 'keuangan': 'moona-v2-keuangan.html', 'content': 'moona-v2-content.html', 'playbook': 'moona-v2-playbook.html',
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

// Peta Sistem Eksterior v0.2 (draf, menunggu review tim). Dibuat otomatis dari file peta yang dikirim Adhim (4 Des 2026).
// Jalankan SEKALI dari editor Apps Script setelah versi ini di-deploy. Aman dijalankan ulang: menolak kalau sudah ada.
function seedPlaybook_Eksterior_v0_2() {
  var pbSh = sheet('Playbooks');
  if (!pbSh) return 'Sheet Playbooks belum ada — jalankan setupPlaybookSheets() dulu.';
  var ada = norm(pbSh.getDataRange().getValues()).filter(function (r) { return String(r.Layanan).toLowerCase() === 'eksterior'; });
  if (ada.length) return 'Playbook layanan Eksterior sudah ada (' + ada[0].ID + ').';
  var PID = 'PB-EXT';
  // Tulis per nama kolom (kolom baru ditambah otomatis di kanan), supaya aman walau urutan kolom sheet berbeda.
  var tulis = function (nama, baris) {
    if (!baris.length) return;
    var sh = sheet(nama), kunci = Object.keys(baris[0]);
    mxEnsureCols_(sh, kunci);
    var head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
    var data = baris.map(function (o) { return head.map(function (h) { return o[h] === undefined ? '' : o[h]; }); });
    sh.getRange(sh.getLastRow() + 1, 1, data.length, head.length).setValues(data);
  };
  tulis('Playbooks', [{ ID: PID, NamaPlaybook: 'Peta Sistem Operasional — Layanan Eksterior', Versi: 'v0.2', Layanan: 'Eksterior', TanggalTerbit: 'Juni 2026', Status: 'Draft',
    Pengantar: "Satu keluarga dengan peta interior — spine 4 fase, gate antar fase, 3 lapis dokumen (Peta → SOP → IK). Bedanya ada di dua titik: desain dijual sebagai produk berbayar di depan (klien bisa berhenti di desain saja atau lanjut full design-build), dan biaya dijaga predictable lewat cost-check kalkulator di setiap tahap desain. Tiga lapis dokumen: Peta (dokumen ini) → SOP → IK. Versi 0.2 masih draf dan menunggu review tim.",
    CaraBaca: "Sama persis dengan peta interior: dibaca atas ke bawah, tiap kolom (lane) adalah satu peran, panah lintas kolom = serah terima antar divisi. Dokumen tetap tiga lapis: peta (helikopter) → SOP → IK. Yang membedakan eksterior dari interior cuma dua: (1) desain adalah produk berbayar yang berdiri sendiri, jadi di akhir Fase 2 ada percabangan — klien boleh berhenti di desain (exit sukses, bukan loss) atau lanjut ke build; (2) di Fase 2 ada cost-check tiap tahap pakai kalkulator (luas × harga/m²) untuk memastikan desain yang dijual benar-benar terbangun di budget klien." }]);
  tulis('PlaybookKebijakan', [
    { ID: 'KEB-EXT-1', Playbook_ID: PID, Urutan: 1, Judul: "Survey dulu, baru harga desain", Deskripsi: "Konsultasi → biaya survey (kecil, deductible) → survey → baru penawaran design fee yang akurat (berbasis data tapak) → DP untuk mulai desain. Quote sebelum survey = nebak." },
    { ID: 'KEB-EXT-2', Playbook_ID: PID, Urutan: 2, Judul: "Dua exit sah", Deskripsi: "Design-only (berhenti di DED + 3D) dan full design-build. Design-only adalah penutupan sukses — masuk portfolio, bukan loss leads." },
    { ID: 'KEB-EXT-3', Playbook_ID: PID, Urutan: 3, Judul: "Predictable budget = janji inti", Deskripsi: "Desain yang dijual wajib terbangun di budget klien. Kalkulator (luas × harga/m²) jadi rem cost di dalam loop desain, bukan sekadar alat jual." },
    { ID: 'KEB-EXT-4', Playbook_ID: PID, Urutan: 4, Judul: "Cost-check tiap tahap = gate", Deskripsi: "Deviasi desain vs koridor kalkulator harus ≤ 15–20%. Di luar itu wajib revisi sebelum tahap lanjut — ini rem keras, bukan saran." },
    { ID: 'KEB-EXT-5', Playbook_ID: PID, Urutan: 5, Judul: "Kalkulator milik Estimator", Deskripsi: "Tabel harga/m² dipegang & di-maintain Hilmi. Tabel basi = guardrail bohong, jadi pemeliharaannya bagian dari SOP." },
    { ID: 'KEB-EXT-6', Playbook_ID: PID, Urutan: 6, Judul: "Konstruksi multi-termin + retensi", Deskripsi: "Penagihan per progress milestone; retensi ditahan sampai masa pemeliharaan selesai." },
    { ID: 'KEB-EXT-7', Playbook_ID: PID, Urutan: 7, Judul: "Progress diukur Estimator, bukan mandor", Deskripsi: "Hilmi ukur % mingguan — jadi dasar tagih termin sekaligus input laporan progres klien (foto + %) yang dikemas Darma." },
    { ID: 'KEB-EXT-8', Playbook_ID: PID, Urutan: 8, Judul: "QC 3 lapis = gate uang", Deskripsi: "Berurut Mandor → HoS (Fahmi) → Manops. Manops sign-off final memicu termin. Temuan mutu/desain bersifat blocking." },
    { ID: 'KEB-EXT-9', Playbook_ID: PID, Urutan: 9, Judul: "Trial Manops → Mandor", Deskripsi: "Kursi Site Engineer Konstruksi sementara kosong; Manops langsung ke mandor (running 4 tahun). Berlaku selama skala kecil — lihat tripwire di Titik Diskusi." },
    { ID: 'KEB-EXT-10', Playbook_ID: PID, Urutan: 10, Judul: "No-addendum di kontrak build", Deskripsi: "Harga build terkunci. RAB final (output Fase 2) wajib akurat sebelum kontrak." }
  ]);
  tulis('PlaybookFase', [
    { ID: 'FASE-EXT-1', Playbook_ID: PID, Nomor: 1, Eyebrow: "Fase 1 · Akuisisi", Nama: "Dari lead masuk sampai brief + budget signed", Lede: "Sama seperti interior, ditutup serah terima ke Studio di Gate 1. Urutannya: konsultasi + kalkulator (estimasi budget kasar) → bila klien lanjut, biaya survey kecil cair (deductible) → site survey → kunci brief + budget koridor → baru penawaran design fee (akurat karena berbasis data tapak, bukan tebakan) → DP design cair untuk mulai desain → setup kanal.", Catatan: "Kenapa penawaran design pindah ke setelah survey: harga desain eksterior bergantung pada luas, kontur, dan kompleksitas tapak — quote sebelum survey cuma tebakan yang berisiko meleset. Biaya survey kecil di depan (deductible) jadi komitmen awal klien sekaligus nutup ongkos kunjungan; design fee yang akurat baru keluar setelah data tapak & budget koridor terkunci.", CRMStage: '',
      SVG: `<svg viewBox="0 0 680 900" role="img" xmlns="http://www.w3.org/2000/svg"><title>Swimlane Fase 1 Akuisisi Eksterior v0.2</title><defs><marker id="ar1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></marker></defs><rect x="16" y="16" width="156" height="32" rx="8" fill="#0C2D5C"/><text class="bt" x="94" y="32" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Klien</text><rect x="180" y="16" width="156" height="32" rx="8" fill="#0C2D5C"/><text class="bt" x="258" y="32" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Sales</text><rect x="344" y="16" width="156" height="32" rx="8" fill="#0C2D5C"/><text class="bt" x="422" y="32" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Studio</text><rect x="508" y="16" width="156" height="32" rx="8" fill="#0C2D5C"/><text class="bt" x="586" y="32" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Finance</text><line x1="176" y1="56" x2="176" y2="808" stroke="#D8E3F4" stroke-dasharray="5 5"/><line x1="340" y1="56" x2="340" y2="808" stroke="#D8E3F4" stroke-dasharray="5 5"/><line x1="504" y1="56" x2="504" y2="808" stroke="#D8E3F4" stroke-dasharray="5 5"/><rect x="20" y="70" width="148" height="72" rx="8" fill="#2665D6"/><text class="bt" x="94.0" y="88" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Lead masuk</text><text class="bs" x="94.0" y="110" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">klien hubungi /</text><text class="bs" x="94.0" y="126" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">Moona hubungi</text><rect x="184" y="70" width="148" height="72" rx="8" fill="#2665D6"/><text class="bt" x="258.0" y="88" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Capture &amp; tag</text><text class="bs" x="258.0" y="110" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">Admin Client</text><text class="bs" x="258.0" y="126" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">respon &lt;2 jam (AM)</text><line x1="168" y1="106" x2="184" y2="106" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar1)"/><rect x="184" y="166" width="148" height="72" rx="8" fill="#2665D6"/><text class="bt" x="258.0" y="184" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Konsultasi</text><text class="bs" x="258.0" y="206" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">AM · kalkulator</text><text class="bs" x="258.0" y="222" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">estimasi budget</text><line x1="258" y1="142" x2="258" y2="166" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar1)"/><rect x="184" y="262" width="148" height="56" rx="8" fill="#0C2D5C"/><text class="bt" x="258.0" y="282" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Klien lanjut?</text><text class="bs" x="258.0" y="300" text-anchor="middle" dominant-baseline="central" fill="#9DB7E0">ya ↓ · tidak ←</text><line x1="258" y1="238" x2="258" y2="262" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar1)"/><rect x="20" y="254" width="148" height="72" rx="8" fill="#2B2B28"/><text class="bt" x="94.0" y="272" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Loss leads</text><text class="bs" x="94.0" y="294" text-anchor="middle" dominant-baseline="central" fill="#BDBBB2">follow-up [AM]</text><text class="bs" x="94.0" y="310" text-anchor="middle" dominant-baseline="central" fill="#BDBBB2">end · database</text><line x1="184" y1="290" x2="168" y2="290" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar1)"/><path d="M258 318 L258 334 L586 334 L586 350" fill="none" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar1)"/><rect x="512" y="350" width="148" height="72" rx="8" fill="#2665D6"/><text class="bt" x="586.0" y="368" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Biaya survey cair</text><text class="bs" x="586.0" y="390" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">Admin Finance</text><text class="bs" x="586.0" y="406" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">kecil · deductible</text><path d="M586 422 L586 434 L422 434 L422 446" fill="none" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar1)"/><rect x="348" y="446" width="148" height="72" rx="8" fill="#2665D6"/><text class="bt" x="422.0" y="464" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Site survey</text><text class="bs" x="422.0" y="486" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">Architect in Charge</text><text class="bs" x="422.0" y="502" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">data tapak</text><path d="M422 518 L258 518 L258 542" fill="none" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar1)"/><rect x="184" y="542" width="148" height="72" rx="8" fill="#2665D6"/><text class="bt" x="258.0" y="560" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Brief + budget lock</text><text class="bs" x="258.0" y="582" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">AM + klien ttd</text><text class="bs" x="258.0" y="598" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">scope + budget koridor</text><line x1="258" y1="614" x2="258" y2="638" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar1)"/><rect x="184" y="638" width="148" height="72" rx="8" fill="#2665D6"/><text class="bt" x="258.0" y="656" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Penawaran design</text><text class="bs" x="258.0" y="678" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">design fee · post-survey</text><text class="bs" x="258.0" y="694" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">AM + Direktur</text><line x1="332" y1="674" x2="512" y2="674" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar1)"/><rect x="512" y="638" width="148" height="72" rx="8" fill="#2665D6"/><text class="bt" x="586.0" y="656" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">DP design cair</text><text class="bs" x="586.0" y="678" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">Admin Finance</text><text class="bs" x="586.0" y="694" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">mulai desain</text><path d="M512 710 L512 722 L258 722 L258 734" fill="none" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar1)"/><rect x="184" y="734" width="148" height="72" rx="8" fill="#2665D6"/><text class="bt" x="258.0" y="752" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Setup kanal</text><text class="bs" x="258.0" y="774" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">Admin Client</text><text class="bs" x="258.0" y="790" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">WA + portal klien</text><line x1="258" y1="806" x2="258" y2="830" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar1)"/><rect x="12" y="830" width="656" height="48" rx="8" fill="#E9AE24"/><text class="bt" x="340.0" y="846" text-anchor="middle" dominant-baseline="central" fill="#3A2A03">Gate 1 — handover Sales → Studio</text><text class="bs" x="340.0" y="864" text-anchor="middle" dominant-baseline="central" fill="#5F4607">biaya survey + DP design cair · brief+budget signed · kanal aktif</text></svg>` },
    { ID: 'FASE-EXT-2', Playbook_ID: PID, Nomor: 2, Eyebrow: "Fase 2 · Desain", Nama: "Dari kickoff sampai DED — & percabangan design-only vs build", Lede: "Inilah fase yang paling beda dari interior. Design development tetap loop bertahap, tapi tiap tahap dijaga cost-check kalkulator (deviasi ≤ 15–20%) sebelum boleh lanjut — inilah rem yang memutus penyakit \"pengulangan desain karena budget meleset\". Tahap final menghasilkan DED + render 3D + RAB final. Setelah Gate 2A, muncul fork: klien berhenti di desain (lunas design fee, tutup sebagai design-only, masuk portfolio) atau lanjut ke kontrak build (design fee dipotong).", Catatan: "Corong harga tetap tiga lapis tapi diperketat: kalkulator (F1, indikatif) → cost-check tiap tahap (F2, koridor ± 15–20%) → RAB detail (tahap final, lock). Karena DP design sudah dibayar (sisanya menyusul saat penutupan design-only atau dipotong ke kontrak build), cost-check yang gagal bukan cuma soal efisiensi — kalau RAB akhir jebol, klien bayar desain yang tak kebeli. Itu sebabnya cost-check dijadikan blocking, bukan saran.", CRMStage: '',
      SVG: `<svg viewBox="0 0 680 1080" role="img" xmlns="http://www.w3.org/2000/svg"><title>Swimlane Fase 2 Desain Eksterior v0.1</title><defs><marker id="ar2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></marker></defs><rect x="16" y="16" width="156" height="32" rx="8" fill="#0C2D5C"/><text class="bt" x="94" y="32" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Studio</text><rect x="180" y="16" width="156" height="32" rx="8" fill="#0C2D5C"/><text class="bt" x="258" y="32" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Estimator</text><rect x="344" y="16" width="156" height="32" rx="8" fill="#0C2D5C"/><text class="bt" x="422" y="32" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Klien</text><rect x="508" y="16" width="156" height="32" rx="8" fill="#0C2D5C"/><text class="bt" x="586" y="32" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Sales &amp; Finance</text><line x1="176" y1="56" x2="176" y2="1080" stroke="#D8E3F4" stroke-dasharray="5 5"/><line x1="340" y1="56" x2="340" y2="1080" stroke="#D8E3F4" stroke-dasharray="5 5"/><line x1="504" y1="56" x2="504" y2="1080" stroke="#D8E3F4" stroke-dasharray="5 5"/><rect x="20" y="70" width="148" height="72" rx="8" fill="#2665D6"/><text class="bt" x="94.0" y="88" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Kickoff desain</text><text class="bs" x="94.0" y="110" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">tahap dari scope</text><text class="bs" x="94.0" y="126" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">+ koridor budget</text><rect x="20" y="166" width="148" height="72" rx="8" fill="#2665D6"/><text class="bt" x="94.0" y="184" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Desain tahap-n</text><text class="bs" x="94.0" y="206" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">Studio · dalam</text><text class="bs" x="94.0" y="222" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">koridor kalkulator</text><line x1="94" y1="142" x2="94" y2="166" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar2)"/><rect x="184" y="166" width="148" height="72" rx="8" fill="#2665D6"/><text class="bt" x="258.0" y="184" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Cost-check tahap-n</text><text class="bs" x="258.0" y="206" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">Hilmi · deviasi</text><text class="bs" x="258.0" y="222" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">≤ 15–20%?</text><line x1="168" y1="202" x2="184" y2="202" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar2)"/><path d="M258 166 L258 146 L94 146 L94 166" fill="none" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar2)"/><text class="bs" x="176" y="138" text-anchor="start" dominant-baseline="central" fill="#5A6B86">↻ deviasi &gt; toleransi → revisi</text><path d="M258 238 L258 266 L94 266 L94 286" fill="none" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar2)"/><text class="bs" x="176" y="256" text-anchor="start" dominant-baseline="central" fill="#5A6B86">≤ toleransi ↓</text><rect x="20" y="286" width="148" height="72" rx="8" fill="#2665D6"/><text class="bt" x="94.0" y="304" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Presentasi tahap</text><text class="bs" x="94.0" y="326" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">desain + estimasi</text><text class="bs" x="94.0" y="342" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">biaya tahap berjalan</text><rect x="348" y="286" width="148" height="72" rx="8" fill="#0C2D5C"/><text class="bt" x="422.0" y="304" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Approve tahap?</text><text class="bs" x="422.0" y="326" text-anchor="middle" dominant-baseline="central" fill="#9DB7E0">final ↓</text><text class="bs" x="422.0" y="342" text-anchor="middle" dominant-baseline="central" fill="#9DB7E0">selain itu ↻</text><line x1="168" y1="322" x2="348" y2="322" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar2)"/><path d="M422 286 L422 126 L94 126 L94 166" fill="none" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar2)"/><text class="bs" x="300" y="118" text-anchor="middle" dominant-baseline="central" fill="#5A6B86">↻ tahap berikut / revisi</text><path d="M422 358 L422 374 L94 374 L94 390" fill="none" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar2)"/><rect x="20" y="390" width="148" height="72" rx="8" fill="#2665D6"/><text class="bt" x="94.0" y="408" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Tahap final</text><text class="bs" x="94.0" y="430" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">DED + render 3D</text><text class="bs" x="94.0" y="446" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">+ RAB final · Hilmi</text><line x1="94" y1="462" x2="94" y2="486" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar2)"/><rect x="12" y="486" width="656" height="48" rx="8" fill="#E9AE24"/><text class="bt" x="340.0" y="502" text-anchor="middle" dominant-baseline="central" fill="#3A2A03">Gate 2A — Desain selesai</text><text class="bs" x="340.0" y="520" text-anchor="middle" dominant-baseline="central" fill="#5F4607">DED + 3D diserahkan · RAB final nyambung budget</text><line x1="422" y1="534" x2="422" y2="556" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar2)"/><rect x="348" y="556" width="148" height="72" rx="8" fill="#0C2D5C"/><text class="bt" x="422.0" y="574" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Lanjut build?</text><text class="bs" x="422.0" y="596" text-anchor="middle" dominant-baseline="central" fill="#9DB7E0">ya ↓ · tidak →</text><line x1="496" y1="592" x2="512" y2="592" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar2)"/><rect x="512" y="556" width="148" height="72" rx="8" fill="#2665D6"/><text class="bt" x="586.0" y="574" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Lunas design fee</text><text class="bs" x="586.0" y="596" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">serah DED + 3D</text><text class="bs" x="586.0" y="612" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">tagih lunas penuh</text><line x1="586" y1="628" x2="586" y2="652" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar2)"/><rect x="512" y="652" width="148" height="72" rx="8" fill="#2B2B28"/><text class="bt" x="586.0" y="670" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Tutup · DESIGN-ONLY</text><text class="bs" x="586.0" y="692" text-anchor="middle" dominant-baseline="central" fill="#BDBBB2">exit SUKSES</text><text class="bs" x="586.0" y="708" text-anchor="middle" dominant-baseline="central" fill="#BDBBB2">→ portfolio / konten</text><path d="M422 628 L422 730 L586 730 L586 748" fill="none" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar2)"/><text class="bs" x="440" y="712" text-anchor="start" dominant-baseline="central" fill="#5A6B86">ya ↓</text><rect x="512" y="748" width="148" height="72" rx="8" fill="#2665D6"/><text class="bt" x="586.0" y="766" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Penawaran build</text><text class="bs" x="586.0" y="788" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">design fee dipotong</text><text class="bs" x="586.0" y="804" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">AM + Direktur</text><line x1="512" y1="784" x2="496" y2="784" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar2)"/><rect x="348" y="748" width="148" height="72" rx="8" fill="#0C2D5C"/><text class="bt" x="422.0" y="766" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Ttd kontrak build</text><text class="bs" x="422.0" y="788" text-anchor="middle" dominant-baseline="central" fill="#9DB7E0">harga build lock</text><text class="bs" x="422.0" y="804" text-anchor="middle" dominant-baseline="central" fill="#9DB7E0">no-addendum</text><path d="M422 820 L422 832 L586 832 L586 844" fill="none" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar2)"/><rect x="512" y="844" width="148" height="72" rx="8" fill="#2665D6"/><text class="bt" x="586.0" y="862" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">DP / termin-1 cair</text><text class="bs" x="586.0" y="884" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">Admin Finance</text><line x1="586" y1="916" x2="586" y2="940" stroke="#8A6206" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#ar2)"/><rect x="512" y="940" width="148" height="56" rx="8" fill="#E9AE24" stroke="#8A6206" stroke-dasharray="5 4" stroke-width="1.2"/><text class="bt" x="586.0" y="960" text-anchor="middle" dominant-baseline="central" fill="#3A2A03">SOP penerimaan</text><text class="bs" x="586.0" y="978" text-anchor="middle" dominant-baseline="central" fill="#5F4607">pembayaran · FIN-01</text><path d="M512 880 L94 880 L94 1004" fill="none" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar2)"/><rect x="12" y="1004" width="656" height="48" rx="8" fill="#E9AE24"/><text class="bt" x="340.0" y="1020" text-anchor="middle" dominant-baseline="central" fill="#3A2A03">Gate 2 — siap konstruksi</text><text class="bs" x="340.0" y="1038" text-anchor="middle" dominant-baseline="central" fill="#5F4607">kontrak ttd · DP cair · DED + RAB final</text></svg>` },
    { ID: 'FASE-EXT-3', Playbook_ID: PID, Nomor: 3, Eyebrow: "Fase 3 · Konstruksi", Nama: "Dari mobilisasi sampai konstruksi tuntas", Lede: "Ganti \"produksi workshop\" interior dengan konstruksi lapangan multi-termin. Eksekusi dipegang mandor (trial: Manops langsung ke mandor, tanpa kursi Site Engineer). Material di-request mandor → disetujui Manops → dibayar Finance. Progress diukur Estimator (Hilmi) mingguan — satu pengukuran, dua kegunaan: dasar tagih termin & input laporan progres klien (foto + %) yang dikemas Darma. QC 3 lapis berurut Mandor → HoS (Fahmi) → Manops; Manops sign-off memicu termin. Retensi ditahan sampai masa pemeliharaan.", Catatan: "Kenapa progress diukur Hilmi, bukan mandor: kalau yang mengukur sama dengan yang mengeksekusi, ada bias bawaan (mandor ingin termin cair untuk bayar tukang & beli material). Estimator yang terpisah dari eksekusi menjaga termin tetap sinkron dengan kerjaan nyata — penting untuk kas. Sign-off final tetap di Manops (anti-diffusion, sama logika QC interior).", CRMStage: '',
      SVG: `<svg viewBox="0 0 680 640" role="img" xmlns="http://www.w3.org/2000/svg"><title>Swimlane Fase 3 Konstruksi Eksterior v0.1</title><defs><marker id="ar3" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></marker></defs><rect x="16" y="16" width="156" height="32" rx="8" fill="#0C2D5C"/><text class="bt" x="94" y="32" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Manops</text><rect x="180" y="16" width="156" height="32" rx="8" fill="#0C2D5C"/><text class="bt" x="258" y="32" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Mandor &amp; lapangan</text><rect x="344" y="16" width="156" height="32" rx="8" fill="#0C2D5C"/><text class="bt" x="422" y="32" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Estimator &amp; Finance</text><rect x="508" y="16" width="156" height="32" rx="8" fill="#0C2D5C"/><text class="bt" x="586" y="32" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">SOP &amp; Konten</text><line x1="176" y1="56" x2="176" y2="640" stroke="#D8E3F4" stroke-dasharray="5 5"/><line x1="340" y1="56" x2="340" y2="640" stroke="#D8E3F4" stroke-dasharray="5 5"/><line x1="504" y1="56" x2="504" y2="640" stroke="#D8E3F4" stroke-dasharray="5 5"/><rect x="20" y="70" width="148" height="56" rx="8" fill="#2665D6"/><text class="bt" x="94.0" y="90" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Kickoff &amp; mobilisasi</text><text class="bs" x="94.0" y="108" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">Manops + Mandor</text><path d="M94 126 L94 138 L258 138 L258 150" fill="none" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar3)"/><rect x="184" y="150" width="148" height="72" rx="8" fill="#2665D6"/><text class="bt" x="258.0" y="168" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Konstruksi berjalan</text><text class="bs" x="258.0" y="190" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">Mandor · tukang</text><text class="bs" x="258.0" y="206" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">material: req→Manops</text><line x1="332" y1="186" x2="348" y2="186" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar3)"/><rect x="348" y="150" width="148" height="72" rx="8" fill="#2665D6"/><text class="bt" x="422.0" y="168" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Progress mingguan</text><text class="bs" x="422.0" y="190" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">Hilmi ukur %</text><text class="bs" x="422.0" y="206" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">tiap minggu</text><line x1="496" y1="186" x2="512" y2="186" stroke="#8A6206" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#ar3)"/><rect x="512" y="158" width="148" height="56" rx="8" fill="#E9AE24" stroke="#8A6206" stroke-dasharray="5 4" stroke-width="1.2"/><text class="bt" x="586.0" y="178" text-anchor="middle" dominant-baseline="central" fill="#3A2A03">Lap. progres klien</text><text class="bs" x="586.0" y="196" text-anchor="middle" dominant-baseline="central" fill="#5F4607">foto + % · Darma · MKT</text><path d="M422 222 L422 234 L258 234 L258 262" fill="none" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar3)"/><rect x="184" y="262" width="148" height="72" rx="8" fill="#2665D6"/><text class="bt" x="258.0" y="280" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">QC milestone</text><text class="bs" x="258.0" y="302" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">Mandor→HOS→Manops</text><text class="bs" x="258.0" y="318" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">↻ fail: perbaikan</text><line x1="332" y1="298" x2="348" y2="298" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar3)"/><rect x="348" y="262" width="148" height="72" rx="8" fill="#2665D6"/><text class="bt" x="422.0" y="280" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Tagih termin</text><text class="bs" x="422.0" y="302" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">Admin Finance</text><text class="bs" x="422.0" y="318" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">dasar: progress %</text><line x1="496" y1="298" x2="512" y2="298" stroke="#8A6206" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#ar3)"/><rect x="512" y="270" width="148" height="56" rx="8" fill="#E9AE24" stroke="#8A6206" stroke-dasharray="5 4" stroke-width="1.2"/><text class="bt" x="586.0" y="290" text-anchor="middle" dominant-baseline="central" fill="#3A2A03">SOP invoicing</text><text class="bs" x="586.0" y="308" text-anchor="middle" dominant-baseline="central" fill="#5F4607">&amp; kwitansi · FIN-02</text><line x1="422" y1="334" x2="422" y2="370" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar3)"/><rect x="348" y="370" width="148" height="72" rx="8" fill="#2665D6"/><text class="bt" x="422.0" y="388" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Termin cair</text><text class="bs" x="422.0" y="410" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">uang masuk</text><text class="bs" x="422.0" y="426" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">retensi ditahan</text><path d="M348 406 L40 406 L40 186 L184 186" fill="none" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar3)"/><text class="bs" x="60" y="330" text-anchor="start" dominant-baseline="central" fill="#5A6B86">↻ termin berikut</text><path d="M422 442 L422 454 L258 454 L258 466" fill="none" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar3)"/><text class="bs" x="330" y="448" text-anchor="middle" dominant-baseline="central" fill="#5A6B86">tuntas ↓</text><rect x="184" y="466" width="148" height="72" rx="8" fill="#2665D6"/><text class="bt" x="258.0" y="484" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">QC site final</text><text class="bs" x="258.0" y="506" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">Mandor→HOS→Manops</text><text class="bs" x="258.0" y="522" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">Manops sign-off</text><line x1="258" y1="538" x2="258" y2="562" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar3)"/><rect x="12" y="562" width="656" height="48" rx="8" fill="#E9AE24"/><text class="bt" x="340.0" y="578" text-anchor="middle" dominant-baseline="central" fill="#3A2A03">Gate 3 — konstruksi tuntas</text><text class="bs" x="340.0" y="596" text-anchor="middle" dominant-baseline="central" fill="#5F4607">QC site lolos · semua termin cair (retensi ditahan)</text></svg>` },
    { ID: 'FASE-EXT-4', Playbook_ID: PID, Nomor: 4, Eyebrow: "Fase 4 · Handover", Nama: "Dari walkthrough sampai retensi & closure", Lede: "Mirror interior: walkthrough & BAST satu aktivitas (loop perbaikan sampai punch list nol; BAST = gate uang; punch list hanya cacat-vs-scope). Bedanya khas konstruksi: BAST memicu pelunasan, tapi retensi tetap ditahan — baru cair setelah masa pemeliharaan selesai. Setelah serah terima: styling & foto jadi konten, garansi/pemeliharaan jadi alasan klien tenang, lessons learned input perbaikan sistem.", Catatan: "", CRMStage: '',
      SVG: `<svg viewBox="0 0 680 452" role="img" xmlns="http://www.w3.org/2000/svg"><title>Swimlane Fase 4 Handover Eksterior v0.1</title><defs><marker id="ar4" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M2 1L8 5L2 9" fill="none" stroke="context-stroke" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></marker></defs><rect x="16" y="16" width="156" height="32" rx="8" fill="#0C2D5C"/><text class="bt" x="94" y="32" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Manops</text><rect x="180" y="16" width="156" height="32" rx="8" fill="#0C2D5C"/><text class="bt" x="258" y="32" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Klien</text><rect x="344" y="16" width="156" height="32" rx="8" fill="#0C2D5C"/><text class="bt" x="422" y="32" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Finance</text><rect x="508" y="16" width="156" height="32" rx="8" fill="#0C2D5C"/><text class="bt" x="586" y="32" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Sales &amp; Marketing</text><line x1="176" y1="56" x2="176" y2="420" stroke="#D8E3F4" stroke-dasharray="5 5"/><line x1="340" y1="56" x2="340" y2="420" stroke="#D8E3F4" stroke-dasharray="5 5"/><line x1="504" y1="56" x2="504" y2="420" stroke="#D8E3F4" stroke-dasharray="5 5"/><rect x="10" y="84" width="332" height="208" rx="14" fill="#EAF1FC"/><text class="bs" x="16" y="76" text-anchor="start" fill="#1D4FAE" style="font-weight:700">Satu aktivitas · F4-01 — loop perbaikan tetap tampak</text><rect x="16" y="96" width="140" height="48" rx="8" fill="#2665D6"/><text class="bt" x="86.0" y="114" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Walkthrough</text><text class="bs" x="86.0" y="132" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">+ punch list teknis</text><line x1="86" y1="144" x2="86" y2="162" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar4)"/><rect x="16" y="162" width="140" height="48" rx="8" fill="#0C2D5C"/><text class="bt" x="86.0" y="180" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Punch list nol?</text><text class="bs" x="86.0" y="198" text-anchor="middle" dominant-baseline="central" fill="#9DB7E0">ya → · belum ↻</text><line x1="86" y1="210" x2="86" y2="228" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar4)"/><rect x="16" y="228" width="140" height="48" rx="8" fill="#2665D6"/><text class="bt" x="86.0" y="246" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Perbaikan</text><text class="bs" x="86.0" y="264" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">ulangi walkthrough</text><path d="M156 252 L172 252 L172 120 L156 120" fill="none" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar4)"/><text class="bs" x="178" y="150" text-anchor="start" dominant-baseline="central" fill="#5A6B86">↻</text><rect x="188" y="162" width="140" height="48" rx="8" fill="#2665D6"/><text class="bt" x="258.0" y="180" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">BAST ttd</text><text class="bs" x="258.0" y="198" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">serah terima</text><line x1="156" y1="186" x2="188" y2="186" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar4)"/><line x1="328" y1="186" x2="352" y2="186" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar4)"/><rect x="352" y="162" width="140" height="48" rx="8" fill="#2665D6"/><text class="bt" x="422.0" y="180" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Pelunasan</text><text class="bs" x="422.0" y="198" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">retensi ditahan</text><line x1="422" y1="210" x2="422" y2="228" stroke="#8A6206" stroke-width="1.5" stroke-dasharray="4 3" marker-end="url(#ar4)"/><rect x="352" y="228" width="140" height="48" rx="8" fill="#E9AE24" stroke="#8A6206" stroke-dasharray="5 4" stroke-width="1.2"/><text class="bt" x="422.0" y="246" text-anchor="middle" dominant-baseline="central" fill="#3A2A03">SOP penerimaan</text><text class="bs" x="422.0" y="264" text-anchor="middle" dominant-baseline="central" fill="#5F4607">FIN-01</text><path d="M258 162 L258 124 L512 124" fill="none" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar4)"/><rect x="512" y="96" width="148" height="56" rx="8" fill="#2665D6"/><text class="bt" x="586.0" y="116" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Styling &amp; foto</text><text class="bs" x="586.0" y="134" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">Marketing + AM</text><line x1="586" y1="152" x2="586" y2="172" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar4)"/><rect x="512" y="172" width="148" height="56" rx="8" fill="#2665D6"/><text class="bt" x="586.0" y="192" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Pemeliharaan</text><text class="bs" x="586.0" y="210" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">garansi · after-sales</text><path d="M586 228 L586 300 L86 300 L86 320" fill="none" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar4)"/><rect x="16" y="320" width="140" height="56" rx="8" fill="#2665D6"/><text class="bt" x="86.0" y="340" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF">Closure</text><text class="bs" x="86.0" y="358" text-anchor="middle" dominant-baseline="central" fill="#C3D7F8">lessons + Direktur</text><line x1="86" y1="376" x2="86" y2="396" stroke="#0C2D5C" stroke-width="1.5" marker-end="url(#ar4)"/><rect x="12" y="396" width="656" height="48" rx="8" fill="#E9AE24"/><text class="bt" x="340.0" y="412" text-anchor="middle" dominant-baseline="central" fill="#3A2A03">Closing gate — project selesai</text><text class="bs" x="340.0" y="430" text-anchor="middle" dominant-baseline="central" fill="#5F4607">BAST · lunas · retensi cair stlh pemeliharaan · arsip</text></svg>` }
  ]);
  tulis('PlaybookAktivitas', [
    { ID: 'AK-EXT-F1-01', Playbook_ID: PID, Fase_ID: "FASE-EXT-1", Kode: "F1-01", Nama: "Lead masuk & capture", Lane: "Sales", Pemilik: "Admin Client", SOPInduk_Kode: "SOP-EXT-F1-01", IK_Kode: "IK-EXT-F1-01", Gelombang: "Gel.2", Urutan: 1, CRMStage: '' },
    { ID: 'AK-EXT-F1-02', Playbook_ID: PID, Fase_ID: "FASE-EXT-1", Kode: "F1-02", Nama: "Konsultasi & kalkulator", Lane: "Sales", Pemilik: "Account Manager", SOPInduk_Kode: "SOP-EXT-F1-01", IK_Kode: "IK-EXT-F1-02", Gelombang: "Gel.2", Urutan: 2, CRMStage: '' },
    { ID: 'AK-EXT-F1-03', Playbook_ID: PID, Fase_ID: "FASE-EXT-1", Kode: "F1-03", Nama: "Biaya survey cair", Lane: "Finance", Pemilik: "Admin Finance", SOPInduk_Kode: "SOP-EXT-F1-02", IK_Kode: "", Gelombang: "", Urutan: 3, CRMStage: '' },
    { ID: 'AK-EXT-F1-04', Playbook_ID: PID, Fase_ID: "FASE-EXT-1", Kode: "F1-04", Nama: "Site survey (data tapak)", Lane: "Studio", Pemilik: "Architect in Charge", SOPInduk_Kode: "SOP-EXT-F1-02", IK_Kode: "IK-EXT-F1-04", Gelombang: "Gel.2", Urutan: 4, CRMStage: '' },
    { ID: 'AK-EXT-F1-05', Playbook_ID: PID, Fase_ID: "FASE-EXT-1", Kode: "F1-05", Nama: "Brief + budget lock", Lane: "Sales", Pemilik: "AM + Klien", SOPInduk_Kode: "SOP-EXT-F1-03", IK_Kode: "IK-EXT-F1-05", Gelombang: "Gel.2", Urutan: 5, CRMStage: '' },
    { ID: 'AK-EXT-F1-06', Playbook_ID: PID, Fase_ID: "FASE-EXT-1", Kode: "F1-06", Nama: "Penawaran design", Lane: "Sales", Pemilik: "AM + Direktur", SOPInduk_Kode: "SOP-EXT-F1-03", IK_Kode: "IK-EXT-F1-06", Gelombang: "Gel.2", Urutan: 6, CRMStage: '' },
    { ID: 'AK-EXT-F1-07', Playbook_ID: PID, Fase_ID: "FASE-EXT-1", Kode: "F1-07", Nama: "DP design cair", Lane: "Finance", Pemilik: "Admin Finance", SOPInduk_Kode: "SOP-EXT-F1-03", IK_Kode: "", Gelombang: "", Urutan: 7, CRMStage: '' },
    { ID: 'AK-EXT-F1-08', Playbook_ID: PID, Fase_ID: "FASE-EXT-1", Kode: "F1-08", Nama: "Setup kanal", Lane: "Sales", Pemilik: "Admin Client", SOPInduk_Kode: "SOP-EXT-F1-01", IK_Kode: "IK-EXT-F1-08", Gelombang: "Gel.2", Urutan: 8, CRMStage: '' },
    { ID: 'AK-EXT-F2-01', Playbook_ID: PID, Fase_ID: "FASE-EXT-2", Kode: "F2-01", Nama: "Kickoff & desain tahap-n", Lane: "Studio", Pemilik: "HoS + Studio", SOPInduk_Kode: "SOP-EXT-F2-01", IK_Kode: "IK-EXT-F2-01", Gelombang: "Gel.2", Urutan: 1, CRMStage: '' },
    { ID: 'AK-EXT-F2-02', Playbook_ID: PID, Fase_ID: "FASE-EXT-2", Kode: "F2-02", Nama: "Cost-check tahap-n", Lane: "Estimator", Pemilik: "Estimator (Hilmi)", SOPInduk_Kode: "SOP-EXT-F2-02", IK_Kode: "IK-EXT-F2-02", Gelombang: "Gel.1", Urutan: 2, CRMStage: '' },
    { ID: 'AK-EXT-F2-03', Playbook_ID: PID, Fase_ID: "FASE-EXT-2", Kode: "F2-03", Nama: "Presentasi & approval tahap", Lane: "Studio", Pemilik: "AM + Studio", SOPInduk_Kode: "SOP-EXT-F2-03", IK_Kode: "IK-EXT-F2-03", Gelombang: "Gel.2", Urutan: 3, CRMStage: '' },
    { ID: 'AK-EXT-F2-04', Playbook_ID: PID, Fase_ID: "FASE-EXT-2", Kode: "F2-04", Nama: "Tahap final: DED + render 3D + RAB final", Lane: "Studio", Pemilik: "AIC + Drafter · RAB: Hilmi", SOPInduk_Kode: "SOP-EXT-F2-06", IK_Kode: "IK-EXT-F2-04", Gelombang: "Gel.1", Urutan: 4, CRMStage: '' },
    { ID: 'AK-EXT-F2-05', Playbook_ID: PID, Fase_ID: "FASE-EXT-2", Kode: "F2-05", Nama: "Lunas design fee & tutup design-only", Lane: "Sales & Finance", Pemilik: "AM + Finance", SOPInduk_Kode: "SOP-EXT-F2-04", IK_Kode: "IK-EXT-F2-05", Gelombang: "Gel.2", Urutan: 5, CRMStage: '' },
    { ID: 'AK-EXT-F2-06', Playbook_ID: PID, Fase_ID: "FASE-EXT-2", Kode: "F2-06", Nama: "Penawaran & kontrak build", Lane: "Sales & Finance", Pemilik: "AM + Direktur", SOPInduk_Kode: "SOP-EXT-F2-05", IK_Kode: "IK-EXT-F2-06", Gelombang: "Gel.2", Urutan: 6, CRMStage: '' },
    { ID: 'AK-EXT-F2-07', Playbook_ID: PID, Fase_ID: "FASE-EXT-2", Kode: "F2-07", Nama: "DP / termin-1 cair", Lane: "Sales & Finance", Pemilik: "Admin Finance", SOPInduk_Kode: "SOP-EXT-F2-05", IK_Kode: "", Gelombang: "", Urutan: 7, CRMStage: '' },
    { ID: 'AK-EXT-F3-01', Playbook_ID: PID, Fase_ID: "FASE-EXT-3", Kode: "F3-01", Nama: "Kickoff & mobilisasi", Lane: "Manops", Pemilik: "Manops + Mandor", SOPInduk_Kode: "SOP-EXT-F3-01", IK_Kode: "IK-EXT-F3-01", Gelombang: "Gel.2", Urutan: 1, CRMStage: '' },
    { ID: 'AK-EXT-F3-02', Playbook_ID: PID, Fase_ID: "FASE-EXT-3", Kode: "F3-02", Nama: "Konstruksi berjalan", Lane: "Mandor & lapangan", Pemilik: "Mandor (sup. Manops)", SOPInduk_Kode: "SOP-EXT-F3-02", IK_Kode: "IK-EXT-F3-02", Gelombang: "Gel.2", Urutan: 2, CRMStage: '' },
    { ID: 'AK-EXT-F3-03', Playbook_ID: PID, Fase_ID: "FASE-EXT-3", Kode: "F3-03", Nama: "Progress mingguan", Lane: "Estimator & Finance", Pemilik: "Estimator (Hilmi)", SOPInduk_Kode: "SOP-EXT-F3-03", IK_Kode: "IK-EXT-F3-03", Gelombang: "Gel.1", Urutan: 3, CRMStage: '' },
    { ID: 'AK-EXT-F3-04', Playbook_ID: PID, Fase_ID: "FASE-EXT-3", Kode: "F3-04", Nama: "QC milestone (3 lapis)", Lane: "Mandor & lapangan", Pemilik: "Mandor → HoS → Manops", SOPInduk_Kode: "SOP-EXT-F3-04", IK_Kode: "IK-EXT-F3-04", Gelombang: "Gel.1", Urutan: 4, CRMStage: '' },
    { ID: 'AK-EXT-F3-05', Playbook_ID: PID, Fase_ID: "FASE-EXT-3", Kode: "F3-05", Nama: "Tagih termin & termin cair", Lane: "Estimator & Finance", Pemilik: "Admin Finance", SOPInduk_Kode: "SOP-EXT-F3-03", IK_Kode: "", Gelombang: "", Urutan: 5, CRMStage: '' },
    { ID: 'AK-EXT-F3-06', Playbook_ID: PID, Fase_ID: "FASE-EXT-3", Kode: "F3-06", Nama: "QC site final", Lane: "Mandor & lapangan", Pemilik: "Mandor → HoS → Manops", SOPInduk_Kode: "SOP-EXT-F3-04", IK_Kode: "IK-EXT-F3-06", Gelombang: "Gel.1", Urutan: 6, CRMStage: '' },
    { ID: 'AK-EXT-F4-01', Playbook_ID: PID, Fase_ID: "FASE-EXT-4", Kode: "F4-01", Nama: "Walkthrough, punch list & BAST", Lane: "Manops", Pemilik: "Manops + AM", SOPInduk_Kode: "SOP-EXT-F4-01", IK_Kode: "IK-EXT-F4-01", Gelombang: "Gel.2", Urutan: 1, CRMStage: '' },
    { ID: 'AK-EXT-F4-02', Playbook_ID: PID, Fase_ID: "FASE-EXT-4", Kode: "F4-02", Nama: "Pelunasan (retensi ditahan)", Lane: "Finance", Pemilik: "Admin Finance", SOPInduk_Kode: "SOP-EXT-F4-01", IK_Kode: "", Gelombang: "", Urutan: 2, CRMStage: '' },
    { ID: 'AK-EXT-F4-03', Playbook_ID: PID, Fase_ID: "FASE-EXT-4", Kode: "F4-03", Nama: "Styling, foto & testimonial", Lane: "Sales & Marketing", Pemilik: "Marketing + AM", SOPInduk_Kode: "SOP-EXT-F4-02", IK_Kode: "IK-EXT-F4-03", Gelombang: "Gel.3", Urutan: 3, CRMStage: '' },
    { ID: 'AK-EXT-F4-04', Playbook_ID: PID, Fase_ID: "FASE-EXT-4", Kode: "F4-04", Nama: "Pemeliharaan, garansi & retensi", Lane: "Sales & Marketing", Pemilik: "Account Manager", SOPInduk_Kode: "SOP-EXT-F4-03", IK_Kode: "IK-EXT-F4-04", Gelombang: "Gel.3", Urutan: 4, CRMStage: '' },
    { ID: 'AK-EXT-F4-05', Playbook_ID: PID, Fase_ID: "FASE-EXT-4", Kode: "F4-05", Nama: "Closure & lessons learned", Lane: "Manops", Pemilik: "Manops + Direktur", SOPInduk_Kode: "SOP-EXT-F4-04", IK_Kode: "IK-EXT-F4-05", Gelombang: "Gel.3", Urutan: 5, CRMStage: '' },
    { ID: 'AK-EXT-COST-01', Playbook_ID: PID, Fase_ID: "", Kode: "COST-01", Nama: "Kalkulator & tabel harga/m²", Lane: "Lintas", Pemilik: "Estimator (Hilmi)", SOPInduk_Kode: "SOP-EXT-COST-01", IK_Kode: "IK-EXT-COST-01", Gelombang: "Gel.1", Urutan: 1, CRMStage: '' },
    { ID: 'AK-EXT-MKT-04', Playbook_ID: PID, Fase_ID: "", Kode: "MKT-04", Nama: "Pelaporan progres klien", Lane: "Lintas", Pemilik: "Darma (kemas & kirim)", SOPInduk_Kode: "SOP-MKT-04", IK_Kode: "IK-MKT-04", Gelombang: "Gel.2", Urutan: 2, CRMStage: '' }
  ]);
  tulis('PlaybookGate', [
    { ID: 'GT-EXT-G1', Playbook_ID: PID, Kode: "CHK-G1", Nama: "Gate 1", Subtitle: "Akuisisi → Desain", Owner: 'Manager Operational', Checklist: "Biaya survey cair (deductible) & tercatat;Data survey tapak lengkap di Drive Project;Brief + budget koridor ditandatangani klien;DP design cair & tercatat (kanal aktif: WA + portal)", Urutan: 1 },
    { ID: 'GT-EXT-G2A', Playbook_ID: PID, Kode: "CHK-G2A", Nama: "Gate 2A", Subtitle: "Desain selesai (sebelum fork)", Owner: 'Manager Operational', Checklist: "Semua tahap desain approved klien;Cost-check tiap tahap lolos (deviasi ≤ 15–20%);DED + render 3D lengkap;RAB final tersusun & nyambung budget koridor", Urutan: 2 },
    { ID: 'GT-EXT-DO', Playbook_ID: PID, Kode: "CHK-DO", Nama: "Closing design-only", Subtitle: "Bila klien berhenti di desain", Owner: 'Manager Operational', Checklist: "DED + render 3D diserahkan ke klien;Design fee lunas penuh & tercatat;Aset masuk portfolio/konten (izin klien dicek);Dokumen terarsip — penutupan sukses", Urutan: 3 },
    { ID: 'GT-EXT-G2', Playbook_ID: PID, Kode: "CHK-G2", Nama: "Gate 2", Subtitle: "Desain → Konstruksi (jalur build)", Owner: 'Manager Operational', Checklist: "Kontrak build ditandatangani (harga lock, no-addendum);Design fee dipotong dari nilai kontrak & tercatat;DP / termin-1 cair & tercatat;Site plan & jadwal konstruksi siap", Urutan: 4 },
    { ID: 'GT-EXT-G3', Playbook_ID: PID, Kode: "CHK-G3", Nama: "Gate 3", Subtitle: "Konstruksi → Handover", Owner: 'Manager Operational', Checklist: "QC milestone tiap termin lolos (Mandor→HoS→Manops);Progress mingguan terukur (Hilmi) = dasar termin;Seluruh termin cair (retensi ditahan);QC site final lolos, Manops sign-off", Urutan: 5 },
    { ID: 'GT-EXT-G4', Playbook_ID: PID, Kode: "CHK-G4", Nama: "Closing gate", Subtitle: "Project resmi selesai", Owner: 'Manager Operational', Checklist: "BAST ditandatangani klien;Pelunasan masuk & tercatat;Retensi cair setelah masa pemeliharaan;Foto, testimonial, arsip & lessons learned lengkap", Urutan: 6 }
  ]);
  tulis('PlaybookSOPItem', [
    { ID: 'SP-SOP-EXT-F1-01', Playbook_ID: PID, Kode: "SOP-EXT-F1-01", Nama: "Lead Management & Konsultasi", Deskripsi: "kalkulator estimasi budget kasar, alur loss leads, setup kanal (WA internal, WA klien, portal)", Jenis: 'Spine', Pemilik: "Admin Client + AM", Status: "Update Canva lama", DipanggilDi: "Lead masuk · Konsultasi + kalkulator · Klien lanjut? · Setup kanal", Dok_ID: '', Urutan: 1 },
    { ID: 'SP-SOP-EXT-F1-02', Playbook_ID: PID, Kode: "SOP-EXT-F1-02", Nama: "Biaya Survey & Site Survey Eksterior", Deskripsi: "pungut biaya survey kecil (deductible, panggil FIN-01), lalu survey tapak: kontur, batas & orientasi lahan, akses, eksisting; arsip ke Drive Project", Jenis: 'Spine', Pemilik: "AM + Architect in Charge", Status: "Baru", DipanggilDi: "Biaya survey cair · Site survey", Dok_ID: '', Urutan: 2 },
    { ID: 'SP-SOP-EXT-F1-03', Playbook_ID: PID, Kode: "SOP-EXT-F1-03", Nama: "Brief, Budget Lock & Penawaran Design", Deskripsi: "post-survey: kunci scope + budget koridor, susun penawaran design fee berbasis data survey, trigger DP design (panggil FIN-01)", Jenis: 'Spine', Pemilik: "AM + Direktur", Status: "Baru", DipanggilDi: "Brief + budget lock · Penawaran design · DP design cair", Dok_ID: '', Urutan: 3 },
    { ID: 'SP-SOP-EXT-F2-01', Playbook_ID: PID, Kode: "SOP-EXT-F2-01", Nama: "Design Development Eksterior", Deskripsi: "loop bertahap di dalam koridor budget; jumlah tahap dari scope; effort render selalu di belakang", Jenis: 'Spine', Pemilik: "HoS + AIC + Drafter", Status: "Baru", DipanggilDi: "Kickoff · Desain tahap-n", Dok_ID: '', Urutan: 4 },
    { ID: 'SP-SOP-EXT-F2-02', Playbook_ID: PID, Kode: "SOP-EXT-F2-02", Nama: "Cost-Check Tahap", Deskripsi: "kalkulator luas × harga/m²; toleransi deviasi 15–20%; di luar toleransi = blocking, wajib revisi sebelum lanjut", Jenis: 'Spine', Pemilik: "Estimator (Hilmi)", Status: "Baru", DipanggilDi: "Cost-check tahap-n", Dok_ID: '', Urutan: 5 },
    { ID: 'SP-SOP-EXT-F2-03', Playbook_ID: PID, Kode: "SOP-EXT-F2-03", Nama: "Presentasi & Approval Desain", Deskripsi: "approval wajib tiap tahap; batas revisi per tahap", Jenis: 'Spine', Pemilik: "AM + Studio", Status: "Baru", DipanggilDi: "Presentasi · Approve tahap?", Dok_ID: '', Urutan: 6 },
    { ID: 'SP-SOP-EXT-F2-04', Playbook_ID: PID, Kode: "SOP-EXT-F2-04", Nama: "Handover Desain & Penutupan Design-Only", Deskripsi: "serah DED + 3D, tagih lunas design fee penuh (panggil FIN-01), masuk portfolio/konten, arsip; penutupan sukses", Jenis: 'Spine', Pemilik: "AM + Finance", Status: "Baru", DipanggilDi: "Tahap final · Lunas design fee · Tutup design-only", Dok_ID: '', Urutan: 7 },
    { ID: 'SP-SOP-EXT-F2-05', Playbook_ID: PID, Kode: "SOP-EXT-F2-05", Nama: "Penawaran & Kontrak Build", Deskripsi: "design fee dipotong, drafting kontrak harga lock (no-addendum), trigger DP/termin-1 (panggil FIN-01)", Jenis: 'Spine', Pemilik: "AM + Direktur", Status: "Baru", DipanggilDi: "Penawaran build · Ttd kontrak · DP cair", Dok_ID: '', Urutan: 8 },
    { ID: 'SP-SOP-EXT-F2-06', Playbook_ID: PID, Kode: "SOP-EXT-F2-06", Nama: "DED & Render 3D", Deskripsi: "standar deliverable desain (gambar kerja, 3D, spesifikasi) sebagai dasar RAB final & konstruksi", Jenis: 'Spine', Pemilik: "AIC + Drafter", Status: "Baru", DipanggilDi: "Tahap final (deliverable)", Dok_ID: '', Urutan: 9 },
    { ID: 'SP-SOP-EXT-F3-01', Playbook_ID: PID, Kode: "SOP-EXT-F3-01", Nama: "Mobilisasi & Pengadaan", Deskripsi: "site plan, jadwal; material: mandor request → Manops setujui → Finance bayar (panggil PRC, FIN-03)", Jenis: 'Spine', Pemilik: "Manops", Status: "Baru", DipanggilDi: "Kickoff & mobilisasi · Material", Dok_ID: '', Urutan: 10 },
    { ID: 'SP-SOP-EXT-F3-02', Playbook_ID: PID, Kode: "SOP-EXT-F3-02", Nama: "Pelaksanaan Konstruksi", Deskripsi: "eksekusi lapangan oleh mandor per termin/milestone; log progres & foto ke Hub (input di sumber)", Jenis: 'Spine', Pemilik: "Mandor (sup. Manops)", Status: "Baru", DipanggilDi: "Konstruksi berjalan", Dok_ID: '', Urutan: 11 },
    { ID: 'SP-SOP-EXT-F3-03', Playbook_ID: PID, Kode: "SOP-EXT-F3-03", Nama: "Progress & Penagihan Termin", Deskripsi: "Hilmi ukur % mingguan (dasar termin + laporan klien MKT-04); tagih per milestone; retensi ditahan", Jenis: 'Spine', Pemilik: "Estimator + Finance", Status: "Baru", DipanggilDi: "Progress mingguan · Tagih termin · Termin cair", Dok_ID: '', Urutan: 12 },
    { ID: 'SP-SOP-EXT-F3-04', Playbook_ID: PID, Kode: "SOP-EXT-F3-04", Nama: "QC Konstruksi 3 lapis", Deskripsi: "berurut Mandor (mutu fisik) → HoS (kesetiaan desain) → Manops (scope/RAB + sign-off = trigger termin); loop perbaikan; QC site final syarat Gate 3", Jenis: 'Spine', Pemilik: "Mandor → HoS → Manops", Status: "Baru", DipanggilDi: "QC milestone · QC site final", Dok_ID: '', Urutan: 13 },
    { ID: 'SP-SOP-EXT-F4-01', Playbook_ID: PID, Kode: "SOP-EXT-F4-01", Nama: "Walkthrough, Punch List & BAST", Deskripsi: "loop sampai punch list nol; punch list dibatasi cacat-vs-scope (permintaan baru = penawaran terpisah); BAST trigger pelunasan (panggil FIN-01)", Jenis: 'Spine', Pemilik: "Manops + AM", Status: "Baru", DipanggilDi: "Walkthrough · Punch list · BAST (satu aktivitas)", Dok_ID: '', Urutan: 14 },
    { ID: 'SP-SOP-EXT-F4-02', Playbook_ID: PID, Kode: "SOP-EXT-F4-02", Nama: "Styling, Foto & Testimonial", Deskripsi: "foto eksterior profesional, testimonial; amunisi konten", Jenis: 'Spine', Pemilik: "Marketing + AM", Status: "Baru", DipanggilDi: "Styling & foto", Dok_ID: '', Urutan: 15 },
    { ID: 'SP-SOP-EXT-F4-03', Playbook_ID: PID, Kode: "SOP-EXT-F4-03", Nama: "Pemeliharaan, Garansi & Retensi", Deskripsi: "masa pemeliharaan, alur klaim, pelepasan retensi di akhir masa", Jenis: 'Spine', Pemilik: "Account Manager", Status: "Baru", DipanggilDi: "Pemeliharaan + garansi", Dok_ID: '', Urutan: 16 },
    { ID: 'SP-SOP-EXT-F4-04', Playbook_ID: PID, Kode: "SOP-EXT-F4-04", Nama: "Closure & Lessons Learned", Deskripsi: "arsip dokumen, evaluasi, input perbaikan sistem", Jenis: 'Spine', Pemilik: "Manops + Direktur", Status: "Baru", DipanggilDi: "Closure", Dok_ID: '', Urutan: 17 },
    { ID: 'SP-EXT-FIN-01', Playbook_ID: PID, Kode: "SOP-FIN-01", Nama: "Penerimaan Pembayaran", Deskripsi: "", Jenis: 'Pendukung', Pemilik: "Finance", Status: "Pakai bersama interior", DipanggilDi: "Design fee (F1) · Lunas design-only / DP build (F2) · Termin (F3) · Pelunasan + retensi (F4)", Dok_ID: '', Urutan: 18 },
    { ID: 'SP-EXT-FIN-02', Playbook_ID: PID, Kode: "SOP-FIN-02", Nama: "Invoicing & Kwitansi", Deskripsi: "", Jenis: 'Pendukung', Pemilik: "Finance", Status: "Pakai bersama interior", DipanggilDi: "Tiap termin (F3)", Dok_ID: '', Urutan: 19 },
    { ID: 'SP-EXT-FIN-03', Playbook_ID: PID, Kode: "SOP-FIN-03", Nama: "Pembayaran Vendor", Deskripsi: "", Jenis: 'Pendukung', Pemilik: "Finance", Status: "Pakai bersama interior", DipanggilDi: "Pengadaan material (F3)", Dok_ID: '', Urutan: 20 },
    { ID: 'SP-EXT-PRC-01', Playbook_ID: PID, Kode: "SOP-PRC-01", Nama: "Purchase Request", Deskripsi: "", Jenis: 'Pendukung', Pemilik: "Manops", Status: "Pakai bersama interior", DipanggilDi: "F3-01", Dok_ID: '', Urutan: 21 },
    { ID: 'SP-EXT-PRC-02', Playbook_ID: PID, Kode: "SOP-PRC-02", Nama: "Purchase Order", Deskripsi: "", Jenis: 'Pendukung', Pemilik: "Manops", Status: "Pakai bersama interior", DipanggilDi: "F3-01", Dok_ID: '', Urutan: 22 },
    { ID: 'SP-EXT-PRC-03', Playbook_ID: PID, Kode: "SOP-PRC-03", Nama: "Penerimaan Barang", Deskripsi: "", Jenis: 'Pendukung', Pemilik: "Manops", Status: "Pakai bersama interior", DipanggilDi: "F3-01", Dok_ID: '', Urutan: 23 },
    { ID: 'SP-EXT-PRC-04', Playbook_ID: PID, Kode: "SOP-PRC-04", Nama: "Dokumentasi Pembelian", Deskripsi: "", Jenis: 'Pendukung', Pemilik: "Manops", Status: "Pakai bersama interior", DipanggilDi: "F3-01", Dok_ID: '', Urutan: 24 },
    { ID: 'SP-EXT-MKT-01', Playbook_ID: PID, Kode: "SOP-MKT-01", Nama: "Lead Generation Content", Deskripsi: "", Jenis: 'Pendukung', Pemilik: "Marketing", Status: "Pakai bersama interior", DipanggilDi: "Hulu, sebelum F1", Dok_ID: '', Urutan: 25 },
    { ID: 'SP-EXT-MKT-02', Playbook_ID: PID, Kode: "SOP-MKT-02", Nama: "Dokumentasi Konten Lapangan", Deskripsi: "", Jenis: 'Pendukung', Pemilik: "Marketing", Status: "Pakai bersama interior", DipanggilDi: "F3 (konstruksi) · F4 (styling)", Dok_ID: '', Urutan: 26 },
    { ID: 'SP-EXT-MKT-04', Playbook_ID: PID, Kode: "SOP-MKT-04", Nama: "Pelaporan Progres Klien", Deskripsi: "% ditimbang per milestone + foto; input di sumber (Hilmi ukur progres, mandor/Hub log foto), Darma mengemas & mengirim via portal klien", Jenis: 'Pendukung', Pemilik: "Marketing", Status: "Pakai bersama interior", DipanggilDi: "Approval tahap (F2) · tiap milestone termin (F3)", Dok_ID: '', Urutan: 27 },
    { ID: 'SP-EXT-EXT-COST-01', Playbook_ID: PID, Kode: "SOP-EXT-COST-01", Nama: "Kalkulator Eksterior & Pemeliharaan Harga/m²", Deskripsi: "cara pakai kalkulator (luas × harga/m²), definisi tipe bangunan & level finishing, & jadwal update tabel harga oleh Estimator", Jenis: 'Pendukung', Pemilik: "Estimator (Hilmi)", Status: "Baru — khas eksterior", DipanggilDi: "Konsultasi (F1) · Cost-check tiap tahap (F2)", Dok_ID: '', Urutan: 28 }
  ]);
  tulis('PlaybookDiskusi', [
    { ID: 'DSK-EXT-1', Playbook_ID: PID, Tipe: "Diskusi", Urutan: 1, Judul: "Tripwire kursi Site Engineer Konstruksi", Deskripsi: "Trial jalan tanpa SE: Manops langsung ke mandor (running 4 tahun). Usulan tripwire untuk mengisi kursi lagi: (a) > 3 proyek build paralel, (b) kejadian deviasi konstruksi-vs-DED yang lolos, atau (c) Manops mulai tak sempat verifikasi lapangan sendiri. Angka 3 final, atau digeser? Fungsi SE yang tetap harus ada PIC-nya: terjemah DED → HoS turun di QC; cost control material → Hilmi per termin; ukur progress → Hilmi mingguan. (trial Manops→Mandor)", RefKode: "" },
    { ID: 'DSK-EXT-2', Playbook_ID: PID, Tipe: "Diskusi", Urutan: 2, Judul: "Cost-check: blocking penuh atau ada jalur override?", Deskripsi: "Diusulkan deviasi > toleransi bersifat blocking — desain tidak lanjut sebelum masuk koridor. Alasannya bukan sekadar efisiensi: kalau RAB akhir jebol, klien sudah bayar desain yang tak kebeli (kecewa walau Moona dapat uang). Ada kondisi di mana Direktur boleh override (mis. klien sadar & setuju naik budget)? Siapa yang menyatakan status lolos?", RefKode: "SOP-EXT-F2-02" },
    { ID: 'DSK-EXT-3', Playbook_ID: PID, Tipe: "Diskusi", Urutan: 3, Judul: "Granularitas & jadwal update tabel harga/m²", Deskripsi: "Kalkulator hanya sebagus tabel harga/m²-nya. Perlu dikunci: dibagi per apa (tipe bangunan? level finishing? zona harga material?), dan di-update berapa sering oleh Hilmi. Tabel basi = guardrail bohong, pengulangan desain balik lagi.", RefKode: "SOP-EXT-COST-01" },
    { ID: 'DSK-EXT-4', Playbook_ID: PID, Tipe: "Diskusi", Urutan: 4, Judul: "Komposisi multi-termin + retensi", Deskripsi: "Posisi termin sudah dikunci (per progress, diukur Hilmi mingguan). Yang tersisa: komposisi (mis. DP 30 — termin progress 60 — retensi 10), retensi berapa % & cair kapan (akhir masa pemeliharaan berapa lama?), dan apakah komposisi sama untuk semua ukuran project.", RefKode: "SOP-EXT-F3-03 · FIN-02" },
    { ID: 'DSK-EXT-5', Playbook_ID: PID, Tipe: "Diskusi", Urutan: 5, Judul: "Pemotongan design fee saat lanjut build", Deskripsi: "Sudah disepakati design fee dipotong dari nilai kontrak bila lanjut. Dipotong penuh atau sebagian? Ini menentukan apakah Design Dept jadi profit center sendiri atau pintu masuk yang ‘gratis’ saat build. Pengaruh langsung ke margin.", RefKode: "SOP-EXT-F2-05" },
    { ID: 'DSK-EXT-6', Playbook_ID: PID, Tipe: "Diskusi", Urutan: 6, Judul: "Override sign-off QC 3-lapis", Deskripsi: "QC berurut Mandor→HoS→Manops, Manops sign-off final (gate uang). Kalau Mandor/HoS menolak tapi Manops mau lolos demi jadwal — siapa menang? Usulan: temuan mutu (Mandor) & kesetiaan desain (HoS) bersifat blocking; Manops hanya boleh override scope. Setuju?", RefKode: "SOP-EXT-F3-04" },
    { ID: 'DSK-EXT-7', Playbook_ID: PID, Tipe: "Risk", Urutan: 7, Judul: "Klien membangun DED Moona dengan kontraktor lain", Deskripsi: "Klien berhenti di Gate 2A lalu membangun DED Moona pakai kontraktor lain. Secara kas aman — design fee sudah lunas penuh. Tapi desain yang dijual bisa terbangun tanpa kendali mutu Moona & tanpa kredit. Keputusan saat ini: status quo — desain memang produk yang dijual, Moona tidak menghalangi. Opsi yang disiapkan bila jadi masalah: klausul lisensi penggunaan desain, atau DED final ber-watermark sampai kontrak build diteken.", RefKode: "SOP-EXT-F2-04" },
    { ID: 'DSK-EXT-8', Playbook_ID: PID, Tipe: "Diskusi", Urutan: 8, Judul: "Urutan penulisan SOP & IK", Deskripsi: "Urutan penulisan yang disarankan — mulai dari yang paling sering bikin masalah: SOP-EXT-F2-02 Cost-check (jantung \"predictable budget\") & SOP-EXT-COST-01 Kalkulator → SOP-EXT-F2-06 DED & 3D (deliverable yang dijual) → SOP-EXT-F3-04 QC 3-lapis & SOP-EXT-F3-03 Progress/termin. Sisanya menyusul.", RefKode: "SOP-EXT-F2-02" }
  ]);
  tulis('PlaybookChangelog', [
    { ID: 'CL-EXT-1', Playbook_ID: PID, Versi: "v0.2", Urutan: 1, Ringkasan: "Koreksi urutan Fase 1 (masukan owner): konsultasi → biaya survey dulu (kecil, deductible) → site survey → brief + budget lock → penawaran design SETELAH survey (akurat, berbasis data tapak) → DP design untuk mulai desain → setup kanal → Gate 1. Sisa fee diselesaikan di penutupan design-only atau dipotong ke kontrak build." },
    { ID: 'CL-EXT-2', Playbook_ID: PID, Versi: "v0.1", Urutan: 2, Ringkasan: "Draf awal — adaptasi framework Interior v2.2 ke layanan eksterior. Dua perbedaan struktural: (1) desain dijual sebagai produk berbayar + fork design-only vs design-build di akhir Fase 2; (2) cost-check kalkulator (luas × harga/m², toleransi 15–20%) sebagai gate di tiap tahap desain untuk menjamin predictable budget. Konstruksi multi-termin + retensi; progress diukur Estimator (Hilmi) mingguan sekaligus jadi input laporan klien; QC 3 lapis Mandor→HoS→Manops; trial Manops→Mandor (kursi SE konstruksi kosong + tripwire)." }
  ]);
  mxNaikkanVersi_();   // dijalankan dari editor (bukan lewat hub): cache jawaban GET dianggap usang
  return 'Seeded Peta Sistem Eksterior v0.2 (ID: ' + PID + ') — 10 kebijakan, 4 fase, 28 aktivitas, 6 gate, 28 SOP (17 spine + 11 pendukung), 8 diskusi/risk, 2 changelog.';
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
  survey_dibayar: { nama: 'Biaya survey dibayar (CRM)', jenis: 'alir' },
  respon_2jam: { nama: 'Lead direspons < 2 jam (%) (CRM)', jenis: 'alir' },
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

  // CRM: sesudah migrasi ke CRM per layanan, angka dibaca dari Peluang (Leads tinggal arsip)
  var crmB = !!(perlu.lead_masuk || perlu.deal_baru || perlu.followup_telat) && crmBaru_();
  hitungAlir('lead_masuk', function (o) {
    if (crmB) tb('Peluang').forEach(function (p) { if (String(p.Jalur) !== 'Eksterior build') tambah(o, mxTglIso_(p.TanggalMasuk)); });
    else tb('Leads').forEach(function (l) { tambah(o, mxTglIso_(l.TanggalMasuk)); });
  });
  hitungAlir('deal_baru', function (o) {
    if (crmB) {
      // Menang hasil migrasi yang tanggalnya hanya disimpulkan dari tahap CRM lama (tanpa TanggalClosing) tidak dihitung,
      // supaya riwayat scorecard tidak melonjak di minggu data lama dirapikan. Menang baru (dicatat di CRM baru) selalu dihitung.
      var tutupLama = {}, sumberMenang = {};
      tb('Leads').forEach(function (l) { var t = crmWaktuDari_(l.TanggalClosing); if (t && String(l.StatusAkhir).trim() === 'Deal') tutupLama[String(l.ID).trim()] = t; });
      tb('PeluangRiwayat').forEach(function (r) { if (String(r.Status) === 'Menang') sumberMenang[String(r.Peluang_ID)] = String(r.Sumber); });
      tb('Peluang').forEach(function (p) {
        if (String(p.Status) !== 'Menang') return;
        if (sumberMenang[String(p.ID)] === 'migrasi' && tutupLama[String(p.LeadLama || '').trim()] !== String(p.TanggalTutup)) return;
        tambah(o, mxTglIso_(p.TanggalTutup));
      });
    }
    else tb('Leads').forEach(function (l) { if (String(l.StatusAkhir).trim() === 'Deal') tambah(o, mxTglIso_(l.TanggalClosing || l.TanggalMasukTahap)); });
  });
  hitungAlir('survey_dibayar', function (o) {
    var sudah = {};
    tb('PeluangRiwayat').forEach(function (r) {
      if (String(r.Ke) !== 'Biaya survey dibayar' || String(r.Dari) === 'Biaya survey dibayar' || sudah[String(r.Peluang_ID)]) return;
      sudah[String(r.Peluang_ID)] = 1; tambah(o, mxTglIso_(r.Waktu));
    });
  });
  if (perlu.respon_2jam) {
    // % lead baru (dicatat dengan jam, bukan hasil migrasi) yang direspons ≤ 2 jam; minggu tanpa lead = kosong
    var nLead = {}, nCepat = {}, oR = {};
    minggu.forEach(function (m) { nLead[m] = 0; nCepat[m] = 0; });
    tb('Peluang').forEach(function (p) {
      var masuk = String(p.TanggalMasuk || '');
      if (String(p.Jalur) === 'Eksterior build' || String(p.LeadLama || '').trim() || !crmPunyaJam_(masuk)) return;
      var s = mxRpSenin_(masuk.slice(0, 10)); if (!ada[s]) return;
      nLead[s]++;
      var a = crmMenit_(masuk), b = crmMenit_(String(p.ResponPertama || ''));
      if (a !== null && b !== null && b - a <= 120) nCepat[s]++;
    });
    minggu.forEach(function (m) { oR[m] = nLead[m] ? Math.round(nCepat[m] / nLead[m] * 100) : null; });
    hasil.respon_2jam = oR;
  }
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
    // per keluarga: laporan & item RAB bagian dihitung ke induknya
    var lap = tb('LaporanBuild'), punyaLap = {}, kmR = mxIndukMap_(tb('Projects'));
    lap.forEach(function (r) { punyaLap[mxAkar_(kmR, r.Project_ID)] = 1; });
    var proyek = tb('Projects').filter(function (p) {
      var st = String(p.StatusProyek || 'Aktif').trim(), lay = (String(p.TipeProyek || '') + '|' + String(p.TipeLayanan || '')).toLowerCase();
      return kmR.induk[String(p.ID)] === String(p.ID) && (st === '' || st === 'Aktif') && (lay.indexOf('build') >= 0 || mxPunyaBagian_(kmR, String(p.ID))) && punyaLap[String(p.ID)];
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
            if (mxAkar_(kmR, r.Project_ID) !== pid) return;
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
          var kel = mxPunyaBagian_(kmR, pid), item = rab.filter(function (x) { return mxAkar_(kmR, x.Project_ID) === pid; }), bobot = 0, naik = 0;
          item.forEach(function (it) {
            var b = kel ? mxNum_(it.Total) : mxNum_(it.Bobot), sebelum = 0, sesudah = 0;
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
    if (crmB) return tb('Peluang').filter(function (p) {
      var st = String(p.Status || 'Terbuka'), t = mxTglIso_(p.FollowUp);
      return (st === 'Terbuka' || st === 'Ditunda') && t && t < hariIni;
    }).length;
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
  var pr = sheet('Projects'), km = mxIndukMap_(pr ? mxTabel_(pr).rows : []);
  Object.keys(km.ada).forEach(function (id) { nama[id] = mxNamaKeluarga_(km, id); });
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

// ════════════════════════════════════════════════════
// NOTIFIKASI (17 Des 2026, permintaan Adhim): pemberitahuan di hub + notifikasi HP (Web Push)
// - Sheet Notifikasi: satu baris per penerima. Sheet PushLangganan: HP/browser yang mengaktifkan notifikasi.
// - Web Push dikirim langsung dari Apps Script tanpa layanan luar: VAPID (ES256, kurva P-256) dihitung di sini.
//   Pesan tanpa isi; service worker mengambil isinya lewat getNotifPush (dikenali dari alamat langganannya).
// - Kunci VAPID dibuat otomatis sekali dan disimpan di Script Property MX_VAPID (jangan dibagikan).
// ════════════════════════════════════════════════════
var MX_NOTIF_HEAD = ['ID', 'User_ID', 'Jenis', 'Judul', 'Isi', 'Link', 'Ref', 'Dibuat', 'Dibaca'];
var MX_PUSH_HEAD = ['ID', 'User_ID', 'Endpoint', 'UA', 'Dibuat', 'Terakhir', 'Aktif'];
var MX_PUSH_HOST = /^https:\/\/(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com|[a-z0-9.-]+\.push\.apple\.com)\//i;

// ── P-256 / ES256 ──
var MX_EC = (function () {
  var p = BigInt('0xffffffff00000001000000000000000000000000ffffffffffffffffffffffff');
  var n = BigInt('0xffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551');
  var G = [BigInt('0x6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296'), BigInt('0x4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5'), BigInt(1)];
  var Z = BigInt(0), S1 = BigInt(1), S2 = BigInt(2), S3 = BigInt(3), S4 = BigInt(4), S8 = BigInt(8);
  function m(a, q) { var r = a % q; return r < Z ? r + q : r; }
  function pw(b, e, q) { var r = S1; b = m(b, q); while (e > Z) { if (e & S1) r = r * b % q; b = b * b % q; e >>= S1; } return r; }
  function inv(a, q) { return pw(a, q - S2, q); }
  function dbl(P) {
    var X = P[0], Y = P[1], Zz = P[2]; if (Zz === Z || Y === Z) return [S1, S1, Z];
    var d = Zz * Zz % p, g = Y * Y % p, b = X * g % p, a = m(S3 * m(X - d, p) * (X + d), p);
    var X3 = m(a * a - S8 * b, p), Z3 = m((Y + Zz) * (Y + Zz) - g - d, p), Y3 = m(a * m(S4 * b - X3, p) - S8 * g % p * g, p);
    return [X3, Y3, Z3];
  }
  function add(P, Q) {
    if (P[2] === Z) return Q; if (Q[2] === Z) return P;
    var z1 = P[2] * P[2] % p, z2 = Q[2] * Q[2] % p, u1 = P[0] * z2 % p, u2 = Q[0] * z1 % p, s1 = P[1] * Q[2] % p * z2 % p, s2 = Q[1] * P[2] % p * z1 % p;
    var h = m(u2 - u1, p), r = m(s2 - s1, p);
    if (h === Z) return r === Z ? dbl(P) : [S1, S1, Z];
    var hh = h * h % p, hhh = h * hh % p, v = u1 * hh % p;
    var X3 = m(r * r - hhh - S2 * v, p), Y3 = m(r * m(v - X3, p) - s1 * hhh, p), Z3 = P[2] * Q[2] % p * h % p;
    return [X3, Y3, Z3];
  }
  function mul(k, P) { var R = [S1, S1, Z], A = P; while (k > Z) { if (k & S1) R = add(R, A); A = dbl(A); k >>= S1; } return R; }
  function afin(P) { var zi = inv(P[2], p), z2 = zi * zi % p; return [P[0] * z2 % p, P[1] * z2 % p * zi % p]; }
  return { p: p, n: n, G: G, m: m, inv: inv, mul: mul, afin: afin };
})();
function mxBytesKeBig_(b) { var h = '0x'; for (var i = 0; i < b.length; i++) h += ('0' + ((b[i] + 256) % 256).toString(16)).slice(-2); return BigInt(h.length > 2 ? h : '0x0'); }
function mxBigKeBytes_(x) { var h = x.toString(16); while (h.length < 64) h = '0' + h; var o = []; for (var i = 0; i < 64; i += 2) { var v = parseInt(h.substr(i, 2), 16); o.push(v > 127 ? v - 256 : v); } return o; }
function mxB64u_(x) { return Utilities.base64EncodeWebSafe(x).replace(/=+$/, ''); }
function mxSha256_(s) { return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8); }
function mxAcak256_(tambah) { return mxBytesKeBig_(mxSha256_([Utilities.getUuid(), Utilities.getUuid(), Utilities.getUuid(), Utilities.getUuid(), Date.now(), tambah || ''].join('|'))); }
// Tanda tangan ES256 (r‖s, 64 byte). k = hash(acak + kunci + pesan): unik per pesan walau sumber acak lemah.
function mxEs256_(pesan, d) {
  var e = mxBytesKeBig_(mxSha256_(pesan)), n = MX_EC.n;
  for (var coba = 0; coba < 8; coba++) {
    var k = MX_EC.m(mxAcak256_(d.toString(16) + '|' + pesan + '|' + coba), n - BigInt(1)) + BigInt(1);
    var r = MX_EC.m(MX_EC.afin(MX_EC.mul(k, MX_EC.G))[0], n); if (r === BigInt(0)) continue;
    var s = MX_EC.m(MX_EC.inv(k, n) * MX_EC.m(e + r * d, n), n); if (s === BigInt(0)) continue;
    return mxBigKeBytes_(r).concat(mxBigKeBytes_(s));
  }
  throw new Error('Gagal menandatangani');
}
function mxVapid_() {
  var pr = PropertiesService.getScriptProperties(), v = pr.getProperty('MX_VAPID');
  if (v) { var o = JSON.parse(v); return { d: BigInt('0x' + o.d), pub: o.pub }; }
  var d = MX_EC.m(mxAcak256_('vapid'), MX_EC.n - BigInt(1)) + BigInt(1), Q = MX_EC.afin(MX_EC.mul(d, MX_EC.G));
  var pub = mxB64u_([4].concat(mxBigKeBytes_(Q[0]), mxBigKeBytes_(Q[1])));
  pr.setProperty('MX_VAPID', JSON.stringify({ d: d.toString(16), pub: pub, dibuat: crmSekarang_() }));
  return { d: d, pub: pub };
}
function mxVapidJwt_(aud, vk) {
  var c = CacheService.getScriptCache(), key = 'mx_vjwt_' + aud.replace(/[^a-z0-9]/gi, '_'), ada = c.get(key);
  if (ada) return ada;
  var isi = mxB64u_(JSON.stringify({ typ: 'JWT', alg: 'ES256' })) + '.' + mxB64u_(JSON.stringify({ aud: aud, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: 'mailto:hi.moonaarchitect@gmail.com' }));
  var jwt = isi + '.' + mxB64u_(mxEs256_(isi, vk.d));
  c.put(key, jwt, 11 * 3600);
  return jwt;
}

// ── Pengguna ──
function mxUsersAktif_() {
  var sh = sheet('Users'); if (!sh) return [];
  return norm(sh.getDataRange().getValues()).filter(function (r) { return r.ID && String(r.Aktif).toUpperCase() !== 'FALSE' && String(r.Aktif).toLowerCase() !== 'nonaktif'; });
}
function mxIdDariNama_(users, nama) {
  var k = String(nama || '').trim().toLowerCase(); if (!k) return '';
  var u = users.filter(function (x) { return String(x.Nama || '').trim().toLowerCase() === k; })[0];
  return u ? String(u.ID) : '';
}
function mxIdDariRole_(users, roles) { return users.filter(function (x) { return roles.indexOf(String(x.Role)) >= 0; }).map(function (x) { return String(x.ID); }); }

// ── Kirim ──
// ids: penerima; n: {jenis, judul, isi, link, ref}; kecuali: ID pelaku (tidak diberi tahu tentang aksinya sendiri)
function mxNotif_(ids, n, kecuali) {
  var uniq = {}; (ids || []).forEach(function (id) { id = String(id || ''); if (id && id !== String(kecuali || '')) uniq[id] = 1; });
  var penerima = Object.keys(uniq); if (!penerima.length) return 0;
  var sh = mxSheet_('Notifikasi', MX_NOTIF_HEAD), h = mxEnsureCols_(sh, MX_NOTIF_HEAD), now = crmSekarang_(), dasar = nowId();
  var baris = penerima.map(function (id, i) {
    var o = { ID: 'NTF-' + dasar + '-' + i, User_ID: id, Jenis: n.jenis || '', Judul: String(n.judul || '').slice(0, 120), Isi: String(n.isi || '').slice(0, 300), Link: n.link || '', Ref: n.ref || '', Dibuat: now, Dibaca: '' };
    return h.map(function (k) { return mxSel_(o.hasOwnProperty(k) ? o[k] : ''); });
  });
  sh.getRange(sh.getLastRow() + 1, 1, baris.length, h.length).setValues(baris);
  try { mxKirimPush_(penerima); } catch (e) { console.log('push gagal: ' + e); }
  return penerima.length;
}
function mxKirimPush_(userIds) {
  var sh = sheet('PushLangganan'); if (!sh) return 0;
  var mau = {}; userIds.forEach(function (id) { mau[String(id)] = 1; });
  var tb = mxTabel_(sh), subs = tb.rows.filter(function (r) { return mau[mxLiveTeks_(r.User_ID)] && String(r.Aktif).toUpperCase() === 'TRUE' && MX_PUSH_HOST.test(mxLiveTeks_(r.Endpoint)); });
  if (!subs.length) return 0;
  var vk = mxVapid_();
  var res = UrlFetchApp.fetchAll(subs.map(function (r) {
    var url = mxLiveTeks_(r.Endpoint), aud = url.match(/^https:\/\/[^/]+/)[0];
    return { url: url, method: 'post', payload: '', muteHttpExceptions: true, headers: { TTL: '86400', Urgency: 'high', Authorization: 'vapid t=' + mxVapidJwt_(aud, vk) + ', k=' + vk.pub } };
  }));
  var cA = tb.h.indexOf('Aktif'), cT = tb.h.indexOf('Terakhir'), now = mxSel_(crmSekarang_()), ok = 0;
  res.forEach(function (x, i) {
    var kode = x.getResponseCode(), r = subs[i];
    if (kode === 404 || kode === 410) sh.getRange(r._row, cA + 1).setValue('FALSE');      // langganan sudah tidak berlaku
    else if (kode >= 200 && kode < 300) { ok++; if (cT >= 0) sh.getRange(r._row, cT + 1).setValue(now); }
    else console.log('push ' + kode + ' ' + mxLiveTeks_(r.Endpoint).slice(0, 40));
  });
  return ok;
}

// ── Aksi ──
function mxNotifUser_(uid) {
  var sh = sheet('Notifikasi'); if (!sh) return [];
  return mxTabel_(sh).rows.filter(function (r) { return mxLiveTeks_(r.User_ID) === uid; });
}
function getNotifikasi(params, u) {
  var rows = mxNotifUser_(String(u.id)), belum = rows.filter(function (r) { return !mxLiveTeks_(r.Dibaca); }).length;
  var data = rows.slice(-40).reverse().map(function (r) { return { id: mxLiveTeks_(r.ID), jenis: mxLiveTeks_(r.Jenis), judul: mxLiveTeks_(r.Judul), isi: mxLiveTeks_(r.Isi), link: mxLiveTeks_(r.Link), dibuat: mxLiveTeks_(r.Dibuat), dibaca: !!mxLiveTeks_(r.Dibaca) }; });
  var vk = null; try { vk = mxVapid_().pub; } catch (e) {}
  return response({ status: 'ok', data: data, belum: belum, vapid: vk });
}
function bacaNotifikasi(data) {
  var uid = String(data.actor.id), semua = !!data.semua, mau = {}; (Array.isArray(data.ids) ? data.ids : []).forEach(function (x) { mau[String(x)] = 1; });
  var sh = sheet('Notifikasi'); if (!sh) return response({ status: 'ok', data: { dibaca: 0 } });
  var tb = mxTabel_(sh), c = tb.h.indexOf('Dibaca') + 1, now = mxSel_(crmSekarang_()), n = 0;
  tb.rows.forEach(function (r) { if (mxLiveTeks_(r.User_ID) === uid && !mxLiveTeks_(r.Dibaca) && (semua || mau[mxLiveTeks_(r.ID)])) { sh.getRange(r._row, c).setValue(now); n++; } });
  return response({ status: 'ok', data: { dibaca: n } });
}
function daftarPush(data) {
  var ep = String(data.endpoint || '').trim(), uid = String(data.actor.id);
  if (!MX_PUSH_HOST.test(ep) || ep.length > 1000) return mxGagal_('Alamat notifikasi tidak dikenal');
  return mxRpKunci_(function () {
    var sh = mxSheet_('PushLangganan', MX_PUSH_HEAD), tb = mxTabel_(sh), now = crmSekarang_(), ua = String(data.ua || '').slice(0, 160);
    var r = tb.rows.filter(function (x) { return mxLiveTeks_(x.Endpoint) === ep; })[0];
    if (r) { r.User_ID = uid; r.UA = ua; r.Aktif = 'TRUE'; r.Terakhir = now; mxTulisSemua_(tb); }
    else sh.appendRow(tb.h.map(function (k) { return mxSel_({ ID: 'PSH-' + nowId(), User_ID: uid, Endpoint: ep, UA: ua, Dibuat: now, Terakhir: now, Aktif: 'TRUE' }[k] || ''); }));
    return response({ status: 'ok' });
  });
}
function hapusPush(data) {
  var ep = String(data.endpoint || '').trim(), uid = String(data.actor.id), sh = sheet('PushLangganan');
  if (!sh) return response({ status: 'ok' });
  var tb = mxTabel_(sh), c = tb.h.indexOf('Aktif') + 1;
  tb.rows.forEach(function (r) { if (mxLiveTeks_(r.Endpoint) === ep && mxLiveTeks_(r.User_ID) === uid) sh.getRange(r._row, c).setValue('FALSE'); });
  return response({ status: 'ok' });
}
function tesNotifikasi(data) {
  var n = mxNotif_([data.actor.id], { jenis: 'tes', judul: 'Notifikasi HP aktif', isi: 'Mulai sekarang tugas dan permintaan persetujuan muncul di HP ini.', link: 'moona-v2-dashboard.html' });
  return response({ status: 'ok', data: { terkirim: n } });
}
// Publik (dipanggil service worker, tanpa sesi): dikenali dari alamat langganan yang hanya diketahui HP itu
function getNotifPush(params) {
  var ep = String((params && params.endpoint) || '').trim(), sh = sheet('PushLangganan');
  if (!ep || !sh) return response({ status: 'ok', data: [] });
  var s = mxTabel_(sh).rows.filter(function (r) { return mxLiveTeks_(r.Endpoint) === ep && String(r.Aktif).toUpperCase() === 'TRUE'; })[0];
  if (!s) return response({ status: 'ok', data: [] });
  var rows = mxNotifUser_(mxLiveTeks_(s.User_ID)).filter(function (r) { return !mxLiveTeks_(r.Dibaca); });
  var data = rows.slice(-5).reverse().map(function (r) { return { id: mxLiveTeks_(r.ID), judul: mxLiveTeks_(r.Judul), isi: mxLiveTeks_(r.Isi), link: mxLiveTeks_(r.Link) }; });
  return response({ status: 'ok', data: data, belum: rows.length });
}

// ── Kapan memberi tahu (dipanggil doPost setelah aksi berhasil) ──
function mxNotifSebelum_(action, data) {
  if (action === 'updateTaskAssign') { var t = mxCari_(mxTabel_(sheet('TaskAssign')), data.id); return { staf: t ? String(t.StaffNama || '') : '' }; }
  if (action === 'simpanAddendum') return { baru: !data.id };   // aksi mengisi data.id sendiri untuk log
  return null;
}
function mxNamaProyek_(pid) { var sh = sheet('Projects'); if (!sh) return ''; var r = mxCari_(mxTabel_(sh), pid); return r ? String(r.NamaProyek || '') : ''; }
function mxNotifSesudah_(action, data, u, res, sebelum) {
  var hasil = {}; try { hasil = JSON.parse(res.getContent()); } catch (e) { return; }
  if (!hasil || hasil.status !== 'ok') return;
  var users = null, U = function () { return users || (users = mxUsersAktif_()); }, pelaku = String(u.id), nama = String(u.nama || '');
  if (action === 'addTaskAssign' || (action === 'updateTaskAssign' && sebelum && String(data.staffNama || '').trim().toLowerCase() !== sebelum.staf.trim().toLowerCase())) {
    var pr = mxNamaProyek_(data.projectId || (mxCari_(mxTabel_(sheet('TaskAssign')), data.id) || {}).Project_ID);
    mxNotif_([mxIdDariNama_(U(), data.staffNama)], { jenis: 'tugas', judul: 'Tugas baru: ' + (data.faseDesign || 'tugas proyek'), isi: (pr ? pr + ' · ' : '') + 'dari ' + nama + (data.tanggalSelesai ? ' · tenggat ' + mxIsoDate_(data.tanggalSelesai) : ''), link: 'moona-v2-dashboard.html', ref: hasil.id || data.id }, pelaku);
  } else if (action === 'addLaporanBuildBatch') {
    var n = Array.isArray(data.items) ? data.items.length : 0;
    mxNotif_(mxIdDariRole_(U(), ['OperasionalManager']), { jenis: 'approval', judul: 'Laporan lapangan menunggu approval', isi: mxNamaProyek_(data.projectId) + ' · ' + n + ' item dari ' + (data.pic || nama), link: 'moona-v2-laporan-build-v4.html', ref: hasil.laporanId || '' }, pelaku);
  } else if (action === 'addLaporanDesign') {
    mxNotif_(mxIdDariRole_(U(), ['StudioHead']), { jenis: 'approval', judul: 'Laporan desain menunggu approval', isi: mxNamaProyek_(data.projectId) + ' · ' + (data.fase || '') + ' ' + (data.persentase || '') + '% dari ' + (data.pic || nama), link: 'moona-v2-laporan-design-v4.html', ref: hasil.id || '' }, pelaku);
  } else if (action === 'approvalLaporanBuild' || action === 'approvalLaporanBuildBatch') {
    var ids = action === 'approvalLaporanBuild' ? [String(data.id)] : (Array.isArray(data.ids) ? data.ids.map(String) : []), mau = {}; ids.forEach(function (x) { mau[x] = 1; });
    var per = {}; mxTabel_(sheet('LaporanBuild')).rows.forEach(function (r) { if (!mau[String(r.ID)]) return; var k = String(r.PIC || '') + '|' + String(r.Project_ID); per[k] = per[k] || { pic: String(r.PIC || ''), pid: String(r.Project_ID), n: 0 }; per[k].n++; });
    var ok = String(data.status) === 'Approved';
    Object.keys(per).forEach(function (k) { var x = per[k]; mxNotif_([mxIdDariNama_(U(), x.pic)], { jenis: 'hasil', judul: 'Laporan lapangan ' + (ok ? 'disetujui' : 'ditolak'), isi: mxNamaProyek_(x.pid) + ' · ' + x.n + ' item' + (!ok && data.catatan ? ' · ' + String(data.catatan).slice(0, 120) : ''), link: 'moona-v2-laporan-build-v4.html' }, pelaku); });
  } else if (action === 'approvalLaporanDesign') {
    var ld = mxCari_(mxTabel_(sheet('LaporanDesign')), data.id); if (!ld) return;
    var ok2 = String(data.status) === 'Approved';
    mxNotif_([mxIdDariNama_(U(), ld.PIC)], { jenis: 'hasil', judul: 'Laporan desain ' + (ok2 ? 'disetujui' : 'ditolak'), isi: mxNamaProyek_(ld.Project_ID) + ' · ' + String(ld.FaseDesign || '') + (!ok2 && data.catatan ? ' · ' + String(data.catatan).slice(0, 120) : ''), link: 'moona-v2-laporan-design-v4.html' }, pelaku);
  } else if (action === 'simpanAddendum' && sebelum && sebelum.baru) {
    mxNotif_(mxIdDariRole_(U(), ['Finance']), { jenis: 'approval', judul: 'Addendum menunggu cek', isi: mxNamaProyek_(data.projectId) + ' · ' + mxRpTeks_(data.nilai) + ' · dicatat ' + nama, link: 'moona-v2-finance.html' }, pelaku);
  }
}

// ════════════════════════════════════════════════════
// PEMBELIAN (17 Des 2026, keputusan Adhim — lihat claude/pembayaran-pr-po.md)
// PR (SE/Nuli, tanpa harga) → PO (harga + pemasok) → acc Manops (+ acc Owner kalau ≥ batas) → [bayar dulu / DP = uang muka]
// → SE kirim dokumentasi barang sampai → diverifikasi (Suci) → faktur (Suci; biaya proyek + utang, potong uang muka)
// → maker (Suci, bukti maker) → rilis (Elfira). Batal faktur: Elfira + alasan. Upah tukang: harga = tarif Manops × hari,
// tanpa dokumentasi barang (kehadiran difoto di PR). Peran per orang di sheet PengaturanPersetujuan (hanya Owner).
// ════════════════════════════════════════════════════
var MX_PB_HEAD = ['ID', 'NoPR', 'NoPO', 'Project_ID', 'Jenis', 'Judul', 'Pemasok_ID', 'Items', 'Total', 'Status', 'BayarDulu', 'Catatan', 'Lampiran', 'DibuatPada', 'DibuatOleh', 'DibuatOleh_ID', 'DiajukanPada', 'AccOpsPada', 'AccOpsOleh', 'AccOwnerPada', 'AccOwnerOleh', 'DitolakPada', 'DitolakOleh', 'AlasanTolak', 'Diubah', 'DiubahOleh', 'Untuk', 'Akun', 'CalonAset'];
var MX_TR_HEAD = ['ID', 'Pembelian_ID', 'Project_ID', 'Tanggal', 'Foto', 'Catatan', 'Status', 'DikirimOleh', 'DikirimOleh_ID', 'DikirimPada', 'DiverifikasiOleh', 'DiverifikasiPada', 'AlasanTolak'];
var MX_FK_HEAD = ['ID', 'NoFaktur', 'Pembelian_ID', 'Project_ID', 'Pemasok_ID', 'Tanggal', 'Nominal', 'PotongUangMuka', 'Akun', 'NoNota', 'FotoNota', 'Status', 'DibuatOleh', 'DibuatPada', 'AlasanBatal', 'DibatalkanOleh', 'DibatalkanPada', 'Cashflow_ID', 'Opex_ID'];
var MX_BY_HEAD = ['ID', 'Pembelian_ID', 'Faktur_ID', 'Jenis', 'Nominal', 'Rekening', 'BuktiMaker', 'Status', 'DibuatOleh', 'DibuatOleh_ID', 'DibuatPada', 'DirilisOleh', 'DirilisPada', 'TanggalRilis', 'Catatan', 'AlasanBatal'];
var MX_PM_HEAD = ['ID', 'Nama', 'Jenis', 'Kontak', 'Bank', 'NoRek', 'AtasNama', 'TarifHarian', 'Keahlian', 'Catatan', 'Aktif', 'Diubah', 'DiubahOleh'];
var MX_PP_HEAD = ['Kunci', 'Nilai', 'Diubah', 'DiubahOleh'];
var MX_PB_JENIS = { 'Material': 'Material', 'Sewa alat': 'Sewa alat', 'Jasa': 'Lain-lain proyek', 'Subkon': 'Subkon', 'Borongan': 'Jasa tukang borongan', 'Upah tukang': 'Jasa tukang harian' };
var MX_PB_ST = { draf: 'Draf', ops: 'Menunggu acc Manops', keu: 'Menunggu acc manager finance', owner: 'Menunggu acc Owner', ok: 'Disetujui', tolak: 'Ditolak', batal: 'Batal', selesai: 'Selesai' };
// PR kantor (keputusan Adhim 17 Des 22.36): dibuat Owner & para manager (Darma, Nuli, Elfira), acc manager finance (≥ batas biaya kantor → Owner),
// barang wajib dokumentasi sampai diverifikasi admin finance (jasa tidak), faktur → opex (Opex Ref FK:). Barang aset sementara tetap opex (tanda CalonAset).
var MX_PB_JENIS_KANTOR = ['Barang kantor', 'Jasa kantor'];
function mxPbKantor_(r) { return mxLiveTeks_(r && r.Untuk) === 'Kantor'; }
function mxPbTanpaBarang_(jenis) { return jenis === 'Upah tukang' || jenis === 'Jasa kantor'; }
function mxPbTujuan_(r) { return mxPbKantor_(r) ? 'Kantor' : mxNamaProyek_(r.Project_ID); }
function mxPbPembuatKantor_(u, atur) { return String(u.role) === 'Owner' || (atur.prKantor || []).indexOf(String(u.id)) >= 0; }
// Orang yang dapat menu Pembelian walau perannya tidak (pembuat PR kantor & pemegang petty cash); cache, dibuang saat pengaturan disimpan
function mxPbAksesOrang_() {
  var c = CacheService.getScriptCache(), hit = c.get('mx_pb_orang');
  if (hit) { try { return JSON.parse(hit); } catch (e) {} }
  var a = mxPbAtur_(), m = {};
  (a.prKantor || []).forEach(function (id) { m[String(id)] = 1; });
  (a.pemegang || []).forEach(function (p) { m[String(p.id)] = 1; });
  c.put('mx_pb_orang', JSON.stringify(m), a.tersimpan ? 21600 : 600);
  return m;
}
var MX_PB_REKENING = ['BCA Operasional', 'BCA HO'];

// ── Pengaturan persetujuan ──
function mxPbAtur_(users) {
  var sh = sheet('PengaturanPersetujuan'), m = {};
  if (sh) mxTabel_(sh).rows.forEach(function (r) { m[mxLiveTeks_(r.Kunci)] = mxLiveTeks_(r.Nilai); });
  users = users || mxUsersAktif_();
  var fin = users.filter(function (u) { return String(u.Role) === 'Finance'; });
  var nama = function (re) { return fin.filter(function (u) { return re.test(String(u.Nama || '')); }).map(function (u) { return String(u.ID); }); };
  var daftar = function (k, bawaan) { if (m[k] !== undefined && m[k] !== '') { try { var a = JSON.parse(m[k]); if (Array.isArray(a)) return a.map(String); } catch (e) {} } return bawaan; };
  var maker = daftar('maker', nama(/suci/i)), perilisDef = daftar('perilis', nama(/elfira/i));
  var kk = mxKkAtur_(m, users, { maker: maker, perilis: perilisDef });
  return {
    batasKasKecil: kk.batasKasKecil, batasOwnerKantor: kk.batasOwnerKantor, accKantor: kk.accKantor, verifKk: kk.verifKk, pemegang: kk.pemegang,
    prKantor: daftar('pr_kantor', (function () { var o = {}; mxIdDariRole_(users, ['Owner', 'OperasionalManager']).concat(perilisDef, users.filter(function (x) { return /darma/i.test(String(x.Nama || '')); }).map(function (x) { return String(x.ID); })).forEach(function (id) { o[id] = 1; }); return Object.keys(o); })()),
    batasOwner: m.batas_owner !== undefined && m.batas_owner !== '' ? mxNum_(m.batas_owner) : 15000000,
    accPo: daftar('acc_po', mxIdDariRole_(users, ['OperasionalManager'])),
    verifikasi: daftar('verifikasi', maker), faktur: daftar('faktur', maker), maker: maker,
    perilis: daftar('perilis', nama(/elfira/i)),
    tersimpan: Object.keys(m).length > 0
  };
}
function mxPbBoleh_(u, atur, peran) { return String(u.role) === 'Owner' || (atur[peran] || []).indexOf(String(u.id)) >= 0; }
function mxPbPembuat_(u) { return ['Owner', 'OperasionalManager', 'SiteEngineer'].indexOf(String(u.role)) >= 0; }
function simpanPengaturanPersetujuan(data) {
  var users = mxUsersAktif_(), ids = {}; users.forEach(function (x) { ids[String(x.ID)] = 1; });
  var batas = Math.round(mxNum_(data.batasOwner));
  if (!(batas >= 0) || batas > 1e11) return mxGagal_('Batas acc Owner harus angka 0 atau lebih');
  var isi = { batas_owner: batas };
  var cek = '';
  ['accPo', 'verifikasi', 'faktur', 'maker', 'perilis'].forEach(function (k) {
    var a = (Array.isArray(data[k]) ? data[k] : []).map(String).filter(function (x) { return ids[x]; });
    if (!a.length && k !== 'verifikasi') cek = cek || k;
    isi[{ accPo: 'acc_po', verifikasi: 'verifikasi', faktur: 'faktur', maker: 'maker', perilis: 'perilis' }[k]] = JSON.stringify(a);
  });
  if (cek) return mxGagal_('Pilih minimal satu orang untuk setiap peran');
  if (data.batasKasKecil !== undefined) { var bk = Math.round(mxNum_(data.batasKasKecil)); if (!(bk > 0) || bk > 1e9) return mxGagal_('Batas petty cash per nota harus lebih dari 0'); isi.batas_kas_kecil = bk; }
  if (data.batasOwnerKantor !== undefined) { var bo = Math.round(mxNum_(data.batasOwnerKantor)); if (!(bo >= 0) || bo > 1e11) return mxGagal_('Batas acc Owner biaya kantor harus angka 0 atau lebih'); isi.batas_owner_kantor = bo; }
  var cek2 = '';
  [['accKantor', 'acc_kantor'], ['verifKk', 'verif_kk']].forEach(function (kv) {
    if (data[kv[0]] === undefined) return; var a2 = (Array.isArray(data[kv[0]]) ? data[kv[0]] : []).map(String).filter(function (x) { return ids[x]; });
    if (!a2.length) cek2 = cek2 || kv[0]; isi[kv[1]] = JSON.stringify(a2);
  });
  if (cek2) return mxGagal_('Pilih minimal satu orang untuk acc biaya kantor dan verifikasi petty cash');
  if (data.prKantor !== undefined) { var pk = (Array.isArray(data.prKantor) ? data.prKantor : []).map(String).filter(function (x) { return ids[x]; }); if (!pk.length) return mxGagal_('Pilih minimal satu orang pembuat PR kantor'); isi.pr_kantor = JSON.stringify(pk); }
  if (data.pemegang !== undefined) {
    var pm = [], dob = {}, errP = '';
    (Array.isArray(data.pemegang) ? data.pemegang : []).forEach(function (x) { var id = String(x && x.id || ''), pl = Math.round(mxNum_(x && x.plafon)); if (!ids[id] || dob[id]) return; if (!(pl > 0) || pl > 1e9) { errP = 'Isi plafon setiap pemegang'; return; } dob[id] = 1; pm.push({ id: id, plafon: pl }); });
    if (errP) return mxGagal_(errP); isi.kk_pemegang = JSON.stringify(pm);
  }
  return mxRpKunci_(function () {
    var tb = mxTabel_(mxSheet_('PengaturanPersetujuan', MX_PP_HEAD)), now = crmSekarang_(), oleh = String(data.actor.nama || ''), lama = mxPbAtur_(users);
    Object.keys(isi).forEach(function (k) {
      var r = tb.rows.filter(function (x) { return mxLiveTeks_(x.Kunci) === k; })[0];
      if (r) mxTulis_(tb, r, { Nilai: isi[k], Diubah: now, DiubahOleh: oleh }); else mxTambah_(tb, { Kunci: k, Nilai: isi[k], Diubah: now, DiubahOleh: oleh });
    });
    MX_LOG_RINGKAS = 'Batas acc Owner ' + mxRpTeks_(lama.batasOwner) + ' → ' + mxRpTeks_(batas);
    try { CacheService.getScriptCache().remove('mx_pb_orang'); } catch (eC) {}
    return response({ status: 'ok' });
  });
}

// ── Pemasok & tukang ──
function simpanPemasok(data) {
  var u = data.actor, boleh = ['Owner', 'OperasionalManager', 'Finance'].indexOf(String(u.role)) >= 0;
  if (!boleh) return mxGagal_('Pemasok diisi oleh Finance atau Manops');
  var nama = String(data.nama || '').trim().slice(0, 80), jenis = String(data.jenis || 'Toko');
  if (!nama) return mxGagal_('Isi nama pemasok / tukang');
  if (['Toko', 'Subkon', 'Tukang', 'Jasa'].indexOf(jenis) < 0) return mxGagal_('Jenis tidak dikenal');
  return mxRpKunci_(function () {
    var tb = mxTabel_(mxSheet_('Pemasok', MX_PM_HEAD)), r = data.id ? mxCari_(tb, data.id) : null, now = crmSekarang_();
    if (data.id && !r) return mxGagal_('Pemasok tidak ditemukan. Muat ulang halaman.');
    var dobel = tb.rows.filter(function (x) { return x !== r && mxLiveTeks_(x.Nama).toLowerCase() === nama.toLowerCase() && mxLiveTeks_(x.Jenis) === jenis; })[0];
    if (dobel) return mxGagal_(jenis + ' dengan nama itu sudah ada');
    var isi = { Nama: nama, Jenis: jenis, Kontak: String(data.kontak || '').slice(0, 60), Keahlian: String(data.keahlian || '').slice(0, 60), Catatan: String(data.catatan || '').slice(0, 300), Aktif: data.aktif === false ? 'FALSE' : 'TRUE', Diubah: now, DiubahOleh: String(u.nama || '') };
    // Rekening tujuan hanya diisi Finance / Owner; tarif tukang hanya Manops / Owner
    if (['Owner', 'Finance'].indexOf(String(u.role)) >= 0) { isi.Bank = String(data.bank || '').slice(0, 40); isi.NoRek = String(data.noRek || '').replace(/[^\d -]/g, '').slice(0, 30); isi.AtasNama = String(data.atasNama || '').slice(0, 80); }
    if (['Owner', 'OperasionalManager'].indexOf(String(u.role)) >= 0 && data.tarifHarian !== undefined) { var t = Math.round(mxNum_(data.tarifHarian)); if (!(t >= 0)) return mxGagal_('Tarif harus angka'); isi.TarifHarian = t; }
    if (r) mxTulis_(tb, r, isi); else { isi.ID = mxRpId_('PMS'); mxTambah_(tb, isi); }
    data.id = r ? data.id : isi.ID;
    return response({ status: 'ok', id: data.id });
  });
}

// ── Nomor dokumen ──
function mxPbNomor_(rows, kolom, awalan) {
  var yy = mxToday_().slice(2, 4), bln = MX_ROMAWI[Number(mxToday_().slice(5, 7)) - 1], maks = 0;
  rows.forEach(function (r) { var m = mxLiveTeks_(r[kolom]).match(/^[A-Z]+\/(\d+)\/[IVX]+\/(\d{2})$/); if (m && m[2] === yy) maks = Math.max(maks, Number(m[1])); });
  return awalan + '/' + ('000' + (maks + 1)).slice(-4) + '/' + bln + '/' + yy;
}
// Upah tukang (keputusan Adhim 17 Des 10.13): SE mengisi tukang & hari, upah per hari diisi manual oleh Manops (Nuli).
// bolehHarga = pengisi Manops/Owner; selain itu harga upah diambil dari isian Manops sebelumnya (lama) per tukang.
function mxPbBolehUpah_(u) { return ['Owner', 'OperasionalManager'].indexOf(String(u && u.role)) >= 0; }
function mxPbItems_(raw, jenis, pemasok, bolehHarga, lama) {
  var arr = Array.isArray(raw) ? raw.slice(0, 80) : [], out = [], err = '';
  var tarif = {}; pemasok.forEach(function (p) { tarif[String(p.ID)] = { nama: mxLiveTeks_(p.Nama), jenis: mxLiveTeks_(p.Jenis) }; });
  var hargaLama = {}; (lama || []).forEach(function (x) { if (x && x.tukangId && x.harga !== null && x.harga !== undefined) hargaLama[String(x.tukangId)] = x.harga; });
  arr.forEach(function (x, i) {
    if (err || !x) return;
    var vol = mxNum_(x.volume), it = { nama: String(x.nama || '').trim().slice(0, 120), volume: vol, satuan: String(x.satuan || '').trim().slice(0, 20), harga: x.harga === '' || x.harga === undefined || x.harga === null ? null : Math.round(mxNum_(x.harga)) };
    if (jenis === 'Upah tukang') {
      var t = tarif[String(x.tukangId || '')];
      if (!t || t.jenis !== 'Tukang') { err = 'Baris ' + (i + 1) + ': pilih tukang dari daftar'; return; }
      var hg = bolehHarga ? it.harga : (hargaLama[String(x.tukangId)] === undefined ? null : hargaLama[String(x.tukangId)]);
      it = { nama: t.nama, tukangId: String(x.tukangId), volume: vol, satuan: 'hari', harga: hg };
    }
    if (!it.nama) { err = 'Baris ' + (i + 1) + ': isi nama item'; return; }
    if (!(vol > 0)) { err = 'Baris ' + (i + 1) + ': volume harus lebih dari 0'; return; }
    if (it.harga !== null && !(it.harga >= 0)) { err = 'Baris ' + (i + 1) + ': harga tidak valid'; return; }
    out.push(it);
  });
  if (!err && !out.length) err = 'Isi minimal satu item';
  return { items: out, err: err, total: out.reduce(function (s, x) { return s + (x.harga || 0) * x.volume; }, 0), lengkap: out.every(function (x) { return x.harga !== null; }) };
}
function mxPbData_() {
  return {
    pb: mxTabel_(mxSheet_('Pembelian', MX_PB_HEAD)), tr: mxRpTabel_('Penerimaan', MX_TR_HEAD), fk: mxRpTabel_('Faktur', MX_FK_HEAD),
    by: mxRpTabel_('PembayaranPembelian', MX_BY_HEAD), pm: mxRpTabel_('Pemasok', MX_PM_HEAD)
  };
}
// Ringkasan uang satu PO: faktur, uang muka, utang, menunggu rilis
function mxPbUang_(id, D) {
  var o = { faktur: 0, potong: 0, uangMuka: 0, umMenunggu: 0, lunas: 0, lunasMenunggu: 0, diterima: 0, menungguVerif: 0 };
  D.fk.rows.forEach(function (f) { if (mxLiveTeks_(f.Pembelian_ID) === id && mxLiveTeks_(f.Status) === 'Aktif') { o.faktur += mxNum_(f.Nominal); o.potong += mxNum_(f.PotongUangMuka); } });
  D.by.rows.forEach(function (b) {
    if (mxLiveTeks_(b.Pembelian_ID) !== id) return; var st = mxLiveTeks_(b.Status), n = mxNum_(b.Nominal), um = mxLiveTeks_(b.Jenis) === 'Uang muka';
    if (st === 'Dirilis') { if (um) o.uangMuka += n; else o.lunas += n; } else if (st === 'Menunggu rilis') { if (um) o.umMenunggu += n; else o.lunasMenunggu += n; }
  });
  D.tr.rows.forEach(function (t) { if (mxLiveTeks_(t.Pembelian_ID) !== id) return; var st = mxLiveTeks_(t.Status); if (st === 'Diterima') o.diterima++; else if (st === 'Menunggu verifikasi') o.menungguVerif++; });
  o.utang = Math.max(0, o.faktur - o.potong - o.lunas);
  o.sisaUangMuka = Math.max(0, o.uangMuka - o.potong);
  return o;
}
function mxPbSisaFaktur_(f, D) {
  var bayar = 0; D.by.rows.forEach(function (b) { if (mxLiveTeks_(b.Faktur_ID) === mxLiveTeks_(f.ID) && mxLiveTeks_(b.Status) !== 'Batal') bayar += mxNum_(b.Nominal); });
  return Math.max(0, mxNum_(f.Nominal) - mxNum_(f.PotongUangMuka) - bayar);
}
function mxPbSelesaiCek_(r, D) {
  var o = mxPbUang_(mxLiveTeks_(r.ID), D), tot = mxNum_(r.Total);
  return tot > 0 && o.faktur >= tot - 0.5 && o.utang < 0.5 && o.lunasMenunggu < 0.5;
}

// ── Baca ──
function getPembelian(params, u) {
  var users = mxUsersAktif_(), atur = mxPbAtur_(users), D = mxPbData_(), km = mxIndukMapSheet_();
  var keu = ['Owner', 'Finance'].indexOf(String(u.role)) >= 0;
  var proyek = []; Object.keys(km.ada).forEach(function (id) { var p = km.ada[id]; if (km.induk[id] !== id) return; proyek.push({ id: id, nama: mxLiveTeks_(p.NamaProyek), kode: mxLiveTeks_(p.KodeProyek), status: mxLiveTeks_(p.StatusProyek), tipe: mxLiveTeks_(p.TipeProyek) }); });
  var nm = {}; users.forEach(function (x) { nm[String(x.ID)] = mxLiveTeks_(x.Nama); });
  var orang = function (a) { return a.map(function (id) { return { id: id, nama: nm[id] || id }; }); };
  var bersih = function (rows, kolom) { return rows.map(function (r) { var o = {}; kolom.forEach(function (k) { var v = r[k]; o[k] = v instanceof Date ? mxTglIso_(v) : (typeof v === 'number' ? v : mxLiveTeks_(v)); }); return o; }); };
  var pb = bersih(D.pb.rows, MX_PB_HEAD).map(function (r) { try { r.Items = JSON.parse(r.Items || '[]'); } catch (e) { r.Items = []; } try { r.Lampiran = JSON.parse(r.Lampiran || '[]'); } catch (e2) { r.Lampiran = []; } r.uang = mxPbUang_(r.ID, D); return r; });
  var pmKolom = keu ? MX_PM_HEAD : MX_PM_HEAD.filter(function (k) { return ['Bank', 'NoRek', 'AtasNama', 'TarifHarian'].indexOf(k) < 0 || (k === 'TarifHarian' && mxPbBolehUpah_(u)); });
  // SE tidak melihat upah per tukang: harga, total, faktur & pembayaran PO upah disembunyikan
  var lihatUpah = keu || mxPbBolehUpah_(u), upahId = {};
  if (!lihatUpah) pb.forEach(function (r) { if (r.Jenis !== 'Upah tukang') return; upahId[r.ID] = 1; r.Items = r.Items.map(function (x) { return { nama: x.nama, tukangId: x.tukangId, volume: x.volume, satuan: x.satuan, harga: null }; }); r.Total = ''; r.uang = { faktur: 0, potong: 0, uangMuka: 0, umMenunggu: 0, lunas: 0, lunasMenunggu: 0, diterima: 0, menungguVerif: 0, utang: 0, sisaUangMuka: 0 }; r.upahTertutup = true; });
  var bukanUpah = function (x) { return !upahId[x.Pembelian_ID]; };
  return response({ status: 'ok', data: {
    atur: { batasOwner: atur.batasOwner, accPo: orang(atur.accPo), verifikasi: orang(atur.verifikasi), faktur: orang(atur.faktur), maker: orang(atur.maker), perilis: orang(atur.perilis), prKantor: orang(atur.prKantor), tersimpan: atur.tersimpan,
      batasKasKecil: atur.batasKasKecil, batasOwnerKantor: atur.batasOwnerKantor, accKantor: orang(atur.accKantor), verifKk: orang(atur.verifKk), pemegang: atur.pemegang.map(function (p) { return { id: p.id, nama: nm[p.id] || p.id, plafon: p.plafon }; }) },
    users: u.role === 'Owner' ? users.map(function (x) { return { id: String(x.ID), nama: mxLiveTeks_(x.Nama), role: mxLiveTeks_(x.Role) }; }) : [],
    saya: { id: String(u.id), role: String(u.role), pembuat: mxPbPembuat_(u), pembuatKantor: mxPbPembuatKantor_(u, atur), accKantor: String(u.role) === 'Owner' || (atur.accKantor || []).indexOf(String(u.id)) >= 0, accPo: mxPbBoleh_(u, atur, 'accPo'), owner: u.role === 'Owner', verifikasi: mxPbBoleh_(u, atur, 'verifikasi'), faktur: mxPbBoleh_(u, atur, 'faktur'), maker: mxPbBoleh_(u, atur, 'maker'), perilis: mxPbBoleh_(u, atur, 'perilis'), keu: keu, tarif: mxPbBolehUpah_(u), lihatUpah: lihatUpah },
    proyek: proyek, pemasok: bersih(D.pm.rows, pmKolom),
    pembelian: pb.reverse(), penerimaan: bersih(D.tr.rows, MX_TR_HEAD).map(function (r) { try { r.Foto = JSON.parse(r.Foto || '[]'); } catch (e) { r.Foto = []; } return r; }),
    faktur: bersih(D.fk.rows, MX_FK_HEAD).filter(bukanUpah).map(function (f) { f.sisa = mxPbSisaFaktur_(D.fk.rows.filter(function (x) { return mxLiveTeks_(x.ID) === f.ID; })[0], D); return f; }),
    pembayaran: bersih(D.by.rows, MX_BY_HEAD).filter(bukanUpah),
    jenis: Object.keys(MX_PB_JENIS), jenisKantor: MX_PB_JENIS_KANTOR, rekening: MX_PB_REKENING,
    kas: mxKkUntuk_(u, atur, users), coa: mxCoa_().filter(function (c) { return c.aktif; }),
    pengingat: keu ? mxPengingatStatus_() : null
  } });
}

// ── PR / PO ──
function simpanPR(data) {
  var u = data.actor, untuk = data.untuk === 'Kantor' ? 'Kantor' : 'Proyek', atur = mxPbAtur_();
  var jenis = String(data.jenis || ''), pid = String(data.projectId || ''), akun = '';
  if (untuk === 'Kantor') {
    if (!mxPbPembuatKantor_(u, atur)) return mxGagal_('PR kantor dibuat oleh Owner atau manager yang ditunjuk');
    if (MX_PB_JENIS_KANTOR.indexOf(jenis) < 0) return mxGagal_('Pilih barang atau jasa kantor');
    akun = String(data.akun || ''); if (!mxAkunSah_(akun, 'OPEX')) return mxGagal_('Pilih akun biaya kantor');
    pid = '';
  } else {
    if (!mxPbPembuat_(u)) return mxGagal_('PR proyek dibuat oleh SE atau Manops');
    if (!MX_PB_JENIS[jenis]) return mxGagal_('Pilih jenis kebutuhan');
    var km = mxIndukMapSheet_(); if (!km.ada[pid] || km.induk[pid] !== pid) return mxGagal_('Pilih proyek induknya');
  }
  return mxRpKunci_(function () {
    var D = mxPbData_(), r = data.id ? mxCari_(D.pb, data.id) : null;
    if (data.id && !r) return mxGagal_('PR tidak ditemukan. Muat ulang halaman.');
    var st = r ? mxLiveTeks_(r.Status) : MX_PB_ST.draf;
    if (r && [MX_PB_ST.draf, MX_PB_ST.tolak, MX_PB_ST.ops, MX_PB_ST.owner, MX_PB_ST.ok].indexOf(st) < 0) return mxGagal_('PR berstatus ' + st + ' tidak bisa diubah');
    if (r && st === MX_PB_ST.ok) { var o = mxPbUang_(mxLiveTeks_(r.ID), D); if (o.faktur > 0 || o.uangMuka + o.umMenunggu > 0) return mxGagal_('PO sudah ada faktur / pembayaran, tidak bisa diubah'); }
    var lamaItems = []; if (r) { try { lamaItems = JSON.parse(mxLiveTeks_(r.Items) || '[]'); } catch (e0) {} }
    var x = mxPbItems_(data.items, jenis, D.pm.rows, mxPbBolehUpah_(u), lamaItems); if (x.err) return mxGagal_(x.err);
    var pem = String(data.pemasokId || '');
    if (pem && !mxCari_(D.pm, pem)) return mxGagal_('Pemasok tidak ditemukan');
    var now = crmSekarang_(), lamp = (Array.isArray(data.lampiran) ? data.lampiran : []).map(String).filter(function (s) { return /^[\w-]{10,}$/.test(s); }).slice(0, 10);
    if (r && mxPbKantor_(r) && mxLiveTeks_(r.DibuatOleh_ID) !== String(u.id) && String(u.role) !== 'Owner') return mxGagal_('PR kantor hanya bisa diubah pembuatnya');
    var isi = { Untuk: untuk, Akun: akun, CalonAset: untuk === 'Kantor' && jenis === 'Barang kantor' && data.calonAset ? 'Ya' : '', Project_ID: pid, Jenis: jenis, Judul: String(data.judul || '').trim().slice(0, 120), Pemasok_ID: pem, Items: JSON.stringify(x.items), Total: Math.round(x.total), BayarDulu: data.bayarDulu ? 'Ya' : '', Catatan: String(data.catatan || '').slice(0, 500), Lampiran: JSON.stringify(lamp), Diubah: now, DiubahOleh: String(u.nama || '') };
    // PO yang diubah setelah diajukan / disetujui kembali menunggu acc
    if (r && st !== MX_PB_ST.draf && st !== MX_PB_ST.tolak) { isi.Status = MX_PB_ST.draf; isi.AccOpsPada = ''; isi.AccOpsOleh = ''; isi.AccOwnerPada = ''; isi.AccOwnerOleh = ''; }
    if (r) mxTulis_(D.pb, r, isi);
    else { isi.ID = mxRpId_('PB'); isi.NoPR = mxPbNomor_(D.pb.rows, 'NoPR', 'PR'); isi.Status = MX_PB_ST.draf; isi.DibuatPada = now; isi.DibuatOleh = String(u.nama || ''); isi.DibuatOleh_ID = String(u.id); mxTambah_(D.pb, isi); r = mxCari_(mxTabel_(D.pb.sh), isi.ID); }
    data.id = mxLiveTeks_(r.ID);
    if (data.ajukan) return mxPbAjukan_(data, D, r, x);
    return response({ status: 'ok', id: data.id, noPR: mxLiveTeks_(r.NoPR) });
  });
}
function mxPbAjukan_(data, D, r, x) {
  // Gagal diajukan: PR tetap tersimpan sebagai draf; id dikirim supaya simpan berikutnya tidak membuat PR baru
  var gagal = function (m) { return response({ status: 'error', message: m + ' (PR tersimpan sebagai draf)', id: mxLiveTeks_(r.ID), noPR: mxLiveTeks_(r.NoPR) }); };
  var u = data.actor, upah = mxLiveTeks_(r.Jenis) === 'Upah tukang', tungguUpah = upah && !x.lengkap && !mxPbBolehUpah_(u);
  if (!x.lengkap && !tungguUpah) return gagal(upah ? 'Isi upah per hari semua tukang sebelum diajukan' : 'Isi harga semua item sebelum diajukan');
  if (!mxLiveTeks_(r.Pemasok_ID)) return gagal(upah ? 'Pilih penerima pembayaran (tukang / mandor) sebelum diajukan' : 'Pilih pemasok / tukang sebelum diajukan');
  // Keputusan Adhim 17 Des 10.18: PR tukang wajib berlampiran dokumentasi (foto / PDF)
  if (upah) { var lp = []; try { lp = JSON.parse(mxLiveTeks_(r.Lampiran) || '[]'); } catch (e0) {} if (!lp.length) return gagal('Lampirkan dokumentasi kehadiran tukang (foto / PDF)'); }
  if (!tungguUpah && !(x.total > 0)) return gagal('Total PO harus lebih dari 0');
  var now = crmSekarang_(), atur = mxPbAtur_(), kantor = mxPbKantor_(r);
  var penerima = kantor ? atur.accKantor.filter(function (id) { return id !== String(u.id); }) : atur.accPo;
  if (kantor && !penerima.length) penerima = mxIdDariRole_(mxUsersAktif_(), ['Owner']);   // PR kantor milik manager finance sendiri → acc Owner
  mxTulis_(D.pb, r, { Status: kantor ? MX_PB_ST.keu : MX_PB_ST.ops, DiajukanPada: now, DitolakPada: '', DitolakOleh: '', AlasanTolak: '' });
  try { mxNotif_(penerima, { jenis: 'approval', judul: upah ? 'Upah tukang menunggu diisi & acc' : (kantor ? 'PR kantor menunggu acc: ' : 'PO menunggu acc: ') + mxRpTeks_(x.total), isi: mxPbTujuan_(r) + ' · ' + mxLiveTeks_(r.Jenis) + ' · ' + (mxLiveTeks_(r.Judul) || mxLiveTeks_(r.NoPR)) + ' dari ' + u.nama, link: 'moona-v2-pembelian.html?id=' + mxLiveTeks_(r.ID), ref: mxLiveTeks_(r.ID) }, u.id); } catch (e) {}
  return response({ status: 'ok', id: mxLiveTeks_(r.ID), noPR: mxLiveTeks_(r.NoPR), statusPR: kantor ? MX_PB_ST.keu : MX_PB_ST.ops });
}
function accPO(data) {
  var u = data.actor, setuju = data.setuju !== false, alasan = String(data.alasan || '').trim().slice(0, 300);
  if (!setuju && alasan.length < 3) return mxGagal_('Tulis alasan penolakan');
  return mxRpKunci_(function () {
    var D = mxPbData_(), r = mxCari_(D.pb, data.id), atur = mxPbAtur_(); if (!r) return mxGagal_('PO tidak ditemukan. Muat ulang halaman.');
    var st = mxLiveTeks_(r.Status), now = crmSekarang_(), total = mxNum_(r.Total), nama = String(u.nama || ''), isi, kantor = mxPbKantor_(r);
    if (st === MX_PB_ST.keu) {
      if (String(u.role) !== 'Owner' && (atur.accKantor || []).indexOf(String(u.id)) < 0) return mxGagal_('Acc PR kantor oleh manager finance');
      if (String(u.role) !== 'Owner' && mxLiveTeks_(r.DibuatOleh_ID) === String(u.id)) return mxGagal_('PR kantor sendiri di-acc Owner');
    }
    else if (st === MX_PB_ST.ops) { if (!mxPbBoleh_(u, atur, 'accPo')) return mxGagal_('Acc PO tahap ini oleh Manops'); }
    else if (st === MX_PB_ST.owner) { if (u.role !== 'Owner') return mxGagal_('PO ini menunggu acc Owner'); }
    else return mxGagal_('PO berstatus ' + st + ', tidak sedang menunggu acc');
    var upah = mxLiveTeks_(r.Jenis) === 'Upah tukang', isiUpah = {};
    if (upah && setuju) {
      var its = []; try { its = JSON.parse(mxLiveTeks_(r.Items) || '[]'); } catch (e0) {}
      if (Array.isArray(data.harga)) {
        if (!mxPbBolehUpah_(u)) return mxGagal_('Upah tukang diisi oleh Manops');
        if (data.harga.length !== its.length) return mxGagal_('Daftar tukang berubah. Muat ulang halaman.');
        for (var hi = 0; hi < its.length; hi++) { var hv = data.harga[hi]; if (hv === '' || hv === null || hv === undefined) { its[hi].harga = null; continue; } hv = Math.round(mxNum_(hv)); if (!(hv > 0)) return mxGagal_('Upah ' + its[hi].nama + ' harus lebih dari 0'); its[hi].harga = hv; }
      }
      var kosong = its.filter(function (x) { return x.harga === null || x.harga === undefined || !(Number(x.harga) > 0); });
      if (kosong.length) return mxGagal_('Isi upah per hari: ' + kosong.map(function (x) { return x.nama; }).join(', '));
      total = Math.round(its.reduce(function (t, x) { return t + Number(x.harga) * mxNum_(x.volume); }, 0));
      isiUpah = { Items: JSON.stringify(its), Total: total };
    }
    var info = mxPbTujuan_(r) + ' · ' + (mxLiveTeks_(r.Judul) || mxLiveTeks_(r.Jenis)) + (upah ? '' : ' · ' + mxRpTeks_(total)), infoNilai = info + (upah ? ' · ' + mxRpTeks_(total) : '');
    if (!setuju) {
      mxTulis_(D.pb, r, { Status: MX_PB_ST.tolak, DitolakPada: now, DitolakOleh: nama, AlasanTolak: alasan });
      try { mxNotif_([mxLiveTeks_(r.DibuatOleh_ID)], { jenis: 'hasil', judul: 'PO ditolak', isi: info + ' · ' + alasan, link: 'moona-v2-pembelian.html?id=' + mxLiveTeks_(r.ID) }, u.id); } catch (e) {}
      MX_LOG_RINGKAS = 'Tolak · ' + alasan; return response({ status: 'ok', status2: MX_PB_ST.tolak });
    }
    var tahap1 = st === MX_PB_ST.ops || st === MX_PB_ST.keu;
    var perluOwner = total >= (kantor ? atur.batasOwnerKantor : atur.batasOwner) && u.role !== 'Owner' && tahap1;
    if (tahap1) isi = { AccOpsPada: now, AccOpsOleh: nama }; else isi = { AccOwnerPada: now, AccOwnerOleh: nama };
    if (u.role === 'Owner') { isi.AccOwnerPada = now; isi.AccOwnerOleh = nama; if (tahap1) { isi.AccOpsPada = now; isi.AccOpsOleh = nama; } }
    isi.Status = perluOwner ? MX_PB_ST.owner : MX_PB_ST.ok;
    if (isi.Status === MX_PB_ST.ok && !mxLiveTeks_(r.NoPO)) isi.NoPO = mxPbNomor_(D.pb.rows, 'NoPO', 'PO');
    Object.keys(isiUpah).forEach(function (k) { isi[k] = isiUpah[k]; });
    mxTulis_(D.pb, r, isi);
    var link = 'moona-v2-pembelian.html?id=' + mxLiveTeks_(r.ID);
    try {
      if (perluOwner) mxNotif_(mxIdDariRole_(mxUsersAktif_(), ['Owner']), { jenis: 'approval', judul: 'PO menunggu acc Owner: ' + mxRpTeks_(total), isi: infoNilai + ' · sudah acc ' + nama, link: link }, u.id);
      else {
        mxNotif_([mxLiveTeks_(r.DibuatOleh_ID)], { jenis: 'hasil', judul: 'PO disetujui: ' + mxLiveTeks_(r.NoPO || isi.NoPO), isi: info, link: link }, u.id);
        if (mxLiveTeks_(r.BayarDulu) === 'Ya') mxNotif_(atur.maker, { jenis: 'approval', judul: 'PO perlu dibayar dulu', isi: infoNilai + ' · pemasok minta bayar sebelum kirim', link: link }, u.id);
        if (upah) mxNotif_(atur.faktur, { jenis: 'approval', judul: 'Upah tukang disetujui: ' + mxRpTeks_(total), isi: infoNilai + ' · siap dibuat faktur', link: link }, u.id);
        if (mxLiveTeks_(r.Jenis) === 'Jasa kantor') mxNotif_(atur.faktur, { jenis: 'approval', judul: 'Jasa kantor disetujui: ' + mxRpTeks_(total), isi: infoNilai + ' · buat faktur setelah nota / tagihan diterima', link: link }, u.id);
      }
    } catch (e2) {}
    MX_LOG_RINGKAS = (perluOwner ? (kantor ? 'Acc manager finance' : 'Acc Manops') + ', lanjut acc Owner' : 'Disetujui') + ' · ' + mxRpTeks_(total);
    return response({ status: 'ok', status2: isi.Status, noPO: isi.NoPO || mxLiveTeks_(r.NoPO) });
  });
}
function batalPR(data) {
  var u = data.actor, alasan = String(data.alasan || '').trim().slice(0, 300);
  return mxRpKunci_(function () {
    var D = mxPbData_(), r = mxCari_(D.pb, data.id); if (!r) return mxGagal_('PR tidak ditemukan');
    if (mxLiveTeks_(r.DibuatOleh_ID) !== String(u.id) && ['Owner', 'OperasionalManager'].indexOf(String(u.role)) < 0) return mxGagal_('Hanya pembuat PR atau Manops yang bisa membatalkan');
    var o = mxPbUang_(mxLiveTeks_(r.ID), D);
    if (o.faktur > 0 || o.uangMuka + o.umMenunggu + o.lunas + o.lunasMenunggu > 0) return mxGagal_('Sudah ada faktur / pembayaran, tidak bisa dibatalkan');
    if (alasan.length < 3) return mxGagal_('Tulis alasan pembatalan');
    mxTulis_(D.pb, r, { Status: MX_PB_ST.batal, AlasanTolak: alasan, Diubah: crmSekarang_(), DiubahOleh: String(u.nama || '') });
    return response({ status: 'ok' });
  });
}

// ── Dokumentasi barang sampai ──
function kirimPenerimaan(data) {
  var u = data.actor, aturP = mxPbAtur_();
  if (!mxPbPembuat_(u) && !mxPbPembuatKantor_(u, aturP)) return mxGagal_('Dokumentasi barang dikirim oleh SE atau Manops');
  var foto = (Array.isArray(data.foto) ? data.foto : []).map(String).filter(function (s) { return /^[\w-]{10,}$/.test(s); }).slice(0, 8), tgl = mxIsoDate_(data.tanggal);
  if (!foto.length) return mxGagal_('Lampirkan minimal satu foto barang / surat jalan / nota');
  if (!tgl || tgl > mxToday_()) return mxGagal_('Isi tanggal barang sampai (tidak boleh lewat hari ini)');
  return mxRpKunci_(function () {
    var D = mxPbData_(), r = mxCari_(D.pb, data.id); if (!r) return mxGagal_('PO tidak ditemukan');
    if (mxLiveTeks_(r.Status) !== MX_PB_ST.ok) return mxGagal_('Dokumentasi hanya untuk PO yang sudah disetujui');
    if (mxPbTanpaBarang_(mxLiveTeks_(r.Jenis))) return mxGagal_(mxLiveTeks_(r.Jenis) + ' tidak memakai dokumentasi barang');
    if (mxPbKantor_(r) ? !mxPbPembuatKantor_(u, aturP) : !mxPbPembuat_(u)) return mxGagal_(mxPbKantor_(r) ? 'Dokumentasi barang kantor dikirim pembuat PR kantor' : 'Dokumentasi barang dikirim oleh SE atau Manops');
    var tb = mxTabel_(mxSheet_('Penerimaan', MX_TR_HEAD)), id = mxRpId_('TR');
    mxTambah_(tb, { ID: id, Pembelian_ID: mxLiveTeks_(r.ID), Project_ID: mxLiveTeks_(r.Project_ID), Tanggal: tgl, Foto: JSON.stringify(foto), Catatan: String(data.catatan || '').slice(0, 300), Status: 'Menunggu verifikasi', DikirimOleh: String(u.nama || ''), DikirimOleh_ID: String(u.id), DikirimPada: crmSekarang_() });
    try { mxNotif_(aturP.verifikasi, { jenis: 'approval', judul: 'Barang sampai, perlu verifikasi', isi: mxPbTujuan_(r) + ' · ' + (mxLiveTeks_(r.NoPO) || '') + ' ' + (mxLiveTeks_(r.Judul) || mxLiveTeks_(r.Jenis)) + ' · ' + foto.length + ' foto dari ' + u.nama, link: 'moona-v2-pembelian.html?id=' + mxLiveTeks_(r.ID) }, u.id); } catch (e) {}
    data.id = id; return response({ status: 'ok', id: id });
  });
}
function verifikasiPenerimaan(data) {
  var u = data.actor, ok = data.setuju !== false, alasan = String(data.alasan || '').trim().slice(0, 300);
  if (!mxPbBoleh_(u, mxPbAtur_(), 'verifikasi')) return mxGagal_('Verifikasi barang oleh Finance yang ditunjuk');
  if (!ok && alasan.length < 3) return mxGagal_('Tulis alasan penolakan');
  return mxRpKunci_(function () {
    var tb = mxTabel_(mxSheet_('Penerimaan', MX_TR_HEAD)), t = mxCari_(tb, data.id); if (!t) return mxGagal_('Dokumentasi tidak ditemukan');
    if (mxLiveTeks_(t.Status) !== 'Menunggu verifikasi') return mxGagal_('Dokumentasi ini sudah ' + mxLiveTeks_(t.Status).toLowerCase());
    mxTulis_(tb, t, { Status: ok ? 'Diterima' : 'Ditolak', DiverifikasiOleh: String(u.nama || ''), DiverifikasiPada: crmSekarang_(), AlasanTolak: ok ? '' : alasan });
    try { mxNotif_([mxLiveTeks_(t.DikirimOleh_ID)], { jenis: 'hasil', judul: 'Dokumentasi barang ' + (ok ? 'diterima' : 'ditolak'), isi: mxNamaProyek_(t.Project_ID) + (ok ? '' : ' · ' + alasan), link: 'moona-v2-pembelian.html?id=' + mxLiveTeks_(t.Pembelian_ID) }, u.id); } catch (e) {}
    return response({ status: 'ok' });
  });
}

// ── Faktur (biaya proyek + utang) ──
function buatFaktur(data) {
  var u = data.actor; if (!mxPbBoleh_(u, mxPbAtur_(), 'faktur')) return mxGagal_('Faktur dibuat oleh Finance yang ditunjuk');
  var tgl = mxIsoDate_(data.tanggal), n = Math.round(mxNum_(data.nominal)), potong = Math.round(mxNum_(data.potongUangMuka || 0));
  if (!tgl || tgl > mxToday_()) return mxGagal_('Isi tanggal nota / barang diterima (tidak boleh lewat hari ini)');
  if (!(n > 0)) return mxGagal_('Nominal faktur harus lebih dari 0');
  if (potong < 0 || potong > n) return mxGagal_('Potongan uang muka tidak valid');
  return mxRpKunci_(function () {
    var D = mxPbData_(), r = mxCari_(D.pb, data.id); if (!r) return mxGagal_('PO tidak ditemukan');
    if ([MX_PB_ST.ok, MX_PB_ST.selesai].indexOf(mxLiveTeks_(r.Status)) < 0) return mxGagal_('Faktur hanya untuk PO yang sudah disetujui');
    var id = mxLiveTeks_(r.ID), o = mxPbUang_(id, D), jenis = mxLiveTeks_(r.Jenis);
    if (!mxPbTanpaBarang_(jenis) && o.diterima < 1) return mxGagal_('Belum ada dokumentasi barang sampai yang diverifikasi');
    if (o.faktur + n > mxNum_(r.Total) + 0.5) return mxGagal_('Total faktur (' + mxRpTeks_(o.faktur + n) + ') melebihi nilai PO ' + mxRpTeks_(r.Total) + '. Ubah PO dulu kalau harga nota berbeda.');
    if (potong > o.sisaUangMuka + 0.5) return mxGagal_('Uang muka yang bisa dipotong tinggal ' + mxRpTeks_(o.sisaUangMuka));
    var kantor = mxPbKantor_(r), akun = kantor ? mxLiveTeks_(r.Akun) : (MX_PB_JENIS[jenis] || 'Lain-lain proyek'), fid = mxRpId_('FK'), fb = mxTabel_(mxSheet_('Faktur', MX_FK_HEAD)), no = mxPbNomor_(fb.rows, 'NoFaktur', 'FB');
    var foto = String(data.fotoNota || ''); if (foto && !/^[\w-]{10,}$/.test(foto)) foto = '';
    var pem = mxCari_(D.pm, mxLiveTeks_(r.Pemasok_ID)), namaPem = pem ? mxLiveTeks_(pem.Nama) : '';
    var ketFk = 'Faktur ' + no + ' · ' + (namaPem || jenis) + ' · ' + (mxLiveTeks_(r.NoPO) || mxLiveTeks_(r.NoPR)) + (mxLiveTeks_(r.Judul) ? ' · ' + mxLiveTeks_(r.Judul) : ''), cid = '', oid = '';
    if (kantor) {
      // PR kantor: opex satu baris per faktur (Ref = FK:<id>); barang aset ditandai supaya mudah dipindah ke neraca nanti
      var ot = mxTabel_(mxSheet_('Opex', MX_OPEX_HEAD)); oid = 'OPX-' + nowId() + '-fk';
      mxTambah_(ot, { ID: oid, Tanggal: tgl, Akun: akun, Jumlah: n, Keterangan: (ketFk + (mxLiveTeks_(r.CalonAset) === 'Ya' ? ' · calon aset' : '')).slice(0, 500), Sebar: '', Oleh: String(u.nama || ''), Oleh_ID: String(u.id), DicatatPada: crmSekarang_(), Ref: 'FK:' + fid });
    } else {
      // Biaya proyek tampil di Finance proyek / kesehatan proyek lewat sheet Cashflow (Ref = FK:<id>)
      var sh = sheet('Cashflow'), h = mxEnsureCols_(sh, ['Oleh', 'Ref']); cid = 'CF-' + nowId() + '-fk';
      var cf = { ID: cid, Project_ID: mxLiveTeks_(r.Project_ID), Minggu: '', Tanggal: tgl, Masuk: '0', Keluar: n, Kategori: akun, Keterangan: ketFk, Oleh: String(u.nama || ''), Ref: 'FK:' + fid };
      sh.getRange(sh.getLastRow() + 1, 1, 1, h.length).setValues([h.map(function (k) { return mxSel_(cf[k] === undefined ? '' : cf[k]); })]);
    }
    mxTambah_(fb, { ID: fid, NoFaktur: no, Pembelian_ID: id, Project_ID: mxLiveTeks_(r.Project_ID), Pemasok_ID: mxLiveTeks_(r.Pemasok_ID), Tanggal: tgl, Nominal: n, PotongUangMuka: potong, Akun: akun, NoNota: String(data.noNota || '').slice(0, 60), FotoNota: foto, Status: 'Aktif', DibuatOleh: String(u.nama || ''), DibuatPada: crmSekarang_(), Cashflow_ID: cid, Opex_ID: oid });
    var D2 = mxPbData_(), r2 = mxCari_(D2.pb, id); if (mxPbSelesaiCek_(r2, D2)) mxTulis_(D2.pb, r2, { Status: MX_PB_ST.selesai });
    MX_LOG_RINGKAS = no + ' · ' + mxRpTeks_(n) + (potong ? ' · potong uang muka ' + mxRpTeks_(potong) : '') + ' · ' + akun;
    data.id = fid; return response({ status: 'ok', id: fid, noFaktur: no });
  });
}
function batalFaktur(data) {
  var u = data.actor, alasan = String(data.alasan || '').trim().slice(0, 300);
  if (!mxPbBoleh_(u, mxPbAtur_(), 'perilis')) return mxGagal_('Batal faktur hanya oleh manager finance');
  if (alasan.length < 3) return mxGagal_('Tulis alasan pembatalan');
  return mxRpKunci_(function () {
    var D = mxPbData_(), f = mxCari_(D.fk, data.id); if (!f) return mxGagal_('Faktur tidak ditemukan');
    if (mxLiveTeks_(f.Status) !== 'Aktif') return mxGagal_('Faktur sudah dibatalkan');
    var ada = D.by.rows.some(function (b) { return mxLiveTeks_(b.Faktur_ID) === mxLiveTeks_(f.ID) && mxLiveTeks_(b.Status) !== 'Batal'; });
    if (ada) return mxGagal_('Faktur sudah punya pembayaran. Batalkan pembayaran yang menunggu rilis dulu; yang sudah dirilis tidak bisa dibatalkan.');
    mxTulis_(D.fk, f, { Status: 'Batal', AlasanBatal: alasan, DibatalkanOleh: String(u.nama || ''), DibatalkanPada: crmSekarang_() });
    var cid = mxLiveTeks_(f.Cashflow_ID); if (cid) { var cfTb = mxTabel_(sheet('Cashflow')), cfR = mxCari_(cfTb, cid); if (cfR) cfTb.sh.deleteRow(cfR._row); }
    var oid = mxLiveTeks_(f.Opex_ID); if (oid && sheet('Opex')) { var oTb = mxTabel_(sheet('Opex')), oR = mxCari_(oTb, oid); if (oR) oTb.sh.deleteRow(oR._row); }
    var r = mxCari_(D.pb, mxLiveTeks_(f.Pembelian_ID)); if (r && mxLiveTeks_(r.Status) === MX_PB_ST.selesai) mxTulis_(D.pb, r, { Status: MX_PB_ST.ok });
    try { mxNotif_(mxPbAtur_().faktur.concat(r ? [mxLiveTeks_(r.DibuatOleh_ID)] : []), { jenis: 'hasil', judul: 'Faktur dibatalkan: ' + mxLiveTeks_(f.NoFaktur), isi: (r ? mxPbTujuan_(r) : mxNamaProyek_(f.Project_ID)) + ' · ' + mxRpTeks_(f.Nominal) + ' · ' + alasan, link: 'moona-v2-pembelian.html?id=' + mxLiveTeks_(f.Pembelian_ID) }, u.id); } catch (e) {}
    MX_LOG_RINGKAS = mxLiveTeks_(f.NoFaktur) + ' dibatalkan · ' + alasan;
    return response({ status: 'ok' });
  });
}

// ── Pembayaran: maker (Suci) → rilis (Elfira) ──
function buatMaker(data) {
  var u = data.actor; if (!mxPbBoleh_(u, mxPbAtur_(), 'maker')) return mxGagal_('Maker dibuat oleh admin finance yang ditunjuk');
  var n = Math.round(mxNum_(data.nominal)), rek = String(data.rekening || MX_PB_REKENING[0]), bukti = String(data.buktiMaker || '');
  if (!(n > 0)) return mxGagal_('Nominal pembayaran harus lebih dari 0');
  if (MX_PB_REKENING.indexOf(rek) < 0) return mxGagal_('Pilih rekening sumber');
  if (!/^[\w-]{10,}$/.test(bukti)) return mxGagal_('Unggah bukti maker dari BCA');
  return mxRpKunci_(function () {
    var D = mxPbData_(), r = mxCari_(D.pb, data.id); if (!r) return mxGagal_('PO tidak ditemukan');
    if ([MX_PB_ST.ok, MX_PB_ST.selesai].indexOf(mxLiveTeks_(r.Status)) < 0) return mxGagal_('Pembayaran hanya untuk PO yang sudah disetujui');
    var id = mxLiveTeks_(r.ID), fakturId = String(data.fakturId || ''), jenis = 'Uang muka', f = null;
    if (fakturId) {
      f = mxCari_(D.fk, fakturId); if (!f || mxLiveTeks_(f.Pembelian_ID) !== id || mxLiveTeks_(f.Status) !== 'Aktif') return mxGagal_('Faktur tidak ditemukan');
      var sisa = mxPbSisaFaktur_(f, D); if (n > sisa + 0.5) return mxGagal_('Sisa faktur ' + mxLiveTeks_(f.NoFaktur) + ' tinggal ' + mxRpTeks_(sisa));
      jenis = 'Pelunasan';
    } else {
      var o = mxPbUang_(id, D), ruang = mxNum_(r.Total) - Math.max(o.faktur, 0) - (o.uangMuka + o.umMenunggu - o.potong);
      if (n > ruang + 0.5) return mxGagal_('Uang muka melebihi sisa nilai PO (' + mxRpTeks_(Math.max(0, ruang)) + ')');
    }
    var tb = mxTabel_(mxSheet_('PembayaranPembelian', MX_BY_HEAD)), bid = mxRpId_('BY');
    mxTambah_(tb, { ID: bid, Pembelian_ID: id, Faktur_ID: fakturId, Jenis: jenis, Nominal: n, Rekening: rek, BuktiMaker: bukti, Status: 'Menunggu rilis', DibuatOleh: String(u.nama || ''), DibuatOleh_ID: String(u.id), DibuatPada: crmSekarang_(), Catatan: String(data.catatan || '').slice(0, 300) });
    var pem = mxCari_(D.pm, mxLiveTeks_(r.Pemasok_ID));
    try { mxNotif_(mxPbAtur_().perilis, { jenis: 'approval', judul: 'Pembayaran menunggu rilis: ' + mxRpTeks_(n), isi: (pem ? mxLiveTeks_(pem.Nama) + ' · ' : '') + mxNamaProyek_(r.Project_ID) + ' · ' + jenis.toLowerCase() + ' · maker ' + u.nama, link: 'moona-v2-pembelian.html?id=' + id }, u.id); } catch (e) {}
    MX_LOG_RINGKAS = jenis + ' ' + mxRpTeks_(n) + ' · ' + rek;
    data.id = bid; return response({ status: 'ok', id: bid });
  });
}
function rilisPembayaran(data) {
  var u = data.actor, tgl = mxIsoDate_(data.tanggal) || mxToday_();
  if (!mxPbBoleh_(u, mxPbAtur_(), 'perilis')) return mxGagal_('Rilis pembayaran oleh manager finance');
  if (tgl > mxToday_()) return mxGagal_('Tanggal rilis tidak boleh lewat hari ini');
  return mxRpKunci_(function () {
    var D = mxPbData_(), b = mxCari_(D.by, data.id); if (!b) return mxGagal_('Pembayaran tidak ditemukan');
    if (mxLiveTeks_(b.Status) !== 'Menunggu rilis') return mxGagal_('Pembayaran ini sudah ' + mxLiveTeks_(b.Status).toLowerCase());
    mxTulis_(D.by, b, { Status: 'Dirilis', DirilisOleh: String(u.nama || ''), DirilisPada: crmSekarang_(), TanggalRilis: tgl });
    var D2 = mxPbData_(), r = mxCari_(D2.pb, mxLiveTeks_(b.Pembelian_ID));
    if (r && mxLiveTeks_(r.Status) === MX_PB_ST.ok && mxPbSelesaiCek_(r, D2)) mxTulis_(D2.pb, r, { Status: MX_PB_ST.selesai });
    try { mxNotif_([mxLiveTeks_(b.DibuatOleh_ID)].concat(r ? [mxLiveTeks_(r.DibuatOleh_ID)] : []), { jenis: 'hasil', judul: 'Pembayaran dirilis: ' + mxRpTeks_(b.Nominal), isi: (r ? mxNamaProyek_(r.Project_ID) + ' · ' + (mxLiveTeks_(r.Judul) || mxLiveTeks_(r.Jenis)) : '') + ' · ' + mxLiveTeks_(b.Jenis).toLowerCase(), link: 'moona-v2-pembelian.html?id=' + mxLiveTeks_(b.Pembelian_ID) }, u.id); } catch (e) {}
    MX_LOG_RINGKAS = 'Rilis ' + mxRpTeks_(b.Nominal) + ' · ' + mxLiveTeks_(b.Rekening) + ' · ' + tgl;
    return response({ status: 'ok' });
  });
}
function batalPembayaran(data) {
  var u = data.actor, atur = mxPbAtur_(), alasan = String(data.alasan || '').trim().slice(0, 300);
  if (!mxPbBoleh_(u, atur, 'maker') && !mxPbBoleh_(u, atur, 'perilis')) return mxGagal_('Hanya maker atau perilis');
  if (alasan.length < 3) return mxGagal_('Tulis alasan pembatalan');
  return mxRpKunci_(function () {
    var tb = mxTabel_(mxSheet_('PembayaranPembelian', MX_BY_HEAD)), b = mxCari_(tb, data.id); if (!b) return mxGagal_('Pembayaran tidak ditemukan');
    if (mxLiveTeks_(b.Status) !== 'Menunggu rilis') return mxGagal_('Hanya pembayaran yang belum dirilis yang bisa dibatalkan');
    mxTulis_(tb, b, { Status: 'Batal', AlasanBatal: alasan });
    return response({ status: 'ok' });
  });
}

// ── Berkas pembelian (tidak dibagikan; dibuka lewat getBerkasPembelian) ──
function uploadBerkasPembelian(data) {
  var b64 = String(data.data || ''), mime = 'image/jpeg', m = b64.match(/^data:([\w.+-]+\/[\w.+-]+);base64,/);
  if (m) { mime = m[1]; b64 = b64.slice(m[0].length); }
  if (!/^(image\/(jpeg|png|webp|heic|heif)|application\/pdf)$/.test(mime)) return mxGagal_('Format berkas tidak didukung (foto atau PDF)');
  if (!b64) return mxGagal_('Berkas kosong');
  if (b64.length > MX_FOTO_MAX_BYTES * 4 / 3) return mxGagal_('Berkas terlalu besar (maks 8 MB)');
  var tgl = mxToday_(), ext = mime === 'application/pdf' ? 'pdf' : mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg';
  var jenis = { lampiran: 'Lampiran PR', barang: 'Barang sampai', nota: 'Nota', maker: 'Bukti maker', kas: 'Petty cash', kantor: 'Biaya kantor' }[String(data.jenis)] || 'Lampiran PR';
  var nama = jenis.toLowerCase().replace(/ /g, '_') + '_' + tgl + '_' + Utilities.formatDate(new Date(), 'Asia/Jakarta', 'HHmmss') + '_' + Math.floor(Math.random() * 9000 + 1000) + '.' + ext;
  var folder = mxSubfolder_(mxSubfolder_(mxSubfolder_(mxFolderRoot_('MOONA_KEU_FOLDER', 'Moona Hub — Keuangan'), 'Pembelian'), jenis), tgl.slice(0, 7));
  var file = folder.createFile(Utilities.newBlob(Utilities.base64Decode(b64), mime, nama));
  data.id = file.getId();
  return response({ status: 'ok', id: file.getId(), mime: mime });
}
function getBerkasPembelian(params) {
  var fid = String((params && params.id) || ''); if (!/^[\w-]{10,}$/.test(fid)) return mxGagal_('Berkas tidak dikenal');
  var D = mxPbData_(), ada = false;
  D.pb.rows.forEach(function (r) { if (mxLiveTeks_(r.Lampiran).indexOf(fid) >= 0) ada = true; });
  D.tr.rows.forEach(function (r) { if (mxLiveTeks_(r.Foto).indexOf(fid) >= 0) ada = true; });
  D.fk.rows.forEach(function (r) { if (mxLiveTeks_(r.FotoNota) === fid) ada = true; });
  D.by.rows.forEach(function (r) { if (mxLiveTeks_(r.BuktiMaker) === fid) ada = true; });
  if (!ada) { var K = mxKkData_(); K.kn.rows.forEach(function (r) { if (mxLiveTeks_(r.Foto).indexOf(fid) >= 0) ada = true; }); K.kd.rows.forEach(function (r) { if (mxLiveTeks_(r.Bukti) === fid) ada = true; }); K.bk.rows.forEach(function (r) { if (mxLiveTeks_(r.Lampiran).indexOf(fid) >= 0 || mxLiveTeks_(r.BuktiMaker) === fid) ada = true; }); }
  if (!ada) return mxGagal_('Berkas tidak terdaftar di pembelian');
  try { var blob = DriveApp.getFileById(fid).getBlob(); return response({ status: 'ok', mime: blob.getContentType(), data: Utilities.base64Encode(blob.getBytes()) }); }
  catch (e) { return mxGagal_('Berkas tidak bisa dibuka'); }
}
// Modul 'pembelian': sebelum diatur di User Management, terbuka untuk Owner, Manops, SE, dan Finance
function mxAksesPembelian_(role, mods, levels) {
  if (levels['pembelian'] === 'none') { delete levels['pembelian']; var i = mods.indexOf('pembelian'); if (i >= 0) mods.splice(i, 1); return; }
  if (levels['pembelian']) return;
  if (['Owner', 'OperasionalManager', 'SiteEngineer', 'Finance'].indexOf(String(role).trim()) >= 0) { mods.push('pembelian'); levels['pembelian'] = 'manage'; }
}

// ══════════════════════════════════════════════════════════════════════════
// Petty cash (kas kecil per pemegang) & biaya kantor — keputusan Adhim 17 Des 2026 10.32
// Pemegang: SE, PM, Manops, direktur, admin finance (diatur Owner di Pengaturan: orang + plafon).
// Nota ≤ batas (bawaan Rp 500.000) tanpa PR; LPJ tiap Senin → verifikasi admin finance → isi ulang (maker → rilis).
// Uang di pemegang bukan biaya; nota jadi biaya proyek (Cashflow Ref KK:) / opex (Opex Ref KK:) saat disetujui.
// Tagihan rutin kantor tanpa acc; pengajuan biaya kantor acc manager finance, ≥ batas → acc Owner. Opex 2027 per transaksi.
// ══════════════════════════════════════════════════════════════════════════
var MX_KN_HEAD = ['ID', 'User_ID', 'Pemegang', 'Tanggal', 'Tujuan', 'Project_ID', 'Akun', 'Toko', 'Keterangan', 'Nominal', 'Foto', 'Status', 'LPJ_ID', 'AlasanTolak', 'DiverifikasiOleh', 'DiverifikasiPada', 'Biaya_ID', 'DibuatPada', 'Diubah'];
var MX_KL_HEAD = ['ID', 'NoLPJ', 'User_ID', 'Pemegang', 'Total', 'Disetujui', 'Ditolak', 'Status', 'DiajukanPada', 'DiverifikasiOleh', 'DiverifikasiPada'];
var MX_KD_HEAD = ['ID', 'User_ID', 'Pemegang', 'Jenis', 'LPJ_ID', 'Nominal', 'Rekening', 'Bukti', 'Catatan', 'Status', 'DibuatOleh', 'DibuatOleh_ID', 'DibuatPada', 'DirilisOleh', 'TanggalRilis', 'AlasanBatal'];
var MX_TG_HEAD = ['ID', 'Nama', 'Akun', 'Penerima', 'NoPelanggan', 'TglJatuhTempo', 'Perkiraan', 'Rekening', 'Catatan', 'Aktif', 'Diubah', 'DiubahOleh'];
var MX_BK_HEAD = ['ID', 'NoBK', 'Jenis', 'Tagihan_ID', 'Periode', 'Judul', 'Akun', 'Penerima', 'Items', 'Total', 'Lampiran', 'Catatan', 'Status', 'DibuatPada', 'DibuatOleh', 'DibuatOleh_ID', 'AccPada', 'AccOleh', 'AccOwnerPada', 'AccOwnerOleh', 'DitolakOleh', 'AlasanTolak', 'Rekening', 'BuktiMaker', 'MakerOleh', 'MakerPada', 'DirilisOleh', 'TanggalRilis', 'Opex_ID', 'Diubah'];
var MX_KN_ST = { catat: 'Dicatat', tunggu: 'Menunggu verifikasi', ok: 'Disetujui', tolak: 'Ditolak', batal: 'Batal' };
var MX_BK_ST = { acc: 'Menunggu acc', owner: 'Menunggu acc Owner', ok: 'Disetujui', rilis: 'Menunggu rilis', bayar: 'Dibayar', tolak: 'Ditolak', batal: 'Batal' };

// Pengaturan tambahan (tabel PengaturanPersetujuan yang sama)
function mxKkAtur_(m, users, dasar) {
  var daftar = function (k, bawaan) { if (m[k] !== undefined && m[k] !== '') { try { var a = JSON.parse(m[k]); if (Array.isArray(a)) return a.map(String); } catch (e) {} } return bawaan; };
  var pem = []; try { pem = JSON.parse(m.kk_pemegang || '[]'); } catch (e2) {}
  var aktif = {}; users.forEach(function (u) { aktif[String(u.ID)] = 1; });
  return {
    batasKasKecil: m.batas_kas_kecil !== undefined && m.batas_kas_kecil !== '' ? mxNum_(m.batas_kas_kecil) : 500000,
    batasOwnerKantor: m.batas_owner_kantor !== undefined && m.batas_owner_kantor !== '' ? mxNum_(m.batas_owner_kantor) : 15000000,
    accKantor: daftar('acc_kantor', dasar.perilis),
    verifKk: daftar('verif_kk', dasar.maker),
    pemegang: (Array.isArray(pem) ? pem : []).filter(function (p) { return p && aktif[String(p.id)]; }).map(function (p) { return { id: String(p.id), plafon: Math.round(mxNum_(p.plafon)) }; })
  };
}
// buat = true untuk penulisan (sheet dibuat saat pertama dipakai); baca saja tidak membuat sheet
function mxKkData_(buat) {
  var t = function (n, h) { return buat ? mxTabel_(mxSheet_(n, h)) : mxRpTabel_(n, h); };
  return { kn: t('KasKecilNota', MX_KN_HEAD), kl: t('KasKecilLPJ', MX_KL_HEAD), kd: t('KasKecilDana', MX_KD_HEAD), tg: t('TagihanRutin', MX_TG_HEAD), bk: t('BiayaKantor', MX_BK_HEAD) };
}
function mxKkPemegang_(atur, uid) { return atur.pemegang.filter(function (p) { return p.id === String(uid); })[0] || null; }
function mxKkSaldo_(uid, K, plafon) {
  var o = { plafon: plafon || 0, dana: 0, danaMenunggu: 0, nota: 0, disetujui: 0, ditolak: 0, menunggu: 0, belumLpj: 0 };
  K.kd.rows.forEach(function (d) {
    if (mxLiveTeks_(d.User_ID) !== String(uid)) return; var st = mxLiveTeks_(d.Status), n = mxNum_(d.Nominal), kembali = mxLiveTeks_(d.Jenis) === 'Pengembalian';
    if (st === 'Dirilis') o.dana += kembali ? -n : n; else if (st === 'Menunggu rilis' && !kembali) o.danaMenunggu += n;
  });
  K.kn.rows.forEach(function (x) {
    if (mxLiveTeks_(x.User_ID) !== String(uid)) return; var st = mxLiveTeks_(x.Status), n = mxNum_(x.Nominal);
    if (st === MX_KN_ST.batal) return; o.nota += n;
    if (st === MX_KN_ST.ok) o.disetujui += n; else if (st === MX_KN_ST.tolak) o.ditolak += n; else if (st === MX_KN_ST.tunggu) o.menunggu += n; else o.belumLpj += n;
  });
  o.uangDiTangan = o.dana - o.nota;          // uang tunai yang semestinya masih dipegang
  o.tanggungan = o.dana - o.disetujui;        // belum dipertanggungjawabkan (Kas In Transit)
  return o;
}
function mxKkBolehVerif_(u, atur) { return String(u.role) === 'Owner' || (atur.verifKk || []).indexOf(String(u.id)) >= 0 || (atur.perilis || []).indexOf(String(u.id)) >= 0; }
function mxKkBersih_(rows, kolom) { return rows.map(function (r) { var o = {}; kolom.forEach(function (k) { var v = r[k]; o[k] = v instanceof Date ? mxTglIso_(v) : (typeof v === 'number' ? v : mxLiveTeks_(v)); }); return o; }); }
function mxKkJson_(s) { try { var a = JSON.parse(s || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
function mxKkBerkas_(a, maks) { return (Array.isArray(a) ? a : []).map(String).filter(function (s) { return /^[\w-]{10,}$/.test(s); }).slice(0, maks || 10); }
function mxKkSenin_(iso) { var d = new Date(iso + 'T00:00:00Z'), w = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - w); return d.toISOString().slice(0, 10); }

// Bagian petty cash & biaya kantor untuk getPembelian
function mxKkUntuk_(u, atur, users) {
  var K = mxKkData_(), keu = ['Owner', 'Finance'].indexOf(String(u.role)) >= 0, nm = {};
  users.forEach(function (x) { nm[String(x.ID)] = mxLiveTeks_(x.Nama); });
  var saya = mxKkPemegang_(atur, u.id), lihatSemua = keu || mxKkBolehVerif_(u, atur);
  var pem = atur.pemegang.filter(function (p) { return lihatSemua || p.id === String(u.id); }).map(function (p) { var s = mxKkSaldo_(p.id, K, p.plafon); s.id = p.id; s.nama = nm[p.id] || p.id; return s; });
  var milik = function (r) { return lihatSemua || mxLiveTeks_(r.User_ID) === String(u.id); };
  var hari = mxToday_(), bln = hari.slice(0, 7);
  var bk = mxKkBersih_(K.bk.rows, MX_BK_HEAD).filter(function (r) { return keu || (atur.accKantor || []).indexOf(String(u.id)) >= 0 || r.DibuatOleh_ID === String(u.id); })
    .map(function (r) { r.Items = mxKkJson_(r.Items); r.Lampiran = mxKkJson_(r.Lampiran); return r; }).reverse();
  var tg = keu ? mxKkBersih_(K.tg.rows, MX_TG_HEAD).map(function (t) {
    var tgl = Math.min(28, Math.max(1, Math.round(mxNum_(t.TglJatuhTempo)) || 1)), jt = bln + '-' + ('0' + tgl).slice(-2);
    var bayar = K.bk.rows.filter(function (b) { return mxLiveTeks_(b.Tagihan_ID) === t.ID && mxLiveTeks_(b.Periode) === bln && [MX_BK_ST.batal, MX_BK_ST.tolak].indexOf(mxLiveTeks_(b.Status)) < 0; })[0];
    t.periode = bln; t.jatuhTempo = jt; t.sudah = bayar ? mxLiveTeks_(bayar.Status) : ''; t.bkId = bayar ? mxLiveTeks_(bayar.ID) : '';
    t.segera = t.Aktif !== 'FALSE' && !bayar && mxRpTambahHari_(hari, 5) >= jt;
    var lalu = K.bk.rows.filter(function (b) { return mxLiveTeks_(b.Tagihan_ID) === t.ID && mxLiveTeks_(b.Status) === MX_BK_ST.bayar; }).pop();
    t.terakhir = lalu ? mxNum_(lalu.Total) : 0;
    return t;
  }) : [];
  return {
    atur: { batasKasKecil: atur.batasKasKecil, batasOwnerKantor: atur.batasOwnerKantor },
    saya: { pemegang: !!saya, plafon: saya ? saya.plafon : 0, verif: mxKkBolehVerif_(u, atur), accKantor: String(u.role) === 'Owner' || (atur.accKantor || []).indexOf(String(u.id)) >= 0 },
    pemegang: pem,
    nota: mxKkBersih_(K.kn.rows, MX_KN_HEAD).filter(milik).reverse(),
    lpj: mxKkBersih_(K.kl.rows, MX_KL_HEAD).filter(milik).reverse(),
    dana: mxKkBersih_(K.kd.rows, MX_KD_HEAD).filter(milik).reverse(),
    tagihan: tg, biayaKantor: bk, senin: mxKkSenin_(hari), hariIni: hari
  };
}

// ── Nota petty cash (pemegang) ──
function simpanNotaKk(data) {
  var u = data.actor, users = mxUsersAktif_(), atur = mxPbAtur_(users), p = mxKkPemegang_(atur, u.id);
  if (!p) return mxGagal_('Kamu belum terdaftar sebagai pemegang petty cash');
  var tgl = mxIsoDate_(data.tanggal), tujuan = String(data.tujuan || ''), n = Math.round(mxNum_(data.nominal)), akun = String(data.akun || '');
  if (!tgl) return mxGagal_('Tanggal nota wajib diisi');
  if (tgl > mxToday_()) return mxGagal_('Tanggal nota tidak boleh setelah hari ini');
  if (tgl < mxRpTambahHari_(mxToday_(), -60)) return mxGagal_('Nota lebih dari 60 hari, hubungi Finance');
  if (['Proyek', 'Kantor'].indexOf(tujuan) < 0) return mxGagal_('Pilih untuk proyek atau kantor');
  if (!(n > 0)) return mxGagal_('Nominal harus lebih dari 0');
  if (n > atur.batasKasKecil) return mxGagal_('Di atas ' + mxRpTeks_(atur.batasKasKecil) + ' per nota harus lewat PR-PO (proyek) atau pengajuan biaya kantor');
  if (!mxAkunSah_(akun, tujuan === 'Proyek' ? 'HPP' : 'OPEX')) return mxGagal_('Pilih akun ' + (tujuan === 'Proyek' ? 'biaya proyek' : 'biaya kantor'));
  var pid = '';
  if (tujuan === 'Proyek') { var km = mxIndukMapSheet_(); pid = String(data.projectId || ''); if (!km.ada[pid]) return mxGagal_('Pilih proyeknya'); pid = km.induk[pid] || pid; }
  var ket = String(data.keterangan || '').trim().slice(0, 300); if (ket.length < 3) return mxGagal_('Tulis untuk apa belanjanya');
  var foto = mxKkBerkas_(data.foto, 5); if (!foto.length) return mxGagal_('Foto nota wajib');
  return mxRpKunci_(function () {
    var K = mxKkData_(true), now = crmSekarang_(), r = data.id ? mxCari_(K.kn, data.id) : null;
    if (data.id && (!r || mxLiveTeks_(r.User_ID) !== String(u.id))) return mxGagal_('Nota tidak ditemukan. Muat ulang halaman.');
    if (r && [MX_KN_ST.catat, MX_KN_ST.tolak].indexOf(mxLiveTeks_(r.Status)) < 0) return mxGagal_('Nota yang sudah dikirim di LPJ tidak bisa diubah');
    var isi = { Tanggal: tgl, Tujuan: tujuan, Project_ID: pid, Akun: akun, Toko: String(data.toko || '').trim().slice(0, 80), Keterangan: ket, Nominal: n, Foto: JSON.stringify(foto), Status: MX_KN_ST.catat, LPJ_ID: '', AlasanTolak: '', Diubah: now };
    if (r) mxTulis_(K.kn, r, isi); else { isi.ID = mxRpId_('KN'); isi.User_ID = String(u.id); isi.Pemegang = String(u.nama || ''); isi.DibuatPada = now; mxTambah_(K.kn, isi); }
    var s = mxKkSaldo_(u.id, mxKkData_(), p.plafon);
    return response({ status: 'ok', id: r ? mxLiveTeks_(r.ID) : isi.ID, saldo: s });
  });
}
function hapusNotaKk(data) {
  var u = data.actor;
  return mxRpKunci_(function () {
    var K = mxKkData_(true), r = mxCari_(K.kn, data.id);
    if (!r || mxLiveTeks_(r.User_ID) !== String(u.id)) return mxGagal_('Nota tidak ditemukan');
    if ([MX_KN_ST.catat, MX_KN_ST.tolak].indexOf(mxLiveTeks_(r.Status)) < 0) return mxGagal_('Nota yang sudah dikirim di LPJ tidak bisa dihapus');
    mxTulis_(K.kn, r, { Status: MX_KN_ST.batal, Diubah: crmSekarang_() });
    return response({ status: 'ok' });
  });
}
function kirimLpjKk(data) {
  var u = data.actor, users = mxUsersAktif_(), atur = mxPbAtur_(users);
  if (!mxKkPemegang_(atur, u.id)) return mxGagal_('Kamu belum terdaftar sebagai pemegang petty cash');
  return mxRpKunci_(function () {
    var K = mxKkData_(true), now = crmSekarang_();
    var nota = K.kn.rows.filter(function (x) { return mxLiveTeks_(x.User_ID) === String(u.id) && mxLiveTeks_(x.Status) === MX_KN_ST.catat; });
    if (!nota.length) return mxGagal_('Belum ada nota baru untuk LPJ');
    var tot = nota.reduce(function (t, x) { return t + mxNum_(x.Nominal); }, 0), id = mxRpId_('LPJ'), no = mxPbNomor_(K.kl.rows, 'NoLPJ', 'LPJ');
    mxTambah_(K.kl, { ID: id, NoLPJ: no, User_ID: String(u.id), Pemegang: String(u.nama || ''), Total: tot, Disetujui: 0, Ditolak: 0, Status: MX_KN_ST.tunggu, DiajukanPada: now });
    nota.forEach(function (x) { mxTulis_(K.kn, x, { Status: MX_KN_ST.tunggu, LPJ_ID: id, Diubah: now }); });
    try { mxNotif_(atur.verifKk.filter(function (v) { return v !== String(u.id); }), { jenis: 'approval', judul: 'LPJ petty cash: ' + mxRpTeks_(tot), isi: u.nama + ' · ' + nota.length + ' nota · ' + no, link: 'moona-v2-pembelian.html?tab=kas', ref: id }, u.id); } catch (e) {}
    MX_LOG_RINGKAS = no + ' · ' + nota.length + ' nota · ' + mxRpTeks_(tot);
    return response({ status: 'ok', id: id, noLPJ: no, jumlah: nota.length, total: tot });
  });
}
// Verifikasi nota (admin finance; tidak boleh nota sendiri). daftar: [{id, setuju, alasan}]
function verifikasiNotaKk(data) {
  var u = data.actor, users = mxUsersAktif_(), atur = mxPbAtur_(users);
  if (!mxKkBolehVerif_(u, atur)) return mxGagal_('Verifikasi nota oleh admin finance');
  var daftar = Array.isArray(data.daftar) ? data.daftar.slice(0, 200) : [];
  if (!daftar.length) return mxGagal_('Tidak ada nota yang dipilih');
  for (var i = 0; i < daftar.length; i++) if (daftar[i].setuju === false && String(daftar[i].alasan || '').trim().length < 3) return mxGagal_('Tulis alasan untuk nota yang ditolak');
  return mxRpKunci_(function () {
    var K = mxKkData_(true), now = crmSekarang_(), lpjDisentuh = {}, n = 0, nTolak = 0, pemTolak = {};
    for (var j = 0; j < daftar.length; j++) {
      var d = daftar[j], r = mxCari_(K.kn, d.id);
      if (!r) return mxGagal_('Nota tidak ditemukan. Muat ulang halaman.');
      if (mxLiveTeks_(r.User_ID) === String(u.id)) return mxGagal_('Nota sendiri diverifikasi orang lain');
      if (mxLiveTeks_(r.Status) !== MX_KN_ST.tunggu) return mxGagal_('Nota ' + mxLiveTeks_(r.Keterangan).slice(0, 30) + ' sudah ' + mxLiveTeks_(r.Status).toLowerCase());
    }
    daftar.forEach(function (d) {
      var r = mxCari_(K.kn, d.id), ket = 'Petty cash ' + mxLiveTeks_(r.Pemegang) + (mxLiveTeks_(r.Toko) ? ' · ' + mxLiveTeks_(r.Toko) : '') + ' · ' + mxLiveTeks_(r.Keterangan);
      lpjDisentuh[mxLiveTeks_(r.LPJ_ID)] = 1;
      if (d.setuju === false) { mxTulis_(K.kn, r, { Status: MX_KN_ST.tolak, AlasanTolak: String(d.alasan).trim().slice(0, 300), DiverifikasiOleh: String(u.nama || ''), DiverifikasiPada: now }); nTolak++; pemTolak[mxLiveTeks_(r.User_ID)] = 1; return; }
      var bid;
      if (mxLiveTeks_(r.Tujuan) === 'Proyek') {
        var sh = sheet('Cashflow'), h = mxEnsureCols_(sh, ['Oleh', 'Ref']); bid = 'CF-' + nowId() + '-kk' + n;
        var cf = { ID: bid, Project_ID: mxLiveTeks_(r.Project_ID), Minggu: '', Tanggal: mxTglIso_(r.Tanggal instanceof Date ? r.Tanggal : mxLiveTeks_(r.Tanggal)), Masuk: '0', Keluar: mxNum_(r.Nominal), Kategori: mxLiveTeks_(r.Akun), Keterangan: ket.slice(0, 500), Oleh: mxLiveTeks_(r.Pemegang), Ref: 'KK:' + mxLiveTeks_(r.ID) };
        sh.appendRow(h.map(function (k) { return mxSel_(cf[k] === undefined ? '' : cf[k]); }));
      } else {
        var ot = mxTabel_(mxSheet_('Opex', MX_OPEX_HEAD)); bid = 'OPX-' + nowId() + '-kk' + n;
        mxTambah_(ot, { ID: bid, Tanggal: mxTglIso_(r.Tanggal instanceof Date ? r.Tanggal : mxLiveTeks_(r.Tanggal)), Akun: mxLiveTeks_(r.Akun), Jumlah: mxNum_(r.Nominal), Keterangan: ket.slice(0, 500), Sebar: '', Oleh: mxLiveTeks_(r.Pemegang), Oleh_ID: mxLiveTeks_(r.User_ID), DicatatPada: now, Ref: 'KK:' + mxLiveTeks_(r.ID) });
      }
      mxTulis_(K.kn, r, { Status: MX_KN_ST.ok, DiverifikasiOleh: String(u.nama || ''), DiverifikasiPada: now, Biaya_ID: bid }); n++;
    });
    // LPJ selesai diverifikasi → minta isi ulang ke maker
    var K2 = mxKkData_();
    Object.keys(lpjDisentuh).forEach(function (lid) {
      var l = mxCari_(K2.kl, lid); if (!l) return;
      var ns = K2.kn.rows.filter(function (x) { return mxLiveTeks_(x.LPJ_ID) === lid; });
      if (ns.some(function (x) { return mxLiveTeks_(x.Status) === MX_KN_ST.tunggu; })) return;
      var ok = 0, tl = 0; ns.forEach(function (x) { var st = mxLiveTeks_(x.Status); if (st === MX_KN_ST.ok) ok += mxNum_(x.Nominal); else if (st === MX_KN_ST.tolak) tl += mxNum_(x.Nominal); });
      mxTulis_(K2.kl, l, { Disetujui: ok, Ditolak: tl, Status: ok > 0 ? 'Diverifikasi' : 'Selesai', DiverifikasiOleh: String(u.nama || ''), DiverifikasiPada: now });
      try {
        if (ok > 0) mxNotif_(atur.maker, { jenis: 'approval', judul: 'Isi ulang petty cash: ' + mxRpTeks_(ok), isi: mxLiveTeks_(l.Pemegang) + ' · ' + mxLiveTeks_(l.NoLPJ) + ' sudah diverifikasi', link: 'moona-v2-pembelian.html?tab=kas', ref: lid }, u.id);
        mxNotif_([mxLiveTeks_(l.User_ID)], { jenis: 'hasil', judul: 'LPJ diverifikasi: ' + mxLiveTeks_(l.NoLPJ), isi: 'Disetujui ' + mxRpTeks_(ok) + (tl ? ' · ditolak ' + mxRpTeks_(tl) : ''), link: 'moona-v2-pembelian.html?tab=kas' }, u.id);
      } catch (e) {}
    });
    MX_LOG_RINGKAS = n + ' nota disetujui' + (nTolak ? ', ' + nTolak + ' ditolak' : '');
    return response({ status: 'ok', disetujui: n, ditolak: nTolak });
  });
}
// ── Dana petty cash: isi awal / isi ulang (maker → rilis), pengembalian dari pemegang ──
function buatDanaKk(data) {
  var u = data.actor, users = mxUsersAktif_(), atur = mxPbAtur_(users);
  if (!mxPbBoleh_(u, atur, 'maker')) return mxGagal_('Maker oleh admin finance');
  var p = mxKkPemegang_(atur, data.userId); if (!p) return mxGagal_('Pemegang tidak terdaftar');
  var jenis = String(data.jenis || ''), n = Math.round(mxNum_(data.nominal)), rek = String(data.rekening || ''), bukti = mxKkBerkas_([data.bukti], 1)[0];
  if (['Isi awal', 'Isi ulang'].indexOf(jenis) < 0) return mxGagal_('Jenis tidak dikenal');
  if (!(n > 0)) return mxGagal_('Nominal harus lebih dari 0');
  if (MX_PB_REKENING.indexOf(rek) < 0) return mxGagal_('Pilih rekening');
  if (!bukti) return mxGagal_('Unggah bukti maker');
  return mxRpKunci_(function () {
    var K = mxKkData_(true), s = mxKkSaldo_(p.id, K, p.plafon), lid = '';
    if (jenis === 'Isi ulang') {
      var l = mxCari_(K.kl, data.lpjId); if (!l || mxLiveTeks_(l.User_ID) !== p.id) return mxGagal_('Pilih LPJ yang diisi ulang');
      if (mxLiveTeks_(l.Status) !== 'Diverifikasi') return mxGagal_('LPJ ini ' + (mxLiveTeks_(l.Status) === 'Selesai' ? 'sudah selesai' : 'belum selesai diverifikasi'));
      if (K.kd.rows.some(function (d) { return mxLiveTeks_(d.LPJ_ID) === mxLiveTeks_(l.ID) && mxLiveTeks_(d.Status) !== 'Batal'; })) return mxGagal_('Isi ulang LPJ ini sudah dibuat');
      if (n > mxNum_(l.Disetujui)) return mxGagal_('Isi ulang paling banyak ' + mxRpTeks_(mxNum_(l.Disetujui)) + ' (nota disetujui)');
      lid = mxLiveTeks_(l.ID);
    } else if (s.tanggungan + s.danaMenunggu + n > p.plafon) return mxGagal_('Melebihi plafon ' + mxRpTeks_(p.plafon) + ' (masih di pemegang ' + mxRpTeks_(s.tanggungan + s.danaMenunggu) + ')');
    var id = mxRpId_('KD'), nama = users.filter(function (x) { return String(x.ID) === p.id; })[0];
    mxTambah_(K.kd, { ID: id, User_ID: p.id, Pemegang: nama ? mxLiveTeks_(nama.Nama) : p.id, Jenis: jenis, LPJ_ID: lid, Nominal: n, Rekening: rek, Bukti: bukti, Catatan: String(data.catatan || '').slice(0, 200), Status: 'Menunggu rilis', DibuatOleh: String(u.nama || ''), DibuatOleh_ID: String(u.id), DibuatPada: crmSekarang_() });
    try { mxNotif_(atur.perilis, { jenis: 'approval', judul: 'Petty cash menunggu rilis: ' + mxRpTeks_(n), isi: (nama ? mxLiveTeks_(nama.Nama) : '') + ' · ' + jenis.toLowerCase() + ' · maker ' + u.nama, link: 'moona-v2-pembelian.html?tab=kas', ref: id }, u.id); } catch (e) {}
    return response({ status: 'ok', id: id });
  });
}
function rilisDanaKk(data) {
  var u = data.actor, atur = mxPbAtur_();
  if (!mxPbBoleh_(u, atur, 'perilis')) return mxGagal_('Rilis oleh manager finance');
  var tgl = mxIsoDate_(data.tanggal) || mxToday_(); if (tgl > mxToday_()) return mxGagal_('Tanggal rilis tidak boleh setelah hari ini');
  return mxRpKunci_(function () {
    var K = mxKkData_(true), d = mxCari_(K.kd, data.id); if (!d) return mxGagal_('Tidak ditemukan. Muat ulang halaman.');
    if (mxLiveTeks_(d.Status) !== 'Menunggu rilis') return mxGagal_('Sudah ' + mxLiveTeks_(d.Status).toLowerCase());
    mxTulis_(K.kd, d, { Status: 'Dirilis', DirilisOleh: String(u.nama || ''), TanggalRilis: tgl });
    var lid = mxLiveTeks_(d.LPJ_ID); if (lid) { var l = mxCari_(K.kl, lid); if (l) mxTulis_(K.kl, l, { Status: 'Selesai' }); }
    try { mxNotif_([mxLiveTeks_(d.User_ID)], { jenis: 'hasil', judul: 'Petty cash masuk: ' + mxRpTeks_(mxNum_(d.Nominal)), isi: mxLiveTeks_(d.Jenis) + ' dari ' + mxLiveTeks_(d.Rekening), link: 'moona-v2-pembelian.html?tab=kas' }, u.id); } catch (e) {}
    return response({ status: 'ok' });
  });
}
function batalDanaKk(data) {
  var u = data.actor, atur = mxPbAtur_(), alasan = String(data.alasan || '').trim().slice(0, 200);
  if (!mxPbBoleh_(u, atur, 'maker') && !mxPbBoleh_(u, atur, 'perilis')) return mxGagal_('Dibatalkan oleh Finance');
  if (alasan.length < 3) return mxGagal_('Tulis alasan pembatalan');
  return mxRpKunci_(function () {
    var K = mxKkData_(true), d = mxCari_(K.kd, data.id); if (!d) return mxGagal_('Tidak ditemukan');
    if (mxLiveTeks_(d.Status) !== 'Menunggu rilis') return mxGagal_('Hanya yang menunggu rilis yang bisa dibatalkan');
    mxTulis_(K.kd, d, { Status: 'Batal', AlasanBatal: alasan });
    return response({ status: 'ok' });
  });
}
// Pemegang menyetor sisa petty cash ke rekening (plafon diturunkan / berhenti memegang): dicatat Finance dengan bukti transfer.
// Nota ditolak diganti pemegang ke kas kecilnya sendiri lalu notanya dihapus (hapusNotaKk) — bukan lewat sini.
function catatPengembalianKk(data) {
  var u = data.actor, users = mxUsersAktif_(), atur = mxPbAtur_(users);
  if (!mxPbBoleh_(u, atur, 'maker') && !mxPbBoleh_(u, atur, 'perilis')) return mxGagal_('Dicatat oleh Finance');
  var uid = String(data.userId || ''), n = Math.round(mxNum_(data.nominal)), rek = String(data.rekening || ''), bukti = mxKkBerkas_([data.bukti], 1)[0], tgl = mxIsoDate_(data.tanggal) || mxToday_();
  if (!(n > 0)) return mxGagal_('Nominal harus lebih dari 0');
  if (MX_PB_REKENING.indexOf(rek) < 0) return mxGagal_('Pilih rekening tujuan');
  if (!bukti) return mxGagal_('Unggah bukti transfer');
  return mxRpKunci_(function () {
    var K = mxKkData_(true), s = mxKkSaldo_(uid, K, 0);
    if (n > Math.max(0, s.uangDiTangan)) return mxGagal_('Paling banyak ' + mxRpTeks_(Math.max(0, s.uangDiTangan)) + ' (uang yang masih dipegang)');
    var nama = users.filter(function (x) { return String(x.ID) === uid; })[0];
    mxTambah_(K.kd, { ID: mxRpId_('KD'), User_ID: uid, Pemegang: nama ? mxLiveTeks_(nama.Nama) : uid, Jenis: 'Pengembalian', Nominal: n, Rekening: rek, Bukti: bukti, Catatan: String(data.catatan || '').slice(0, 200), Status: 'Dirilis', DibuatOleh: String(u.nama || ''), DibuatOleh_ID: String(u.id), DibuatPada: crmSekarang_(), DirilisOleh: String(u.nama || ''), TanggalRilis: tgl });
    return response({ status: 'ok' });
  });
}

// ── Tagihan rutin kantor (template; dibayar tanpa acc) ──
function simpanTagihanRutin(data) {
  var u = data.actor; if (['Owner', 'Finance'].indexOf(String(u.role)) < 0) return mxGagal_('Tagihan rutin diatur Finance');
  var nama = String(data.nama || '').trim().slice(0, 80), akun = String(data.akun || ''), tgl = Math.round(mxNum_(data.tglJatuhTempo)), rek = String(data.rekening || 'BCA HO');
  if (!nama) return mxGagal_('Isi nama tagihan');
  if (!mxAkunSah_(akun, 'OPEX')) return mxGagal_('Pilih akun biaya kantor');
  if (!(tgl >= 1 && tgl <= 28)) return mxGagal_('Tanggal jatuh tempo 1 sampai 28');
  if (MX_PB_REKENING.indexOf(rek) < 0) return mxGagal_('Pilih rekening');
  return mxRpKunci_(function () {
    var K = mxKkData_(true), r = data.id ? mxCari_(K.tg, data.id) : null; if (data.id && !r) return mxGagal_('Tagihan tidak ditemukan. Muat ulang halaman.');
    var isi = { Nama: nama, Akun: akun, Penerima: String(data.penerima || '').trim().slice(0, 80), NoPelanggan: String(data.noPelanggan || '').trim().slice(0, 60), TglJatuhTempo: tgl, Perkiraan: Math.max(0, Math.round(mxNum_(data.perkiraan))), Rekening: rek, Catatan: String(data.catatan || '').slice(0, 200), Aktif: data.aktif === false ? 'FALSE' : 'TRUE', Diubah: crmSekarang_(), DiubahOleh: String(u.nama || '') };
    if (r) mxTulis_(K.tg, r, isi); else { isi.ID = mxRpId_('TG'); mxTambah_(K.tg, isi); }
    return response({ status: 'ok', id: r ? mxLiveTeks_(r.ID) : isi.ID });
  });
}
function bayarTagihan(data) {
  var u = data.actor, users = mxUsersAktif_(), atur = mxPbAtur_(users);
  if (!mxPbBoleh_(u, atur, 'maker')) return mxGagal_('Maker oleh admin finance');
  var per = String(data.periode || ''), n = Math.round(mxNum_(data.nominal)), rek = String(data.rekening || ''), bukti = mxKkBerkas_([data.buktiMaker], 1)[0], lamp = mxKkBerkas_(data.lampiran, 5);
  if (!/^\d{4}-\d{2}$/.test(per)) return mxGagal_('Periode tagihan tidak valid');
  if (!(n > 0)) return mxGagal_('Isi nominal sesuai tagihan');
  if (MX_PB_REKENING.indexOf(rek) < 0) return mxGagal_('Pilih rekening');
  if (!lamp.length) return mxGagal_('Lampirkan tagihan (foto / PDF)');
  if (!bukti) return mxGagal_('Unggah bukti maker');
  return mxRpKunci_(function () {
    var K = mxKkData_(true), t = mxCari_(K.tg, data.tagihanId); if (!t) return mxGagal_('Tagihan tidak ditemukan');
    if (K.bk.rows.some(function (b) { return mxLiveTeks_(b.Tagihan_ID) === mxLiveTeks_(t.ID) && mxLiveTeks_(b.Periode) === per && [MX_BK_ST.batal, MX_BK_ST.tolak].indexOf(mxLiveTeks_(b.Status)) < 0; })) return mxGagal_('Tagihan periode ini sudah dibayar / sedang diproses');
    var now = crmSekarang_(), id = mxRpId_('BK'), no = mxPbNomor_(K.bk.rows, 'NoBK', 'BK');
    mxTambah_(K.bk, { ID: id, NoBK: no, Jenis: 'Tagihan rutin', Tagihan_ID: mxLiveTeks_(t.ID), Periode: per, Judul: mxLiveTeks_(t.Nama), Akun: mxLiveTeks_(t.Akun), Penerima: mxLiveTeks_(t.Penerima), Items: '[]', Total: n, Lampiran: JSON.stringify(lamp), Catatan: String(data.catatan || '').slice(0, 300), Status: MX_BK_ST.rilis, DibuatPada: now, DibuatOleh: String(u.nama || ''), DibuatOleh_ID: String(u.id), Rekening: rek, BuktiMaker: bukti, MakerOleh: String(u.nama || ''), MakerPada: now, Diubah: now });
    try { mxNotif_(atur.perilis, { jenis: 'approval', judul: 'Tagihan menunggu rilis: ' + mxRpTeks_(n), isi: mxLiveTeks_(t.Nama) + ' · ' + per + ' · maker ' + u.nama, link: 'moona-v2-pembelian.html?tab=kantor', ref: id }, u.id); } catch (e) {}
    MX_LOG_RINGKAS = mxLiveTeks_(t.Nama) + ' ' + per + ' · ' + mxRpTeks_(n);
    return response({ status: 'ok', id: id, noBK: no });
  });
}
// ── Pengajuan biaya kantor tidak rutin ──
function simpanBiayaKantor(data) {
  var u = data.actor, users = mxUsersAktif_(), atur = mxPbAtur_(users), akun = String(data.akun || ''), judul = String(data.judul || '').trim().slice(0, 120);
  if (!judul) return mxGagal_('Isi judul pengajuan');
  if (!mxAkunSah_(akun, 'OPEX')) return mxGagal_('Pilih akun biaya kantor');
  var items = (Array.isArray(data.items) ? data.items : []).slice(0, 40).map(function (x) { return { nama: String(x.nama || '').trim().slice(0, 120), volume: mxNum_(x.volume), satuan: String(x.satuan || '').trim().slice(0, 20), harga: Math.round(mxNum_(x.harga)) }; }).filter(function (x) { return x.nama; });
  if (!items.length) return mxGagal_('Isi minimal satu rincian');
  for (var i = 0; i < items.length; i++) { if (!(items[i].volume > 0)) return mxGagal_('Baris ' + (i + 1) + ': jumlah harus lebih dari 0'); if (!(items[i].harga > 0)) return mxGagal_('Baris ' + (i + 1) + ': harga harus lebih dari 0'); }
  var total = Math.round(items.reduce(function (t, x) { return t + x.harga * x.volume; }, 0)), lamp = mxKkBerkas_(data.lampiran, 10);
  return mxRpKunci_(function () {
    var K = mxKkData_(true), now = crmSekarang_(), r = data.id ? mxCari_(K.bk, data.id) : null;
    if (data.id && (!r || mxLiveTeks_(r.Jenis) !== 'Pengajuan')) return mxGagal_('Pengajuan tidak ditemukan. Muat ulang halaman.');
    if (r && mxLiveTeks_(r.DibuatOleh_ID) !== String(u.id) && String(u.role) !== 'Owner') return mxGagal_('Hanya pembuat yang bisa mengubah');
    if (r && [MX_BK_ST.acc, MX_BK_ST.owner, MX_BK_ST.tolak, MX_BK_ST.ok].indexOf(mxLiveTeks_(r.Status)) < 0) return mxGagal_('Pengajuan berstatus ' + mxLiveTeks_(r.Status) + ' tidak bisa diubah');
    var isi = { Judul: judul, Akun: akun, Penerima: String(data.penerima || '').trim().slice(0, 80), Items: JSON.stringify(items), Total: total, Lampiran: JSON.stringify(lamp), Catatan: String(data.catatan || '').slice(0, 300), Status: MX_BK_ST.acc, AccPada: '', AccOleh: '', AccOwnerPada: '', AccOwnerOleh: '', DitolakOleh: '', AlasanTolak: '', Diubah: now };
    var id;
    if (r) { mxTulis_(K.bk, r, isi); id = mxLiveTeks_(r.ID); }
    else { id = mxRpId_('BK'); isi.ID = id; isi.NoBK = mxPbNomor_(K.bk.rows, 'NoBK', 'BK'); isi.Jenis = 'Pengajuan'; isi.DibuatPada = now; isi.DibuatOleh = String(u.nama || ''); isi.DibuatOleh_ID = String(u.id); mxTambah_(K.bk, isi); }
    try { mxNotif_(atur.accKantor, { jenis: 'approval', judul: 'Biaya kantor menunggu acc: ' + mxRpTeks_(total), isi: judul + ' · dari ' + u.nama, link: 'moona-v2-pembelian.html?tab=kantor', ref: id }, u.id); } catch (e) {}
    return response({ status: 'ok', id: id });
  });
}
function accBiayaKantor(data) {
  var u = data.actor, users = mxUsersAktif_(), atur = mxPbAtur_(users), setuju = data.setuju !== false, alasan = String(data.alasan || '').trim().slice(0, 300);
  if (!setuju && alasan.length < 3) return mxGagal_('Tulis alasan penolakan');
  return mxRpKunci_(function () {
    var K = mxKkData_(true), r = mxCari_(K.bk, data.id); if (!r) return mxGagal_('Pengajuan tidak ditemukan');
    var st = mxLiveTeks_(r.Status), now = crmSekarang_(), nama = String(u.nama || ''), total = mxNum_(r.Total), isi;
    if (st === MX_BK_ST.acc) { if (String(u.role) !== 'Owner' && (atur.accKantor || []).indexOf(String(u.id)) < 0) return mxGagal_('Acc biaya kantor oleh manager finance'); }
    else if (st === MX_BK_ST.owner) { if (String(u.role) !== 'Owner') return mxGagal_('Menunggu acc Owner'); }
    else return mxGagal_('Pengajuan berstatus ' + st);
    if (mxLiveTeks_(r.DibuatOleh_ID) === String(u.id) && String(u.role) !== 'Owner') return mxGagal_('Pengajuan sendiri di-acc orang lain');
    var link = 'moona-v2-pembelian.html?tab=kantor';
    if (!setuju) {
      mxTulis_(K.bk, r, { Status: MX_BK_ST.tolak, DitolakOleh: nama, AlasanTolak: alasan, Diubah: now });
      try { mxNotif_([mxLiveTeks_(r.DibuatOleh_ID)], { jenis: 'hasil', judul: 'Biaya kantor ditolak', isi: mxLiveTeks_(r.Judul) + ' · ' + alasan, link: link }, u.id); } catch (e) {}
      return response({ status: 'ok', status2: MX_BK_ST.tolak });
    }
    var perluOwner = st === MX_BK_ST.acc && String(u.role) !== 'Owner' && total >= atur.batasOwnerKantor;
    isi = st === MX_BK_ST.acc ? { AccPada: now, AccOleh: nama } : { AccOwnerPada: now, AccOwnerOleh: nama };
    if (String(u.role) === 'Owner') { isi.AccOwnerPada = now; isi.AccOwnerOleh = nama; if (st === MX_BK_ST.acc) { isi.AccPada = now; isi.AccOleh = nama; } }
    isi.Status = perluOwner ? MX_BK_ST.owner : MX_BK_ST.ok; isi.Diubah = now;
    mxTulis_(K.bk, r, isi);
    try {
      if (perluOwner) mxNotif_(mxIdDariRole_(users, ['Owner']), { jenis: 'approval', judul: 'Biaya kantor menunggu acc Owner: ' + mxRpTeks_(total), isi: mxLiveTeks_(r.Judul) + ' · sudah acc ' + nama, link: link }, u.id);
      else { mxNotif_(atur.maker, { jenis: 'approval', judul: 'Biaya kantor siap dibayar: ' + mxRpTeks_(total), isi: mxLiveTeks_(r.Judul), link: link }, u.id); mxNotif_([mxLiveTeks_(r.DibuatOleh_ID)], { jenis: 'hasil', judul: 'Biaya kantor disetujui', isi: mxLiveTeks_(r.Judul) + ' · ' + mxRpTeks_(total), link: link }, u.id); }
    } catch (e2) {}
    return response({ status: 'ok', status2: isi.Status });
  });
}
function makerBiayaKantor(data) {
  var u = data.actor, atur = mxPbAtur_(), rek = String(data.rekening || ''), bukti = mxKkBerkas_([data.buktiMaker], 1)[0];
  if (!mxPbBoleh_(u, atur, 'maker')) return mxGagal_('Maker oleh admin finance');
  if (MX_PB_REKENING.indexOf(rek) < 0) return mxGagal_('Pilih rekening');
  if (!bukti) return mxGagal_('Unggah bukti maker');
  return mxRpKunci_(function () {
    var K = mxKkData_(true), r = mxCari_(K.bk, data.id); if (!r) return mxGagal_('Tidak ditemukan');
    if (mxLiveTeks_(r.Status) !== MX_BK_ST.ok) return mxGagal_('Belum disetujui / sudah diproses');
    var now = crmSekarang_(); mxTulis_(K.bk, r, { Status: MX_BK_ST.rilis, Rekening: rek, BuktiMaker: bukti, MakerOleh: String(u.nama || ''), MakerPada: now, Diubah: now });
    try { mxNotif_(atur.perilis, { jenis: 'approval', judul: 'Biaya kantor menunggu rilis: ' + mxRpTeks_(mxNum_(r.Total)), isi: mxLiveTeks_(r.Judul) + ' · maker ' + u.nama, link: 'moona-v2-pembelian.html?tab=kantor', ref: mxLiveTeks_(r.ID) }, u.id); } catch (e) {}
    return response({ status: 'ok' });
  });
}
// Rilis → opex tercatat satu baris per transaksi (Ref BK:<id>)
function rilisBiayaKantor(data) {
  var u = data.actor, atur = mxPbAtur_(), tgl = mxIsoDate_(data.tanggal) || mxToday_();
  if (!mxPbBoleh_(u, atur, 'perilis')) return mxGagal_('Rilis oleh manager finance');
  if (tgl > mxToday_()) return mxGagal_('Tanggal rilis tidak boleh setelah hari ini');
  return mxRpKunci_(function () {
    var K = mxKkData_(true), r = mxCari_(K.bk, data.id); if (!r) return mxGagal_('Tidak ditemukan');
    if (mxLiveTeks_(r.Status) !== MX_BK_ST.rilis) return mxGagal_('Tidak sedang menunggu rilis');
    var its = mxKkJson_(mxLiveTeks_(r.Items)), now = crmSekarang_();
    var ket = [mxLiveTeks_(r.Judul), mxLiveTeks_(r.Penerima), mxLiveTeks_(r.Periode) ? 'periode ' + mxLiveTeks_(r.Periode) : '', its.length ? its.map(function (x) { return x.nama + ' ' + x.volume + (x.satuan ? ' ' + x.satuan : ''); }).join(', ') : '', mxLiveTeks_(r.NoBK)].filter(Boolean).join(' · ');
    var ot = mxTabel_(mxSheet_('Opex', MX_OPEX_HEAD)), oid = 'OPX-' + nowId() + '-bk';
    mxTambah_(ot, { ID: oid, Tanggal: tgl, Akun: mxLiveTeks_(r.Akun), Jumlah: mxNum_(r.Total), Keterangan: ket.slice(0, 500), Sebar: '', Oleh: mxLiveTeks_(r.MakerOleh), Oleh_ID: '', DicatatPada: now, Ref: 'BK:' + mxLiveTeks_(r.ID) });
    mxTulis_(K.bk, r, { Status: MX_BK_ST.bayar, DirilisOleh: String(u.nama || ''), TanggalRilis: tgl, Opex_ID: oid, Diubah: now });
    try { if (mxLiveTeks_(r.Jenis) === 'Pengajuan') mxNotif_([mxLiveTeks_(r.DibuatOleh_ID)], { jenis: 'hasil', judul: 'Biaya kantor dibayar', isi: mxLiveTeks_(r.Judul) + ' · ' + mxRpTeks_(mxNum_(r.Total)), link: 'moona-v2-pembelian.html?tab=kantor' }, u.id); } catch (e) {}
    MX_LOG_RINGKAS = mxLiveTeks_(r.NoBK) + ' dibayar · ' + mxRpTeks_(mxNum_(r.Total));
    return response({ status: 'ok', opexId: oid });
  });
}
// Batal: sebelum dibayar. Maker dibatalkan → pengajuan kembali Disetujui; tagihan → Batal (bayar ulang dari daftar tagihan)
function batalBiayaKantor(data) {
  var u = data.actor, atur = mxPbAtur_(), alasan = String(data.alasan || '').trim().slice(0, 300);
  if (alasan.length < 3) return mxGagal_('Tulis alasan pembatalan');
  return mxRpKunci_(function () {
    var K = mxKkData_(true), r = mxCari_(K.bk, data.id); if (!r) return mxGagal_('Tidak ditemukan');
    var st = mxLiveTeks_(r.Status), keu = mxPbBoleh_(u, atur, 'maker') || mxPbBoleh_(u, atur, 'perilis'), pembuat = mxLiveTeks_(r.DibuatOleh_ID) === String(u.id);
    if ([MX_BK_ST.bayar, MX_BK_ST.batal].indexOf(st) >= 0) return mxGagal_('Sudah ' + st.toLowerCase());
    if (st === MX_BK_ST.rilis && !keu) return mxGagal_('Sudah di-maker; dibatalkan oleh Finance');
    if (st !== MX_BK_ST.rilis && !pembuat && !keu && String(u.role) !== 'Owner') return mxGagal_('Hanya pembuat atau Finance');
    var now = crmSekarang_();
    if (st === MX_BK_ST.rilis && mxLiveTeks_(r.Jenis) === 'Pengajuan') mxTulis_(K.bk, r, { Status: MX_BK_ST.ok, Rekening: '', BuktiMaker: '', MakerOleh: '', MakerPada: '', Catatan: (mxLiveTeks_(r.Catatan) + ' · maker dibatalkan: ' + alasan).slice(0, 300), Diubah: now });
    else mxTulis_(K.bk, r, { Status: MX_BK_ST.batal, AlasanTolak: alasan, Diubah: now });
    return response({ status: 'ok' });
  });
}

// ══════════════════════════════════════════════════════════════════════════
// BUKU BESAR, KANTONG & LAPORAN KEUANGAN — 18 Des 2026 (P0 launch 31 Des)
// Aturan: claude/aturan-keuangan-moona-hub.md. Tim hanya mencatat kejadian; jurnal debit-kredit DIHITUNG dari
// kejadian setiap kali dibaca (tidak disimpan), jadi koreksi dokumen sumber langsung ikut:
//   invoice terbit (piutang / uang muka klien), kwitansi (kas / piutang), progres build & tahap desain disetujui
//   (pendapatan = nilai kontrak × progres kumulatif − yang sudah diakui), faktur & pembayaran pembelian, petty cash
//   (dana & nota disetujui), biaya kantor dibayar, catat pengeluaran & opex manual.
// Dicatat Finance di sini: pembagian kantong per termin, pindah dana, jurnal umum (wajib alasan), saldo awal.
// Buku dimulai 1 Jan 2027 (bb_mulai; bisa digeser untuk uji coba selama saldo awal belum dikunci).
// Kantong (keputusan Adhim 18 Des: berlaku 1 Jan) = sub-akun BCA HO; persentase pembagian diisi Owner.
// Proyek desain+build satu kontrak: nilai desain = harga paket × luas (Studio), sisanya build.
// ══════════════════════════════════════════════════════════════════════════
var MX_BB_MULAI = '2027-01-01';
var MX_BB_KANTONG = ['Belum dibagi', 'Kas HO', 'Pajak', 'Dana cadangan', 'Sedekah', 'Jaminan maintenance', 'Komisi direksi'];
var MX_BB_TUJUAN = ['Kas OP', 'Kas HO', 'Pajak', 'Dana cadangan', 'Sedekah', 'Jaminan maintenance', 'Komisi direksi'];
var MX_BB_REKENING = ['BCA HO', 'BCA Operasional', 'Kas tunai'];
// [kode, nama, kelompok, sisi normal, golongan laporan]
var MX_BB_AKUN_TETAP = [
  ['1-101', 'BCA HO', 'Harta', 'd', 'kas'], ['1-102', 'BCA Operasional (Kas OP)', 'Harta', 'd', 'kas'], ['1-109', 'Kas tunai kantor', 'Harta', 'd', 'kas'],
  ['1-120', 'Kas In Transit (petty cash di pemegang)', 'Harta', 'd', 'kas'], ['1-201', 'Piutang klien', 'Harta', 'd', 'piutang'],
  ['1-202', 'Tagihan progres (belum ditagih)', 'Harta', 'd', 'piutang'], ['1-203', 'Uang muka pembelian, borongan & subkon', 'Harta', 'd', 'lancar'],
  ['1-204', 'Kasbon karyawan', 'Harta', 'd', 'lancar'], ['1-301', 'Biaya dibayar di muka', 'Harta', 'd', 'lancar'],
  ['1-401', 'Aset tetap', 'Harta', 'd', 'tetap'], ['1-409', 'Akumulasi penyusutan', 'Harta', 'k', 'tetap'],
  ['2-101', 'Uang muka klien', 'Kewajiban', 'k', 'pendek'], ['2-201', 'Utang toko / supplier', 'Kewajiban', 'k', 'pendek'],
  ['2-202', 'Utang upah tukang', 'Kewajiban', 'k', 'pendek'], ['2-203', 'Utang gaji', 'Kewajiban', 'k', 'pendek'],
  ['2-204', 'Utang subkon', 'Kewajiban', 'k', 'pendek'], ['2-205', 'Retensi subkon', 'Kewajiban', 'k', 'pendek'],
  ['2-301', 'Utang pajak', 'Kewajiban', 'k', 'pendek'], ['2-401', 'Dana jaminan maintenance', 'Kewajiban', 'k', 'pendek'],
  ['2-901', 'Utang lain-lain', 'Kewajiban', 'k', 'pendek'],
  ['3-101', 'Modal sekutu', 'Modal', 'k', 'modal'], ['3-201', 'Prive sekutu', 'Modal', 'd', 'modal'], ['3-301', 'Laba ditahan', 'Modal', 'k', 'modal'],
  ['4-101', 'Pendapatan build interior', 'Pendapatan', 'k', 'pendapatan'], ['4-102', 'Pendapatan build eksterior', 'Pendapatan', 'k', 'pendapatan'],
  ['4-201', 'Pendapatan desain interior', 'Pendapatan', 'k', 'pendapatan'], ['4-202', 'Pendapatan desain eksterior', 'Pendapatan', 'k', 'pendapatan'],
  ['4-301', 'Pendapatan survey', 'Pendapatan', 'k', 'pendapatan'], ['4-401', 'Pendapatan maintenance & jasa lain', 'Pendapatan', 'k', 'pendapatan'],
  ['7-101', 'Pendapatan bunga / jasa giro', 'Lain-lain', 'k', 'lain'], ['7-201', 'Beban admin bank & selisih bayar', 'Lain-lain', 'd', 'lain'],
  ['7-202', 'Beban sedekah & donasi', 'Lain-lain', 'd', 'lain'], ['7-301', 'Beban PPh final', 'Lain-lain', 'd', 'lain']
];
var MX_BB_JENIS_JU = ['Penyesuaian', 'Komisi direksi (prive)', 'Sedekah disalurkan', 'Setor pajak', 'Bunga & biaya bank', 'Modal sekutu', 'Koreksi'];
var MX_BG_HEAD = ['ID', 'NoBagi', 'Tanggal', 'Kwitansi', 'Total', 'Rincian', 'Catatan', 'Status', 'DibuatOleh', 'DibuatOleh_ID', 'DibuatPada', 'AlasanBatal', 'DibatalkanOleh', 'DibatalkanPada'];
var MX_PD_HEAD = ['ID', 'NoPD', 'Tanggal', 'Dari', 'DariKantong', 'Ke', 'KeKantong', 'Nominal', 'Keterangan', 'Bukti', 'Status', 'DibuatOleh', 'DibuatOleh_ID', 'DibuatPada', 'AlasanBatal', 'DibatalkanOleh', 'DibatalkanPada'];
var MX_JU_HEAD = ['ID', 'NoJurnal', 'Tanggal', 'Jenis', 'Keterangan', 'Alasan', 'Baris', 'Total', 'Bukti', 'Status', 'DibuatOleh', 'DibuatOleh_ID', 'DibuatPada', 'AlasanBatal', 'DibatalkanOleh', 'DibatalkanPada'];
var MX_SA_HEAD = ['ID', 'Per', 'Kelompok', 'Akun', 'Kantong', 'Project_ID', 'Pemegang_ID', 'Pemasok_ID', 'Debit', 'Kredit', 'Ditagih', 'Keterangan', 'Sumber', 'Diubah', 'DiubahOleh'];
var MX_SA_KELOMPOK = ['Kas & bank', 'Petty cash', 'Piutang klien', 'Proyek berjalan', 'Uang muka pembelian', 'Aset tetap', 'Utang pemasok', 'Kewajiban lain', 'Modal', 'Lain-lain'];
var MX_BB_DIM_V = ['1-203', '2-201', '2-202', '2-204', '2-205'];   // akun yang dirinci per pemasok
var MX_BB_DIM_P = ['2-101', '1-201', '1-202'];                      // akun yang dirinci per proyek induk

// Hak akses (modul 'buku' = halaman Buku besar & laporan; tulis hanya role Finance, Owner selalu boleh)
(function () {
  var baca = ['getBukuBesar', 'getSaldoAwal'];
  var tulis = ['simpanPembagianKantong', 'batalPembagianKantong', 'simpanPindahDana', 'batalPindahDana', 'simpanJurnal', 'batalJurnal',
    'hitungSaldoAwal', 'simpanSaldoAwal', 'hapusSaldoAwal', 'kunciSaldoAwal', 'bukaKunciSaldoAwal', 'simpanMulaiBuku', 'simpanPersenKantong'];
  baca.concat(tulis).forEach(function (a) { MX_PERM[a] = 'buku'; });
  tulis.forEach(function (a) { MX_ROLE_ONLY[a] = ['Finance']; });
  MX_ROLE_ONLY.bukaKunciSaldoAwal = []; MX_ROLE_ONLY.simpanPersenKantong = [];   // hanya Owner
  MX_CACHE_GET.getBukuBesar = 2; MX_CACHE_GET.getSaldoAwal = 2;
  MODULE_FILES_['buku'] = 'moona-v2-buku.html';
})();
// Modul 'buku': sebelum diatur di User Management, terbuka untuk Owner dan role Finance (ikut level Finance perusahaan / proyek)
function mxAksesBuku_(role, mods, levels) {
  if (levels['buku'] === 'none') { delete levels['buku']; var i = mods.indexOf('buku'); if (i >= 0) mods.splice(i, 1); return; }
  if (levels['buku']) return;
  var r = String(role).trim();
  if (r === 'Owner') { mods.push('buku'); levels['buku'] = 'manage'; }
  else if (r === 'Finance' && (levels['keuangan'] || levels['finance'])) { mods.push('buku'); levels['buku'] = levels['keuangan'] || levels['finance']; }
}

// ── Pengaturan & bantuan ──
function mxBbJson_(s, dflt) { try { var v = JSON.parse(String(s == null ? '' : s) || 'null'); return v == null ? dflt : v; } catch (e) { return dflt; } }
function mxBbMulai_(set) { return mxIsoDate_(String((set || {}).bb_mulai || '')) || MX_BB_MULAI; }
function mxBbTgl_(v) { return mxTglIso_(v instanceof Date ? v : mxLiveTeks_(v)); }
function mxBbKunci_(set, per) { var k = mxBbJson_((set || {}).saldo_awal_kunci, {}); return (k && typeof k === 'object' && k[per]) || null; }
function mxBbPersen_(set) {
  var o = mxBbJson_((set || {}).kantong_persen, {}), out = {};
  MX_BB_TUJUAN.forEach(function (k) { var n = Number(o && o[k]); if (n > 0) out[k] = n; });
  return out;
}
function mxBbBolehKunci_(u) {
  if (String(u.role) === 'Owner') return true;
  try { return (mxPbAtur_().perilis || []).indexOf(String(u.id)) >= 0; } catch (e) { return false; }
}
function mxBbUtang_(jenis) { return jenis === 'Upah tukang' ? '2-202' : (jenis === 'Subkon' || jenis === 'Borongan') ? '2-204' : '2-201'; }
// Teks rekening → baris kas. BCA HO memakai kantong (bawaan Kas HO).
function mxBbRek_(nama, kantong) {
  var s = mxLiveTeks_(nama);
  if (/operasional/i.test(s)) return { a: '1-102' };
  if (/tunai/i.test(s)) return { a: '1-109' };
  return { a: '1-101', kt: MX_BB_KANTONG.indexOf(kantong) >= 0 ? kantong : 'Kas HO' };
}
function mxBbNamaRek_(x) { return x.a === '1-102' ? 'BCA Operasional' : x.a === '1-109' ? 'Kas tunai' : 'BCA HO · ' + x.kt; }
// Daftar akun lengkap: akun tetap + akun HPP & opex dari COA (nama → kode)
function mxBbAkun_() {
  var list = MX_BB_AKUN_TETAP.map(function (x) { return { kode: x[0], nama: x[1], kel: x[2], normal: x[3], gol: x[4], aktif: true }; });
  var coa = mxCoa_(), nama = { HPP: {}, OPEX: {} }, pertama = {};
  coa.forEach(function (c) {
    var kel = c.kelompok === 'HPP' ? 'HPP' : 'OPEX';
    list.push({ kode: c.kode, nama: c.nama, kel: kel === 'HPP' ? 'HPP' : 'Opex', normal: 'd', gol: kel === 'HPP' ? 'hpp' : 'opex', aktif: c.aktif });
    nama[kel][c.nama] = c.kode; if (!pertama[kel]) pertama[kel] = c.kode;
  });
  var peta = {}; list.forEach(function (a) { peta[a.kode] = a; });
  return {
    list: list, peta: peta,
    cad: { HPP: nama.HPP['Lain-lain proyek'] || pertama.HPP || '5-199', OPEX: nama.OPEX['Lain-lain kantor'] || pertama.OPEX || '6-199' },
    kode: function (nm, kel) { nm = mxLiveTeks_(nm); nm = MX_AKUN_LAMA[nm] || nm; return nama[kel][nm] || ''; }
  };
}
function mxBbLabaRugi_(A, kode) { var x = A.peta[kode]; return !!x && ['pendapatan', 'hpp', 'opex', 'lain'].indexOf(x.gol) >= 0; }

// ── Bahan: semua sheet sumber dibaca sekali ──
function mxBbProyekKonteks_() {
  var baca = function (n) { var sh = sheet(n); return sh ? norm(sh.getDataRange().getValues()) : []; };
  var pr = baca('Projects'), km = mxIndukMap_(pr), sctx = mxStudioKonteks_();
  var grupK = function (rows) { var o = {}; rows.forEach(function (r) { var x = mxAkar_(km, r.Project_ID); (o[x] = o[x] || []).push(r); }); return o; };
  var ld = {}; baca('LaporanDesign').forEach(function (r) { var x = String(r.Project_ID || ''); (ld[x] = ld[x] || []).push(r); });
  return { pr: pr, km: km, addN: mxAddendumNilai_(km), sctx: sctx, rab: grupK(baca('RAB')), lb: grupK(baca('LaporanBuild')), ld: ld };
}
function mxBbData_() {
  var set = mxSetelan_(), mulai = mxBbMulai_(set), t = function (n) { return mxRpTabel_(n, []).rows; };
  var C = { set: set, mulai: mulai, per: mxRpTambahHari_(mulai, -1), hariIni: mxToday_(), A: mxBbAkun_(), X: mxBbProyekKonteks_(),
    inv: t('Invoice'), kwi: t('Kwitansi'), cf: t('Cashflow'), opex: t('Opex'), pb: t('Pembelian'), fk: t('Faktur'), by: t('PembayaranPembelian'), pm: t('Pemasok'),
    kn: t('KasKecilNota'), kl: t('KasKecilLPJ'), kd: t('KasKecilDana'), bk: t('BiayaKantor'), bg: t('PembagianKantong'), pd: t('PindahDana'), ju: t('JurnalUmum'),
    sa: t('SaldoAwal'), aset: t('Assets'), users: t('Users') };
  C.kwiAktif = C.kwi.filter(function (k) { return mxLiveTeks_(k.Status || 'Aktif') !== 'Batal'; });
  C.pbPeta = {}; C.pb.forEach(function (r) { C.pbPeta[mxLiveTeks_(r.ID)] = r; });
  C.invPeta = {}; C.inv.forEach(function (r) { C.invPeta[mxLiveTeks_(r.ID)] = r; });
  C.lpjPeta = {}; C.kl.forEach(function (r) { C.lpjPeta[mxLiveTeks_(r.ID)] = mxLiveTeks_(r.NoLPJ); });
  return C;
}
function mxBbInvSah_(i) { var st = mxLiveTeks_(i.StatusDok); return st !== 'Draft' && st !== 'Batal'; }
function mxBbInvTgl_(i) { return mxBbTgl_(i.TanggalKirim) || mxBbTgl_(i.TanggalTerbit); }
function mxBbTagih_(C) {
  var o = {};
  C.inv.forEach(function (i) { if (!mxBbInvSah_(i)) return; var p = mxAkar_(C.X.km, mxLiveTeks_(i.Project_ID)); o[p] = (o[p] || 0) + mxNum_(i.Nominal); });
  return o;
}

// ── Pendapatan menurut progres (keputusan 14 Des) ──
function mxBbUrutSeri_(s) {
  return (s || []).map(function (x, i) { return [x[0], x[1], i]; }).filter(function (x) { return x[0]; })
    .sort(function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : a[2] - b[2]; });
}
function mxBbPctPada_(seri, t) { var v = 0; for (var i = 0; i < seri.length; i++) { if (seri[i][0] <= t) v = seri[i][1]; else break; } return v; }
// Pembagian nilai ke desain (min(nilai, paket × luas) untuk desain+build) dan build
function mxBbBagi_(m, nilai) {
  var nD = m.lay.desain ? (m.lay.build ? Math.max(0, Math.min(nilai, m.paket)) : nilai) : 0;
  return { nD: nD, nB: m.lay.build ? Math.max(0, nilai - nD) : 0 };
}
// Nilai kontrak pada tanggal t: awal + addendum yang sudah dicek Finance sampai t (keputusan 18 Des, pilihan B)
function mxBbNilaiPada_(m, t) { var v = m.awal; for (var i = 0; i < m.seriN.length; i++) { if (m.seriN[i][0] <= t) v = m.seriN[i][1]; else break; } return v; }
function mxBbKumulatif_(m, t) {
  var n = m.seriN && m.seriN.length ? mxBbBagi_(m, mxBbNilaiPada_(m, t)) : { nB: m.nB, nD: m.nD };
  return { b: Math.round(n.nB * mxBbPctPada_(m.sB, t) / 100), d: Math.round(n.nD * mxBbPctPada_(m.sD, t) / 100) };
}
function mxBbModelPendapatan_(X, tagih) {
  var out = {};
  X.pr.forEach(function (p) {
    var id = String(p.ID || ''); if (!id || X.km.induk[id] !== id) return;
    var rp = X.rab[id] || [], kel = mxPunyaBagian_(X.km, id), lay = mxLayananProyek_(p);
    if (kel) lay = { desain: lay.desain, build: true };
    var rabJual = rp.reduce(function (t, r) { return t + mxNum_(r.Total); }, 0);
    var nl = mxNilaiProyek_(p, rabJual, tagih[id] || 0, X.sctx, X.addN[id]);
    var d = X.sctx.desain[id], pk = d && X.sctx.paket[String(d.Paket_ID || '')], paket = pk ? Math.round(mxNum_(pk.HargaM2) * mxNum_(d.LuasM2)) : 0;
    // Addendum dicek Finance mengubah nilai sejak tanggal ceknya: pendapatan menyesuaikan pada tanggal itu
    var ad = X.addN[id], seriN = [];
    if (nl.dari === 'kontrak' && ad && ad.dicek && ad.dicek.length) {
      var jalan = nl.awal;
      seriN = ad.dicek.slice().sort(function (a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0; }).map(function (x) { jalan += x[1]; return [x[0], jalan]; });
    }
    var m0 = { lay: lay, paket: paket }, kini = mxBbBagi_(m0, nl.nilai), adaNilai = nl.nilai > 0 || (seriN.length && nl.awal > 0);
    var eks = /ekst|exter/i.test(String(p.TipeLayanan || '') + ' ' + String(p.TipeProyek || ''));
    out[id] = {
      id: id, nilai: nl.nilai, dari: nl.dari, nB: kini.nB, nD: kini.nD, aB: eks ? '4-102' : '4-101', aD: eks ? '4-202' : '4-201',
      lay: lay, paket: paket, awal: seriN.length ? nl.awal : nl.nilai, seriN: seriN,
      sB: lay.build && adaNilai && (kini.nB || seriN.length) ? mxBbUrutSeri_(mxDeretProgres_(p, { tahap: 'Build' }, rp, X.lb[id] || [], X.ld[id] || [], X.sctx, kel)) : [],
      sD: lay.desain && adaNilai && (kini.nD || seriN.length) ? mxBbUrutSeri_(mxDeretProgres_(p, { tahap: 'Desain' }, rp, X.lb[id] || [], X.ld[id] || [], X.sctx, kel)) : []
    };
  });
  return out;
}

// ── Saldo awal otomatis per hari sebelum buku dimulai ──
function mxBbSaKelompok_(a) {
  if (/^1-1/.test(a)) return a === '1-120' ? 'Petty cash' : 'Kas & bank';
  if (a === '1-201') return 'Piutang klien';
  if (a === '2-101' || a === '1-202') return 'Proyek berjalan';
  if (a === '1-203') return 'Uang muka pembelian';
  if (a === '1-401' || a === '1-409') return 'Aset tetap';
  if (['2-201', '2-202', '2-204', '2-205'].indexOf(a) >= 0) return 'Utang pemasok';
  if (/^2-/.test(a)) return 'Kewajiban lain';
  if (/^3-/.test(a)) return 'Modal';
  return 'Lain-lain';
}
function mxBbSaKunciBaris_(r) { return [mxLiveTeks_(r.Akun), mxLiveTeks_(r.Kantong), mxLiveTeks_(r.Project_ID), mxLiveTeks_(r.Pemegang_ID), mxLiveTeks_(r.Pemasok_ID)].join('|'); }
function mxBbSaOtomatis_(C) {
  var per = C.per, km = C.X.km, rows = [];
  var add = function (akun, dim, n, ket, ditagih) {
    n = Math.round(n); if (!n && ditagih === undefined) return;
    rows.push({ Kelompok: mxBbSaKelompok_(akun), Akun: akun, Kantong: dim.kt || '', Project_ID: dim.p || '', Pemegang_ID: dim.h || '', Pemasok_ID: dim.v || '',
      Debit: n > 0 ? n : 0, Kredit: n < 0 ? -n : 0, Ditagih: ditagih === undefined ? '' : Math.round(ditagih), Keterangan: ket, Sumber: 'Otomatis' });
  };
  // 1) Piutang klien (invoice terbit belum dibayar) & posisi kontrak per proyek induk
  var ditagih = {}, piutang = {};
  C.inv.forEach(function (i) {
    if (!mxBbInvSah_(i)) return; var t = mxBbInvTgl_(i); if (!t || t > per) return;
    var p = mxAkar_(km, mxLiveTeks_(i.Project_ID)), n = mxNum_(i.Nominal);
    ditagih[p] = (ditagih[p] || 0) + n;
    var b = mxBayarInvoice_(i, C.kwiAktif, function (k) { var tk = mxBbTgl_(k.TanggalBayar); return !!tk && tk <= per; });
    var sisa = Math.max(0, n - b.dibayar - b.adj); if (sisa) piutang[p] = (piutang[p] || 0) + sisa;
  });
  Object.keys(piutang).forEach(function (p) { add('1-201', { p: p }, piutang[p], 'Invoice terbit belum dibayar'); });
  var semua = {}; Object.keys(ditagih).concat(Object.keys(C.M || {})).forEach(function (p) { semua[p] = 1; });
  Object.keys(semua).forEach(function (p) {
    var m = (C.M || {})[p], c = m ? mxBbKumulatif_(m, per) : { b: 0, d: 0 }, diakui = c.b + c.d, dt = Math.round(ditagih[p] || 0);
    if (!dt && !diakui) return;
    var net = dt - diakui;   // + = uang muka klien (kredit), − = tagihan progres (debit). Pakai yang DITAGIH, bukan yang diterima: sisanya sudah di piutang.
    add('2-101', { p: p }, -net, (net >= 0 ? 'Uang muka klien' : 'Tagihan progres') + ': ditagih ' + mxRpTeks_(dt) + ' − pendapatan diakui ' + mxRpTeks_(diakui), dt);
  });
  // 2) Petty cash di pemegang = dana dirilis − setor balik − nota disetujui (sebelum buku dimulai)
  var kit = {};
  C.kd.forEach(function (d) {
    if (mxLiveTeks_(d.Status) !== 'Dirilis') return; var t = mxBbTgl_(d.TanggalRilis); if (!t || t > per) return;
    var h = mxLiveTeks_(d.User_ID), n = mxNum_(d.Nominal); kit[h] = (kit[h] || 0) + (mxLiveTeks_(d.Jenis) === 'Pengembalian' ? -n : n);
  });
  C.kn.forEach(function (x) {
    if (mxLiveTeks_(x.Status) !== MX_KN_ST.ok) return; var tN = mxBbTgl_(x.Tanggal), tV = mxBbTgl_(x.DiverifikasiPada) || tN;
    if (!tN || tN > per || tV > per) return; var h = mxLiveTeks_(x.User_ID); kit[h] = (kit[h] || 0) - mxNum_(x.Nominal);
  });
  Object.keys(kit).forEach(function (h) { add('1-120', { h: h }, kit[h], 'Petty cash belum di-LPJ'); });
  // 3) Utang pemasok (faktur belum dibayar) & uang muka pembelian belum terpotong
  var bayarFk = {}, umPo = {}, potPo = {}, utang = {}, um = {};
  C.by.forEach(function (b) {
    if (mxLiveTeks_(b.Status) !== 'Dirilis') return; var t = mxBbTgl_(b.TanggalRilis); if (!t || t > per) return;
    var n = mxNum_(b.Nominal), fid = mxLiveTeks_(b.Faktur_ID), po = mxLiveTeks_(b.Pembelian_ID);
    if (fid) bayarFk[fid] = (bayarFk[fid] || 0) + n; else umPo[po] = (umPo[po] || 0) + n;
  });
  C.fk.forEach(function (f) {
    if (mxLiveTeks_(f.Status) !== 'Aktif') return; var t = mxBbTgl_(f.Tanggal); if (!t || t > per) return;
    var po = mxLiveTeks_(f.Pembelian_ID), pb = C.pbPeta[po] || {}, v = mxLiveTeks_(f.Pemasok_ID) || mxLiveTeks_(pb.Pemasok_ID), pot = mxNum_(f.PotongUangMuka);
    potPo[po] = (potPo[po] || 0) + pot;
    var sisa = mxNum_(f.Nominal) - pot - (bayarFk[mxLiveTeks_(f.ID)] || 0);
    if (sisa > 0.5) { var key = mxBbUtang_(mxLiveTeks_(pb.Jenis)) + '|' + v; utang[key] = (utang[key] || 0) + sisa; }
  });
  Object.keys(utang).forEach(function (key) { var x = key.split('|'); add(x[0], { v: x[1] }, -utang[key], 'Faktur belum dibayar'); });
  Object.keys(umPo).forEach(function (po) { var s = umPo[po] - (potPo[po] || 0); if (s > 0.5) { var v = mxLiveTeks_((C.pbPeta[po] || {}).Pemasok_ID); um[v] = (um[v] || 0) + s; } });
  Object.keys(um).forEach(function (v) { add('1-203', { v: v }, um[v], 'Uang muka belum dipotong faktur'); });
  // 4) Aset tetap (nilai beli dari modul Aset) & perkiraan akumulasi penyusutan garis lurus — batas nilai aset menunggu akuntan
  var nilai = 0, akum = 0, n = 0, tanpa = 0;
  C.aset.forEach(function (a) {
    var v = mxNum_(a.NilaiBeli); if (!(v > 0) || mxLiveTeks_(a.Status) === 'Nonaktif') return;
    var tb = mxBbTgl_(a.TanggalBeli); if (tb && tb > per) return;
    nilai += v; n++;
    var umur = mxNum_(a.UmurEkonomisTahun), residu = Math.max(0, mxNum_(a.NilaiResidu));
    if (!(umur > 0) || !tb) { tanpa++; return; }
    var bln = (Number(per.slice(0, 4)) - Number(tb.slice(0, 4))) * 12 + Number(per.slice(5, 7)) - Number(tb.slice(5, 7));
    akum += Math.max(0, Math.min(v - residu, (v - residu) * Math.max(0, bln) / (umur * 12)));
  });
  if (nilai) add('1-401', {}, nilai, n + ' aset dari modul Aset (nilai beli)');
  if (akum) add('1-409', {}, -akum, 'Perkiraan penyusutan garis lurus' + (tanpa ? '; ' + tanpa + ' aset tanpa umur ekonomis / tanggal beli belum disusutkan' : ''));
  return rows;
}
function mxBbSaRows_(C) { return C.sa.filter(function (r) { return mxLiveTeks_(r.ID) && mxBbTgl_(r.Per) === C.per; }); }

// ── Mesin jurnal ──
function mxBbBaris_(b) {
  if (!b || !b.a) return null;
  var n = Math.round(Number(b.d) || 0) - Math.round(Number(b.k) || 0);
  if (!n) return null;
  var x = { a: String(b.a) };
  ['kt', 'p', 'h', 'v'].forEach(function (f) { if (b[f]) x[f] = String(b[f]); });
  if (n > 0) { x.d = n; x.k = 0; } else { x.d = 0; x.k = -n; }
  return x;
}
function mxBbEntri_(E, t, src, ref, no, ket, baris) {
  var l = [], d = 0, k = 0;
  (baris || []).forEach(function (b) { var x = mxBbBaris_(b); if (x) { l.push(x); d += x.d; k += x.k; } });
  if (!l.length) return null;
  var e = { id: src + ':' + ref, t: t, src: src, ref: String(ref), no: String(no || ''), ket: String(ket || '').slice(0, 220), l: l };
  if (d !== k) { e.selisih = d - k; mxBbPeringatan_(E, 'Jurnal ' + (no || ref) + ' tidak seimbang (selisih ' + mxRpTeks_(d - k) + ')'); }
  E.entri.push(e);
  return e;
}
function mxBbPeringatan_(E, teks) { E._pr[teks] = (E._pr[teks] || 0) + 1; }
var MX_BB_URUT_SRC = { SA: 0, INV: 1, KWI: 2, BAGI: 3, PDP: 4, FK: 5, BYR: 6, KD: 7, KN: 8, BK: 9, CF: 10, OPX: 11, PD: 12, JU: 13 };
// opsi.tanpaPendapatan: lewati hitungan progres (untuk cek saldo kas saat menyimpan)
function mxBbBangun_(opsi) {
  opsi = opsi || {};
  var C = mxBbData_(), A = C.A, km = C.X.km, mulai = C.mulai;
  var E = { mulai: mulai, per: C.per, hariIni: C.hariIni, entri: [], _pr: {}, C: C };
  C.M = opsi.tanpaPendapatan ? {} : mxBbModelPendapatan_(C.X, mxBbTagih_(C));
  var nmP = function (id) { var p = km.ada[id]; return p ? mxLiveTeks_(p.NamaProyek) : (id ? '(proyek ' + id + ')' : 'tanpa proyek'); };
  var pmNama = {}; C.pm.forEach(function (x) { pmNama[mxLiveTeks_(x.ID)] = mxLiveTeks_(x.Nama); });
  var orNama = {}; C.users.forEach(function (x) { orNama[mxLiveTeks_(x.ID)] = mxLiveTeks_(x.Nama); });
  var nmV = function (v) { return pmNama[v] || ''; }, nmO = function (h) { return orNama[h] || h || ''; };
  var akunBiaya = function (nm, kel, asal) {
    var k = A.kode(nm, kel);
    if (!k) { k = A.cad[kel]; mxBbPeringatan_(E, asal + ': akun "' + (mxLiveTeks_(nm) || 'kosong') + '" tidak ada di daftar akun, dibukukan ke ' + k + ' ' + ((A.peta[k] || {}).nama || '')); }
    return k;
  };

  // Saldo awal: baris tersimpan untuk hari sebelum buku dimulai; kalau belum dihitung → hitungan otomatis sementara
  var saRows = mxBbSaRows_(C), sementara = !saRows.length, dasar = {};
  if (sementara) saRows = mxBbSaOtomatis_(C);
  var garis = [], sd = 0, sk = 0;
  saRows.forEach(function (r) {
    var a = mxLiveTeks_(r.Akun), d = Math.round(mxNum_(r.Debit)), k = Math.round(mxNum_(r.Kredit)), p = mxLiveTeks_(r.Project_ID);
    if (a === '2-101' && p && String(r.Ditagih) !== '') dasar[p] = mxNum_(r.Ditagih) - (k - d);
    if (!d && !k) return;
    garis.push({ a: a, kt: mxLiveTeks_(r.Kantong), p: p, h: mxLiveTeks_(r.Pemegang_ID), v: mxLiveTeks_(r.Pemasok_ID), d: d, k: k }); sd += d; sk += k;
  });
  if (sd !== sk) garis.push({ a: '3-301', d: sk > sd ? sk - sd : 0, k: sd > sk ? sd - sk : 0 });
  mxBbEntri_(E, C.per, 'SA', C.per, 'Saldo awal', 'Saldo awal per ' + C.per + (sementara ? ' (sementara: hitungan otomatis, kas & bank belum diisi)' : '') + ' · penyeimbang ke laba ditahan', garis);
  E.saldoAwal = { sementara: sementara, baris: sementara ? 0 : saRows.length, kunci: mxBbKunci_(C.set, C.per), penyeimbang: sd - sk };
  if (sementara) mxBbPeringatan_(E, 'Saldo awal per ' + C.per + ' belum dihitung: laporan memakai hitungan otomatis sementara, kas & bank belum diisi');
  else if (!E.saldoAwal.kunci) mxBbPeringatan_(E, 'Saldo awal per ' + C.per + ' belum dikunci');

  // Pendapatan progres: tiap tanggal progres berubah (mulai buku ikut, menampung perubahan nilai kontrak sejak saldo awal)
  E.dasar = [];
  Object.keys(C.M).forEach(function (id) {
    var m = C.M[id], live = mxBbKumulatif_(m, C.per), b0 = live, punya = dasar.hasOwnProperty(id);
    if (punya) {
      var tot = live.b + live.d, bs = Math.round(dasar[id]);
      b0 = tot > 0 ? { b: Math.round(bs * live.b / tot) } : (m.nB || !m.nD ? { b: bs } : { b: 0 });
      b0.d = bs - b0.b;
    }
    var tgl = {}, tglProg = {}, tglAdd = {}; tgl[mulai] = 1;
    m.sB.concat(m.sD).forEach(function (x) { if (x[0] >= mulai && x[0] <= C.hariIni) { tgl[x[0]] = 1; tglProg[x[0]] = 1; } });
    (m.seriN || []).forEach(function (x) { if (x[0] >= mulai && x[0] <= C.hariIni) { tgl[x[0]] = 1; tglAdd[x[0]] = 1; } });
    var prev = b0, akhir = mxBbKumulatif_(m, C.hariIni);
    Object.keys(tgl).sort().forEach(function (t) {
      var c = mxBbKumulatif_(m, t), db = c.b - prev.b, dd = c.d - prev.d; prev = c;
      if (!db && !dd) return;
      var ket = tglAdd[t] && !tglProg[t] && t !== mulai ? 'Penyesuaian pendapatan: addendum dicek Finance · ' : 'Pendapatan ' + (db && dd ? 'desain & build' : db ? 'build' : 'desain') + ' sesuai progres' + (tglAdd[t] ? ' & addendum' : '') + ' · ';
      mxBbEntri_(E, t, 'PDP', id + '@' + t, '', ket + nmP(id),
        [{ a: '2-101', p: id, d: db + dd }, { a: m.aB, p: id, k: db }, { a: m.aD, p: id, k: dd }]);
    });
    if (m.nilai > 0 || b0.b + b0.d || akhir.b + akhir.d) E.dasar.push({ p: id, nilai: m.nilai, dari: m.dari, nB: m.nB, nD: m.nD, pB: mxBbPctPada_(m.sB, C.hariIni), pD: mxBbPctPada_(m.sD, C.hariIni), awal: b0.b + b0.d, diakui: akhir.b + akhir.d });
  });

  // Invoice terbit: piutang klien / uang muka klien
  C.inv.forEach(function (i) {
    if (!mxBbInvSah_(i)) return; var t = mxBbInvTgl_(i); if (!t || t < mulai) return;
    var p = mxAkar_(km, mxLiveTeks_(i.Project_ID)), n = mxNum_(i.Nominal);
    mxBbEntri_(E, t, 'INV', mxLiveTeks_(i.ID), mxLiveTeks_(i.NoInvoice), 'Invoice ' + mxLiveTeks_(i.Termin) + ' · ' + nmP(p), [{ a: '1-201', p: p, d: n }, { a: '2-101', p: p, k: n }]);
  });
  // Kwitansi: uang masuk BCA HO kantong Belum dibagi (atau BCA Operasional / tunai), adjustment = selisih bayar
  C.kwiAktif.forEach(function (k) {
    var t = mxBbTgl_(k.TanggalBayar); if (!t || t < mulai) return;
    var inv = C.invPeta[mxLiveTeks_(k.Invoice_ID)] || {}, p = mxAkar_(km, mxLiveTeks_(k.Project_ID) || mxLiveTeks_(inv.Project_ID)), n = mxNum_(k.Jumlah), adj = mxNum_(k.Adjustment);
    var kas = mxLiveTeks_(k.Metode) === 'Tunai' ? { a: '1-109' } : mxBbRek_(k.Rekening, 'Belum dibagi'); kas.d = n;
    mxBbEntri_(E, t, 'KWI', mxLiveTeks_(k.ID), mxLiveTeks_(k.NoKwitansi), 'Terima ' + (mxLiveTeks_(inv.Termin) || 'pembayaran') + ' · ' + nmP(p), [kas, { a: '7-201', p: p, d: adj }, { a: '1-201', p: p, k: n + adj }]);
  });
  // Faktur pembelian: biaya proyek / opex, potong uang muka, sisanya utang ke pemasok
  C.fk.forEach(function (f) {
    if (mxLiveTeks_(f.Status) !== 'Aktif') return; var t = mxBbTgl_(f.Tanggal); if (!t || t < mulai) return;
    var pb = C.pbPeta[mxLiveTeks_(f.Pembelian_ID)] || {}, kantor = mxPbKantor_(pb), jenis = mxLiveTeks_(pb.Jenis), v = mxLiveTeks_(f.Pemasok_ID) || mxLiveTeks_(pb.Pemasok_ID);
    var n = mxNum_(f.Nominal), pot = mxNum_(f.PotongUangMuka), p = kantor ? '' : mxAkar_(km, mxLiveTeks_(f.Project_ID));
    var ak = akunBiaya(f.Akun, kantor ? 'OPEX' : 'HPP', 'Faktur ' + mxLiveTeks_(f.NoFaktur));
    mxBbEntri_(E, t, 'FK', mxLiveTeks_(f.ID), mxLiveTeks_(f.NoFaktur), 'Faktur ' + (nmV(v) || jenis) + ' · ' + (kantor ? 'Kantor' : nmP(p)),
      [{ a: ak, p: p, d: n }, { a: '1-203', v: v, k: pot }, { a: mxBbUtang_(jenis), v: v, k: n - pot }]);
  });
  // Pembayaran pembelian dirilis: lunasi utang / uang muka
  C.by.forEach(function (b) {
    if (mxLiveTeks_(b.Status) !== 'Dirilis') return; var t = mxBbTgl_(b.TanggalRilis); if (!t || t < mulai) return;
    var pb = C.pbPeta[mxLiveTeks_(b.Pembelian_ID)] || {}, v = mxLiveTeks_(pb.Pemasok_ID), n = mxNum_(b.Nominal), fid = mxLiveTeks_(b.Faktur_ID), kas = mxBbRek_(b.Rekening, 'Kas HO'); kas.k = n;
    mxBbEntri_(E, t, 'BYR', mxLiveTeks_(b.ID), mxLiveTeks_(pb.NoPO) || mxLiveTeks_(pb.NoPR), (fid ? 'Bayar ' : 'Uang muka ') + (nmV(v) || mxLiveTeks_(pb.Jenis)) + ' · ' + (mxPbKantor_(pb) ? 'Kantor' : nmP(mxAkar_(km, mxLiveTeks_(pb.Project_ID)))),
      [{ a: fid ? mxBbUtang_(mxLiveTeks_(pb.Jenis)) : '1-203', v: v, d: n }, kas]);
  });
  // Petty cash: dana keluar ke pemegang (Kas In Transit), setor balik, nota disetujui jadi biaya
  C.kd.forEach(function (d) {
    if (mxLiveTeks_(d.Status) !== 'Dirilis') return; var t = mxBbTgl_(d.TanggalRilis); if (!t || t < mulai) return;
    var h = mxLiveTeks_(d.User_ID), n = mxNum_(d.Nominal), jenis = mxLiveTeks_(d.Jenis), kas = mxBbRek_(d.Rekening, 'Kas HO'), no = C.lpjPeta[mxLiveTeks_(d.LPJ_ID)] || '';
    if (jenis === 'Pengembalian') { kas.d = n; mxBbEntri_(E, t, 'KD', mxLiveTeks_(d.ID), no, 'Setor balik petty cash · ' + nmO(h), [kas, { a: '1-120', h: h, k: n }]); }
    else { kas.k = n; mxBbEntri_(E, t, 'KD', mxLiveTeks_(d.ID), no, jenis + ' petty cash · ' + nmO(h), [{ a: '1-120', h: h, d: n }, kas]); }
  });
  C.kn.forEach(function (x) {
    if (mxLiveTeks_(x.Status) !== MX_KN_ST.ok) return;
    var tN = mxBbTgl_(x.Tanggal), tV = mxBbTgl_(x.DiverifikasiPada) || tN, t = tN >= mulai ? tN : (tV >= mulai ? mulai : ''); if (!t) return;
    var proyek = mxLiveTeks_(x.Tujuan) === 'Proyek', p = proyek ? mxAkar_(km, mxLiveTeks_(x.Project_ID)) : '', h = mxLiveTeks_(x.User_ID), n = mxNum_(x.Nominal);
    var ak = akunBiaya(x.Akun, proyek ? 'HPP' : 'OPEX', 'Nota petty cash');
    mxBbEntri_(E, t, 'KN', mxLiveTeks_(x.ID), C.lpjPeta[mxLiveTeks_(x.LPJ_ID)] || '', 'Nota ' + nmO(h) + (mxLiveTeks_(x.Toko) ? ' · ' + mxLiveTeks_(x.Toko) : '') + ' · ' + mxLiveTeks_(x.Keterangan) + (proyek ? ' · ' + nmP(p) : ''),
      [{ a: ak, p: p, d: n }, { a: '1-120', h: h, k: n }]);
  });
  // Biaya kantor & tagihan rutin dibayar (termasuk gaji staf lewat tagihan rutin)
  C.bk.forEach(function (b) {
    if (mxLiveTeks_(b.Status) !== MX_BK_ST.bayar) return; var t = mxBbTgl_(b.TanggalRilis); if (!t || t < mulai) return;
    var n = mxNum_(b.Total), kas = mxBbRek_(b.Rekening, 'Kas HO'); kas.k = n;
    mxBbEntri_(E, t, 'BK', mxLiveTeks_(b.ID), mxLiveTeks_(b.NoBK), mxLiveTeks_(b.Judul) + (mxLiveTeks_(b.Periode) ? ' · periode ' + mxLiveTeks_(b.Periode) : ''), [{ a: akunBiaya(b.Akun, 'OPEX', 'Biaya kantor ' + mxLiveTeks_(b.NoBK)), d: n }, kas]);
  });
  // Catat pengeluaran proyek manual (bukan dari faktur / petty cash)
  C.cf.forEach(function (c) {
    if (/^(FK|KK):/.test(mxLiveTeks_(c.Ref))) return;
    var t = mxTglPeriode_(mxLiveTeks_(c.Minggu), c.Tanggal instanceof Date ? c.Tanggal : mxLiveTeks_(c.Tanggal)); if (!t || t < mulai) return;
    if (mxNum_(c.Masuk) > 0) mxBbPeringatan_(E, 'Ada uang masuk yang dicatat di Catat pengeluaran: tidak dibukukan, catat lewat invoice & kwitansi');
    var n = mxNum_(c.Keluar); if (!(n > 0)) return;
    var p = mxAkar_(km, mxLiveTeks_(c.Project_ID)), ak = mxAkunCf_(c), kas = mxBbRek_(c.Rekening || 'BCA Operasional', 'Kas HO'), ket = mxLiveTeks_(c.Keterangan); kas.k = n;
    if (ak === MX_AKUN_HO) { mxBbEntri_(E, t, 'CF', mxLiveTeks_(c.ID), '', 'Setoran ke HO · ' + nmP(p), [{ a: '1-101', kt: 'Kas HO', d: n }, kas]); return; }
    if (ak === MX_AKUN_KOSONG) mxBbPeringatan_(E, 'Catat pengeluaran tanpa akun dibukukan ke ' + A.cad.HPP + ' ' + ((A.peta[A.cad.HPP] || {}).nama || ''));
    mxBbEntri_(E, t, 'CF', mxLiveTeks_(c.ID), '', 'Catat pengeluaran · ' + nmP(p) + (ket ? ' · ' + ket : ''),
      [{ a: ak === MX_AKUN_KOSONG ? A.cad.HPP : akunBiaya(ak, 'HPP', 'Catat pengeluaran'), p: p, d: n }, kas]);
  });
  // Opex manual (bukan dari faktur / petty cash / biaya kantor)
  C.opex.forEach(function (r) {
    if (/^(BK|KK|FK):/.test(mxLiveTeks_(r.Ref))) return;
    var t = mxBbTgl_(r.Tanggal); if (!t || t < mulai) return; var n = mxNum_(r.Jumlah); if (!(n > 0)) return;
    var kas = mxBbRek_(r.Rekening || 'BCA HO', 'Kas HO'), ket = mxLiveTeks_(r.Keterangan); kas.k = n;
    mxBbEntri_(E, t, 'OPX', mxLiveTeks_(r.ID), '', 'Opex · ' + mxLiveTeks_(r.Akun) + (ket ? ' · ' + ket : ''), [{ a: akunBiaya(r.Akun, 'OPEX', 'Opex'), d: n }, kas]);
  });
  // Pembagian kantong: Kas OP ditransfer ke BCA Operasional, sisanya pindah kantong di BCA HO
  C.bg.forEach(function (g) {
    if (mxLiveTeks_(g.Status) !== 'Aktif') return; var t = mxBbTgl_(g.Tanggal); if (!t || t < mulai) return;
    var r = mxBbJson_(g.Rincian, {}), l = [], tot = 0;
    MX_BB_TUJUAN.forEach(function (k) { var n = Math.round(Number(r[k]) || 0); if (!n) return; tot += n; l.push(k === 'Kas OP' ? { a: '1-102', d: n } : { a: '1-101', kt: k, d: n }); });
    l.push({ a: '1-101', kt: 'Belum dibagi', k: tot });
    mxBbEntri_(E, t, 'BAGI', mxLiveTeks_(g.ID), mxLiveTeks_(g.NoBagi), 'Pembagian ke kantong' + (mxLiveTeks_(g.Catatan) ? ' · ' + mxLiveTeks_(g.Catatan) : ''), l);
  });
  // Pindah dana antar rekening / kantong
  C.pd.forEach(function (x) {
    if (mxLiveTeks_(x.Status) !== 'Aktif') return; var t = mxBbTgl_(x.Tanggal); if (!t || t < mulai) return;
    var n = mxNum_(x.Nominal), dari = mxBbRek_(x.Dari, mxLiveTeks_(x.DariKantong)), ke = mxBbRek_(x.Ke, mxLiveTeks_(x.KeKantong)); dari.k = n; ke.d = n;
    mxBbEntri_(E, t, 'PD', mxLiveTeks_(x.ID), mxLiveTeks_(x.NoPD), 'Pindah dana ' + mxBbNamaRek_(dari) + ' → ' + mxBbNamaRek_(ke) + (mxLiveTeks_(x.Keterangan) ? ' · ' + mxLiveTeks_(x.Keterangan) : ''), [ke, dari]);
  });
  // Jurnal umum (penyesuaian, komisi direksi, sedekah, setor pajak, …)
  C.ju.forEach(function (j) {
    if (mxLiveTeks_(j.Status) !== 'Aktif') return; var t = mxBbTgl_(j.Tanggal); if (!t || t < mulai) return;
    mxBbEntri_(E, t, 'JU', mxLiveTeks_(j.ID), mxLiveTeks_(j.NoJurnal), mxLiveTeks_(j.Jenis) + ' · ' + mxLiveTeks_(j.Keterangan), mxBbJson_(j.Baris, []));
  });

  E.entri.sort(function (a, b) { return a.t < b.t ? -1 : a.t > b.t ? 1 : ((MX_BB_URUT_SRC[a.src] || 0) - (MX_BB_URUT_SRC[b.src] || 0)) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0); });
  // Kwitansi BCA HO yang belum dibagi ke kantong
  var sudah = {}; C.bg.forEach(function (g) { if (mxLiveTeks_(g.Status) === 'Aktif') mxBbJson_(g.Kwitansi, []).forEach(function (x) { sudah[String(x)] = 1; }); });
  E.belumDibagi = C.kwiAktif.filter(function (k) {
    var t = mxBbTgl_(k.TanggalBayar); return t && t >= mulai && mxLiveTeks_(k.Metode) !== 'Tunai' && mxBbRek_(k.Rekening, 'Belum dibagi').a === '1-101' && !sudah[mxLiveTeks_(k.ID)];
  }).map(function (k) { var p = mxAkar_(km, mxLiveTeks_(k.Project_ID)); return { id: mxLiveTeks_(k.ID), no: mxLiveTeks_(k.NoKwitansi), t: mxBbTgl_(k.TanggalBayar), n: mxNum_(k.Jumlah), p: p }; });
  if (E.belumDibagi.length) mxBbPeringatan_(E, E.belumDibagi.length + ' kwitansi BCA HO belum dibagi ke kantong');
  if (!Object.keys(mxBbPersen_(C.set)).length) mxBbPeringatan_(E, 'Persentase pembagian kantong belum diatur Owner');
  var bukanKontrak = E.dasar.filter(function (x) { return x.dari && x.dari !== 'kontrak' && (x.diakui || x.awal); }).length;
  if (bukanKontrak) mxBbPeringatan_(E, bukanKontrak + ' proyek belum punya nilai kontrak: pendapatan memakai nilai dari RAB / paket / invoice');
  E.peringatan = Object.keys(E._pr).map(function (t) { return { teks: t, n: E._pr[t] }; });
  delete E._pr;
  return E;
}
// Saldo satu akun (dan kantong) sampai tanggal tertentu — untuk cek saat menyimpan
function mxBbSaldoPada_(tgl, akun, kantong) {
  var E = mxBbBangun_({ tanpaPendapatan: true }), s = 0;
  E.entri.forEach(function (e) { if (e.t > tgl) return; e.l.forEach(function (x) { if (x.a === akun && (!kantong || x.kt === kantong)) s += x.d - x.k; }); });
  return s;
}
function mxBbNama_(C, ids) {
  var km = C.X.km, o = { proyek: {}, orang: {}, pemasok: {} };
  Object.keys(ids.p).forEach(function (id) { var p = km.ada[id]; o.proyek[id] = p ? { n: mxLiveTeks_(p.NamaProyek), k: mxLiveTeks_(p.KodeProyek), s: mxLiveTeks_(p.StatusProyek) || 'Aktif' } : { n: '(proyek ' + id + ')', k: '', s: '' }; });
  C.users.forEach(function (x) { var id = mxLiveTeks_(x.ID); if (ids.h[id]) o.orang[id] = mxLiveTeks_(x.Nama); });
  C.pm.forEach(function (x) { var id = mxLiveTeks_(x.ID); if (ids.v[id]) o.pemasok[id] = mxLiveTeks_(x.Nama); });
  return o;
}
// Pilihan untuk formulir Finance: proyek induk, pemegang petty cash / user aktif, pemasok aktif
function mxBbPilihan_(C) {
  var km = C.X.km, proyek = [];
  Object.keys(km.ada).forEach(function (id) { if (km.induk[id] !== id) return; var p = km.ada[id]; proyek.push({ id: id, n: mxLiveTeks_(p.NamaProyek), k: mxLiveTeks_(p.KodeProyek), s: mxLiveTeks_(p.StatusProyek) || 'Aktif' }); });
  proyek.sort(function (a, b) { return a.n.localeCompare(b.n); });
  return {
    proyek: proyek,
    orang: C.users.filter(function (x) { return String(x.Aktif).toUpperCase() === 'TRUE'; }).map(function (x) { return { id: mxLiveTeks_(x.ID), n: mxLiveTeks_(x.Nama) }; }),
    pemasok: C.pm.filter(function (x) { return String(x.Aktif).toUpperCase() !== 'FALSE'; }).map(function (x) { return { id: mxLiveTeks_(x.ID), n: mxLiveTeks_(x.Nama), j: mxLiveTeks_(x.Jenis) }; })
  };
}
function mxBbKumpulId_(ids, x) { if (x.p) ids.p[x.p] = 1; if (x.h) ids.h[x.h] = 1; if (x.v) ids.v[x.v] = 1; }

// ── Baca: jurnal periode + saldo pembuka (laporan dihitung di halaman, moona-buku.js) ──
function getBukuBesar(params, u) {
  params = params || {};
  var E = mxBbBangun_(), C = E.C, A = C.A, hari = C.hariIni;
  var dari = mxIsoDate_(params.dari) || (hari.slice(0, 8) + '01'), sampai = mxIsoDate_(params.sampai) || hari;
  if (sampai < dari) sampai = dari;
  var dim = function (a, x) {
    if (a === '1-101') return { kt: x.kt || 'Kas HO' };
    if (MX_BB_DIM_P.indexOf(a) >= 0) return { p: x.p || '' };
    if (a === '1-120') return { h: x.h || '' };
    if (MX_BB_DIM_V.indexOf(a) >= 0) return { v: x.v || '' };
    return {};
  };
  var awal = {}, thn = dari.slice(0, 4), ids = { p: {}, h: {}, v: {} };
  E.entri.forEach(function (e) {
    if (e.t >= dari) return;
    var lalu = e.t.slice(0, 4) < thn;
    e.l.forEach(function (x) {
      var a = x.a, pl = mxBbLabaRugi_(A, a);
      if (pl && lalu) { a = '3-301'; pl = false; }      // laba rugi tahun lalu → laba ditahan
      var dm = pl ? {} : dim(a, x), key = [a, dm.kt || '', dm.p || '', dm.h || '', dm.v || ''].join('|');
      var o = awal[key] || (awal[key] = { a: a, kt: dm.kt || '', p: dm.p || '', h: dm.h || '', v: dm.v || '', s: 0 });
      o.s += x.d - x.k;
    });
  });
  var awalList = Object.keys(awal).map(function (k) { return awal[k]; }).filter(function (x) { return Math.round(x.s) !== 0; });
  awalList.forEach(function (x) { mxBbKumpulId_(ids, x); });
  var entri = E.entri.filter(function (e) { return e.t >= dari && e.t <= sampai; });
  entri.forEach(function (e) { e.l.forEach(function (x) { mxBbKumpulId_(ids, x); }); });
  E.belumDibagi.forEach(function (x) { ids.p[x.p] = 1; });
  E.dasar.forEach(function (x) { ids.p[x.p] = 1; });
  var keu = String(u.role) === 'Owner' || String(u.role) === 'Finance';
  var baris = function (rows, kolom) { return rows.map(function (r) { var o = {}; kolom.forEach(function (k) { var v = r[k]; o[k] = v instanceof Date ? mxTglIso_(v) : typeof v === 'number' ? v : mxLiveTeks_(v); }); return o; }).reverse(); };
  var ju = baris(C.ju, MX_JU_HEAD); ju.forEach(function (j) { j.Baris = mxBbJson_(j.Baris, []); j.Baris.forEach(function (x) { mxBbKumpulId_(ids, x); }); });
  return response({ status: 'ok', data: {
    mulai: E.mulai, per: E.per, hariIni: hari, dari: dari, sampai: sampai,
    akun: A.list, kantong: MX_BB_KANTONG, tujuanBagi: MX_BB_TUJUAN, rekening: MX_BB_REKENING, jenisJurnal: MX_BB_JENIS_JU,
    awal: awalList, entri: entri, peringatan: E.peringatan, saldoAwal: E.saldoAwal, dasar: E.dasar,
    kelola: { persen: mxBbPersen_(C.set), belumDibagi: E.belumDibagi, pembagian: baris(C.bg, MX_BG_HEAD), pindah: baris(C.pd, MX_PD_HEAD), jurnal: ju },
    nama: mxBbNama_(C, ids), pilihan: keu ? mxBbPilihan_(C) : null, saya: { tulis: keu, kunci: mxBbBolehKunci_(u), owner: String(u.role) === 'Owner' }
  } });
}

// ── Pembagian kantong per termin (Finance) ──
function simpanPembagianKantong(data) {
  var u = data.actor, mulai = mxBbMulai_(mxSetelan_()), tgl = mxIsoDate_(data.tanggal), rinc = {}, tot = 0, salah = '';
  if (!tgl) return mxGagal_('Isi tanggal pembagian');
  if (tgl < mulai) return mxGagal_('Tanggal sebelum buku dimulai (' + mulai + ')');
  if (tgl > mxToday_()) return mxGagal_('Tanggal tidak boleh setelah hari ini');
  MX_BB_TUJUAN.forEach(function (k) { var n = Math.round(mxNum_((data.rincian || {})[k])); if (n < 0) salah = 'Nominal ' + k + ' tidak boleh minus'; if (n > 0) { rinc[k] = n; tot += n; } });
  if (salah) return mxGagal_(salah);
  if (!(tot > 0)) return mxGagal_('Isi nominal minimal satu kantong');
  var ids = (Array.isArray(data.kwitansi) ? data.kwitansi : []).map(String).filter(Boolean).slice(0, 60);
  return mxRpKunci_(function () {
    var tb = mxTabel_(mxSheet_('PembagianKantong', MX_BG_HEAD)), sudah = {};
    tb.rows.forEach(function (g) { if (mxLiveTeks_(g.Status) === 'Aktif') mxBbJson_(g.Kwitansi, []).forEach(function (x) { sudah[String(x)] = mxLiveTeks_(g.NoBagi); }); });
    if (ids.length) {
      var kwi = mxRpTabel_('Kwitansi', MX_KWI_HEAD).rows, jml = 0;
      for (var i = 0; i < ids.length; i++) {
        var k = kwi.filter(function (x) { return mxLiveTeks_(x.ID) === ids[i]; })[0], no = k ? mxLiveTeks_(k.NoKwitansi) : '';
        if (!k || mxLiveTeks_(k.Status || 'Aktif') === 'Batal') return mxGagal_('Kwitansi tidak ditemukan atau sudah batal. Muat ulang halaman.');
        if (sudah[ids[i]]) return mxGagal_('Kwitansi ' + no + ' sudah dibagi di ' + sudah[ids[i]]);
        if (mxLiveTeks_(k.Metode) === 'Tunai' || mxBbRek_(k.Rekening, 'Belum dibagi').a !== '1-101') return mxGagal_('Kwitansi ' + no + ' bukan uang masuk BCA HO');
        var tk = mxBbTgl_(k.TanggalBayar);
        if (tk < mulai) return mxGagal_('Kwitansi ' + no + ' sebelum buku dimulai: sudah masuk saldo awal');
        if (tk > tgl) return mxGagal_('Tanggal pembagian sebelum uang kwitansi ' + no + ' masuk (' + tk + ')');
        jml += mxNum_(k.Jumlah);
      }
      if (Math.round(jml) !== tot) return mxGagal_('Total pembagian ' + mxRpTeks_(tot) + ' harus sama dengan uang kwitansi terpilih ' + mxRpTeks_(jml));
    } else {
      var s = mxBbSaldoPada_(tgl, '1-101', 'Belum dibagi');
      if (tot > s + 0.5) return mxGagal_('Saldo kantong Belum dibagi per ' + tgl + ' tinggal ' + mxRpTeks_(Math.max(0, s)));
    }
    var id = mxRpId_('BG'), no2 = mxPbNomor_(tb.rows, 'NoBagi', 'BG');
    mxTambah_(tb, { ID: id, NoBagi: no2, Tanggal: tgl, Kwitansi: JSON.stringify(ids), Total: tot, Rincian: JSON.stringify(rinc), Catatan: String(data.catatan || '').trim().slice(0, 300),
      Status: 'Aktif', DibuatOleh: String(u.nama || ''), DibuatOleh_ID: String(u.id), DibuatPada: crmSekarang_() });
    MX_LOG_RINGKAS = no2 + ' · ' + mxRpTeks_(tot) + ' · ' + Object.keys(rinc).map(function (k) { return k + ' ' + mxRpTeks_(rinc[k]); }).join(', ');
    data.id = id; return response({ status: 'ok', id: id, noBagi: no2 });
  });
}
function mxBbBatal_(nama, head, kolomNo, data) {
  var u = data.actor, alasan = String(data.alasan || '').trim().slice(0, 300);
  if (alasan.length < 3) return mxGagal_('Tulis alasan pembatalan');
  return mxRpKunci_(function () {
    var tb = mxTabel_(mxSheet_(nama, head)), r = mxCari_(tb, data.id);
    if (!r) return mxGagal_('Catatan tidak ditemukan. Muat ulang halaman.');
    if (mxLiveTeks_(r.Status) !== 'Aktif') return mxGagal_('Sudah dibatalkan');
    var mulai = mxBbMulai_(mxSetelan_());
    if (mxBbTgl_(r.Tanggal) < mulai) return mxGagal_('Sebelum buku dimulai, tidak bisa diubah');
    mxTulis_(tb, r, { Status: 'Batal', AlasanBatal: alasan, DibatalkanOleh: String(u.nama || ''), DibatalkanPada: crmSekarang_() });
    MX_LOG_RINGKAS = mxLiveTeks_(r[kolomNo]) + ' dibatalkan · ' + alasan;
    return response({ status: 'ok' });
  });
}
function batalPembagianKantong(data) { return mxBbBatal_('PembagianKantong', MX_BG_HEAD, 'NoBagi', data); }

// ── Pindah dana antar rekening / kantong (Finance) ──
function simpanPindahDana(data) {
  var u = data.actor, mulai = mxBbMulai_(mxSetelan_()), tgl = mxIsoDate_(data.tanggal), n = Math.round(mxNum_(data.nominal));
  var dari = String(data.dari || ''), ke = String(data.ke || ''), dk = String(data.dariKantong || ''), kk = String(data.keKantong || ''), ket = String(data.keterangan || '').trim().slice(0, 300);
  if (!tgl) return mxGagal_('Isi tanggal');
  if (tgl < mulai) return mxGagal_('Tanggal sebelum buku dimulai (' + mulai + ')');
  if (tgl > mxToday_()) return mxGagal_('Tanggal tidak boleh setelah hari ini');
  if (MX_BB_REKENING.indexOf(dari) < 0 || MX_BB_REKENING.indexOf(ke) < 0) return mxGagal_('Pilih rekening asal dan tujuan');
  if (dari === 'BCA HO' && MX_BB_KANTONG.indexOf(dk) < 0) return mxGagal_('Pilih kantong asal di BCA HO');
  if (ke === 'BCA HO' && MX_BB_KANTONG.indexOf(kk) < 0) return mxGagal_('Pilih kantong tujuan di BCA HO');
  if (dari !== 'BCA HO') dk = ''; if (ke !== 'BCA HO') kk = '';
  if (dari === ke && dk === kk) return mxGagal_('Asal dan tujuan sama');
  if (!(n > 0)) return mxGagal_('Nominal harus lebih dari 0');
  if (ket.length < 3) return mxGagal_('Tulis keterangan (untuk apa dananya dipindah)');
  var bukti = String(data.bukti || ''); if (bukti && !/^[\w-]{10,}$/.test(bukti)) bukti = '';
  return mxRpKunci_(function () {
    var tb = mxTabel_(mxSheet_('PindahDana', MX_PD_HEAD)), id = mxRpId_('PD'), no = mxPbNomor_(tb.rows, 'NoPD', 'PD');
    mxTambah_(tb, { ID: id, NoPD: no, Tanggal: tgl, Dari: dari, DariKantong: dk, Ke: ke, KeKantong: kk, Nominal: n, Keterangan: ket, Bukti: bukti, Status: 'Aktif',
      DibuatOleh: String(u.nama || ''), DibuatOleh_ID: String(u.id), DibuatPada: crmSekarang_() });
    MX_LOG_RINGKAS = no + ' · ' + dari + (dk ? ' ' + dk : '') + ' → ' + ke + (kk ? ' ' + kk : '') + ' · ' + mxRpTeks_(n);
    data.id = id; return response({ status: 'ok', id: id, noPD: no });
  });
}
function batalPindahDana(data) { return mxBbBatal_('PindahDana', MX_PD_HEAD, 'NoPD', data); }

// ── Jurnal umum / penyesuaian (Finance, wajib alasan) ──
function simpanJurnal(data) {
  var u = data.actor, mulai = mxBbMulai_(mxSetelan_()), tgl = mxIsoDate_(data.tanggal), A = mxBbAkun_(), km = mxIndukMapSheet_();
  var jenis = MX_BB_JENIS_JU.indexOf(String(data.jenis)) >= 0 ? String(data.jenis) : 'Penyesuaian';
  var ket = String(data.keterangan || '').trim().slice(0, 200), alasan = String(data.alasan || '').trim().slice(0, 400);
  if (!tgl) return mxGagal_('Isi tanggal jurnal');
  if (tgl < mulai) return mxGagal_('Tanggal sebelum buku dimulai (' + mulai + '): ubah lewat saldo awal');
  if (tgl > mxToday_()) return mxGagal_('Tanggal tidak boleh setelah hari ini');
  if (ket.length < 3) return mxGagal_('Tulis keterangan jurnal');
  if (alasan.length < 5) return mxGagal_('Tulis alasan jurnal (wajib untuk jurnal manual)');
  var l = [], d = 0, k = 0, src = Array.isArray(data.baris) ? data.baris.slice(0, 30) : [];
  for (var i = 0; i < src.length; i++) {
    var b = src[i] || {}, a = String(b.akun || ''), dd = Math.round(mxNum_(b.debit)), kk = Math.round(mxNum_(b.kredit)), no = 'Baris ' + (i + 1) + ': ';
    if (!a && !dd && !kk) continue;
    if (!A.peta[a]) return mxGagal_(no + 'pilih akun');
    if (dd < 0 || kk < 0) return mxGagal_(no + 'nominal tidak boleh minus');
    if (dd && kk) return mxGagal_(no + 'isi debit atau kredit saja');
    if (!dd && !kk) return mxGagal_(no + 'isi nominal');
    var x = { a: a, d: dd, k: kk };
    if (a === '1-101') { if (MX_BB_KANTONG.indexOf(String(b.kantong)) < 0) return mxGagal_(no + 'pilih kantong BCA HO'); x.kt = String(b.kantong); }
    var p = String(b.proyek || '');
    if (MX_BB_DIM_P.indexOf(a) >= 0 && !p) return mxGagal_(no + 'pilih proyek');
    if (p) { if (!km.ada[p]) return mxGagal_(no + 'proyek tidak ditemukan'); x.p = mxAkar_(km, p); }
    if (a === '1-120') { if (!String(b.pemegang || '')) return mxGagal_(no + 'pilih pemegang petty cash'); x.h = String(b.pemegang); }
    if (b.pemasok && MX_BB_DIM_V.indexOf(a) >= 0) x.v = String(b.pemasok);
    l.push(x); d += dd; k += kk;
  }
  if (l.length < 2) return mxGagal_('Isi minimal dua baris (debit dan kredit)');
  if (d !== k) return mxGagal_('Debit ' + mxRpTeks_(d) + ' dan kredit ' + mxRpTeks_(k) + ' belum sama');
  var bukti = String(data.bukti || ''); if (bukti && !/^[\w-]{10,}$/.test(bukti)) bukti = '';
  return mxRpKunci_(function () {
    var tb = mxTabel_(mxSheet_('JurnalUmum', MX_JU_HEAD)), id = mxRpId_('JU'), no = mxPbNomor_(tb.rows, 'NoJurnal', 'JU');
    mxTambah_(tb, { ID: id, NoJurnal: no, Tanggal: tgl, Jenis: jenis, Keterangan: ket, Alasan: alasan, Baris: JSON.stringify(l), Total: d, Bukti: bukti, Status: 'Aktif',
      DibuatOleh: String(u.nama || ''), DibuatOleh_ID: String(u.id), DibuatPada: crmSekarang_() });
    MX_LOG_RINGKAS = no + ' · ' + jenis + ' · ' + mxRpTeks_(d) + ' · ' + alasan;
    data.id = id; return response({ status: 'ok', id: id, noJurnal: no });
  });
}
function batalJurnal(data) { return mxBbBatal_('JurnalUmum', MX_JU_HEAD, 'NoJurnal', data); }

// ── Saldo awal per hari sebelum buku dimulai ──
function getSaldoAwal(params, u) {
  var C = mxBbData_(); C.M = mxBbModelPendapatan_(C.X, mxBbTagih_(C));
  var bersih = function (r) { return { ID: mxLiveTeks_(r.ID), Kelompok: mxLiveTeks_(r.Kelompok) || mxBbSaKelompok_(mxLiveTeks_(r.Akun)), Akun: mxLiveTeks_(r.Akun), Kantong: mxLiveTeks_(r.Kantong), Project_ID: mxLiveTeks_(r.Project_ID), Pemegang_ID: mxLiveTeks_(r.Pemegang_ID), Pemasok_ID: mxLiveTeks_(r.Pemasok_ID), Debit: Math.round(mxNum_(r.Debit)), Kredit: Math.round(mxNum_(r.Kredit)), Ditagih: String(r.Ditagih) === '' ? '' : Math.round(mxNum_(r.Ditagih)), Keterangan: mxLiveTeks_(r.Keterangan), Sumber: mxLiveTeks_(r.Sumber), Diubah: mxLiveTeks_(r.Diubah), DiubahOleh: mxLiveTeks_(r.DiubahOleh) }; };
  var rows = mxBbSaRows_(C).map(bersih), oto = mxBbSaOtomatis_(C), simpan = {}, beda = [], ids = { p: {}, h: {}, v: {} };
  rows.forEach(function (r) { simpan[mxBbSaKunciBaris_(r)] = r; mxBbKumpulId_(ids, { p: r.Project_ID, h: r.Pemegang_ID, v: r.Pemasok_ID }); });
  var ada = {};
  oto.forEach(function (o) {
    var key = mxBbSaKunciBaris_(o), s = simpan[key], n = o.Debit - o.Kredit; ada[key] = 1;
    mxBbKumpulId_(ids, { p: o.Project_ID, h: o.Pemegang_ID, v: o.Pemasok_ID });
    if (!rows.length) return;
    if (!s) beda.push({ kunci: key, akun: o.Akun, p: o.Project_ID, h: o.Pemegang_ID, v: o.Pemasok_ID, sekarang: n, tersimpan: null });
    else if (s.Sumber === 'Otomatis' && Math.round(s.Debit - s.Kredit) !== Math.round(n)) beda.push({ kunci: key, akun: o.Akun, p: o.Project_ID, h: o.Pemegang_ID, v: o.Pemasok_ID, sekarang: n, tersimpan: s.Debit - s.Kredit });
  });
  rows.forEach(function (r) { var key = mxBbSaKunciBaris_(r); if (r.Sumber === 'Otomatis' && !ada[key] && (r.Debit || r.Kredit)) beda.push({ kunci: key, akun: r.Akun, p: r.Project_ID, h: r.Pemegang_ID, v: r.Pemasok_ID, sekarang: 0, tersimpan: r.Debit - r.Kredit }); });
  var d = 0, k = 0; rows.forEach(function (r) { d += r.Debit; k += r.Kredit; });
  var keu = String(u.role) === 'Owner' || String(u.role) === 'Finance';
  return response({ status: 'ok', data: {
    mulai: C.mulai, per: C.per, hariIni: C.hariIni, kunci: mxBbKunci_(C.set, C.per), baris: rows, otomatis: oto, beda: beda,
    jumlah: { debit: d, kredit: k, penyeimbang: d - k }, akun: C.A.list, kantong: MX_BB_KANTONG, kelompok: MX_SA_KELOMPOK,
    nama: mxBbNama_(C, ids), pilihan: keu ? mxBbPilihan_(C) : null, saya: { tulis: keu, kunci: mxBbBolehKunci_(u), owner: String(u.role) === 'Owner' }
  } });
}
function mxBbSaTabel_() { return mxTabel_(mxSheet_('SaldoAwal', MX_SA_HEAD)); }
function mxBbSaCekKunci_() {
  var set = mxSetelan_(), mulai = mxBbMulai_(set), per = mxRpTambahHari_(mulai, -1), k = mxBbKunci_(set, per);
  return { per: per, mulai: mulai, kunci: k, pesan: k ? 'Saldo awal per ' + per + ' sudah dikunci ' + (k.oleh || '') + '. Minta Owner membuka kuncinya dulu.' : '' };
}
// Tulis ulang semua baris tabel saldo awal (baris di luar tabel dihapus sekaligus)
function mxBbSaTulis_(tb, rows) {
  var sh = tb.sh, w = tb.h.length, lama = Math.max(0, sh.getLastRow() - 1);
  if (rows.length) sh.getRange(2, 1, rows.length, w).setValues(rows.map(function (r) { return tb.h.map(function (k) { return mxSel_(r[k] === undefined || r[k] === null ? '' : r[k]); }); }));
  if (lama > rows.length) sh.deleteRows(rows.length + 2, lama - rows.length);
}
// Hitung baris otomatis saldo awal (baris isian & yang sudah diubah Finance dipertahankan). Panggil di dalam kunci.
function mxBbSaHitung_(u) {
  var C = mxBbData_(); C.M = mxBbModelPendapatan_(C.X, mxBbTagih_(C));
  var tb = mxBbSaTabel_(), now = crmSekarang_(), lain = [], tetap = [], manual = {};
  tb.rows.forEach(function (r) {
    if (mxBbTgl_(r.Per) !== C.per) { lain.push(r); return; }
    if (mxLiveTeks_(r.Sumber) === 'Otomatis') return;      // diganti hitungan baru
    tetap.push(r); manual[mxBbSaKunciBaris_(r)] = 1;
  });
  var baru = mxBbSaOtomatis_(C).filter(function (o) { return !manual[mxBbSaKunciBaris_(o)]; }).map(function (o, i) {
    o.ID = 'SA-' + nowId() + '-' + i; o.Per = C.per; o.Diubah = now; o.DiubahOleh = String((u || {}).nama || ''); return o;
  });
  mxBbSaTulis_(tb, lain.concat(tetap, baru));
  return { per: C.per, otomatis: baru.length, isian: tetap.length };
}
function hitungSaldoAwal(data) {
  var u = data.actor, ck = mxBbSaCekKunci_(); if (ck.kunci) return mxGagal_(ck.pesan);
  return mxRpKunci_(function () {
    var h = mxBbSaHitung_(u);
    MX_LOG_RINGKAS = 'Saldo awal per ' + h.per + ' dihitung · ' + h.otomatis + ' baris otomatis, ' + h.isian + ' baris isian tetap';
    return response({ status: 'ok', otomatis: h.otomatis, isian: h.isian });
  });
}
// Isian pertama sebelum dihitung → hitung otomatis dulu, supaya saldo awal tidak hanya berisi isian
function mxBbSaPastikan_(u, per) {
  var ada = mxBbSaTabel_().rows.some(function (r) { return mxBbTgl_(r.Per) === per; });
  if (!ada) mxBbSaHitung_(u);
}
function simpanSaldoAwal(data) {
  var u = data.actor, ck = mxBbSaCekKunci_(); if (ck.kunci) return mxGagal_(ck.pesan);
  var A = mxBbAkun_(), km = mxIndukMapSheet_(), now = crmSekarang_(), oleh = String(u.nama || '');
  // a) Kas & bank per 31 Des sekaligus: [{akun, kantong, nominal}] (nominal 0 = hapus baris)
  if (Array.isArray(data.kas)) {
    var kas = [];
    for (var i = 0; i < data.kas.length && i < 20; i++) {
      var x = data.kas[i] || {}, a = String(x.akun || ''), kt = a === '1-101' ? String(x.kantong || '') : '', n = Math.round(mxNum_(x.nominal));
      if (['1-101', '1-102', '1-109'].indexOf(a) < 0) return mxGagal_('Akun kas tidak dikenal');
      if (a === '1-101' && MX_BB_KANTONG.indexOf(kt) < 0) return mxGagal_('Pilih kantong BCA HO');
      if (n < 0) return mxGagal_('Saldo kas tidak boleh minus');
      kas.push({ a: a, kt: kt, n: n });
    }
    return mxRpKunci_(function () {
      mxBbSaPastikan_(u, ck.per);
      var tb = mxBbSaTabel_(), hapus = [];
      kas.forEach(function (x) {
        var key = [x.a, x.kt, '', '', ''].join('|'), r = tb.rows.filter(function (y) { return mxBbTgl_(y.Per) === ck.per && mxBbSaKunciBaris_(y) === key; })[0];
        if (r && !x.n) { hapus.push(r._row); return; }
        if (!x.n) return;
        var isi = { Debit: x.n, Kredit: 0, Sumber: 'Isian', Diubah: now, DiubahOleh: oleh, Keterangan: 'Saldo rekening koran / kas fisik per ' + ck.per };
        if (r) mxTulis_(tb, r, isi);
        else { isi.ID = mxRpId_('SA'); isi.Per = ck.per; isi.Kelompok = 'Kas & bank'; isi.Akun = x.a; isi.Kantong = x.kt; mxTambah_(tb, isi); }
      });
      hapus.sort(function (a, b) { return b - a; }).forEach(function (row) { tb.sh.deleteRow(row); });
      MX_LOG_RINGKAS = 'Saldo awal kas & bank per ' + ck.per + ' · ' + kas.map(function (x) { return (x.kt || (x.a === '1-102' ? 'BCA Operasional' : 'Kas tunai')) + ' ' + mxRpTeks_(x.n); }).join(', ');
      return response({ status: 'ok' });
    });
  }
  // b) Satu baris
  var akun = String(data.akun || ''), d = Math.round(mxNum_(data.debit)), k = Math.round(mxNum_(data.kredit));
  if (!A.peta[akun]) return mxGagal_('Pilih akun');
  if (mxBbLabaRugi_(A, akun)) return mxGagal_('Saldo awal hanya untuk akun neraca (harta, kewajiban, modal)');
  if (d < 0 || k < 0) return mxGagal_('Nominal tidak boleh minus');
  if (d && k) return mxGagal_('Isi debit atau kredit saja');
  var kt = akun === '1-101' ? String(data.kantong || '') : '', p = String(data.proyek || ''), h = akun === '1-120' ? String(data.pemegang || '') : '', v = MX_BB_DIM_V.indexOf(akun) >= 0 ? String(data.pemasok || '') : '';
  if (akun === '1-101' && MX_BB_KANTONG.indexOf(kt) < 0) return mxGagal_('Pilih kantong BCA HO');
  if (MX_BB_DIM_P.indexOf(akun) >= 0 && !p) return mxGagal_('Pilih proyek');
  if (p) { if (!km.ada[p]) return mxGagal_('Proyek tidak ditemukan'); p = mxAkar_(km, p); }
  if (akun === '1-120' && !h) return mxGagal_('Pilih pemegang petty cash');
  var ket = String(data.keterangan || '').trim().slice(0, 300);
  if (ket.length < 3) return mxGagal_('Tulis keterangan / sumber angkanya');
  return mxRpKunci_(function () {
    if (!data.id) mxBbSaPastikan_(u, ck.per);
    var tb = mxBbSaTabel_(), r = data.id ? mxCari_(tb, data.id) : null;
    if (data.id && (!r || mxBbTgl_(r.Per) !== ck.per)) return mxGagal_('Baris saldo awal tidak ditemukan. Muat ulang halaman.');
    var isi = { Kelompok: mxBbSaKelompok_(akun), Akun: akun, Kantong: kt, Project_ID: MX_BB_DIM_P.indexOf(akun) >= 0 ? p : '', Pemegang_ID: h, Pemasok_ID: v, Debit: d, Kredit: k, Keterangan: ket, Sumber: 'Isian', Diubah: now, DiubahOleh: oleh };
    // baris proyek yang diubah: dasar pendapatan ikut (ditagih tetap, uang muka / tagihan progres = isian)
    if (r && akun === '2-101' && mxLiveTeks_(r.Project_ID) === isi.Project_ID) isi.Ditagih = r.Ditagih;
    else if (akun === '2-101' && data.ditagih !== undefined && String(data.ditagih) !== '') isi.Ditagih = Math.round(mxNum_(data.ditagih));
    else isi.Ditagih = '';
    if (r) mxTulis_(tb, r, isi); else { isi.ID = mxRpId_('SA'); isi.Per = ck.per; mxTambah_(tb, isi); }
    MX_LOG_RINGKAS = 'Saldo awal ' + akun + ' ' + ((A.peta[akun] || {}).nama || '') + ' · ' + (d ? 'debit ' + mxRpTeks_(d) : 'kredit ' + mxRpTeks_(k)) + ' · ' + ket;
    data.id = r ? mxLiveTeks_(r.ID) : isi.ID; return response({ status: 'ok', id: data.id });
  });
}
function hapusSaldoAwal(data) {
  var u = data.actor, ck = mxBbSaCekKunci_(); if (ck.kunci) return mxGagal_(ck.pesan);
  return mxRpKunci_(function () {
    var tb = mxBbSaTabel_(), r = mxCari_(tb, data.id);
    if (!r || mxBbTgl_(r.Per) !== ck.per) return mxGagal_('Baris saldo awal tidak ditemukan. Muat ulang halaman.');
    // baris otomatis tidak dihapus (akan muncul lagi saat dihitung ulang), tapi dinolkan sebagai isian
    if (mxLiveTeks_(r.Sumber) === 'Otomatis') mxTulis_(tb, r, { Debit: 0, Kredit: 0, Sumber: 'Isian', Keterangan: ('Dinolkan Finance · ' + mxLiveTeks_(r.Keterangan)).slice(0, 300), Diubah: crmSekarang_(), DiubahOleh: String(u.nama || '') });
    else tb.sh.deleteRow(r._row);
    MX_LOG_RINGKAS = 'Hapus saldo awal ' + mxLiveTeks_(r.Akun) + ' · ' + mxRpTeks_(mxNum_(r.Debit) || mxNum_(r.Kredit));
    return response({ status: 'ok' });
  });
}
function kunciSaldoAwal(data) {
  var u = data.actor; if (!mxBbBolehKunci_(u)) return mxGagal_('Saldo awal dikunci manager finance atau Owner');
  var ck = mxBbSaCekKunci_(); if (ck.kunci) return mxGagal_('Saldo awal per ' + ck.per + ' sudah dikunci');
  return mxRpKunci_(function () {
    var tb = mxBbSaTabel_(), rows = tb.rows.filter(function (r) { return mxBbTgl_(r.Per) === ck.per; });
    if (!rows.length) return mxGagal_('Hitung dan isi saldo awal dulu sebelum dikunci');
    if (!rows.some(function (r) { return /^1-10[129]$/.test(mxLiveTeks_(r.Akun)) && (mxNum_(r.Debit) || mxNum_(r.Kredit)); })) return mxGagal_('Isi saldo kas & bank per ' + ck.per + ' dulu');
    var k = mxBbJson_(mxSetelan_().saldo_awal_kunci, {}); if (!k || typeof k !== 'object') k = {};
    k[ck.per] = { oleh: String(u.nama || ''), pada: crmSekarang_() };
    mxSetelSimpan_({ saldo_awal_kunci: JSON.stringify(k) }, u.nama);
    MX_LOG_RINGKAS = 'Saldo awal per ' + ck.per + ' dikunci';
    return response({ status: 'ok' });
  });
}
function bukaKunciSaldoAwal(data) {
  var u = data.actor, alasan = String(data.alasan || '').trim().slice(0, 300);
  if (alasan.length < 5) return mxGagal_('Tulis alasan membuka kunci');
  var ck = mxBbSaCekKunci_(); if (!ck.kunci) return mxGagal_('Saldo awal belum dikunci');
  var k = mxBbJson_(mxSetelan_().saldo_awal_kunci, {}); delete k[ck.per];
  mxSetelSimpan_({ saldo_awal_kunci: JSON.stringify(k) }, u.nama);
  MX_LOG_RINGKAS = 'Kunci saldo awal per ' + ck.per + ' dibuka · ' + alasan;
  return response({ status: 'ok' });
}
function simpanMulaiBuku(data) {
  var u = data.actor; if (!mxBbBolehKunci_(u)) return mxGagal_('Tanggal mulai buku diubah manager finance atau Owner');
  var t = mxIsoDate_(data.mulai); if (!t) return mxGagal_('Isi tanggal mulai buku');
  if (t < '2026-01-01' || t > '2027-12-31') return mxGagal_('Tanggal mulai buku di luar jangkauan');
  var ck = mxBbSaCekKunci_(); if (ck.kunci) return mxGagal_(ck.pesan);
  mxSetelSimpan_({ bb_mulai: t }, u.nama);
  MX_LOG_RINGKAS = 'Buku dimulai ' + t + ' (sebelumnya ' + ck.mulai + ')';
  return response({ status: 'ok', mulai: t });
}
function simpanPersenKantong(data) {
  var src = data.persen || {}, o = {}, tot = 0, salah = '';
  MX_BB_TUJUAN.forEach(function (k) {
    var n = Number(String(src[k] == null ? '' : src[k]).replace(',', '.')) || 0;
    if (n < 0 || n > 100) salah = 'Persentase ' + k + ' harus 0–100'; n = Math.round(n * 100) / 100;
    if (n > 0) { o[k] = n; tot += n; }
  });
  if (salah) return mxGagal_(salah);
  if (tot && Math.abs(tot - 100) > 0.001) return mxGagal_('Jumlah persentase harus 100% (sekarang ' + (Math.round(tot * 100) / 100) + '%)');
  mxSetelSimpan_({ kantong_persen: JSON.stringify(o) }, (data.actor || {}).nama);
  MX_LOG_RINGKAS = 'Persentase kantong · ' + Object.keys(o).map(function (k) { return k + ' ' + o[k] + '%'; }).join(', ');
  return response({ status: 'ok', persen: o });
}

// ── Catat pengeluaran & opex manual sejak buku dimulai (P0 launch): hanya Finance/Owner, wajib alasan & rekening ──
function mxBbCekManual_(data, tglBaru, tglLama) {
  var mulai = mxBbMulai_(mxSetelan_());
  if (!((tglBaru && tglBaru >= mulai) || (tglLama && tglLama >= mulai))) return '';
  var role = String((data.actor || {}).role);
  if (role !== 'Owner' && role !== 'Finance') return 'Mulai ' + mulai + ' biaya dicatat lewat Pembelian (PR-PO) atau petty cash. Catatan manual hanya untuk koreksi oleh Finance.';
  if (String(data.alasan || '').trim().length < 5) return 'Tulis alasan koreksi (catatan manual mulai ' + mulai + ' wajib beralasan)';
  if (MX_BB_REKENING.indexOf(String(data.rekening || '')) < 0) return 'Pilih rekening sumber uangnya';
  return '';
}
// Biaya yang mungkin sudah tercatat otomatis (faktur / petty cash / biaya kantor): nominal sama, ±7 hari
function mxBbMirip_(rows, cocok, n, tgl, kolomN, kolomT, kolomRef) {
  return rows.filter(function (r) {
    if (!/^(FK|KK|BK):/.test(mxLiveTeks_(r[kolomRef]))) return false;
    if (Math.round(mxNum_(r[kolomN])) !== Math.round(n) || !cocok(r)) return false;
    var t = mxBbTgl_(r[kolomT]); if (!t || !tgl) return false;
    return Math.abs(Date.parse(t) - Date.parse(tgl)) <= 7 * 864e5;
  }).map(function (r) { return { id: mxLiveTeks_(r.ID), tanggal: mxBbTgl_(r[kolomT]), nominal: mxNum_(r[kolomN]), ket: mxLiveTeks_(r.Keterangan).slice(0, 120), asal: /^FK:/.test(mxLiveTeks_(r[kolomRef])) ? 'Faktur' : /^KK:/.test(mxLiveTeks_(r[kolomRef])) ? 'Petty cash' : 'Biaya kantor' }; });
}
function mxBbDobel_(mirip) {
  return response({ status: 'error', code: 'DOBEL', mirip: mirip, message: 'Mungkin sudah tercatat otomatis: ' + mirip.map(function (m) { return m.asal + ' ' + m.tanggal + ' ' + mxRpTeks_(m.nominal) + (m.ket ? ' (' + m.ket + ')' : ''); }).join('; ') + '. Simpan lagi kalau memang berbeda.' });
}

// ════════════════════════════════════════════════════
// CETAK PR / PO & PENGINGAT HP — 19 Des 2026 (permintaan Adhim 18 Des 23.43)
// Cetak: halaman moona-v2-dokumen.html?jenis=pr|po&id=… (A4 berkop, sama dengan invoice & kwitansi). Siapa pun yang
// bisa membuka modul Pembelian boleh mencetak (sama dengan getPembelian). Upah tukang tetap tertutup bagi selain
// Manops / Finance / Owner. Rekening pemasok tidak pernah ikut tercetak.
// Pengingat HP: pemicu harian ±07.00 WIB, dipasang dari editor dengan mxPasangPengingat() (izin Adhim dulu).
//   Senin  : pemegang petty cash yang masih punya nota belum dikirim / ditolak → "kirim LPJ hari ini";
//            LPJ yang menunggu verifikasi → admin finance.
//   Harian : tagihan rutin aktif yang belum dibayar → H-3 dan hari H ke maker; terlambat 1, 3, 7 hari ke maker + perilis.
//   Tidak dobel: Ref notifikasi memuat tanggal / periode; Ref + penerima yang sama tidak dikirim dua kali.
// ════════════════════════════════════════════════════
(function () { MX_PERM.getDokumenPembelian = 'pembelian'; })();

function mxPbTeks_(v) { return v instanceof Date ? Utilities.formatDate(v, 'Asia/Jakarta', 'yyyy-MM-dd HH:mm') : mxLiveTeks_(v); }
function getDokumenPembelian(params, u) {
  var jenis = params.jenis === 'po' ? 'po' : 'pr', id = String(params.id || '');
  var r = id ? mxCari_(mxRpTabel_('Pembelian', MX_PB_HEAD), id) : null;
  if (!r) return mxGagal_('PR/PO tidak ditemukan');
  var keu = ['Owner', 'Finance'].indexOf(String(u.role)) >= 0, upah = mxLiveTeks_(r.Jenis) === 'Upah tukang';
  var tertutup = upah && !(keu || mxPbBolehUpah_(u));
  var items = mxKkJson_(mxLiveTeks_(r.Items)).map(function (x) {
    var h = x.harga === null || x.harga === undefined || x.harga === '' ? null : mxNum_(x.harga);
    return { nama: String(x.nama || ''), volume: mxNum_(x.volume), satuan: String(x.satuan || ''), harga: tertutup ? null : h };
  });
  var pb = {};
  ['ID', 'NoPR', 'NoPO', 'Jenis', 'Judul', 'Untuk', 'Akun', 'CalonAset', 'Status', 'BayarDulu', 'Catatan', 'DibuatOleh', 'DibuatPada', 'DiajukanPada',
    'AccOpsOleh', 'AccOpsPada', 'AccOwnerOleh', 'AccOwnerPada', 'DitolakOleh', 'AlasanTolak'].forEach(function (k) { pb[k] = mxPbTeks_(r[k]); });
  pb.Total = tertutup ? null : mxNum_(r.Total);
  pb.lampiran = mxKkJson_(mxLiveTeks_(r.Lampiran)).length;
  var pm = null, pmId = mxLiveTeks_(r.Pemasok_ID);
  if (pmId) { var x = mxCari_(mxRpTabel_('Pemasok', MX_PM_HEAD), pmId); if (x) pm = { nama: mxLiveTeks_(x.Nama), jenis: mxLiveTeks_(x.Jenis), kontak: mxLiveTeks_(x.Kontak) }; }
  var kantor = mxPbKantor_(r), proyek = null;
  if (!kantor && mxLiveTeks_(r.Project_ID)) {
    var p = mxCari_(mxRpTabel_('Projects', []), mxLiveTeks_(r.Project_ID));
    if (p) proyek = { id: mxLiveTeks_(p.ID), nama: mxLiveTeks_(p.NamaProyek), kode: mxLiveTeks_(p.KodeProyek), alamat: mxLiveTeks_(p.AlamatKlien) };
  }
  return response({ status: 'ok', data: { jenis: jenis, pb: pb, items: items, upahTertutup: tertutup, pemasok: pm, proyek: proyek, kantor: kantor,
    pengaturan: { kodeFile: mxSetelan_().kode_file || 'MG_KFI' } } });
}

// ── Pengingat HP harian ──
var MX_PEMICU_INGAT = 'mxPengingatHarian';
var MX_INGAT_TELAT = [1, 3, 7];   // pengingat tagihan terlambat: hari ke-1, ke-3, ke-7 setelah jatuh tempo
var MX_BLN_PENDEK = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
function mxTglPendek_(iso) { var p = String(iso).split('-'); return Number(p[2]) + ' ' + MX_BLN_PENDEK[Number(p[1]) - 1]; }
function mxSelisihHari_(dari, ke) { return Math.round((Date.parse(ke + 'T00:00:00Z') - Date.parse(dari + 'T00:00:00Z')) / 864e5); }
function mxBulanGeser_(bln, n) { var p = bln.split('-').map(Number), d = new Date(Date.UTC(p[0], p[1] - 1 + n, 1)); return d.toISOString().slice(0, 7); }
// Tanggal baris dibuat di hub, dari ID buatan mxRpId_ (AWALAN-<milidetik>-<acak>); '' kalau tidak terbaca
function mxIdTanggal_(id) { var m = String(id || '').match(/^[A-Z]+-(\d{12,14})-/); return m ? Utilities.formatDate(new Date(Number(m[1])), 'Asia/Jakarta', 'yyyy-MM-dd') : ''; }

// Daftar pengingat untuk tanggal "hari" (yyyy-MM-dd). kirim = false → hanya menghitung (tidak menulis apa pun).
function mxPengingat_(hari, kirim) {
  var users = mxUsersAktif_(), atur = mxPbAtur_(users), K = mxKkData_(), nm = {}, daftar = [];
  users.forEach(function (x) { nm[String(x.ID)] = mxLiveTeks_(x.Nama); });
  var tambah = function (ids, n) { var o = {}; (ids || []).forEach(function (id) { id = String(id); if (nm[id]) o[id] = 1; }); ids = Object.keys(o); if (ids.length) daftar.push({ ids: ids, n: n }); };
  var senin = new Date(hari + 'T00:00:00Z').getUTCDay() === 1;

  // 1) Senin: LPJ petty cash (keputusan Adhim 17 Des 10.32: LPJ tiap Senin)
  if (senin) {
    atur.pemegang.forEach(function (p) {
      var n = 0, tot = 0, tolak = 0;
      K.kn.rows.forEach(function (x) {
        if (mxLiveTeks_(x.User_ID) !== p.id) return; var st = mxLiveTeks_(x.Status);
        if (st === MX_KN_ST.catat) { n++; tot += mxNum_(x.Nominal); } else if (st === MX_KN_ST.tolak) tolak++;
      });
      if (!n && !tolak) return;
      var isi = [n ? n + ' nota ' + mxRpTeks_(tot) + ' belum dikirim' : '', tolak ? tolak + ' nota ditolak perlu diperbaiki' : ''].filter(String).join(' · ');
      tambah([p.id], { jenis: 'pengingat', judul: 'Hari ini jadwal LPJ petty cash', isi: isi + '. Kirim dari menu Pembelian → Petty cash.', link: 'moona-v2-pembelian.html?tab=kas', ref: 'ingat:lpj:' + p.id + ':' + hari });
    });
    var tunggu = K.kl.rows.filter(function (l) { return mxLiveTeks_(l.Status) === MX_KN_ST.tunggu; });
    if (tunggu.length) tambah(atur.verifKk, { jenis: 'pengingat', judul: tunggu.length + ' LPJ petty cash menunggu verifikasi',
      isi: tunggu.map(function (l) { return mxLiveTeks_(l.Pemegang) + ' ' + mxRpTeks_(mxNum_(l.Total)); }).join(' · '), link: 'moona-v2-pembelian.html?tab=kas', ref: 'ingat:lpj-verif:' + hari });
  }

  // 2) Tagihan rutin yang belum dibayar (periode bulan ini dan bulan lalu)
  var bln = hari.slice(0, 7);
  K.tg.rows.forEach(function (t) {
    if (String(t.Aktif).toUpperCase() === 'FALSE') return;
    var tid = mxLiveTeks_(t.ID), tgl = Math.min(28, Math.max(1, Math.round(mxNum_(t.TglJatuhTempo)) || 1)), dibuat = mxIdTanggal_(tid);
    [mxBulanGeser_(bln, -1), bln].forEach(function (per) {
      var jt = per + '-' + ('0' + tgl).slice(-2);
      if (dibuat && jt < dibuat) return;            // jatuh tempo sebelum tagihan dicatat di hub: mungkin sudah dibayar di luar hub
      var sudah = K.bk.rows.some(function (b) { return mxLiveTeks_(b.Tagihan_ID) === tid && mxLiveTeks_(b.Periode) === per && [MX_BK_ST.batal, MX_BK_ST.tolak].indexOf(mxLiveTeks_(b.Status)) < 0; });
      if (sudah) return;
      var sisa = mxSelisihHari_(hari, jt);
      var kode = sisa === 3 ? 'h-3' : sisa === 0 ? 'h0' : sisa < 0 && MX_INGAT_TELAT.indexOf(-sisa) >= 0 ? 'telat' + (-sisa) : '';
      if (!kode) return;
      var nama = mxLiveTeks_(t.Nama), kira = mxNum_(t.Perkiraan);
      var judul = sisa === 3 ? 'Tagihan jatuh tempo 3 hari lagi: ' + nama : sisa === 0 ? 'Tagihan jatuh tempo hari ini: ' + nama : 'Tagihan terlambat ' + (-sisa) + ' hari: ' + nama;
      var isi = 'Jatuh tempo ' + mxTglPendek_(jt) + (kira ? ' · perkiraan ' + mxRpTeks_(kira) : '') + ' · bayar dari menu Pembelian → Biaya kantor.';
      tambah(sisa < 0 ? atur.maker.concat(atur.perilis) : atur.maker, { jenis: 'pengingat', judul: judul, isi: isi, link: 'moona-v2-pembelian.html?tab=kantor', ref: 'ingat:tg:' + tid + ':' + per + ':' + kode });
    });
  });

  var terkirim = 0;
  if (kirim && daftar.length) {
    var ada = {}, sh = sheet('Notifikasi');
    if (sh) mxTabel_(sh).rows.forEach(function (r) { var ref = mxLiveTeks_(r.Ref); if (ref.indexOf('ingat:') === 0) ada[ref + '|' + mxLiveTeks_(r.User_ID)] = 1; });
    daftar.forEach(function (x) {
      var ids = x.ids.filter(function (id) { return !ada[x.n.ref + '|' + id]; });
      if (ids.length) terkirim += mxNotif_(ids, x.n);
    });
  }
  return { hari: hari, senin: senin, terkirim: terkirim, daftar: daftar.map(function (x) { return { kepada: x.ids.map(function (id) { return nm[id]; }), judul: x.n.judul, isi: x.n.isi, ref: x.n.ref }; }) };
}
// Dijalankan pemicu harian. Hasil terakhir disimpan (dibaca halaman Pembelian → Pengaturan) dan dicatat di Log Aktivitas.
function mxPengingatHarian() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return 'Pengingat sedang berjalan';
  try {
    var h = mxPengingat_(mxToday_(), true);
    PropertiesService.getScriptProperties().setProperty('MX_PENGINGAT_TERAKHIR', JSON.stringify({ waktu: crmSekarang_(), terkirim: h.terkirim, jenis: h.daftar.length }));
    logActivity('', 'Sistem', 'pengingatHarian', '', 'ok', h.terkirim + ' notifikasi' + (h.daftar.length ? ' · ' + h.daftar.map(function (x) { return x.judul; }).join('; ') : '').slice(0, 450));
    return h;
  } catch (err) {
    logActivity('', 'Sistem', 'pengingatHarian', '', 'error', String(err));
    throw err;
  } finally { lock.releaseLock(); }
}
// Uji kering dari editor: pengingat yang AKAN keluar hari ini s.d. 7 hari ke depan (data sekarang), tanpa mengirim apa pun.
function mxPengingatCoba() {
  var hari = mxToday_(), baris = [];
  for (var i = 0; i < 8; i++) {
    var t = mxRpTambahHari_(hari, i), h = mxPengingat_(t, false);
    baris.push(t + (h.senin ? ' (Senin)' : '') + ': ' + (h.daftar.length ? h.daftar.map(function (x) { return x.judul + ' → ' + x.kepada.join(', '); }).join(' | ') : 'tidak ada'));
  }
  var teks = baris.join('\n'); Logger.log(teks); return teks;
}
// Jalankan sekali dari editor (akun hi.moonaarchitect) SETELAH Adhim mengizinkan. Aman diulang: pemicu lama diganti, tidak dobel.
function mxPasangPengingat() {
  mxCopotPengingat();
  ScriptApp.newTrigger(MX_PEMICU_INGAT).timeBased().atHour(7).everyDays(1).inTimezone('Asia/Jakarta').create();
  var pesan = 'Pemicu pengingat terpasang: tiap hari ±07.00 WIB (LPJ petty cash tiap Senin, tagihan rutin H-3, hari H, terlambat)';
  Logger.log(pesan); return pesan;
}
function mxCopotPengingat() {
  var n = 0;
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === MX_PEMICU_INGAT) { ScriptApp.deleteTrigger(t); n++; } });
  return n + ' pemicu pengingat dihapus';
}
function mxPengingatStatus_() { try { var v = PropertiesService.getScriptProperties().getProperty('MX_PENGINGAT_TERAKHIR'); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
