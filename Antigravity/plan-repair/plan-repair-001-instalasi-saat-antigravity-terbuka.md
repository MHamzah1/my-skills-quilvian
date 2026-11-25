# PLAN-REPAIR-001 — Instalasi gagal saat Antigravity terbuka dan skrip verifikasi crash

| Field | Nilai |
| --- | --- |
| Tanggal | 25 November 2026 |
| Modul | My Skills Quilvian — edisi Google Antigravity (`install.ps1`, `scripts/verify-installation.ps1`) |
| Ditemukan saat | Testing pembaruan v1.1.0 (penambahan skill `quilvian-plan-repair`) |
| Planning asal | [PLANNING_MY_SKILLS_QUILVIAN.md](../PLANNING_MY_SKILLS_QUILVIAN.md) bagian 3 |
| Repository terdampak | `my-skills-quilvian/Antigravity` |
| Status | Selesai, lulus uji ulang 25 November 2026 (satu putaran) |
| Alur | Testing → Masalah → Plan & Repair → Implementasi → Testing ulang |

---

## 1. Register

| No | Masalah (yang terlihat) | Prioritas | Perbaikan | Status |
| --- | --- | :---: | --- | :---: |
| M1 | `install.ps1` (mode Plugin) berhenti di tengah dengan galat "being used by another process" dan meninggalkan instalasi setengah jadi (5 dari 6 skill terhapus) | P0 | Sinkronkan isi folder dengan `robocopy /MIR` tanpa menghapus folder target lebih dulu | ✅ |
| M2 | `verify-installation.ps1` mode Auto selalu crash "The property 'Count' cannot be found" | P1 | Bungkus hasil `Where-Object` dengan `@(...)` sebelum membaca `.Count` | ✅ |

**Ringkasan: 2 dari 2 perbaikan selesai.**

---

## 2. Rincian masalah

### M1 — Instalasi setengah jadi saat Antigravity terbuka

- **Gejala:** `.\install.ps1` langkah [3/4] gagal: `Remove-Item : Cannot remove item ...\skills\quilvian-testing\references: The process cannot access the file ... because it is being used by another process`. Sesudahnya folder plugin hanya berisi `plugin.json`, `README.md`, dan sebagian `quilvian-testing`.
- **Bukti:** 10 proses `Antigravity` sedang berjalan; folder `references` kosong tetapi tidak bisa dihapus (handle folder dipegang aplikasi). Cadangan otomatis ada di `~/.gemini/backup/my-skills-quilvian-20261125-192725`.
- **Penyebab:** `install.ps1:245-256` menghapus seluruh folder plugin (`Remove-PathSafely`) lalu menyalin ulang dengan `Copy-Item`. Penghapusan berhenti di folder pertama yang dikunci, sehingga skrip berhenti sesudah sebagian berkas terhapus. Pola yang sama ada di `install.ps1:269-283` untuk mode Global/Workspace. Masalah sudah ada sejak versi 1.0.0 dan muncul setiap kali Antigravity terbuka saat instalasi ulang.
- **Contoh nyata:** pengguna memperbarui skill sambil Antigravity terbuka (kebiasaan normal) → skill hilang dari Antigravity sampai instalasi diulang dengan aplikasi tertutup.
- **Perbaikan:** fungsi baru `Sync-DirectoryCopy` memakai `robocopy <sumber> <target> /MIR /R:2 /W:1`: berkas ditimpa, berkas lama yang tidak ada di sumber dihapus, tetapi folder yang sedang dibuka tetap utuh. Kode keluar robocopy ≥ 8 dianggap gagal dengan pesan "tutup Antigravity lalu ulangi". Bila target berupa junction sisa mode Symlink, hanya tautannya yang dilepas lebih dulu. Alternatif: meminta pengguna menutup Antigravity sebelum instalasi — ditolak karena mudah terlupa dan akibatnya instalasi rusak.
- **Berkas:** `install.ps1` — tambah `Sync-DirectoryCopy`, pakai di cabang salin mode Plugin dan Global/Workspace.

### M2 — Skrip verifikasi crash di mode Auto

- **Gejala:** `.\scripts\verify-installation.ps1` berhenti dengan `PropertyNotFoundStrict ... 'Count'` sebelum menampilkan tabel.
- **Bukti:** terjadi juga sesudah folder plugin dipastikan identik dengan sumber (`diff -r` tanpa selisih).
- **Penyebab:** `scripts/verify-installation.ps1:65` membaca `(... | Where-Object {...}).Count`. Bila tidak ada salinan skill lepas di `~/.gemini/config/skills` (kondisi normal sesudah instalasi Plugin), hasilnya `$null`; di Windows PowerShell 5.1 dengan `Set-StrictMode -Version Latest`, `.Count` pada `$null` melempar galat. Sudah ada sejak versi 1.0.0.
- **Perbaikan:** `@($ExpectedSkills | Where-Object {...}).Count -gt 0`.
- **Berkas:** `scripts/verify-installation.ps1` — satu baris.

---

## 3. Uji ulang

| No | Pemeriksaan | Diharapkan | Hasil nyata |
| ---: | --- | --- | --- |
| 1 | Parser PowerShell untuk `install.ps1`, `uninstall.ps1`, `verify-installation.ps1` | 0 galat | 0 galat di ketiganya; 0 byte non-ASCII (aman untuk PowerShell 5.1 tanpa BOM) |
| 2 | `install.ps1 -Mode Plugin` saat Antigravity terbuka | Selesai, exit 0; isi target identik dengan sumber | PASS dua kali (10 proses Antigravity berjalan); exit 0; `diff -r` sumber vs target tanpa selisih |
| 3 | Berkas basi di target (tidak ada di sumber) | Terhapus oleh `/MIR` | PASS — `basi.txt` di folder `references` yang sedang dikunci terhapus, folder tetap ada |
| 4 | `install.ps1 -Mode Workspace` ke folder scratch, dua kali berturut-turut | Keduanya exit 0; 6 skill terpasang | PASS — exit 0 dan 0; 6 skill |
| 5 | `verify-installation.ps1` mode Auto dan mode Workspace | 6 skill READY, exit 0 | PASS — keduanya 6/6 READY, exit 0; `agy plugin validate --strict` tanpa peringatan |

Catatan: instalasi yang gagal sebelum perbaikan dipulihkan dengan menyalin ulang isi plugin (`robocopy /E`) ke folder target. Cadangan instalasi 1.0.0 yang utuh ada di `~/.gemini/backup/my-skills-quilvian-20261125-192725`.
