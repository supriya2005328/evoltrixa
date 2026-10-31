@echo off
title Evoltrixa - Student Capability Evolution Platform
echo ====================================================
echo   Starting Evoltrixa Full-Stack Application...
echo ====================================================

if exist "C:\Program Files\nodejs\node.exe" (
    set "PATH=C:\Program Files\nodejs;%PATH%"
)

echo [1/2] Compiling Backend...
call npm run build:backend

echo.
echo [2/2] Launching Servers:
echo   - Backend:  http://localhost:5000
echo   - Frontend: http://localhost:5173
echo.
echo Press Ctrl+C in this window anytime to stop the servers.
echo ====================================================
call npm run dev
pause
