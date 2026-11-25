<#
.SYNOPSIS
  Membandingkan unit test frontend Quilvian yang gagal sekarang dengan HEAD.

.DESCRIPTION
  1. Menjalankan `npm run test:unit` di working tree.
  2. Mengekspor HEAD (src, tests, package.json, jsconfig.json) lewat `git archive` ke folder kerja,
     memasang junction node_modules, lalu menjalankan test yang sama.
  3. Mencetak test yang gagal sekarang tetapi tidak gagal di HEAD (calon regresi).

  Catatan: sebagian test membaca berkas backend di folder saudara; di salinan HEAD folder itu tidak
  ada sehingga test tersebut di-skip/gagal di baseline. Baca pesan galatnya sebelum menyebutnya regresi.
  Pipa `git archive | tar` sengaja lewat cmd.exe karena pipa PowerShell 5.1 merusak data biner.

.EXAMPLE
  .\baseline-unit-test.ps1
.EXAMPLE
  .\baseline-unit-test.ps1 -SkipHead   # hanya jalankan working tree, pakai hasil HEAD sebelumnya
#>
param(
  [string]$Frontend = "C:\Users\Admin\Documents\Quilvian\Qulvian\QuilvianSystemFrontendDev",
  [string]$WorkDir = (Join-Path $env:TEMP "qv-unit-baseline"),
  [switch]$SkipHead
)

$ErrorActionPreference = "Stop"
New-Item -ItemType Directory -Force $WorkDir | Out-Null
$nowLog = Join-Path $WorkDir "ut-now.txt"
$headLog = Join-Path $WorkDir "ut-head.txt"
$headDir = Join-Path $WorkDir "head"

function Get-FailingTests([string]$log) {
  $lines = Get-Content -LiteralPath $log -Encoding UTF8
  $start = ($lines | Select-String -Pattern "failing tests:" | Select-Object -First 1).LineNumber
  if (-not $start) { return @() }
  $lines[$start..($lines.Count - 1)] |
    Where-Object { $_ -match '^\u2716 ' } |
    ForEach-Object { $_ -replace ' \([0-9.]+ms\)$', '' } |
    Sort-Object -Unique
}

function Get-Summary([string]$log) {
  (Get-Content -LiteralPath $log -Encoding UTF8 | Where-Object { $_ -match '^\u2139 (tests|pass|fail) ' }) -join "  "
}

Write-Host "1/3 Menjalankan unit test working tree..."
cmd /c "cd /d `"$Frontend`" && npm run test:unit > `"$nowLog`" 2>&1"
Write-Host ("   " + (Get-Summary $nowLog))

if (-not $SkipHead) {
  Write-Host "2/3 Mengekspor HEAD dan menjalankan unit test baseline..."
  if (Test-Path "$headDir\node_modules") { (Get-Item "$headDir\node_modules").Delete() }
  if (Test-Path $headDir) { Remove-Item -Recurse -Force $headDir }
  New-Item -ItemType Directory -Force $headDir | Out-Null
  cmd /c "cd /d `"$Frontend`" && git archive HEAD src tests package.json jsconfig.json | tar -x -C `"$headDir`""
  New-Item -ItemType Junction -Path "$headDir\node_modules" -Target "$Frontend\node_modules" | Out-Null
  cmd /c "cd /d `"$headDir`" && npm run test:unit > `"$headLog`" 2>&1"
  (Get-Item "$headDir\node_modules").Delete()   # lepas junction tanpa menyentuh node_modules asli
}
if (-not (Test-Path $headLog)) { throw "Log HEAD belum ada; jalankan tanpa -SkipHead." }
Write-Host ("   HEAD: " + (Get-Summary $headLog))

Write-Host "3/3 Membandingkan..."
$now = Get-FailingTests $nowLog
$head = Get-FailingTests $headLog
$regressions = $now | Where-Object { $head -notcontains $_ }
$fixed = $head | Where-Object { $now -notcontains $_ }

""
"Gagal sekarang: $($now.Count)   Gagal di HEAD: $($head.Count)"
"Gagal sekarang tetapi tidak gagal di HEAD (calon regresi): $(@($regressions).Count)"
$regressions | ForEach-Object { "  $_" }
"Gagal di HEAD tetapi sekarang lulus: $(@($fixed).Count)"
""
"Log: $nowLog"
"     $headLog"

# Exit code bermakna: 1 hanya bila ada calon regresi (bukan karena npm test berakhir dengan kegagalan lama).
if (@($regressions).Count -gt 0) { exit 1 } else { exit 0 }
