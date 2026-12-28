<#
.SYNOPSIS
  Stops the Mod Shop car mod simulator on this machine.

.DESCRIPTION
  Ends only the Vite dev and preview servers that belong to this project
  (tracked in node_modules\.vite\lock), then removes stale lock files.
  Other Node processes are left alone.

.EXAMPLE
  .\stop.ps1
#>
$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot

$projectRoot = [IO.Path]::GetFullPath($PSScriptRoot).TrimEnd('\')
$lockDir = Join-Path 'node_modules' (Join-Path '.vite' 'lock')

function Get-ProjectLocks {
  if (-not (Test-Path $lockDir)) { return @() }
  $locks = @()
  foreach ($file in Get-ChildItem $lockDir -Filter '*.json') {
    try { $record = Get-Content $file.FullName -Raw | ConvertFrom-Json } catch { continue }
    if ($record.command -notin @('dev', 'preview')) { continue }
    $root = [IO.Path]::GetFullPath(([string]$record.root).Replace('/', '\')).TrimEnd('\')
    if ($root -ne $projectRoot) { continue }
    $locks += [pscustomobject]@{ File = $file.FullName; Record = $record }
  }
  return $locks
}

function Test-ViteProcess([int]$processId) {
  $proc = Get-CimInstance Win32_Process -Filter "ProcessId = $processId" -ErrorAction SilentlyContinue
  if (-not $proc) { return $false }
  $cmd = [string]$proc.CommandLine
  return $cmd -match 'vite' -and $cmd -match [regex]::Escape($projectRoot)
}

$stopped = 0
foreach ($lock in Get-ProjectLocks) {
  $processId = [int]$lock.Record.pid
  $url = @($lock.Record.urls.local) + @($lock.Record.urls.network) | Select-Object -First 1
  if (-not (Test-ViteProcess $processId)) {
    Remove-Item -LiteralPath $lock.File -Force -ErrorAction SilentlyContinue
    continue
  }
  $label = if ($url) { "$($lock.Record.command) server at $url" } else { "$($lock.Record.command) server" }
  Write-Host "Stopping $label (PID $processId)..." -ForegroundColor Cyan
  Stop-Process -Id $processId -Force -ErrorAction Stop
  $stopped++
  Remove-Item -LiteralPath $lock.File -Force -ErrorAction SilentlyContinue
}

# Fallback when the lock file is missing but a Vite process for this project is still listening.
if ($stopped -eq 0) {
  $viteProcs = Get-CimInstance Win32_Process -Filter "Name = 'node.exe'" | Where-Object {
    $cmd = [string]$_.CommandLine
    $cmd -match 'vite' -and $cmd -match [regex]::Escape($projectRoot)
  }
  foreach ($proc in $viteProcs) {
    Write-Host "Stopping Vite process PID $($proc.ProcessId)..." -ForegroundColor Cyan
    Stop-Process -Id $proc.ProcessId -Force -ErrorAction Stop
    $stopped++
  }
}

if ($stopped -eq 0) {
  Write-Host 'Mod Shop is not running.' -ForegroundColor Yellow
} else {
  Write-Host "Stopped $stopped server$(if ($stopped -ne 1) { 's' })." -ForegroundColor Green
}
exit 0
