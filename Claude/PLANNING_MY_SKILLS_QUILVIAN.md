# Planning — My Skills Quilvian

| Field | Nilai |
| --- | --- |
| Tanggal | 24 November 2026 |
| Lokasi | `C:\Users\Admin\Documents\Quilvian\Qulvian\my-skills-quilvian` |
| Status | Diimplementasikan dan diuji 24 November 2026 — hasil di bagian 7; diperbarui 25 November 2026 (lingkaran Plan & Repair, v1.1.0) — bagian 8 |
| Alur kerja | Analisis → Planning (.md) → Implementasi → Testing |

## 1. Latar belakang

Pada sesi 24 November 2026 (Ruang Kerja Saya / layanan mandiri) pengguna menetapkan cara kerja baru:
tanpa rantai skill Quilvian yang wajib, tanpa dokumen blueprint/roadmap/laporan task, tetapi tetap
berbukti dan teruji. Alurnya:

1. **Analisis** — telusuri kode frontend dan backend sampai baris sumbernya, bandingkan dengan yang
   tampil di layar, temukan akar masalah, beri contoh rumah sakit.
2. **Planning (.md)** — rencana konkret di chat, disimpan sebagai `PLANNING_*.md`, minta lampu hijau.
3. **Implementasi** — kerjakan memakai pola dan komponen yang sudah ada, tanpa commit.
4. **Testing** — lint, unit test dibanding HEAD, build, uji browser headed dengan `page.route`
   (tanpa menulis database), lalu perbarui dokumen planning dengan hasil nyata.

Skill di folder ini membakukan alur itu beserta seluruh pelajaran teknis sesi tersebut supaya bisa
diulang di modul mana pun.

## 2. Keputusan

| No | Hal | Keputusan |
| ---: | --- | --- |
| 1 | Bentuk | Lima skill: satu orkestrator dan empat skill per fase, masing-masing bisa dipakai sendiri |
| 2 | Sifat | Opsional — dipanggil bila pengguna memintanya, tidak ada gerbang wajib |
| 3 | Bahasa | Bahasa Indonesia, dengan istilah teknis apa adanya |
| 4 | Pengemasan | Plugin Claude Code (`.claude-plugin/plugin.json` + `marketplace.json`) agar bisa dipasang atau dibagikan |
| 5 | Aktivasi di workspace | Junction `Qulvian/.claude/skills/<skill>` → `my-skills-quilvian/skills/<skill>`, sehingga langsung aktif saat Claude Code dibuka di workspace Quilvian tanpa memasang plugin |
| 6 | Skrip uji | Disimpan sebagai templat di skill; saat dipakai disalin ke `QuilvianSystemFrontendDev/test-with-agy/scripts/` (aturan lokasi bukti uji Quilvian) |
| 7 | Rahasia | Tidak ada sandi di skill; akun uji dibaca saat runtime dari berkas data lokal `test-with-agy` |

## 3. Susunan folder

```text
my-skills-quilvian/
├── .claude-plugin/
│   ├── plugin.json
│   └── marketplace.json
├── README.md
├── PLANNING_MY_SKILLS_QUILVIAN.md
└── skills/
    ├── quilvian-alur-kerja/        orkestrator empat fase
    ├── quilvian-analisis/          + references/peta-kode.md, scripts/cek-rute.ps1
    ├── quilvian-planning/          + references/template-planning.md
    ├── quilvian-implementasi/      + references/pola-frontend.md, references/jebakan.md
    └── quilvian-testing/           + references/skenario-uji.md, scripts/ (CDP, diagnosis ponsel, baseline unit test)
```

## 4. Isi tiap skill

| Skill | Dipakai saat | Keluaran |
| --- | --- | --- |
| `quilvian-alur-kerja` | Pengguna meminta fitur/perbaikan "sampai tuntas" atau menyebut alur empat fase | Menjalankan empat fase berurutan dengan satu titik persetujuan (sesudah planning) |
| `quilvian-analisis` | "coba analisis", screenshot keluhan, "apakah X berguna/benar" | Temuan berbukti (path:baris), tabel, contoh rumah sakit, rekomendasi |
| `quilvian-planning` | "buatkan planning", "simpan dalam .md" | Rencana di chat + `PLANNING_<TOPIK>.md` di `docs/module-blueprints/<modul>/docs/` |
| `quilvian-implementasi` | Planning disetujui ("lanjut", "kerjakan") | Kode frontend/backend sesuai pola, tanpa commit |
| `quilvian-testing` | Sesudah implementasi atau "tolong diuji" | Hasil lint/unit/build/browser apa adanya, perbaikan kegagalan, bagian "Hasil implementasi" di planning |

## 5. Testing skill

| Pemeriksaan | Cara |
| --- | --- |
| Frontmatter valid | Skrip memeriksa `name` (huruf kecil-tanda hubung, sama dengan nama folder) dan `description` pada kelima `SKILL.md`, plus JSON plugin/marketplace valid |
| Skill terbaca Claude Code | Junction dibuat lalu dicek bahwa skill muncul di daftar skill sesi |
| Skrip templat berjalan | `cek-rute.ps1` dijalankan pada rute nyata; `cdp-lib.mjs` + `diag-mobile.mjs` dijalankan terhadap Chrome uji yang sudah terbuka |
| Tautan internal | Semua rujukan `references/` dan `scripts/` di SKILL.md menunjuk berkas yang ada |

## 6. Di luar cakupan

- Mengubah atau menghapus suite `QuilvianEngineeringSkills`.
- Memasang plugin di level pengguna (`~/.claude`) — pengguna dapat memilih sendiri lewat README.
- Commit atau push folder ini.

## 7. Hasil implementasi (24 November 2026)

| Pemeriksaan | Hasil |
| --- | --- |
| Struktur | 5 skill, 6 referensi, 5 skrip, `plugin.json` + `marketplace.json` valid; `name` = nama folder; deskripsi 488–622 karakter; semua tautan relatif ada |
| Sintaks skrip | 3 skrip PowerShell 0 parse error; 2 skrip Node lolos `node --check` |
| Aktivasi workspace | 5 junction di `Qulvian/.claude/skills/` menunjuk ke folder ini. Skill **belum bisa dipanggil di sesi pembuatannya** (`Unknown skill`) karena skill proyek dibaca saat sesi dimulai — perlu diverifikasi di sesi Claude Code berikutnya |
| `cek-rute.ps1` | Benar untuk rute biasa, query string, route group `(dashboard)`, segmen dinamis `[id]`, dan rute 404; mode `-FromMenu` memeriksa 478 rute menu (3 tanpa `page.jsx`, di luar lingkup) |
| `cdp-lib.mjs` (uji asap 3 kasus) | 3/3 PASS: `login`, `check`, `mockJson` POST & GET, `pickTime`, `pickSelectOption`, `pickDate` (tanggal terkirim tepat 26 Des 2026) |
| `diag-mobile.mjs` | LULUS pada tab Panggilan Kembali lebar 390 px |
| `baseline-unit-test.ps1` | Perbandingan benar (104 gagal sekarang vs 140 di HEAD; 2 calon regresi = dua test isi-backend yang sudah diketahui) |

Perbaikan selama pengujian: `pickDate` kini menerima tanggal lengkap dan menavigasi dari bulan yang
sedang tampil; `diag-mobile.mjs` memuat lib berdasarkan awalan namanya sendiri; `baseline-unit-test.ps1`
memberi exit code 1 hanya bila ada calon regresi. Ketiganya dicatat di `references/jebakan.md`.

## 8. Pembaruan 25 November 2026 — lingkaran Plan & Repair (v1.1.0)

Permintaan pengguna: bila testing menemukan masalah, alurnya **Testing → Masalah → Plan & Repair (.md) →
Implementasi Code**, berlaku untuk edisi Claude dan Antigravity.

| No | Keputusan | Isi |
| ---: | --- | --- |
| 1 | Skill baru | `quilvian-plan-repair` (+ `references/template-plan-repair.md`); kini 6 skill di kedua edisi |
| 2 | Satu dokumen | Masalah, penyebab, perbaikan, dan uji ulang dalam satu berkas — tanpa dokumen issue terpisah |
| 3 | Lokasi & nomor | `NewQuilvianSystemBackend/docs/module-blueprints/<modul>/docs/plan-repair/plan-repair-NNN-<topik>.md`, melanjutkan nomor yang sudah ada di folder itu; pekerjaan di luar modul rumah sakit disimpan di folder kerjanya |
| 4 | Yang disebut masalah | Perilaku aplikasi salah saat diuji (galat/5xx, payload ≠ DTO, validasi beda dengan backend, izin bocor, tampilan rusak, regresi unit test tak disengaja) dan laporan pengguna. Bukan masalah: skrip uji yang salah, error lint/build pada kode yang baru ditulis — diperbaiki langsung |
| 5 | Persetujuan | Perbaikan di dalam lingkup yang disetujui langsung dikerjakan; tanya dulu bila mengubah keputusan planning, butuh endpoint/DTO baru, migration, atau penulisan database |
| 6 | Batas putaran | Paling banyak 2 putaran untuk masalah yang sama, lalu berhenti dan lapor |
| 7 | Skill lain yang disesuaikan | `quilvian-alur-kerja` (diagram, "Kapan masuk lingkaran perbaikan", laporan akhir bagian "Masalah & perbaikan"), `quilvian-testing` (langkah 9, "Uji ulang sesudah Plan & Repair"), `quilvian-implementasi` ("Saat mengerjakan Plan & Repair"), `quilvian-planning` (batas planning vs plan-repair), `quilvian-analisis` (langkah berikutnya "perbaiki"), templat planning, peta kode |
| 8 | Sinkron antaredisi | Isi skill identik; hanya penyesuaian alat Antigravity (deskripsi YAML terlipat, `read_file`, nama skill bertanda kutip balik). `references/jebakan.md` disamakan dua arah (4 baris dari Claude, 1 baris dari Antigravity) |
| 9 | Versi | `plugin.json` kedua edisi 1.0.0 → 1.1.0 |

### 8.1 Hasil pengujian

| Pemeriksaan | Hasil |
| --- | --- |
| Frontmatter (parser js-yaml) | 12/12 `SKILL.md` valid; `name` = nama folder; deskripsi 488–729 karakter; deskripsi kedua edisi identik; semua tautan `references/`/`scripts/` ada |
| JSON | `plugin.json` (Claude & Antigravity) dan `marketplace.json` valid, versi 1.1.0 |
| Claude Code | Plugin sebelumnya **gagal dimuat** (`cache-miss`) karena marketplace masih menunjuk ke folder induk sesudah dipindah ke `Claude/`. Marketplace didaftarkan ulang ke `my-skills-quilvian/Claude` lalu plugin dipasang ulang (scope user): `claude plugin details` → 6 skill, v1.1.0, enabled |
| Antigravity | `install.ps1 -Mode Plugin` dan `verify-installation.ps1` → 6/6 READY, `agy plugin validate --strict` bersih, salinan terpasang identik dengan sumber |

Masalah yang ditemukan saat testing dan diperbaiki lewat lingkaran baru ini sendiri:
[Antigravity/plan-repair/plan-repair-001-instalasi-saat-antigravity-terbuka.md](../Antigravity/plan-repair/plan-repair-001-instalasi-saat-antigravity-terbuka.md)
(instalasi setengah jadi saat Antigravity terbuka; skrip verifikasi crash di PowerShell 5.1).

Diperbaiki langsung karena kesalahan di teks yang baru ditulis: deskripsi YAML satu baris memuat
`masalah: Testing` (titik dua + spasi membuat frontmatter tidak valid) dan `suggestedPrompts`
Antigravity sempat 4 butir (batas 3 menurut `agy plugin validate --strict`).

## 9. Pembaruan 30 November 2026 — jebakan dari uji Perencanaan Strategis SDM (v1.1.1)

Sumber: testing menu Perencanaan Strategis SDM dan PLAN-REPAIR-011 (`NewQuilvianSystemBackend/docs/module-blueprints/human-resource/docs/plan-repair/plan-repair-011-perencanaan-strategis-sdm-siap-klien.md`).

| No | Berkas | Isi |
| ---: | --- | --- |
| 1 | `quilvian-testing/scripts/cdp-lib.mjs` | Pengaman tulis: `connect()` memblokir (418) setiap POST/PUT/PATCH/DELETE ke `/api/v1/` yang tidak ditangani tiruan, lewat `context.route` yang tidak terhapus `page.unrouteAll()`; `mockJson` memakai `route.fallback()` (dulu `route.continue()` mengirim method lain langsung ke backend). Penyebab: menjalankan satu kasus dengan `ONLY` melewati kasus yang memasang tiruan POST, sehingga satu pengajuan uji tembus ke DB dev |
| 2 | `quilvian-implementasi/references/jebakan.md` | 7 baris baru: normalizer angka bulat `BaseInputField` (0,5 → 5), 409 data ganda tertimpa kalimat konkurensi, toast hilang sesudah `router.replace` ke rute ber-`key`, `selectedOption` di dialog Ubah, `ONLY` melewati tiruan, build di repo saat standalone sesi lain berjalan, build Turbopack di salinan dengan junction `node_modules` |
| 3 | Versi | `plugin.json` kedua edisi 1.1.0 → 1.1.1 |

## 1.1.2 — 8 Desember 2026

Jebakan baru di `quilvian-implementasi/references/jebakan.md` dari uji ulang panel Layanan Saya (PLAN-REPAIR-025):
loader `useHrRemoteData` tanpa `select`, state awal dari izin di `useState`, `SummaryGrid` mengabaikan `description`,
batas waktu screenshot skrip CDP, dan akar diag ponsel `.region-page-shell`. Teks kedua edisi identik.

## 1.1.3 — 10 Desember 2026

Jebakan baru di `quilvian-implementasi/references/jebakan.md` dari uji Kesiapan Data Pegawai (PLAN-REPAIR-029): tautan data pegawai wajib memakai token rute privat, rute `/workforce/{key}/create` adalah editor lama, dan uji tautan harus memeriksa alamat akhir sesudah halaman stabil. Teks kedua edisi identik.

## 1.1.4 — 10 Desember 2026

Akun uji UAT pkb dihapus dari DB dev. `quilvian-testing`: daftar akun uji diganti akun Bagian SDM (`sdm-1125-data.json`) dan kepala unit (`kdp-1210-atasan-data.json`); `cdp-lib.mjs` `account()` membaca kedua berkas itu. Baris jebakan akun pkb diperbarui. Teks kedua edisi identik.

## 1.2.0 — 17 Desember 2026

Skill baru `quilvian-finishing`, atas permintaan pengguna: merapikan halaman menu satu per satu dan selalu mengingat
halaman mana yang sudah selesai.

| No | Keputusan | Isi |
| ---: | --- | --- |
| 1 | Contoh acuan | Halaman tabel mengikuti Unit Layanan, halaman detail mengikuti Detail Departemen. Gambar acuannya dirender dari komponen asli dan disimpan di `references/` |
| 2 | Ingatan status | Satu register per modul di `NewQuilvianSystemBackend/docs/module-blueprints/<modul>/docs/STATUS_FINISHING_HALAMAN.md`, bukan di folder skill, supaya sama untuk Claude dan Antigravity dan ikut ter-commit |
| 3 | Pengisi register | `scripts/status-finishing.mjs` membaca menu kiri dan kode halaman, lalu memberi temuan beserta berkas dan barisnya. Status yang ditandai orang tidak pernah ditimpa |
| 4 | Pengaman | `selesai` ditolak bila masih ada temuan utama. Halaman selesai yang menyimpang lagi diberi tanda ⚠️ |
| 5 | Panduan lama dibetulkan | `pola-frontend.md` bagian 3 dulu menaruh tombol Tambah di `Hero`, berlawanan dengan Unit Layanan |
| 6 | Lingkup | Hanya susunan dan tampilan. Endpoint baru lewat planning, bug lewat plan-repair |

Teks kedua edisi identik, kecuali penyesuaian alat Antigravity.

## 1.2.1 — 21 Desember 2026

Jebakan baru di `quilvian-implementasi/references/jebakan.md` dari PLAN-REPAIR-053 (Kotak Masuk & Layanan SDM): `params` Next.js 16 wajib di-`await`, tautan unduh `/api/v1` relatif, nilai filter yang tidak dikenal backend, batas SLA alur kerja ada di penugasan/tahap (bukan `SlaDeadline`), eskalasi lewat mesin resmi (bukan `ApproverEmployeeId`), dan selektor tombol `Tutup` di skrip uji. Teks kedua edisi identik.
