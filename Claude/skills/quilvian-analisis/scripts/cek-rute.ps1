<#
.SYNOPSIS
  Memeriksa apakah alamat halaman Quilvian punya page.jsx di App Router (ADA / TIDAK).

.DESCRIPTION
  Route group seperti "(dashboard)" diabaikan karena tidak masuk URL. Segmen dinamis ([id], [slug])
  dicocokkan dengan segmen apa pun. Query string (?section=...) diabaikan. Rute berstatus TIDAK bisa
  tetap berfungsi bila dialihkan di next.config.js (redirects) atau src/proxy.js — periksa keduanya.

.EXAMPLE
  .\cek-rute.ps1 -Routes "/self-services","/hrd/self-service","/karyawan/DaftarPengajuan/Cuti-Karyawan/FormCuti"

.EXAMPLE
  .\cek-rute.ps1 -FromMenu   # memeriksa seluruh pathname di menu-items.jsx
#>
param(
  [string[]]$Routes = @(),
  [switch]$FromMenu,
  [string]$Frontend = "C:\Users\Admin\Documents\Quilvian\Qulvian\QuilvianSystemFrontendDev"
)

$app = Join-Path $Frontend "src\app"
if (-not (Test-Path $app)) { throw "Folder App Router tidak ditemukan: $app" }

if ($FromMenu) {
  $menu = Join-Path $Frontend "src\utils\menu-sidebar\menu-items.jsx"
  $Routes += (Select-String -Path $menu -Pattern 'pathname:\s*"([^"]+)"' -AllMatches |
    ForEach-Object { $_.Matches } | ForEach-Object { $_.Groups[1].Value }) | Sort-Object -Unique
}
if ($Routes.Count -eq 0) { throw "Isi -Routes atau pakai -FromMenu." }

# Pola regex setiap page.jsx/page.js: route group dibuang, segmen dinamis menjadi wildcard satu segmen.
$patterns = Get-ChildItem $app -Recurse -Include "page.jsx", "page.js", "page.tsx" | ForEach-Object {
  $rel = $_.DirectoryName.Substring($app.Length) -replace '\\', '/'
  $rel = ($rel -replace '/\([^)]+\)', '')
  if ($rel -eq '') { $rel = '/' }
  $escaped = [regex]::Escape($rel) -replace '\\\[\\\.\\\.\\\.[^\]]+\]', '.+' -replace '\\\[[^\]]+\]', '[^/]+'
  [pscustomobject]@{ Route = $rel; Regex = "^$escaped/?$" }
}

$missing = 0
foreach ($route in $Routes) {
  $path = ($route -split '\?')[0]
  $hit = $patterns | Where-Object { $path -imatch $_.Regex } | Select-Object -First 1
  if ($hit) { "{0,-6} {1}" -f "ADA", $route } else { $missing++; "{0,-6} {1}" -f "TIDAK", $route }
}
""
"Ringkasan: $($Routes.Count) rute diperiksa, $missing tanpa page.jsx (cek redirects next.config.js / src/proxy.js)."
