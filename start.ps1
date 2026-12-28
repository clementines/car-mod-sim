<#
.SYNOPSIS
  Starts the Mod Shop car mod simulator on this machine.

.DESCRIPTION
  Checks for a supported Node.js, installs dependencies when they are missing or
  out of date, then starts the Vite dev server and opens it in the browser.

.EXAMPLE
  .\start.ps1
  .\start.ps1 -Port 5180 -NoBrowser
  .\start.ps1 -Lan          # also reachable from other devices on your network
  .\start.ps1 -Preview      # production build served by `vite preview`
#>
param(
  [int]$Port = 5173,
  [switch]$NoBrowser,
  [switch]$Lan,
  [switch]$Preview
)

$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot

function Fail([string]$msg) {
  Write-Host "error: $msg" -ForegroundColor Red
  exit 1
}

# Vite 8 requires Node ^20.19 or >=22.12.
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Fail 'Node.js is not installed. Install the LTS release from https://nodejs.org and re-run.'
}
$nodeVersion = [version]((node --version).TrimStart('v'))
$supported = ($nodeVersion.Major -eq 20 -and $nodeVersion.Minor -ge 19) -or
             ($nodeVersion.Major -eq 22 -and $nodeVersion.Minor -ge 12) -or
             ($nodeVersion.Major -gt 22)
if (-not $supported) {
  Fail "Node.js $nodeVersion is too old. Vite needs 20.19+ or 22.12+."
}

$installedLock = Join-Path 'node_modules' '.package-lock.json'
$needsInstall = -not (Test-Path $installedLock) -or
                ((Get-Item 'package-lock.json').LastWriteTime -gt (Get-Item $installedLock).LastWriteTime)
if ($needsInstall) {
  Write-Host 'Installing dependencies...' -ForegroundColor Cyan
  npm ci --no-audit --no-fund
  if ($LASTEXITCODE -ne 0) { Fail 'npm ci failed.' }
}

function Find-RunningServer([string]$command) {
  $lockDir = Join-Path 'node_modules' (Join-Path '.vite' 'lock')
  if (-not (Test-Path $lockDir)) { return $null }
  foreach ($file in Get-ChildItem $lockDir -Filter '*.json') {
    try { $record = Get-Content $file.FullName -Raw | ConvertFrom-Json } catch { continue }
    if ($record.command -ne $command) { continue }
    if (-not (Get-Process -Id $record.pid -ErrorAction SilentlyContinue)) { continue }
    $url = @($record.urls.local) + @($record.urls.network) | Select-Object -First 1
    if ($url) { return $url }
  }
  return $null
}

# Vite refuses to start a second server of the same kind for this project, so reuse it.
$running = Find-RunningServer $(if ($Preview) { 'preview' } else { 'dev' })
if ($running) {
  Write-Host "Already running at $running" -ForegroundColor Green
  if (-not $NoBrowser) { Start-Process $running }
  exit 0
}

$viteArgs = @('--port', $Port)
if (-not $NoBrowser) { $viteArgs += '--open' }
if ($Lan) { $viteArgs += '--host' }

if ($Preview) {
  Write-Host 'Building...' -ForegroundColor Cyan
  npm run build
  if ($LASTEXITCODE -ne 0) { Fail 'Build failed.' }
  Write-Host "Serving production build on port $Port (Ctrl+C to stop)" -ForegroundColor Green
  npx vite preview @viteArgs
} else {
  Write-Host "Starting dev server on port $Port (Ctrl+C to stop)" -ForegroundColor Green
  npx vite @viteArgs
}
exit $LASTEXITCODE
