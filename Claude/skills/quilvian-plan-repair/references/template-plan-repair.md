# Templat plan-repair-NNN-<topik>.md

Satu berkas berisi masalah, penyebab, perbaikan, dan hasil uji ulang. Salin kerangka di bawah, isi,
dan hapus bagian yang tidak relevan (misalnya bagian 3 bila tampilan tidak berubah). Contoh format
lama yang lebih panjang (issue + plan-repair terpisah) ada di
`NewQuilvianSystemBackend/docs/module-blueprints/human-resource/docs/plan-repair/` — cukup dipakai
untuk melihat penomoran, bukan ditiru panjangnya.

````markdown
# PLAN-REPAIR-<NNN> — <Judul singkat masalah>

| Field | Nilai |
| --- | --- |
| Tanggal | <tanggal absolut, mis. 25 November 2026> |
| Modul | <Modul — sub-modul / layar> |
| Ditemukan saat | <Testing untuk PLANNING_<TOPIK>.md / uji pengguna / laporan pengguna> |
| Planning asal | <[PLANNING_<TOPIK>.md](../PLANNING_<TOPIK>.md) atau "—"> |
| Repository terdampak | <QuilvianSystemFrontendDev / NewQuilvianSystemBackend> |
| Status | <Rencana — menunggu persetujuan / Sedang dikerjakan / Selesai, lulus uji ulang <tanggal>> |
| Alur | Testing → Masalah → Plan & Repair → Implementasi → Testing ulang |

---

## 1. Register

| No | Masalah (yang terlihat) | Prioritas | Perbaikan | Status |
| --- | --- | :---: | --- | :---: |
| M1 | <satu kalimat> | <P0–P5> | <satu kalimat> | <⏳ / ✅ / ⛔> |

**Ringkasan: <x> dari <y> perbaikan selesai.**

---

## 2. Rincian masalah

### M1 — <judul>

- **Gejala:** <apa yang terlihat di layar atau hasil uji; ID kasus uji>
- **Bukti:** <screenshot `test-with-agy/...`, payload yang tertangkap, log, keluaran test>
- **Penyebab:** <penjelasan + `path:baris`>; <baru dari pekerjaan ini / sudah ada di HEAD>
- **Contoh di rumah sakit:** <satu kalimat dampak nyata; boleh dihapus untuk masalah teknis kecil>
- **Perbaikan:** <rekomendasi>. Alternatif: <satu baris, bila ada>
- **Berkas:** `<path>` — <perubahan singkat>

---

## 3. Sebelum → sesudah (bila tampilan berubah)

```text
Sebelum                         Sesudah
<ASCII singkat, data samaran>   <ASCII singkat>
```

---

## 4. Uji ulang

| No | Pemeriksaan | Diharapkan | Hasil nyata |
| ---: | --- | --- | --- |
| 1 | Kasus yang tadi gagal (<ID>) | PASS | |
| 2 | Kasus lain yang menyentuh berkas yang sama | PASS | |
| 3 | ESLint + pemeriksa CSS untuk berkas berubah | Tanpa temuan baru | |
| 4 | Unit test dibanding HEAD | Tidak ada regresi | |
| 5 | `npm run build` (bila frontend berubah) / build backend ke folder scratch | Berhasil | |

---

## 5. Putaran 2 (hanya bila perlu)

<Apa yang masih gagal, penyebab baru, perbaikan, dan hasil uji ulangnya.>
````
