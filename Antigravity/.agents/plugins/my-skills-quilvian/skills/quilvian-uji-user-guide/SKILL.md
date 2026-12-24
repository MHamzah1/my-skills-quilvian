---
name: quilvian-uji-user-guide
description: >-
  Menguji semua layar dan aksi satu sub menu Quilvian di browser yang terlihat
  pengguna, lalu menentukan hasilnya. Bila aman, membuat User Guide PDF
  bergambar untuk client rumah sakit beserta rekaman layar. Bila ada error,
  menganalisis setiap masalah menurut jenisnya (data, hak akses, aturan
  proses, fungsi, atau tampilan) dan membuat laporan masalah. Data uji dibuat
  lewat layar aplikasi di server dev atau localhost. Gunakan ketika pengguna
  meminta "testing menu ini", "testing lalu buat user guide", "buatkan laporan
  error", "analisis jenis errornya", atau meminta uji ulang sesudah perbaikan.
  Bukan untuk memeriksa kode sesudah implementasi, yang memakai
  quilvian-testing.
---

# Uji Menu dan Buat User Guide

Satu kali jalan untuk **satu sub menu** Quilvian. Hasil pengujian menentukan dokumennya:

```text
Uji semua layar dan aksi di sub menu
├─ Aman       → User Guide untuk client + rekaman layar
└─ Ada error  → analisis setiap masalah → laporan masalah
                diperbaiki → uji ulang → aman → User Guide
```

| Hasil uji | Folder | Isi |
| --- | --- | --- |
| Aman | `User-Guide-<Judul>/` | `User_Guide_<Judul>.pdf`, rekaman layar, `Video_Edukasi_<Judul>.mp4`, `Test_Case_<Judul>.xlsx` |
| Ada error | `Laporan-Error-<Judul>/` | `Laporan_Error_<Judul>.pdf`, gambar tiap error, rekaman layar, `Test_Case_<Judul>.xlsx` |

User Guide disampaikan ke client, yaitu pengguna rumah sakit yang bukan orang teknis. Laporan masalah dan Excel test case untuk tim internal; jangan dikirim ke client.

**Aman** berarti semua aksi utama lulus, tidak ada aksi utama yang belum diuji, dan tidak ada masalah Tinggi atau Sedang yang masih terbuka. Masalah Rendah (tampilan kecil) tidak menahan User Guide, tetapi tetap dicatat. Penilaian berlaku per sub menu: sub menu yang aman boleh lanjut walaupun sub menu lain masih error.

Untuk memeriksa hasil kode sesudah implementasi (lint, unit test, build, uji tanpa menulis database), pakai skill `quilvian-testing`. Skill ini memang membuat data uji lewat layar aplikasi, jadi hanya untuk server dev atau localhost.

## Yang dibutuhkan dari pengguna

1. **Sub menu** yang diuji. Bila tidak disebut, tanyakan. Bila pengguna menyebut satu modul besar, pecah per sub menu.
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
- Uji **semua** layar dan aksi di sub menu itu. Bila satu alur tertahan error, catat, lalu lanjutkan bagian lain yang tidak bergantung padanya.
- Rekam layar per alur kerja sejak awal, karena rekaman juga menjadi bukti error. Jangan merekam saat mengisi sandi.
- Catat hasil aktual apa adanya, termasuk nomor dokumen dan bunyi pesan.

Kegagalan karena salah klik atau skrip bukan temuan aplikasi. Ulangi dulu sebelum menulis `Gagal`.

### 5. Analisis setiap error

Baca [references/analisis-masalah.md](references/analisis-masalah.md), lalu beri setiap masalah Tinggi dan Sedang satu jenis:

| Jenis | Artinya | Yang memperbaiki |
| --- | --- | --- |
| `Data belum siap` | Master data, alur persetujuan, atau pengaturan masih kosong atau saling bertentangan | Admin atau pemilik data |
| `Hak akses belum diatur` | Akun belum diberi izin yang dibutuhkan untuk tugasnya | Admin |
| `Aturan proses belum sesuai` | Proses berjalan, tetapi aturan rumah sakit tidak dijaga sistem | Developer |
| `Fungsi belum berjalan sesuai` | Tombol, perpindahan halaman, atau penyimpanan data memberi hasil yang salah | Developer |
| `Tampilan belum sesuai` | Prosesnya benar, tetapi angka, teks, atau tombol di layar menyesatkan | Developer |
| `Perlu pengecekan lanjutan` | Penyebabnya belum terbukti. Tulis apa yang masih harus dicek | Ditentukan setelah dicek |

Untuk jenis yang ditangani developer, sebutkan berkas dan baris kodenya. Pakai nama jenis persis seperti di tabel; jangan menulis "source code rusak" atau istilah yang menyalahkan.

Jangan menebak. Bila kodenya tidak bisa dibaca atau versinya mungkin berbeda dengan server dev, katakan begitu.

### 6. Tulis data dokumen

Salin [references/contoh-data.json](references/contoh-data.json) menjadi `data.json`, lalu isi. Penjelasan tiap kolom ada di [references/format-data.md](references/format-data.md).

- `status` hanya boleh `Lulus`, `Lulus dengan catatan`, `Gagal`, atau `Belum diuji`.
- Kasus yang bukan aksi utama diberi `"utama": false`. Jangan memakainya untuk meloloskan aksi yang sebenarnya penting.
- Temuan yang hanya dibaca dari kode ditulis bersumber "Dari kode, belum diuji".
- User Guide ditulis menurut [references/bahasa-client.md](references/bahasa-client.md). Tulis bagian `guide` hanya bila menu sudah aman.

### 7. Buat dokumen

```bash
node "<folder skill ini>/scripts/buat-dokumen.mjs" semua data.json <folder-induk>
```

Mode `semua` memeriksa syarat aman, lalu membuat laporan masalah **atau** User Guide, dalam folder bernama laporan itu. Mode lain: `testcase`, `laporan`, `guide`, `video`. Mode `guide` dan `video` menolak berjalan selama menu belum aman; jangan mengakalinya dengan mengubah status. Skrip [scripts/buat-dokumen.mjs](scripts/buat-dokumen.mjs) butuh Node.js dan Google Chrome. Video juga butuh ffmpeg; bila tidak ada, Excel dan PDF tetap jadi.

Folder induk bawaan di komputer pengguna adalah `ReportTestingInWebDev/`, yang sejajar dengan repo frontend dan backend. Setiap laporan punya satu folder; semua berkasnya langsung di dalam folder itu. Pindahkan rekaman layar ke folder yang sama, dan sebut namanya di kolom `rekaman`.

### 8. Uji ulang sesudah perbaikan

1. Jalankan lagi langkah pada setiap masalah, lalu alur lain yang memakai layar atau data yang sama.
2. Masalah yang sudah beres diisi `selesai`, misalnya `"Diuji ulang 26 Des 2026, lulus"`. Jangan dihapus dari daftar.
3. Perbarui status test case, lalu jalankan mode `semua` lagi. Bila sudah aman, ambil screenshot dan rekaman yang bersih untuk User Guide.

### 9. Periksa hasil

Pada laporan masalah, pastikan setiap error punya jenis, bukti, dan saran, dan gambarnya memang menunjukkan masalah itu.

Pada User Guide, buka PDF dan lihat setiap halamannya: kotak merah harus tepat di tombol, gambar terbaca, dan tidak ada langkah yang terpisah jauh dari gambarnya. Baca sekali lagi sebagai orang yang belum pernah membuka menu itu: apakah jelas gunanya, langkahnya, dan hasilnya. Pastikan gambar tidak menampilkan tulisan "Data uji", pesan kesalahan sisa pengujian, atau nama pegawai. Cocokkan jumlah di lembar Ringkasan dengan test case. Pastikan tidak ada sandi di dokumen mana pun.

## Laporan akhir

1. Satu kalimat hasil: aman atau ada error, dan apa yang menahannya.
2. Jumlah test case per status.
3. Letak dokumen dan rekaman.
4. Masalah terpenting beserta jenisnya, dan siapa yang menangani.
5. Data uji yang tertinggal di server beserta statusnya.
6. Hal yang perlu diputuskan atau disediakan pengguna.

## Batasan

- Sandi tidak pernah ditulis di dokumen, skrip, `data.json`, atau laporan.
- Jangan menulis `Lulus` untuk kasus yang tidak dijalankan.
- Jangan membuat User Guide untuk sub menu yang masih punya masalah terbuka.
- Skill ini melaporkan masalah, bukan memperbaiki kode atau data. Perbaikan dikerjakan terpisah setelah pengguna setuju.
- Jangan mengubah pengaturan, peran, atau master data tanpa izin.
- Jangan mengklaim memeriksa database bila hanya melihat layar aplikasi.
