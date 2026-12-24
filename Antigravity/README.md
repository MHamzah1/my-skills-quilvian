# My Skills Quilvian — Edisi Google Antigravity

Skill pribadi untuk mengerjakan Quilvian (sistem rumah sakit) dengan alur kerja cepat:

```text
Analisis  →  Planning (.md)  →  Implementasi  →  Testing  →  laporan akhir

Bila testing menemukan masalah:
Testing  →  Masalah  →  Plan & Repair (.md)  →  Implementasi  →  Testing ulang
```

Hasil kloning dan adaptasi penuh dari `my-skills-quilvian/Claude` agar kompatibel dengan ekosistem
Google Antigravity (IDE, CLI `agy`, dan desktop app) serta dapat dipasang langsung lewat
PowerShell tanpa mengganggu suite `QuilvianEngineeringSkills`.

## Isi (8 Skill)

| Skill | Pakai ketika | Contoh permintaan |
| --- | --- | --- |
| `quilvian-alur-kerja` | Ingin keempat fase (plus lingkaran perbaikan) dijalankan berurutan | "kerjakan sampai tuntas", "analisis lalu perbaiki layar ini" |
| `quilvian-analisis` | Butuh analisis berbukti saja | "coba analisis menu ini", screenshot keluhan |
| `quilvian-planning` | Butuh rencana + `PLANNING_*.md` | "buatkan planning terbaik", "simpan dalam .md" |
| `quilvian-implementasi` | Planning sudah disetujui | "oke lanjut", "kerjakan" |
| `quilvian-testing` | Menguji hasil kerja | "tolong diuji", "cek di browser" |
| `quilvian-plan-repair` | Testing menemukan masalah, atau ada bug di layar yang sudah berjalan | "uji gagal, tolong perbaiki", "ada error di layar ini, perbaiki" |
| `quilvian-finishing` | Merapikan halaman menu satu per satu (tabel mengikuti Unit Layanan, detail mengikuti Detail Departemen) dan melihat status yang sudah selesai | "finishing halaman Lowongan", "lanjut halaman berikutnya", "halaman mana yang belum?" |
| `quilvian-uji-user-guide` | Menguji satu sub menu. Bila aman, membuat User Guide PDF dan rekaman; bila ada error, menganalisis penyebabnya (data atau source code) dan membuat laporan masalah | "testing menu ini lalu buat user guide", "buatkan laporan error", "uji ulang sesudah diperbaiki" |

## Susunan Folder

```text
my-skills-quilvian/Antigravity/
├── .agents/
│   └── plugins/
│       └── my-skills-quilvian/
│           ├── plugin.json
│           ├── README.md
│           └── skills/
│               ├── quilvian-alur-kerja/
│               ├── quilvian-analisis/
│               ├── quilvian-finishing/
│               ├── quilvian-implementasi/
│               ├── quilvian-plan-repair/
│               ├── quilvian-planning/
│               ├── quilvian-testing/
│               └── quilvian-uji-user-guide/
├── plan-repair/
│   └── plan-repair-001-instalasi-saat-antigravity-terbuka.md
├── scripts/
│   └── verify-installation.ps1
├── install.ps1
├── uninstall.ps1
├── INSTALASI.md
├── README.md
└── PLANNING_MY_SKILLS_QUILVIAN.md
```

## Cara Instalasi via PowerShell

Lihat panduan ringkas di [INSTALASI.md](INSTALASI.md), atau jalankan langsung di PowerShell:

```powershell
cd "C:\Users\Admin\Documents\Quilvian\Qulvian\my-skills-quilvian\Antigravity"
.\install.ps1
.\scripts\verify-installation.ps1
```

Mode instalasi yang didukung `.\install.ps1`:

- `-Mode Plugin` *(bawaan)*: menyalin bundle plugin ke `~/.gemini/config/plugins/my-skills-quilvian`
  dan otomatis membersihkan salinan lepas `quilvian-*` di `~/.gemini/config/skills/` bila ada agar
  skill tidak tampil ganda.
- `-Mode PluginSymlink`: membuat Junction dari `~/.gemini/config/plugins/my-skills-quilvian` ke
  folder sumber di repo ini (cocok saat sering menyunting skill/referensi).
- `-Mode Global`: menyalin 8 skill ke `~/.gemini/config/skills/` (seperti pola
  `QuilvianEngineeringSkills`).
- `-Mode Symlink`: membuat Junction untuk masing-masing 8 skill di `~/.gemini/config/skills/`.
- `-Mode Workspace -TargetDir "<path>"`: menyalin 8 skill ke `<TargetDir>\.agents\skills\`.

## Adaptasi dari Edisi Claude

| Aspek | Edisi Claude (`../Claude`) | Edisi Antigravity (`./`) |
| --- | --- | --- |
| Pengemasan | `.claude-plugin/plugin.json` + `marketplace.json` | `.agents/plugins/my-skills-quilvian/plugin.json` (skema native Antigravity) |
| Pemanggilan skill fase | `tool Skill` | Membaca berkas `SKILL.md` fase dengan `read_file` |
| Inspeksi screenshot | `tool Read` | `read_file` |
| Pencarian kode di Windows | `grep` bash | `Select-String` / `git grep` PowerShell |
| Redirect temp lint HEAD | `git show ... > ...` | `cmd /c "git show ... > ..."` (aman dari UTF-16LE BOM PowerShell 5.1) |
| Tautan berkas | Path relatif | Skema `file:///` atau path relatif workspace |
| Instalasi Windows | `claude plugin` / junction `.claude/skills` | `install.ps1`, `uninstall.ps1`, `verify-installation.ps1`, atau `agy plugin install` |

## Skrip Pendukung di dalam Skill

| Skrip | Letak | Fungsi |
| --- | --- | --- |
| `status-finishing.mjs` | `.agents/plugins/my-skills-quilvian/skills/quilvian-finishing/scripts/` | Memeriksa halaman terhadap contoh dan mencatat statusnya di `STATUS_FINISHING_HALAMAN.md` |
| `cek-rute.ps1` | `.agents/plugins/my-skills-quilvian/skills/quilvian-analisis/scripts/` | Memeriksa apakah alamat halaman benar-benar punya `page.jsx` |
| `open-browser.ps1` | `.agents/plugins/my-skills-quilvian/skills/quilvian-testing/scripts/` | Membuka Chrome headed dengan port debug untuk uji live |
| `cdp-lib.mjs` | `.agents/plugins/my-skills-quilvian/skills/quilvian-testing/scripts/` | Pustaka uji: login, `check()` berstatus PASS/FAIL, screenshot, isi form, cegat POST |
| `diag-mobile.mjs` | `.agents/plugins/my-skills-quilvian/skills/quilvian-testing/scripts/` | Mencari elemen yang melebarkan halaman di lebar ponsel |
| `baseline-unit-test.ps1` | `.agents/plugins/my-skills-quilvian/skills/quilvian-testing/scripts/` | Membandingkan unit test yang gagal sekarang dengan HEAD |
| `buat-dokumen.mjs` | `.agents/plugins/my-skills-quilvian/skills/quilvian-uji-user-guide/scripts/` | Memeriksa apakah menu sudah aman, lalu membuat Excel test case beserta PDF laporan masalah atau PDF User Guide dan video MP4 dari satu `data.json` |

Skrip uji browser tetap disalin ke `QuilvianSystemFrontendDev/test-with-agy/scripts/` sebelum
dipakai karena butuh `node_modules` proyek dan bukti uji Quilvian disimpan hanya di `test-with-agy/`.

## Pemeliharaan

- Isi skill harus sama dengan edisi Claude (`../Claude/skills/`); yang boleh berbeda hanya penyesuaian
  alat pada tabel "Adaptasi dari Edisi Claude". Setiap perubahan: samakan kedua edisi, naikkan `version`
  di kedua `plugin.json`, lalu jalankan ulang `install.ps1` (aman walau Antigravity terbuka).
- `suggestedPrompts` paling banyak 3 butir — lebih dari itu membuat `agy plugin validate --strict` gagal.
- Deskripsi skill satu baris (edisi Claude) tidak boleh memuat titik dua diikuti spasi (`: `) karena
  frontmatter YAML menjadi tidak valid; di edisi ini deskripsi ditulis terlipat (`>-`).
