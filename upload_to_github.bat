@echo off
title Upload Evoltrixa to GitHub
echo ====================================================
echo   Uploading Evoltrixa to GitHub (@supriya2005328)
echo ====================================================

if exist "C:\Program Files\nodejs\node.exe" (
    set "PATH=C:\Program Files\nodejs;%PATH%"
)
if exist "C:\Users\Supriya\AppData\Local\Programs\git\cmd" (
    set "PATH=C:\Users\Supriya\AppData\Local\Programs\git\cmd;%PATH%"
)

echo.
echo Current Remote Origin:
git remote -v
echo.
echo Make sure you have created an empty repository named 'evoltrixa'
echo on your GitHub account: https://github.com/new
echo.
echo Pushing branch 'main' to GitHub...
echo (If a GitHub sign-in window opens, please click 'Sign in with your browser' or enter your credentials)
echo.

git push -u origin main

if %errorlevel% equ 0 (
    echo.
    echo ====================================================
    echo   SUCCESS! Project uploaded to GitHub:
    echo   https://github.com/supriya2005328/evoltrixa
    echo ====================================================
) else (
    echo.
    echo [NOTE] If the push failed:
    echo 1. Ensure you created the repository on https://github.com/new
    echo    Repository Name: evoltrixa
    echo    Do NOT initialize with README, .gitignore or license (keep it empty).
    echo 2. Check your GitHub login credentials or Personal Access Token.
)

pause
