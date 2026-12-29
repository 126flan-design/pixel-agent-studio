# Start Pixel Agent Studio Virtual Office locally on Windows (127.0.0.1 only).
param(
  [ValidateSet("demo", "live")]
  [string]$Mode = "demo",
  [int]$Port = 8765
)

$Root = Split-Path -Parent $PSScriptRoot
Push-Location $Root
try {
  $Python = Get-Command python -ErrorAction SilentlyContinue
  if (-not $Python) { $Python = Get-Command py -ErrorAction SilentlyContinue }
  if (-not $Python) {
    Write-Error "Python 3.9+ not found. Please install Python and re-run."
  }
  & $Python.Source pixel-office/backend/office.py serve --mode $Mode --port $Port
} finally {
  Pop-Location
}
