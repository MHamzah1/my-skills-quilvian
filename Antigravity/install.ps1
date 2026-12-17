<#
.SYNOPSIS
    Instalasi My Skills Quilvian untuk Google Antigravity (AGY / IDE / CLI).

.DESCRIPTION
    Script ini memasang 7 skill alur kerja cepat Quilvian (Analisis -> Planning ->
    Implementasi -> Testing, plus Plan & Repair bila testing menemukan masalah) ke lingkungan Google Antigravity tanpa mengubah
    skill atau rules milik QuilvianEngineeringSkills yang sudah terpasang.

    Mode yang tersedia:
      - Plugin        (default): Pasang sebagai plugin Antigravity di
                                 ~/.gemini/config/plugins/my-skills-quilvian (salinan)
      - PluginSymlink          : Pasang plugin sebagai Junction ke repo ini (live edit)
      - Global                 : Salin 6 folder skill ke ~/.gemini/config/skills/
      - Symlink                : Pasang 6 Junction skill ke ~/.gemini/config/skills/
      - Workspace              : Salin 6 folder skill ke <TargetDir>/.agents/skills/

.EXAMPLE
    .\install.ps1

.EXAMPLE
    .\install.ps1 -Mode PluginSymlink

.EXAMPLE
    .\install.ps1 -Mode Global

.EXAMPLE
    .\install.ps1 -Mode Workspace -TargetDir "C:\Users\Admin\Documents\Quilvian\Qulvian"
#>

[CmdletBinding(SupportsShouldProcess = $true)]
param(
    [Parameter(Position = 0)]
    [ValidateSet('Plugin', 'PluginSymlink', 'Global', 'Workspace', 'Symlink')]
    [string]$Mode = 'Plugin',

    [Parameter(Position = 1)]
    [string]$TargetDir = "",

    [switch]$NoBackup,
    [switch]$Force
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$ScriptDir = $PSScriptRoot
if (-not $ScriptDir) {
    $ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
}

$PluginName = "my-skills-quilvian"
$SourcePluginDir = Join-Path $ScriptDir ".agents\plugins\$PluginName"
$SourcePluginJson = Join-Path $SourcePluginDir "plugin.json"
$SourceSkillsDir = Join-Path $SourcePluginDir "skills"

function Remove-PathSafely {
    param([Parameter(Mandatory = $true)][string]$Path)

    $item = Get-Item -LiteralPath $Path -Force -ErrorAction SilentlyContinue
    if ($null -eq $item) { return }

    if (($item.Attributes -band [System.IO.FileAttributes]::ReparsePoint) -ne 0) {
        if ($item -is [System.IO.DirectoryInfo]) {
            $item.Delete()
        } else {
            Remove-Item -LiteralPath $item.FullName -Force
        }
    } else {
        Remove-Item -LiteralPath $item.FullName -Recurse -Force
    }
}

function Sync-DirectoryCopy {
    # Samakan isi Dest dengan Source memakai robocopy /MIR tanpa menghapus folder Dest lebih dulu.
    # Aman saat Antigravity sedang terbuka dan memegang handle folder plugin/skill: berkas ditimpa,
    # berkas basi dihapus, folder yang sedang dibuka tetap utuh (lihat plan-repair-001).
    param(
        [Parameter(Mandatory = $true)][string]$Source,
        [Parameter(Mandatory = $true)][string]$Dest
    )

    $existing = Get-Item -LiteralPath $Dest -Force -ErrorAction SilentlyContinue
    if ($null -ne $existing -and (($existing.Attributes -band [System.IO.FileAttributes]::ReparsePoint) -ne 0)) {
        # Junction sisa mode Symlink: lepas tautannya saja, folder sumber tidak tersentuh.
        Remove-PathSafely -Path $Dest
    }

    & robocopy $Source $Dest /MIR /R:2 /W:1 /NFL /NDL /NJH /NJS /NP | Out-Null
    $RobocopyExit = $LASTEXITCODE
    $global:LASTEXITCODE = 0
    if ($RobocopyExit -ge 8) {
        throw "robocopy gagal menyalin '$Source' ke '$Dest' (exit $RobocopyExit). Tutup Antigravity lalu jalankan ulang install.ps1."
    }
}

function Copy-BackupItem {
    param(
        [Parameter(Mandatory = $true)][string]$SourcePath,
        [Parameter(Mandatory = $true)][string]$BackupDest
    )

    $item = Get-Item -LiteralPath $SourcePath -Force -ErrorAction SilentlyContinue
    if ($null -eq $item) { return }

    if (($item.Attributes -band [System.IO.FileAttributes]::ReparsePoint) -ne 0) {
        # Jangan salin target junction ke backup; catat saja target aslinya.
        $targetInfo = if ($item.PSObject.Properties.Name -contains 'Target') { $item.Target -join '; ' } else { 'Junction' }
        Set-Content -LiteralPath "$BackupDest.junction.txt" -Value "Junction: $($item.FullName) -> $targetInfo" -Encoding UTF8
    } else {
        Copy-Item -LiteralPath $SourcePath -Destination $BackupDest -Recurse -Force
    }
}

Write-Host "=================================================================" -ForegroundColor Cyan
Write-Host "     MY SKILLS QUILVIAN -- GOOGLE ANTIGRAVITY INSTALLER          " -ForegroundColor Cyan
Write-Host "=================================================================" -ForegroundColor Cyan
Write-Host ""

# 1. Validasi Sumber
if (-not (Test-Path -LiteralPath $SourcePluginJson)) {
    Write-Error "Manifest plugin tidak ditemukan di: $SourcePluginJson"
    exit 1
}
if (-not (Test-Path -LiteralPath $SourceSkillsDir)) {
    Write-Error "Folder sumber skills tidak ditemukan di: $SourceSkillsDir"
    exit 1
}

$Skills = @(Get-ChildItem -LiteralPath $SourceSkillsDir -Directory | Where-Object {
    Test-Path -LiteralPath (Join-Path $_.FullName "SKILL.md")
} | Sort-Object Name)

if ($Skills.Count -eq 0) {
    Write-Error "Tidak ada Skill dengan SKILL.md ditemukan di: $SourceSkillsDir"
    exit 1
}

Write-Host "Terdeteksi $($Skills.Count) Skill ($PluginName):" -ForegroundColor Green
foreach ($s in $Skills) {
    Write-Host "  - $($s.Name)" -ForegroundColor DarkGreen
}
Write-Host ""

# 2. Tentukan Direktori Target
$GeminiUserDir = Join-Path $HOME ".gemini"
$GeminiConfigDir = Join-Path $GeminiUserDir "config"
$GlobalPluginsDir = Join-Path $GeminiConfigDir "plugins"
$GlobalPluginTarget = Join-Path $GlobalPluginsDir $PluginName
$GlobalSkillsDir = Join-Path $GeminiConfigDir "skills"

$IsPluginMode = ($Mode -eq 'Plugin' -or $Mode -eq 'PluginSymlink')
$IsSymlinkMode = ($Mode -eq 'PluginSymlink' -or $Mode -eq 'Symlink')

$TargetInstallRoot = ""
$TargetSkillsVerifyDir = ""
$TargetBaseToCreate = ""

switch ($Mode) {
    'Plugin' {
        $TargetBaseToCreate = $GlobalPluginsDir
        $TargetInstallRoot = $GlobalPluginTarget
        $TargetSkillsVerifyDir = Join-Path $GlobalPluginTarget "skills"
        Write-Host "Mode Instalasi : PLUGIN (Global Antigravity Plugin - Copy)" -ForegroundColor Yellow
        Write-Host "Target Plugin  : $GlobalPluginTarget" -ForegroundColor Gray
    }
    'PluginSymlink' {
        $TargetBaseToCreate = $GlobalPluginsDir
        $TargetInstallRoot = $GlobalPluginTarget
        $TargetSkillsVerifyDir = Join-Path $GlobalPluginTarget "skills"
        Write-Host "Mode Instalasi : PLUGIN SYMLINK / JUNCTION (Developer Live Mode)" -ForegroundColor Yellow
        Write-Host "Target Plugin  : $GlobalPluginTarget" -ForegroundColor Gray
    }
    'Global' {
        $TargetBaseToCreate = $GlobalSkillsDir
        $TargetInstallRoot = $GlobalSkillsDir
        $TargetSkillsVerifyDir = $GlobalSkillsDir
        Write-Host "Mode Instalasi : GLOBAL SKILLS (Copy ke ~/.gemini/config/skills)" -ForegroundColor Yellow
        Write-Host "Target Skills  : $GlobalSkillsDir" -ForegroundColor Gray
    }
    'Symlink' {
        $TargetBaseToCreate = $GlobalSkillsDir
        $TargetInstallRoot = $GlobalSkillsDir
        $TargetSkillsVerifyDir = $GlobalSkillsDir
        Write-Host "Mode Instalasi : SKILL SYMLINK / JUNCTION (Developer Live Mode)" -ForegroundColor Yellow
        Write-Host "Target Skills  : $GlobalSkillsDir" -ForegroundColor Gray
    }
    'Workspace' {
        if ([string]::IsNullOrWhiteSpace($TargetDir)) {
            $TargetDir = (Get-Location).Path
        }
        $ResolvedWorkspace = (Resolve-Path -LiteralPath $TargetDir).Path
        $TargetWorkspaceSkillsDir = Join-Path $ResolvedWorkspace ".agents\skills"
        $TargetBaseToCreate = $TargetWorkspaceSkillsDir
        $TargetInstallRoot = $TargetWorkspaceSkillsDir
        $TargetSkillsVerifyDir = $TargetWorkspaceSkillsDir
        Write-Host "Mode Instalasi : WORKSPACE ($ResolvedWorkspace)" -ForegroundColor Yellow
        Write-Host "Target Skills  : $TargetWorkspaceSkillsDir" -ForegroundColor Gray
    }
}
Write-Host ""

# 3. Backup Instalasi Lama bila Ada
$HasExistingGlobalPlugin = $null -ne (Get-Item -LiteralPath $GlobalPluginTarget -Force -ErrorAction SilentlyContinue)
$HasExistingTargetSkills = $false
foreach ($s in $Skills) {
    if ($null -ne (Get-Item -LiteralPath (Join-Path $TargetSkillsVerifyDir $s.Name) -Force -ErrorAction SilentlyContinue)) {
        $HasExistingTargetSkills = $true
    }
    if ($null -ne (Get-Item -LiteralPath (Join-Path $GlobalSkillsDir $s.Name) -Force -ErrorAction SilentlyContinue)) {
        $HasExistingTargetSkills = $true
    }
}

$NeedsBackup = (-not $NoBackup) -and ($HasExistingGlobalPlugin -or $HasExistingTargetSkills)
if ($NeedsBackup) {
    $Timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
    $BackupDir = Join-Path $GeminiUserDir "backup\my-skills-quilvian-$Timestamp"
    Write-Host "[1/4] Membuat backup instalasi lama..." -ForegroundColor Cyan
    Write-Host "      Lokasi backup: $BackupDir" -ForegroundColor DarkGray

    if ($PSCmdlet.ShouldProcess($BackupDir, "Buat backup konfigurasi lama")) {
        New-Item -ItemType Directory -Path $BackupDir -Force | Out-Null

        if ($HasExistingGlobalPlugin -and $Mode -ne 'Workspace') {
            Copy-BackupItem -SourcePath $GlobalPluginTarget -BackupDest (Join-Path $BackupDir "plugin-$PluginName")
        }
        foreach ($s in $Skills) {
            $ExistingInGlobal = Join-Path $GlobalSkillsDir $s.Name
            if ($Mode -ne 'Workspace' -and $null -ne (Get-Item -LiteralPath $ExistingInGlobal -Force -ErrorAction SilentlyContinue)) {
                Copy-BackupItem -SourcePath $ExistingInGlobal -BackupDest (Join-Path $BackupDir "global-$($s.Name)")
            }
            if ($Mode -eq 'Workspace') {
                $ExistingInWs = Join-Path $TargetSkillsVerifyDir $s.Name
                if ($null -ne (Get-Item -LiteralPath $ExistingInWs -Force -ErrorAction SilentlyContinue)) {
                    Copy-BackupItem -SourcePath $ExistingInWs -BackupDest (Join-Path $BackupDir "workspace-$($s.Name)")
                }
            }
        }
    }
} else {
    Write-Host "[1/4] Backup dilewati (tidak ada instalasi lama atau -NoBackup)." -ForegroundColor DarkGray
}

# 4. Siapkan Direktori Target
Write-Host "[2/4] Menyiapkan direktori target..." -ForegroundColor Cyan
if ($PSCmdlet.ShouldProcess($TargetBaseToCreate, "Pastikan direktori target tersedia")) {
    if (-not (Test-Path -LiteralPath $TargetBaseToCreate)) {
        New-Item -ItemType Directory -Path $TargetBaseToCreate -Force | Out-Null
    }
}

# 5. Pasang Plugin / Skills & Bersihkan Duplikat Lintas Mode Global
Write-Host "[3/4] Memasang My Skills Quilvian..." -ForegroundColor Cyan

if ($IsPluginMode) {
    # Bersihkan salinan lepas di ~/.gemini/config/skills/ agar skill tidak muncul ganda.
    foreach ($s in $Skills) {
        $LooseSkill = Join-Path $GlobalSkillsDir $s.Name
        if ($null -ne (Get-Item -LiteralPath $LooseSkill -Force -ErrorAction SilentlyContinue)) {
            if ($PSCmdlet.ShouldProcess($LooseSkill, "Hapus salinan lepas untuk mencegah duplikasi")) {
                Remove-PathSafely -Path $LooseSkill
                Write-Host "  [CLEAN] Hapus salinan lepas: $($s.Name)" -ForegroundColor DarkYellow
            }
        }
    }

    if ($PSCmdlet.ShouldProcess($GlobalPluginTarget, "Pasang plugin ($Mode)")) {
        if ($IsSymlinkMode) {
            if ($null -ne (Get-Item -LiteralPath $GlobalPluginTarget -Force -ErrorAction SilentlyContinue)) {
                Remove-PathSafely -Path $GlobalPluginTarget
            }
            New-Item -ItemType Junction -Path $GlobalPluginTarget -Target $SourcePluginDir | Out-Null
            Write-Host "  [LINK] Plugin $PluginName -> $SourcePluginDir" -ForegroundColor Green
        } else {
            Sync-DirectoryCopy -Source $SourcePluginDir -Dest $GlobalPluginTarget
            Write-Host "  [OK]   Plugin $PluginName terpasang ke $GlobalPluginTarget" -ForegroundColor Green
        }
    }
} else {
    if ($Mode -ne 'Workspace') {
        # Bersihkan mode plugin agar skill tidak muncul ganda saat memakai Global/Symlink.
        if ($null -ne (Get-Item -LiteralPath $GlobalPluginTarget -Force -ErrorAction SilentlyContinue)) {
            if ($PSCmdlet.ShouldProcess($GlobalPluginTarget, "Hapus instalasi plugin lama untuk mencegah duplikasi")) {
                Remove-PathSafely -Path $GlobalPluginTarget
                Write-Host "  [CLEAN] Hapus instalasi mode plugin lama: $PluginName" -ForegroundColor DarkYellow
            }
        }
    }

    foreach ($s in $Skills) {
        $DestSkill = Join-Path $TargetSkillsVerifyDir $s.Name
        if ($PSCmdlet.ShouldProcess($DestSkill, "Pasang skill ($Mode)")) {
            if ($IsSymlinkMode) {
                if ($null -ne (Get-Item -LiteralPath $DestSkill -Force -ErrorAction SilentlyContinue)) {
                    Remove-PathSafely -Path $DestSkill
                }
                New-Item -ItemType Junction -Path $DestSkill -Target $s.FullName | Out-Null
                Write-Host "  [LINK] $($s.Name)" -ForegroundColor Green
            } else {
                Sync-DirectoryCopy -Source $s.FullName -Dest $DestSkill
                Write-Host "  [OK]   $($s.Name)" -ForegroundColor Green
            }
        }
    }
}

# 6. Verifikasi Hasil Instalasi
Write-Host ""
Write-Host "[4/4] Memverifikasi hasil instalasi..." -ForegroundColor Cyan

if ($WhatIfPreference) {
    Write-Host "  [WHATIF] Simulasi selesai tanpa menulis berkas." -ForegroundColor Yellow
    exit 0
}

$AllOk = $true
if ($IsPluginMode) {
    $InstalledPluginJson = Join-Path $GlobalPluginTarget "plugin.json"
    if (Test-Path -LiteralPath $InstalledPluginJson) {
        Write-Host "  plugin.json : OK ($InstalledPluginJson)" -ForegroundColor Green
    } else {
        Write-Host "  plugin.json : MISSING ($InstalledPluginJson)" -ForegroundColor Red
        $AllOk = $false
    }
}

$VerificationResults = foreach ($Skill in $Skills) {
    $InstalledSkillDir = Join-Path $TargetSkillsVerifyDir $Skill.Name
    $InstalledSkillFile = Join-Path $InstalledSkillDir "SKILL.md"
    $HasSkillMd = Test-Path -LiteralPath $InstalledSkillFile
    if (-not $HasSkillMd) { $AllOk = $false }

    [PSCustomObject]@{
        SkillName = $Skill.Name
        Status    = if ($HasSkillMd) { "TERPASANG" } else { "GAGAL" }
        SKILL_MD  = if ($HasSkillMd) { "OK" } else { "MISSING" }
    }
}

$VerificationResults | Format-Table -AutoSize

if (-not $AllOk) {
    Write-Error "Sebagian komponen gagal terpasang. Periksa direktori target."
    exit 1
}

Write-Host "=================================================================" -ForegroundColor Cyan
Write-Host "INSTALASI BERHASIL!" -ForegroundColor Green
Write-Host "My Skills Quilvian siap digunakan pada Google Antigravity." -ForegroundColor White
Write-Host ""
Write-Host "Tips Pemanggilan di Chat Antigravity:" -ForegroundColor Yellow
Write-Host '  1. "Gunakan skill quilvian-alur-kerja untuk analisis lalu perbaiki layar ini"' -ForegroundColor Gray
Write-Host '  2. "Gunakan skill quilvian-analisis untuk menu/layar ..."' -ForegroundColor Gray
Write-Host '  3. "Gunakan skill quilvian-planning untuk membuatkan planning ..."' -ForegroundColor Gray
Write-Host '  4. "Gunakan skill quilvian-implementasi untuk mengerjakan planning ini"' -ForegroundColor Gray
Write-Host '  5. "Gunakan skill quilvian-testing untuk menguji perubahan ini"' -ForegroundColor Gray
Write-Host '  6. "Gunakan skill quilvian-plan-repair bila testing menemukan masalah"' -ForegroundColor Gray
Write-Host '  7. "Gunakan skill quilvian-finishing untuk merapikan halaman menu berikutnya"' -ForegroundColor Gray
if ($IsPluginMode) {
    Write-Host ""
    Write-Host "Kelola plugin via CLI: agy plugin list | agy plugin disable $PluginName | agy plugin enable $PluginName" -ForegroundColor DarkGray
}
Write-Host "=================================================================" -ForegroundColor Cyan
exit 0
