---
name: quilvian-alur-kerja
description: >-
  Alur kerja cepat Quilvian (sistem rumah sakit, repo
  QuilvianSystemFrontendDev + NewQuilvianSystemBackend) empat fase berurutan —
  Analisis → Planning (.md) → Implementasi → Testing — ditambah lingkaran
  perbaikan bila testing menemukan masalah — Testing → Masalah → Plan & Repair
  (.md) → Implementasi → uji ulang. Untuk fitur baru, perbaikan layar, atau
  penataan ulang menu/modul. Gunakan ketika pengguna meminta pekerjaan
  Quilvian "dikerjakan sampai tuntas", menyebut alur
  Analisis-Planning-Implementasi-Testing atau Plan & Repair, atau menyerahkan
  screenshot/keluhan lalu meminta dianalisis dan diperbaiki. Bukan rantai
  quilvian-engineering-skills; tidak membuat blueprint, roadmap, atau laporan
  task.
---

# Alur Kerja Quilvian

Satu alur empat fase, satu lingkaran perbaikan, satu titik persetujuan. Setiap fase punya skill
sendiri yang bisa dipakai terpisah; skill ini hanya mengurutkannya.

```text
1. Analisis        → skill quilvian-analisis
2. Planning (.md)  → skill quilvian-planning       ← titik persetujuan pengguna
3. Implementasi    → skill quilvian-implementasi
4. Testing         → skill quilvian-testing
     ├─ lulus        → laporan akhir
     └─ ada masalah  → 5. Plan & Repair (.md)  → skill quilvian-plan-repair
                          → Implementasi → Testing ulang   (paling banyak 2 putaran)
```

Muat instruksi skill fase (baca berkas `SKILL.md` fase terkait dengan `read_file`) ketika fase itu
dimulai, lalu ikuti isinya.

## Kapan masuk lingkaran perbaikan

- **Masalah** = perilaku aplikasi yang salah saat diuji: galat/5xx, payload tidak cocok DTO, validasi
  beda dengan backend, menu/tab yang mestinya tersembunyi malah tampil, tampilan rusak, regresi unit
  test yang tidak disengaja. Termasuk masalah yang dilaporkan pengguna dari uji mereka sendiri.
- **Bukan masalah:** skrip uji yang salah, atau error lint/build pada kode yang baru ditulis — keduanya
  diperbaiki langsung tanpa dokumen.
- Menyeragamkan tampilan halaman tabel atau detail yang sudah berjalan memakai skill quilvian-finishing,
  yang mencatat statusnya per halaman; tidak perlu planning selama tidak butuh backend baru.
- Bug pada layar yang sudah berjalan langsung masuk Plan & Repair (analisis singkat di dalamnya), tanpa
  planning baru. Fitur baru atau ubah desain tetap lewat Planning.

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
- Perbaikan dari lingkaran Plan & Repair yang masih di dalam lingkup yang disetujui dikerjakan tanpa
  bertanya lagi. Tanya dulu bila perbaikan mengubah keputusan planning, butuh endpoint/DTO backend
  baru, migration, atau penulisan database.
- Temuan baru yang mengubah lingkup (misalnya layar lama ternyata rusak) boleh dikerjakan bila kecil
  dan jelas perlu untuk mencapai tujuan; catat sebagai "penyimpangan dari rencana".

## Laporan akhir (format tetap)

1. Satu-dua kalimat hasil: apa yang selesai dan apakah uji lulus.
2. **Yang sekarang ada** — daftar singkat fitur/layar.
3. **Di luar rencana** — penyimpangan beserta alasannya.
4. **Hasil testing** — tabel pemeriksaan → hasil (angka nyata).
5. **Masalah & perbaikan** — tabel `Masalah | Penyebab | Perbaikan | Hasil uji ulang` plus tautan
   dokumen plan-repair. Lewati bila testing tidak menemukan masalah.
6. **Yang perlu Anda lakukan** — misalnya izin di Akses Role, commit, menutup jendela Chrome uji.
7. Sisa pekerjaan yang belum dikerjakan (bila ada), satu baris.

Perbarui juga bagian "Hasil implementasi" pada dokumen planning (lihat skill `quilvian-testing`) dan
bagian "Uji ulang" pada dokumen plan-repair bila ada.
