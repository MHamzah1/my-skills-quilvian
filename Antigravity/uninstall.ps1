<#
.SYNOPSIS
    Uninstall My Skills Quilvian dari Google Antigravity.

.DESCRIPTION
    Menghapus plugin dan/atau 5 folder skill My Skills Quilvian dari ~/.gemini/config/
    atau workspace target, tanpa menyentuh skill milik QuilvianEngineeringSkills
    maupun folder rules/ dan AGENTS.md.

.PARAMETER Mode
    'Auto' (default: bersihkan Plugin dan Global bila ada), 'Plugin', 'Global', atau 'Workspace'.

.PARAMETER TargetDir
    Lokasi folder workspace target jika Mode 'Workspace'.

.PARAMETER RestoreBackup
    Pulihkan folder backup terakhir (my-skills-quilvian-*) setelah uninstalasi.
#>

[CmdletBinding(SupportsShouldProcess = $true)]
param(
    [Parameter(Position = 0)]
    [ValidateSet('Auto', 'Plugin', 'Global', 'Workspace')]
    [string]$Mode = 'Auto',

    [Parameter(Position = 1)]
    [string]$TargetDir = "",

    [switch]$RestoreBackup
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$PluginName = "my-skills-quilvian"
$SourceSkillsDir = Join-Path $PSScriptRoot ".agents\plugins\$PluginName\skills"
if (-not (Test-Path -LiteralPath $SourceSkillsDir)) {
    Write-Error "Source Skill tidak ditemukan: $SourceSkillsDir"
    exit 2
}

$MySkills = @(
    Get-ChildItem -LiteralPath $SourceSkillsDir -Directory |
        Where-Object { Test-Path -LiteralPath (Join-Path $_.FullName "SKILL.md") } |
        Sort-Object Name |
        Select-Object -ExpandProperty Name
)
if ($MySkills.Count -eq 0) {
    Write-Error "Nol Skill ditemukan pada source: $SourceSkillsDir"
    exit 2
}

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

$GeminiUserDir = Join-Path $HOME ".gemini"
$GeminiConfigDir = Join-Path $GeminiUserDir "config"
$GlobalPluginTarget = Join-Path $GeminiConfigDir "plugins\$PluginName"
$GlobalSkillsDir = Join-Path $GeminiConfigDir "skills"

Write-Host "=================================================================" -ForegroundColor Yellow
Write-Host "     MY SKILLS QUILVIAN - UNINSTALLER (ANTIGRAVITY)              " -ForegroundColor Yellow
Write-Host "=================================================================" -ForegroundColor Yellow
Write-Host "Mode: $Mode" -ForegroundColor Gray
Write-Host ""

$RemovedItems = 0

if ($Mode -eq 'Auto' -or $Mode -eq 'Plugin') {
    if ($null -ne (Get-Item -LiteralPath $GlobalPluginTarget -Force -ErrorAction SilentlyContinue)) {
        if ($PSCmdlet.ShouldProcess($GlobalPluginTarget, "Hapus plugin $PluginName")) {
            Write-Host "Menghapus plugin: $GlobalPluginTarget" -ForegroundColor Red
            Remove-PathSafely -Path $GlobalPluginTarget
            $RemovedItems++
        }
    }
}

if ($Mode -eq 'Auto' -or $Mode -eq 'Global') {
    if (Test-Path -LiteralPath $GlobalSkillsDir) {
        foreach ($SkillName in $MySkills) {
            $SkillPath = Join-Path $GlobalSkillsDir $SkillName
            if ($null -ne (Get-Item -LiteralPath $SkillPath -Force -ErrorAction SilentlyContinue)) {
                if ($PSCmdlet.ShouldProcess($SkillPath, "Hapus skill global $SkillName")) {
                    Write-Host "Menghapus skill global: $SkillName" -ForegroundColor Red
                    Remove-PathSafely -Path $SkillPath
                    $RemovedItems++
                }
            }
        }
    }
}

if ($Mode -eq 'Workspace') {
    if ([string]::IsNullOrWhiteSpace($TargetDir)) {
        $TargetDir = (Get-Location).Path
    }
    $WorkspaceSkillsDir = Join-Path (Resolve-Path -LiteralPath $TargetDir).Path ".agents\skills"
    if (Test-Path -LiteralPath $WorkspaceSkillsDir) {
        foreach ($SkillName in $MySkills) {
            $SkillPath = Join-Path $WorkspaceSkillsDir $SkillName
            if ($null -ne (Get-Item -LiteralPath $SkillPath -Force -ErrorAction SilentlyContinue)) {
                if ($PSCmdlet.ShouldProcess($SkillPath, "Hapus skill workspace $SkillName")) {
                    Write-Host "Menghapus skill workspace: $SkillName" -ForegroundColor Red
                    Remove-PathSafely -Path $SkillPath
                    $RemovedItems++
                }
            }
        }
    } else {
        Write-Warning "Direktori skills workspace tidak ditemukan: $WorkspaceSkillsDir"
    }
}

Write-Host ""
Write-Host "Selesai. $RemovedItems item My Skills Quilvian telah dihapus." -ForegroundColor Green

if ($RestoreBackup -and -not $WhatIfPreference) {
    $BackupRoot = Join-Path $GeminiUserDir "backup"
    if (Test-Path -LiteralPath $BackupRoot) {
        $LatestBackup = Get-ChildItem -LiteralPath $BackupRoot -Directory |
            Where-Object { $_.Name -like "my-skills-quilvian-*" } |
            Sort-Object CreationTime -Descending |
            Select-Object -First 1

        if ($LatestBackup) {
            Write-Host "Memulihkan backup dari: $($LatestBackup.FullName)" -ForegroundColor Cyan
            $PluginBackup = Join-Path $LatestBackup.FullName "plugin-$PluginName"
            if (Test-Path -LiteralPath $PluginBackup) {
                New-Item -ItemType Directory -Path (Split-Path -Parent $GlobalPluginTarget) -Force | Out-Null
                Copy-Item -LiteralPath $PluginBackup -Destination $GlobalPluginTarget -Recurse -Force
            }
            foreach ($SkillName in $MySkills) {
                $GlobalBackup = Join-Path $LatestBackup.FullName "global-$SkillName"
                if (Test-Path -LiteralPath $GlobalBackup) {
                    New-Item -ItemType Directory -Path $GlobalSkillsDir -Force | Out-Null
                    Copy-Item -LiteralPath $GlobalBackup -Destination (Join-Path $GlobalSkillsDir $SkillName) -Recurse -Force
                }
            }
            Write-Host "Backup berhasil dipulihkan." -ForegroundColor Green
        } else {
            Write-Warning "Tidak ada folder backup my-skills-quilvian-* di $BackupRoot"
        }
    }
}
exit 0
