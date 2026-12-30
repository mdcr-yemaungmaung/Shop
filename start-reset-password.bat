@echo off
chcp 65001 >nul
title EzBookNow Shop Password Reset - 1-Click Launcher
color 0A

node -v >nul 2>&1
if %errorlevel% equ 0 (
    node "%~dp0launch-reset-password.mjs"
    exit /b 0
)

if exist "C:\Program Files\nodejs\node.exe" (
    "C:\Program Files\nodejs\node.exe" "%~dp0launch-reset-password.mjs"
    exit /b 0
)

if exist "C:\Program Files (x86)\nodejs\node.exe" (
    "C:\Program Files (x86)\nodejs\node.exe" "%~dp0launch-reset-password.mjs"
    exit /b 0
)

if exist "%LocalAppData%\Programs\node\node.exe" (
    "%LocalAppData%\Programs\node\node.exe" "%~dp0launch-reset-password.mjs"
    exit /b 0
)

color 0C
echo [ERROR] Node.js is not found on your system!
echo.
echo To run the EzBookNow local mockup server, please install Node.js:
echo Download: https://nodejs.org/ (LTS Recommended)
echo.
echo Note: If you already installed Node.js, please restart your computer or terminal.
echo.
pause
exit /b 1
