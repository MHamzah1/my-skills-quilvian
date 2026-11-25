---
name: quilvian-implementasi
description: >-
  Mengimplementasikan rencana Quilvian (sistem rumah sakit) yang sudah
  disetujui di QuilvianSystemFrontendDev (Next.js/JSX) dan, bila perlu,
  NewQuilvianSystemBackend (.NET) — memakai base component, hook data,
  service, dan pola ruang kerja yang sudah ada, menyalin aturan validasi
  backend ke form, serta menghindari jebakan yang sudah diketahui (CRLF, lebar
  ConfirmModal, sel tabel dua baris, Suspense useSearchParams, dan lainnya).
  Gunakan ketika planning sudah disetujui ("lanjut", "kerjakan", "setujui"),
  ketika dokumen Plan & Repair sudah ditulis, atau pengguna meminta perubahan
  kode Quilvian yang jelas. Tidak melakukan commit, migration, atau penulisan
  database.
---

# Implementasi Quilvian

Kerjakan rencana — `PLANNING_*.md` yang disetujui atau dokumen `plan-repair-NNN-*.md` — dengan pola
yang sudah ada di repo, bukan pola baru. Dua referensi wajib dibaca sebelum menulis kode UI:

- [references/pola-frontend.md](references/pola-frontend.md) — potongan kode baku (data, aksi, form,
  tabel, modal, ruang kerja, menu, redirect).
- [references/jebakan.md](references/jebakan.md) — kesalahan nyata yang sudah pernah terjadi beserta
  perbaikannya.

## Langkah

1. **Cek kondisi repo.** `git status --short` dan `git log --oneline -3` di setiap repo yang akan
   disentuh. Catat berkas yang sudah berubah sebelum Anda mulai; jangan menimpa pekerjaan orang lain.
2. **Baca dulu, tulis kemudian.** Untuk setiap berkas yang diubah, baca bagian terkait. Untuk setiap
   endpoint, baca DTO request/response dan pesan validasi service backend.
3. **Urutan menulis** (setiap langkah bisa dicek sendiri):
   1. fungsi service di `src/lib/services/...` (konstanta base URL, `unwrap`);
   2. konstanta (status → label Indonesia + kunci StatusBadge, batas panjang teks, opsi select);
   3. hook pengendali (bila layar butuh data gabungan);
   4. view/komponen;
   5. route `src/app/.../page.jsx` tipis (+ `Suspense` bila memakai `useSearchParams`);
   6. sambungan: menu, panel profil, redirect alamat lama, konstanta rute lama;
   7. unit test yang memeriksa desain lama — ubah secara sengaja dan sebutkan di laporan.
4. **Form meniru aturan backend.** Pesan validasi di frontend menyebut aturan yang sama dengan service
   backend (wajib isi, rentang tanggal, jam selesai sesudah jam mulai, panjang maksimum). Payload
   persis mengikuti nama field DTO; kirim `idempotencyKey` untuk aksi kirim/batal bila DTO
   menerimanya.
5. **Bila backend perlu diubah:** ikuti controller/service terdekat; build ke folder scratch
   (`dotnet build -o <scratch>`) karena `bin` terkunci oleh backend yang sedang berjalan; jangan
   membuat atau menjalankan migration tanpa izin eksplisit.
6. **Selesai menulis** → lanjut ke skill `quilvian-testing`. Jangan menyatakan selesai sebelum diuji.

## Saat mengerjakan Plan & Repair

- Ubah hanya yang tertulis di dokumen plan-repair; perbaikan menyasar akar penyebab, bukan gejala.
- Perbarui kolom Status di register (`⏳` → `✅`) setiap satu perbaikan selesai.
- Menemukan masalah baru yang terkait → tambahkan sebagai baris M berikutnya di dokumen yang sama
  sebelum mengerjakannya.
- Selesai → uji ulang dengan skill `quilvian-testing`.

## Batasan

- Tanpa `git add/commit/push/merge/rebase`.
- Tanpa migration, tanpa eksekusi SQL tulis, tanpa mematikan dev server pengguna.
- Komponen bersama (mis. `ClinicalWorkspaceShell`) hanya diubah secara kompatibel: prop baru opsional
  dengan nilai bawaan lama. Gaya khusus satu layar ditaruh di CSS Module layar itu, bukan di CSS
  bersama.
- Teks UI Bahasa Indonesia; label status dari backend dipetakan ke label yang mudah dipahami.
- Tidak ada Tailwind; warna/spacing/typography hanya lewat token `var(--...)` di CSS Module atau
  utility Bootstrap yang memang ada (`text-start`, `d-flex`, `gap-2`, ...).
