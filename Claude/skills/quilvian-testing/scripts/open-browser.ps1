<#
.SYNOPSIS
  Membuka satu jendela Chrome headed dengan port debug untuk uji live Quilvian lewat CDP.

.DESCRIPTION
  Profil Chrome disimpan di QuilvianSystemFrontendDev/test-with-agy/chrome-profile-<Name> supaya
  sesi login uji terpisah dari Chrome pribadi. Pakai port yang berbeda untuk tiap tugas.

.EXAMPLE
  .\open-browser.ps1 -Port 9340 -Name rks-1124
#>
param(
  [int]$Port = 9340,
  [string]$Name = "quilvian-uji",
  [string]$Url = "http://localhost:3000/login",
  [string]$Frontend = "C:\Users\Admin\Documents\Quilvian\Qulvian\QuilvianSystemFrontendDev"
)

$chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
if (-not (Test-Path $chrome)) { throw "Chrome tidak ditemukan di $chrome" }

$profile = Join-Path $Frontend "test-with-agy\chrome-profile-$Name"
New-Item -ItemType Directory -Force $profile | Out-Null

Start-Process -FilePath $chrome -ArgumentList @(
  "--remote-debugging-port=$Port",
  "--remote-debugging-address=127.0.0.1",
  "--user-data-dir=`"$((Resolve-Path $profile).Path)`"",
  "--start-maximized",
  "--no-first-run",
  "--no-default-browser-check",
  "--ignore-certificate-errors",
  $Url
)

$ready = $false
foreach ($i in 1..30) {
  try { Invoke-RestMethod -Uri "http://127.0.0.1:$Port/json/version" -TimeoutSec 2 | Out-Null; $ready = $true; break }
  catch { Start-Sleep -Milliseconds 500 }
}
if ($ready) { "CDP siap di port $Port (profil $profile)" } else { "CDP belum menjawab di port $Port - cek jendela Chrome" }
