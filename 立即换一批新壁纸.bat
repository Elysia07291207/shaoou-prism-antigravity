@echo off
chcp 65001 >nul
title 少偶 · 立即抓取新一批每日壁纸
echo ============================================================
echo   少偶 · 霜月奇械 —— 正在抓取 5 张全新高清画师壁纸...
echo ============================================================
python "%~dp0scripts\daily-wallpaper-refresh.py"
if %errorlevel% equ 0 (
    echo.
    echo [完成] 已自动热更新至 Antigravity，无需重启即可生效！
) else (
    echo.
    echo [提示] 抓取未完成（可能网络波动），已完整保留原有壁纸。
)
echo.
pause
