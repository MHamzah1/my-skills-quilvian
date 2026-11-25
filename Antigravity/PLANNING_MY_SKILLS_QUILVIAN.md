# Planning — My Skills Quilvian (Edisi Google Antigravity)

| Field | Nilai |
| --- | --- |
| Tanggal | 24 November 2026 (diporting ke Antigravity 25 November 2026) |
| Lokasi | `C:\Users\Admin\Documents\Quilvian\Qulvian\my-skills-quilvian\Antigravity` |
| Sumber klon | `C:\Users\Admin\Documents\Quilvian\Qulvian\my-skills-quilvian\Claude` |
| Alur kerja | Analisis → Planning (.md) → Implementasi → Testing |

## 1. Latar belakang

Edisi ini adalah kloning penuh dari 5 skill alur kerja cepat Quilvian pada `../Claude` yang dikemas
dan disesuaikan untuk Google Antigravity (IDE, CLI `agy`, dan desktop app), lengkap dengan skrip
instalasi PowerShell (`install.ps1`, `uninstall.ps1`, `scripts/verify-installation.ps1`).

## 2. Perbedaan pengemasan dengan edisi Claude

- Menggunakan manifest native Antigravity di `.agents/plugins/my-skills-quilvian/plugin.json`
  (tanpa field khusus Claude seperti `keywords`/`skills`, dan tanpa `marketplace.json`).
- Mendukung instalasi PowerShell multi-mode (`Plugin`, `PluginSymlink`, `Global`, `Symlink`,
  `Workspace`) tanpa menimpa skill, `rules/`, atau `AGENTS.md` milik `QuilvianEngineeringSkills`.
- Menyesuaikan instruksi tool spesifik agen (`tool Skill` → baca `SKILL.md` via `read_file`,
  `tool Read` → `read_file`, perintah `grep` → `Select-String` / `git grep` PowerShell Windows).
