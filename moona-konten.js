// ============================================================
// MOONA KONTEN — analisa TikTok (impor CSV/ZIP TikTok Studio) & Google review
// Dipakai di Content Planner (moona-v2-content.html), dimuat sesudah skrip halaman.
// File ekspor dibaca di browser (tidak dikirim ke mana pun), hanya angkanya yang disimpan ke server.
// ============================================================
(function () {
  var TT = null, TT_MUAT = null, GR = null, GR_MUAT = null, CALON = null;
  var UI = { urut: 'views', lingkup: 'semua', lagi: false, tautVideo: '' };
  function $(id) { return document.getElementById(id); }
  function esc(s) { return moonaEsc(s == null ? '' : s); }
  function ang(n) { return Math.round(Number(n) || 0).toLocaleString('id-ID'); }
  function pct(n, d) { return (Math.round(n * Math.pow(10, d || 1)) / Math.pow(10, d || 1)).toLocaleString('id-ID') + '%'; }
  function tambah(iso, n) { var d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() + n); return moonaISODate(d); }
  function senin(iso) { var d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return moonaISODate(d); }
  function tgl(iso, opsi) { var d = moonaParseDate(iso); return d ? d.toLocaleDateString('id-ID', opsi || { day: 'numeric', month: 'short' }) : '–'; }
  function rentang(a, b) { return tgl(a) + '–' + tgl(b); }
  function selisihHari(a, b) { return Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 864e5); }
  function jumlah(arr, k) { return arr.reduce(function (t, x) { return t + (Number(x[k]) || 0); }, 0); }
  function kirim(body) { return fetch(MOONA_API, { method: 'POST', body: JSON.stringify(body) }).then(function (r) { return r.json(); }).catch(function () { return { status: 'error', message: 'Koneksi terputus, coba lagi' }; }); }
  function ambil(aksi, segar) { return fetch(MOONA_API + '?action=' + aksi, segar ? { cache: 'no-store' } : undefined).then(function (r) { return r.json(); }).catch(function () { return { status: 'error', message: 'Koneksi terputus' }; }); }
  var BELUM = 'Server belum versi terbaru, jadi fitur ini belum aktif.';

  // ════════ BACA FILE EKSPOR TIKTOK ════════
  function bacaCsv(teks) {
    var rows = [], row = [], sel = '', kutip = false;
    teks = String(teks).replace(/^﻿/, '');
    for (var i = 0; i < teks.length; i++) {
      var c = teks[i];
      if (kutip) { if (c === '"') { if (teks[i + 1] === '"') { sel += '"'; i++; } else kutip = false; } else sel += c; }
      else if (c === '"') kutip = true;
      else if (c === ',') { row.push(sel); sel = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && teks[i + 1] === '\n') i++; row.push(sel); sel = ''; if (row.some(function (x) { return x !== ''; })) rows.push(row); row = []; }
      else sel += c;
    }
    row.push(sel); if (row.some(function (x) { return x !== ''; })) rows.push(row);
    return rows;
  }
  function bacaZip(buf) {
    var dv = new DataView(buf), n = dv.byteLength, ekor = -1, hasil = [];
    for (var i = n - 22; i >= Math.max(0, n - 66000); i--) if (dv.getUint32(i, true) === 0x06054b50) { ekor = i; break; }
    if (ekor < 0) return Promise.reject(new Error('ZIP rusak atau tidak lengkap'));
    var jml = dv.getUint16(ekor + 10, true), pos = dv.getUint32(ekor + 16, true), td = new TextDecoder('utf-8'), antre = [];
    for (var k = 0; k < jml && dv.getUint32(pos, true) === 0x02014b50; k++) {
      var metode = dv.getUint16(pos + 10, true), tanggal = dv.getUint16(pos + 14, true), kecil = dv.getUint32(pos + 20, true), nm = dv.getUint16(pos + 28, true);
      var nama = td.decode(new Uint8Array(buf, pos + 46, nm)), lokal = dv.getUint32(pos + 42, true);
      var mulai = lokal + 30 + dv.getUint16(lokal + 26, true) + dv.getUint16(lokal + 28, true);
      var iso = (1980 + (tanggal >> 9)) + '-' + ('0' + ((tanggal >> 5) & 15)).slice(-2) + '-' + ('0' + (tanggal & 31)).slice(-2);
      if (/\.csv$/i.test(nama) && kecil < 5e6) antre.push({ nama: nama, metode: metode, data: new Uint8Array(buf, mulai, kecil), tanggal: iso });
      pos += 46 + nm + dv.getUint16(pos + 30, true) + dv.getUint16(pos + 32, true);
    }
    return antre.reduce(function (p, f) {
      return p.then(function () {
        if (f.metode === 0) return td.decode(f.data);
        if (f.metode !== 8 || typeof DecompressionStream === 'undefined') throw new Error('Browser ini belum bisa membuka ZIP. Ekstrak dulu lalu unggah file CSV-nya.');
        return new Response(new Blob([f.data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
      }).then(function (teks) { hasil.push({ nama: f.nama, teks: teks, tanggal: f.tanggal }); });
    }, Promise.resolve()).then(function () { return hasil; });
  }
  var BLN = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, mei: 5, jun: 6, jul: 7, aug: 8, agu: 8, sep: 9, oct: 10, okt: 10, nov: 11, dec: 12, des: 12 };
  // "27 November" tanpa tahun → tahun dari tanggal ekspor (acuan), tidak boleh lewat dari acuan
  function tanggalTT(teks, acuan) {
    var s = String(teks || '').trim(), m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return m[0];
    m = s.match(/(\d{1,2})\s+([A-Za-z]{3,})\.?(?:\s+(\d{4}))?/) || (function () { var x = s.match(/([A-Za-z]{3,})\.?\s+(\d{1,2})(?:,?\s+(\d{4}))?/); return x ? [x[0], x[2], x[1], x[3]] : null; })();
    if (!m) return '';
    var b = BLN[m[2].slice(0, 3).toLowerCase()]; if (!b) return '';
    var y = m[3] ? +m[3] : +acuan.slice(0, 4), t = y + '-' + ('0' + b).slice(-2) + '-' + ('0' + m[1]).slice(-2);
    return !m[3] && t > tambah(acuan, 1) ? (y - 1) + t.slice(4) : t;
  }
  // ID video TikTok memuat waktu unggah (32 bit pertama = detik unix) → tanggal & jam WIB yang tepat
  function waktuVideo(id) {
    try { var dt = Number(BigInt(id) >> 32n), w = new Date((dt + 7 * 3600) * 1000), iso = w.toISOString(); return dt > 1.4e9 && dt < 4e9 ? { tanggal: iso.slice(0, 10), jam: iso.slice(11, 16) } : null; } catch (e) { return null; }
  }
  function idVideo(link) { var m = String(link || '').match(/\/(?:video|photo)\/(\d{10,25})/); return m ? m[1] : ''; }
  function nm(v) { var n = Number(String(v == null ? '' : v).replace(/[^\d.-]/g, '')); return isFinite(n) ? n : 0; }
  function acuanDari(namaFile, cadangan) { var m = String(namaFile).match(/_(\d{10})_/); if (m && +m[1] > 1.5e9 && +m[1] < 4e9) return new Date((+m[1] + 7 * 3600) * 1000).toISOString().slice(0, 10); return cadangan; }

  function calonBaru() { return { video: {}, harian: {}, audiens: {}, data: '', file: [], gagal: [] }; }
  function serapCsv(C, nama, teks, acuan) {
    var rows = bacaCsv(teks), h = (rows[0] || []).map(function (x) { return x.trim().toLowerCase(); }), isi = rows.slice(1);
    var kol = function (n) { return h.indexOf(n); }, ada = function (n) { return kol(n) >= 0; };
    function hari(t) { var iso = tanggalTT(t, acuan); if (!iso) return null; return C.harian[iso] || (C.harian[iso] = { tanggal: iso }); }
    function catat(jenis, n) { C.file.push({ jenis: jenis, n: n, nama: nama }); }
    if (ada('video link')) {
      var n = 0;
      isi.forEach(function (r) {
        var id = idVideo(r[kol('video link')]); if (!id) return; n++;
        var td = ada('time') ? tanggalTT(r[kol('time')], acuan) : ''; if (td > C.data) C.data = td;
        var w = waktuVideo(id), v = C.video[id] || (C.video[id] = { id: id, judul: '', link: '', tanggal: '', jam: '', views: 0, likes: 0, comments: 0, shares: 0 });
        v.judul = String(r[kol('video title')] || v.judul).trim(); v.link = String(r[kol('video link')]).split('?')[0];
        // tanggal tayang dari file; jam dari ID hanya kalau harinya sama (video draft bisa diunggah jauh sebelum tayang)
        var tp = ada('post time') ? tanggalTT(r[kol('post time')], acuan) : '';
        v.tanggal = tp || (w ? w.tanggal : ''); v.jam = w && w.tanggal === v.tanggal ? w.jam : '';
        [['views', 'total views'], ['likes', 'total likes'], ['comments', 'total comments'], ['shares', 'total shares']].forEach(function (x) { if (ada(x[1])) v[x[0]] = Math.max(v[x[0]], nm(r[kol(x[1])])); });
      });
      return catat('Video', n);
    }
    if (ada('video views')) { isi.forEach(function (r) { var o = hari(r[kol('date')]); if (!o) return; o.views = nm(r[kol('video views')]); o.profileViews = nm(r[kol('profile views')]); o.likes = nm(r[kol('likes')]); o.comments = nm(r[kol('comments')]); o.shares = nm(r[kol('shares')]); }); return catat('Ringkasan akun', isi.length); }
    if (ada('total viewers')) { isi.forEach(function (r) { var o = hari(r[kol('date')]); if (!o) return; o.penonton = nm(r[kol('total viewers')]); o.penontonBaru = nm(r[kol('new viewers')]); o.penontonLama = nm(r[kol('returning viewers')]); }); return catat('Penonton', isi.length); }
    if (ada('active followers')) {
      var jml = {}, byk = {}; isi.forEach(function (r) { var j = nm(r[kol('hour')]), v = nm(r[kol('active followers')]); if (v > 0) { jml[j] = (jml[j] || 0) + v; byk[j] = (byk[j] || 0) + 1; } });
      var jam = []; for (var j = 0; j < 24; j++) jam.push(byk[j] ? Math.round(jml[j] / byk[j]) : 0);
      C.audiens.jam = jam; return catat('Jam aktif follower', isi.length);
    }
    if (ada('followers')) { var kd = h.filter(function (x) { return /^difference/.test(x); })[0]; isi.forEach(function (r) { var o = hari(r[kol('date')]); if (!o) return; o.followers = nm(r[kol('followers')]); if (kd) o.followerBaru = nm(r[kol(kd)]); }); return catat('Follower', isi.length); }
    if (ada('gender')) { var g = {}; isi.forEach(function (r) { g[r[0]] = nm(r[1]); }); C.audiens.gender = g; return catat('Gender', isi.length); }
    if (ada('top territories')) { var w2 = {}; isi.forEach(function (r) { w2[r[0]] = nm(r[1]); }); C.audiens.wilayah = w2; return catat('Wilayah', isi.length); }
    C.gagal.push(nama);
  }
  function bacaFile(files) {
    var C = calonBaru();
    return Array.prototype.slice.call(files).reduce(function (p, f) {
      return p.then(function () {
        var cad = moonaISODate(new Date(f.lastModified || Date.now())); if (cad > moonaToday()) cad = moonaToday();
        if (/\.zip$/i.test(f.name)) return f.arrayBuffer().then(bacaZip).then(function (arr) {
          if (!arr.length) C.gagal.push(f.name);
          arr.forEach(function (x) { var ac = acuanDari(f.name, x.tanggal >= '2020' && x.tanggal <= moonaToday() ? x.tanggal : cad); serapCsv(C, f.name + ' › ' + x.nama, x.teks, ac); });
        }).catch(function (e) { C.gagal.push(f.name + ' (' + e.message + ')'); });
        if (/\.csv$/i.test(f.name)) return f.text().then(function (t) { serapCsv(C, f.name, t, acuanDari(f.name, cad)); });
        C.gagal.push(f.name);
      });
    }, Promise.resolve()).then(function () {
      var hr = Object.keys(C.harian).sort();
      if (!C.data) C.data = hr.length ? hr[hr.length - 1] : moonaToday();
      return C;
    });
  }

  // ════════ TAB TIKTOK ════════
  function muatTT(segar) {
    if (TT_MUAT && !segar) return TT_MUAT;
    TT_MUAT = ambil('getTikTok', segar).then(function (d) { TT = d.status === 'ok' && d.data && d.data.video ? d.data : { gagal: d.status === 'ok' ? BELUM : (d.message || 'Gagal memuat data TikTok') }; return TT; });
    return TT_MUAT;
  }
  function bukaTT() { $('tt-unggah').hidden = !KELOLA_KONTEN; if (!TT) { $('tt-isi').innerHTML = '<div class="card"><div class="loading">Memuat data TikTok…</div></div>'; } muatTT().then(renderTT); }
  function kontenVideo() { var o = {}; (contents || []).forEach(function (c) { var id = idVideo(p(c, 'LinkPost')); if (id) o[id] = c; }); return o; }
  function interaksi(v) { return (v.likes || 0) + (v.comments || 0) + (v.shares || 0); }
  function er(v) { return v.views > 0 ? interaksi(v) / v.views * 100 : 0; }
  function median(a) { a = a.slice().sort(function (x, y) { return x - y; }); return a.length ? (a[Math.floor((a.length - 1) / 2)] + a[Math.ceil((a.length - 1) / 2)]) / 2 : 0; }
  function potong(s, n) { s = String(s || '').replace(/#\S+/g, '').replace(/\s+/g, ' ').trim() || 'Tanpa judul'; return s.length > n ? s.slice(0, n - 1).trim() + '…' : s; }
  // kenaikan views sejak impor sebelumnya
  function naikVideo() {
    var per = {}, o = {};
    (TT.riwayat || []).forEach(function (r) { (per[r.id] = per[r.id] || []).push(r); });
    Object.keys(per).forEach(function (id) { var a = per[id].sort(function (x, y) { return x.t < y.t ? -1 : 1; }); if (a.length > 1) o[id] = { naik: a[a.length - 1].v - a[a.length - 2].v, hari: selisihHari(a[a.length - 2].t, a[a.length - 1].t) }; });
    return o;
  }
  function kpiHtml(arr) { return '<div class="kt-kpi">' + arr.map(function (x) { return '<div class="kt-k"><div class="l">' + esc(x[0]) + '</div><div class="v">' + x[1] + '</div><div class="n ' + (x[3] || '') + '">' + x[2] + '</div></div>'; }).join('') + '</div>'; }
  function batang(judul, sub, data, opsi) {
    opsi = opsi || {};
    var maks = Math.max.apply(null, data.map(function (d) { return Math.max(0, d.v); }).concat([1])), puncak = data.reduce(function (a, d) { return d.v > a ? d.v : a; }, 0), tiap = Math.ceil(data.length / (opsi.label || 8)), sudah = false;
    return '<div class="card kt-grafik"><div class="kt-gh"><b>' + esc(judul) + '</b><span>' + esc(sub) + '</span></div><div class="kt-bar' + (data.length > 16 ? ' rapat' : '') + '" style="--n:' + data.length + '">' + data.map(function (d, i) {
      var t = Math.max(0, d.v), tinggi = Math.round(t / maks * 100), tanda = (opsi.semua || (d.v === puncak && !sudah && puncak > 0)) && d.v !== null; if (d.v === puncak) sudah = true;
      return '<div class="kt-b" tabindex="0" data-tip="' + esc(d.tip || d.x + ': ' + ang(d.v)) + '"><div class="kt-bt"><i style="height:' + (t ? Math.max(2, tinggi) : 0) + '%"' + (d.redup ? ' class="redup"' : '') + '>' + (tanda && t ? '<em>' + esc(opsi.awalan && d.v > 0 ? '+' + ang(d.v) : ang(d.v)) + '</em>' : '') + '</i></div><span>' + (i % tiap === 0 || opsi.semua ? esc(d.x) : '') + '</span></div>';
    }).join('') + '</div></div>';
  }
  function saranTT(st) {
    var out = [], jam = (TT.audiens || {}).jam || [], vid = TT.video;
    if (jam.length === 24 && Math.max.apply(null, jam) > 0) {
      var best = 0, isi = -1; for (var j = 0; j <= 21; j++) { var s = jam[j] + jam[j + 1] + jam[j + 2]; if (s > isi) { isi = s; best = j; } }
      var akhir = vid.filter(function (v) { return v.jam; }).sort(function (a, b) { return a.tanggal + a.jam < b.tanggal + b.jam ? 1 : -1; }).slice(0, 10);
      var pas = akhir.filter(function (v) { var h = +v.jam.slice(0, 2); return h >= best - 2 && h <= best + 2; }).length;
      out.push(['Posting sekitar pukul ' + ('0' + Math.max(0, best - 1)).slice(-2) + '.00', 'Follower paling ramai pukul ' + ('0' + best).slice(-2) + '.00–' + ('0' + (best + 3)).slice(-2) + '.00, rata-rata ' + ang(isi / 3) + ' orang aktif.' + (akhir.length ? ' Dari ' + akhir.length + ' video terakhir, ' + (pas ? pas + ' yang' : 'belum ada yang') + ' tayang di sekitar jam itu.' : '')]);
    }
    var besar = vid.filter(function (v) { return v.views >= 1000; });
    if (besar.length >= 3) {
      var bagi = besar.slice().sort(function (a, b) { return b.shares / b.views - a.shares / a.views; })[0];
      out.push(['Ulangi tema yang dibagikan orang', '“' + esc(potong(bagi.judul, 60)) + '” dibagikan ' + ang(bagi.shares) + ' kali dari ' + ang(bagi.views) + ' views (' + pct(bagi.shares / bagi.views * 100, 2) + '), tertinggi di antara video dengan 1.000 views ke atas.']);
    }
    var h = TT.harian.filter(function (x) { return x.views !== ''; });
    if (h.length >= 5) {
      var maks = h.slice(-7).reduce(function (a, x) { return x.views > a.views ? x : a; }), akhirH = h[h.length - 1], postAkhir = vid.map(function (v) { return v.tanggal; }).sort().pop();
      if (akhirH.views < maks.views * 0.4) out.push(['Views sedang turun', 'Dari ' + ang(maks.views) + ' (' + tgl(maks.t) + ') ke ' + ang(akhirH.views) + ' (' + tgl(akhirH.t) + ').' + (postAkhir ? ' Video terakhir di data ini tayang ' + tgl(postAkhir) + '. Coba isi jeda antar video lebih rapat, lalu bandingkan di unggahan data berikutnya.' : '')]);
    }
    if (st.pBaru + st.pLama > 0) {
      var pb = st.pBaru / (st.pBaru + st.pLama) * 100;
      if (pb < 30) out.push(['Cari penonton baru', 'Baru ' + pct(pb, 0) + ' penonton yang baru pertama kali melihat Moona, sisanya orang yang sama. Perbanyak topik umum (biaya bangun, bekas & sesudah, kesalahan umum) dibanding cerita proyek sendiri.']);
    }
    if (st.views > 0 && st.profil > 0) out.push(['Arahkan ke profil', pct(st.profil / st.views * 100) + ' views berlanjut ke kunjungan profil. Sebut “cek profil” atau “komen DENAH” di akhir video supaya jadi lead.']);
    var kv = kontenVideo(), tanpa = (contents || []).filter(function (c) { return p(c, 'StatusKonten') === 'Posted' && /tiktok/i.test(p(c, 'Platform')) && !p(c, 'LinkPost'); }).length;
    if (tanpa) out.push(['Lengkapi link di planner', tanpa + ' konten TikTok berstatus Posted belum punya link, jadi angkanya belum tersambung ke rencana konten. Tautkan lewat tombol di tabel video.']);
    return out.slice(0, 6);
  }
  function renderTT() {
    var el = $('tt-isi'); if (!el || !TT) return;
    if (TT.gagal) { el.innerHTML = '<div class="lv-info bad">' + esc(TT.gagal) + '</div>'; return; }
    $('tt-ket').textContent = TT.diubah ? 'Terakhir diunggah ' + moonaFmtDateTime(TT.diubah.replace(' ', 'T')) + (TT.oleh ? ' oleh ' + TT.oleh : '') : '';
    if (!TT.video.length && !TT.harian.length) {
      el.innerHTML = '<div class="card kt-kosong"><b>Belum ada data TikTok</b><p>Di laptop, buka TikTok Studio → Analytics, lalu klik Download data di tab Overview, Content, Viewers, dan Followers (pilih format CSV). Unggah semua file ZIP-nya di sini sekaligus, tidak perlu diekstrak.</p>' + (KELOLA_KONTEN ? '<button class="btn btn-primary" type="button" data-kt="unggah">Unggah CSV TikTok</button>' : '') + '</div>';
      return;
    }
    var h = TT.harian.filter(function (x) { return x.views !== '' || x.followers !== ''; }), akhir = h.length ? h[h.length - 1].t : '', html = '';
    var kini = akhir ? h.filter(function (x) { return x.t > tambah(akhir, -7); }) : [], lalu = akhir ? h.filter(function (x) { return x.t <= tambah(akhir, -7) && x.t > tambah(akhir, -14); }) : [];
    function banding(k, satuan) {
      if (lalu.length < 5) return ['Belum ada data 7 hari sebelumnya', ''];
      var a = jumlah(kini, k), b = jumlah(lalu, k); if (!b) return ['', ''];
      var d = (a - b) / b * 100; return [(d >= 0 ? 'Naik ' : 'Turun ') + pct(Math.abs(d), 0) + ' dari 7 hari sebelumnya', d >= 0 ? 'ok' : 'bad'];
    }
    var st = { views: jumlah(kini, 'views'), profil: jumlah(kini, 'profil'), inter: jumlah(kini, 'likes') + jumlah(kini, 'comments') + jumlah(kini, 'shares'), pBaru: jumlah(kini, 'pBaru'), pLama: jumlah(kini, 'pLama'), fBaru: jumlah(kini, 'fBaru') };
    var fAkhir = h.filter(function (x) { return x.followers !== ''; }).slice(-1)[0];
    if (kini.length) {
      var bv = banding('views'), bp = banding('profil');
      html += '<div class="kt-judul">7 hari terakhir <span>' + rentang(kini[0].t, akhir) + '</span></div>' + kpiHtml([
        ['Views', ang(st.views), bv[0], bv[1]],
        ['Follower', fAkhir ? ang(fAkhir.followers) : '–', (st.fBaru >= 0 ? '+' : '') + ang(st.fBaru) + ' dalam 7 hari', st.fBaru > 0 ? 'ok' : ''],
        ['Interaksi', ang(st.inter), st.views ? pct(st.inter / st.views * 100) + ' dari views' : '', ''],
        ['Kunjungan profil', ang(st.profil), bp[1] ? bp[0] : (st.views ? pct(st.profil / st.views * 100) + ' dari views' : ''), bp[1]],
        ['Penonton baru', st.pBaru + st.pLama ? pct(st.pBaru / (st.pBaru + st.pLama) * 100, 0) : '–', st.pBaru ? ang(st.pBaru) + ' orang baru' : 'Unggah file Viewers', '']
      ]);
    }
    var saran = saranTT(st);
    if (saran.length) html += '<div class="card kt-saran"><div class="kt-gh"><b>Yang bisa dilakukan minggu ini</b><span>dihitung otomatis dari data</span></div><ol>' + saran.map(function (x) { return '<li><b>' + esc(x[0]) + '</b><span>' + x[1] + '</span></li>'; }).join('') + '</ol></div>';
    var deret = h.slice(-28), jam = (TT.audiens || {}).jam || [], gr = '';
    if (deret.length > 1) {
      gr += batang('Views per hari', deret.length + ' hari terakhir di data', deret.map(function (x) { return { x: tgl(x.t), v: x.views === '' ? 0 : x.views, tip: tgl(x.t, { weekday: 'long', day: 'numeric', month: 'long' }) + ': ' + ang(x.views) + ' views' }; }));
      gr += batang('Follower baru per hari', fAkhir ? 'sekarang ' + ang(fAkhir.followers) + ' follower' : '', deret.map(function (x) { return { x: tgl(x.t), v: x.fBaru === '' ? 0 : x.fBaru, tip: tgl(x.t, { weekday: 'long', day: 'numeric', month: 'long' }) + ': ' + (x.fBaru > 0 ? '+' : '') + ang(x.fBaru) + ' follower' }; }), { awalan: true });
    }
    if (jam.length === 24) { var top = jam.slice().sort(function (a, b) { return b - a; })[2]; gr += batang('Jam follower aktif', 'rata-rata per jam, WIB', jam.map(function (v, i) { return { x: ('0' + i).slice(-2), v: v, redup: v < top, tip: 'Pukul ' + ('0' + i).slice(-2) + '.00: rata-rata ' + ang(v) + ' follower aktif' }; }), { label: 12 }); }
    if (gr) html += '<div class="kt-grid">' + gr + '</div>';
    html += tabelVideo() + tabelMinggu(h);
    el.innerHTML = html;
  }
  function tabelVideo() {
    var naik = naikVideo(), kv = kontenVideo(), list = TT.video.slice(), batas = tambah(moonaToday(), -30);
    if (UI.lingkup === '30') list = list.filter(function (v) { return v.tanggal >= batas; });
    var medER = median(list.filter(function (v) { return v.views >= 300; }).map(er));
    var kunci = { views: function (v) { return v.views; }, baru: function (v) { return v.tanggal; }, er: function (v) { return er(v); }, share: function (v) { return v.views ? v.shares / v.views : 0; }, naik: function (v) { return (naik[v.id] || {}).naik || 0; } }[UI.urut];
    list.sort(function (a, b) { var x = kunci(a), y = kunci(b); return x < y ? 1 : x > y ? -1 : 0; });
    var tampil = UI.lagi ? list : list.slice(0, 12);
    var h = '<div class="card"><div class="kt-gh kt-gh-pad"><b>Performa video <small>' + list.length + '</small></b><div class="kt-alat"><select class="form-input" data-kt="urut" aria-label="Urutkan">' + [['views', 'Views terbanyak'], ['baru', 'Terbaru'], ['er', 'Interaksi tertinggi'], ['share', 'Paling dibagikan'], ['naik', 'Kenaikan terbesar']].map(function (o) { return '<option value="' + o[0] + '"' + (UI.urut === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select><select class="form-input" data-kt="lingkup" aria-label="Rentang"><option value="semua">Semua video</option><option value="30"' + (UI.lingkup === '30' ? ' selected' : '') + '>30 hari terakhir</option></select></div></div>';
    if (!list.length) return h + '<div class="empty">Belum ada video di rentang ini.</div></div>';
    h += '<div style="overflow-x:auto"><table class="kt-tabel"><thead><tr><th>Video</th><th class="r">Views</th><th class="r" title="Kenaikan sejak unggah data sebelumnya">Naik</th><th class="r" title="(like + komentar + share) ÷ views">Interaksi</th><th class="r">Share</th><th class="r">Komentar</th><th class="r">Like</th><th>Di planner</th></tr></thead><tbody>';
    h += tampil.map(function (v) {
      var e = er(v), nk = naik[v.id], c = kv[v.id];
      return '<tr><td class="jd"><a href="' + esc(v.link || '#') + '" target="_blank" rel="noopener">' + esc(potong(v.judul, 72)) + '</a><small>' + esc(tgl(v.tanggal, { day: 'numeric', month: 'short', year: 'numeric' })) + (v.jam ? ', ' + esc(v.jam.replace(':', '.')) : '') + '</small></td><td class="r"><b>' + ang(v.views) + '</b></td><td class="r">' + (nk ? (nk.naik > 0 ? '+' + ang(nk.naik) : '0') + '<small>' + nk.hari + ' hari</small>' : '<span class="lm">–</span>') + '</td>' +
        '<td class="r">' + (v.views >= 300 && medER ? '<span class="lv-chip ' + (e >= medER * 1.25 ? 'lv-ok' : 'lv-abu') + '">' + pct(e) + '</span>' : pct(e)) + '</td><td class="r">' + ang(v.shares) + '</td><td class="r">' + ang(v.comments) + '</td><td class="r">' + ang(v.likes) + '</td><td>' +
        (c ? '<button type="button" class="kt-link" data-kt="buka-konten" data-id="' + esc(p(c, 'ID')) + '">' + esc(p(c, 'TipeKonten') || 'Buka') + '</button>' : KELOLA_KONTEN ? '<button type="button" class="kt-link abu" data-kt="taut" data-id="' + esc(v.id) + '">Tautkan</button>' : '<span class="lm">–</span>') + '</td></tr>';
    }).join('') + '</tbody></table></div>';
    if (list.length > 12) h += '<div class="kt-lagi"><button type="button" class="btn btn-sm" data-kt="lagi">' + (UI.lagi ? 'Ringkas' : 'Tampilkan semua (' + list.length + ')') + '</button></div>';
    // rata-rata per tipe konten dari planner
    var per = {}; TT.video.forEach(function (v) { var c = kv[v.id]; if (!c) return; var t = p(c, 'TipeKonten') || 'Tanpa tipe'; (per[t] = per[t] || []).push(v); });
    var tp = Object.keys(per); if (tp.length >= 2) h += '<div class="kt-tipe"><b>Rata-rata per tipe konten</b>' + tp.sort(function (a, b) { return jumlah(per[b], 'views') / per[b].length - jumlah(per[a], 'views') / per[a].length; }).map(function (t) { return '<span>' + esc(t) + ': ' + ang(jumlah(per[t], 'views') / per[t].length) + ' views <i>(' + per[t].length + ' video)</i></span>'; }).join('') + '</div>';
    return h + '</div>';
  }
  function tabelMinggu(h) {
    if (!h.length) return '';
    var mg = {}; h.forEach(function (x) { var s = senin(x.t); (mg[s] = mg[s] || []).push(x); });
    var urut = Object.keys(mg).sort().reverse().slice(0, 12);
    return '<div class="card"><div class="kt-gh kt-gh-pad"><b>Per minggu</b><span>Senin–Minggu</span></div><div style="overflow-x:auto"><table class="kt-tabel"><thead><tr><th>Minggu</th><th class="r">Video tayang</th><th class="r">Views</th><th class="r">Interaksi</th><th class="r">Kunjungan profil</th><th class="r">Follower baru</th></tr></thead><tbody>' + urut.map(function (s, i) {
      var a = mg[s], b = mg[urut[i + 1]], v = jumlah(a, 'views'), vl = b && b.length === 7 && a.length === 7 ? jumlah(b, 'views') : 0, post = TT.video.filter(function (x) { return x.tanggal >= s && x.tanggal <= tambah(s, 6); }).length;
      var d = vl ? (v - vl) / vl * 100 : null;
      return '<tr><td><b>' + rentang(s, tambah(s, 6)) + '</b>' + (a.length < 7 ? '<small>data ' + a.length + ' hari</small>' : '') + '</td><td class="r">' + post + '</td><td class="r"><b>' + ang(v) + '</b>' + (d !== null ? '<small class="' + (d >= 0 ? 'ok' : 'bad') + '">' + (d >= 0 ? '+' : '−') + pct(Math.abs(d), 0) + '</small>' : '') + '</td><td class="r">' + ang(jumlah(a, 'likes') + jumlah(a, 'comments') + jumlah(a, 'shares')) + '</td><td class="r">' + ang(jumlah(a, 'profil')) + '</td><td class="r">' + (jumlah(a, 'fBaru') > 0 ? '+' : '') + ang(jumlah(a, 'fBaru')) + '</td></tr>';
    }).join('') + '</tbody></table></div></div>';
  }

  // ── Unggah ──
  function bukaUnggah() { CALON = null; $('tu-file').value = ''; $('tu-hasil').innerHTML = ''; $('tu-simpan').disabled = true; $('tu-err').hidden = true; $('modal-tiktok').classList.add('open'); }
  function terimaFile(files) {
    if (!files || !files.length) return;
    $('tu-hasil').innerHTML = '<div class="loading">Membaca file…</div>'; $('tu-err').hidden = true;
    bacaFile(files).then(function (C) {
      CALON = C; var nv = Object.keys(C.video).length, hr = Object.keys(C.harian).sort(), ada = nv || hr.length || Object.keys(C.audiens).length;
      var h = '<div class="tu-ring">';
      if (nv) h += '<div><b>' + nv + ' video</b><span>' + (C.file.filter(function (f) { return f.jenis === 'Video'; }).length > 1 ? 'digabung dari beberapa file, tidak dobel' : 'beserta views, like, komentar, share') + '</span></div>';
      if (hr.length) h += '<div><b>' + hr.length + ' hari data akun</b><span>' + rentang(hr[0], hr[hr.length - 1]) + '</span></div>';
      if (C.audiens.jam) h += '<div><b>Jam aktif follower</b><span>untuk saran jam posting</span></div>';
      h += '</div>';
      if (!ada) h = '';
      if (C.gagal.length) h += '<div class="lv-info warn" style="margin:10px 0 0">Tidak dikenali: ' + esc(C.gagal.join(', ')) + '. Pakai file CSV dari TikTok Studio berbahasa Inggris.</div>';
      else if (ada && (!nv || !hr.length)) h += '<div class="lv-info warn" style="margin:10px 0 0">' + (nv ? 'File Overview belum ada, jadi tren views harian belum bisa dihitung.' : 'File Content belum ada, jadi performa per video belum bisa dihitung.') + ' Boleh disimpan dulu, sisanya menyusul.</div>';
      $('tu-hasil').innerHTML = h; $('tu-simpan').disabled = !ada;
    });
  }
  function simpanTT() {
    if (!CALON) return; var b = $('tu-simpan'); b.disabled = true; b.textContent = 'Menyimpan…';
    kirim({ action: 'imporTikTok', tanggalData: CALON.data, video: Object.keys(CALON.video).map(function (k) { return CALON.video[k]; }), harian: Object.keys(CALON.harian).map(function (k) { return CALON.harian[k]; }), audiens: CALON.audiens }).then(function (d) {
      b.disabled = false; b.textContent = 'Simpan & analisa';
      if (d.status !== 'ok') { $('tu-err').textContent = /tidak dikenal/i.test(d.message || '') ? BELUM : (d.message || 'Gagal menyimpan'); $('tu-err').hidden = false; return; }
      closeModal('modal-tiktok'); showToast('Data TikTok tersimpan: ' + (d.data.video.baru + d.data.video.ubah) + ' video, ' + (d.data.harian.baru + d.data.harian.ubah) + ' hari');
      muatTT(true).then(function () { renderTT(); if (typeof renderBoard === 'function') renderBoard(); });
    });
  }
  function bukaTaut(id) {
    var v = TT.video.filter(function (x) { return x.id === id; })[0]; if (!v) return; UI.tautVideo = id;
    var arr = (contents || []).filter(function (c) { return /tiktok/i.test(p(c, 'Platform')) && !p(c, 'LinkPost'); }).map(function (c) { var t = moonaISODate(p(c, 'Tanggal')); return { c: c, t: t, jarak: t && v.tanggal ? Math.abs(selisihHari(t, v.tanggal)) : 999 }; }).sort(function (a, b) { return a.jarak - b.jarak; }).slice(0, 25);
    $('tk-video').innerHTML = '<b>' + esc(potong(v.judul, 110)) + '</b><br>Tayang ' + esc(tgl(v.tanggal, { day: 'numeric', month: 'long', year: 'numeric' }));
    $('tk-list').innerHTML = arr.length ? arr.map(function (x, i) { return '<label class="tk-op"><input type="radio" name="tk" value="' + esc(p(x.c, 'ID')) + '"' + (i === 0 && x.jarak <= 3 ? ' checked' : '') + '><span><b>' + esc(p(x.c, 'Judul') || '-') + '</b><small>' + esc(tgl(x.t)) + ', ' + esc(p(x.c, 'StatusKonten') || 'Idea') + (x.jarak === 0 ? ', tanggal sama' : x.jarak <= 3 ? ', beda ' + x.jarak + ' hari' : '') + '</small></span></label>'; }).join('') : '<div class="empty">Semua konten TikTok di planner sudah punya link.</div>';
    $('tk-err').hidden = true; $('tk-simpan').disabled = !arr.length; $('modal-taut').classList.add('open');
  }
  function simpanTaut() {
    var r = document.querySelector('input[name=tk]:checked'), v = TT.video.filter(function (x) { return x.id === UI.tautVideo; })[0], b = $('tk-simpan');
    if (!r) { $('tk-err').textContent = 'Pilih kontennya dulu'; $('tk-err').hidden = false; return; }
    b.disabled = true;
    kirim({ action: 'pindahStatusKonten', id: r.value, status: 'Posted', linkPost: v.link }).then(function (d) {
      b.disabled = false; if (d.status !== 'ok') { $('tk-err').textContent = d.message || 'Gagal menautkan'; $('tk-err').hidden = false; return; }
      closeModal('modal-taut'); showToast('Video tertaut ke planner'); return loadContents().then(renderTT);
    });
  }

  // ════════ TAB GOOGLE REVIEW ════════
  function muatGR(segar) {
    if (GR_MUAT && !segar) return GR_MUAT;
    GR_MUAT = ambil('getGoogleReview', segar).then(function (d) { GR = d.status === 'ok' && Array.isArray(d.data) ? d.data : { gagal: d.status === 'ok' ? BELUM : (d.message || 'Gagal memuat data ulasan') }; return GR; });
    return GR_MUAT;
  }
  function bukaGR() { $('gr-tambah').hidden = !KELOLA_KONTEN; if (!GR) $('gr-isi').innerHTML = '<div class="card"><div class="loading">Memuat data ulasan…</div></div>'; muatGR().then(renderGR); }
  // minggu ke-i ke belakang (0 = minggu ini): angka terakhir di minggu itu dan selisihnya dari catatan sebelum minggu itu
  function mingguGR(n) {
    var s0 = senin(moonaToday()), out = [];
    for (var i = n - 1; i >= 0; i--) {
      var a = tambah(s0, -7 * i), b = tambah(a, 6), dalam = GR.filter(function (x) { return x.tanggal >= a && x.tanggal <= b; }), sebelum = GR.filter(function (x) { return x.tanggal < a; });
      var akhir = dalam[dalam.length - 1], awal = sebelum[sebelum.length - 1], dasar = awal || (dalam.length > 1 ? dalam[0] : null);
      var jarak = awal && akhir ? Math.round(selisihHari(senin(awal.tanggal), a) / 7) : 1;
      out.push({ a: a, b: b, akhir: akhir, naik: akhir && dasar ? akhir.jumlah - dasar.jumlah : null, dRating: akhir && dasar ? Math.round((akhir.rating - dasar.rating) * 10) / 10 : null, jarak: jarak });
    }
    return out;
  }
  function renderGR() {
    var el = $('gr-isi'); if (!el || !GR) return;
    if (GR.gagal) { el.innerHTML = '<div class="lv-info bad">' + esc(GR.gagal) + '</div>'; return; }
    if (!GR.length) { el.innerHTML = '<div class="card kt-kosong"><b>Belum ada catatan Google review</b><p>Buka profil Moona Architect di Google Maps, lihat rating dan jumlah ulasannya, lalu catat di sini seminggu sekali. Kenaikan per minggu dihitung otomatis mulai catatan kedua.</p>' + (KELOLA_KONTEN ? '<button class="btn btn-primary" type="button" data-kt="gr-tambah">Catat ulasan pertama</button>' : '') + '</div>'; return; }
    var mg = mingguGR(12), kini = mg[11], lalu = mg[10], akhir = GR[GR.length - 1], sejak = selisihHari(akhir.tanggal, moonaToday()), html = '';
    var empat = mg.slice(8).filter(function (x) { return x.naik !== null; }), rata = empat.length ? jumlah(empat, 'naik') / empat.reduce(function (t, x) { return t + x.jarak; }, 0) : null;
    if (!kini.akhir) html += '<div class="lv-info warn">Minggu ini belum dicatat. Catatan terakhir ' + esc(tgl(akhir.tanggal, { day: 'numeric', month: 'long' })) + ' (' + sejak + ' hari lalu).</div>';
    var target = akhir.rating < 4.9 ? Math.round((Math.floor(akhir.rating * 10) + 1)) / 10 : null, butuh = target && akhir.jumlah ? Math.ceil(akhir.jumlah * (target - 0.05 - akhir.rating) / (5 - (target - 0.05))) : 0;
    html += kpiHtml([
      ['Rating sekarang', akhir.rating.toLocaleString('id-ID', { minimumFractionDigits: 1 }) + ' <span class="kt-bt5" aria-hidden="true">★</span>', target && butuh > 0 ? 'Sekitar ' + ang(butuh) + ' ulasan bintang 5 lagi untuk ' + target.toLocaleString('id-ID', { minimumFractionDigits: 1 }) : 'dicatat ' + tgl(akhir.tanggal), ''],
      ['Total ulasan', ang(akhir.jumlah), 'dicatat ' + tgl(akhir.tanggal), ''],
      ['Naik minggu ini', kini.naik === null ? '–' : (kini.naik > 0 ? '+' : '') + ang(kini.naik), kini.naik === null ? 'belum ada dua catatan untuk dibandingkan' : lalu.naik !== null ? 'minggu lalu ' + (lalu.naik > 0 ? '+' : '') + ang(lalu.naik) : kini.jarak > 1 ? 'sejak ' + kini.jarak + ' minggu lalu' : 'dari catatan sebelumnya', kini.naik > 0 ? 'ok' : kini.naik < 0 ? 'bad' : ''],
      ['Rata-rata per minggu', rata === null ? '–' : (rata > 0 ? '+' : '') + (Math.round(rata * 10) / 10).toLocaleString('id-ID'), '4 minggu terakhir', '']
    ]);
    if (mg.some(function (x) { return x.naik !== null; })) html += '<div class="kt-grid satu">' + batang('Ulasan baru per minggu', '12 minggu terakhir, Senin–Minggu', mg.map(function (x) { return { x: tgl(x.a), v: x.naik || 0, tip: rentang(x.a, x.b) + ': ' + (x.naik === null ? 'belum dicatat' : (x.naik > 0 ? '+' : '') + x.naik + ' ulasan, total ' + x.akhir.jumlah) }; }), { semua: true, awalan: true }) + '</div>';
    html += '<div class="card"><div class="kt-gh kt-gh-pad"><b>Catatan per minggu</b><span>klik baris untuk mengubah</span></div><div style="overflow-x:auto"><table class="kt-tabel"><thead><tr><th>Tanggal dicatat</th><th>Minggu</th><th class="r">Rating</th><th class="r">Total ulasan</th><th class="r">Kenaikan</th><th>Catatan</th><th>Oleh</th></tr></thead><tbody>' + GR.slice().reverse().map(function (x, i, arr) {
      var b = arr[i + 1], nk = b ? x.jumlah - b.jumlah : null, s = senin(x.tanggal);
      return '<tr' + (KELOLA_KONTEN ? ' data-kt="gr-ubah" data-id="' + esc(x.id) + '" style="cursor:pointer"' : '') + '><td><b>' + esc(tgl(x.tanggal, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })) + '</b></td><td>' + rentang(s, tambah(s, 6)) + '</td><td class="r">' + x.rating.toLocaleString('id-ID', { minimumFractionDigits: 1 }) + (b && x.rating !== b.rating ? '<small class="' + (x.rating > b.rating ? 'ok' : 'bad') + '">' + (x.rating > b.rating ? '+' : '−') + Math.abs(Math.round((x.rating - b.rating) * 10) / 10).toLocaleString('id-ID') + '</small>' : '') + '</td><td class="r"><b>' + ang(x.jumlah) + '</b></td><td class="r">' + (nk === null ? '<span class="lm">–</span>' : '<span class="lv-chip ' + (nk > 0 ? 'lv-ok' : nk < 0 ? 'lv-no' : 'lv-abu') + '">' + (nk > 0 ? '+' : '') + nk + '</span>') + '</td><td>' + esc(x.catatan) + '</td><td class="lm">' + esc(x.oleh) + '</td></tr>';
    }).join('') + '</tbody></table></div></div>';
    el.innerHTML = html;
  }
  var GRE = null;
  function bukaFormGR(x) {
    GRE = x || null; $('gf-judul').textContent = x ? 'Ubah catatan Google review' : 'Catat Google review';
    $('gf-tgl').value = x ? x.tanggal : moonaToday(); $('gf-tgl').max = moonaToday();
    var a = Array.isArray(GR) && GR.length ? GR[GR.length - 1] : null;
    $('gf-rating').value = x ? String(x.rating).replace('.', ',') : ''; $('gf-jumlah').value = x ? x.jumlah : ''; $('gf-catatan').value = x ? x.catatan : '';
    $('gf-rating').placeholder = a ? 'terakhir ' + String(a.rating).replace('.', ',') : '4,9'; $('gf-jumlah').placeholder = a ? 'terakhir ' + a.jumlah : 'mis. 87';
    $('gf-hapus').hidden = !x; $('gf-hapus').textContent = 'Hapus'; $('gf-err').hidden = true; $('modal-review').classList.add('open');
    setTimeout(function () { $(x ? 'gf-jumlah' : 'gf-rating').focus(); }, 30);
  }
  function simpanGR() {
    var b = $('gf-simpan'), err = $('gf-err'); err.hidden = true;
    var body = { action: 'simpanGoogleReview', tanggal: $('gf-tgl').value, rating: $('gf-rating').value.trim(), jumlah: $('gf-jumlah').value.trim(), catatan: $('gf-catatan').value.trim() }; if (GRE) body.id = GRE.id;
    if (!body.rating || !body.jumlah) { err.textContent = 'Isi rating dan jumlah ulasan'; err.hidden = false; return; }
    b.disabled = true; kirim(body).then(function (d) { b.disabled = false; if (d.status !== 'ok') { err.textContent = /tidak dikenal/i.test(d.message || '') ? BELUM : (d.message || 'Gagal menyimpan'); err.hidden = false; return; } closeModal('modal-review'); showToast('Google review tercatat'); muatGR(true).then(renderGR); });
  }
  var hapusSiap = 0;
  function hapusGR() {
    if (!GRE) return; if (Date.now() - hapusSiap > 5000) { hapusSiap = Date.now(); $('gf-hapus').textContent = 'Yakin? Klik lagi'; return; }
    kirim({ action: 'hapusGoogleReview', id: GRE.id }).then(function (d) { if (d.status !== 'ok') { $('gf-err').textContent = d.message; $('gf-err').hidden = false; return; } closeModal('modal-review'); showToast('Catatan dihapus'); muatGR(true).then(renderGR); });
  }

  // ════════ KEJADIAN ════════
  $('tt-unggah').addEventListener('click', bukaUnggah);
  $('gr-tambah').addEventListener('click', function () { bukaFormGR(null); });
  $('tu-file').addEventListener('change', function () { terimaFile(this.files); });
  var dz = $('tu-drop');
  ['dragenter', 'dragover'].forEach(function (n) { dz.addEventListener(n, function (e) { e.preventDefault(); dz.classList.add('on'); }); });
  ['dragleave', 'drop'].forEach(function (n) { dz.addEventListener(n, function (e) { e.preventDefault(); dz.classList.remove('on'); }); });
  dz.addEventListener('drop', function (e) { terimaFile(e.dataTransfer && e.dataTransfer.files); });
  $('tu-simpan').addEventListener('click', simpanTT); $('tk-simpan').addEventListener('click', simpanTaut);
  $('gf-simpan').addEventListener('click', simpanGR); $('gf-hapus').addEventListener('click', hapusGR);
  function klik(e) {
    var t = e.target.closest('[data-kt]'); if (!t) return; var a = t.getAttribute('data-kt'), id = t.getAttribute('data-id');
    if (a === 'unggah') bukaUnggah(); else if (a === 'lagi') { UI.lagi = !UI.lagi; renderTT(); } else if (a === 'taut') bukaTaut(id); else if (a === 'buka-konten') openDetail(id);
    else if (a === 'gr-tambah') bukaFormGR(null); else if (a === 'gr-ubah') bukaFormGR(GR.filter(function (x) { return x.id === id; })[0]);
  }
  $('tt-isi').addEventListener('click', klik); $('gr-isi').addEventListener('click', klik);
  $('tt-isi').addEventListener('change', function (e) { var a = e.target.getAttribute('data-kt'); if (a === 'urut' || a === 'lingkup') { UI[a] = e.target.value; renderTT(); } });
  // petunjuk angka di grafik batang (sentuh / arahkan / fokus)
  var tip = document.createElement('div'); tip.className = 'kt-tip'; tip.setAttribute('role', 'status'); document.body.appendChild(tip);
  function tampilTip(e) { var b = e.target.closest && e.target.closest('.kt-b'); if (!b) { tip.classList.remove('on'); return; } var r = b.getBoundingClientRect(); tip.textContent = b.getAttribute('data-tip'); tip.classList.add('on'); var w = tip.offsetWidth; tip.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px'; tip.style.top = Math.max(8, r.top - tip.offsetHeight - 6) + 'px'; }
  document.addEventListener('mouseover', tampilTip); document.addEventListener('focusin', tampilTip); document.addEventListener('click', tampilTip); window.addEventListener('scroll', function () { tip.classList.remove('on'); }, true);

  moonaSaatDataBaru(function () { var j = []; if (TT && !TT.gagal) j.push(muatTT(true).then(function () { if ($('tab-tiktok').style.display !== 'none') renderTT(); })); if (GR && !GR.gagal) j.push(muatGR(true).then(function () { if ($('tab-review').style.display !== 'none') renderGR(); })); return Promise.all(j); });
  window.MoonaKonten = {
    bukaTikTok: bukaTT, bukaReview: bukaGR, bacaFile: bacaFile, tanggal: tanggalTT, waktuVideo: waktuVideo,
    siap: function () { return muatTT().then(function () { if (TT && TT.video && TT.video.length) renderBoard(); }); },
    // baris angka TikTok untuk kartu konten
    angka: function (c) { if (!TT || !TT.video) return ''; var id = idVideo(p(c, 'LinkPost')); if (!id) return ''; var v = TT.video.filter(function (x) { return x.id === id; })[0]; return v ? ang(v.views) + ' views, interaksi ' + pct(er(v)) : ''; }
  };
})();
