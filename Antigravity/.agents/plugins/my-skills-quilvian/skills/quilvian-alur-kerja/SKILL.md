---
name: quilvian-alur-kerja
description: >-
  Alur kerja cepat Quilvian (sistem rumah sakit, repo QuilvianSystemFrontendDev +
  NewQuilvianSystemBackend) empat fase berurutan — Analisis → Planning (.md) →
  Implementasi → Testing — untuk fitur baru, perbaikan layar, atau penataan
  ulang menu/modul. Gunakan ketika pengguna meminta pekerjaan Quilvian
  "dikerjakan sampai tuntas", menyebut alur Analisis-Planning-Implementasi-Testing,
  atau menyerahkan screenshot/keluhan lalu meminta dianalisis dan diperbaiki.
  Bukan rantai quilvian-engineering-skills; tidak membuat blueprint, roadmap,
  atau laporan task.
---

# Alur Kerja Quilvian

Satu alur, empat fase, satu titik persetujuan. Setiap fase punya skill sendiri yang bisa dipakai
terpisah; skill ini hanya mengurutkannya.

```text
1. Analisis        → skill quilvian-analisis
2. Planning (.md)  → skill quilvian-planning       ← titik persetujuan pengguna
3. Implementasi    → skill quilvian-implementasi
4. Testing         → skill quilvian-testing        → perbaiki → uji ulang → laporan akhir
```

Muat instruksi skill fase (baca berkas `SKILL.md` fase terkait dengan `read_file`) ketika fase itu
dimulai, lalu ikuti isinya.

## Prinsip yang berlaku di semua fase

1. **Berbukti.** Setiap klaim tentang kode menyebut `path:baris`. Jangan menebak kontrak API dari URL
   frontend; baca controller, DTO, dan service backend.
2. **Sederhana, sekelas RS MMC.** Rekomendasi harus mudah dipakai perawat, dokter, dan staf jaga.
   Jelaskan dengan contoh rumah sakit nyata (perawat shift malam, pasien rujukan, kepala ruang).
3. **Bahasa Indonesia** yang mudah dipahami orang umum; istilah teknis ditulis apa adanya.
4. **Rekomendasi, bukan survei.** Untuk setiap keputusan tulis satu rekomendasi plus alternatifnya.
   Tanyakan hanya keputusan yang benar-benar milik pengguna.
5. **Kabari progres.** Tulis satu kalimat singkat setiap berpindah langkah besar.
6. **Aman.** Tanpa `git commit/push/merge`, tanpa membuat atau menjalankan migration, tanpa menulis
   database, tanpa mematikan dev server milik pengguna. Minta izin sebelum menyalakan backend.
7. **Jujur.** Laporkan hasil uji apa adanya; kegagalan yang sudah ada di HEAD dibedakan dari regresi.

## Titik persetujuan

- Sesudah planning ditulis, minta lampu hijau singkat ("balas *lanjut* untuk mulai").
- Bila pengguna sudah berkata "kerjakan sampai tuntas" / "lanjutkan" untuk lingkup yang sama, jangan
  bertanya lagi — langsung implementasi lalu testing.
- Temuan baru yang mengubah lingkup (misalnya layar lama ternyata rusak) boleh dikerjakan bila kecil
  dan jelas perlu untuk mencapai tujuan; catat sebagai "penyimpangan dari rencana".

## Laporan akhir (format tetap)

1. Satu-dua kalimat hasil: apa yang selesai dan apakah uji lulus.
2. **Yang sekarang ada** — daftar singkat fitur/layar.
3. **Di luar rencana** — penyimpangan beserta alasannya.
4. **Hasil testing** — tabel pemeriksaan → hasil (angka nyata).
5. **Yang perlu Anda lakukan** — misalnya izin di Akses Role, commit, menutup jendela Chrome uji.
6. Sisa pekerjaan yang belum dikerjakan (bila ada), satu baris.

Perbarui juga bagian "Hasil implementasi" pada dokumen planning (lihat skill `quilvian-testing`).
