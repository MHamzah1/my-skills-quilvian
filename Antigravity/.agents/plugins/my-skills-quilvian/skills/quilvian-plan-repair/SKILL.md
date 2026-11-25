---
name: quilvian-plan-repair
description: >-
  Lingkaran perbaikan Quilvian (sistem rumah sakit) bila testing menemukan
  masalah — Testing → Masalah → Plan & Repair (.md) → Implementasi → uji
  ulang. Mencatat gejala, bukti, dan akar penyebab sampai path:baris
  frontend/backend, memilih satu perbaikan berekomendasi, menyimpannya sebagai
  plan-repair-NNN-<topik>.md di folder docs/plan-repair modul backend, lalu
  mengimplementasikan dan menguji ulang sampai lulus. Gunakan ketika skill
  quilvian-testing menemukan kegagalan aplikasi (bukan kesalahan skrip uji),
  ketika pengguna melaporkan masalah dari uji mereka sendiri, atau ketika
  pengguna meminta "perbaiki bug/error ini" pada layar Quilvian yang sudah
  berjalan. Bukan untuk fitur baru atau ubah desain (itu quilvian-planning).
---

# Plan & Repair Quilvian

```text
Testing ──► Masalah ──► Plan & Repair (.md) ──► Implementasi ──► Testing ulang
   ▲                                                                  │
   └──────────────── masih gagal (paling banyak 2 putaran) ───────────┘
```

Satu putaran perbaikan = satu dokumen. Dokumen memuat masalah **dan** rencana perbaikannya sekaligus
(tidak ada dokumen issue terpisah), cukup ringkas untuk ditulis dalam beberapa menit, cukup jelas untuk
dibaca tim.

## Masalah atau bukan?

| Temuan | Masuk Plan & Repair? | Tindakan |
| --- | --- | --- |
| Skrip uji yang salah (selector, Escape menutup modal, waktu tunggu) | Tidak | Perbaiki skrip, ulangi kasus itu saja |
| Error lint/build/import pada kode yang baru ditulis di sesi ini | Tidak | Perbaiki langsung sebagai bagian implementasi; catat di "Hasil implementasi" planning |
| Perilaku aplikasi salah: galat/5xx, payload tidak cocok DTO, validasi beda dengan backend, menu/tab yang mestinya tersembunyi malah tampil (atau sebaliknya), tampilan rusak, halaman melebar di ponsel, unit test yang lulus di HEAD kini gagal | **Ya** | Ikuti langkah di bawah |
| Pengguna melaporkan masalah dari uji sendiri, atau bug di layar yang sudah berjalan | **Ya** | Ikuti langkah di bawah, mulai dari analisis singkat |
| Permintaan fitur baru atau ubah desain | Tidak | Skill `quilvian-planning` |
| Kegagalan yang sudah ada di HEAD dan di luar lingkup pekerjaan | Tidak diperbaiki diam-diam | Catat sebagai "masalah lama" di laporan; tawarkan Plan & Repair terpisah |

## Langkah

1. **Kumpulkan masalah satu putaran.** Selesaikan dulu kasus uji lain yang tidak terhalang, supaya
   semua masalah putaran ini masuk satu dokumen — bukan satu dokumen per kasus.
2. **Cari akar penyebab** dengan cara skill `quilvian-analisis` (cukup bagian yang perlu): gejala →
   bukti (screenshot `test-with-agy`, payload yang tertangkap, log backend `logs/*.json`, keluaran
   test) → baris penyebab `path:baris`. Pastikan penyebabnya kode baru atau sudah ada di HEAD
   (`git diff <path>`, `git show HEAD:<path>`).
3. **Pilih perbaikan.** Satu rekomendasi per masalah, paling sederhana dan paling dekat ke akar.
   Jangan menambal gejala (misalnya menyembunyikan pesan galat atau melonggarkan test). Alternatif
   ditulis satu baris bila memang ada.
4. **Simpan dokumen** memakai [references/template-plan-repair.md](references/template-plan-repair.md):
   - Lokasi: `NewQuilvianSystemBackend/docs/module-blueprints/<modul>/docs/plan-repair/plan-repair-NNN-<topik-kebab>.md`.
   - `NNN` = nomor terbesar di folder itu + 1, tiga digit. Lihat isi folder dulu; buat folder bila
     belum ada. Pekerjaan di luar modul rumah sakit: simpan di folder kerja yang bersangkutan.
   - Putaran berikutnya untuk masalah yang sama → tambah bagian "Putaran 2" di dokumen yang sama,
     bukan berkas baru.
   - Tautkan ke `PLANNING_*.md` asal bila ada; di planning itu, bagian "Hasil implementasi", tautkan
     balik ke dokumen plan-repair.
5. **Persetujuan.**
   - Perbaikan masih di dalam lingkup yang sudah disetujui (membuat rencana bekerja sebagaimana
     mestinya) → langsung lanjut tanpa bertanya.
   - Minta persetujuan dulu, dalam satu kalimat berisi rekomendasi, bila perbaikan: mengubah keputusan
     di planning, menambah atau mengubah endpoint/DTO backend yang tidak ada di rencana, butuh migration
     atau penulisan database, atau punya dua pilihan yang sama-sama masuk akal bagi pengguna.
   - Pengguna hanya melaporkan masalah tanpa meminta diperbaiki → tulis dokumen, lalu minta lampu hijau.
6. **Implementasi** dengan skill `quilvian-implementasi`; dokumen plan-repair menjadi rencananya.
   Perbarui kolom Status di register setiap satu perbaikan selesai.
7. **Uji ulang** dengan skill `quilvian-testing`: kasus yang tadi gagal, kasus lain yang menyentuh berkas
   yang sama, lalu pemeriksaan 1–4 (ESLint, CSS, unit test dibanding HEAD, build) untuk berkas yang
   berubah. Isi bagian "Uji ulang" dokumen dengan angka nyata dan ubah Status dokumen.
8. **Batas putaran.** Bila masalah yang sama masih gagal sesudah dua putaran, berhenti. Laporkan apa
   yang sudah dicoba, dugaan penyebab, dan pilihan berikutnya — jangan terus menambal.

## Laporan ke pengguna

Tambahkan bagian **Masalah & perbaikan** pada laporan akhir (format skill `quilvian-alur-kerja`): tabel
`Masalah | Penyebab | Perbaikan | Hasil uji ulang` plus tautan dokumen plan-repair.

Contoh kalimat: "Saat uji, tombol *Kirim ke Atasan* mengirim tanggal dalam format `25/11/2026`
sehingga backend menolak (400). Penyebabnya `leave-form.jsx:88` tidak mengubah tanggal ke
`YYYY-MM-DD`. Sudah diperbaiki; uji ulang 12/12 PASS."

## Jangan

- Membuat dokumen issue terpisah, roadmap, atau kartu task.
- Menyatakan masalah selesai sebelum uji ulang benar-benar dijalankan.
- Memperbaiki diam-diam kegagalan lama di HEAD yang di luar lingkup.
- `git commit/push/merge`, membuat atau menjalankan migration, atau menulis database.
