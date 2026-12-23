# Panduan Browser

## Memilih browser

| Lingkungan | Yang dipakai |
| --- | --- |
| Claude di aplikasi atau web, Chrome tersambung | Claude in Chrome. Bisa merekam GIF. |
| Claude Code atau Antigravity di Windows | Chrome headed lewat Playwright atau CDP, dengan `node_modules` milik `QuilvianSystemFrontendDev`. Bila skill `quilvian-testing` terpasang, pakai `open-browser.ps1` dan `cdp-lib.mjs` miliknya. |

Login Quilvian **mewajibkan izin lokasi**. Browser bawaan aplikasi Claude memblokirnya, jadi pakai Chrome. Pada Playwright, beri izin `geolocation` hanya bila pengguna setuju memakai lokasi contoh. Jangan mengakali pemeriksaannya.

## Login

- Pakai akun testing yang diberikan pengguna, di server dev atau localhost saja. Bila lingkungan melarang mengetik sandi, minta pengguna login sendiri.
- Setelah keluar lalu masuk dengan akun lain, halaman bisa kembali ke form login walau sesi sudah terbentuk (ditemukan 23 Des 2026). Buka langsung alamat menu, lalu cek nama di kanan atas. Uji ulang gejala ini; bila masih ada, catat sebagai temuan.
- Selalu pastikan nama akun di kanan atas sebelum membuat atau menyetujui dokumen.

## Kebiasaan layar Quilvian

- Pilihan (dropdown) punya kotak pencarian: klik, ketik, tunggu sekitar 2 detik, lalu pilih. Pencarian jabatan juga mencocokkan kelompoknya, jadi baca pilihannya sebelum mengklik.
- Kalender punya pilihan bulan dan tahun. Tahun dipilih dari daftar, bukan diketik.
- Notifikasi berhasil hilang dalam beberapa detik. Ambil screenshot 2 sampai 3 detik setelah klik.
- Footer menempel di bawah layar dan bisa menutupi isi. Gulir sebelum mengambil screenshot.
- Tata letak bergeser saat pesan validasi muncul. Ambil screenshot baru sebelum mengklik berdasarkan koordinat.
- Tombol `Ajukan` dan `Batalkan` berdekatan. Pastikan sasarannya sebelum mengklik.

## Merekam layar

- GIF Claude in Chrome menyimpan 50 frame terakhir saja. Buat satu rekaman per alur dan ekspor sebelum 45 aksi, supaya langkah awalnya tidak hilang.
- Beri nama berurutan: `01_<Alur>.gif`, `02_<Alur>.gif`.
- Pada Playwright, pakai `recordVideo` per alur.
- Video dari `buat-dokumen.mjs` disusun dari screenshot. Sebut apa adanya, jangan menyebutnya rekaman layar.

## Persetujuan berjenjang

- Setelah mengajukan, baca panel penyetuju untuk mengetahui semua tahap dan nama penyetujunya.
- Login sebagai penyetuju tahap pertama, buka Kotak Masuk Persetujuan, lalu proses hanya nomor dokumen uji.
- Sesudah setiap persetujuan, buka lagi dokumennya dan pastikan status serta data turunannya benar.
