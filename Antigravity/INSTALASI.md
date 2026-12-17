# Panduan Instalasi Cepat — My Skills Quilvian (Google Antigravity)

Panduan 3 langkah untuk memasang 7 skill alur kerja cepat Quilvian (`Analisis → Planning →
Implementasi → Testing`, plus lingkaran `Plan & Repair` bila testing menemukan masalah) ke Google Antigravity lewat PowerShell.

---

## 1. Buka PowerShell di Folder Antigravity

```powershell
cd "C:\Users\Admin\Documents\Quilvian\Qulvian\my-skills-quilvian\Antigravity"
```

---

## 2. Jalankan Instalasi

Pilih salah satu mode di bawah (instalasi ini **tidak menimpa** skill maupun `rules/` milik
`QuilvianEngineeringSkills`):

Sejak versi 1.1.0 instalasi ulang **aman dijalankan saat Antigravity sedang terbuka**: isi folder
disamakan dengan `robocopy /MIR` tanpa menghapus folder plugin lebih dulu. Skill baru terbaca di
percakapan/sesi Antigravity berikutnya.

### Pilihan A: Sebagai Plugin Antigravity (Direkomendasikan)

Terpasang rapi di `~/.gemini/config/plugins/my-skills-quilvian` (mudah diaktifkan/nonaktifkan di
UI Antigravity atau lewat `agy plugin disable/enable my-skills-quilvian`):

```powershell
powershell -ExecutionPolicy Bypass -File .\install.ps1
```

### Pilihan B: Plugin Mode Developer (Junction / Live Sync)

Perubahan langsung pada folder repo ini otomatis terbaca di sesi Antigravity berikutnya tanpa perlu
menjalankan ulang `install.ps1`:

```powershell
powershell -ExecutionPolicy Bypass -File .\install.ps1 -Mode PluginSymlink
```

### Pilihan C: Global Skills atau Workspace Tertentu

```powershell
# Salin ke ~/.gemini/config/skills/ (gaya QuilvianEngineeringSkills)
powershell -ExecutionPolicy Bypass -File .\install.ps1 -Mode Global

# Atau hanya untuk workspace tertentu (<TargetDir>/.agents/skills/)
powershell -ExecutionPolicy Bypass -File .\install.ps1 -Mode Workspace -TargetDir "C:\Users\Admin\Documents\Quilvian\Qulvian"
```

### Pilihan D: Langsung via CLI `agy`

```powershell
agy plugin install ".\.agents\plugins\my-skills-quilvian"
```

---

## 3. Verifikasi & Cara Pemakaian

Pastikan seluruh 7 skill berstatus **`READY`**:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\verify-installation.ps1
```

Perintah satu baris (*one-liner*):

```powershell
cd "C:\Users\Admin\Documents\Quilvian\Qulvian\my-skills-quilvian\Antigravity"; powershell -ExecutionPolicy Bypass -File .\install.ps1; powershell -ExecutionPolicy Bypass -File .\scripts\verify-installation.ps1
```

Contoh pemanggilan di chat Antigravity:

```text
Gunakan skill quilvian-alur-kerja untuk analisis dan perbaiki menu ini sampai tuntas
Gunakan skill quilvian-analisis untuk menelusuri layar ini sampai ke backend
Gunakan skill quilvian-planning untuk membuatkan planning dalam file .md
Gunakan skill quilvian-implementasi untuk mengerjakan planning ini
Gunakan skill quilvian-testing untuk menguji perubahan ini di browser
Gunakan skill quilvian-plan-repair untuk membuat plan & repair dari masalah hasil testing lalu memperbaikinya
```

Untuk mencopot instalasi:

```powershell
powershell -ExecutionPolicy Bypass -File .\uninstall.ps1
```
