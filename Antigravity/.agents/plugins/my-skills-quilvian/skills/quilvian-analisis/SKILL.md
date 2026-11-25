---
name: quilvian-analisis
description: >-
  Analisis berbukti untuk layar, menu, atau fitur Quilvian (sistem rumah sakit)
  — menelusuri dari tampilan di layar ke route Next.js, view, service, sampai
  controller/DTO/service backend .NET, memeriksa rute yang 404, fungsi service
  yang tidak dipakai, izin yang menyembunyikan menu, dan dokumen keputusan yang
  membatasi perubahan. Gunakan ketika pengguna menyerahkan screenshot atau
  keluhan, bertanya "apakah X berguna/benar", atau meminta "coba analisis"
  sebuah modul Quilvian sebelum ada rencana. Hasilnya temuan di chat, bukan
  dokumen.
---

# Analisis Quilvian

Tujuan: menjawab pertanyaan pengguna dengan bukti dari kode, lalu memberi rekomendasi yang siap
dijadikan planning. Analisis tidak mengubah berkas apa pun.

Peta lokasi kode ada di [references/peta-kode.md](references/peta-kode.md) — baca lebih dulu bila
belum hafal struktur repo.

## Langkah

1. **Pahami permintaan.** Dari screenshot/teks, tentukan layar mana, siapa penggunanya (perawat,
   dokter, staf SDM, pasien), dan pertanyaan sebenarnya.
2. **Temukan titik masuk** layar itu: butir menu (`src/utils/menu-sidebar/menu-items.jsx`), panel
   profil (`user-profile-sidebar.jsx`), tombol pintas, atau tautan di layar lain. Catat setiap
   `pathname`/`router.push`.
3. **Pastikan rute benar-benar ada.** Jalankan
   [scripts/cek-rute.ps1](scripts/cek-rute.ps1) dengan daftar alamat. Rute tanpa `page.jsx` = 404,
   kecuali dialihkan di `next.config.js` (`redirects()`) atau `src/proxy.js`. Cek keduanya.
4. **Telusuri sampai backend.** `page.jsx` → view → hook/service → endpoint → controller backend:
   `[Route]`, `[Tags]`, `[AccessPermission(Resource, Action)]`, DTO request/response, pesan validasi
   di service, dan konstanta status. Untuk setiap fungsi service frontend, cari dengan `git grep`
   atau `Select-String` apakah ada view yang memanggilnya — fungsi yang tidak dipanggil berarti
   fitur tanpa layar.
5. **Cek perilaku tersembunyi:**
   - Izin: `requiredPermission` pada menu, `useStrictPermissions`/`usePermission` di view, dan
     `filterMenuItemsByRole`. Butir tanpa `requiredPermission` tampil untuk semua orang.
   - Data akun: banyak layanan mandiri butuh `WorkforceProfileId`; akun tanpa data pegawai mendapat 404.
   - Fungsi yang selalu melempar galat (`createHrUnavailableError`) padahal endpoint penggantinya ada.
   - Payload yang tidak cocok dengan DTO backend (nama field, ID vs tanggal).
6. **Cek batasan dokumen.** Cari keputusan sebelumnya di
   `NewQuilvianSystemBackend/docs/module-blueprints/<modul>/docs/` (mis. `PLANNING_*.md` yang
   "membekukan" menu) dan `00-interview-decisions.md`. Perubahan yang bertentangan harus disebut.
7. **Cek unit test** yang menyebut berkas/rute terkait (`QuilvianSystemFrontendDev/tests/unit/`) —
   mereka akan ikut terdampak bila desain berubah.
8. **Cek kerja paralel:** `git status --short` dan `git log --oneline -3` di repo terdampak.

## Bentuk jawaban di chat

1. **Jawaban singkat** (2–4 kalimat) atas pertanyaan pengguna.
2. **Kondisi sekarang** — tabel (pintu masuk / lokasi / isi / kondisi).
3. **Temuan** — tabel per masalah dengan bukti `path:baris` dan dampaknya. Pisahkan "rusak" dari
   "kurang ideal".
4. **Contoh di rumah sakit** — satu skenario nyata, "hari ini" vs "sesudah diperbaiki".
5. **Rekomendasi** — bernomor, paling sederhana dulu.
6. **Langkah berikutnya** — satu kalimat: "balas *buatkan planning*" untuk fitur baru/ubah desain,
   atau "balas *perbaiki*" bila temuannya bug pada layar yang sudah berjalan (lanjut ke skill
   `quilvian-plan-repair`).

Tautan berkas memakai format markdown yang dapat diklik (`file:///...` atau relatif terhadap root
workspace), misalnya
`[menu-items.jsx:2227](file:///C:/Users/Admin/Documents/Quilvian/Qulvian/QuilvianSystemFrontendDev/src/utils/menu-sidebar/menu-items.jsx#L2227)`.

## Jangan

- Mengubah berkas, menjalankan migration, atau menulis database.
- Menyimpulkan kontrak API dari URL frontend.
- Menyatakan sesuatu rusak tanpa memeriksa redirect/proxy.
- Memanggil suite lama `quilvian-engineering-skills` kecuali pengguna memintanya.
