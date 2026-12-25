param(
  [string]$Python = "python",
  [switch]$SkipPackage
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location -LiteralPath $root

$version = (Select-String -Path "src\version.js" -Pattern 'APP_VERSION\s*=\s*"([^"]+)"').Matches[0].Groups[1].Value
if (-not $version) { throw "Could not read APP_VERSION from src\version.js" }

& $Python -c "import PyInstaller; print('PyInstaller', PyInstaller.__version__)"
if ($LASTEXITCODE -ne 0) { throw "PyInstaller is not installed. Run: $Python -m pip install -r requirements.txt" }

$dist = Join-Path $root "dist\v$version"
$indexPath = Join-Path $root "index.html"
$srcPath = Join-Path $root "src"
$iconPath = Join-Path $root "packaging\app.ico"
$versionFile = Join-Path $root "packaging\version.txt"
& $Python -m PyInstaller `
  --noconfirm --clean --windowed --onedir `
  --name BarcodeLabelPrinter `
  --icon $iconPath `
  --version-file $versionFile `
  --distpath $dist `
  --workpath "build\pyinstaller" `
  --specpath "build" `
  --add-data "$indexPath;." `
  --add-data "$srcPath;src" `
  --exclude-module tkinter `
  --exclude-module unittest `
  --exclude-module openpyxl `
  --exclude-module PIL `
  --exclude-module numpy `
  --exclude-module pandas `
  "desktop\launcher.py"
if ($LASTEXITCODE -ne 0) { throw "PyInstaller build failed" }

$exe = Join-Path $dist "BarcodeLabelPrinter\BarcodeLabelPrinter.exe"
if (-not (Test-Path -LiteralPath $exe)) { throw "Build output was not found: $exe" }
Write-Host "Built $exe"

if (-not $SkipPackage) {
  & $Python "packaging\package_release.py"
  if ($LASTEXITCODE -ne 0) { throw "Release packaging failed" }
}
