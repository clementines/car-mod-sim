@echo off
rem Double-click launcher for start.ps1. Arguments are passed through, e.g. start.cmd -Port 5180
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start.ps1" %*
if errorlevel 1 pause
