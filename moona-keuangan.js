// ============================================================
// MOONA KEUANGAN — dipakai bersama oleh Finance proyek (moona-v2-finance.html)
// dan Finance perusahaan (moona-v2-keuangan.html).
// Server mengirim bahan mentah (getKeuanganProyek, getOpex); pengelompokan per minggu, bulan,
// kuartal, dan tahun dihitung di sini supaya pindah periode tidak menunggu server.
// Minggu = Senin–Minggu. "Setoran ke HO" bukan biaya, jadi tidak dihitung di laba rugi.
// ============================================================
var MK = (function () {
  var D = null, MUAT = null, SEGAR = null, M = null;   // M = keadaan formulir yang sedang terbuka
  var S = moonaSession() || {};
  var ADA_PERUSAHAAN = moonaHas('keuangan');
  var KELOLA = moonaCanManage('finance') || moonaCanManage('keuangan');
  var BOLEH_OPEX = moonaCanManage('keuangan') && (S.role === 'Owner' || S.role === 'Finance');
  function $(id) { return document.getElementById(id); }
  var esc = moonaEsc;
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem('moona_mk_' + k); localStorage.setItem('moona_mk_' + k, v); } catch (e) {} return null; }
  function rp(n) { var v = Math.round(Number(n) || 0); return (v < 0 ? '−' : '') + 'Rp ' + Math.abs(v).toLocaleString('id-ID'); }
  function angka(n) { var v = Math.round(Number(n) || 0); return v === 0 ? '<span class="mk-nol">–</span>' : (v < 0 ? '<span class="mk-min">−' : '<span>') + Math.abs(v).toLocaleString('id-ID') + '</span>'; }
  function persen(n, d) { if (n === null || n === undefined || !isFinite(n)) return '–'; var k = Math.pow(10, d || 0); return String((Math.round(n * k) / k).toLocaleString('id-ID')).replace('-', '−') + '%'; }
  function tglTeks(iso, o) { var d = moonaParseDate(iso); return d ? d.toLocaleDateString('id-ID', o || { day: 'numeric', month: 'short', year: 'numeric' }) : '–'; }

  // ── Periode ──
  function tambah(iso, n) { var d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n); return moonaISODate(d); }
  function awalP(g, iso) {
    var y = +iso.slice(0, 4), m = +iso.slice(5, 7);
    if (g === 'minggu') { var d = new Date(iso + 'T00:00:00'); return tambah(iso, -((d.getDay() + 6) % 7)); }
    if (g === 'bulan') return iso.slice(0, 7) + '-01';
    if (g === 'kuartal') return y + '-' + ('0' + (Math.floor((m - 1) / 3) * 3 + 1)).slice(-2) + '-01';
    if (g === 'tahun') return y + '-01-01';
    return '2000-01-01';
  }
  function geserP(g, awal, n) {
    if (g === 'minggu') return tambah(awal, 7 * n);
    var y = +awal.slice(0, 4), m = +awal.slice(5, 7) - 1 + n * (g === 'kuartal' ? 3 : g === 'tahun' ? 12 : 1);
    return moonaISODate(new Date(y, m, 1));
  }
  function akhirP(g, awal) { return g === 'semua' ? '2999-12-31' : tambah(geserP(g, awal, 1), -1); }
  function labelP(g, awal) {
    if (g === 'semua') return 'Semua waktu';
    if (g === 'minggu') { var z = tambah(awal, 6); return awal.slice(5, 7) === z.slice(5, 7) ? +awal.slice(8) + '–' + tglTeks(z, { day: 'numeric', month: 'short' }) : tglTeks(awal, { day: 'numeric', month: 'short' }) + '–' + tglTeks(z, { day: 'numeric', month: 'short' }); }
    if (g === 'bulan') return tglTeks(awal, { month: 'short', year: 'numeric' });
    if (g === 'kuartal') return 'Kuartal ' + (Math.floor((+awal.slice(5, 7) - 1) / 3) + 1) + ' ' + awal.slice(0, 4);
    return awal.slice(0, 4);
  }
  function periode(g, geser, n) {
    if (g === 'semua') return [{ awal: '2000-01-01', akhir: '2999-12-31', label: 'Semua waktu', jalan: false }];
    var kini = awalP(g, hariIni()), out = [];
    for (var i = n - 1; i >= 0; i--) { var a = geserP(g, kini, geser - i); out.push({ awal: a, akhir: akhirP(g, a), label: labelP(g, a), jalan: a === kini }); }
    return out;
  }
  function hariIni() { return (D && D.hariIni) || moonaToday(); }
  var NAMA_G = { minggu: 'minggu', bulan: 'bulan', kuartal: 'kuartal', tahun: 'tahun' };

  // ── Data ──
  function ambil(a, segar) { return fetch(MOONA_API + '?action=' + a, segar ? { cache: 'no-store' } : undefined).then(function (r) { return r.json(); }).catch(function () { return { status: 'error', message: 'Koneksi terputus' }; }); }
  function kirim(b) { return fetch(MOONA_API, { method: 'POST', body: JSON.stringify(b) }).then(function (r) { return r.json(); }).catch(function () { return { status: 'error', message: 'Koneksi terputus, coba lagi' }; }); }
  function muat(segar) {
    if (MUAT && !segar) return MUAT;
    MUAT = Promise.all([ambil('getKeuanganProyek', segar), ADA_PERUSAHAAN ? ambil('getOpex', segar) : Promise.resolve(null)]).then(function (h) {
      var a = h[0], b = h[1];
      if (a.status !== 'ok' || !a.data || !a.data.proyek) { D = D && !D.gagal ? D : { gagal: a.status === 'ok' ? 'Server belum versi terbaru, jadi laba rugi belum bisa ditampilkan.' : (a.message || 'Gagal memuat data keuangan') }; return D; }
      D = a.data; D.peta = {}; D.proyek.forEach(function (p) { D.peta[p.id] = p; });
      D.opex = b && b.status === 'ok' && b.data && b.data.opex ? b.data.opex : [];
      D.coaSemua = b && b.status === 'ok' && b.data && b.data.coa ? b.data.coa : D.coa;
      return D;
    });
    return MUAT;
  }
  function jenis(p) { if (!p) return 'Lainnya'; return (p.tahap === 'Build' ? 'Build' : 'Desain') + (p.layanan ? ' ' + p.layanan.toLowerCase() : ''); }
  function namaProyek(pid) { var p = D.peta[pid]; return p ? p.nama : pid ? '(proyek terhapus)' : 'Tanpa proyek'; }
  function biayaSah(b) { return b.akun !== D.akunHO; }

  // Hitung laba rugi untuk daftar periode. o: {dasar:'masuk'|'progres', proyek: pid?, saring: fn(pid)?, opex: bool}
  function hitung(per, o) {
    var H = per.map(function () { return { pend: 0, jenis: {}, hpp: {}, hppN: 0, opex: {}, opexN: 0, ho: 0 }; });
    function ix(t) { for (var i = 0; i < per.length; i++) if (t >= per[i].awal && t <= per[i].akhir) return i; return -1; }
    function ok(pid) { return o.proyek ? pid === o.proyek : o.saring ? o.saring(pid) : true; }
    function pend(pid, t, n) { if (!ok(pid)) return; var i = ix(t); if (i < 0) return; var j = jenis(D.peta[pid]); H[i].pend += n; H[i].jenis[j] = (H[i].jenis[j] || 0) + n; }
    if (o.dasar === 'progres') D.proyek.forEach(function (p) { var lalu = 0; (p.deret || []).forEach(function (x) { pend(p.id, x[0], p.nilai * (x[1] - lalu) / 100); lalu = x[1]; }); });
    else D.masuk.forEach(function (m) { pend(m.pid, m.t, m.n); });
    D.biaya.forEach(function (b) { if (!ok(b.pid)) return; var i = ix(b.t); if (i < 0) return; if (!biayaSah(b)) { H[i].ho += b.n; return; } H[i].hpp[b.akun] = (H[i].hpp[b.akun] || 0) + b.n; H[i].hppN += b.n; });
    if (o.opex) D.opex.forEach(function (x) {
      var taruh = function (i, n) { if (i < 0 || !n) return; H[i].opex[x.akun] = (H[i].opex[x.akun] || 0) + n; H[i].opexN += n; };
      if (x.sebar !== 'bulan') return taruh(ix(x.t), x.n);
      var a = x.t.slice(0, 7) + '-01', z = akhirP('bulan', a), hari = Math.round((new Date(z) - new Date(a)) / 864e5) + 1;
      per.forEach(function (pr, i) { var s = pr.awal > a ? pr.awal : a, e = pr.akhir < z ? pr.akhir : z; if (s <= e) taruh(i, x.n * (Math.round((new Date(e) - new Date(s)) / 864e5) + 1) / hari); });
    });
    H.forEach(function (h) { h.kotor = h.pend - h.hppN; h.bersih = h.kotor - h.opexN; });
    return H;
  }
  function jumlahkan(H) {
    var t = { pend: 0, jenis: {}, hpp: {}, hppN: 0, opex: {}, opexN: 0, ho: 0, kotor: 0, bersih: 0 };
    H.forEach(function (h) { ['pend', 'hppN', 'opexN', 'ho', 'kotor', 'bersih'].forEach(function (k) { t[k] += h[k]; }); ['jenis', 'hpp', 'opex'].forEach(function (k) { Object.keys(h[k]).forEach(function (x) { t[k][x] = (t[k][x] || 0) + h[k][x]; }); }); });
    return t;
  }

  // ── Tampilan: laporan laba rugi (kolom = periode) ──
  function urutAkun(o, coa) { var pos = {}; (coa || []).forEach(function (c, i) { pos[c.nama] = i; }); return Object.keys(o).sort(function (a, b) { return (pos[a] === undefined ? 99 : pos[a]) - (pos[b] === undefined ? 99 : pos[b]) || a.localeCompare(b); }); }
  function laporan(per, H, o) {
    o = o || {}; var T = jumlahkan(H), pakaiTotal = per.length > 1;
    function baris(nama, f, kls, sub) { return '<tr class="' + (kls || '') + '"><th scope="row">' + esc(nama) + (sub ? '<small>' + sub + '</small>' : '') + '</th>' + H.map(function (h, i) { return '<td' + (per[i].jalan ? ' class="kini"' : '') + '>' + f(h) + '</td>'; }).join('') + (pakaiTotal ? '<td class="tot">' + f(T) + '</td>' : '') + '</tr>'; }
    function mg(h, k) { return h.pend > 0 ? persen(h[k] / h.pend * 100, 1) : '<span class="mk-nol">–</span>'; }
    var h = '<div class="mk-gulir"><table class="mk-lap"><thead><tr><th>Dalam rupiah</th>' + per.map(function (p) { return '<th' + (p.jalan ? ' class="kini"' : '') + '>' + esc(p.label) + (p.jalan ? '<small>berjalan</small>' : '') + '</th>'; }).join('') + (pakaiTotal ? '<th class="tot">Total</th>' : '') + '</tr></thead><tbody>';
    h += baris('Pendapatan', function (x) { return angka(x.pend); }, 'kepala', o.dasar === 'progres' ? 'nilai kontrak × kenaikan progres' : 'uang masuk dari klien');
    var jn = Object.keys(T.jenis).sort(); if (jn.length > 1 || (jn.length && !o.satu)) jn.forEach(function (j) { h += baris(j, function (x) { return angka(x.jenis[j] || 0); }, 'anak'); });
    h += baris('Biaya proyek (HPP)', function (x) { return angka(x.hppN); }, 'kepala');
    urutAkun(T.hpp, D.coa).forEach(function (a) { h += baris(a, function (x) { return angka(x.hpp[a] || 0); }, 'anak' + (a === D.akunKosong ? ' tanda' : '')); });
    h += baris(o.opex ? 'Laba kotor' : 'Laba rugi proyek', function (x) { return angka(x.kotor); }, 'hasil') + baris('Margin', function (x) { return mg(x, 'kotor'); }, 'margin');
    if (o.opex) {
      h += baris('Opex perusahaan', function (x) { return angka(x.opexN); }, 'kepala');
      urutAkun(T.opex, D.coaSemua).forEach(function (a) { h += baris(a, function (x) { return angka(x.opex[a] || 0); }, 'anak'); });
      h += baris('Laba bersih', function (x) { return angka(x.bersih); }, 'hasil bersih') + baris('Margin bersih', function (x) { return mg(x, 'bersih'); }, 'margin');
    }
    return h + '</tbody></table></div>';
  }
  function grafik(per, H, o) {
    o = o || {}; var maks = 1; H.forEach(function (h) { maks = Math.max(maks, h.pend, h.hppN + (o.opex ? h.opexN : 0)); });
    return '<div class="mk-graf"><div class="mk-leg"><span><i style="background:#406EB6"></i>Pendapatan</span><span><i style="background:#CF6036"></i>' + (o.opex ? 'Biaya proyek + opex' : 'Biaya proyek') + '</span></div><div class="mk-bars">' + per.map(function (p, i) {
      var b = H[i].hppN + (o.opex ? H[i].opexN : 0), l = H[i].pend - b, t = function (v) { return v > 0 ? Math.max(1.5, Math.max(0, v) / maks * 100) : 0; };
      return '<div class="mk-gr" tabindex="0" data-tip="' + esc(p.label + '\nPendapatan ' + rp(H[i].pend) + '\nBiaya ' + rp(b) + '\n' + (l < 0 ? 'Rugi ' : 'Laba ') + rp(Math.abs(l))) + '"><div class="mk-gb"><i style="height:' + t(H[i].pend) + '%;background:#406EB6"></i><i style="height:' + t(b) + '%;background:#CF6036"></i></div><span class="x">' + esc(p.label) + '</span><span class="l' + (l < 0 ? ' rugi' : '') + '">' + (H[i].pend || b ? (o.satu ? (l < 0 ? '−' : '+') : l < 0 ? 'Rugi ' : 'Laba ') + ringkas(Math.abs(l)) : '–') + '</span></div>';
    }).join('') + '</div></div>';
  }
  // hanya untuk label sumbu grafik yang sempit; angka penuhnya ada di tabel dan petunjuk
  function ringkas(n) { return n >= 1e9 ? (Math.round(n / 1e8) / 10).toLocaleString('id-ID') + ' M' : n >= 1e6 ? (Math.round(n / 1e5) / 10).toLocaleString('id-ID') + ' jt' : Math.round(n / 1e3).toLocaleString('id-ID') + ' rb'; }
  function kpi(arr) { return '<div class="mk-kpi">' + arr.map(function (x) { return '<div><div class="l">' + esc(x[0]) + '</div><div class="v' + (x[3] ? ' ' + x[3] : '') + '">' + x[1] + '</div><div class="n">' + (x[2] || '') + '</div></div>'; }).join('') + '</div>'; }
  function seg(nama, opsi, kini) { return '<div class="mk-seg" role="group" data-seg="' + nama + '">' + opsi.map(function (o) { return '<button type="button" data-v="' + o[0] + '" aria-pressed="' + (o[0] === kini) + '">' + esc(o[1]) + '</button>'; }).join('') + '</div>'; }
  function navP(g, geser, teks) { if (g === 'semua') return ''; return '<div class="mk-nav"><button type="button" data-nav="-1" aria-label="Sebelumnya">‹</button><b>' + esc(teks) + '</b><button type="button" data-nav="1" aria-label="Berikutnya"' + (geser >= 0 ? ' disabled' : '') + '>›</button></div>' + (geser < 0 ? '<button type="button" class="mk-link" data-nav="0">Ke sekarang</button>' : ''); }

  // ── Daftar catatan biaya (dengan akun yang bisa langsung dipilih) ──
  function opsiAkun(kini, kelompok) {
    var src = kelompok === 'OPEX' ? D.coaSemua.filter(function (c) { return c.kelompok === 'OPEX'; }) : D.coa, arr = src.filter(function (c) { return c.aktif || c.nama === kini; }).map(function (c) { return c.nama; });
    if (kelompok !== 'OPEX') arr.push(D.akunHO);
    if (kini && kini !== D.akunKosong && arr.indexOf(kini) < 0) arr.unshift(kini);
    return '<option value="">' + (kini === D.akunKosong ? 'Pilih akun…' : 'Pilih akun') + '</option>' + arr.map(function (a) { return '<option' + (a === kini ? ' selected' : '') + '>' + esc(a) + '</option>'; }).join('');
  }
  var SEMUA_BIAYA = false;   // 17 Des 2026: daftar tidak berhenti di 60 catatan — tombol "Tampilkan semua"
  function daftarBiaya(list, o) {
    o = o || {}; var maks = SEMUA_BIAYA ? Infinity : (o.maks || 60);
    if (!list.length) return '<div class="empty">' + esc(o.kosong || 'Belum ada pengeluaran di periode ini.') + '</div>';
    var arr = list.slice().sort(function (a, b) { return a.t < b.t ? 1 : a.t > b.t ? -1 : 0; });
    return '<div class="mk-gulir"><table class="mk-tabel"><thead><tr><th>Tanggal</th>' + (o.tanpaProyek ? '' : '<th>Proyek</th>') + '<th>Akun (COA)</th><th>Keterangan</th><th class="n">Nominal</th>' + (KELOLA ? '<th></th>' : '') + '</tr></thead><tbody>' + arr.slice(0, maks).map(function (b) {
      var campur = b.akun === D.akunKosong, kunci = KELOLA && b.fk;   // biaya dari faktur pembelian: ubah lewat menu Pembelian
      return '<tr><td class="tg">' + esc(tglTeks(b.t)) + (b.per ? '<small>' + esc(b.per) + '</small>' : '') + '</td>' + (o.tanpaProyek ? '' : '<td><b>' + esc(namaProyek(b.pid)) + '</b></td>') +
        '<td>' + (KELOLA && !kunci ? '<select class="mk-akun' + (campur ? ' kosong' : '') + '" data-mk-akun="' + esc(b.id) + '" aria-label="Akun biaya">' + opsiAkun(b.akun, 'HPP') + '</select>' : esc(b.akun)) + '</td><td class="kt">' + esc(b.ket) + '</td><td class="n"><b>' + rp(b.n) + '</b></td>' +
        (kunci ? '<td class="n"><a class="mk-faktur" href="moona-v2-pembelian.html?tab=' + (b.sumber === 'Petty cash' ? 'kas' : 'semua') + '" title="Dibuat otomatis dari ' + esc((b.sumber || 'Faktur').toLowerCase()) + '; ubah lewat menu Pembelian">' + esc(b.sumber || 'Faktur') + '</a></td>' : KELOLA ? '<td class="n"><span class="mk-aksi">' + (campur ? '<button type="button" data-mk="pecah" data-id="' + esc(b.id) + '">Pecah</button>' : '') + '<button type="button" data-mk="ubah-biaya" data-id="' + esc(b.id) + '">Ubah</button><button type="button" class="hapus" data-mk="hapus-biaya" data-id="' + esc(b.id) + '">Hapus</button></span></td>' : '') + '</tr>';
    }).join('') + '</tbody></table></div>' + (arr.length > maks ? '<div class="mk-lagi">Menampilkan ' + maks + ' catatan terbaru dari ' + arr.length + '. <button type="button" class="mk-link" data-mk="semua-biaya">Tampilkan semua ' + arr.length + ' catatan</button></div>' : '');
  }
  function cariBiaya(id) { return D.biaya.filter(function (b) { return b.id === id; })[0]; }
  function cariOpex(id) { return D.opex.filter(function (b) { return b.id === id; })[0]; }

  // ── Panel pengeluaran proyek (dipakai kedua modul): tabel per minggu + daftar catatan ──
  var PB = { el: null, g: ls('pb_g') || 'minggu', geser: 0, baris: 'proyek', sel: null, q: '', proyek: '', akun: '', semua: false, qBaris: '' };
  function perPB() { return periode(PB.g, PB.geser, PB.g === 'minggu' ? 8 : PB.g === 'bulan' ? 6 : 4); }
  function panelBiaya(el) { if (!el) return; if (PB.el !== el) { PB.el = el; el.innerHTML = '<div id="mk-pb-atas"></div><div id="mk-pb-daftar"></div>'; pasangPB(el); } panelAtas(); panelDaftar(); }
  function bukaLama() { PB.sel = null; PB.akun = D.akunKosong; PB.proyek = ''; PB.semua = true; panelAtas(); panelDaftar(); var x = $('mk-pb-daftar'); if (x) x.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  function kunciPB(b) { return PB.baris === 'akun' ? b.akun : (b.pid || '-'); }
  function panelAtas() {
    var el = $('mk-pb-atas'); if (!el) return;
    if (D.gagal) { el.innerHTML = '<div class="mk-card"><div class="empty">' + esc(D.gagal) + '</div></div>'; $('mk-pb-daftar').innerHTML = ''; return; }
    var per = perPB(), sah = D.biaya.filter(biayaSah), jm = function (g, n) { var x = periode(g, -n, 1)[0]; return sah.reduce(function (s, b) { return s + (b.t >= x.awal && b.t <= x.akhir ? b.n : 0); }, 0); };
    var kosong = D.biaya.filter(function (b) { return b.akun === D.akunKosong; }), nKosong = kosong.reduce(function (s, b) { return s + b.n; }, 0);
    var m0 = jm('minggu', 0), m1 = jm('minggu', 1), b0 = jm('bulan', 0), b1 = jm('bulan', 1);
    var h = kpi([['Minggu ini', rp(m0), labelP('minggu', awalP('minggu', hariIni()))], ['Minggu lalu', rp(m1), labelP('minggu', geserP('minggu', awalP('minggu', hariIni()), -1))], ['Bulan ini', rp(b0), labelP('bulan', awalP('bulan', hariIni()))], ['Bulan lalu', rp(b1), labelP('bulan', geserP('bulan', awalP('bulan', hariIni()), -1))]]);
    if (kosong.length) h += '<div class="mk-peringatan"><div><b>' + kosong.length + ' catatan lama (' + rp(nKosong) + ') belum punya akun.</b> Pilih akunnya di daftar, atau pecah kalau satu catatan berisi beberapa jenis biaya.</div><button type="button" class="btn btn-sm" data-pb="lama">Lihat catatan lama</button></div>';
    var isi = {}, tot = per.map(function () { return 0; }), ho = 0;
    D.biaya.forEach(function (b) {
      var i = -1; for (var k = 0; k < per.length; k++) if (b.t >= per[k].awal && b.t <= per[k].akhir) { i = k; break; } if (i < 0) return;
      if (!biayaSah(b)) { ho += b.n; return; }
      var kk = kunciPB(b); if (!isi[kk]) isi[kk] = { n: per.map(function () { return 0; }), t: 0 }; isi[kk].n[i] += b.n; isi[kk].t += b.n; tot[i] += b.n;
    });
    var qb = PB.qBaris, kunciSemua = Object.keys(isi).sort(function (a, b) { return isi[b].t - isi[a].t; }), semua = tot.reduce(function (s, n) { return s + n; }, 0);
    var kunci = !qb ? kunciSemua : kunciSemua.filter(function (kk) { var p = PB.baris === 'akun' ? null : D.peta[kk]; return ((PB.baris === 'akun' ? kk : namaProyek(kk === '-' ? '' : kk)) + ' ' + (p ? p.klien + ' ' + p.status : '')).toLowerCase().indexOf(qb) >= 0; });
    function sel(kk, i, n) { if (!n) return '<td class="n"><span class="mk-nol">–</span></td>'; var p = PB.sel && PB.sel.k === kk && PB.sel.i === i; return '<td class="n sel"><button type="button" data-pb="sel" data-k="' + esc(kk) + '" data-i="' + i + '" aria-pressed="' + !!p + '">' + Math.round(n).toLocaleString('id-ID') + '</button></td>'; }
    h += '<div class="mk-card"><div class="h"><h2>Pengeluaran per ' + NAMA_G[PB.g] + '</h2><span class="s">dalam rupiah</span><div class="kanan"><input class="form-input mk-cari-baris" id="mk-pb-qb" type="search" placeholder="' + (PB.baris === 'akun' ? 'Cari akun' : 'Cari proyek atau klien') + '" aria-label="Cari baris" value="' + esc(PB.qBaris) + '">' + seg('pb-baris', [['proyek', 'Per proyek'], ['akun', 'Per akun']], PB.baris) + seg('pb-g', [['minggu', 'Minggu'], ['bulan', 'Bulan'], ['kuartal', 'Kuartal']], PB.g) + navP(PB.g, PB.geser, per[0].label + ' s/d ' + per[per.length - 1].label) + '</div></div>';
    h += kunci.length ? '<div class="mk-gulir"><table class="mk-tabel mk-matriks"><thead><tr><th>' + (PB.baris === 'akun' ? 'Akun' : 'Proyek') + '</th>' + per.map(function (p) { return '<th class="n"><span' + (p.jalan ? ' class="kini"' : '') + '>' + esc(p.label) + '</span></th>'; }).join('') + '<th class="n">Total</th></tr></thead><tbody>' + kunci.map(function (kk) { return '<tr><td><b>' + esc(PB.baris === 'akun' ? kk : namaProyek(kk === '-' ? '' : kk)) + '</b></td>' + isi[kk].n.map(function (n, i) { return sel(kk, i, n); }).join('') + '<td class="n"><b>' + Math.round(isi[kk].t).toLocaleString('id-ID') + '</b></td></tr>'; }).join('') + '<tr class="jml"><td>Total' + (qb ? ' semua' : '') + '</td>' + tot.map(function (n) { return '<td class="n">' + angka(n) + '</td>'; }).join('') + '<td class="n">' + angka(semua) + '</td></tr></tbody></table></div>' : '<div class="empty">' + (qb && kunciSemua.length ? 'Tidak ada ' + (PB.baris === 'akun' ? 'akun' : 'proyek') + ' yang cocok dengan "' + esc(qb) + '".' : 'Belum ada pengeluaran di rentang ini.') + '</div>';
    h += '<div class="mk-catatan">Klik satu angka untuk melihat catatannya. Minggu dihitung Senin sampai Minggu.' + (ho ? ' Setoran ke HO ' + rp(ho) + ' di rentang ini tidak dihitung sebagai biaya.' : '') + '</div></div>';
    el.innerHTML = h;
  }
  function saringPB() {
    var per = perPB();
    return D.biaya.filter(function (b) {
      if (PB.sel) { var pr = per[PB.sel.i]; if (!pr || b.t < pr.awal || b.t > pr.akhir || !biayaSah(b) || kunciPB(b) !== PB.sel.k) return false; }
      else if (!PB.semua && (b.t < per[0].awal || b.t > per[per.length - 1].akhir)) return false;
      if (PB.proyek && b.pid !== PB.proyek) return false;
      if (PB.akun ? b.akun !== PB.akun : (!PB.sel && !biayaSah(b))) return false;
      return !PB.q || (b.ket + ' ' + b.per + ' ' + b.akun + ' ' + namaProyek(b.pid)).toLowerCase().indexOf(PB.q) >= 0;
    });
  }
  function panelDaftar() {
    var el = $('mk-pb-daftar'); if (!el || D.gagal) return;
    if (!$('mk-pb-q')) el.innerHTML = '<div class="mk-card"><div class="h"><h2>Catatan pengeluaran</h2><span class="s" id="mk-pb-jml"></span><div class="kanan" id="mk-pb-chip"></div></div><div class="b" style="padding-bottom:0"><div class="mk-bar" style="margin-bottom:14px"><input class="form-input cari" id="mk-pb-q" type="search" placeholder="Cari keterangan atau proyek" aria-label="Cari catatan"><select class="form-input" id="mk-pb-proyek" aria-label="Proyek"></select><select class="form-input" id="mk-pb-akun" aria-label="Akun"></select><select class="form-input" id="mk-pb-rentang" aria-label="Rentang"><option value="">Sesuai tabel di atas</option><option value="1">Semua waktu</option></select></div></div><div id="mk-pb-isi"></div></div>';
    var ada = {}, ak = {}; D.biaya.forEach(function (b) { if (b.pid) ada[b.pid] = 1; ak[b.akun] = 1; });
    $('mk-pb-proyek').innerHTML = '<option value="">Semua proyek</option>' + Object.keys(ada).map(function (i) { return [i, namaProyek(i)]; }).sort(function (a, b) { return a[1].localeCompare(b[1]); }).map(function (x) { return '<option value="' + esc(x[0]) + '"' + (x[0] === PB.proyek ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('');
    $('mk-pb-akun').innerHTML = '<option value="">Semua akun biaya</option>' + urutAkun(ak, D.coa).map(function (a) { return '<option' + (a === PB.akun ? ' selected' : '') + '>' + esc(a) + '</option>'; }).join('');
    $('mk-pb-rentang').value = PB.semua ? '1' : '';
    var list = saringPB(), per = perPB();
    $('mk-pb-jml').textContent = list.length + ' catatan, ' + rp(list.reduce(function (s, b) { return s + b.n; }, 0));
    $('mk-pb-chip').innerHTML = PB.sel ? '<span class="mk-chip">' + esc((PB.baris === 'akun' ? PB.sel.k : namaProyek(PB.sel.k === '-' ? '' : PB.sel.k)) + ' · ' + per[PB.sel.i].label) + '<button type="button" data-pb="batal-sel" aria-label="Hapus saringan">✕</button></span>' : '';
    $('mk-pb-isi').innerHTML = daftarBiaya(list, { kosong: 'Tidak ada catatan yang cocok.' });
  }
  function pasangPB(el) {
    el.addEventListener('click', function (e) {
      var s = e.target.closest('[data-seg] [data-v]'), n = e.target.closest('[data-nav]'), t = e.target.closest('[data-pb]');
      if (s) { var v = s.getAttribute('data-v'); PB.sel = null; if (s.parentNode.getAttribute('data-seg') === 'pb-g') { PB.g = v; PB.geser = 0; ls('pb_g', v); } else PB.baris = v; panelAtas(); panelDaftar(); }
      else if (n) { var d = +n.getAttribute('data-nav'); PB.geser = d === 0 ? 0 : Math.min(0, PB.geser + d * (PB.g === 'minggu' ? 4 : 1)); PB.sel = null; panelAtas(); panelDaftar(); }
      else if (t) {
        var a = t.getAttribute('data-pb');
        if (a === 'sel') { var k = t.getAttribute('data-k'), i = +t.getAttribute('data-i'); PB.sel = PB.sel && PB.sel.k === k && PB.sel.i === i ? null : { k: k, i: i }; PB.proyek = ''; PB.akun = ''; panelAtas(); panelDaftar(); if (PB.sel) $('mk-pb-daftar').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }
        if (a === 'batal-sel') { PB.sel = null; panelAtas(); panelDaftar(); }
        if (a === 'lama') bukaLama();
      }
    });
    el.addEventListener('input', function (e) {
      if (e.target.id === 'mk-pb-q') { PB.q = e.target.value.trim().toLowerCase(); panelDaftar(); }
      if (e.target.id === 'mk-pb-qb') { PB.qBaris = e.target.value.trim().toLowerCase(); var pos = e.target.selectionStart; panelAtas(); var x = $('mk-pb-qb'); if (x) { x.focus(); try { x.setSelectionRange(pos, pos); } catch (er) {} } }
    });
    el.addEventListener('change', function (e) { var i = e.target.id; if (i === 'mk-pb-proyek') PB.proyek = e.target.value; else if (i === 'mk-pb-akun') PB.akun = e.target.value; else if (i === 'mk-pb-rentang') PB.semua = !!e.target.value; else return; PB.sel = null; panelAtas(); panelDaftar(); });
  }
  // Laporan → berkas CSV (dibuka di Excel / Google Sheets)
  function unduh(nama, per, H, o) {
    var T = jumlahkan(H), baris = [['Laba rugi'].concat(per.map(function (p) { return p.label; }), 'Total')];
    function b(n, f) { baris.push([n].concat(H.map(function (x) { return Math.round(f(x)); }), Math.round(f(T)))); }
    b('Pendapatan', function (x) { return x.pend; }); Object.keys(T.jenis).sort().forEach(function (j) { b('  ' + j, function (x) { return x.jenis[j] || 0; }); });
    b('Biaya proyek (HPP)', function (x) { return x.hppN; }); urutAkun(T.hpp, D.coa).forEach(function (a) { b('  ' + a, function (x) { return x.hpp[a] || 0; }); }); b('Laba kotor', function (x) { return x.kotor; });
    if (o.opex) { b('Opex perusahaan', function (x) { return x.opexN; }); urutAkun(T.opex, D.coaSemua).forEach(function (a) { b('  ' + a, function (x) { return x.opex[a] || 0; }); }); b('Laba bersih', function (x) { return x.bersih; }); }
    var teks = '﻿' + baris.map(function (r) { return r.map(function (x) { return typeof x === 'number' ? x : '"' + String(x).replace(/"/g, '""') + '"'; }).join(';'); }).join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([teks], { type: 'text/csv;charset=utf-8' })); a.download = nama + '.csv'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }

  // ── Formulir (pengeluaran proyek, pecah catatan, opex) ──
  function pasangModal() {
    if ($('mk-modal')) return;
    var d = document.createElement('div');
    d.innerHTML = '<div class="modal-overlay" id="mk-modal"><div class="modal" style="max-width:720px"><div class="modal-header"><span class="modal-title" id="mk-m-judul"></span><button class="modal-close" type="button" data-mk="tutup" aria-label="Tutup">✕</button></div><div class="modal-body"><div id="mk-m-info" class="mk-info" hidden></div><div class="form-row" id="mk-m-atas"><div class="form-group" id="mk-g-proyek"><label class="form-label" for="mk-proyek-cari">Proyek <span class="req">*</span></label><input class="form-input mk-proyek-cari" id="mk-proyek-cari" type="search" placeholder="Ketik nama proyek, kode, atau klien" autocomplete="off" aria-label="Cari proyek"><select class="form-input" id="mk-proyek" aria-label="Proyek"></select><div class="form-hint" id="mk-proyek-h"></div></div><div class="form-group"><label class="form-label" for="mk-tgl">Tanggal <span class="req">*</span></label><input class="form-input" type="date" id="mk-tgl"><div class="form-hint" id="mk-tgl-h"></div></div></div><div id="mk-g-buku" hidden><div class="mk-info" id="mk-buku-info"></div><div class="form-row"><div class="form-group"><label class="form-label" for="mk-rek">Rekening sumber <span class="req">*</span></label><select class="form-input" id="mk-rek"><option value="">Pilih rekening</option><option>BCA Operasional</option><option>BCA HO</option><option>Kas tunai</option></select></div><div class="form-group"><label class="form-label" for="mk-alasan">Alasan koreksi <span class="req">*</span></label><input class="form-input" id="mk-alasan" maxlength="300" placeholder="Kenapa dicatat manual"></div></div></div><div class="mk-baris-h" id="mk-baris-h"></div><div id="mk-baris"></div><button type="button" class="btn btn-sm" id="mk-tambah" data-mk="tambah">+ Baris</button><div class="mk-total"><span id="mk-total-l">Total</span><b id="mk-total">Rp 0</b></div><div id="mk-err" class="mk-err" hidden></div></div><div class="modal-footer"><button class="btn" type="button" data-mk="tutup">Batal</button><button class="btn btn-primary" type="button" id="mk-simpan" data-mk="simpan">Simpan</button></div></div></div>';
    document.body.appendChild(d.firstChild);
    var tip = document.createElement('div'); tip.className = 'mk-tip'; tip.id = 'mk-tip'; document.body.appendChild(tip);
  }
  function barisHtml(b, i) {
    var op = M.jenis === 'opex';
    return '<div class="mk-br' + (op ? ' op' : '') + '" data-i="' + i + '"><select class="form-input" data-f="akun" aria-label="Akun">' + opsiAkun(b.akun || '', op ? 'OPEX' : 'HPP') + '</select><input class="form-input num" data-f="jumlah" inputmode="numeric" placeholder="Nominal" aria-label="Nominal" value="' + (b.jumlah ? Number(b.jumlah).toLocaleString('id-ID') : '') + '"><input class="form-input" data-f="ket" maxlength="300" placeholder="Keterangan" aria-label="Keterangan" value="' + esc(b.ket || '') + '">' +
      (op ? '<label class="mk-sebar" title="Untuk laporan mingguan, biaya ini dibagi rata ke semua hari di bulan itu"><input type="checkbox" data-f="sebar"' + (b.sebar === 'bulan' ? ' checked' : '') + '> Bagi sebulan</label>' : '') + (M.banyak ? '<button type="button" class="mk-x" data-mk="buang" data-i="' + i + '" aria-label="Hapus baris">✕</button>' : '') + '</div>';
  }
  function gambarBaris() { $('mk-baris').innerHTML = M.baris.map(barisHtml).join(''); total(); }
  function bacaBaris() { document.querySelectorAll('#mk-baris .mk-br').forEach(function (el) { var b = M.baris[+el.getAttribute('data-i')]; el.querySelectorAll('[data-f]').forEach(function (x) { var f = x.getAttribute('data-f'); b[f] = f === 'jumlah' ? moonaBacaAngka(x.value) : f === 'sebar' ? (x.checked ? 'bulan' : '') : x.value; }); }); }
  function total() {
    var t = M.baris.reduce(function (s, b) { return s + (Number(b.jumlah) || 0); }, 0);
    $('mk-total').textContent = rp(t);
    if (M.jenis === 'pecah') { var sisa = M.asal.n - t; $('mk-total-l').textContent = sisa === 0 ? 'Pas dengan catatan asal' : sisa > 0 ? 'Kurang ' + rp(sisa) : 'Lebih ' + rp(-sisa); $('mk-simpan').disabled = sisa !== 0; }
    else { $('mk-total-l').textContent = 'Total'; $('mk-simpan').disabled = false; }
  }
  // Pilihan proyek yang bisa dicari & dikelompokkan per status (17 Des 2026)
  var NAMA_ST = { Aktif: 'Aktif', Hold: 'Ditahan', Finish: 'Selesai', Cancel: 'Batal' };
  function isiPilihProyek(pilih) {
    var q = ($('mk-proyek-cari').value || '').trim().toLowerCase(), sel = $('mk-proyek');
    if (pilih === undefined) pilih = sel.value;
    var cocok = D.proyek.filter(function (p) { return !q || (p.nama + ' ' + p.klien + ' ' + (NAMA_ST[p.status] || p.status)).toLowerCase().indexOf(q) >= 0 || p.id === pilih; });
    var grup = {}; cocok.forEach(function (p) { var k = NAMA_ST[p.status] ? p.status : 'Aktif'; (grup[k] = grup[k] || []).push(p); });
    var h = '<option value="">' + (q ? cocok.length + ' proyek cocok — pilih' : 'Pilih proyek') + '</option>';
    ['Aktif', 'Hold', 'Finish', 'Cancel'].forEach(function (k) {
      if (!grup[k]) return;
      h += '<optgroup label="' + esc(NAMA_ST[k]) + ' (' + grup[k].length + ')">' + grup[k].sort(function (x, y) { return x.nama.localeCompare(y.nama, 'id', { numeric: true }); }).map(function (p) { return '<option value="' + esc(p.id) + '"' + (p.id === pilih ? ' selected' : '') + '>' + esc(p.nama) + (p.klien ? ' — ' + esc(p.klien) : '') + '</option>'; }).join('') + '</optgroup>';
    });
    sel.innerHTML = h;
    var nyata = q ? D.proyek.filter(function (p) { return (p.nama + ' ' + p.klien + ' ' + (NAMA_ST[p.status] || p.status)).toLowerCase().indexOf(q) >= 0; }) : [];
    if (nyata.length === 1) sel.value = nyata[0].id;
    $('mk-proyek-h').textContent = q && !nyata.length ? 'Tidak ada proyek yang cocok' : '';
  }
  // Sejak buku dimulai (1 Jan 2027) catatan manual = koreksi oleh Finance: wajib rekening & alasan (18 Des 2026)
  function aturBuku() {
    var el = $('mk-g-buku'); if (!el) return;
    var t = $('mk-tgl').value, mulai = D && D.mulaiBuku, kena = !!(M && (M.jenis === 'biaya' || M.jenis === 'opex') && mulai && ((t && t >= mulai) || (M.asal && M.asal.t >= mulai)));
    el.hidden = !kena;
    if (kena) $('mk-buku-info').innerHTML = 'Mulai ' + esc(tglTeks(mulai)) + ' biaya dicatat lewat <b>Pembelian</b> (PR-PO) atau <b>petty cash</b>, supaya tidak dobel. Catatan manual hanya untuk koreksi oleh Finance.';
  }
  function infoTgl() { var t = $('mk-tgl').value; $('mk-tgl-h').textContent = t ? 'Masuk minggu ' + labelP('minggu', awalP('minggu', t)) + ' ' + t.slice(0, 4) : ''; aturBuku(); }
  function buka(judul, info) {
    pasangModal(); M.abaikan = false; if ($('mk-rek')) { $('mk-rek').value = M.asal && M.asal.rek ? M.asal.rek : ''; $('mk-alasan').value = ''; } $('mk-m-judul').textContent = judul; $('mk-m-info').hidden = !info; $('mk-m-info').innerHTML = info || ''; $('mk-err').hidden = true;
    $('mk-tambah').style.display = M.banyak ? '' : 'none'; $('mk-g-proyek').style.display = M.jenis === 'biaya' ? '' : 'none'; $('mk-m-atas').style.display = M.jenis === 'pecah' ? 'none' : '';
    $('mk-simpan').textContent = M.id ? 'Simpan perubahan' : M.jenis === 'pecah' ? 'Pecah catatan' : 'Simpan'; gambarBaris(); infoTgl(); $('mk-modal').classList.add('open');
  }
  function bukaBiaya(opsi) {
    if (!KELOLA || !D || D.gagal) return; opsi = opsi || {}; pasangModal();
    var b = opsi.id ? cariBiaya(opsi.id) : null;
    M = { jenis: 'biaya', id: b ? b.id : '', asal: b, banyak: !b, ref: 'cf' + Date.now() + Math.random().toString(36).slice(2, 6), baris: b ? [{ akun: b.akun === D.akunKosong ? '' : b.akun, jumlah: b.n, ket: b.ket }] : ['Material', 'Jasa tukang harian', 'Subkon'].map(function (a) { return { akun: D.coa.some(function (c) { return c.nama === a && c.aktif; }) ? a : '', jumlah: '', ket: '' }; }) };
    $('mk-proyek-cari').value = ''; isiPilihProyek(b ? b.pid : (opsi.proyek || ''));
    $('mk-tgl').max = moonaToday(); $('mk-tgl').value = b ? b.t : moonaToday();
    buka(b ? 'Ubah catatan pengeluaran' : 'Catat pengeluaran proyek', b ? '' : 'Satu proyek sekali catat. Baris yang nominalnya kosong tidak disimpan.');
  }
  function bukaPecah(id) {
    var b = cariBiaya(id); if (!b) return; pasangModal();
    M = { jenis: 'pecah', id: '', asal: b, banyak: true, baris: [{ akun: 'Material', jumlah: '', ket: '' }, { akun: 'Jasa tukang harian', jumlah: '', ket: '' }] };
    buka('Pecah catatan per akun', '<b>' + esc(namaProyek(b.pid)) + '</b>, ' + esc(b.per || tglTeks(b.t)) + ': ' + rp(b.n) + (b.ket ? '<br>' + esc(b.ket) : ''));
  }
  function bukaOpex(id, salin) {
    if (!BOLEH_OPEX) return; var b = id ? cariOpex(id) : null; pasangModal();
    M = { jenis: 'opex', id: b ? b.id : '', asal: b, banyak: !b, ref: 'ox' + Date.now() + Math.random().toString(36).slice(2, 6), baris: b ? [{ akun: b.akun, jumlah: b.n, ket: b.ket, sebar: b.sebar }] : [{ akun: '', jumlah: '', ket: '' }, { akun: '', jumlah: '', ket: '' }] };
    if (salin) M.baris = salin.baris;
    $('mk-tgl').removeAttribute('max'); $('mk-tgl').value = b ? b.t : salin ? salin.tgl : moonaToday();
    buka(b ? 'Ubah opex' : 'Catat opex perusahaan', 'Untuk gaji, sewa, atau langganan bulanan, centang <b>Bagi sebulan</b> supaya laba rugi mingguan tidak melonjak di satu minggu saja.');
  }
  function gagal(m) { var e = $('mk-err'); e.textContent = /tidak dikenal/i.test(m || '') ? 'Server belum versi terbaru, jadi belum bisa menyimpan.' : m; e.hidden = false; }
  function simpan() {
    bacaBaris(); $('mk-err').hidden = true;
    var isi = M.baris.filter(function (b) { return Number(b.jumlah) > 0 || (b.ket && b.ket.trim()); }), body, tgl = $('mk-tgl').value;
    for (var i = 0; i < isi.length; i++) { if (!(Number(isi[i].jumlah) > 0)) return gagal('Isi nominal untuk ' + (isi[i].akun || 'baris ' + (i + 1))); if (!isi[i].akun) return gagal('Pilih akun untuk nominal ' + rp(isi[i].jumlah)); }
    if (!isi.length) return gagal('Isi minimal satu baris');
    if (M.jenis === 'biaya') {
      var pid = $('mk-proyek').value; if (!pid) return gagal('Pilih proyeknya dulu'); if (!tgl) return gagal('Isi tanggal');
      if (M.id) { body = { action: 'updateCashflow', id: M.id, projectId: pid, keluar: isi[0].jumlah, kategori: isi[0].akun, ket: isi[0].ket }; if (tgl !== M.asal.t) { body.tgl = tgl; body.minggu = ''; } }
      else body = { action: 'addCashflowBatch', projectId: pid, tgl: tgl, ref: M.ref, baris: isi };
    } else if (M.jenis === 'pecah') body = { action: 'pecahCashflow', id: M.asal.id, baris: isi };
    else { if (!tgl) return gagal('Isi tanggal'); body = { action: 'simpanOpex', tgl: tgl, baris: isi, ref: M.ref }; if (M.id) body.id = M.id; }
    if (!$('mk-g-buku').hidden && M.jenis !== 'pecah') {
      if (!$('mk-rek').value) return gagal('Pilih rekening sumber uangnya');
      if ($('mk-alasan').value.trim().length < 5) return gagal('Tulis alasan koreksi');
      body.rekening = $('mk-rek').value; body.alasan = $('mk-alasan').value.trim();
    }
    if (M.abaikan) body.abaikanDobel = true;
    var b = $('mk-simpan'), teks = M.abaikan ? (M.id ? 'Simpan perubahan' : 'Simpan') : b.textContent; b.disabled = true; b.textContent = 'Menyimpan…';
    kirim(body).then(function (d) {
      b.disabled = false; b.textContent = teks;
      if (d.status !== 'ok' && d.code === 'DOBEL') { M.abaikan = true; b.textContent = 'Tetap simpan'; return gagal(d.message); }
      if (d.status !== 'ok') return gagal(d.message || 'Gagal menyimpan');
      $('mk-modal').classList.remove('open'); toast(M.id ? 'Perubahan tersimpan' : M.jenis === 'pecah' ? 'Catatan dipecah jadi ' + d.jumlah + ' akun' : (d.jumlah || isi.length) + ' catatan tersimpan');
      return segarkan();
    });
  }
  function toast(m) { if (typeof showToast === 'function') showToast(m); }
  function segarkan() { return muat(true).then(function () { if (SEGAR) SEGAR(); }); }
  var hapusSiap = {};
  function hapus(aksi, id, el) {
    if (Date.now() - (hapusSiap[id] || 0) > 5000) { hapusSiap[id] = Date.now(); el.textContent = 'Yakin?'; setTimeout(function () { if (!el.disabled) el.textContent = 'Hapus'; }, 5000); return; }
    el.disabled = true; kirim({ action: aksi, id: id }).then(function (d) { if (d.status !== 'ok') { el.disabled = false; toast(d.message || 'Gagal menghapus'); return; } toast('Catatan dihapus'); segarkan(); });
  }
  document.addEventListener('click', function (e) {
    if (e.target.id === 'mk-modal') { $('mk-modal').classList.remove('open'); return; }
    var t = e.target.closest('[data-mk]'); if (!t) return; var a = t.getAttribute('data-mk'), id = t.getAttribute('data-id');
    if (a === 'tutup') $('mk-modal').classList.remove('open');
    else if (a === 'tambah') { bacaBaris(); M.baris.push({ akun: '', jumlah: '', ket: '' }); gambarBaris(); }
    else if (a === 'buang') { bacaBaris(); M.baris.splice(+t.getAttribute('data-i'), 1); if (!M.baris.length) M.baris.push({ akun: '', jumlah: '', ket: '' }); gambarBaris(); }
    else if (a === 'simpan') simpan(); else if (a === 'biaya') bukaBiaya({ proyek: t.getAttribute('data-proyek') || '' }); else if (a === 'ubah-biaya') bukaBiaya({ id: id }); else if (a === 'pecah') bukaPecah(id);
    else if (a === 'semua-biaya') { SEMUA_BIAYA = true; panelDaftar(); if (SEGAR) SEGAR(); }
    else if (a === 'hapus-biaya') hapus('deleteCashflow', id, t); else if (a === 'opex') bukaOpex(id); else if (a === 'hapus-opex') hapus('hapusOpex', id, t);
  });
  document.addEventListener('input', function (e) { if (M && M.abaikan && e.target.closest && e.target.closest('#mk-modal') && e.target.id !== 'mk-alasan') { M.abaikan = false; if ($('mk-simpan')) $('mk-simpan').textContent = M.id ? 'Simpan perubahan' : 'Simpan'; } if (e.target.id === 'mk-proyek-cari') { isiPilihProyek(); return; } if (e.target.id === 'mk-tgl') infoTgl(); if (!e.target.closest || !e.target.closest('#mk-baris')) return; if (e.target.getAttribute('data-f') === 'jumlah') moonaFormatInputAngka(e.target); bacaBaris(); total(); $('mk-err').hidden = true; });
  document.addEventListener('change', function (e) {
    var id = e.target.getAttribute && e.target.getAttribute('data-mk-akun'); if (!id) return; var el = e.target, b = cariBiaya(id); if (!el.value || !b) return;
    el.disabled = true; kirim({ action: 'updateCashflow', id: id, kategori: el.value }).then(function (d) { el.disabled = false; if (d.status !== 'ok') { toast('Gagal: ' + (d.message || '')); el.value = b.akun; return; } b.akun = el.value; el.classList.remove('kosong'); toast('Akun tersimpan: ' + el.value); muat(true).then(function () { panelAtas(); }); });
  });
  function tampilTip(e) { var tip = $('mk-tip'), b = e.target.closest && e.target.closest('.mk-gr'); if (!tip) return; if (!b) { tip.classList.remove('on'); return; } var r = b.getBoundingClientRect(); tip.textContent = b.getAttribute('data-tip'); tip.classList.add('on'); tip.style.left = Math.max(8, Math.min(window.innerWidth - tip.offsetWidth - 8, r.left + r.width / 2 - tip.offsetWidth / 2)) + 'px'; tip.style.top = Math.max(8, r.top - tip.offsetHeight - 4) + 'px'; }
  document.addEventListener('mouseover', tampilTip); document.addEventListener('focusin', tampilTip); window.addEventListener('scroll', function () { var t = $('mk-tip'); if (t) t.classList.remove('on'); }, true);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pasangModal); else pasangModal();

  return { muat: muat, data: function () { return D; }, saatSegar: function (fn) { SEGAR = fn; }, segarkan: segarkan, hitung: hitung, jumlahkan: jumlahkan, periode: periode, labelP: labelP, awalP: awalP, akhirP: akhirP, geserP: geserP, laporan: laporan, grafik: grafik, kpi: kpi, seg: seg, navP: navP,
    daftarBiaya: daftarBiaya, panelBiaya: panelBiaya, bukaLama: bukaLama, unduh: unduh, urutAkun: urutAkun, toast: toast, bukaBiaya: bukaBiaya, bukaOpex: bukaOpex, rp: rp, angka: angka, persen: persen, tgl: tglTeks, tambah: tambah, hariIni: hariIni, jenis: jenis, namaProyek: namaProyek, biayaSah: biayaSah, kirim: kirim, ls: ls, NAMA_G: NAMA_G, KELOLA: KELOLA, BOLEH_OPEX: BOLEH_OPEX, ADA_PERUSAHAAN: ADA_PERUSAHAAN };
})();
