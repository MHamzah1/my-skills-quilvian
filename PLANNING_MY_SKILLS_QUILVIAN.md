# Planning — My Skills Quilvian

| Field | Nilai |
| --- | --- |
| Tanggal | 24 November 2026 |
| Lokasi | `C:\Users\Admin\Documents\Quilvian\Qulvian\my-skills-quilvian` |
| Status | Diimplementasikan dan diuji 24 November 2026 — hasil di bagian 7 |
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
