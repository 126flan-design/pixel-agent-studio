# Pixel Agent Studio setup script (Windows PowerShell)
# Zero admin rights, does NOT change PowerShell ExecutionPolicy, zero global installs.
param(
  [ValidateSet("demo", "full")]
  [string]$Mode = "demo",
  [switch]$WithWhisper
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
Push-Location $Root
try {
  Write-Host "==> Pixel Agent Studio Setup (mode=$Mode)"
  $Python = Get-Command python -ErrorAction SilentlyContinue
  if (-not $Python) { $Python = Get-Command py -ErrorAction SilentlyContinue }
  if (-not $Python) {
    Write-Error "Python 3.9+ not found. Please install Python from https://www.python.org/downloads/ and re-run."
  }

  & $Python.Source scripts/verify.py --mode $Mode
  if ($LASTEXITCODE -ne 0) {
    exit $LASTEXITCODE
  }

  if ($Mode -eq "full") {
    Write-Host "==> Installing local Node.js dependencies..."
    npm install --no-audit --no-fund
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
    node studio/tools/validate-studio.mjs
    if ($WithWhisper) {
      Write-Host "==> Opt-in Whisper.cpp setup requested..."
      node scripts/setup-whisper-cpp.mjs
    } else {
      Write-Host "==> Skipping Whisper model download (pass -WithWhisper to opt in later)."
    }
  } else {
    Write-Host "==> Quick Demo mode ready (Python stdlib only)."
  }

  Write-Host "==> Setup complete! Start Pixel Office with:"
  Write-Host "    powershell -File scripts/start.ps1 -Mode $Mode"
} finally {
  Pop-Location
}
