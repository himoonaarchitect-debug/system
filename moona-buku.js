// ============================================================
// MOONA BUKU — hitungan laporan dari jurnal (getBukuBesar, 18 Des 2026).
// Server mengirim saldo pembuka per akun (awal, per hari sebelum "dari") dan jurnal periode (entri);
// laba rugi, neraca, arus kas, dan buku besar per akun dihitung di sini. Dipakai halaman Buku besar
// (moona-v2-buku.html) dan tes di Node (module.exports).
// Tanda: s = debit − kredit. Uang muka klien (2-101) per proyek: kredit = uang muka (kewajiban),
// debit = tagihan progres (harta). Laba rugi tahun lalu masuk laba ditahan.
// ============================================================
var MB = (function () {
  var GOL_LR = { pendapatan: 1, hpp: 1, opex: 1, lain: 1 };
  function peta(D) { if (!D._peta) { D._peta = {}; (D.akun || []).forEach(function (a) { D._peta[a.kode] = a; }); } return D._peta; }
  function akun(D, kode) { return peta(D)[kode] || { kode: kode, nama: kode, kel: '', normal: 'd', gol: '' }; }
  function lr(D, kode) { return !!GOL_LR[akun(D, kode).gol]; }
  function bulat(n) { return Math.round(Number(n) || 0); }
  function urutKode(a, b) { return a < b ? -1 : a > b ? 1 : 0; }
  // Semua baris jurnal periode sampai tanggal t, ditambah saldo pembuka: [{a, kt, p, h, v, s, t}]
  function baris(D, sampai, dari) {
    var out = [];
    (D.awal || []).forEach(function (x) { out.push({ a: x.a, kt: x.kt, p: x.p, h: x.h, v: x.v, s: x.s, t: '', awal: true }); });
    (D.entri || []).forEach(function (e) {
      if (sampai && e.t > sampai) return; if (dari && e.t < dari) return;
      e.l.forEach(function (x) { out.push({ a: x.a, kt: x.kt || '', p: x.p || '', h: x.h || '', v: x.v || '', s: (x.d || 0) - (x.k || 0), t: e.t, e: e }); });
    });
    return out;
  }
  // Saldo per akun (+ rincian kantong / proyek / pemegang / pemasok) per tanggal t. Laba rugi tahun < tahun t → laba ditahan.
  function saldo(D, t) {
    var thn = String(t || D.sampai).slice(0, 4), thnAwal = String(D.dari || '').slice(0, 4), o = {};
    baris(D, t).forEach(function (x) {
      var a = x.a;
      if (lr(D, a) && (x.awal ? thnAwal < thn : x.t.slice(0, 4) < thn)) a = '3-301';
      var s = o[a] || (o[a] = { kode: a, s: 0, kt: {}, p: {}, h: {}, v: {} });
      s.s += x.s;
      if (x.kt) s.kt[x.kt] = (s.kt[x.kt] || 0) + x.s;
      if (x.p) s.p[x.p] = (s.p[x.p] || 0) + x.s;
      if (x.h) s.h[x.h] = (s.h[x.h] || 0) + x.s;
      if (x.v) s.v[x.v] = (s.v[x.v] || 0) + x.s;
    });
    return o;
  }
  function nama(D, jenis, id) {
    var n = (D.nama || {})[jenis] || {};
    if (jenis === 'proyek') return (n[id] && n[id].n) || id || 'Tanpa proyek';
    return n[id] || id || '–';
  }

  // ── Neraca per tanggal ──
  function neraca(D, t) {
    t = t || D.sampai;
    var S = saldo(D, t), A = peta(D), harta = [], kew = [], modal = [], laba = 0, um = 0, tp = 0, umRinci = [], tpRinci = [];
    Object.keys(S).forEach(function (k) { if (lr(D, k)) laba -= S[k].s; });
    // uang muka klien per proyek: kredit = kewajiban, debit = tagihan progres
    if (S['2-101']) Object.keys(S['2-101'].p).forEach(function (p) {
      var s = bulat(S['2-101'].p[p]);
      if (s < 0) { um += -s; umRinci.push({ id: p, nama: nama(D, 'proyek', p), n: -s }); } else if (s > 0) { tp += s; tpRinci.push({ id: p, nama: nama(D, 'proyek', p), n: s }); }
    });
    var tanpaP = S['2-101'] ? bulat(S['2-101'].s) - Object.keys(S['2-101'].p).reduce(function (x, p) { return x + bulat(S['2-101'].p[p]); }, 0) : 0;
    if (tanpaP < 0) um += -tanpaP; else if (tanpaP > 0) tp += tanpaP;
    var rinci = function (o, jenis) { return Object.keys(o).map(function (id) { return { id: id, nama: jenis === 'kt' ? id : nama(D, jenis === 'h' ? 'orang' : jenis === 'v' ? 'pemasok' : 'proyek', id), n: bulat(o[id]) }; }).filter(function (x) { return x.n; }); };
    Object.keys(A).sort(urutKode).forEach(function (k) {
      var a = A[k], s = S[k]; if (lr(D, k) || k === '2-101') return;
      var n = s ? bulat(s.s) : 0;
      if (k === '1-202') n += tp;
      if (!n && !(k === '1-101' && s)) return;
      var r = { kode: k, nama: a.nama, gol: a.gol };
      if (a.kel === 'Harta') {
        r.n = n;
        if (k === '1-101' && s) r.rinci = D.kantong.map(function (kt) { return { id: kt, nama: kt, n: bulat(s.kt[kt] || 0) }; }).filter(function (x) { return x.n; });
        if (k === '1-120' && s) r.rinci = rinci(s.h, 'h');
        if (k === '1-201' && s) r.rinci = rinci(s.p, 'p');
        if (k === '1-202') r.rinci = tpRinci;
        if (k === '1-203' && s) r.rinci = rinci(s.v, 'v');
        harta.push(r);
      } else if (a.kel === 'Kewajiban') {
        r.n = -n; if (s && MB_DIM_V[k]) r.rinci = rinci(s.v, 'v').map(function (x) { x.n = -x.n; return x; });
        kew.push(r);
      } else if (a.kel === 'Modal') { r.n = -n; modal.push(r); }
    });
    if (!harta.some(function (x) { return x.kode === '1-202'; }) && tp) harta.push({ kode: '1-202', nama: (A['1-202'] || {}).nama || 'Tagihan progres', n: tp, rinci: tpRinci });
    if (um) kew.unshift({ kode: '2-101', nama: (A['2-101'] || {}).nama || 'Uang muka klien', n: um, rinci: umRinci });
    modal.push({ kode: 'LB', nama: 'Laba tahun berjalan ' + String(t).slice(0, 4), n: bulat(laba) });
    var jH = harta.reduce(function (x, r) { return x + r.n; }, 0), jK = kew.reduce(function (x, r) { return x + r.n; }, 0), jM = modal.reduce(function (x, r) { return x + r.n; }, 0);
    harta.sort(function (a, b) { return urutKode(a.kode, b.kode); });
    return { t: t, harta: harta, kewajiban: kew, modal: modal, jumlahHarta: jH, jumlahKewajiban: jK, jumlahModal: jM, seimbang: Math.abs(jH - jK - jM) < 1, selisih: jH - jK - jM };
  }

  // ── Laba rugi periode ──
  function labaRugi(D, dari, sampai) {
    dari = dari || D.dari; sampai = sampai || D.sampai;
    var g = { pendapatan: {}, hpp: {}, opex: {}, lain: {} }, pp = {};
    (D.entri || []).forEach(function (e) {
      if (e.t < dari || e.t > sampai) return;
      e.l.forEach(function (x) {
        var a = akun(D, x.a); if (!GOL_LR[a.gol]) return;
        var n = a.gol === 'pendapatan' || (a.gol === 'lain' && a.normal === 'k') ? (x.k - x.d) : (x.d - x.k);
        g[a.gol][x.a] = (g[a.gol][x.a] || 0) + (a.gol === 'lain' && a.normal === 'd' ? -n : n);
        if (x.p && (a.gol === 'pendapatan' || a.gol === 'hpp')) {
          var o = pp[x.p] || (pp[x.p] = { id: x.p, nama: nama(D, 'proyek', x.p), pendapatan: 0, hpp: 0 });
          if (a.gol === 'pendapatan') o.pendapatan += n; else o.hpp += n;
        }
      });
    });
    var daftar = function (o) { return Object.keys(o).sort(urutKode).map(function (k) { return { kode: k, nama: akun(D, k).nama, n: bulat(o[k]) }; }).filter(function (x) { return x.n; }); };
    var jml = function (a) { return a.reduce(function (x, r) { return x + r.n; }, 0); };
    var R = { dari: dari, sampai: sampai, pendapatan: daftar(g.pendapatan), hpp: daftar(g.hpp), opex: daftar(g.opex), lain: daftar(g.lain) };
    R.jumlahPendapatan = jml(R.pendapatan); R.jumlahHpp = jml(R.hpp); R.labaKotor = R.jumlahPendapatan - R.jumlahHpp;
    R.jumlahOpex = jml(R.opex); R.labaUsaha = R.labaKotor - R.jumlahOpex; R.jumlahLain = jml(R.lain); R.labaBersih = R.labaUsaha + R.jumlahLain;
    R.perProyek = Object.keys(pp).map(function (k) { var o = pp[k]; o.pendapatan = bulat(o.pendapatan); o.hpp = bulat(o.hpp); o.laba = o.pendapatan - o.hpp; o.margin = o.pendapatan ? o.laba / o.pendapatan * 100 : null; return o; })
      .filter(function (o) { return o.pendapatan || o.hpp; }).sort(function (a, b) { return b.pendapatan - a.pendapatan || b.hpp - a.hpp; });
    return R;
  }

  // ── Arus kas periode (metode langsung). Kas = BCA HO (semua kantong), BCA Operasional, kas tunai, petty cash di pemegang ──
  var KAT = [
    ['klien', 'Penerimaan dari klien', 'Operasi'], ['pemasok', 'Pemasok, tukang & subkon', 'Operasi'], ['opex', 'Biaya operasional kantor', 'Operasi'],
    ['pajak', 'Pajak', 'Operasi'], ['lain', 'Lain-lain', 'Operasi'], ['aset', 'Pembelian aset tetap', 'Investasi'], ['modal', 'Modal & prive sekutu', 'Pendanaan']
  ];
  function kategori(D, kode) {
    var a = akun(D, kode);
    if (['1-201', '1-202', '2-101'].indexOf(kode) >= 0 || a.gol === 'pendapatan') return 'klien';
    if (['2-201', '2-202', '2-204', '2-205', '1-203'].indexOf(kode) >= 0 || a.gol === 'hpp') return 'pemasok';
    if (kode === '2-203' || a.gol === 'opex') return 'opex';
    if (kode === '2-301' || kode === '7-301') return 'pajak';
    if (kode === '1-401') return 'aset';
    if (/^3-/.test(kode)) return 'modal';
    return 'lain';
  }
  function kas(D, kode) { return akun(D, kode).gol === 'kas'; }
  function labelKas(x) { return x.a === '1-101' ? 'BCA HO' : x.a === '1-102' ? 'BCA Operasional' : x.a === '1-109' ? 'Kas tunai' : 'Petty cash di pemegang'; }
  function arusKas(D, dari, sampai) {
    dari = dari || D.dari; sampai = sampai || D.sampai;
    var awal = {}, akhir = {}, kat = {}, rek = {}, internal = 0;
    var tambahRek = function (nm, f, n) { var r = rek[nm] || (rek[nm] = { nama: nm, awal: 0, masuk: 0, keluar: 0, akhir: 0 }); r[f] += n; };
    baris(D, sampai).forEach(function (x) {
      if (!kas(D, x.a)) return; var nm = labelKas(x);
      if (x.awal || x.t < dari) tambahRek(nm, 'awal', x.s);
      tambahRek(nm, 'akhir', x.s);
    });
    (D.entri || []).forEach(function (e) {
      if (e.t < dari || e.t > sampai) return;
      var dk = 0, lawan = [];
      e.l.forEach(function (x) {
        var n = (x.d || 0) - (x.k || 0);
        if (kas(D, x.a)) { dk += n; if (n > 0) tambahRek(labelKas(x), 'masuk', n); else tambahRek(labelKas(x), 'keluar', -n); }
        else lawan.push(x);
      });
      if (!dk) { if (e.l.some(function (x) { return kas(D, x.a); }) && !lawan.length) internal += e.l.reduce(function (s, x) { return s + (kas(D, x.a) ? (x.d || 0) : 0); }, 0); return; }
      // kategori dari lawan di sisi seberang kas yang paling besar
      var pilih = null;
      lawan.forEach(function (x) { var n = dk > 0 ? (x.k || 0) : (x.d || 0); if (n > 0 && (!pilih || n > pilih.n)) pilih = { a: x.a, n: n }; });
      var k = pilih ? kategori(D, pilih.a) : 'lain', o = kat[k] || (kat[k] = { masuk: 0, keluar: 0 });
      if (dk > 0) o.masuk += dk; else o.keluar += -dk;
    });
    var daftar = KAT.map(function (x) { var o = kat[x[0]] || { masuk: 0, keluar: 0 }; return { kode: x[0], nama: x[1], grup: x[2], masuk: bulat(o.masuk), keluar: bulat(o.keluar), bersih: bulat(o.masuk - o.keluar) }; })
      .filter(function (x) { return x.masuk || x.keluar; });
    var urutRek = ['BCA HO', 'BCA Operasional', 'Kas tunai', 'Petty cash di pemegang'];
    var r = urutRek.filter(function (n) { return rek[n]; }).map(function (n) { var x = rek[n]; ['awal', 'masuk', 'keluar', 'akhir'].forEach(function (f) { x[f] = bulat(x[f]); }); return x; });
    var jAwal = r.reduce(function (s, x) { return s + x.awal; }, 0), jAkhir = r.reduce(function (s, x) { return s + x.akhir; }, 0);
    var bersih = daftar.reduce(function (s, x) { return s + x.bersih; }, 0);
    return { dari: dari, sampai: sampai, kategori: daftar, rekening: r, awal: jAwal, akhir: jAkhir, bersih: bersih, internal: bulat(internal), cocok: Math.abs(jAwal + bersih - jAkhir) < 1 };
  }

  // ── Buku besar satu akun (opsional satu kantong / proyek / pemegang / pemasok) ──
  function bukuBesar(D, kode, f) {
    f = f || {};
    var a = akun(D, kode), tanda = a.normal === 'k' ? -1 : 1, cocok = function (x) { return (!f.kt || x.kt === f.kt) && (!f.p || x.p === f.p) && (!f.h || x.h === f.h) && (!f.v || x.v === f.v); };
    var awal = 0, thn = String(D.sampai).slice(0, 4);
    (D.awal || []).forEach(function (x) { if (x.a === kode && cocok(x)) awal += x.s; });
    if (lr(D, kode) && String(D.dari).slice(0, 4) < thn) awal = 0;
    var s = awal, rows = [];
    (D.entri || []).forEach(function (e) {
      e.l.forEach(function (x) {
        if (x.a !== kode || !cocok(x)) return;
        s += (x.d || 0) - (x.k || 0);
        rows.push({ t: e.t, no: e.no, ket: e.ket, src: e.src, ref: e.ref, d: x.d || 0, k: x.k || 0, kt: x.kt || '', p: x.p || '', h: x.h || '', v: x.v || '', saldo: bulat(s * tanda) });
      });
    });
    return { akun: a, awal: bulat(awal * tanda), akhir: bulat(s * tanda), debit: rows.reduce(function (x, r) { return x + r.d; }, 0), kredit: rows.reduce(function (x, r) { return x + r.k; }, 0), baris: rows };
  }
  // Pemeriksaan: tiap jurnal seimbang & total debit = kredit
  function cek(D) {
    var d = 0, k = 0, salah = [];
    (D.entri || []).forEach(function (e) { var a = 0, b = 0; e.l.forEach(function (x) { a += x.d || 0; b += x.k || 0; }); d += a; k += b; if (a !== b) salah.push(e.no || e.id); });
    var awal = (D.awal || []).reduce(function (s, x) { return s + x.s; }, 0);
    return { debit: d, kredit: k, salah: salah, awal: bulat(awal), ok: !salah.length && d === k && Math.abs(awal) < 1 };
  }
  var MB_DIM_V = { '1-203': 1, '2-201': 1, '2-202': 1, '2-204': 1, '2-205': 1 };
  return { saldo: saldo, neraca: neraca, labaRugi: labaRugi, arusKas: arusKas, bukuBesar: bukuBesar, cek: cek, akun: akun, nama: nama, kategori: kategori, lr: lr };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = MB;
