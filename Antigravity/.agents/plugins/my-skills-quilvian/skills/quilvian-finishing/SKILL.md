---
name: quilvian-finishing
description: >-
  Merapikan halaman Quilvian (sistem rumah sakit) satu per satu menurut menu
  supaya seragam — halaman tabel mengikuti contoh Unit Layanan (judul, kartu
  ringkasan, judul tabel dengan tombol Tambah di kanan, penyaring, tabel, klik
  dua kali ke detail) dan halaman detail mengikuti contoh Detail Departemen —
  sambil mencatat status setiap halaman di register
  STATUS_FINISHING_HALAMAN.md sehingga sesi berikutnya tahu mana yang sudah
  selesai. Gunakan ketika pengguna meminta "finishing", "rapikan
  halaman/tabel/menu ini", "samakan dengan Service Unit" atau "samakan dengan
  Detail Departemen", bertanya "halaman mana yang sudah/belum selesai", atau
  menyebut lanjut ke halaman berikutnya. Bukan untuk fitur baru
  (quilvian-planning) atau bug (quilvian-plan-repair).
---

# Finishing Halaman Quilvian

Tujuan: setiap halaman menu tampil dan bekerja dengan susunan yang sama, dan statusnya selalu tercatat.
Finishing hanya mengubah **susunan dan tampilan**. Data yang dikirim, izin, perhitungan, dan alur
persetujuan tidak berubah.

| Jenis halaman | Contoh acuan | Aturan lengkap |
| --- | --- | --- |
| Tabel | Unit Layanan, `/health-services/master-data/service-unit` | [references/standar-halaman-tabel.md](references/standar-halaman-tabel.md) |
| Detail | Detail Departemen, `/hr/master-data/organization/departments/[id]` | [references/standar-halaman-detail.md](references/standar-halaman-detail.md) |

Gambar acuan: [contoh-halaman-tabel.png](references/contoh-halaman-tabel.png) dan
[contoh-halaman-detail.png](references/contoh-halaman-detail.png). Lihat gambarnya sebelum mengerjakan
halaman pertama.

## Selalu mulai dari register

Register: `NewQuilvianSystemBackend/docs/module-blueprints/<modul>/docs/STATUS_FINISHING_HALAMAN.md`.
Itulah ingatan pekerjaan ini. Jangan mengandalkan ingatan percakapan, dan jangan menyunting tabelnya
dengan tangan; pakai [scripts/status-finishing.mjs](scripts/status-finishing.mjs) dari root workspace:

```powershell
$S = "<folder skill ini>\scripts\status-finishing.mjs"
node $S sinkron                                   # cocokkan register dengan menu dan kode terbaru
node $S ringkas --grup "Siklus Kepegawaian"       # jumlah per status + halaman berikutnya
node $S periksa hr/recruitment/requisitions       # temuan satu halaman beserta berkas:baris
node $S tandai hr/recruitment/requisitions tabel dikerjakan "tombol dan ringkasan"
node $S tandai hr/recruitment/requisitions tabel selesai "lulus uji 17 Des"
node $S sebaran                                   # jenis temuan terbanyak di seluruh menu
```

Bawaannya modul SDM. Modul lain: tambahkan `--modul <folder modul> --menu "<nama menu di menu kiri>"`.
Alamat ditulis tanpa garis miring depan supaya tidak diubah bila memakai Git Bash.

| Status | Arti | Siapa yang mengisi |
| --- | --- | --- |
| ✅ Selesai | Sudah dirapikan **dan** lulus uji di browser | `tandai … selesai`; ditolak bila masih ada temuan utama |
| 🔧 Dikerjakan | Sedang dikerjakan, atau tertahan (tulis sebabnya) | `tandai … dikerjakan` |
| 🔍 Sesuai kode | Kodenya sudah mengikuti contoh, belum dilihat di browser | otomatis |
| ⬜ Belum | Masih ada temuan utama | otomatis |
| 💠 Desain khusus | Desain sendiri yang sudah disetujui pengguna | `tandai … khusus` + alasan |
| ➖ Tidak ada | Bukan halaman tabel, atau tidak punya halaman detail | otomatis |

Tanda ⚠️ pada hasil audit berarti halaman yang sudah selesai menyimpang lagi, misalnya sesudah merge.
Dahulukan halaman itu.

## Langkah per halaman

1. **Ingat.** `sinkron`, lalu `ringkas`. Bila pengguna tidak menyebut halaman, ambil yang berikutnya
   menurut urutan menu di grup yang sedang dikerjakan. Sebutkan ke pengguna halaman mana yang diambil.
2. **Tandai** `dikerjakan`, supaya sesi lain tidak mengambil halaman yang sama. Cek juga
   `git status --short`; jangan menimpa berkas yang sedang diubah orang lain.
3. **Periksa.** Jalankan `periksa`, baca view dan hook-nya, lalu baca controller dan DTO backend untuk
   tahu penyaring serta endpoint `summary` yang benar-benar ada.
4. **Rekam dulu** teks, tombol, dan tujuan klik halaman lama sebagai pembanding.
5. **Ubah** mengikuti referensi. Selesaikan temuan utama, dan temuan ringan di berkas yang sama.
   Sesuaikan unit test yang mengunci susunan lama, lalu sebutkan di laporan.
6. **Uji** dengan skill `quilvian-testing`. Daftar periksa khusus ada di akhir setiap referensi.
7. **Tandai** `selesai` dengan catatan singkat. Tabel dan detail ditandai terpisah.
8. **Lapor**, lalu lanjut ke halaman berikutnya bila pengguna meminta satu grup atau "sampai tuntas".

Satu kali jalan paling banyak satu grup menu. Uji penuh (unit test, build) cukup sekali di akhir grup;
lint dan uji browser tetap per halaman.

## Kapan berhenti dan bertanya

- **Langsung dikerjakan:** semua perubahan yang tertulis di referensi.
- **Buat planning dulu** (skill `quilvian-planning`): butuh endpoint atau kolom baru di backend, mengubah
  isi formulir, atau satu halaman harus dipecah menjadi dua.
- **Tanya pengguna:** halaman punya desain sendiri yang besar (misalnya profil Karyawan). Tawarkan
  menandainya `khusus` atau menyeragamkannya.
- **Bug yang ditemukan sambil jalan:** perbaiki bila kecil dan di berkas yang sama. Selain itu, skill
  `quilvian-plan-repair`.

## Laporan

1. Satu kalimat hasil: halaman apa yang selesai dan apakah uji lulus.
2. Tabel `Halaman | Bagian | Sebelum | Sesudah | Status`.
3. Angka register dari `ringkas`: berapa selesai, berapa belum, dan halaman berikutnya.
4. Hal yang tertahan beserta sebabnya, bila ada.

## Jangan

- Menandai `selesai` tanpa membukanya di browser. Bila server mati, biarkan `dikerjakan` dengan catatan
  "belum diuji di browser".
- Mengarang angka ringkasan dari satu halaman data, atau memasang penyaring yang tidak dibaca server.
- Mengubah komponen dasar di `base-features` demi satu halaman.
- `git commit/push/merge`, migration, menulis database, atau mematikan server milik pengguna.
