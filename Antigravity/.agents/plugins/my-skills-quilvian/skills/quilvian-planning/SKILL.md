---
name: quilvian-planning
description: >-
  Menyusun rencana implementasi Quilvian (sistem rumah sakit) yang konkret —
  keputusan berekomendasi, gambaran layar ASCII, daftar file dibuat/diubah,
  urutan fase, endpoint bergaya Swagger, rencana testing, dan di luar cakupan
  — lalu menyimpannya sebagai PLANNING_<TOPIK>.md di dokumen modul backend dan
  meminta lampu hijau. Gunakan sesudah analisis ketika pengguna meminta
  "buatkan planning", "rencana terbaik", atau "simpan planning dalam .md". Bukan
  roadmap atau blueprint multi-dokumen.
---

# Planning Quilvian

Satu rencana, satu dokumen. Rencana harus cukup konkret sehingga implementasi tinggal mengikuti, dan
cukup sederhana sehingga pemilik proses rumah sakit bisa menyetujuinya dalam sekali baca.

Planning untuk fitur baru, ubah desain, dan penataan ulang menu/modul. Masalah yang ditemukan saat
testing, atau bug pada layar yang sudah berjalan, memakai skill `quilvian-plan-repair`.

## Langkah

1. **Pastikan bahan analisis cukup.** Bila belum ada, jalankan skill `quilvian-analisis` lebih dulu
   (cukup bagian yang diperlukan). Cek DTO dan aturan validasi backend untuk setiap layar baru —
   rencana tidak boleh menjanjikan field yang tidak ada.
2. **Ambil keputusan sendiri bila ada default yang jelas.** Untuk keputusan yang benar-benar milik
   pengguna, tulis rekomendasi + alternatif di tabel keputusan, bukan pertanyaan terbuka.
3. **Tulis rencana di chat** dengan susunan pada bagian berikut.
4. **Simpan sebagai `.md`** memakai [references/template-planning.md](references/template-planning.md):
   - Lokasi baku: `NewQuilvianSystemBackend/docs/module-blueprints/<modul>/docs/PLANNING_<TOPIK>.md`
     (`<modul>` = folder modul yang sudah ada, misalnya `human-resource`; `<TOPIK>` huruf kapital
     dengan garis bawah, misalnya `PLANNING_RUANG_KERJA_SAYA_LAYANAN_MANDIRI.md`).
   - Lihat dulu isi folder `docs/` itu untuk mengikuti gaya penamaan yang ada.
   - Pekerjaan di luar modul rumah sakit: simpan di folder kerja yang bersangkutan.
   - Dokumen untuk pembaca lain (tim), jadi isinya berdiri sendiri: latar belakang + temuan analisis
     ikut ditulis, bukan hanya rencana.
5. **Minta lampu hijau** dalam satu kalimat ("balas *lanjut* untuk mulai Fase 1, atau sebutkan
   keputusan yang mau diganti"). Bila pengguna sudah meminta "kerjakan sampai tuntas", lanjut tanpa
   menunggu.

## Susunan rencana di chat

1. **Tujuan** — 1–2 kalimat.
2. **Gambaran layar** — ASCII box (data samaran) bila ada UI.
3. **Contoh di rumah sakit** — satu skenario singkat.
4. **Keputusan** — tabel `# | Hal | Rekomendasi | Alternatif`.
5. **Isi** — tabel fitur/tab/menu beserta sumber layar dan izin (`Resource:Action`).
6. **File dibuat dan diubah** — dua daftar, path relatif repo. Sebut bila backend tidak perlu diubah.
7. **Urutan pengerjaan** — fase bernomor; fase kecil yang bisa diuji sendiri.
8. **Testing** — daftar pemeriksaan (lint, unit, build, browser, ponsel, regresi komponen bersama).
9. **Di luar cakupan** — hal yang sengaja tidak dikerjakan beserta alasannya.

## Aturan isi

- Endpoint ditulis bergaya Swagger: judul grup = nilai `[Tags(...)]` persis, lalu tabel
  `Method | Path | Kegunaan | Hak akses`.
- Setiap layar baru menyebut aturan validasi backend yang relevan (contoh: "hari terakhir kerja harus
  sesudah hari ini") supaya validasi frontend bisa meniru.
- Sebut dampak ke unit test yang membaca isi berkas (test akan disesuaikan, bukan dibiarkan gagal).
- Sebut bila rencana menggantikan keputusan dokumen lama (misalnya planning menu yang "membekukan"
  sebuah grup).
- Status dokumen: `Rencana — keputusan bagian N menunggu persetujuan`. Sesudah implementasi, skill
  `quilvian-testing` mengubahnya dan menambah bagian "Hasil implementasi".

## Jangan

- Membuat roadmap, kartu task, blueprint, atau laporan task terpisah.
- Menulis rencana yang bergantung pada endpoint yang belum ada tanpa menyebutnya "perlu backend baru".
- Mengirim dokumen ke layanan luar atau mempublikasikannya.
