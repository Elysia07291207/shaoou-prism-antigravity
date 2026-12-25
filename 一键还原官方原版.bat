@echo off
chcp 65001 >nul
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\apply-install.ps1" -RestoreOriginal
echo.
pause
