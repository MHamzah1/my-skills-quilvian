---
name: quilvian-testing
description: >-
  Menguji hasil kerja Quilvian (sistem rumah sakit) secara nyata — ESLint pada
  file yang berubah dibanding HEAD, pemeriksa CSS proyek, unit test penuh
  dibanding baseline HEAD, npm run build di samping dev server, dan uji
  browser Chrome headed lewat CDP dengan akun uji, page.route untuk mencegat
  POST dan menyuntik data GET (tanpa menulis database), cek lebar ponsel 390
  px, lalu membawa kegagalan aplikasi ke lingkaran Plan & Repair (skill
  quilvian-plan-repair), menguji ulang, dan menulis hasil ke dokumen planning.
  Gunakan sesudah implementasi Quilvian, sesudah perbaikan Plan & Repair (uji
  ulang), atau ketika pengguna meminta "uji", "tes di browser", "pastikan
  tidak ada error".
---

# Testing Quilvian

Uji apa yang benar-benar diubah, bandingkan dengan HEAD supaya kegagalan lama tidak dikira regresi,
dan laporkan angka nyata. Kegagalan aplikasi dibawa ke lingkaran Plan & Repair (skill
`quilvian-plan-repair`), lalu diuji ulang sebelum laporan akhir.

Skenario per jenis layar ada di [references/skenario-uji.md](references/skenario-uji.md).

## Urutan

| No | Pemeriksaan | Cara | Lulus bila |
| ---: | --- | --- | --- |
| 1 | ESLint | `npx eslint <file/folder yang berubah>` dari root frontend; untuk file lama yang diubah, lint versi HEAD sebagai pembanding (`cmd /c "git show HEAD:<path> > src/__lintcheck_tmp/x.jsx"`, lint, lalu hapus folder sementara) | 0 error; peringatan tidak bertambah dibanding HEAD |
| 2 | Pemeriksa CSS | `node ../QuilvianEngineeringSkills/agents/rules/frontend/tools/check-css-usage.mjs <file jsx>` | 0 temuan di baris baru (temuan di baris lama dicatat, bukan diperbaiki diam-diam) |
| 3 | Unit test | `npm run test:unit`; baseline dengan [scripts/baseline-unit-test.ps1](scripts/baseline-unit-test.ps1) | Tidak ada test yang gagal sekarang tetapi lulus di HEAD (kecuali yang di-skip di baseline karena folder backend tidak ada di salinan HEAD — cek pesannya) |
| 4 | Build | `npm run build` di latar belakang (aman di samping `next dev` milik pengguna; Next 16 menaruh output dev di `.next/dev`) | `✓ Compiled successfully` dan exit 0; rute baru muncul di daftar rute |
| 5 | Browser | Lihat bagian berikut | Semua kasus PASS; screenshot sudah dilihat sendiri |
| 6 | Ponsel | [scripts/diag-mobile.mjs](scripts/diag-mobile.mjs) pada lebar 390 px | Tidak ada elemen yang melebarkan halaman |

Temuan pemeriksaan 1–4 pada kode yang baru ditulis sesi ini diperbaiki langsung (bagian dari
implementasi). Regresi unit test yang tidak disengaja dan setiap kegagalan aplikasi di pemeriksaan 5–6
adalah **masalah** → lingkaran Plan & Repair (langkah 9 uji browser).

## Uji browser (live, headed)

1. **Cek server.** Port 3000 (frontend) dan 7184/5107 (backend) biasanya milik pengguna dan sudah
   jalan — pakai itu. Jangan mematikannya. Bila backend mati, minta izin sebelum menyalakan (DB dev
   bersama, worker latar belakang ikut berjalan).
2. **Siapkan skrip.** Salin [scripts/cdp-lib.mjs](scripts/cdp-lib.mjs) dan
   [scripts/open-browser.ps1](scripts/open-browser.ps1) ke
   `QuilvianSystemFrontendDev/test-with-agy/scripts/` dengan awalan tugas, misalnya
   `rks-1124-lib.mjs` (skrip butuh `node_modules` proyek; bukti uji hanya boleh di `test-with-agy`).
   Tulis skrip skenario `<awalan>-01-<topik>.mjs` yang mengimpor lib tersebut.
3. **Buka Chrome** dengan port debug sendiri (`open-browser.ps1 -Port 9340 -Name <awalan>`) supaya
   tidak bentrok dengan jendela uji lain. Jendela dibiarkan terbuka agar pengguna bisa menonton.
4. **Akun uji** dibaca saat runtime oleh `account(key)` — jangan pernah menulis sandi di skrip/dokumen:
   - `superadmin` — semua izin, **tanpa** data pegawai (layanan mandiri menampilkan "belum terhubung").
   - `hrB_penyetuju` — punya data pegawai **dan** semua izin; akun utama untuk alur pegawai.
   - `bukanAtasan_nonAdmin` — pegawai biasa (bukan atasan, bukan admin); izinnya sempit (tanpa
     `MyLeaveRequest`), cocok menguji menu/tab yang harus tersembunyi.
   - `hartini` (Kepala Bagian SDM, penyetuju), `yudha` (Staf Adm. Kepegawaian), `endang` (Kepala
     Ruangan), `novi` (perawat biasa) dari `sdm-1125-data.json`; kepala unit `kepalaFarmasi`,
     `kepalaPendaftaran`, `kepalaPenunjang`, `kepalaRekamMedis`, `kepalaTi` dari
     `kdp-1210-atasan-data.json` — punya data pegawai, atasan langsung, dan izin penyetuju; dipakai
     menguji alur persetujuan dan menu yang harus tersembunyi. Akun UAT pkb (`atasan`, `asesor`,
     `relations`, `recruiter`, `manajer`, `bawahan`) sudah dihapus dari DB dev 10 Des 2026.
5. **Jangan menulis database.** Cegat setiap POST/PUT/DELETE dengan `mockJson(page, regex, "POST",
   responder, captured)` lalu periksa payload yang tertangkap terhadap DTO backend. Data yang belum ada
   di DB (cuti disetujui, panggilan kembali, dsb.) disuntik lewat GET tiruan dengan regex yang
   menyertakan `\?` agar hanya permintaan daftar yang tertangkap.
6. **Prioritas kasus:** P0 layar termuat tanpa galat/5xx/pesan Axios → P1 aturan bisnis & izin &
   payload → P2 validasi "data ngasal" (kosong, terlalu pendek, jam terbalik, tanggal di luar rentang)
   → P4 tampilan → P5 kenyamanan.
7. **Jalankan** dengan `node test-with-agy/scripts/<skenario>.mjs` (di PowerShell langsung jalan; bila
   memakai Git Bash awali `MSYS_NO_PATHCONV=1` untuk argumen `/...`). `check()` otomatis FAIL bila
   ada 5xx, `pageerror`, atau teks "Request failed with status code".
8. **Lihat screenshot** kasus penting dengan tool `read_file`. Lulus secara teknis belum tentu
   tampilannya benar (contoh: sel tabel menempel, modal sempit) — perbaiki yang terlihat salah.
9. **Kegagalan skrip vs kegagalan aplikasi.** Bila FAIL karena skrip (selector salah, Escape menutup
   modal), perbaiki skrip dan ulangi hanya kasus itu (variabel `ONLY` atau argumen). Bila karena
   aplikasi, itu **masalah**: selesaikan dulu kasus lain yang tidak terhalang, lalu jalankan skill
   `quilvian-plan-repair` (dokumen plan-repair → implementasi → uji ulang semua kasus yang terdampak).

## Uji ulang sesudah Plan & Repair

Jalankan kembali kasus yang gagal, kasus lain yang menyentuh berkas yang sama, dan pemeriksaan 1–4
untuk berkas yang berubah. Tulis angka nyata ke bagian "Uji ulang" dokumen plan-repair dan ubah
Status-nya. Masih gagal → putaran berikutnya (paling banyak dua putaran, lihat skill
`quilvian-plan-repair`).

## Sesudah lulus

1. Perbarui dokumen planning: ubah baris Status menjadi "Disetujui dan diimplementasikan <tanggal>" dan
   isi bagian **Hasil implementasi**: tabel penyimpangan dari rencana dan tabel hasil pengujian dengan
   angka nyata (jumlah kasus, PASS/FAIL, jumlah test gagal dibanding HEAD). Bila ada lingkaran
   perbaikan, tambahkan tabel masalah yang menautkan dokumen plan-repair-nya.
2. `git status --short` untuk daftar berkas berubah (dilaporkan, tidak di-commit).
3. Laporan akhir mengikuti format pada skill `quilvian-alur-kerja`.

## Jangan

- Menulis `PASS` untuk perintah yang tidak dijalankan.
- Menyalin isi `appsettings*.json` atau sandi ke chat/dokumen walau tercetak di keluaran test.
- Menyimpan skrip/screenshot di luar `QuilvianSystemFrontendDev/test-with-agy/`.
- Mematikan proses `chrome.exe` atau `next dev` yang bukan milik sesi ini.
