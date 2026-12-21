# Planning — My Skills Quilvian (Edisi Google Antigravity)

| Field | Nilai |
| --- | --- |
| Tanggal | 24 November 2026 (diporting ke Antigravity 25 November 2026) |
| Lokasi | `C:\Users\Admin\Documents\Quilvian\Qulvian\my-skills-quilvian\Antigravity` |
| Sumber klon | `C:\Users\Admin\Documents\Quilvian\Qulvian\my-skills-quilvian\Claude` |
| Alur kerja | Analisis → Planning (.md) → Implementasi → Testing; bila ada masalah: Plan & Repair (.md) → Implementasi → uji ulang |
| Pembaruan | 25 November 2026 — v1.1.0, skill `quilvian-plan-repair` (bagian 3) |

## 1. Latar belakang

Edisi ini adalah kloning penuh dari skill alur kerja cepat Quilvian pada `../Claude` yang dikemas
dan disesuaikan untuk Google Antigravity (IDE, CLI `agy`, dan desktop app), lengkap dengan skrip
instalasi PowerShell (`install.ps1`, `uninstall.ps1`, `scripts/verify-installation.ps1`).

## 2. Perbedaan pengemasan dengan edisi Claude

- Menggunakan manifest native Antigravity di `.agents/plugins/my-skills-quilvian/plugin.json`
  (tanpa field khusus Claude seperti `keywords`/`skills`, dan tanpa `marketplace.json`).
- Mendukung instalasi PowerShell multi-mode (`Plugin`, `PluginSymlink`, `Global`, `Symlink`,
  `Workspace`) tanpa menimpa skill, `rules/`, atau `AGENTS.md` milik `QuilvianEngineeringSkills`.
- Menyesuaikan instruksi tool spesifik agen (`tool Skill` → baca `SKILL.md` via `read_file`,
  `tool Read` → `read_file`, perintah `grep` → `Select-String` / `git grep` PowerShell Windows).

## 3. Pembaruan 25 November 2026 — lingkaran Plan & Repair (v1.1.0)

Sama dengan bagian 8 planning edisi Claude (`../Claude/PLANNING_MY_SKILLS_QUILVIAN.md`).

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
| 10 | Installer | `install.ps1` kini menyamakan isi folder dengan `robocopy /MIR` (aman saat Antigravity terbuka); `verify-installation.ps1` tidak lagi crash di mode Auto — lihat [plan-repair-001](plan-repair/plan-repair-001-instalasi-saat-antigravity-terbuka.md) |

### 3.1 Hasil pengujian

| Pemeriksaan | Hasil |
| --- | --- |
| Frontmatter (parser js-yaml) | 12/12 `SKILL.md` valid; `name` = nama folder; deskripsi 488–729 karakter; deskripsi kedua edisi identik; semua tautan `references/`/`scripts/` ada |
| JSON | `plugin.json` (Claude & Antigravity) dan `marketplace.json` valid, versi 1.1.0 |
| Claude Code | Plugin sebelumnya **gagal dimuat** (`cache-miss`) karena marketplace masih menunjuk ke folder induk sesudah dipindah ke `Claude/`. Marketplace didaftarkan ulang ke `my-skills-quilvian/Claude` lalu plugin dipasang ulang (scope user): `claude plugin details` → 6 skill, v1.1.0, enabled |
| Antigravity | `install.ps1 -Mode Plugin` dan `verify-installation.ps1` → 6/6 READY, `agy plugin validate --strict` bersih, salinan terpasang identik dengan sumber |

Masalah yang ditemukan saat testing dan diperbaiki lewat lingkaran baru ini sendiri:
[Antigravity/plan-repair/plan-repair-001-instalasi-saat-antigravity-terbuka.md](plan-repair/plan-repair-001-instalasi-saat-antigravity-terbuka.md)
(instalasi setengah jadi saat Antigravity terbuka; skrip verifikasi crash di PowerShell 5.1).

Diperbaiki langsung karena kesalahan di teks yang baru ditulis: deskripsi YAML satu baris memuat
`masalah: Testing` (titik dua + spasi membuat frontmatter tidak valid) dan `suggestedPrompts`
Antigravity sempat 4 butir (batas 3 menurut `agy plugin validate --strict`).

## 4. Pembaruan 30 November 2026 — jebakan dari uji Perencanaan Strategis SDM (v1.1.1)

Isi sama dengan edisi Claude bagian 9: `scripts/cdp-lib.mjs` (pengaman tulis `context.route` + `route.fallback()`)
dan 7 baris baru `references/jebakan.md` disalin identik dari edisi Claude; `plugin.json` 1.1.0 → 1.1.1.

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
