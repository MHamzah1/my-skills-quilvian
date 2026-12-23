---
name: quilvian-uji-user-guide
description: >-
  Menguji satu menu, sub modul, atau alur kerja Quilvian di browser yang
  terlihat pengguna dengan akun testing, lalu membuat paket dokumennya, yaitu
  test case Excel, analisis kesiapan master data, temuan, rekaman layar, video
  edukasi, dan User Guide PDF bergambar berbahasa sehari-hari untuk client
  rumah sakit. Data uji dibuat lewat layar aplikasi di server dev atau
  localhost. Gunakan ketika pengguna meminta "buatkan test case dan user
  guide", "testing menu ini lalu buat panduan", "buat user guide PDF dengan
  screenshot", atau meminta rekaman uji untuk edukasi. Bukan untuk memeriksa
  kode sesudah implementasi, yang memakai quilvian-testing.
---

# Uji Menu dan Buat User Guide

Satu kali jalan untuk satu menu, sub modul, atau alur kerja Quilvian. Hasil akhirnya:

| Hasil | Berkas |
| --- | --- |
| Test case, kesiapan master data, temuan, ringkasan | `Test_Case_<Judul>.xlsx` |
| User Guide untuk **client**, dengan screenshot bernomor | `User_Guide_<Judul>.pdf` |
| Bahan edukasi | rekaman layar (GIF atau video) dan `Video_Edukasi_<Judul>.mp4` |

User Guide disampaikan ke client, yaitu pengguna rumah sakit yang bukan orang teknis. Excel test case beserta temuannya untuk tim internal; jangan dikirim ke client.

Untuk memeriksa hasil kode sesudah implementasi (lint, unit test, build, uji tanpa menulis database), pakai skill `quilvian-testing`. Skill ini memang membuat data uji lewat layar aplikasi, jadi hanya untuk server dev atau localhost.

## Yang dibutuhkan dari pengguna

1. **Menu** yang diuji. Bila tidak disebut, tanyakan.
2. **Alamat web.** Bawaannya `https://dev.quilvian-mmchospital.com/`. Hanya untuk server dev atau localhost, tidak pernah produksi.
3. **Akun testing** untuk setiap peran: pembuat dan **semua** tahap penyetuju. Jangan memakai SuperAdmin kecuali diminta, karena izin penuhnya menutupi masalah hak akses.

Bila akun suatu tahap belum ada, kerjakan bagian yang bisa, tandai sisanya `Belum diuji`, lalu minta akunnya.

## Alur kerja

### 1. Petakan alur

- Baca controller, DTO, dan service backend menu itu, serta view frontend-nya. Kumpulkan kolom wajib, batas nilai, pesan validasi, status, dan syarat perpindahan status.
- Catat urutan menu dan dokumen mana yang membentuk data untuk dokumen lain.
- Cari bentrokan antardokumen. Contoh nyata: pengajuan di luar formasi yang disetujui lebih dulu membentuk formasi, sehingga batch formasi awal untuk unit, jabatan, dan tanggal yang sama berisiko gagal di persetujuan akhir. Pakai pasangan data berbeda, atau tuntaskan batch lebih dulu.

### 2. Periksa kesiapan master data

Buka layar masternya tanpa mengubah apa pun: rumah sakit, unit, jabatan, grade, definisi workflow, **langkah workflow di semua halaman daftar**, penyetuju tiap tahap, dan pengaturan menu. Beri status `Siap`, `Perlu dicek`, `Perlu perbaikan`, `Belum ada`, atau `Belum diperiksa`.

Bila master data kurang, laporkan. Jangan menambah atau mengubah master data tanpa izin pengguna.

### 3. Susun test case

Setiap aksi utama minimal punya satu kasus positif, ditambah kasus negatif yang relevan: isian kosong, tanggal terbalik, data ganda, melebihi batas, tombol yang harus nonaktif, dan tolak tanpa alasan. Kasus yang tidak bisa dijalankan tetap ditulis dengan status `Belum diuji` beserta alasannya.

### 4. Uji di browser yang terlihat pengguna

Pilih browser sesuai lingkungan. Rinciannya di [references/panduan-browser.md](references/panduan-browser.md).

- Beri awalan **"Data uji"** atau nomor `UJI/...` pada data yang dibuat.
- Isi hanya lewat layar aplikasi. Jangan menulis langsung ke database.
- Proses hanya data uji buatan sesi ini. Jangan mengubah, menyetujui, atau menghapus data lama.
- Dokumen contoh, misalnya SK, harus bertuliskan jelas bahwa itu dokumen contoh untuk testing.
- Isi kolom yang akan tampil di User Guide dengan contoh yang wajar. Tanda data uji cukup di nomor dokumen atau catatan yang tidak ikut terpotret.
- Ambil screenshot **sebelum** dan **sesudah** setiap aksi penting, tanpa pesan kesalahan sisa kasus negatif. Screenshot itulah bahan User Guide.
- Rekam layar per alur kerja. Jangan merekam saat mengisi sandi.
- Catat hasil aktual apa adanya, termasuk nomor dokumen dan bunyi pesan.

Kegagalan karena salah klik atau skrip bukan temuan aplikasi. Ulangi dulu sebelum menulis `Gagal`.

### 5. Tulis data dokumen

Salin [references/contoh-data.json](references/contoh-data.json) menjadi `data.json`, lalu isi. Penjelasan tiap kolom ada di [references/format-data.md](references/format-data.md).

- `status` hanya boleh `Lulus`, `Lulus dengan catatan`, `Gagal`, atau `Belum diuji`.
- Temuan yang hanya dibaca dari kode ditulis bersumber "Dari kode, belum diuji".
- User Guide ditulis menurut [references/bahasa-client.md](references/bahasa-client.md). Baca berkas itu sebelum menulis bagian `guide`.

### 6. Buat dokumen

```bash
node "<folder skill ini>/scripts/buat-dokumen.mjs" semua data.json <folder-keluaran>
```

Mode lain: `testcase`, `guide`, `video`. Skrip [scripts/buat-dokumen.mjs](scripts/buat-dokumen.mjs) butuh Node.js dan Google Chrome. Video juga butuh ffmpeg; bila tidak ada, Excel dan PDF tetap jadi.

Bila bekerja di komputer pengguna dan ia tidak menyebut folder lain, simpan screenshot, `data.json`, dan hasilnya di `QuilvianSystemFrontendDev/test-with-agy/user-guide/<nama-menu>/`.

### 7. Periksa hasil

Buka PDF dan lihat setiap halamannya: kotak merah harus tepat di tombol, gambar terbaca, dan tidak ada langkah yang terpisah jauh dari gambarnya. Baca sekali lagi sebagai orang yang belum pernah membuka menu itu: apakah jelas gunanya, langkahnya, dan hasilnya. Pastikan gambar tidak menampilkan tulisan "Data uji", pesan kesalahan sisa pengujian, atau nama pegawai. Cocokkan jumlah di lembar Ringkasan dengan test case. Pastikan tidak ada sandi di dokumen mana pun.

## Laporan akhir

1. Satu kalimat hasil: alur sudah tuntas atau belum, dan apa yang menahannya.
2. Jumlah test case per status.
3. Letak dokumen dan rekaman.
4. Temuan terpenting beserta sumber buktinya.
5. Data uji yang tertinggal di server beserta statusnya.
6. Bagian User Guide yang menjelaskan langkah yang belum diuji, supaya pengguna memutuskan apakah panduan sudah boleh dikirim ke client.
7. Hal yang perlu diputuskan atau disediakan pengguna.

## Batasan

- Sandi tidak pernah ditulis di dokumen, skrip, `data.json`, atau laporan.
- Jangan menulis `Lulus` untuk kasus yang tidak dijalankan.
- Jangan mengubah pengaturan, peran, atau master data tanpa izin.
- Jangan mengklaim memeriksa database bila hanya melihat layar aplikasi.
