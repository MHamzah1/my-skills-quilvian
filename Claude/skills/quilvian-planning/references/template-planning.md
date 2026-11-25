# Templat PLANNING_<TOPIK>.md

Salin kerangka di bawah, isi, dan hapus bagian yang memang tidak relevan (tulis satu kalimat alasan bila
sebuah bagian sengaja kosong). Contoh lengkap yang sudah dipakai:
`NewQuilvianSystemBackend/docs/module-blueprints/human-resource/docs/PLANNING_RUANG_KERJA_SAYA_LAYANAN_MANDIRI.md`.

````markdown
# Planning — <Judul Fitur> (<keterangan singkat>)

| Field | Nilai |
| --- | --- |
| Tanggal | <tanggal absolut, mis. 24 November 2026> |
| Modul | <Modul — sub-modul> |
| Repository terdampak | <QuilvianSystemFrontendDev / NewQuilvianSystemBackend; sebut bila backend tidak diubah> |
| Status | Rencana — keputusan bagian 4 berisi rekomendasi dan menunggu persetujuan |
| Alur kerja | Analisis → Planning → Implementasi → Testing (bila ada masalah: Plan & Repair → Implementasi → uji ulang) |

---

## 1. Latar belakang

<Kondisi sekarang berbukti: tabel pintu masuk / lokasi source / isi / kondisi.>

### 1.1 <Temuan utama>

<Tabel temuan beserta path dan dampaknya.>

### 1.2 Contoh di rumah sakit

<Satu skenario: "Hari ini: ..." lalu "Sesudah: ...".>

---

## 2. Tujuan

<1–2 kalimat.>

---

## 3. Gambaran layar

```text
<ASCII mockup, data samaran>
```

<Tabel pemetaan wilayah layar bila memakai pola yang sudah ada.>

---

## 4. Keputusan

| No | Hal | Rekomendasi | Alternatif |
| ---: | --- | --- | --- |
| 1 | | | |

---

## 5. Isi

| No | Bagian / Fitur | Isi | Sumber layar / endpoint | Izin |
| ---: | --- | --- | --- | --- |

### 5.1 Aturan tampil

| Kondisi | Yang terjadi |
| --- | --- |

---

## 6. File yang dibuat dan diubah

### 6.1 File baru

| File | Isi |
| --- | --- |

### 6.2 File yang diubah

| File | Perubahan |
| --- | --- |

---

## 7. Urutan pengerjaan

### Fase 1 — <nama>

1. ...

### Fase 2 — <nama>

<Endpoint yang dipakai, bergaya Swagger:>

#### <Nilai [Tags(...)] persis>

Base URL: `api/v1/...`

| Method | Path | Kegunaan | Hak akses |
| --- | --- | --- | --- |

---

## 8. Testing

| No | Pemeriksaan | Hasil yang diharapkan |
| ---: | --- | --- |
| 1 | ESLint file yang berubah | Tanpa error baru |
| 2 | Unit test dibanding HEAD | Tidak ada test baru yang gagal |
| 3 | `npm run build` | Berhasil |
| 4 | Uji browser (headed) | <skenario utama> |
| 5 | Lebar ponsel 390 px | Tidak ada scroll horizontal |
| 6 | Regresi komponen bersama | <layar lain yang memakai komponen yang diubah> |

---

## 9. Di luar cakupan

| Hal | Alasan |
| --- | --- |

---

## 10. Hasil implementasi (<tanggal>)

<Diisi skill quilvian-testing: penyimpangan dari rencana (tabel Hal | Rencana | Yang dikerjakan |
Alasan) dan hasil pengujian (tabel Pemeriksaan | Hasil) dengan angka nyata. Bila testing menemukan
masalah: tabel No | Masalah | Dokumen plan-repair | Hasil uji ulang.>
````
