# My Skills Quilvian

Skill pribadi untuk mengerjakan Quilvian (sistem rumah sakit) dengan alur cepat yang dibakukan pada
24 November 2026 (lingkaran Plan & Repair ditambahkan 25 November 2026):

```text
Analisis  →  Planning (.md)  →  Implementasi  →  Testing  →  laporan akhir

Bila testing menemukan masalah:
Testing  →  Masalah  →  Plan & Repair (.md)  →  Implementasi  →  Testing ulang
```

Tidak ada rantai skill wajib, tidak ada blueprint/roadmap/laporan task. Yang ada: analisis berbukti,
satu dokumen planning, kode yang mengikuti pola proyek, pengujian yang benar-benar dijalankan, dan
satu dokumen plan-repair setiap kali testing menemukan masalah.

## Isi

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

Semua skill opsional. Claude memakainya bila diminta atau bila permintaannya jelas cocok.

## Cara mengaktifkan

**Status sekarang (25 Nov 2026): terpasang sebagai plugin v1.1.0, cara B, scope user.** Plugin membaca
langsung dari folder ini (`claude plugin list` → `Read from: ...\my-skills-quilvian\Claude`), jadi mengubah berkas di
sini berlaku di sesi Claude Code berikutnya tanpa perlu instal ulang. Di daftar skill, namanya
berawalan plugin, misalnya `my-skills-quilvian:quilvian-alur-kerja`. Junction cara A sudah dilepas agar
skill tidak tampil dua kali.

Bila folder ini dipindah lagi, plugin akan gagal dimuat (`claude plugin list` → `failed to load:
cache-miss`). Perbaikannya: `claude plugin marketplace remove my-skills-quilvian`, lalu tambahkan ulang
marketplace dengan path baru dan pasang ulang plugin (perintah di cara B).

**A. Workspace Quilvian saja (tanpa plugin).** Folder `Qulvian/.claude/skills/` berisi junction ke
`my-skills-quilvian/Claude/skills/<skill>`; skill hanya aktif saat Claude Code dibuka di folder `Qulvian`.
Pakai cara ini hanya bila plugin dicopot (`claude plugin uninstall my-skills-quilvian@my-skills-quilvian`).

Membuat junction (PowerShell):

```powershell
$src = "C:\Users\Admin\Documents\Quilvian\Qulvian\my-skills-quilvian\Claude\skills"
$dst = "C:\Users\Admin\Documents\Quilvian\Qulvian\.claude\skills"
New-Item -ItemType Directory -Force $dst | Out-Null
Get-ChildItem $src -Directory | ForEach-Object {
  if (-not (Test-Path "$dst\$($_.Name)")) { New-Item -ItemType Junction -Path "$dst\$($_.Name)" -Target $_.FullName | Out-Null }
}
```

**B. Sebagai plugin (opsional — hanya bila skill perlu dipakai di luar folder `Qulvian` atau
dibagikan ke tim).** Tidak perlu bila cara A sudah aktif.

Ada dua tempat mengetik perintahnya; **keduanya bukan perintah bash biasa**:

1. Di **kotak chat Claude Code** (bukan terminal), ketik satu per satu:

   ```text
   /plugin marketplace add C:/Users/Admin/Documents/Quilvian/Qulvian/my-skills-quilvian/Claude
   /plugin install my-skills-quilvian@my-skills-quilvian
   ```

2. Di **terminal** (Git Bash, UCRT64, PowerShell) memakai CLI `claude`:

   ```bash
   claude plugin marketplace add "C:/Users/Admin/Documents/Quilvian/Qulvian/my-skills-quilvian/Claude"
   claude plugin install my-skills-quilvian@my-skills-quilvian
   ```

   Pakai garis miring `/` dan tanda kutip: di bash, garis miring terbalik `\` dianggap karakter escape
   sehingga path Windows rusak.

Mengetik `/plugin ...` langsung di bash menghasilkan `bash: /plugin: No such file or directory`,
karena bash mengira `/plugin` adalah berkas di root disk.

Pilih salah satu cara (A atau B) saja; memasang keduanya membuat skill tampil dua kali
(`quilvian-analisis` dan `my-skills-quilvian:quilvian-analisis`).

## Skrip pendukung

| Skrip | Letak | Fungsi |
| --- | --- | --- |
| `status-finishing.mjs` | `skills/quilvian-finishing/scripts/` | Memeriksa halaman terhadap contoh dan mencatat statusnya di `STATUS_FINISHING_HALAMAN.md` |
| `cek-rute.ps1` | `skills/quilvian-analisis/scripts/` | Memeriksa apakah alamat halaman benar-benar punya `page.jsx` |
| `open-browser.ps1` | `skills/quilvian-testing/scripts/` | Membuka Chrome headed dengan port debug untuk uji live |
| `cdp-lib.mjs` | `skills/quilvian-testing/scripts/` | Pustaka uji: login, `check()` berstatus PASS/FAIL, screenshot, isi form, cegat POST |
| `diag-mobile.mjs` | `skills/quilvian-testing/scripts/` | Mencari elemen yang melebarkan halaman di lebar ponsel |
| `baseline-unit-test.ps1` | `skills/quilvian-testing/scripts/` | Membandingkan unit test yang gagal sekarang dengan HEAD |
| `buat-dokumen.mjs` | `skills/quilvian-uji-user-guide/scripts/` | Memeriksa apakah menu sudah aman, lalu membuat Excel test case beserta PDF laporan masalah atau PDF User Guide dan video MP4 dari satu `data.json` |

Skrip uji browser disalin ke `QuilvianSystemFrontendDev/test-with-agy/scripts/` sebelum dipakai,
karena butuh `node_modules` proyek dan aturan Quilvian menyimpan bukti uji hanya di `test-with-agy`.

## Pemeliharaan

Tambahkan pelajaran baru (jebakan, pola, akun uji) ke `references/` skill yang bersangkutan supaya
sesi berikutnya tidak mengulang kesalahan yang sama.

Setiap mengubah skill di sini, samakan juga edisi Antigravity
(`../Antigravity/.agents/plugins/my-skills-quilvian/skills/`) — isi sama, hanya penyesuaian alat yang
berbeda (lihat tabel adaptasi di `../Antigravity/README.md`) — dan naikkan `version` di kedua
`plugin.json`. Deskripsi skill satu baris tidak boleh memuat titik dua diikuti spasi (`: `) karena
membuat frontmatter YAML tidak valid.
