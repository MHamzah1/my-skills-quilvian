<#
.SYNOPSIS
    Verifikasi integritas instalasi My Skills Quilvian di Google Antigravity.

.DESCRIPTION
    Memeriksa keberadaan dan validitas plugin/skill My Skills Quilvian pada target
    Antigravity (Auto, Plugin, Global, atau Workspace), termasuk frontmatter YAML,
    tautan references/scripts relatif, dan potensi duplikasi instalasi.
#>

[CmdletBinding()]
param(
    [ValidateSet('Auto', 'Plugin', 'Global', 'Workspace')]
    [string]$Mode = 'Auto',

    [string]$TargetDir = ""
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$PluginName = "my-skills-quilvian"
$AntigravityRoot = Split-Path -Parent $PSScriptRoot
$SourcePluginDir = Join-Path $AntigravityRoot ".agents\plugins\$PluginName"
$SourceSkillsDir = Join-Path $SourcePluginDir "skills"

if (-not (Test-Path -LiteralPath $SourceSkillsDir)) {
    Write-Error "Source Skill tidak ditemukan: $SourceSkillsDir"
    exit 2
}

$ExpectedSkills = @(
    Get-ChildItem -LiteralPath $SourceSkillsDir -Directory |
        Where-Object { Test-Path -LiteralPath (Join-Path $_.FullName "SKILL.md") } |
        Sort-Object Name |
        Select-Object -ExpandProperty Name
)

if ($ExpectedSkills.Count -eq 0) {
    Write-Error "Nol Skill ditemukan pada source: $SourceSkillsDir"
    exit 2
}

$GeminiConfigDir = Join-Path $HOME ".gemini\config"
$GlobalPluginDir = Join-Path $GeminiConfigDir "plugins\$PluginName"
$GlobalPluginSkillsDir = Join-Path $GlobalPluginDir "skills"
$GlobalLooseSkillsDir = Join-Path $GeminiConfigDir "skills"

$DetectedMode = $Mode
$TargetSkillsDir = ""
$CheckPluginManifest = $false

if ($Mode -eq 'Workspace') {
    if ([string]::IsNullOrWhiteSpace($TargetDir)) {
        $TargetDir = (Get-Location).Path
    }
    $TargetSkillsDir = Join-Path (Resolve-Path -LiteralPath $TargetDir).Path ".agents\skills"
} elseif ($Mode -eq 'Plugin') {
    $TargetSkillsDir = $GlobalPluginSkillsDir
    $CheckPluginManifest = $true
} elseif ($Mode -eq 'Global') {
    $TargetSkillsDir = $GlobalLooseSkillsDir
} else {
    $HasPlugin = Test-Path -LiteralPath (Join-Path $GlobalPluginDir "plugin.json")
    # @() wajib: tanpa salinan lepas hasilnya $null, dan .Count pada $null gagal di StrictMode PS 5.1.
    $HasLoose = @($ExpectedSkills | Where-Object { Test-Path -LiteralPath (Join-Path $GlobalLooseSkillsDir $_) }).Count -gt 0

    if ($HasPlugin -and $HasLoose) {
        Write-Warning "TERDETEKSI DUPLIKASI: Terpasang di plugins/$PluginName DAN skills/ sekaligus!"
        Write-Warning "Jalankan .\install.ps1 (Plugin) atau .\install.ps1 -Mode Global untuk membersihkan duplikat."
    }

    if ($HasPlugin) {
        $DetectedMode = 'Plugin'
        $TargetSkillsDir = $GlobalPluginSkillsDir
        $CheckPluginManifest = $true
    } elseif ($HasLoose) {
        $DetectedMode = 'Global'
        $TargetSkillsDir = $GlobalLooseSkillsDir
    } else {
        $DetectedMode = 'NotInstalled'
        $TargetSkillsDir = $GlobalPluginSkillsDir
        $CheckPluginManifest = $true
    }
}

Write-Host "=================================================================" -ForegroundColor Cyan
Write-Host "  VERIFIKASI INSTALASI ANTIGRAVITY -- MY SKILLS QUILVIAN         " -ForegroundColor Cyan
Write-Host "=================================================================" -ForegroundColor Cyan
Write-Host "Mode Terdeteksi : $DetectedMode" -ForegroundColor Gray
Write-Host "Target Skills   : $TargetSkillsDir" -ForegroundColor Gray
Write-Host ""

$Issues = New-Object System.Collections.Generic.List[string]

if ($CheckPluginManifest) {
    $ManifestPath = Join-Path $GlobalPluginDir "plugin.json"
    if (Test-Path -LiteralPath $ManifestPath) {
        try {
            $Manifest = Get-Content -LiteralPath $ManifestPath -Raw -Encoding UTF8 | ConvertFrom-Json
            if ([string]::IsNullOrWhiteSpace($Manifest.name) -or [string]::IsNullOrWhiteSpace($Manifest.description)) {
                $Issues.Add("plugin.json kehilangan field name atau description")
                Write-Host "Manifest Plugin : INVALID (field wajib kosong)" -ForegroundColor Red
            } else {
                Write-Host "Manifest Plugin : OK ($($Manifest.name) v$($Manifest.version))" -ForegroundColor Green
            }
        } catch {
            $Issues.Add("plugin.json bukan JSON valid: $($_.Exception.Message)")
            Write-Host "Manifest Plugin : INVALID JSON" -ForegroundColor Red
        }
    } else {
        $Issues.Add("plugin.json tidak ditemukan di $ManifestPath")
        Write-Host "Manifest Plugin : MISSING ($ManifestPath)" -ForegroundColor Red
    }
    Write-Host ""
}

Write-Host "Memeriksa $($ExpectedSkills.Count) AI Skill:" -ForegroundColor Yellow

$SkillResults = foreach ($SkillName in $ExpectedSkills) {
    $SkillDir = Join-Path $TargetSkillsDir $SkillName
    $SkillFile = Join-Path $SkillDir "SKILL.md"
    $IsInstalled = Test-Path -LiteralPath $SkillDir
    $HasSkillMd = Test-Path -LiteralPath $SkillFile

    $ValidFrontmatter = $false
    $LinksOk = $false

    if ($HasSkillMd) {
        $Content = Get-Content -LiteralPath $SkillFile -Raw -Encoding UTF8
        $FmMatch = [regex]::Match($Content, '(?s)^---\r?\n(.*?)\r?\n---')
        if ($FmMatch.Success) {
            $Fm = $FmMatch.Groups[1].Value
            $NameMatch = [regex]::Match($Fm, '(?m)^name:\s*(.+?)\s*$')
            $NameMatchesFolder = $NameMatch.Success -and ($NameMatch.Groups[1].Value.Trim('"', "'") -eq $SkillName)

            $HasDesc = $false
            $DescInlineMatch = [regex]::Match($Fm, '(?m)^description:\s*(.+?)\s*$')
            if ($DescInlineMatch.Success) {
                $FirstVal = $DescInlineMatch.Groups[1].Value.Trim()
                if ($FirstVal -match '^[>|][+-]?$') {
                    $MultiMatch = [regex]::Match($Fm, '(?ms)^description:\s*[>|][+-]?\r?\n((?:[ \t]+.+\r?\n?)+)')
                    $HasDesc = $MultiMatch.Success -and (-not [string]::IsNullOrWhiteSpace($MultiMatch.Groups[1].Value))
                } else {
                    $HasDesc = -not [string]::IsNullOrWhiteSpace($FirstVal)
                }
            }

            if ($NameMatchesFolder -and $HasDesc) {
                $ValidFrontmatter = $true
            }
        }

        $LinksOk = $true
        $LinkMatches = [regex]::Matches($Content, '\]\(((?:references|scripts)/[^)#]+)\)')
        foreach ($m in $LinkMatches) {
            $RelTarget = $m.Groups[1].Value.Replace('/', '\')
            $ResolvedTarget = Join-Path $SkillDir $RelTarget
            if (-not (Test-Path -LiteralPath $ResolvedTarget)) {
                $LinksOk = $false
                $Issues.Add("${SkillName}: tautan hilang -> $($m.Groups[1].Value)")
            }
        }
    }

    if (-not $IsInstalled) { $Issues.Add("${SkillName}: folder skill tidak ada") }
    elseif (-not $HasSkillMd) { $Issues.Add("${SkillName}: SKILL.md tidak ada") }
    elseif (-not $ValidFrontmatter) { $Issues.Add("${SkillName}: frontmatter name/description tidak valid") }

    $Ready = ($HasSkillMd -and $ValidFrontmatter -and $LinksOk)

    [PSCustomObject]@{
        SkillName   = $SkillName
        Folder      = if ($IsInstalled) { "OK" } else { "MISSING" }
        SKILL_MD    = if ($HasSkillMd) { "OK" } else { "MISSING" }
        Frontmatter = if ($ValidFrontmatter) { "VALID" } else { "INVALID" }
        Links       = if ($LinksOk) { "OK" } else { "BROKEN" }
        Status      = if ($Ready) { "READY" } else { "CHECK" }
    }
}

$SkillResults | Format-Table -AutoSize

# Jalankan agy plugin validate jika CLI agy tersedia dan mode Plugin
$AgyExe = Join-Path $env:LOCALAPPDATA "agy\bin\agy.exe"
if (-not (Test-Path -LiteralPath $AgyExe)) {
    $AgyCmd = Get-Command agy -ErrorAction SilentlyContinue
    if ($AgyCmd) { $AgyExe = $AgyCmd.Source } else { $AgyExe = $null }
}

if ($AgyExe -and $CheckPluginManifest -and (Test-Path -LiteralPath $GlobalPluginDir)) {
    Write-Host "Menjalankan validasi CLI Antigravity (agy plugin validate --strict)..." -ForegroundColor Cyan
    $PrevErrPref = $ErrorActionPreference
    $ErrorActionPreference = "Continue"
    try {
        & $AgyExe plugin validate $GlobalPluginDir --strict
        $ValidateExit = $LASTEXITCODE
    } finally {
        $ErrorActionPreference = $PrevErrPref
    }
    if ($ValidateExit -ne 0) {
        $Issues.Add("agy plugin validate --strict gagal dengan exit code $ValidateExit")
    }
    Write-Host ""
}

if ($Issues.Count -eq 0) {
    Write-Host "STATUS KESELURUHAN: SEMUA $($ExpectedSkills.Count) SKILL VALID DAN SIAP DIGUNAKAN." -ForegroundColor Green
    Write-Host "=================================================================" -ForegroundColor Cyan
    exit 0
} else {
    Write-Host "STATUS KESELURUHAN: DITEMUKAN $($Issues.Count) MASALAH:" -ForegroundColor Red
    foreach ($issue in $Issues) {
        Write-Host "  - $issue" -ForegroundColor Red
    }
    Write-Host "=================================================================" -ForegroundColor Cyan
    exit 1
}
