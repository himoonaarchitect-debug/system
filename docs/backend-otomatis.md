# Deploy backend otomatis (Apps Script dari GitHub)

Tujuannya: perubahan backend tidak perlu copy-paste ke editor lagi. Setelah aktif, setiap perubahan di folder `apps-script/` yang masuk ke branch `main` otomatis dikirim ke Apps Script, lalu dibuatkan versi baru di deployment yang sama. URL hub tidak berubah.

Workflow-nya ada di `.github/workflows/apps-script.yml`.

**Status: belum diaktifkan.** Selama belum aktif, deploy backend dilakukan manual lewat editor Apps Script, dan harus dari akun **hi.moonaarchitect@gmail.com** (lihat "Akun yang men-deploy" di bawah).

## Akun yang men-deploy = akun yang menjalankan server

Web app di-deploy dengan *Execute as: Me*. Artinya server berjalan atas nama **akun yang terakhir men-deploy**, bukan otomatis atas nama pemilik script. Akun itulah yang menyimpan foto laporan di Drive-nya dan tercatat sebagai pengubah spreadsheet.

- Sejak Version 35 (30 Nov 2026) server berjalan atas nama akun perusahaan **hi.moonaarchitect@gmail.com**.
- Kalau ada yang deploy atau rollback dari akun pribadi (misalnya akun Elvira atau Adhim), server ikut pindah ke akun pribadi itu. Jadi deploy manual, rollback, dan kunci deploy otomatis selalu pakai akun hi.moonaarchitect.
- Backup harian tidak terpengaruh deploy: pemicunya milik akun hi.moonaarchitect dan file backup masuk ke Drive akun itu.

## Aktivasi (sekali saja, ±10 menit)

Pakai akun **hi.moonaarchitect@gmail.com**, pemilik project Apps Script "Moona System". Kunci dari akun lain akan memindahkan server ke akun tersebut pada deploy pertama.

1. **Aktifkan Apps Script API.** Buka https://script.google.com/home/usersettings, lalu nyalakan "Google Apps Script API".
2. **Buat kunci akses.**
   - Di GitHub, buka repo ini → tombol **Code** → tab **Codespaces** → **Create codespace on main**. Ini terminal gratis yang jalan di browser.
   - Di terminal, jalankan: `npx @google/clasp@2.4.2 login --no-localhost`
   - Buka link yang muncul, login dengan akun hi.moonaarchitect@gmail.com, lalu klik **Izinkan**.
   - Browser akan diarahkan ke alamat `localhost` yang gagal dimuat. Itu normal. Salin seluruh alamat di address bar, tempel ke terminal, tekan Enter. Kalau terminal hanya meminta kode, tempel bagian setelah `code=` sampai sebelum tanda `&`.
   - Jalankan `cat ~/.clasprc.json` dan salin seluruh isinya.
   - Kalau punya laptop dengan Node.js, bisa juga `npx @google/clasp@2.4.2 login` di laptop, lalu salin isi file `.clasprc.json` di folder home.
3. **Simpan secret di GitHub.** Repo → **Settings** → **Secrets and variables** → **Actions** → **New repository secret**: nama `CLASPRC_JSON`, isi file dari langkah 2. ID project Apps Script sudah tertulis di workflow, jadi tidak perlu secret lain.
4. **Tarik kode dari editor.** GitHub → tab **Actions** → **Apps Script (backend)** → **Run workflow** → aksi **tarik** → **Run workflow**. Tunggu sampai centang hijau (±1 menit). Semua file di editor sekarang tersimpan di folder `apps-script/`. Per 30 Nov 2026 isinya hanya satu file (Code.gs, sama dengan `moona-v2-apps-script.js`); Fonnte belum dipakai.
5. **Kabari Claude.** Claude memindahkan isi `moona-v2-apps-script.js` ke file utama di `apps-script/` dan menghapus salinan lama, supaya kode backend hanya ada di satu tempat.
6. **Hapus Codespace-nya.** Code → Codespaces → titik tiga → Delete.

## Setelah aktif

- Perubahan backend cukup di-commit ke `apps-script/`. Deploy berjalan sendiri; hasilnya terlihat di tab Actions.
- Deploy manual: Actions → Apps Script (backend) → Run workflow → **deploy**.
- Rollback tetap sama, dari akun hi.moonaarchitect: editor Apps Script → Terapkan → Kelola deployment → pensil → pilih versi sebelumnya → Terapkan.
- Kalau ada yang mengubah kode langsung di editor, jalankan aksi **tarik** dulu sebelum deploy berikutnya. Tanpa itu, perubahan di editor akan tertimpa.
- Deploy pertama ditolak sampai aksi **tarik** pernah dijalankan. Ini sengaja, supaya kode yang hanya ada di editor tidak terhapus.

## Keamanan

- `CLASPRC_JSON` adalah kunci akses ke akun Google pemilik script. Simpan hanya sebagai secret GitHub; jangan dikirim lewat chat atau WhatsApp.
- Orang yang bisa mengubah workflow di repo ini secara teori bisa memakai kunci itu. Batasi akses tulis repo hanya untuk orang yang dipercaya.
- Kunci bisa dicabut kapan saja di https://myaccount.google.com/permissions (hapus akses "clasp"), lalu buat ulang lewat langkah 2.
- Web app, backup harian, dan foto laporan sudah berjalan di akun perusahaan hi.moonaarchitect@gmail.com (sejak 30 Nov 2026). Jaga supaya tetap begitu dengan aturan "akun yang men-deploy" di atas.
- Google membatasi 200 versi per script. Karena itu deploy otomatis hanya berjalan kalau ada perubahan di `apps-script/`.
